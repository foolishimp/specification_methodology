import {useMemo} from 'react'
import {GitFork} from 'lucide-react'
import {Feedback} from '../feedback/Feedback.tsx'
import type {Active} from '../host.ts'
import {current,type Replay} from '../play/route.ts'
import {compare,observation,type Comparison} from './compare.ts'

function summary(result:Comparison){
  const {kind,index}=result
  if(kind==='different')return 'First difference at step '+(index+1)
  if(kind==='unavailable')return 'Comparison blocked at step '+(index+1)
  if(kind==='end')return result.shorter+' ends at step '+index
  return index===1?'The first step matches':'All '+index+' steps match'
}

function ComparisonResult({result}:{result:Comparison}){
  const {index}=result
  return <section className="pv-compare" aria-label="Compare routes" aria-live="polite">
    <div className="pv-compare-head">
      <GitFork aria-hidden="true"/><strong>{summary(result)}</strong>
    </div>
    {result.kind!=='same'&&index>0&&<p>{index===1?'Same starting point.':'Steps 1–'+index+' match.'}
      {result.kind==='end'&&' No further visit to compare.'}</p>}
    {(result.kind==='different'||result.kind==='unavailable')&&<dl>
      {[result.left,result.right].map((visit,i)=><div key={i}>
        <dt>{i?'Branch':'Original'}</dt>
        <dd>
          <strong>{visit.title}</strong>
          <small>{visit.detail}</small>
          {visit.problem&&<small className="pv-compare-block">{visit.problem}</small>}
        </dd>
      </div>)}
    </dl>}
  </section>
}

export function Compare({s,replay,pause}:{s:Active,replay:Replay,pause:()=>void}){
  const {original,branch,track,index}=replay
  const {catalog}=s.shelf
  const result=useMemo(()=>branch&&compare(original,branch,catalog),[original,branch,catalog])
  const project=current(replay)
  return <div className="pv-replay-note">
    {result&&<ComparisonResult result={result}/>}
    <div className="pv-replay-action">
      <span>Make a note about this step</span>
      <Feedback s={{...s,project,place:project.view.focus}} replay={observation(track,index,result)} pause={pause}/>
    </div>
  </div>
}
