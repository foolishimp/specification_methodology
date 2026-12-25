import {test} from 'node:test'
import assert from 'node:assert/strict'
import {baseline} from '../code/contracts.ts'
import {evaluate} from '../code/trade.ts'
import {bind,theory,local,application} from '../code/simulation/stacks/model.ts'
import {run,difference} from '../code/simulation/stacks/runner.ts'
import {compare} from '../code/simulation/stacks/weights.ts'
import {save,restore,start,selected,update} from '../code/simulation/stacks/trial.ts'

test('G7 · two stack revisions retain one ordered workload and the approval boundary',()=>{
  const [a,b]=start().pair
  assert.equal(application.count,1000)
  assert.deepEqual(a.resources.shares,[250,250,250,250])
  assert.deepEqual([a.resources.elapsed,b.resources.elapsed],[850,950])
  assert.equal(a.resources.peak,12)
  assert.equal(a.resources.elapsed,evaluate(baseline).time)
  assert.equal(difference(a,b),3)
  assert.equal(difference(a,a),null)
  assert.equal(a.events.at(-1)?.kind,'review')
  assert.deepEqual(a.events.slice(0,2),b.events.slice(0,2))
  assert.deepEqual(a.events.map(e=>e.tick),[1,2,3,4,5])
})

test('weights · change preference or tie without changing, rerunning or reordering either trace',()=>{
  const trial=start(), before=JSON.stringify(trial.pair)
  for(const [weight,left,right,choice] of [[70,.60,.40,'left'],[30,.40,.60,'right'],[50,.5,.5,'tie']] as const){
    const next=update(trial,{type:'weight',value:weight})
    assert.equal(next.pair,trial.pair)
    const result=compare(next.pair,next.weight)
    assert.deepEqual(result.scores.map(x=>x?.total),[left,right])
    assert.equal(result.preferred,choice)
    assert.equal(JSON.stringify(next.pair),before)
  }
  for(const weight of [-1,1.5,101,NaN])assert.throws(()=>compare(trial.pair,weight))
})

test('a missing worker costs 102 ms beyond the limit. The baseline and reviewer remain intact',()=>{
  const original=update(start(),{type:'seek',at:5})
  const fork=update(original,{type:'fork'})
  const [a,b]=selected(fork)
  assert.equal(fork.cursor,0)
  assert.deepEqual(a.resources.shares,[334,333,333])
  assert.equal(a.resources.elapsed,evaluate({...baseline,degraded:true}).time)
  assert.equal(a.resources.peak,10)
  assert.equal(a.events.at(-1)?.kind,'stop')
  assert.match(a.events.at(-1)!.text,/102 ms/)
  assert.equal(difference(original.pair[0],a),2)
  assert.equal(compare([a,b],0).preferred,'right')
  assert.equal(compare([a,b],0).scores[0],null)
  assert.equal(original.pair,fork.pair)
  assert.equal(selected(update(fork,{type:'original'})),original.pair)
  assert.equal(update(fork,{type:'original'}).cursor,5)
  const reopened=restore(save(fork))
  assert.equal(reopened.playing,false)
  assert.equal(save(reopened),save(fork))
  assert.deepEqual(selected(reopened),[a,b])
})

test('compatible substitution uses the same runner. Reject bad units, scope and missing fields',()=>{
  const base=theory[0]
  const candidate={...base,revision:'A.2',overhead:40}
  const output=run(bind(candidate))
  assert.equal(output.resources.elapsed,790)
  assert.equal(run(bind(base)).resources.elapsed,850)
  for(const patch of [{units:'seconds'},{revision:''},{workload:'other'},{overhead:undefined},
    {workers:0},{credits:-1},{perTrade:Infinity},{command:'deploy'}]){
    assert.throws(()=>bind({...base,...patch}))
  }
  for(const patch of [{workers:5},{shared:5},{overhead:251}]){
    const invalid=run(bind({...candidate,...patch}))
    assert.equal(compare([invalid,output],100).scores[0],null)
    assert.equal(invalid.events.at(-1)?.kind,'stop')
  }
  const missing=run(bind({...candidate,credits:null}))
  assert.equal(compare([missing,output],70).preferred,'unknown')
  assert.equal(compare([missing,output],70).scores[0],null)
  assert.equal(compare([missing,output],100).preferred,'tie')
})

test('observed Node pool · raw evidence is bounded to its configuration. No fabricated cost or working space',()=>{
  const t=update(start(),{type:'bind',side:1,id:'local'})
  const real=t.pair[1]
  assert.ok(real.resources.elapsed!>0)
  assert.equal(real.resources.peak,null)
  assert.equal(real.events.at(-1)?.kind,'unknown')
  assert.equal(compare(t.pair,70).preferred,'unknown')
  assert.match(real.events.at(-1)!.text,/working space/i)
  assert.throws(()=>bind({...local,workers:3}))
  assert.throws(()=>bind({...local,elapsed:0}))
  assert.deepEqual(restore(save(t)).pair,t.pair)
})

test('trial · paused reload, stale timers, forged history, revision, settings and branch',()=>{
  const playing=update(start(),{type:'play'})
  const next=update(playing,{type:'tick',generation:playing.generation})
  assert.equal(next.cursor,1)
  assert.equal(update(next,{type:'tick',generation:playing.generation}),next)
  const t=restore(save(next))
  assert.equal(t.playing,false)
  assert.equal(t.cursor,1)
  assert.deepEqual(t.pair,next.pair)
  assert.throws(()=>update(t,{type:'bind',side:1,id:'a'}))
  for(const patch of [{rules:'wrong'},{cursor:10},{weight:101},{branch:true},{format:'other'}])
    assert.throws(()=>restore(JSON.stringify({...JSON.parse(save(t)),...patch})))
  assert.throws(()=>restore(save(t).replace('850','851')))
  assert.throws(()=>restore(save(t).replace('A.1','A.0')))
  assert.throws(()=>restore(save(t).replace('G7','G8')))
  assert.throws(()=>restore(save(t).replace('"preferred":"left"','"preferred":"right"')))
  assert.throws(()=>restore(save(t).replace('"firstDifference":3','"firstDifference":2')))
})

const profile={instanceType:'test.medium',instances:2,region:'test-region',software:'Worker demo v1',
  source:'Synthetic exercise',date:'2026-12-24',revision:'1',perTrade:3,overhead:120,
  slots:2,shared:2,perWorker:2,credits:2}
test('EC2 · explicit inputs, per-instance capacity, partial knowledge, no unsupported substitutions',()=>{
  const original=start()
  const trial=update(original,{type:'ec2',profile})
  const [a,b]=trial.pair
  assert.equal(a,original.pair[0])
  assert.equal(original.pair[1].resources.elapsed,950)
  assert.deepEqual([b.resources.elapsed,b.resources.peak,b.binding.stack.workers],[870,12,4])
  assert.equal(compare(trial.pair,70).preferred,'right')
  assert.equal(difference(a,b),3)
  assert.equal(save(restore(save(trial))),save(trial))
  const missing=update(original,{type:'ec2',profile:{...profile,credits:null}})
  assert.equal(compare(missing.pair,70).preferred,'unknown')
  assert.equal(compare(missing.pair,100).preferred,'left')
  const expensive=update(original,{type:'ec2',profile:{...profile,shared:4}})
  assert.equal(expensive.pair[1].status,'failed')
  assert.equal(compare(expensive.pair,0).preferred,'left')
  for(const patch of [{instanceType:''},{source:''},{date:'2026-02-31'},{instances:0},{slots:0},
      {software:null},{perTrade:-1},{overhead:NaN},{overhead:null},{secret:'unused'},{region:' '}])
    assert.throws(()=>update(original,{type:'ec2',profile:{...profile,...patch}}))
  assert.throws(()=>restore(save(trial).replace('test.medium','test.large')))
  const replaced=update(trial,{type:'bind',side:1,id:'local'})
  assert.ok(!save(replaced).includes('test.medium'))
})

test('isolated modules · capacity, runner and application weights each run without peers or a host',async()=>{
  const {build}=await import('esbuild')
  async function standalone(name:string){
    const path='code/simulation/stacks/'+name+'.ts'
    const out=await build({entryPoints:[path],bundle:true,write:false,format:'esm',metafile:true})
    assert.deepEqual(Object.keys(out.metafile.inputs),[path])
    return import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'))
  }
  const capacity=await standalone('capacity'), simulation=await standalone('runner'), app=await standalone('weights')
  const original=start()
  const rebuilt=original.pair.map(({binding})=>simulation.run({...binding,resources:capacity.allocate(binding)}))
  assert.deepEqual(rebuilt,original.pair)
  assert.equal(app.compare(rebuilt,70).preferred,'left')
  assert.equal(app.compare(rebuilt,30).preferred,'right')
})

test('timing · a sub-millisecond difference survives display rounding. Return to the paused copy',()=>{
  const original=run(bind(theory[0]))
  const fast=run(bind({...theory[0],overhead:99.9999,revision:'A.2'}))
  assert.equal(difference(original,fast),3)
  const fork=update(update(start(),{type:'fork'}),{type:'seek',at:4})
  const back=update(fork,{type:'original'})
  assert.equal(update(restore(save(back)),{type:'fork'}).cursor,4)
})
