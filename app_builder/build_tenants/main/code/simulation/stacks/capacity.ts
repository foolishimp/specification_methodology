import type {Binding} from './model.ts'

// One allocation of the ordered workload. A sample is restricted to the exact
// pool, batch and software captured by the offline probe.
export function allocate({application:app,stack:s}:Binding){
  const count=app.count,small=Math.floor(count/s.workers)
  const shares=Array.from({length:s.workers},(_,i)=>small+Number(i<count%s.workers))
  const durations=s.kind==='sample'?s.durations:shares.map(n=>n*s.perTrade)
  const work=Math.max(...durations)
  const overhead=s.kind==='sample'?s.elapsed-work:s.overhead
  const peak=s.kind==='sample'?s.peak:s.shared+s.perWorker*s.workers
  return {shares,durations,work,overhead,elapsed:work+overhead,peak,credits:s.credits}
}
