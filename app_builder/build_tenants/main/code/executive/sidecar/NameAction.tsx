// A scripts-only panel blocks native form submission, including local submit handlers.
type Props={
  label:string,name:string,edit:(value:string)=>void,action:string,run:()=>void,busy?:boolean
}
export function NameAction({label,name,edit,action,run,busy}:Props){
  const disabled=busy||!name.trim()
  return <div className="sc-name-action" role="group" aria-label={action}>
    <label>{label}<input value={name} maxLength={64} autoComplete="off" disabled={busy}
      onChange={e=>edit(e.target.value)}
      onKeyDown={e=>{
        if(e.key!=='Enter'||e.nativeEvent.isComposing)return
        e.preventDefault()
        if(!e.repeat&&!disabled)run()
      }}/></label>
    <button type="button" className="trace-primary" disabled={disabled} onClick={run}>{action}</button>
  </div>
}
