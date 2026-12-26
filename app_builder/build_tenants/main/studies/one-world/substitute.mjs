// Independent bounded diagnostic implementation: a forward support table, not
// the returned recursive analyser. Compatible on authorised v3 answer fixtures.
// This experiment does not qualify a replacement for arbitrary untrusted JSON.
export function diagnose({format,answer:a}){
 if(format!=='multiverse.g7-flow/3'||!a?.question)throw Error('Unsupported diagnosis input')
 const q=a.question, facts=a.facts??[], pins=a.inputs??[], by=new Map(facts.map(f=>[f.id,f]))
 if(q.trial!==null&&facts.some(f=>f.at>a.confirmed.through||f.at>q.known||f.effective>q.effective||(f.known!==undefined&&f.known>q.known)))throw Error('Future fact')
 const duplicates=new Set([...facts,...pins].filter((f,i,all)=>all.findIndex(x=>x.id===f.id)!==i).map(f=>f.id))
 const supported=new Set(pins.filter(p=>!duplicates.has(p.id)).map(p=>p.id))
 const at=new Map(pins.map(p=>[p.id,p.at??-Infinity]))
 for(const f of [...facts].sort((a,b)=>(a.order??a.at)-(b.order??b.at))){
  at.set(f.id,f.at)
  if(!duplicates.has(f.id)&&(q.role!=='record'||f.order!==undefined)&&f.causes.every(id=>supported.has(id)&&at.get(id)<=f.at&&(!by.has(id)||by.get(id).order===undefined||f.order===undefined||by.get(id).order<f.order)))supported.add(f.id)
 }
 const mapped=f=>!!a.calendar&&['valuation','ledger','inbox','calendar'].includes(f.clock)
 const d=facts.filter(f=>f.kind==='decision').at(-1),evidence=[]
 for(const id of d?.causes??[]){if(!supported.has(id))break;evidence.push(id)}
 let state='unresolved'
 if(d&&supported.has(d.id)&&mapped(d)){
  const states=Object.values(d.inputs??{})
  const consistent=states.length&&states.every(s=>(!s.consumed||s.admitted)&&(!s.admitted||s.available))
  const ready=d.state!=='ready'||states.every(s=>!s.required||(s.available&&s.admitted&&s.consumed))
  const seals=d.causes.map(id=>by.get(id)).filter(f=>f?.kind==='seal')
  const blocked=d.state!=='blocked'||(a.confirmed.complete&&seals.length===1&&seals[0].at===d.at&&seals[0].actor===d.actor&&mapped(seals[0]))
  if(consistent&&ready&&blocked&&['ready','blocked','waiting'].includes(d.state))state=d.state
 }
 const mechanism=[]
 if(q.role==='record')for(const id of a.path??[]){
  const f=by.get(id),previous=mechanism.at(-1)
  if(!f||!supported.has(id)||!mapped(f)||(previous&&!f.causes.includes(previous)))break
  mechanism.push(id)
 }
 const chain=mechanism.map(id=>by.get(id))
 const durations=mechanism.length===(a.path??[]).length&&chain.map(f=>f.kind).join('/')==='start/calculated/recorded/desk/receipt'?
  [chain[1].at-chain[0].at,chain[2].at-chain[1].at,chain[4].at-chain[3].at]:null
 return {format,diagnosis:structuredClone({question:q,confirmed:a.confirmed,state,evidence,durations,mechanism})}
}
