import {useId,useMemo,useRef,useState} from 'react'
import {Calculator,RotateCcw} from 'lucide-react'
import {scenario} from './scenario-run.ts'

type Calculation=NonNullable<ReturnType<typeof scenario>>
type Values=Pick<Calculation['baseline']['results'][number],'id'|'name'|'value'>[]

function Comparison({name,base,trial}:{name:string,base:Values,trial?:Values}){
  const values=new Map(trial?.map(s=>[s.id,s.value]))
  return <table aria-label={name}>
    <thead><tr><th scope="col">{name}</th><th scope="col">Baseline</th><th scope="col">Trial</th></tr></thead>
    <tbody>{base.map(({id,name,value})=>
      <tr key={id}><th scope="row">{name}</th><td>{value}</td><td>{values.get(id)??(trial?'Unavailable':'—')}</td></tr>
    )}</tbody>
  </table>
}

export function ScenarioRun({sample}:{sample:string}){
  const model=useMemo(()=>scenario(sample),[sample])
  return model?<Trial key={sample} model={model}/>:<p role="status">This calculation is unavailable.</p>
}

function Trial({model}:{model:Calculation}){
  const id=useId()
  const [edits,setEdits]=useState<Record<string,string>>({})
  const [trial,setTrial]=useState<Calculation['baseline']>()
  const result=useRef<HTMLHeadingElement>(null)
  const changes=model.fields.filter(f=>Object.hasOwn(edits,f.id)&&f.value!==edits[f.id])
  const issues=(trial??model.baseline).issues
  return <form className="pv-run" autoComplete="off" onSubmit={e=>{
    e.preventDefault()
    setTrial(model.calculate(edits))
    result.current?.focus()
  }}>
    <section className="pv-run-report">
      <h3 ref={result} tabIndex={-1}><Calculator/>{model.name}</h3>
      <p role="status">{trial?issues.length?'Some results are unavailable.':'Trial calculated.':
        changes.length?'Inputs changed. Recalculate to see the trial.':'Compare a new calculation with the baseline.'}</p>
      <Comparison name="Results" base={model.baseline.results} trial={trial?.results}/>
      {!!issues.length&&<p className="pv-run-warning">{issues[0]}</p>}
      {!!changes.length&&<dl>{changes.map(f=><div key={f.id}>
        <dt>{f.name}</dt><dd>{f.value||'Unknown'} → {edits[f.id].trim()||'Unknown'}</dd>
      </div>)}</dl>}
      {!!model.baseline.steps.length&&<details>
        <summary>Calculation steps</summary>
        <Comparison name="Calculation steps" base={model.baseline.steps} trial={trial?.steps}/>
      </details>}
    </section>
    <div className="pv-run-fields">
      <h3>Trial inputs</h3>
      <p>Leave a field blank to try a missing input.</p>
      <div>{model.fields.map((field,i)=>{
        const error=trial?.errors.get(field.id)
        const input=id+'-'+i
        return <div key={field.id}>
          <label htmlFor={input}>{field.name}</label>
          <small id={input+'-unit'}>{field.unit}</small>
          <input id={input} inputMode="decimal" maxLength={field.maxLength} spellCheck={false}
            value={edits[field.id]??field.value}
            aria-invalid={!!error} aria-describedby={input+'-unit'+(error?' '+input+'-error':'')}
            onChange={e=>{
              setEdits({...edits,[field.id]:e.currentTarget.value})
              setTrial(undefined)
            }}/>
          {error&&<small className="pv-run-warning" id={input+'-error'}>{error}</small>}
        </div>
      })}</div>
    </div>
    <div className="pv-run-actions">
      <button className="btn primary" type="submit">Recalculate</button>
      <button className="btn" type="button" onClick={()=>{setEdits({});setTrial(undefined)}}>
        <RotateCcw/>Reset inputs
      </button>
    </div>
  </form>
}
