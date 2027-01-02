// Synthetic management figures. Reproduce them from supplied records outside the viewer.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {Model,findItem,stamp,type Ref} from '../code/projects/model.ts'
import {Project,connections,gaps} from '../code/projects/state.ts'

const read=(name:string)=>JSON.parse(readFileSync(new URL('../../../examples/oil-power/'+name+'.json',import.meta.url),'utf8'))
const models=Model.array().parse(read('models'))
const project=Project.parse(read('project'))
function at(id:string):Ref{
  const [model,item]=id.split('/')
  return {model:'oil-'+model,item,revision:'1'}
}
function item(id:string){
  const found=findItem(models,at(id))
  assert.ok(found,id)
  return found
}
function numbers(id:string){
  return [...item(id).summary.matchAll(/\$([\d,]+(?:\.\d+)?)|([\d,]+) bbl/g)]
    .map(m=>Number((m[1]??m[2]).replaceAll(',','')))
}
const money=(n:number)=>'$'+n.toLocaleString('en-US')
function support(id:string){
  return connections(project,models,at(id)).filter(e=>e.direction==='out'&&e.link.kind!=='relation')
}
function inputs(id:string){
  return Object.fromEntries(support(id).filter(e=>e.link.input).map(e=>[e.link.input,e.ref]))
}

test('Separate sale and swap terms reproduce both price shocks and leave residual risk',()=>{
  const [quantity,premium]=numbers('book/sale')
  const [cover,fixed]=numbers('book/hedge')
  assert.deepEqual([quantity,premium,cover,fixed],[1000,2,800,76])
  assert.match(item('book/sale').summary,/D42.*North Quay/)
  assert.match(item('book/hedge').summary,/H42.*receive.*pay X/i)
  assert.deepEqual(inputs('risk/exposure'),{sale:at('book/sale'),swap:at('book/hedge')})
  const proceeds=(x:number)=>quantity*(x+premium)+cover*(fixed-x)
  const [mark]=numbers('book/mark')
  for(const move of [-1,1])assert.equal(proceeds(mark+move)-proceeds(mark),200*move)
  assert.ok(item('risk/exposure').summary.includes((quantity-cover)+' bbl'))
  assert.match(item('risk/exposure').summary,/\$200/)
  assert.equal(cover/quantity,.8)
  assert.match(item('book/strategy').summary,/80%/)
  const ceiling=900*(cover/quantity)
  assert.equal(ceiling,720)
  assert.equal(cover-ceiling,80)
  assert.match(item('risk/rebalance').summary,/900 bbl.*720 bbl.*80 bbl/)
  assert.deepEqual(inputs('risk/rebalance'),{strategy:at('book/strategy'),sale:at('book/sale'),swap:at('book/hedge')})
  assert.match(item('risk/residual').summary,/basis.*volume.*counterparty/i)
})

test('The forecast uses plans available at 14:00. Replacing later observations leaves it intact',()=>{
  const pending=['profit/forecast'],seen=new Set<string>()
  while(pending.length){
    const id=pending.pop()!
    if(seen.has(id))continue
    seen.add(id)
    for(const e of support(id))pending.push(e.ref.model.slice(4)+'/'+e.ref.item)
  }
  assert.deepEqual([...seen].sort(),['book/hedge','book/mark','book/sale','profit/forecast','profit/plan','risk/exposure','risk/value'])
  assert.match(item('book/mark').summary,/14:00.*\$74/)
  assert.match(item('book/fix').summary,/18:30.*\$78/)
  const [barrels,premium]=numbers('book/sale'),[covered,fixed]=numbers('book/hedge'),[mark]=numbers('book/mark')
  const [unit,freight,pump]=numbers('profit/plan')
  const plan=barrels*unit+freight+pump
  assert.equal(plan,62003)
  assert.deepEqual(inputs('risk/value'),{sale:at('book/sale'),swap:at('book/hedge'),mark:at('book/mark')})
  const sale=barrels*(mark+premium),swap=covered*(fixed-mark)
  assert.deepEqual(numbers('risk/value'),[sale,swap,sale+swap])
  assert.deepEqual([sale,swap,sale+swap],[76000,1600,77600])
  assert.deepEqual(inputs('profit/forecast'),{valuation:at('risk/value'),plan:at('profit/plan'),exposure:at('risk/exposure')})
  const forecast=sale+swap-plan
  assert.equal(forecast,15597)
  assert.ok(item('profit/forecast').summary.includes(money(forecast)))
})

test('Final margin uses only shipped cost, accepted volume, the fix, credit and separate swap settlement',()=>{
  const [made,unit]=numbers('supply/lot'),[sent]=numbers('supply/shipped'),[accepted]=numbers('fulfilment/delivered')
  const [freight]=numbers('supply/freight'),[pump]=numbers('supply/electricity'),[credit]=numbers('fulfilment/credit')
  const [booked,premium]=numbers('book/sale'),[covered,fixed]=numbers('book/hedge'),[fix]=numbers('book/fix')
  assert.equal(made-sent,20)
  assert.equal(accepted,sent)
  assert.equal(accepted,booked)
  const gross=accepted*(fix+premium),swap=covered*(fixed-fix),cost=sent*unit+freight+pump
  assert.deepEqual(inputs('profit/inventory'),{lot:at('supply/lot'),shipped:at('supply/shipped')})
  assert.equal(numbers('profit/inventory')[0],sent*unit)
  assert.deepEqual(inputs('profit/cost'),{inventory:at('profit/inventory'),freight:at('supply/freight'),power:at('supply/electricity')})
  assert.deepEqual(numbers('profit/cost'),[cost])
  const result=gross+swap-cost-credit
  assert.deepEqual([gross,swap,cost,credit,result,result-15597],[80000,-1600,62003,500,15897,300])
  assert.ok(item('profit/final').summary.includes(money(result)))
  assert.deepEqual(inputs('profit/final'),{gross:at('profit/gross'),swap:at('profit/swap'),cost:at('profit/cost'),credit:at('fulfilment/credit')})
  assert.deepEqual(gaps(project,models,at('profit/final')),[])
  assert.deepEqual(gaps(project,models,at('ledger/batch')),[])
})

test('Only the credit offsets the invoice. The proposed six pairs balance without posting',()=>{
  assert.deepEqual(inputs('ledger/net'),{gross:at('profit/gross'),credit:at('fulfilment/credit')})
  assert.match(item('ledger/net').summary,/\$79,500/)
  const rows=item('ledger/batch').evidence.map(e=>e.detail)
  assert.equal(rows.length,6)
  let debit=0,credit=0
  const accounts=rows.map(row=>{
    const pair=row.match(/^Dr (.+?) \$([\d,]+) · Cr (.+?) \$([\d,]+)$/)
    assert.ok(pair,row)
    assert.equal(pair[2],pair[4])
    debit+=Number(pair[2].replaceAll(',',''))
    credit+=Number(pair[4].replaceAll(',',''))
    return [pair[1],pair[3],pair[2]]
  })
  assert.deepEqual(accounts,[
    ['Receivables','Revenue','80,000'],['Allowance','Receivables','500'],
    ['Cost of sales','Inventory','60,000'],['Freight','Carrier payable','2,000'],
    ['Power','Utility payable','3'],['Swap loss','Hedge payable','1,600']
  ])
  assert.deepEqual([debit,credit],[144103,144103])
  assert.match(item('ledger/batch').summary,/\$144,103.*unposted/i)
  assert.equal(item('ledger/review').basis,'unknown')
  assert.match(item('ledger/review').summary,/duplicate/i)
})

test('Missing evidence stops only the affected totals. A later fixing never supplies the forecast',()=>{
  for(const [absent,unaffected] of [
    ['book/fix','profit/cost'],['fulfilment/credit','profit/gross'],['supply/electricity','ledger/net'],
    ['supply/lot','profit/swap'],['book/hedge','ledger/net']
  ]){
    const missing=at(absent)
    const catalog=models.filter(m=>m.id!==missing.model)
    const copy=structuredClone(models)
    const model=copy.find(m=>m.id===missing.model)!
    model.items=model.items.filter(i=>i.id!==missing.item)
    model.links=model.links.filter(l=>l.from!==missing.item)
    const updated=structuredClone(project)
    const member=updated.members.find(m=>m.model===missing.model)!
    member.stamp=stamp(Model.parse(model))
    assert.ok(gaps(updated,copy,at('profit/final')).length,absent)
    assert.ok(gaps(updated,copy,at('ledger/batch')).length,absent)
    assert.deepEqual(gaps(updated,copy,at(unaffected)),[],absent)
    if(absent!=='book/hedge')assert.deepEqual(gaps(updated,copy,at('profit/forecast')),[],absent)
    assert.ok(gaps(project,catalog,at('ledger/batch')).length)
  }
})

test('The batch has a stable identity, an exact account map and one permitted offset',()=>{
  const b=read('subledger')
  assert.deepEqual([b.entity,b.currency,b.period,b.batch,b.status],['Example Producer','USD','Day 42','B42','unsent'])
  assert.equal(b.idempotencyKey,[b.entity,b.period,b.batch].join('/'))
  assert.deepEqual(b.holds,['duplicate check','account mapping review','owner approval'])
  assert.equal(new Set(b.pairs.map(p=>p.id)).size,6)
  assert.equal(b.pairs.length,6)
  assert.deepEqual(b.pairs.find(p=>p.id==='stock').source,at('profit/inventory'))
  assert.equal(b.pairs.filter(p=>p.credit==='1200'||p.credit==='2100'||p.credit==='2110')
    .reduce((sum,p)=>sum+p.amount,0),62003)
  const offset=b.pairs.filter(p=>p.netSet!==null)
  assert.deepEqual(offset.map(p=>[p.deal,p.adjustment,p.netSet]),[['D42',null,b.netSet.key],['D42','C42',b.netSet.key]])
  assert.equal(b.netSet.key,'North Quay/D42/USD')
  assert.deepEqual(b.netSet.exclusions,['L42','F42','P3','H42'])
  const balances=new Map<string,number>()
  for(const [i,p] of b.pairs.entries()){
    assert.ok(Number.isSafeInteger(p.amount)&&p.amount>0)
    assert.notEqual(p.debit,p.credit)
    assert.ok(b.accounts[p.debit]&&b.accounts[p.credit])
    const display=item('ledger/batch').evidence[i]
    assert.ok(display.source.endsWith(b.batch+'/'+p.id))
    assert.equal(display.detail,'Dr '+b.accounts[p.debit]+' '+money(p.amount)+' · Cr '+b.accounts[p.credit]+' '+money(p.amount))
    const source=findItem(models,p.source)
    assert.ok(source,p.id)
    assert.ok(source.summary.includes(money(p.amount)),p.id)
    balances.set(p.debit,(balances.get(p.debit)??0)+p.amount)
    balances.set(p.credit,(balances.get(p.credit)??0)-p.amount)
  }
  assert.equal([...balances.values()].reduce((a,n)=>a+n,0),0)
  assert.equal(balances.get('1100'),79500)
  assert.equal(balances.get('2200'),-1600)
})
