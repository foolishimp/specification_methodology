// A headless, data-only demonstration. Redirect stdout to a new file and
// open it with Open run. With no argument use the retained scenario slice.
import {readFileSync} from 'node:fs'
import {checkPins} from './check-pins.mjs'
import {builderPlan,extract,sample} from './builder.ts'
import {openRun,save,start,update} from './player.ts'

checkPins()
let source=sample
if(process.argv[2]){
  const {verifyWorkspace}=await import('../executive/project.ts')
  const workspace=await verifyWorkspace(JSON.parse(readFileSync(process.argv[2],'utf8')))
  const history=workspace.applications.find(h=>h.current===sample.review)
  if(!history)throw Error('The current Builder review does not match this scenario.')
  source=extract(history.reviews.find(r=>r.id===history.current))
}

const plan=builderPlan(source)
let session=start(plan)
const step={type:'step'}
for(const action of [step,step,{type:'choose',choice:'withhold'},{type:'fork',at:2},
  {type:'choose',choice:'accept'},step,step,step])session=update(session,action)
console.log(save(openRun(save(session),plan)))
