// Use the real Projects parser, publication and history operations throughout.
import {isDeepStrictEqual as same} from 'node:util'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Project,update,recovery} from '../../code/projects/state.ts'
import {Model,stamp} from '../../code/projects/model.ts'
import {Portable,preview,publication,visit,overview} from '../../code/projects/views.ts'
import pins from './fixtures/pins.json' with {type:'json'}
import anchors from './fixtures/anchors.json' with {type:'json'}

const base=new URL('../../../../',import.meta.url)
function read(name,root=base){
  try{return readFileSync(new URL(name,root),'utf8')}
  catch(e){if(e.code==='ENOENT')return null;throw e}
}
const fixture=name=>read('./fixtures/'+name+'.json',import.meta.url)
const prefix='specification/proposals/formal-induction/'
const retained='.ai-workspace/work/T-051/results/'
export const sha=text=>createHash('sha256').update(text).digest('hex')
export function inputs(){
  return {shared:read(retained+'shared.json'),visits:read(retained+'before.json'),
    models:read(prefix+'project/models.json'),cases:read(prefix+'evidence/cases.json'),
    readings:read(prefix+'evidence/requests.json'),relation:fixture('witness'),receipt:fixture('receipt')}
}
export const roles=['first','second','guest']

export function openProject(files){
  if(sha(files.visits)!==pins.visits)throw Error('Private history has changed')
  const initial=Project.parse(JSON.parse(files.visits))
  const catalog=(JSON.parse(files.models)??[]).map(m=>Model.parse(m))
  const shared=Portable.parse(JSON.parse(files.shared))
  const back=p=>{
    const result=update(p,catalog,{type:'back'})
    if(result.error)throw Error('Back could not resolve the recorded visit')
    return Project.parse(result.project)
  }
  const earlier=back(back(initial))
  const {layer,x,y,zoom}=initial.view
  const result=update(earlier,catalog,{type:'view',patch:{layer,x,y,zoom}})
  if(result.error||!same(result.project.trail,earlier.trail))throw Error('Cannot recover the earlier route')
  const framed=Project.parse(result.project)
  const guest=overview(shared)
  const starts={first:framed,second:initial,guest:visit(guest,shared.views[0],guest.view.focus)}
  const named=p=>publication(p,[preview(p,shared.views[0].name)])
  for(const project of Object.values(starts)){
    if(!same(named(project),shared))throw Error('A different public view cannot restore this case')
  }
  // Current source status and historical position are separate facts.
  const status=p=>p.view.selection?recovery(p,catalog,p.view.selection):null
  return {start:reader=>structuredClone(starts[reader]),back,named,status}
}

// A trust choice belongs to the caller's fixed comparison, never an import.
// Raw evidence and private route data are excluded from the answer type.
export function resolve(files,selection){
  if(!files.relation||!files.receipt||!files.cases||!files.models||!files.readings||!files.shared)
    return {status:'unresolved'}
  if(sha(files.relation)!==pins.relation||sha(files.receipt)!==pins.receipt)return {status:'conflict'}
  return compareEvidence(files,selection)
}

// Test the relation independently of the byte check. This function never
// supplies a trust root to the reader. The archive retains full-file hashes.
// The read requires only the named case and request at the retained index.
export function compareEvidence(files,selection){
  try{return compareRows(files,selection)}catch{return {status:'conflict'}}
}
function compareRows(files,selection){
  const link=JSON.parse(files.relation),proof=JSON.parse(files.receipt),g=link.grounds
  const cases=JSON.parse(files.cases),requests=JSON.parse(files.readings)
  const witness=cases[g.index],request=requests[g.index]
  if(!witness||!request||g.index!==anchors.index||g.source!==anchors.source)
    return {status:'unresolved'}
  if(sha(files.models)!==link.modelsDigest||sha(files.shared)!==g.publicView||
     sha(JSON.stringify(witness))!==anchors.cases||sha(JSON.stringify(request))!==anchors.readings)
    return {status:'conflict'}
  // An additional row at the same location is an ambiguity even when one
  // pinned row is intact. Distinct roles and positions are independent.
  if(cases.filter(c=>c?.id===witness.id&&c.at===witness.at&&c.role===witness.role).length!==1||
    requests.filter(r=>r?.offeredEvent===request.offeredEvent&&same(r.disclosed,request.disclosed)).length!==1)
    return {status:'conflict'}
  const candidates=JSON.parse(files.models).map(m=>Model.parse(m)).filter(m=>
    m.id===selection?.model&&m.revision===selection.revision&&m.owner===link.publisher)
  const disclosed=proof.rows.filter(row=>row.id===link.event)
  const place=JSON.parse(request.place.snapshot)
  const expected=request.rows.filter(r=>r.event===link.event&&r.kind==='producer').map(r=>r.producer)
  if(link.format!=='multiverse.witness/1'||proof.format!=='multiverse.replay/1'||
     link.reading!=='simulation'||proof.revision!=='g7-replay.1'||
     candidates.length!==1||stamp(candidates[0])!==link.stamp||!same(link.selection,selection)||
     !same(place.question,link.question)||place.selection!==link.event||
     request.offeredEvent!==link.event||!request.available||!same(expected,witness.expected)||
     !same(link.question,proof.question)||link.owner!==proof.owner||link.reading!==proof.reading||
     proof.confirmed.complete!==true||proof.confirmed.through!==link.question.position||
     !witness||witness.id!==link.event||witness.at!==link.question.position||
     witness.role!==link.question.role||disclosed.length!==1||
     !same(witness.expected,disclosed[0].producers))return {status:'unresolved'}
  const row=disclosed[0]
  return {status:'supported',value:{
    relation:link.revision,record:proof.revision,reading:proof.reading,
    owner:proof.owner,subject:proof.question.subject,trial:proof.question.trial,
    branch:proof.question.branch,position:proof.question.position,role:proof.question.role,
    effective:proof.question.effective,known:proof.question.known,
    event:row.id,kind:row.kind,clock:row.clock,eventTime:row.at,eventEffective:row.effective,
    producers:row.producers,witness:g.source+'#/'+g.index
  }}
}
