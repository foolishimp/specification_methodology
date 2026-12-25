import {useState} from 'react'
import {ArrowRightLeft,GitBranch,Scale} from 'lucide-react'
import {application,type Key} from '../stacks/model.ts'
import {decimal,difference,type Pair,type Run} from '../stacks/runner.ts'
import {compare} from '../stacks/weights.ts'
import {restore,save,selected,start,update} from '../stacks/trial.ts'
import {StackBoard,stations,type Station} from './StackBoard.tsx'
import {StackTrace} from './StackTrace.tsx'
import {CloudModel} from './CloudModel.tsx'
import {Shell,Toolbar,Transport,usePlayback,type PageProps} from './Controls.tsx'
import {useTrial} from './useTrial.ts'
import type {Camera} from './Board.tsx'

const names:Record<Key,string>={a:'A.1 · Fast lane',b:'B.1 · Economy',local:'Node.1 · Observed'}
const sides=[0,1] as const
const titles=['Ready to run','Inputs pinned','Work allocated','Batch calculated','Limits checked','Compare results']
const places:Record<Station,string>={
  Batch:'One ordered batch. Each confirmation feeds both pricing and the calendar.',
  Workers:'The longest share sets the time. The batch pays overhead once.',
  Limits:'The calculation has 1,000 ms, 12 MiB and at most four workers.',
  Review:'Only the independent reviewer can decide. The simulation stops first.'
}
function verdict(pair:Pair,result:ReturnType<typeof compare>){
  switch(result.preferred){
    case 'left':case 'right':return pair[result.preferred==='left'?0:1].binding.stack.revision+' preferred'
    case 'tie':return 'Tied'
    case 'neither':return 'Neither fits'
    case 'unknown':return 'Insufficient evidence'
  }
}
function Measures({run,at,score}:{
  run:Run,at:number,score:ReturnType<typeof compare>['scores'][number]
}){
  const {resources:r,binding:{stack:s}}=run
  const complete=at===run.events.length
  const problem=[...run.failures,...run.gaps].join(' · ')
  return <>
    <div className="gs-stats">
      <strong>{at>=3?decimal(r.elapsed)+' ms':s.workers+' workers'}</strong>
      <span>{at>=4?r.peak===null?'Peak unknown':r.peak+' MiB':s.kind==='sample'?'Local sample':'Theoretical'}</span>
      <span>{r.credits===null?'Cost unknown':r.credits+' credits'}</span>
    </div>
    <div className="gs-meter" aria-hidden="true">
      <i style={{width:(at>=3?Math.min(100,r.elapsed/application.limits.elapsed*100):0)+'%'}}
        data-fail={at>=4&&run.status==='failed'}/>
    </div>
    {at>=4&&problem&&<p className="gs-warning">{problem}</p>}
    {complete&&!problem&&!score&&<p className="gs-warning">Missing cost for this weighting.</p>}
    {complete&&score&&<p className="gs-score"><strong>{score.total.toFixed(2)}</strong> {decimal(score.latency)} latency + {score.cost===null?'unweighted cost':decimal(score.cost)+' cost'}</p>}
  </>
}

export function Stacks({initialCamera='isometric',active=true,...page}:PageProps){
  const {s,send,motion,replace}=useTrial(()=>start(),update,()=>false)
  const [camera,setCamera]=useState<Camera>(initialCamera)
  const [zoom,magnify]=useState(false)
  const [place,pick]=useState<Station>('Workers')
  const [side,view]=useState<0|1>(0)
  usePlayback(s.playing&&active,s.generation,send)
  if(!active)return null
  const pair=selected(s),run=pair[side],at=s.cursor,end=run.events.length
  const result=compare(pair,s.weight),first=difference(...pair)
  const pause=()=>send({type:'pause'})
  const change=(value:number)=>send({type:'weight',value})
  return <Shell {...page} scenario="stacks" pause={pause} serialize={()=>save(s)} restore={raw=>{
    const next=restore(raw)
    replace(next);view(0);pick('Workers');magnify(false)
  }}>
    <div className="sy-title">
      <div><div className="sy-eyebrow">App Builder <i>/</i> Gas settlement · G7 A <i>/</i> Simulation</div>
        <h1>Which stack meets the deadline?</h1>
        <p>Run 1,000 confirmations in one second. Keep peak working space within 12 MiB.</p>
      </div>
      <div className="sy-switch">
        <button aria-pressed={!s.inBranch} onClick={()=>send({type:'original'})}>Original</button>
        <button aria-pressed={s.inBranch} disabled={s.keys[0]==='local'}
          onClick={()=>{view(0);send({type:'fork'})}}><GitBranch/>{s.branch?'Capacity copy':'Lose one worker'}</button>
      </div>
    </div>
    <div className="sy-layout">
      <div className="gs-main">
        <section className="sy-scene" data-playing={s.playing} aria-label="Simulation canvas">
          <Toolbar camera={camera} setCamera={setCamera} zoom={zoom} magnify={magnify}>
            {sides.map(i=><button key={i} aria-pressed={side===i} onClick={()=>view(i)}>
              {pair[i].binding.stack.revision}{s.inBranch&&i===0?' · Copy':''}</button>)}
          </Toolbar>
          <StackBoard at={at} camera={camera} zoom={zoom} motion={motion} run={run} place={place} pick={pick}/>
          <Transport tick={at} end={end} playing={s.playing} canStep={at<end} label={at+' / '+end} send={send}/>
        </section>
        <div className="gs-inspector">
          <div className="sy-places">{stations.map(p=>
            <button key={p} aria-pressed={place===p} onClick={()=>pick(p)}>{p}</button>)}</div>
          <StackTrace run={run} weight={s.weight} place={place} at={at} branch={s.inBranch} pause={pause}/>
          <p>{places[place]}</p>
        </div>
      </div>
      <section className="sy-rail gs-panel" aria-label="Stack comparison">
        <div className="gs-outcome" aria-live="polite">
          <div className="sy-eyebrow">Analyst · {s.inBranch?'Capacity copy':'Original'}</div>
          <h2>{at===end?verdict(pair,result):titles[at]}</h2>
          <p>{at?run.binding.stack.revision+' · '+run.events[at-1].text:'Select two stacks, then run or step through the calculation.'}</p>
        </div>
        {sides.map(i=><div className="gs-result" key={i} data-winner={at===end&&result.preferred===(i?'right':'left')}>
          <select aria-label={i?'Second stack':'First stack'} value={s.keys[i]} disabled={s.inBranch}
            onChange={e=>{send({type:'bind',side:i,id:e.target.value as Key});view(i)}}>
            {i===1&&s.profile&&<option value="ec2">{pair[i].binding.stack.revision} · {s.profile.instanceType}</option>}
            {(Object.keys(names) as Key[]).map(id=>
              <option key={id} value={id} disabled={id===s.keys[1-i]}>{names[id]}</option>)}
          </select>
          <Measures run={pair[i]} at={at} score={result.scores[i]}/>
          {i===1&&<CloudModel disabled={s.inBranch} profile={s.profile} pause={pause}
            apply={profile=>{send({type:'ec2',profile});view(1);pick('Workers')}}/>}
        </div>)}
        <div className="gs-weights">
          <div className="sy-eyebrow"><Scale/> Application weights</div>
          <label><span>{s.weight}% latency</span><span>{100-s.weight}% cost</span>
            <input aria-label="Latency weight" aria-valuetext={s.weight+' percent latency'} type="range" min="0" max="100" value={s.weight} onChange={e=>change(e.target.valueAsNumber)}/>
          </label>
          <div className="gs-presets">{([70,50,30] as const).map((n,i)=>
            <button key={n} aria-pressed={s.weight===n} onClick={()=>change(n)}>{['Favour speed','Equal weights','Favour cost'][i]}</button>)}</div>
          <p>Only stacks within all limits can score. Credits are synthetic. Weights leave the events unchanged.</p>
          {s.keys[0]==='local'&&<p>The local sample covers four workers only. Select a theoretical first stack to lose a worker.</p>}
        </div>
      </section>
    </div>
    <section className="sy-history gs-log" aria-label="Event history">
      <div><h2>Event history</h2>
        {first!==null&&at>=first&&<button onClick={()=>send({type:'seek',at:first})}><ArrowRightLeft/>First difference</button>}</div>
      {at===0?<p>Step or run to compare the event histories.</p>:<ol>
        {run.events.slice(0,at).map(({tick,kind},i)=><li key={tick}>
          <button aria-current={tick===at?'step':undefined} onClick={()=>send({type:'seek',at:tick})}>
            <b>0{tick}</b><strong>{tick===first?'First difference':kind}</strong>
            {sides.map(j=><span key={j}>{pair[j].binding.stack.revision} · {pair[j].events[i].text}</span>)}
          </button>
        </li>)}
      </ol>}
    </section>
  </Shell>
}
