import {expand} from './candidate/expand.ts'
import {targetKey} from './tuning.mjs'
import {orderedTiles} from './arrangement.mjs'

// The Systems graph and the spatial view use the very same bound operation
// addresses. An edit replaces the app, while camera gestures reuse the layout.
const layouts=new WeakMap()
export function layout(app){
  if(!layouts.has(app)){
    const nodes=expand(app),units=new Map(),wires=new Map()
    const routes=new Map(nodes.map(n=>[n.id,n.route.slice(0,-1)]))
    for(const n of nodes){
      const to=routes.get(n.id),key=to.join('/')
      if(!units.has(key))units.set(key,[])
      units.get(key).push(n)
      // Draw a bound input where its two placements part ways. An outer
      // supplier can replace the wire saved inside a component.
      for(const id of n.inputs){
        const from=routes.get(id)
        const i=to.findIndex((part,j)=>part!==from[j])
        if(i<=0)continue // Same leaf, or a top-level wire drawn by Board.
        const parent=to.slice(0,i).join('/')
        if(!wires.has(parent))wires.set(parent,[])
        const group=wires.get(parent)
        if(!group.some(w=>w.source===from[i]&&w.target===to[i]))group.push({source:from[i],target:to[i]})
      }
    }
    layouts.set(app,{nodes,units,wires})
  }
  return layouts.get(app)
}

function Operation({n,record,cursor,send,app,compact=false,targets,order,free}){
  const index=record?.trace.steps.findIndex(e=>e.id===n.id)
  const selected=index>=0&&cursor.index===index
  const target=targets?.get(targetKey(app,['operation',n.id]))
  return <button data-operation={n.id} className="op-node" aria-pressed={selected} data-zoom-id={target?.id} data-free={free?target.id:undefined}
    aria-label={'Inspect operation '+n.name+' in '+n.trail}
    onClick={()=>send(index>=0?{type:'seek',index}:{type:'activate',id:app.id,unit:n.unit.id})}
    title={compact?'Shift + drag onto another operation to swap · Shift + arrows to move':undefined}
    style={compact?{order:order??index}:{left:n.x,top:n.y,...target&&{
      transform:'translate(-50%,-50%) scale('+target.drawBase*target.factor+')',zIndex:target.factor>1?2:0}}}>
    {!compact&&<small>{n.trail}</small>}
    {compact&&index>=0&&<small>Step {index+1}</small>}
    <strong>{n.name}</strong>
    {index>=0&&<span className={index>cursor.index?'pending':''}>
      {!compact&&index+1+' · '}{index<=cursor.index?record.trace.steps[index].value:'Pending'}
    </span>}
  </button>
}

export function Interior({region,app,record,cursor,send,selected,grip,target,children,absolute}){
  const {unit,path,key,trail}=region
  const nodes=layout(app.origin??app).units.get(absolute)??[]
  const {w,h}=target.size
  const order=orderedTiles(nodes,target.order)
  const columns=Math.max(1,Math.min(nodes.length,Math.ceil(Math.sqrt(nodes.length*w*114/(208*h)))))
  return <div className={'interior'+(selected?' selected':'')} role="group"
    aria-label={app.name+' · '+trail} data-region={unit.id} data-path={key}
    style={{left:unit.x,top:unit.y,'--cols':columns,width:w*4,height:h*4}}>
    <button data-app={app.id} data-unit={path[0].id} aria-pressed={selected} {...grip}
      aria-label={'Inspect '+path[0].name+' in '+app.name}>
      <span>{path.length>1?path.slice(0,-1).map(u=>u.name).join(' › '):app.name+' · R'+app.revision}</span>
      <span aria-hidden="true">›</span><strong>{unit.name}</strong>
    </button>
    <div className="inside" data-arranged={!!target.fitId||undefined}>
      {!nodes.length&&<span>No operations on the current output paths</span>}
      {nodes.map(n=><Operation key={n.id} compact order={order?.indexOf(n.id)} {...{n,record,cursor,send,app}}/>)}
    </div>
    {children}
  </div>
}

export function Operations({nodes,record,cursor,send,app,targets,free}) {
  const byId=new Map(nodes.map(n=>[n.id,n]))
  const edge=n=>110*(n.k??1)*(targets?.get(targetKey(app,['operation',n.id]))?.factor??1)
  return <>
    <svg className="wires" aria-hidden="true">
      {nodes.flatMap(b=>b.inputs.map((id,i)=>{
        const a=byId.get(id)
        if(!a)return null
        const x=a.x+edge(a),end=b.x-edge(b)
        const bend=Math.min(49,Math.abs(end-x)/2)
        return <path key={b.id+'-'+i} className={'op-wire '+(a.unit.id===b.unit.id?'':'crossing')}
          d={`M${x},${a.y} C${x+bend},${a.y} ${end-bend},${b.y} ${end},${b.y}`}/>
      }))}
    </svg>
    {nodes.map(n=><Operation key={n.id} {...{n,record,cursor,send,app,targets,free}}/>)}
  </>
}
