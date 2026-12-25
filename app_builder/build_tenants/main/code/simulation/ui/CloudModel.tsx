import {useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Cloud} from 'lucide-react'
import {Profile} from '../stacks/model.ts'
import {useDialog} from './useDialog.ts'

const fields=[
  ['instanceType','Instance type','text'],['instances','Instances','count'],
  ['region','Region or placement','text'],['software','Software and version','text'],
  ['slots','Workers per instance','count'],['perTrade','Time per item (ms)','number'],
  ['overhead','Batch overhead (ms)','number'],['shared','Shared MiB per instance','number'],
  ['perWorker','MiB per worker','number'],['credits','Credits per batch (optional)','number'],
  ['source','Source or assumption','text'],['date','As of','date'],['revision','Profile revision','text']
] as const
type Props={profile:Profile|null,apply:(profile:Profile)=>void}

function Editor({profile,apply,done}:Props&{done:()=>void}){
  const ref=useRef<HTMLDialogElement>(null)
  const [problem,warn]=useState('')
  useLayoutEffect(()=>{ref.current?.showModal()},[])
  return createPortal(<dialog className="sy sy-proof" ref={ref} aria-label="EC2 model"
    onClose={e=>{e.stopPropagation();done()}}>
    <form className="gs-pane" onSubmit={e=>e.preventDefault()}>
      <h2>Model an EC2 service</h2>
      <p>Replace the second stack for this comparison. These are assumptions for 1,000 confirmations on identical instances. Include network time in overhead. Use up to 64 workers to test the four-worker limit.</p>
      <p>Offline only. Enter no credentials. Saved runs include your inputs. Leave credits blank if cost is unknown.</p>
      <div className="gs-fields">
        {fields.map(([key,label,type])=><label key={key}>{label}
          <input name={key} type={type==='count'?'number':type} autoComplete="off"
            defaultValue={profile?.[key]??''} required={key!=='credits'} maxLength={key==='revision'?16:80}
            pattern={key==='revision'?'[a-zA-Z0-9.\\-]+':undefined}
            min={type==='count'?1:type==='number'?0:undefined}
            max={type==='count'?64:type==='number'?1000000:undefined} step={type==='count'?1:'any'}/>
        </label>)}
      </div>
      {problem&&<p role="alert">{problem}</p>}
      <div className="sy-options">
        <button type="button" onClick={()=>ref.current?.close()}>Cancel</button>
        <button className="sy-primary" type="button" onClick={e=>{
          // A scripts-only MCP frame can validate controls but cannot submit forms.
          const form=e.currentTarget.form!
          if(!form.reportValidity())return
          const data=new FormData(form)
          const result=Profile.safeParse(Object.fromEntries(fields.map(([key,,type])=>{
            const raw=data.get(key)
            return [key,type==='count'||type==='number'?raw===''?null:Number(raw):raw]
          })))
          if(!result.success){
            const issue=result.error.issues[0]
            const field=fields.find(([key])=>key===issue.path[0])
            warn(field?field[1]+' · '+issue.message:issue.message)
            return
          }
          apply(result.data)
          ref.current?.close()
        }}>Apply model</button>
      </div>
    </form>
  </dialog>,document.body)
}

export function CloudModel({pause,disabled,...props}:Props&{disabled:boolean,pause:()=>void}){
  const {visit,opener,begin,done}=useDialog()
  return <>
    <button disabled={disabled} ref={opener} aria-haspopup="dialog" onClick={()=>{pause();begin()}}><Cloud/>Model EC2</button>
    {visit&&<Editor key={visit} {...props} done={done}/>}
  </>
}
