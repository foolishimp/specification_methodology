// Run the supplied investigation, then inspect its computation with the same Product.
import {Model,findModel,key,pin,ref,stamp} from '../../code/projects/model.ts'
import {Project,createProject,connections,connectionPlace,update,recovery,gaps} from '../../code/projects/state.ts'
import {answer,missing} from './observation.mjs'

const folder='build_tenants/main/code/projects/'
const stateFile=folder+'state.ts', modelFile=folder+'model.ts'
const adapter='build_tenants/main/studies/navigation-calculus-4/recovery.mjs'
const projectFile='examples/project-recovery/project.json', modelsFile='examples/project-recovery/models.json'
const machineKey='project-recovery@1', root='replay'
const libraries=[['original','Supplied models'],['missing','Omit transfer'],['changed','Edit transfer@1'],['newer','Only transfer@2']]
const actions=[['rule','1 · Follow uses'],['target','2 · Follow reads'],['back','3 · Product Back']]
const label=(list,value)=>list.find(([k])=>k===value)[1]
const address=item=>root+'/'+item
const path=r=>r.model+'@'+r.revision+'/'+r.item
const sourceAddress=r=>'project-recovery/'+path(r)
const expectedPin={model:'transfer',revision:'1'}
const expected={...expectedPin,item:'place'}
const pinOfStart={model:'recovery',revision:'1'}
const start={...pinOfStart,item:'gap'}
const rule={...start,item:'match'}

function followInput(project,models,role,target){
  const selection=project.view.selection
  const edge=connections(project,models,selection).find(c=>
    c.direction==='out'&&c.link.kind==='input'&&c.link.input===role&&key(c.ref)===key(target))
  if(!edge)throw Error('Required project connection absent · '+role)
  const message={type:'follow',link:edge.link,fromFocus:connectionPlace(edge.ref,edge.direction,edge.link)}
  const result=update(project,models,message)
  return {before:project,message,...result}
}
export function investigate(input,{library,action}){
  const original=Project.parse(input.project)
  if(!original.view.selection||key(original.view.selection)!==key(start))throw Error('Unexpected recovery origin')
  for(const target of [expectedPin,pinOfStart]){
    if(!original.members.some(m=>key(m)===key(target)))throw Error('Missing project member '+key(target))
  }
  const source=input.models.map(m=>Model.parse(m))
  for(const member of original.members)if(!findModel(source,member))throw Error('Unavailable supplied member '+key(member))
  if(!libraries.some(([k])=>k===library)||!actions.some(([k])=>k===action))throw Error('Unknown replay')
  const models=source.flatMap(m=>{
    if(key(pin(m))!==key(expectedPin)||library==='original')return [m]
    if(library==='missing')return []
    return [Model.parse(library==='newer'?{...m,revision:'2'}:{...m,summary:m.summary+' (edited copy)'})]
  })
  const steps=[followInput(original,models,'rule',rule)]
  if(steps[0].error)throw Error(steps[0].error)
  if(action!=='rule')steps.push(followInput(steps[0].project,models,'target',expected))
  if(action==='back'){
    const before=steps.at(-1).project, message={type:'back'}
    steps.push({before,message,...update(before,models,message)})
  }
  const issues=gaps(original,models,start)
  const status=recovery(original,models,expected)
  const member=original.members.find(m=>key(m)===key(expectedPin))
  const candidate=findModel(models,expectedPin)
  return {original,models,steps,issues,status,member,candidate,after:Project.parse(steps.at(-1).project)}
}

// Only this topology and the original source extracts are carried in the page.
// Evidence, links with revision pins, and both project states are built on each read.
const items=[
  ['decision','Can I reach the saved place?','Decision','Follow two saved links in Project recovery. Change the library to see why the same trail can lead to a different result.',stateFile],
  ['input','Saved input','Input','The project carries a selection, a trail and two kept references. Evidence lives in the separately supplied models.',projectFile],
  ['support','Required evidence','Rule','The saved conclusion needs a library assumption and a rule. The rule needs the saved place. Only input and evidence links supply support.',stateFile],
  ['match','Revision check','Rule','Look for one matching ID and revision. Compare its local stamp with the project member, then check the item. A stamp cannot establish authorship.',modelFile],
  ['update','Follow or refuse','Transition','Check the actual outgoing link and its destination. An accepted Follow pushes the origin. A refusal keeps the project unchanged.',stateFile],
  ['result','Returned state','Result','Compare the selected item and trail before and after the chosen action. Product Back pops the last successful visit, even after a refusal.',stateFile],
  ['reader','Inspect the computation','Implementation','This page creates a second project from the local result. Its items and connections are navigated with the same Product functions.',adapter]
]
const edges=[
  ['decision','result','See the outcome'],['decision','support','Check support'],
  ['result','update','Trace the action'],['update','match','Check admission'],
  ['update','input','Read the message'],['match','input','Compare inputs'],
  ['support','match','Resolve the target'],['input','decision','Return to question'],
  ['result','reader','Inspect this trace'],['reader','decision','Follow the decision']
]
const stepText=s=>s.message.type==='back'?'Back':'Follow “'+s.message.link.label+'”'
const outcome=s=>s.error?'Refused':path(s.project.view.selection)
function facts(run){
  const {original,models,steps,issues,status,after}=run
  const last=steps.at(-1)
  return {
    decision:stepText(last)+' → '+outcome(last),
    input:path(original.view.selection)+' · '+models.map(m=>m.id+'@'+m.revision).join(', '),
    support:issues.length?issues.length+' support gap':'No support gaps',
    match:path(expected)+' · '+(status??'available'),
    update:stepText(last)+' · '+(last.error?'refused':'accepted'),
    result:'Trail '+last.before.trail.length+' → '+after.trail.length+' · '+path(after.view.selection),
    reader:steps.length+(steps.length===1?' action · ':' actions · ')+after.kept.length+' kept'
  }
}
export function traceModel(run,values,revision){
  const valuesByItem=facts(run)
  const id='local/recovery-trace'
  const details={
    decision:{request:run.steps.at(-1).message,result:run.steps.at(-1).error??'accepted'},
    input:{member:run.member,origin:run.original.view.selection},
    match:{target:expected,recovery:run.status,stamp:run.candidate?stamp(run.candidate):null},
    support:{claim:start,gaps:run.issues},
    update:run.steps.map(s=>({message:s.message,refusal:s.error??null})),
    result:{view:run.after.view,trail:run.after.trail.length,kept:run.after.kept},
    reader:{project:run.original.id,library:values.library,action:values.action}
  }
  const basis=values.library==='original'?'observed':'assumed'
  return Model.parse({
    format:'multiverse.model/1',id,revision,title:'Project recovery · local trace',owner:'Navigation study',
    summary:'Read-only local replay · '+label(libraries,values.library)+' · '+label(actions,values.action),
    items:items.map(([item,title,kind,summary,source])=>({
      id:item,title,kind,summary,basis,evidence:[{title:'Local replay · '+values.library,detail:valuesByItem[item],source},
        {title:'Execution data',source:stateFile,detail:JSON.stringify(details[item])}]
    })),
    links:edges.map(([from,item,label])=>({from,to:ref({model:id,revision},item),kind:'relation',label}))
  })
}
// The lab retains the full visit history. This inner project replays one incoming
// edge (or a direct selection) against the current trace, with no hidden store.
export function inspectTrace(model,item,from){
  const models=[model], target=id=>ref(pin(model),id)
  let project=createProject('local-inspector','Inspect project recovery')
  function apply(message){
    const change=update(project,models,message)
    if(change.error)throw Error(change.error)
    project=change.project
  }
  apply({type:'add',pin:pin(model)})
  apply({type:'select',ref:target(from??item)})
  if(from){
    const edge=connections(project,models,project.view.selection).find(c=>
      c.direction==='out'&&!c.problem&&key(c.ref)===key(target(item)))
    if(!edge)throw Error('Unavailable trace connection')
    apply({type:'follow',link:edge.link,fromFocus:connectionPlace(edge.ref,edge.direction,edge.link)})
  }
  const selected=project.view.selection
  if(key(selected)!==key(target(item))||gaps(project,models,selected).length)throw Error('Incomplete trace')
  return Project.parse(project)
}

const excerpts={
  match:[modelFile,'export function content','export function findItem'],
  support:[stateFile,'export function gaps','export function search'],
  update:[stateFile,'export function update',"    case 'back':"],
  result:[stateFile,"    case 'back':","    case 'keep':"],
  decision:[stateFile,'function classify','export function problem'],
  reader:[adapter,'export function inspectTrace','const excerpts=']
}
export function installRecovery({text,nodes,group,link}){
  const snippets={}
  for(const [id,[source,begin,end]] of Object.entries(excerpts)){
    const body=text(source), at=body.indexOf(begin), stop=body.indexOf(end,at+begin.length)
    if(at<0||stop<0)throw Error('Missing source extract '+source)
    const line=body.slice(0,at).split('\n').length
    snippets[id]={source,line,code:body.slice(at,stop).trimEnd()}
  }
  const input={project:JSON.parse(text(projectFile)),models:JSON.parse(text(modelsFile)),snippets}
  // Refuse stale or incompatible fixtures before replacing either output.
  investigate(input,{library:'original',action:'target'})
  const common={owner:'Navigation study',standing:{kind:'formal',label:'Formal · runtime design'},basis:'Implemented',generated:true,source:adapter}
  group('project/project-recovery',root,'Recovery in motion','Select a step to inspect a real project replay. Change one library assumption in an isolated copy.',{...common,kind:'Investigation'})
  const icons={decision:'GitFork',input:'Database',support:'BookOpen',match:'Scale',update:'Workflow',result:'History',reader:'Eye'}
  for(const [item,title,kind,summary,source] of items)
    group(root,address(item),title,summary,{...common,kind,source,traceItem:item,icon:icons[item]})
  function wire(from,to,label,guarded=false){
    link(from,to,label)
    const edge=nodes[from].links.at(-1)
    edge.generated=true
    if(guarded)edge.guarded=true
  }
  for(const [from,to,label] of edges)wire(address(from),address(to),label,true)
  for(const [item,target] of [['decision',start],['support',rule],['input',expected]]){
    wire(address(item),sourceAddress(target),'Open original record')
    wire(sourceAddress(target),address(item),'Run local investigation')
  }
  wire(address('reader'),'transition','Inspect the lab reducer')
  const entry=address('decision')
  nodes.mv.shortcut={label:'Run project recovery',to:entry}
  nodes['project/project-recovery'].shortcut=nodes.mv.shortcut
  return input
}

const json=value=>JSON.stringify(value,null,2)
export const projectRecovery={
  key:machineKey,revision:'1',subjects:[root,...items.map(([item])=>address(item))],
  controls:[
    {key:'library',label:'Model library',branch:true,initial:'original',options:libraries},
    {key:'action',label:'Project action',branch:true,initial:'target',options:actions}
  ],
  available:d=>!!d.inputs?.[machineKey]?.project&&Array.isArray(d.inputs[machineKey].models),
  read(d,values,n,via){
    const input=d.inputs[machineKey]
    const run=investigate(input,values)
    const {original,models,steps,issues,status,member,candidate,after}=run
    const item=n.traceItem??'decision'
    const edge=via?.edge&&d.nodes[via.from]?.links.find(l=>l.guarded&&l.id===via.edge&&l.to===n.id)
    const from=edge?d.nodes[via.from].traceItem:undefined
    const revision=[d.revision,values.library,values.action].join('/')
    const model=traceModel(run,values,revision)
    if(edge&&(!from||!model.links.some(l=>l.from===from&&l.to.item===item&&l.label===edge.label)))
      throw Error('Trace link does not match the generated model')
    const inspector=inspectTrace(model,item,from)
    const selected=inspector.view.selection.item
    const observation=model.items.find(x=>x.id===selected).evidence[0]
    const originalCase=values.library==='original'
    const mode=label(libraries,values.library)
    const basis=originalCase?{kind:'observed',label:'Observed · local execution',origin:'local-execution'}:
      {kind:'simulated',label:'Hypothetical · '+mode}
    const result=value=>answer(value,basis,stateFile)
    const evidence=answer(observation.detail,basis,observation.source)
    const last=steps.at(-1)
    const reason=steps.find(s=>s.error)?.error??issues[0]
    const check=status?'Recovery · '+status:'Exact target available'
    const support=issues.length?missing(issues.length+' support gap',stateFile,originalCase?undefined:basis):result('No support gaps')
    const relation=from?'Follow '+from+' → '+selected:'Select '+selected
    const context={
      kind:basis.kind,summary:basis.label+' · '+stepText(last)+' · '+(last.error?'refused':path(after.view.selection)),
      rows:[['Library',mode],['Action',label(actions,values.action)],['Outcome',facts(run).result],
        ['Admission',check],['Support',issues.join(' ')||'No support gaps'],['Trace project',relation],['Trace evidence',evidence.standing+' · '+evidence.value],
        ['Runtime pin',model.id+'@'+revision],['Implementation',stateFile]]
    }
    const transition='Start · '+path(original.view.selection)+' · trail '+original.trail.length+'\n'+steps.map(s=>stepText(s)+' · '+(s.error?'refused':path(s.project.view.selection))+
      ' · trail '+s.before.trail.length+' → '+s.project.trail.length).join('\n')
    const details=[]
    const snippet=input.snippets[item]
    if(snippet)details.push(['Implementation · '+snippet.source.split('/').pop()+' L'+snippet.line,
      snippet.source+'\nSHA-256 '+d.sources[snippet.source]+'\n\n'+snippet.code])
    if(item==='input'||item==='match')details.push(['Member and library',json({member,available:models.map(m=>({...pin(m),stamp:stamp(m)})),target:expected})])
    if(item==='support')details.push(['Support returned by gaps()',json({selection:original.view.selection,issues})])
    details.push(['Messages and results',json(steps.map(s=>({message:s.message,error:s.error??null,before:s.before.view,after:s.project.view})))],
      ['Original project',json(original)],['Returned project',json(after)],
      ['Generated Model',json(model)],['Generated Project',json(inspector)])
    const notes=[reason?'Product response for this copy · '+reason:
      actionNote(values.action)]
    if(item==='support'||item==='decision')notes.push('Support checks follow recorded links. The fresh-browser premise is an assumption, even with no gaps.')
    if(item==='match')notes.push('Saved '+member.stamp+' · '+(candidate?'local '+stamp(candidate):'no matching revision'))
    return {
      arrival:edge?.id,answers:{Evidence:evidence},context,
      panel:{id:'recovery',title:'Project recovery · local replay',primary:evidence,
        related:[['Current selection',result(path(after.view.selection))],['Target check',result(check)],['Saved conclusion',support]],
        notes,details,trace:transition,
        foot:'Runtime project · '+relation+' · '+mode+'. This replay leaves the supplied project and models unchanged.'}
    }
  }
}
function actionNote(action){
  if(action==='rule')return 'Next, choose Follow reads to try the cross-model link.'
  if(action==='back')return 'Product Back returns to the previous successful selection. Use the lab Back button to undo your experiment.'
  return 'The rule reached the saved place. Try Omit transfer and compare the same request.'
}
