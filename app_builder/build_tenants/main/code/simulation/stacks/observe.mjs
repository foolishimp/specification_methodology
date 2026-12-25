// Explicit offline exercise. Nothing in the player or normal build runs this.
import {isMainThread,Worker,workerData,parentPort} from 'node:worker_threads'
import {once} from 'node:events'
import {availableParallelism} from 'node:os'
import {baseline} from '../../contracts.ts'
import {simulate} from '../../trade.ts'
import {identity} from '../identity.mjs'

const software=identity('G7.amount@A',['../contracts.ts','../trade.ts','stacks/observe.mjs'])
if(!isMainThread){
  const calculate=()=>simulate(baseline,'amount')
  const first=calculate()
  if(first.selected!=='FX-01'||first.steps.at(-1)?.value!=='$4,250.00'||
    !first.steps.at(-1)?.detail.includes('Tue, 10 Mar'))throw Error('Unexpected G7 revision')
  const expected=JSON.stringify(first)
  parentPort.once('message',()=>{
    const start=performance.now()
    const batch=Array.from({length:250},calculate)
    const ms=performance.now()-start
    if(!batch.every(result=>JSON.stringify(result)===expected))throw Error('Preparation changed')
    parentPort.postMessage({ms,offset:workerData*250,count:batch.length})
  })
  parentPort.postMessage('ready')
}else{
  const pool=Array.from({length:4},(_,workerData)=>new Worker(new URL(import.meta.url),{workerData}))
  try{
    await Promise.all(pool.map(worker=>once(worker,'message')))
    const replies=pool.map(worker=>once(worker,'message'))
    const start=performance.now()
    for(const worker of pool)worker.postMessage('calculate')
    const parts=(await Promise.all(replies)).flat()
    const elapsed=performance.now()-start
    if(!parts.every(({count,offset},i)=>count===250&&offset===i*250))throw Error('Incomplete batch')
    console.log(JSON.stringify({
      contract:'g7.stack/1',workload:'G7.A.1000',units:'ms/MiB/credits',kind:'sample',
      revision:'Node.1',workers:4,credits:null,peak:null,observed:new Date().toISOString(),
      source:software.digest,runtime:'Node '+process.version+' · '+process.platform+' '+process.arch,
      location:'Local process',parallelism:availableParallelism(),scheduling:'Four warm worker threads · contiguous batches',
      elapsed,durations:parts.map(p=>p.ms),rssKiB:process.resourceUsage().maxRSS
    },null,2))
  }finally{await Promise.all(pool.map(worker=>worker.terminate()))}
}
