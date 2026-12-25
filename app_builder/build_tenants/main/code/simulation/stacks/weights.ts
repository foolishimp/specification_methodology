import type {Run,Pair} from './runner.ts'

// Fixed application anchors, independent of the set of alternatives.
export const preferences={id:'G7.calculation@1',owner:'Gas settlement',scope:'calculatePayable batch',
  latency:[800,1000],cost:[1,5]} as const
function lower(value:number,[best,worst]:readonly [number,number]){
  return Math.max(0,Math.min(1,(worst-value)/(worst-best)))
}
function score(run:Run,weight:number){
  const {elapsed,credits}=run.resources
  if(run.status!=='eligible'||(credits===null&&weight<100))return null
  const latency=lower(elapsed,preferences.latency)*weight/100
  const cost=credits===null?null:lower(credits,preferences.cost)*(100-weight)/100
  return {latency,cost,total:latency+(cost??0)}
}
export function compare(pair:Pair,weight:number){
  if(!Number.isInteger(weight)||weight<0||weight>100)throw Error('Expected an integer latency percentage')
  const [left,right]=pair
  if(left.binding.application.id!==right.binding.application.id)throw Error('Different workloads')
  const scores=pair.map(run=>score(run,weight))
  const [a,b]=scores
  const preferred=left.status==='failed'&&right.status==='failed'?'neither':
    a&&b?Math.abs(a.total-b.total)<1e-10?'tie':a.total>b.total?'left':'right':
    a&&right.status==='failed'?'left':b&&left.status==='failed'?'right':'unknown'
  return {preferred,scores}
}
