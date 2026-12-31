// T-044 / T-045. Synthetic local clocks. Nothing consults a machine clock.
// A fixed validated copy stands for the evidence each owner supplied.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {isDeepStrictEqual as equal} from 'node:util'

export function fixtures(){
  const files=new Map()
  const manifest=readFileSync(new URL('INPUTS.sha256',import.meta.url),'utf8')
  for(const line of manifest.trim().split('\n')){
    const [pin,name]=line.split('  ')
    if(!['inputs/trade.json','inputs/valuation.json','inputs/mapping.json'].includes(name))throw Error('Unexpected source')
    const raw=readFileSync(new URL(name,import.meta.url))
    if(createHash('sha256').update(raw).digest('hex')!==pin)throw Error('Changed '+name)
    files.set(name,JSON.parse(raw))
  }
  if(files.size!==3)throw Error('Incomplete inputs')
  return {trade:files.get('inputs/trade.json'),desk:files.get('inputs/valuation.json'),map:files.get('inputs/mapping.json')}
}

function convert(cents,rate){
  const numerator=BigInt(cents)*BigInt(rate.numerator),d=BigInt(rate.denominator)
  if(d<=0n||numerator%d!==0n||numerator/d>BigInt(Number.MAX_SAFE_INTEGER))return null
  return Number(numerator/d)
}

// Separate replay of the two immutable event lists. A simulated producer
// charges one unit per emitted record. Reads never call emit().
export function publish({trade,desk}){
  function emit(owner,records){
    const events=records.map((r,i)=>({tick:r.received,id:r.id,ordinal:i+1,units:1}))
    return {owner:owner.owner,revision:owner.revision,clock:owner.clock,events,
      spent:events.reduce((n,e)=>n+e.units,0)}
  }
  return [emit(trade,[trade.delivery,trade.calendar,...trade.quotes]),
    emit(desk,[desk.settlement,desk.valuations[0],desk.rule,desk.valuations[1]])]
}

const issuedResults=new WeakSet()
function freeze(value){
  if(value!==null&&typeof value==='object'){
    for(const v of Object.values(value))freeze(v)
    Object.freeze(value)
  }
  return value
}

// Private query over two ledgers. The desk publishes its own records, including
// odd-numbered receipt ticks between the trade minutes. The trade never supplies
// the desk's valuation or chooses its receipt time.
export function assess(issued,view,cut){
  const {trade,desk,map}=issued
  const {effective,known,branch}=cut
  if(!Number.isSafeInteger(effective)||!Number.isSafeInteger(known)||!['main','later-review'].includes(branch))throw Error('Missing cut')
  const facts=new Map()
  function supply(name,row,pin,owner,receivable){
    if(receivable&&equal(row,pin)&&row)facts.set(name,[owner.owner,owner.revision,row.id].join('/'))
    return facts.has(name)
  }
  const visible=(r,c)=>r&&c&&r.effective<=c.effective&&r.received<=c.known&&
    (!r.branch||r.branch==='main'||r.branch===branch)
  const sameTrade=['owner','subject','revision','clock','currency'].every(k=>view.trade[k]===trade[k])
  const ready=(name,r)=>supply(name,r,trade[name],trade,sameTrade&&visible(r,cut))
  const delivery=ready('delivery',view.trade.delivery)
  const calendar=ready('calendar',view.trade.calendar)
  const candidates=view.trade.quotes.filter(r=>visible(r,cut))
  const expected=trade.quotes.filter(r=>visible(r,cut))
  const offered=candidates.at(-1)
  const quote=supply('quote',offered,expected.at(-1),trade,sameTrade&&equal(candidates,expected))
  const maps=view.maps.filter(m=>m.effective<=effective&&effective<m.until&&m.received<=known)
  const m=maps[0]
  const sameDesk=['owner','revision','clock','currency'].every(k=>view.desk[k]===desk[k])
  const mapped=supply('rate',m,{owner:map.owner,revision:map.revision,...map.contract},map,maps.length===1&&sameTrade&&sameDesk&&
    m.from===trade.clock&&m.to===desk.clock&&m.fromUnit===trade.currency&&m.toUnit===desk.currency&&
    m.tradeRevision===trade.revision&&m.valuationRevision===desk.revision)
  const deskCut=mapped?{effective:effective*m.scale+m.offset,known:known*m.scale+m.offset}:null
  const deskFact=name=>supply(name,view.desk[name],desk[name],desk,visible(view.desk[name],deskCut))
  const rule=deskFact('rule'),settled=deskFact('settlement')
  const offeredValues=view.desk.valuations.filter(r=>visible(r,deskCut))
  const expectedValues=desk.valuations.filter(r=>visible(r,deskCut))
  const row=offeredValues.at(-1)
  const priced=supply('priced',row,expectedValues.at(-1),desk,equal(offeredValues,expectedValues))
  const local=delivery&&quote&&offered.per===trade.delivery.unit?offered.price*trade.delivery.quantity:null
  const due=delivery&&calendar?trade.calendar.due:null
  const value=local!==null&&mapped&&priced&&row.quote===offered.id&&convert(local,m)===row.cents?row.cents:null
  const deadline=due&&mapped&&settled&&trade.calendar.minute*m.scale+m.offset===desk.settlement.tick?
    desk.settlement.tick:null
  const eligible=rule&&value!==null&&deadline!==null?value<=desk.rule.limit:null
  const deps={local:['delivery','quote'],due:['delivery','calendar'],
    value:['local','rate','priced'],deadline:['due','rate','settlement'],eligible:['value','deadline','rule']}
  function leaves(id){
    if(!Object.hasOwn(deps,id))return facts.has(id)?[facts.get(id)]:[]
    return [...new Set(deps[id].flatMap(leaves))].sort()
  }
  const answers={local,due,value,deadline,eligible}
  const support=Object.fromEntries(Object.keys(answers).map(id=>[id,answers[id]===null?[]:leaves(id)]))
  const result=freeze({cut:{...cut},deskCut,answers,support})
  issuedResults.add(result)
  return result
}

// A mapping or permission change invalidates pending response batches. An
// untrusted or reconstructed answer cannot supply its own list of witnesses.
export function reader(){
  let epoch=0,current=null,allowed=new Set()
  return {
    set(permissions){allowed=new Set(permissions);epoch++},
    bind(result){
      if(!issuedResults.has(result))throw Error('Unverified projection')
      current=result;epoch++
    },
    async read(result,requested,wait=()=>Promise.resolve()){
      const start=epoch
      if(current!==result||!issuedResults.has(result))return {status:'obsolete'}
      await wait()
      if(start!==epoch)return {status:'obsolete'}
      const answers={},states={}
      for(const id of new Set(requested)){
        if(!Object.hasOwn(result.answers,id))continue
        const keys=result.support[id]
        if(!keys.length||result.answers[id]===null)states[id]='unresolved'
        else if(!keys.every(k=>allowed.has(k)))states[id]='withheld'
        else {answers[id]=result.answers[id];states[id]='supported'}
      }
      return {answers,states}
    }
  }
}
