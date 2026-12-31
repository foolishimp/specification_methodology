import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {run,view,cargo,fees} from './jobs.mjs'

const [consumer,out]=process.argv.slice(2)
const ledger=join(out,'capacity.json')
if(consumer==='replay'){
  const saved=JSON.parse(readFileSync(ledger))
  for(const {inputs,answer} of Object.values(saved))assert.deepEqual(run(inputs),answer)
  console.log('Fresh restart repeated all retained schedules')
  process.exit(0)
}
const samples={}
function verify(inputs,answer){
  const spent=new Set()
  let credits=0
  const workers=inputs.workers??1
  assert.equal(answer.pool,inputs.pool??'common')
  assert.equal(answer.reservations.length,Math.max(...answer.records.map(r=>r.release)))
  for(const [t,cells] of answer.reservations.entries()){
    assert.equal(cells.length,workers)
    for(const [i,[lane,holder,available]] of cells.entries()){
      assert.equal(lane,'worker'+i)
      assert.equal(available,!(inputs.offline??[]).some(([l,at])=>lane===l&&t===at))
      const work=answer.records.filter(j=>j.work.some(([at,l])=>l===lane&&at===t))
      assert.ok(work.length<=1)
      if(available)assert.equal(holder,work[0]?.id??null)
      else if(holder!==null){
        const job=answer.records.find(j=>j.id===holder)
        assert.ok(job.work.some(([at,l])=>l===lane&&at<t)&&job.release>t)
      }
    }
  }
  for(const job of inputs.jobs){
    const r=answer.records.find(j=>j.id===job.id)
    const values=job.kg??job.cents.map(([n,c])=>n*c)
    assert.equal(r.credits,r.work.length*2)
    const active=new Set()
    for(const [k,[at,lane,i,value]] of r.work.entries()){
      const cell=JSON.stringify([at,lane])
      assert.equal(k,i)
      assert.equal(values[k],value)
      assert.ok(!spent.has(cell)&&!active.has(at))
      assert.ok(at>=job.arrive&&at<r.release)
      assert.ok(['worker0','worker1'].slice(0,workers).includes(lane))
      assert.ok(!(inputs.offline??[]).some(([l,t])=>l===lane&&t===at))
      assert.deepEqual(answer.reservations[at].find(a=>a[0]===lane),[lane,r.id,true])
      spent.add(cell);active.add(at)
      credits+=2
    }
    assert.deepEqual(r.wait,Array.from({length:r.release-job.arrive},(_,i)=>job.arrive+i).filter(t=>!active.has(t)))
    if(r.status==='cancelled'){
      assert.ok(inputs.cancel.some(([id,t])=>id===job.id&&t===r.release))
      assert.equal(r.value,null)
    }else{
      assert.equal(r.work.length,values.length)
      assert.equal(r.release,r.work.at(-1)[0]+1)
      assert.equal(r.value,values.reduce((a,b)=>a+b,0))
      assert.equal(r.status,r.release>job.deadline?'late':'on time')
    }
  }
  assert.equal(credits,answer.credits)
}
function sample(key,setup,expected){
  const inputs={jobs:[cargo,fees],...setup}
  const answer=run(inputs)
  verify(inputs,answer)
  assert.deepEqual(answer.records.map(r=>[r.id,r.work.map(w=>w[0]),r.wait,r.release,r.status,r.value,r.credits]),expected)
  samples[key]={inputs,answer}
  return answer
}
const A=['Cargo',[0,1,2],[],3,'on time',250,6]
const B=['Fees',[1,2],[],3,'on time',275,4]
const Late=['Fees',[3,4],[1,2],5,'late',275,4]
sample('cargo',{jobs:[cargo],pool:'cargo-office'},[A])
sample('fees',{jobs:[fees]},[B])
const together=sample('shared',{},[A,Late])
const frozen=JSON.stringify(together)
assert.notEqual(view(together,'Cargo',70).id,view(together,'Fees',70).id)
assert.notEqual(view(together,'Fees',70).score,view(together,'Fees',30).score)
assert.equal(JSON.stringify(together),frozen)
sample('extra',{workers:2},[A,B])
// Even without a shared pool at all, the same two waits and releases occur.
const independent=sample('privateOutage',{jobs:[fees],pool:'fees-office',offline:[['worker0',1],['worker0',2]]},[Late])
assert.notEqual(samples.cargo.answer.pool,independent.pool)
assert.deepEqual(together.records,[...samples.cargo.answer.records,...independent.records])
const down=sample('pooledOutage',{workers:2,offline:[['worker1',1],['worker1',2]]},[A,Late])
assert.deepEqual(together.records,down.records)
for(const t of [1,2]){
  assert.deepEqual(together.reservations[t],[['worker0','Cargo',true]])
  assert.deepEqual(independent.reservations[t],[['worker0',null,false]])
  assert.deepEqual(down.reservations[t],[['worker0','Cargo',true],['worker1',null,false]])
}
for(const [key,release] of [['shared',3],['pooledOutage',3],['privateOutage',5]]){
  const withoutCargo={...samples[key].inputs,jobs:[fees]}
  assert.equal(run(withoutCargo).records[0].release,release)
}
for(const [key,column,value] of [['privateOutage',2,true],['shared',1,null]]){
  const changed=structuredClone(samples[key].answer)
  changed.reservations[1][0][column]=value
  assert.throws(()=>verify(samples[key].inputs,changed))
}
sample('cancel',{cancel:[['Cargo',1]]},[['Cargo',[0],[],1,'cancelled',null,2],B])
sample('paused',{offline:[['worker0',1]]},[
  ['Cargo',[0,2,3],[1],4,'late',250,6],
  ['Fees',[4,5],[1,2,3],6,'late',275,4]])
const tie={...fees,arrive:0}
sample('tie',{jobs:[cargo,tie]},[A,['Fees',[3,4],[0,1,2],5,'late',275,4]])
sample('reversed',{jobs:[tie,cargo]},[['Fees',[0,1],[],2,'on time',275,4],['Cargo',[2,3,4],[0,1],5,'late',250,6]])
for(const change of [a=>a.records[1].work[0][1]='worker1',a=>a.credits+=2,a=>a.records[1].work.shift(),
   a=>a.records[0].work[1][0]=0,a=>a.records[0].work[0][3]++,
   a=>a.records[1].work[0][0]=1]){
  const wrong=structuredClone(together)
  change(wrong)
  assert.throws(()=>verify(samples.shared.inputs,wrong))
}
assert.throws(()=>run({jobs:[cargo,cargo]}))
assert.throws(()=>run({offline:[['ghost',1]]}))
assert.equal(JSON.stringify(run()),frozen)
writeFileSync(ledger,JSON.stringify(samples,null,2)+'\n',{flag:'wx'})
const trials=[],observations=[]
for(let first=2;first<=4;first++)for(let second=1;second<=4;second++)
  for(let delay=0;delay<=5;delay++)for(let stop=0;stop<=2;stop++)for(const shared of [true,false]){
    trials.push({first,second,delay,stop,shared})
    const inputs={jobs:[{...cargo,kg:Array(first).fill(20)},{...fees,arrive:delay,cents:Array(second).fill([2,75])}],
      workers:shared?1:2,offline:Array.from({length:stop},(_,i)=>['worker0',i+1])}
    const result=run(inputs)
    verify(inputs,result)
    const [a,b]=result.records
    observations.push([a.release,b.work[0][0],b.release,b.wait.length,result.credits])
  }
const file=join(out,'capacity-queries.json')
writeFileSync(file,JSON.stringify(trials),{flag:'wx'})
const lean=fileURLToPath(new URL('./Capacity.lean',import.meta.url))
const answers=execFileSync('lake',['env','lean','-DwarningAsError=true','--run',lean,file],{cwd:consumer})
assert.deepEqual(JSON.parse(answers),observations)
console.log('Ten hand schedules and ten refusals. Without Cargo, Fees releases at 3 in either common pool and 5 in the private outage.')
console.log(trials.length+' ordered comparisons agreed with Lean on release, start, wait and charge.')
