import {test} from 'node:test'
import assert from 'node:assert/strict'
import {builderPlan,sample} from '../code/simulation/builder.ts'
import {create} from '../code/simulation/history.ts'
import {current,legacy,inspect} from '../code/simulation/runner.ts'
import {start,save,update,selected,type Action} from '../code/simulation/player.ts'
import {setupPlan} from '../code/simulation/parameters.ts'
import {trySetup,compareSetup,readTrial,saveTrial} from '../code/simulation/setup.ts'

const plan=builderPlan(sample)
type Player=ReturnType<typeof start>
const play=(s:Player,...steps:Action[])=>steps.reduce(update,s)
const step={type:'step' as const}
function owner(runner=current){
  const s={...start(plan),original:create(plan,runner)}
  return play(s,step,step,{type:'choose',choice:'withhold'},{type:'fork',at:2},
    {type:'choose',choice:'accept'},step,step,step)
}

test('T-026 · only the Builder slot count and event bound are authored',()=>{
  for(const slots of [1,2])for(const bound of [1,3,24,64])
    assert.deepEqual(setupPlan({slots,bound}),{...plan,bound,capacity:{...plan.capacity,value:slots}})
  for(const input of [{},{slots:null,bound:1},{slots:3,bound:1},{slots:'2',bound:1},{slots:1,bound:0},
    {slots:1,bound:65},{slots:1,bound:1.5},{slots:1,bound:3,unit:'starts/hour'},{slots:1,bound:3,owner:'me'}])
    assert.throws(()=>setupPlan(input))
  const other=start({...plan,authority:'substitute'})
  assert.throws(()=>trySetup(other,{slots:1,bound:2}))
})

test('T-026 · changed assumptions start empty on both runners at every allowed bound',()=>{
  for(const runner of [current,legacy]){
    const source=owner(runner)
    const original=save(source)
    for(const slots of [1,2])for(let bound=1;bound<=64;bound++){
      const {base,trial}=trySetup(source,{slots,bound})
      assert.equal(save(base),original)
      assert.equal(trial.branch,null)
      assert.equal(trial.cursor,0)
      assert.equal(trial.playing,false)
      assert.deepEqual(trial.original.implementation,runner.implementation)
      assert.deepEqual(selected(trial).events,[])
      const first=update(trial,step)
      const v=inspect(selected(first))
      assert.equal(v.used,1)
      assert.equal(v.eligible,slots===2)
      assert.equal(v.status,slots===2?'eligible':bound===1?'limit':'checked')
      assert.equal(compareSetup(base,first).at,slots===2?1:null)
      const file=saveTrial(first,base)
      const reopened=readTrial(file,plan)
      assert.equal(saveTrial(reopened.trial,reopened.base),file)
      assert.equal(save(reopened.base!),original)
      assert.equal(reopened.trial.playing,false)
    }
    assert.equal(save(source),original)
  }
})

test('T-026 · a shorter trial stops after the fresh answer, and comparison never reveals unseen events',()=>{
  const source=update(owner(),{type:'seek',at:2})
  const {trial,base}=trySetup(source,{slots:1,bound:3})
  const branch=play(trial,step,step,{type:'fork'},{type:'choose',choice:'accept'},step)
  assert.equal(inspect(selected(branch)).status,'limit')
  assert.equal(selected(branch).events.at(-1)?.kind,'accepted')
  assert.equal(compareSetup(base,branch).at,null)
  const summary=compareSetup(base,update(branch,{type:'seek',at:1}))
  assert.doesNotMatch(JSON.stringify(summary),/accepted|withheld|completed|eligible"/)
  const held=play(trial,step,step,{type:'choose',choice:'withhold'})
  assert.equal(compareSetup(owner(),held).at,3)
  const reopened=readTrial(saveTrial(branch,base),plan)
  assert.equal(save(reopened.base!),save(source))
  assert.equal(reopened.base!.cursor,2)
  assert.deepEqual(selected(reopened.trial).events,selected(branch).events)
})

test('T-026 · an altered setup, plan, runner or event cannot replace a checked pair',()=>{
  const source=owner()
  assert.equal(saveTrial(source,null),save(source))
  assert.equal(readTrial(save(source),plan).base,null)
  const {base,trial}=trySetup(source,{slots:2,bound:12})
  const first=update(trial,step)
  const file=saveTrial(first,base)
  for(const alter of [
    f=>f.settings.slots=1,f=>f.settings.bound=11,f=>f.base.original.plan.review='a'.repeat(64),
    f=>f.trial.original.plan.authority='fake',f=>f.trial.original.events[0].kind='accepted',
    f=>f.trial.original.implementation=legacy.implementation,f=>f.trial.original.plan.capacity.unit='starts/hour',
    f=>f.trial=JSON.parse(file),f=>f.hidden='unknown',f=>f.format='builder-trial/2'
  ] as ((f:any)=>unknown)[]){
    const altered=JSON.parse(file)
    alter(altered)
    assert.throws(()=>readTrial(JSON.stringify(altered),plan))
  }
  assert.equal(saveTrial(first,base),file)
})

test('T-026 · setup composition and the slot probe can ship without the player or presentation',async()=>{
  const {build}=await import('esbuild')
  for(const [file,excluded] of [
    ['parameters.ts',/\/(history|runner|queue|state|player|projection|setup)\.ts$/],
    ['inspection/selection.ts',/\/(player|projection|setup)\.ts$/],
    ['setup.ts',/\/projection\.ts$/],
    ['projection.ts',/\/(parameters|setup|builder|runner|history|player)\.ts$/]
  ] as const){
    const {metafile}=await build({entryPoints:['code/simulation/'+file],bundle:true,write:false,metafile:true,
      platform:'browser',packages:'external',logLevel:'silent'})
    for(const path of Object.keys(metafile.inputs)){
      assert.doesNotMatch(path,excluded,file+' depends on '+path)
      assert.doesNotMatch(path,/\/(ui|executive|delivery|handover)\//,file+' depends on '+path)
    }
  }
})
