// Stage 4 reviewer probe 1b: diagnose the two failure classes of probe 1.
// Hypothesis: (a) my comparison was key-order sensitive (Zod orders link keys by schema);
// (b) "local-inspector" occurs only inside the carried source excerpt of inspectTrace.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
import {Model} from '../code/projects/model.ts'
import {Project,update} from '../code/projects/state.ts'
import {initial,transition,subject} from '../studies/navigation-calculus-2/navigation.mjs'
import {machineView} from '../studies/navigation-calculus-2/runtime.mjs'

const rootDir=resolve(fileURLToPath(new URL('.',import.meta.url)),'../../..')
const text=p=>readFileSync(resolve(rootDir,p),'utf8')
const d=JSON.parse(text('build_tenants/main/dist/multiverse-lab/navigation-calculus-2/dataset.json'))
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
  let project=Project.parse(JSON.parse(text('examples/project-recovery/project.json')))
  const steps=[]
  const run=message=>{
    const r=update(project,models,message)
    steps.push({message,error:r.error??null,before:project.view,after:r.project.view})
    project=r.project
  }
  for(const l of action==='rule'?[rawLink('recovery','gap','uses')]:[rawLink('recovery','gap','uses'),rawLink('recovery','match','reads')])
    run({type:'follow',link:l,fromFocus:focus(l)})
  if(action==='back')run({type:'back'})
  return steps
}
const detail=(view,name)=>JSON.parse(view.panel.details.find(([t])=>t===name)[1])
const s0=transition(d,initial(d),{type:'find',id:'replay/decision'})
let bad=0, strictOrder=0
for(const lib of ['original','missing','changed','newer'])for(const action of ['rule','target','back']){
  let s=s0
  if(lib!=='original')s=transition(d,s,{type:'branch',library:lib})
  if(action!=='target')s=transition(d,s,{type:'branch',action})
  const shown=detail(machineView(d,s.visit,subject(d,s.visit)),'Messages and results'), mine=oracle(lib,action)
  if(!isDeepStrictEqual(shown,mine)){bad++;console.log('DIFFER',lib,action,JSON.stringify(shown).slice(0,300),'\n   vs',JSON.stringify(mine).slice(0,300))}
  if(JSON.stringify(shown)!==JSON.stringify(mine))strictOrder++
}
console.log('Messages and results, order-insensitive deep equality: '+(12-bad)+'/12 equal; key-order differences in '+strictOrder+'/12')
console.log('first shown link keys:',Object.keys(detail(machineView(d,s0.visit,subject(d,s0.visit)),'Messages and results')[0].message.link).join(','),
  '· raw file link keys:',Object.keys(rawLink('recovery','gap','uses')).join(','))
// (b) where does "local-inspector" occur in the dataset?
const hits=[]
;(function scan(v,path){
  if(typeof v==='string'){if(v.includes('local-inspector'))hits.push(path)}
  else if(v&&typeof v==='object')for(const [k,x] of Object.entries(v))scan(x,path+'/'+k)
})(d,'')
console.log('"local-inspector" occurrences:',hits.join(' , '))
