import {expand} from './candidate/expand.ts'

export function Operations({nodes,record,cursor,send,app}) {
  const byId=new Map(nodes.map(n=>[n.id,n]))
  return <>
    <svg className="wires" aria-hidden="true">
      {nodes.flatMap(b=>b.inputs.map((id,i)=>{
        const a=byId.get(id), x=a.x+110, end=b.x-110
        return <path key={b.id+'-'+i} className={'op-wire '+(a.unit.id===b.unit.id?'':'crossing')}
          d={`M${x},${a.y} C${x+49},${a.y} ${end-49},${b.y} ${end},${b.y}`}/>
      }))}
    </svg>
    {nodes.map(n=>{
      const index=record?.trace.steps.findIndex(e=>e.id===n.id)
      const selected=index>=0&&cursor.index===index
      return <button key={n.id} data-operation={n.id} className="op-node" aria-pressed={selected}
        aria-label={'Inspect operation '+n.name+' in '+n.unit.name}
        onClick={()=>send(index>=0?{type:'seek',index}:{type:'activate',id:app.id,unit:n.unit.id})}
        style={{left:n.x,top:n.y}}>
        <small>{n.unit.name}</small><strong>{n.name}</strong>
        {index>=0&&<span>{index+1} · {index<=cursor.index?record.trace.steps[index].value:'Pending'}</span>}
      </button>
    })}
  </>
}
export {expand}
