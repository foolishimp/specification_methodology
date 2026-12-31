import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {verifyWorkspace} from '../../../code/executive/project.ts'
import {pin,ref,stamp,findItem,key} from '../../../code/projects/model.ts'
import {worlds,citations,project,models,nativeFiles,record,target} from './model.mjs'
import {sha,read,local,json} from './io.mjs'

const entry='examples/self-evolution/challenge-project.json'
const previous=await verifyWorkspace(JSON.parse(read(entry)))
const history=previous.applications[4].reviews
assert.equal(history[4].brief.feedback,'i want to discuss this scope, and red team challenge it before implementing')
const archive='contracts/stdo4/baseline-20261229.tar.gz'
const pins='contracts/stdo4/INPUTS.sha256'
const contract='specification/requirements/STDO_4.md'
const paths=[...new Set([...citations.map(c=>c.path),contract,archive,pins,'stdo_app_builder.json',
  'specification/REFERENCE_FRAME_BASIS.md','examples/project-recovery/project.json',
  'build_tenants/main/code/executive/history.ts','build_tenants/main/package-lock.json'])]
const byPath=new Map(paths.map(path=>{
  const hash=sha(read(path))
  const authority=path===record?'T-001 Executive report on ca07ef92 only':
    path.startsWith('contracts/')?'Adopted STDO working inputs only':
    path.startsWith('specification/')?'Multiverse product text at this snapshot':
    path.startsWith('examples/')?'Multiverse example owner, recorded contents only':
    path.includes('/studies/')?'Study author, experiment only':
    path.includes('/tests/')?'Test author, assertions only':'Multiverse tenant or definition owner, file contents only'
  return [path,{path,revision:'sha256:'+hash,sha256:hash,authority}]
}))
const sources=Array.from(byPath.values())
const at=s=>s.model+'/'+s.item
const obs=s=>'observation:'+at(s)
const observations=citations.map(({subject,path,line,anchor})=>{
  const text=read(path).toString().split('\n')[line-1]
  const row=subject.model==='observation'&&['count','reverse'].includes(subject.item)
  const measurement=row?{field:'first focus count',unit:'key presses',visit:1,
    direction:subject.item==='count'?'Tab':'Shift+Tab',value:Number(text.split('|')[2].split(',')[0])}:undefined
  if(row)assert.equal(measurement.value,subject.item==='count'?5:19)
  return {id:obs(subject),subject,source:byPath.get(path),locator:{line,anchor,lineSha256:sha(text)},
    kind:row?'reported measurement':path===record?'report excerpt':'source inspection',
    ...(path===record?{build:'ca07ef92',eventTime:null,knownBy:'2026-12-29 ACDT',section:'Keyboard observations'}:{}),
    ...(path===entry?{pointer:'/applications/4/reviews/4/brief/feedback'}:{}),
    measurement}
})
const model=[],purpose=[],knowledge=[],entities=[],claims=[],relationships=[]
const actors=['reader','author','reviewer','people visible through a shared trail','omitted claimants']
for(const {model:m,challenge} of worlds){
  const scope=pin(m), members=m.items.map(i=>ref(scope,i.id))
  model.push({subject:scope,stamp:stamp(m),predecessor:null,owner:m.owner,scope:m.title,
    context:'urn:stdo-app-builder:bounded-context:main',standing:'initial local draft',roots:[members[0]]})
  purpose.push({subject:scope,question:m.summary,beneficiaries:['modeller','Jim'],affected:actors,
    outcome:'Explain '+m.title+' and identify its limits before considering a change.',
    limits:'Local inspection of the named sample only',disproof:challenge})
  knowledge.push({subject:scope,purpose:scope,required:members,
    test:'Recover each exact field or source line. Challenge the reading against the stated disproof.',
    assumption:'The retained text represents the named snapshot.',uncertainty:'Runtime and human transfer require separate observations.',
    time:'Source snapshot read 29 December 2026 ACDT. Event times unknown unless separately given.',
    authority:'See the source on each observation',disproof:challenge})
  for(const i of m.items){
    const subject=ref(scope,i.id), links=m.links.filter(l=>l.from===i.id)
    const dependencies=links.filter(l=>l.kind!=='relation').map(l=>l.to)
    const question=at(subject)
    const unknown=i.basis==='unknown'
    const reading=i.basis==='assumed'||i.kind==='Proposed experiment'?'hypothetical':
      ['Recorded count','Recorded event','Counterexample','Recorded feedback'].includes(i.kind)?'instantiated':
      i.basis==='observed'?'implementation or record':'formal or proposed'
    const claim={subject,kind:i.kind,basis:i.basis,reading,meaning:i.summary,
      support:[obs(subject)],dependencies,counterevidence:question==='observation/count'?[obs(target('observation','reverse'))]:[],
      qualification:i.evidence[0].detail,standing:'draft',decider:'Source owner for meaning. Jim for Product change.',
      assurance:unknown?'unresolved':i.basis==='observed'?'F_D locator, F_P reading':'F_P interpretation only'}
    claims.push(claim)
    const value=v=>({status:'value',value:v})
    entities.push({subject,testFor:scope,aspects:{
      identity:value({ref:subject,kind:i.kind,distinction:'A repeated title or visit does not create a new source.'}),
      boundary:value({world:m.title,role:i.title}),
      authority:value({source:byPath.get(citations.find(c=>key(c.subject)===key(subject)).path).authority,
        interpretation:'Study Writer',decision:claim.decider}),
      state:value({basis:i.basis,reading,standing:'draft'}),
      evidence:value({claim:subject,observations:claim.support}),
      treatment:value(i.evidence[0].detail),
      covariance:value({recheckOnChange:dependencies,ownObservation:obs(subject),purpose:scope}),
      ambiguity:unknown?{status:'unknown',question:i.title}:value(challenge)
    }})
  }
  for(const l of m.links){
    const from=ref(scope,l.from)
    relationships.push({id:at(from)+'→'+at(l.to),scope,from,fromKind:findItem(models,from).kind,
      to:l.to,toKind:findItem(models,l.to).kind,kind:l.kind,role:l.input??null,mapping:l.label,
      grounds:[obs(from),obs(l.to)],loss:l.kind==='relation'?'Context only, supplies no proof':
        'Native support links establish availability only. Check meanings separately.'})
  }
}
const behaviour=[
  ['apps/return','ready','Back button','navigate(back)','disabled on empty trail'],
  ['computation/pop','Project × Catalogue × Back','Update','Project with prior View','empty returns unchanged project and error'],
  ['software/update','n visits, n > 0','slice at n − 1','n − 1 visits','negative index refused'],
  ['software/host','updated project','resume','focus(place, scrollY)','missing source targets location'],
  ['software/focus','mounted view','interpret focus','focused control','missing target falls back to location'],
  ['software/save','confirmed prior copy','Save','readback receipt','do not retry unknown outcome blindly'],
  ['modelling/collision','same pin','different bytes affecting content','import refused','keep current library'],
  ['runtime/replay','playing','restart','index zero','ignore a stale tick'],
  ['evolution/shortcut','reopened evidence','proposed direct key','one prior visit','no work or change on empty trail'],
  ['multiverse/build','reviewed composition','separately authorised build','candidate for comparison','withhold if unapproved']
].map(([id,before,event,after,limit])=>({subject:target(...id.split('/')),before,event,after,limit}))
// These reductions describe this path only. The tests run the tenant functions.
const patterns=[
  ['map','representation/list','Item[]','one row per available item','no write','item count','dropping a supported row'],
  ['fold','navigation/visit','Project and ordered Msg[]','final Project and ordered commands','simulation only','message count','reverse two follows'],
  ['Update','software/update','Project, Catalogue, Msg','Project or unchanged input with error','no write','one requested step','mutation of the input'],
  ['View','representation/camera','Host','map and Inspector','render only','current graph','zoom changes selected revision'],
  ['Commands','software/host','Host and Message','Host with ordered Command[]','focus on successful return','one focus for this path','save on Back'],
  ['Sequence','computation/sequence','saved Project and library','resolved visit or explanation','focus target','one resume','stale revision accepted'],
  ['Choice','computation/resolve','Pin or Ref and Catalogue','available, missing, conflict or outside','no write','current members','accept same title instead of pin'],
  ['Return','computation/pop','nonempty View[]','last View and prefix','no domain effect','one visit','empty trail changes state']
].map(([pattern,id,input,output,effects,bound,falsifier])=>({pattern,subject:target(...id.split('/')),input,output,effects,bound,falsifier}))
const grant={origin:'Jim via T-039 direct intake, 29 December 2026',delegate:'Multiverse direct Writer',
  interval:'This assignment through return, subject to revocation',scope:'02-model and private local tests',
  excludes:['real trail disclosure','live dispatch','owner decision','publication','deployment','commit'],
  jointEffect:'No combined disclosure grant',revocation:'Stop at effective revocation. Unknown ordering holds the dependent act.'}
const duties=[
  ['adopting owner','purpose or material change','investigate combined effects, omissions and rights before use'],
  ['preparer','material update','disclose contrary evidence and limitations before judgement'],
  ['executor','first effect','check current grant and safeguards'],
  ['independent custodian','observation','preserve lawful evidence and report loss'],
  ['examiner and separate decider','challenge or discrepancy','give safe reasons and order timely correction'],
  ['duty bearer','breach','notify, remedy and record delivery on original clock']
].map(([holder,trigger,owed])=>({holder,trigger,owed,appointedPerson:null,deadline:null,delivery:null,breach:null}))
const assessment={
  coverage:'Prepared offline example. No accepted ledger entries, independent assessment or full conformance.',
  acceptedLedger:[],publication:false,grant,duties,
  recourse:{effect:'Disclosure of saved activity, including inference across views and omissions',
    standing:'Any affected person, even without an ID. The local roster cannot establish completeness.',
    threshold:'Could change a protected choice, owed response or exposure over the shared history',
    independentPopulationStudy:null,confidentialExaminer:null,impartialDecider:null,appointmentAuthority:null,
    refusalReview:null,deadline:null,route:'Missing. Hold disclosure and preserve lawful duties, evidence and challenge.'},
  predicates:[
    {subject:'Purpose of local investigation',by:'F_P',result:'indeterminate',gap:'Independent affected-person inquiry outstanding'},
    {subject:'Private disclosure under this grant',by:'F_D',result:'falsified',witness:'Explicitly excluded and independent routes missing'},
    {subject:'Shortcut helps a person',by:'F_P',result:'indeterminate',gap:'Keyboard script measures presses only'}],
  unassessed:['Owner selection of a shortcut (F_H)','Unaided construction','Independent assurance','Successor causation','Timely recourse'],
  conflicts:[{claim:target('observation','count'),rival:'Five is a universal or shortest cost.',
    challenge:'The reverse path starts at 19. Neither direction settles human effort. Compare unaided trials.'}],
  decisions:[{actor:'Jim',basis:contract,decision:'Adopt the pinned working interfaces for Multiverse only'},
    {actor:'Jim',question:'Retain the button, try a shortcut or defer?',decision:null,requires:'F_H'}],
  clocks:{history:'ca07ef92 report, visit ordinal, direction and width. No wall time supplied.',
    replay:'Local generation and visit index only',duty:'Preserve trigger and original deadline. No supplied finite bounds.',
    conversion:null},
  change:{purpose:'Revisit tests and distinctions for a new purpose.',source:'Recheck affected claims and their support closure.',
    correction:'Append a new reading. Preserve the earlier event and original obligations.',
    rule:'Use a new revision and compare behind the same button. No supersession here.'},
  next:'Report a disproof, blocked read or reserved decision to the Executive. Seek independent review and unaided trial before reliance.'
}
const evidence={
  format:'Multiverse local study draft 1',entry:project.view.selection,
  basis:{definition:'stdo_app_builder.json',method:JSON.parse(read('stdo_app_builder.json')).constitution.stdo.basis,
    contract,archive,pins,files:sources,checkpoint:'26f86e6c2e510811a04b2e603507971c92eb53d8 plus working inputs identified by content'},
  model,purpose,knowledge,identityAndBehaviour:{entities,behaviour},
  evidenceAndClaims:{observations,claims},
  relationshipsAndComposition:{relationships,patterns,
    paths:[{obligation:target('navigation','visit'),operation:target('apps','return'),
      computation:target('computation','pop'),realisation:target('software','update'),
      source:target('implementation','slice'),test:target('implementation','test'),
      invocation:target('observation','route'),limit:'Historical button event only. Current code has its own replay.',
      alternative:target('evolution','shortcut')}],
    projection:{owner:'Study Writer',native:'Projects keeps items, roles and pins. Carry this sidecar separately for evidence, decisions and rights.',
      loss:'No execution, review bodies, disclosure consent or ledger authority transfers. Keep private history local.',
      example:{path:entry,subject:target('apps','feedback'),format:previous.format,
        ancestry:history.map(({id,previous,brief},i)=>({id,previous,revision:brief.revision,pointer:'/applications/4/reviews/'+i}))}}},
  assessmentAndChange:assessment}
const lock=json('snapshot.json')
assert.equal(sha(JSON.stringify(evidence)),lock.draft,'Study inputs changed. Review affected uses before creating another revision.')
for(const [file,bytes] of Object.entries(nativeFiles))assert.equal(sha(bytes),lock.native[file],file)
const files={...nativeFiles,'evidence.json':JSON.stringify(evidence,null,2)+'\n'}
for(const [name,bytes] of Object.entries(files)){
  if(process.argv[2]==='--write')writeFileSync(local(name),bytes)
  else assert.ok(readFileSync(local(name),'utf8')===bytes,'Generated bytes differ: '+name)
  console.log(sha(bytes),name)
}
