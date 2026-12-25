// REQ-FLOW-002, REQ-RUN-001. A receipt is comparable only after the selected
// mapping puts it on this run's minute axis. Effective time is descriptive.
export type Observation = {
  id:string
  clock:string
  effective:number
  occurred:number
  recorded:number
  visible:Record<string,number|null>
}
export type Rule = {
  cutoff:number
  policy:'wait'|'cutoff'
  role:string
  needs:readonly string[]
  mappings:Record<string,'receipt'>
}

export function mappedReceipt({role,mappings}:Pick<Rule,'role'|'mappings'>, f?:Observation){
  const receipt=f?.visible?.[role]
  if(!f||!f.clock||mappings?.[f.clock]!=='receipt'||receipt==null||!Number.isSafeInteger(receipt)
    ||![f.effective,f.occurred,f.recorded].every(Number.isSafeInteger))return null
  if(f.recorded<f.occurred||receipt<f.recorded)throw Error('Invalid receipt order for '+f.id)
  return receipt
}

export function decide(rule:Rule, facts:readonly Observation[], asOf:number){
  const {cutoff,policy,needs,role}=rule
  if(!Number.isSafeInteger(asOf)||!Number.isSafeInteger(cutoff)||!['wait','cutoff'].includes(policy)
    ||!role||!needs.length||needs.some(x=>!x)||new Set(needs).size!==needs.length)
    throw Error('Invalid decision rule or clock')
  const index=new Map(facts.map(f=>[f.id,f]))
  if(index.size!==facts.length)throw Error('Ambiguous observation identity')
  const horizon=policy==='cutoff'?Math.min(asOf,cutoff):asOf
  const missing:string[]=[], causes:string[]=[]
  let at=cutoff, unresolved=false
  for(const id of needs){
    const receipt=mappedReceipt(rule,index.get(id))
    if(receipt===null){
      missing.push(id)
      unresolved=true
      continue
    }
    if(receipt>horizon)missing.push(id)
    else {
      causes.push(id)
      at=Math.max(at,receipt)
    }
  }
  if(unresolved)return {state:'unresolved',at:null,missing,causes} as const
  if(asOf<cutoff)return {state:'pending',at:null,missing,causes} as const
  if(!missing.length)return {state:'ready',at,missing,causes} as const
  if(policy==='cutoff')return {state:'excluded',at:cutoff,missing,causes} as const
  return {state:'waiting',at:null,missing,causes} as const
}

function midnight(day:string){
  const date=new Date(day+'T00:00:00Z')
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||date.toISOString().slice(0,10)!==day)
    throw Error('Expected the UTC origin day')
  return date.getTime()
}

export function localMinute(day:string,minute:number,zone:string){
  if(!Number.isSafeInteger(minute)||!zone)throw Error('Invalid clock coordinate')
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',
    day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
    .formatToParts(midnight(day)+minute*60000)
  const p=Object.fromEntries(parts.map(({type,value})=>[type,value]))
  return p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute
}

// An offset disambiguates repeated wall times. Round-tripping rejects gaps,
// normalized invalid dates and offsets belonging to another season.
export function cutoffMinute(day:string,zone:string,local:string){
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}[+-]\d{2}:\d{2}$/.test(local))
    throw Error('Expected a dated local minute and explicit UTC offset')
  const minute=(Date.parse(local)-midnight(day))/60000
  if(localMinute(day,minute,zone)!==local.slice(0,16))throw Error('Calendar offset does not match '+zone)
  return minute
}
