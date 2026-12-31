// Stage 4 reviewer probe 1 (Node only, read-only on the candidate).
// Independent oracle: call the Product reducer directly with hand-built messages,
// then compare with what the study's machine reports through its own reducer.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {Model} from '../code/projects/model.ts'
import {Project,update,recovery,gaps} from '../code/projects/state.ts'
import {initial,transition,subject} from '../studies/navigation-calculus-2/navigation.mjs'
import {machineView} from '../studies/navigation-calculus-2/runtime.mjs'

const here=fileURLToPath(new URL('.',import.meta.url))
const rootDir=resolve(here,'../../..')
const text=p=>readFileSync(resolve(rootDir,p),'utf8')
const sha=s=>createHash('sha256').update(s).digest('hex')
const d=JSON.parse(text('build_tenants/main/dist/multiverse-lab/navigation-calculus-2/dataset.json'))
const out=[]; let failures=0
const ok=(name,cond,extra='')=>{if(!cond)failures++;out.push((cond?'PASS ':'FAIL ')+name+(extra?' · '+extra:''))}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

// 1. Source binding: fingerprints and excerpts against the frozen files.
const stateFile='build_tenants/main/code/projects/state.ts', modelFile='build_tenants/main/code/projects/model.ts'
const adapter='build_tenants/main/studies/navigation-calculus-2/recovery.mjs'
for(const f of [stateFile,modelFile,adapter])ok('fingerprint '+f.split('/').pop(),d.sources[f]===sha(text(f)),d.sources[f]?.slice(0,12))
const input=d.inputs['project-recovery@1']
ok('embedded project equals examples/project-recovery/project.json',same(input.project,JSON.parse(text('examples/project-recovery/project.json'))))
ok('embedded models equal examples/project-recovery/models.json',same(input.models,JSON.parse(text('examples/project-recovery/models.json'))))
for(const [id,s] of Object.entries(input.snippets)){
  const lines=text(s.source).split('\n'), n=s.code.split('\n').length
  ok('excerpt '+id+' is the file text at L'+s.line,lines.slice(s.line-1,s.line-1+n).join('\n').trimEnd()===s.code,s.source.split('/').pop()+' · '+n+' lines')
}
// 2. No precomputed outcome carried in the dataset.
const flat=JSON.stringify(d)
for(const canned of ['Trail 7','Trail 6','Observed · local execution','Recovery · import','Recovery · conflict','local/recovery-trace','local-inspector','(edited copy)'])
  ok('dataset carries no "'+canned+'"',!flat.includes(canned))

// 3. Independent oracle.
const key=p=>JSON.stringify('item' in p?[p.model,p.revision,p.item]:[p.model,p.revision])
const linkKey=l=>JSON.stringify([l.from,l.kind,l.input,l.label,key(l.to)])
const raw=()=>JSON.parse(text('examples/project-recovery/models.json'))
const rawLink=(model,from,label)=>raw().find(m=>m.id===model).links.find(l=>l.from===from&&l.label===label)
const focus=l=>'edge-'+key(l.to)+'-out-'+linkKey(l)
function library(kind){
  const all=raw()
  if(kind==='original')return all
  if(kind==='missing')return all.filter(m=>m.id!=='transfer')
  return all.map(m=>m.id!=='transfer'?m:kind==='newer'?{...m,revision:'2'}:{...m,summary:m.summary+' (edited copy)'})
}
function oracle(lib,action){
  const models=library(lib).map(m=>Model.parse(m))
  const start=Project.parse(JSON.parse(text('examples/project-recovery/project.json')))
  const msgs=[rawLink('recovery','gap','uses')]
  if(action!=='rule')msgs.push(rawLink('recovery','match','reads'))
  let project=start
  const steps=[]
  for(const l of msgs){
    const message={type:'follow',link:l,fromFocus:focus(l)}
    const r=update(project,models,message)
    steps.push({message,error:r.error??null,before:project.view,after:r.project.view})
    project=r.project
  }
  if(action==='back'){
    const r=update(project,models,{type:'back'})
    steps.push({message:{type:'back'},error:r.error??null,before:project.view,after:r.project.view})
    project=r.project
  }
  return {start,steps,after:project,status:recovery(start,models,{model:'transfer',revision:'1',item:'place'}),
    issues:gaps(start,models,{model:'recovery',revision:'1',item:'gap'})}
}
// My own expectation, written before running, from reading the Product reducer.
const expect={
  original:{rule:['match',7,null],target:['place',8,null],back:['match',7,null],status:null,gaps:0},
  missing:{rule:['match',7,null],target:['match',7,'unavailable'],back:['gap',6,'unavailable'],status:'import',gaps:1},
  changed:{rule:['match',7,null],target:['match',7,'conflicts'],back:['gap',6,'conflicts'],status:'conflict',gaps:1},
  newer:{rule:['match',7,null],target:['match',7,'unavailable'],back:['gap',6,'unavailable'],status:'import',gaps:1}
}
const detail=(view,name)=>JSON.parse(view.panel.details.find(([t])=>t===name)[1])
let s0=transition(d,initial(d),{type:'find',id:'replay/decision'})
const table=[]
for(const lib of Object.keys(expect))for(const action of ['rule','target','back']){
  const o=oracle(lib,action), [item,trail,err]=expect[lib][action]
  const refusal=o.steps.find(s=>s.error)?.error??null
  ok('oracle '+lib+'/'+action+' matches source-derived expectation',o.after.view.selection.item===item&&o.after.trail.length===trail&&
    (err?refusal?.includes(err):refusal===null)&&o.status===expect[lib].status&&o.issues.length===expect[lib].gaps,
    item+' · '+trail+' · '+(refusal?refusal.slice(0,40):'accepted'))
  // The study machine, driven through its own reducer, at every trace item.
  let s=s0
  if(lib!=='original')s=transition(d,s,{type:'branch',library:lib})
  if(action!=='target')s=transition(d,s,{type:'branch',action})
  const v=machineView(d,s.visit,subject(d,s.visit))
  ok('lab '+lib+'/'+action+' Messages and results = direct Product',same(detail(v,'Messages and results'),o.steps))
  ok('lab '+lib+'/'+action+' Returned project = direct Product',same(detail(v,'Returned project'),o.after))
  ok('lab '+lib+'/'+action+' Original project unchanged',same(detail(v,'Original project'),JSON.parse(text('examples/project-recovery/project.json'))))
  const standing=v.panel.primary.standing
  ok('lab '+lib+'/'+action+' standing',lib==='original'?/Observed · local execution/.test(standing):/^Hypothetical/.test(standing),standing)
  table.push([lib,action,o.after.view.selection.item,o.after.trail.length,o.status??'clear',o.issues.length].join(' | '))
}
// 4. Generated model and inner project at every guarded hop, for two cases.
for(const [lib,action] of [['original','target'],['changed','back']]){
  let s=s0
  if(lib!=='original')s=transition(d,s,{type:'branch',library:lib})
  if(action!=='target')s=transition(d,s,{type:'branch',action})
  const walk=['See the outcome','Trace the action','Check admission','Compare inputs','Return to question','See the outcome','Inspect this trace','Follow the decision']
  let hops=0
  for(const label of walk){
    const n=subject(d,s.visit), l=n.links.find(x=>x.label===label&&x.guarded)
    const from=n.traceItem
    s=transition(d,s,{type:'follow',id:l.id})
    const m=subject(d,s.visit), v=machineView(d,s.visit,m)
    const model=detail(v,'Generated Model'), inner=detail(v,'Generated Project')
    // Re-run the hop on the Product directly with the displayed generated model.
    const parsed=[Model.parse(model)], p={model:model.id,revision:model.revision}
    let q={format:'multiverse.project/1',id:'x',name:'x',members:[],kept:[],trail:[],
      view:{query:'',layer:'map',x:0,y:0,zoom:1,scrollY:0,focus:'location',active:null,selection:null}}
    q=update(q,parsed,{type:'add',pin:p}).project
    q=update(q,parsed,{type:'select',ref:{...p,item:from}}).project
    const link=model.links.find(x=>x.from===from&&x.label===label)
    const r=update(q,parsed,{type:'follow',link,fromFocus:focus(link)})
    const good=!r.error&&same(r.project.view,inner.view)&&same(r.project.trail,inner.trail)&&same(r.project.members,inner.members)&&
      inner.view.selection.item===m.traceItem&&model.revision===[d.revision,lib,action].join('/')&&model.items.length===7
    if(good)hops++
    else ok('inner hop '+lib+'/'+action+' '+label,false,r.error??'state differs')
  }
  ok('generated model + inner Product project agree with direct Product on '+walk.length+' hops · '+lib+'/'+action,hops===walk.length)
  const back=walk.reduce(x=>transition(d,x,{type:'back'}),s)
  let base=s0
  if(lib!=='original')base=transition(d,base,{type:'branch',library:lib})
  if(action!=='target')base=transition(d,base,{type:'branch',action})
  ok('lab Back x'+walk.length+' restores the exact originating state · '+lib+'/'+action,same(back,base))
}
// 5. Guard: an edge the generated model does not contain must be refused.
{
  const copy=structuredClone(d)
  const n=copy.nodes['replay/decision']
  n.links.push({id:'replay/decision#x',to:'replay/match',label:'Invented hop',kind:'relation',generated:true,guarded:true})
  let s=transition(copy,initial(copy),{type:'find',id:'replay/decision'}), refused=null
  try{transition(copy,s,{type:'follow',id:'replay/decision#x'})}catch(e){refused=e.message}
  ok('invented guarded hop refused (in-memory copy of dataset)',!!refused,refused??'accepted')
}
// 6. Item basis in the generated model.
{
  const v=machineView(d,s0.visit,subject(d,s0.visit)), model=detail(v,'Generated Model')
  out.push('INFO generated item bases (Supplied): '+model.items.map(i=>i.id+'='+i.basis).join(', '))
  out.push('INFO generated link kinds: '+[...new Set(model.links.map(l=>l.kind))].join(','))
}
console.log(out.join('\n'))
console.log('\nlibrary | action | selection | trail | recovery | gaps\n'+table.join('\n'))
console.log('\n'+(failures?failures+' FAILED':'all checks passed'))
