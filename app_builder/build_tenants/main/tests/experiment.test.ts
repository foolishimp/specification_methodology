import {test} from 'node:test'
import assert from 'node:assert/strict'
import {baseline,empty,Library,type Plan,type Run} from '../code/contracts.ts'
import {update,initial,type State,type Msg} from '../code/state.ts'
import {evaluate} from '../code/trade.ts'
import {BaselineRun,Request} from '../code/handoff.ts'
import {observe,read,storageKey} from '../code/storage.ts'

const make=(id:number,plan:Plan):Run=>({id,plan,steps:evaluate(plan).steps})
const a=make(1,baseline)
const branch={from:1,name:'A later cutoff',inputs:baseline}
const b={...make(2,{...baseline,cutoff:'16:10'}),fork:branch}
const pair={...empty(),serial:2,runs:[b,a]}
const apply=(s:State,m:Msg)=>update(s,m)[0]
const open=(data={...empty(),serial:1,runs:[a]},id=1)=>
  apply(apply(initial(true),{type:'loaded',data}),{type:'restore',id})
const fork=(s:State)=>apply(s,{type:'fork'})

test('Fork a saved checkpoint, label, save a distinct run and recover the pair after restart',()=>{
  const first=open()
  const [copy,commands]=update(first,{type:'fork'})
  assert.deepEqual(commands,[{kind:'focus',target:'hypothesis'}])
  assert.notEqual(copy.plan,first.plan)
  assert.equal(copy.cursor,0)
  assert.equal(copy.compareRun,1)
  assert.equal(copy.runId,undefined)
  const named=apply(copy,{type:'hypothesis',name:branch.name})
  const changed=apply(named,{type:'plan',patch:{cutoff:'16:10'}})
  const [waiting,writes]=update(changed,{type:'run'})
  assert.deepEqual(writes,[{kind:'save',request:{action:'run',id:'run-2',before:first.library,next:pair}}])
  assert.deepEqual(first.library.runs,[make(1,baseline)])
  const saved=apply(waiting,{type:'result',id:'run-2',outcome:'completed'})
  assert.deepEqual(saved.library,pair)
  const resumed=open(saved.library,2)
  assert.equal(resumed.compareRun,1)
  assert.deepEqual(resumed.fork,branch)
  assert.deepEqual(resumed.plan,b.plan)
  const restored=apply(resumed,{type:'restore',id:1})
  assert.equal(restored.fork,undefined)
  assert.deepEqual(restored.plan,a.plan)
})

test('A fork never qualifies for a ticket, even when its inputs match the eligible baseline',()=>{
  const first=open()
  const copied=fork({...first,handoff:{id:7,receipt:{state:'ready',token:'old',message:'old'}}})
  assert.deepEqual(copied.handoff,{id:7})
  const [pending]=update(copied,{type:'run'})
  const saved=apply(pending,{type:'result',id:'run-2',outcome:'completed'})
  const run=saved.library.runs[0]
  assert.ok(BaselineRun.safeParse(a).success)
  assert.ok(!BaselineRun.safeParse(run).success)
  assert.ok(!Request.safeParse({action:'prepare',run}).success)
  assert.ok(!Request.safeParse({action:'submit',run,token:'old'}).success)
  assert.deepEqual(update(saved,{type:'open',modal:'build',trigger:'build'})[1],[])
  assert.deepEqual(update(saved,{type:'confirmTicket'})[1],[])
  assert.equal(fork({...first,handoff:{id:7,request:{action:'submit',run:a,token:'pending'}}}).fork,undefined)
})

test('Reset B to a non-default checkpoint and keep its simulation boundary',()=>{
  const working=fork(open(pair,2))
  const changed=apply(working,{type:'plan',patch:{fixing:'B',cutoff:'16:00'}})
  const reset=apply(changed,{type:'reset'})
  assert.deepEqual(reset.plan,b.plan)
  assert.equal(reset.fork?.from,2)
  assert.equal(reset.runId,undefined)
  assert.equal(reset.cursor,0)
  assert.equal(reset.compareRun,2)
})

test('Refuse invalid fork provenance and quarantine descendants of a damaged run',()=>{
  for(const bad of [{...branch,from:2},{...branch,from:3},{...branch,name:'x'.repeat(61)},{...branch,inputs:b.plan}]){
    assert.equal(Library.safeParse({...pair,runs:[{...b,fork:bad},a]}).success,false)
  }
  const damaged=structuredClone(a)
  damaged.steps[0].detail+=' '
  const nested={...make(3,baseline),fork:{from:2,name:'Nested',inputs:b.plan}}
  const raw=JSON.stringify({...pair,serial:3,runs:[nested,b,damaged]})
  const store={getItem:(k:string)=>k===storageKey?raw:null,setItem:()=>assert.fail('Unexpected write')}
  assert.equal(read(store),undefined)
  const s=apply(initial(),observe({kind:'read'},store))
  assert.equal(s.storage,'limited')
  assert.deepEqual(s.library.runs,[])
  assert.equal(fork(s).fork,undefined)
  assert.deepEqual(update(s,{type:'run'})[1],[])
  const stale=apply(fork(open()),{type:'loaded',data:{...empty(),serial:1,runs:[make(1,b.plan)]}})
  assert.deepEqual(update(stale,{type:'run'})[1],[])
})

test('A forked interrupted run and its observed check keep the original comparison',()=>{
  const lost=apply(fork(open()),{type:'plan',patch:{review:'lost'}})
  const [saving]=update(lost,{type:'run'})
  const waiting=apply(saving,{type:'result',id:'run-2',outcome:'completed'})
  const [checking]=update(waiting,{type:'recover'})
  assert.equal(checking.pending?.next.runs[0].observes,2)
  assert.equal(checking.pending?.next.runs[0].fork?.from,1)
  assert.ok(Library.safeParse(checking.pending?.next).success)
})
