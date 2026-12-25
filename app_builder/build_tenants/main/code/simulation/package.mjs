// Development packer. Run after the offline build, from the tenant root.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join,relative,sep} from 'node:path'
import {parseArgs} from 'node:util'
import {execFileSync} from 'node:child_process'
import {verifyWorkspace} from '../executive/project.ts'
import {pack} from '../executive/pack.mjs'
import {readTraceView} from '../executive/sidecar/traceViews.ts'
import {hash,present,template,writeNew} from '../executive/files.mjs'
import {checkPins} from './check-pins.mjs'
import {checkDelivery} from './delivery/check.mjs'
import {checkHandover} from './handover/check.mjs'
import {checkStacks} from './stacks/check.mjs'
import {checkEvidence} from './inspection/check.mjs'
import {readEvidence} from './inspection/evidence.ts'
import retained from './inspection/retained.json' with {type:'json'}
import {builderPlan,sample} from './builder.ts'
import {legacy} from './runner.ts'
import {openRun,save,update} from './player.ts'
import {saveTrial,trySetup} from './setup.ts'
import {copyRun} from './upgrade.ts'
import * as oil from './delivery/run.ts'
import * as stacks from './stacks/trial.ts'

const {values:{out,induction,'stacks-first':stacksFirst}}=parseArgs({options:{
  out:{type:'string'},induction:{type:'string'},'stacks-first':{type:'boolean'}
}})
if(!out||process.env.STDO_G7_SANDBOX)throw Error('Use a fresh --out directory after an offline build.')
checkPins()
checkEvidence()
checkDelivery()
checkHandover()
checkStacks()
template('dist/index.html')

// Bind a closed set of local destinations without embedding host or project data.
const player=readFileSync('dist/play.html','utf8')
const marker='<main id="root">'
if(player.split(marker).length!==2)throw Error('Rebuild the offline player before packaging.')
const startAt=stacksFirst?' data-initial="stacks"':''
const files={
  'index.html':player.replace(marker,'<main id="root" data-companions="'+(induction?'projects-review':'projects')+'"'+startAt+'>'),
  'README.md':readFileSync('code/simulation/WALKTHROUGH.md','utf8'),
  'oil-project.json':readFileSync('../../examples/self-evolution/challenge-project.json')
}
// Reproduce the public companions from the two verified test transfers.
const workspace=await verifyWorkspace(JSON.parse(files['oil-project.json']))
const sha=hash(files['oil-project.json'])
for(const [key,application,item] of [['ledger','self-evolution','batch'],['oil','delivery-review','credit']]){
  const history=workspace.applications.find(h=>h.reviews[0].brief.id===application)
  const review=history?.reviews.find(r=>r.id===history.current)
  if(!review)throw Error('Missing example review for '+application)
  const raw=JSON.stringify({format:'multiverse.trace-view/1',project:workspace.id,sha,application,review:review.id,
    view:{name:'Check this record',selection:{model:'oil-accounts',revision:'1',item},layer:'list',x:36,y:0,zoom:1.2}})
  files[key+'-view.json']=JSON.stringify(readTraceView({workspace,sha},review,raw))
}
let project
if(induction){
  const bytes=readFileSync(induction)
  const projectSha256=hash(bytes)
  if(projectSha256!=='74a76bd1e05ab7f4e95ec257e393ab6ea6ac772ad5a1d7cdee6995d02aef91cc')
    throw Error('Supply the exact Builder induction or omit --induction.')
  const workspace=await verifyWorkspace(JSON.parse(bytes))
  const app=workspace.applications.find(h=>h.current===sample.review)
  const review=app?.reviews.find(r=>r.id===sample.review)
  if(!review||JSON.stringify(readEvidence(review))!==JSON.stringify(retained))
    throw Error('The retained Builder evidence differs from this project.')
  project={workspace,projectSha256}
  files['project.json']=bytes
  files['README.md']+='\n## Inducted Builder project\n\nChoose **Projects → STDO Builder review** or open `review/index.html` for the verified proposal. Select **Play simulation** for the private trial. **Play** follows recorded visits. To use the workspace sidecar, choose `project.json` on the shelf.\n'
}

// Use the same standalone, data-only examples as an independent consumer.
function example(file,...args){
  return execFileSync(process.execPath,['code/simulation/'+file,...args],{encoding:'utf8'})
}
const decision=example('example.mjs')
const plan=builderPlan(sample)
files['decision.json']=decision
const starting=openRun(decision,plan)
const step={type:'step'}
for(const [name,slots,bound,actions] of [
  ['two-slots',2,24,[step]],
  ['three-events',1,3,[step,step,{type:'fork'},{type:'choose',choice:'accept'}]]
]){
  const {trial,base}=trySetup(starting,{slots,bound})
  files[name+'.json']=saveTrial(actions.reduce(update,trial),base)+'\n'
}
files['previous.json']=save(copyRun(decision,plan,legacy.implementation,plan.capacity.unit))+'\n'
const cutoff=oil.update(oil.start(),{type:'seek',at:2})
const early=oil.update(oil.update(cutoff,{type:'fork'}),{type:'term',term:'acceptance'})
files['cutoff.json']=oil.save(cutoff)+'\n'
files['early.json']=oil.save(early)+'\n'
for(const name of ['reduced','cycle','away','lost','restricted','other'])
  files['handover/'+name+'.json']=example('handover/example.mjs',name)

const original=stacks.start()
for(const [name,trial] of Object.entries({
  original,cost:stacks.update(original,{type:'weight',value:30}),
  reduced:stacks.update(original,{type:'fork'}),observed:stacks.start(['a','local'])
})){
  files['stacks/'+name+'.json']=stacks.save(stacks.update(trial,{type:'seek',at:trial.pair[0].events.length}))+'\n'
}

const root=writeNew(out,files)
const kit=await pack(join(root,'kit'))
if(project)present(project,join(root,'review'),join(kit.directory,'embed.html'))
const names=readdirSync(root,{recursive:true,withFileTypes:true}).filter(entry=>entry.isFile())
  .map(entry=>relative(root,join(entry.parentPath,entry.name)).split(sep).join('/'))
const manifest=names.sort().map(name=>hash(readFileSync(join(root,name)))+'  '+name+'\n').join('')
writeFileSync(join(root,'SHA256SUMS'),manifest,{flag:'wx',mode:0o600})
console.log(JSON.stringify({directory:root,files:names.length,manifest:hash(manifest),projectSha256:project?.projectSha256??null}))
