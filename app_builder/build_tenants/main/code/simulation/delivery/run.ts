import {z} from 'zod'
import {source} from './case.ts'
import identity from './pin.json' with {type:'json'}

// Both roles step through the same clock. Neither a missing fact nor a later
// timestamp changes the set of stops presented to a particular role.
const stops=[source.finish,source.early,source.cutoff,source.entry,source.accepted].map(p=>p.time)
const cutoff=stops.indexOf(source.cutoff.time)
const firstEntry=stops.indexOf(source.early.time)
const last=stops.length-1
const minute=(time:string)=>Number(time.slice(0,2))*60+Number(time.slice(3))
const term=z.enum(['transfer','recording','acceptance','unknown'])
const role=z.enum(['Reviewer','Operator'])
const track=z.enum(['original','branch'])
const cursor=z.int().min(0).max(last)
const afterEntry=cursor.min(firstEntry).nullable()
const Branch=z.strictObject({available:afterEntry,authorised:afterEntry,accepted:afterEntry})
  .refine(b=>b.accepted===null||(b.available!==null&&b.available<=b.accepted&&b.authorised!==null&&b.authorised<=b.accepted),
    'A fresh decision needs both checks first.')
type Branch=z.infer<typeof Branch>
const Saved=z.strictObject({
  format:z.literal('shipment/1'),rules:z.literal(identity.digest),source:z.unknown(),
  role,term,track,cursor,branch:Branch.nullable()
}).refine(r=>r.track==='original'||!!r.branch,'Missing branch')
export type Term=z.infer<typeof term>
export type Role=z.infer<typeof role>
type Track=z.infer<typeof track>
type Session=Pick<z.infer<typeof Saved>,'role'|'term'|'track'|'cursor'|'branch'>&{generation:number,playing:boolean}
export type Action={type:'play'|'pause'|'step'|'fork'|'discard'|'available'|'authorised'|'accept'}|
  {type:'tick',generation:number}|{type:'seek',at:number}|{type:'role',name:Role}|{type:'track',name:Track}|
  {type:'term',term:Term}

export function start():Session{
  return {role:'Reviewer',term:'recording',track:'original',cursor:0,branch:null,generation:0,playing:false}
}

function until(pos:number|null,at:number){return pos!==null&&pos<=at?pos:null}
function checks(s:Session){
  const branch=s.track==='branch'?s.branch:null
  const available=until(branch?.available??null,s.cursor),authorised=until(branch?.authorised??null,s.cursor)
  const accepted=until(branch?.accepted??null,s.cursor)
  const mayCheck=!!branch&&s.cursor>=firstEntry&&s.role==='Reviewer'&&accepted===null
  return {available,authorised,accepted,mayCheck,canAccept:mayCheck&&available!==null&&authorised!==null}
}

export function update(s:Session,m:Action):Session{
  if(m.type==='tick'&&(!s.playing||s.generation!==m.generation))return s
  const paused={...s,generation:s.generation+1,playing:false}
  switch(m.type){
    case 'pause':return paused
    case 'play':return {...paused,playing:s.cursor<last}
    case 'step':case 'tick':{
      const next=Math.min(last,s.cursor+1)
      return {...paused,cursor:next,playing:m.type==='tick'&&next!==cutoff&&next<last}
    }
    case 'seek':return cursor.safeParse(m.at).success?{...paused,cursor:m.at}:paused
    case 'role':return {...paused,role:m.name}
    case 'term':return {...paused,term:m.term}
    case 'track':return s.branch?{...paused,track:m.name}:paused
    case 'fork':return s.branch?paused:{...paused,cursor:firstEntry,track:'branch',
      branch:{available:null,authorised:null,accepted:null}}
    case 'discard':return {...paused,branch:null,track:'original'}
    case 'available':case 'authorised':case 'accept':{
      const {mayCheck,canAccept,available,authorised}=checks(s)
      if(!mayCheck||(m.type==='accept'&&!canAccept))return paused
      // Editing an earlier event cuts the dependent future, even if the
      // same input is subsequently chosen again.
      const branch={available,authorised,accepted:m.type==='accept'?s.cursor:null}
      if(m.type!=='accept')branch[m.type]=branch[m.type]===null?s.cursor:null
      return {...paused,branch}
    }
  }
}

type Fact=Exclude<Term,'unknown'>
type Visible={kind:Fact,time:string,known:string,source:string,simulated:boolean}
function evidence(s:Session,branch:Branch|null){
  const now=stops[s.cursor]
  const entry=branch?source.early:source.entry
  const received=s.role==='Operator'?source.finish.time:entry.time
  const accepted=branch?(branch.accepted===null?undefined:stops[branch.accepted]):source.accepted.time
  const events:Visible[]=[]
  const facts:Partial<Record<Fact,string>>={}
  function add(kind:Fact,time:string,known:string,label:string,simulated=false){
    if(time>now||known>now)return
    events.push({kind,time,known,source:label,simulated})
    facts[kind]=time
  }
  add('transfer',source.finish.time,received,source.finish.evidence)
  add('recording',entry.time,entry.time,entry.evidence,!!branch)
  if(accepted)add('acceptance',accepted,accepted,branch?'New simulated answer':source.accepted.evidence,!!branch)
  const selected=s.term==='unknown'?undefined:facts[s.term]
  return {events,facts,delta:selected?minute(selected)-minute(source.cutoff.time):null}
}

export function project(s:Session){
  const original=evidence(s,null),branch=s.branch&&evidence(s,s.branch)
  const current=s.track==='branch'&&branch?branch:original
  const {available,authorised,mayCheck,canAccept}=checks(s)
  return {...current,now:stops[s.cursor],cutoff:source.cutoff.time,last,
    available:available!==null,authorised:authorised!==null,mayCheck,canAccept,
    comparison:branch?{original,branch,first:s.cursor>=firstEntry?source.early.time:null}:null}
}

export const save=({cursor,branch,role,term,track}:Session)=>JSON.stringify({
  format:'shipment/1',rules:identity.digest,source,role,term,track,cursor,branch
})
export function openRun(json:string):Session{
  if(json.length>128000)throw Error('Run too large')
  const r=Saved.parse(JSON.parse(json))
  if(JSON.stringify(r.source)!==JSON.stringify(source))throw Error('Shipment sources changed')
  return {...start(),cursor:r.cursor,role:r.role,term:r.term,track:r.track,branch:r.branch}
}
