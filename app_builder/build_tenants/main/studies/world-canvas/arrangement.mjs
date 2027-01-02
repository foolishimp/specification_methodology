import policy from '../../design/editor/controls.json' with {type:'json'}

// Use the same packing and motion bounds for the visible pane and for
// each composition. Reserve its 14-unit heading and a four-unit inset.
export const standardZone={w:208,h:114}
export const interior=({w,h})=>({width:w-8,height:h-22,centreY:7})

export function privateLayout({arranged=[],positions={},sizes={},packing,centres={}}={}){
  return {arranged,positions,sizes,packing,centres}
}

export function arrangeVisible({sizes},roots,camera){
  const packing={...camera,roots}
  return privateLayout({sizes,packing,arranged:['pane',...roots]})
}

// Keep the dependency columns from expand(), closing gaps left by
// operations that belong to other occurrences in the outer graph.
export function arrangeOperations(nodes,factor,frame,size){
  if(!frame||!nodes.length)return nodes
  const groups=new Map()
  for(const node of nodes){
    if(!groups.has(node.x))groups.set(node.x,[])
    groups.get(node.x).push({node,scale:factor(node)})
  }
  const gap=24
  const columns=[...groups.keys()].sort((a,b)=>a-b).map(x=>{
    const items=groups.get(x)
    const w=222*Math.max(...items.map(item=>item.scale))
    const h=items.reduce((sum,item)=>sum+100*item.scale+gap,-gap)
    return {items,w,h}
  })
  const width=columns.reduce((sum,c)=>sum+c.w+gap,-gap)
  const height=Math.max(...columns.map(c=>c.h))
  const k=Math.min(1,Math.max(1,size.w-32)/frame.k/width,Math.max(1,size.h-88)/frame.k/height)
  let x=frame.x-width*k/2
  return columns.flatMap(({items,w,h})=>{
    const centre=x+w*k/2
    x+=(w+gap)*k
    let y=frame.y-h*k/2
    return items.map(({node,scale})=>{
      const point={...node,x:centre,y:y+50*scale*k,k}
      y+=(100*scale+gap)*k
      return point
    })
  })
}

export function arrangeZone(view,target,restore){
  const keys=new Set()
  const collect=t=>{keys.add(t.id);t.children.forEach(collect)}
  collect(target)
  const arranged=view.arranged.filter(key=>!keys.has(key))
  if(!restore)arranged.push(target.id)
  const positions={...view.positions},sizes={...view.sizes}
  for(const key of keys){
    delete positions[key]
    if(restore)delete sizes[key]
  }
  return {...view,arranged,positions,sizes}
}

const dimension=(v,[min,max])=>Math.min(max,Math.max(min,Math.round(v)))
export function resizeZone(view,target,dx,dy){
  const sizes={...view.sizes}
  if(dx==null){
    if(!sizes[target.id])return
    delete sizes[target.id]
  }else{
    const w=dimension(target.size.w+dx,policy.rules.zoneWidth)
    const h=dimension(target.size.h+dy,policy.rules.zoneHeight)
    if(w===target.size.w&&h===target.size.h)return
    sizes[target.id]={w,h}
  }
  const layout=target.children.length&&!target.fitId?arrangeZone(view,target,false):view
  return {...layout,sizes}
}

// Update the same per-zone plan for spatial placements and operation tiles.
export function positionIn(view,parent,plan){
  if(!plan)return
  const root=parent.fitId??parent.id
  const arranged=view.arranged.includes(root)?view.arranged:[...view.arranged,root]
  const group={...view.positions[root],[parent.id]:plan}
  return {...view,arranged,positions:{...view.positions,[root]:group}}
}

export function orderedTiles(nodes,plan){
  const ids=new Set(nodes.map(n=>n.id))
  if(plan?.length===nodes.length&&plan.every(p=>ids.delete(p.child)))return plan.map(p=>p.child)
}

export function swapTiles(view,parent,ids,from,to){
  if(from===to||!ids[from]||!ids[to])return
  const plan=ids.map(child=>({child}))
  ;[plan[from],plan[to]]=[plan[to],plan[from]]
  return positionIn(view,parent,plan)
}

function pack(boxes,{width,height,centreY}){
  if(!boxes.length)return []
  let best
  // Try every row length in placement order. Prefer the largest shared
  // scale that fits. Never enlarge a drawing just to fill spare space.
  for(let count=1;count<=boxes.length;count++){
    const gap=Math.min(6,width/(2*count),height/(2*Math.ceil(boxes.length/count)))
    const rows=[]
    let k=1,total=0
    for(let i=0;i<boxes.length;i+=count){
      const items=boxes.slice(i,i+count)
      const w=items.reduce((sum,b)=>sum+b.w,0),h=Math.max(...items.map(b=>b.h))
      k=Math.min(k,(width-gap*(items.length-1))/w)
      total+=h
      rows.push({items,w,h})
    }
    k=Math.min(k,(height-gap*(rows.length-1))/total)
    if(!best||k>best.k)best={rows,k,gap,total}
    if(k===1)break
  }
  const {rows,k,gap,total}=best
  let y=centreY-(total*k+gap*(rows.length-1))/2
  return rows.flatMap(({items,w,h})=>{
    let x=-(w*k+gap*(items.length-1))/2
    const middle=y+h*k/2
    y+=h*k+gap
    return items.map(box=>{
      const centre=x+box.w*k/2
      x+=box.w*k+gap
      return {x:centre,y:middle,k,halfW:box.w*k/2,halfH:box.h*k/2}
    })
  })
}

const toSlot=({x,y,k,halfW,halfH},local)=>({
  x:(x-local.x)/local.k,y:(y-local.y)/local.k,k,
  halfW:halfW/local.k,halfH:halfH/local.k
})
const bound=(v,r)=>r<=0?0:Math.min(r,Math.max(-r,v))
function constrain(box,p,{width,height,centreY}){
  return {...box,x:bound(p.x,width/2-box.halfW),y:centreY+bound(p.y-centreY,height/2-box.halfH)}
}
const overlap=(a,b,gap)=>Math.abs(a.x-b.x)<a.halfW+b.halfW+gap-1e-8&&
  Math.abs(a.y-b.y)<a.halfH+b.halfH+gap-1e-8

// Order and preferred centres belong to the fitted parent. Never use a
// saved list to introduce a child or hide a current one. Keep the slots
// indexed by the original occurrences so wires and hit tests agree.
export function childLayout(boxes,local,saved,bounds=interior(standardZone)){
  const byId=new Map(boxes.map(b=>[b.child,b]))
  const valid=saved?.length===boxes.length&&new Set(saved.map(p=>p.child)).size===boxes.length&&
    saved.every(p=>byId.has(p.child))
  const plan=valid?saved:boxes.map(({child})=>({child}))
  const fitted=pack(plan.map(p=>byId.get(p.child)),bounds)
  const wanted=plan.map(({centre},i)=>centre?constrain(fitted[i],centre,bounds):fitted[i])
  // A newly opened card can need more room. Project a safe fit until
  // the preferred centres work again at the original detail level.
  const gap=Math.min(6,bounds.width/(2*boxes.length),bounds.height/(2*boxes.length))
  const clash=valid&&wanted.some((b,i)=>plan[i].centre&&wanted.some((a,j)=>j!==i&&overlap(a,b,gap)))
  const shown=clash?fitted:wanted
  const slots=new Map(plan.map((p,i)=>[p.child,toSlot(shown[i],local)]))
  return {plan,shown,gap,bounds,slots:boxes.map(b=>slots.get(b.child))}
}

// Use the positions at pointer-down throughout a drag. A preview must not
// change the next hit or swap a pair back on a second pointer sample.
export function moveChild({plan,shown,gap,bounds},child,dx,dy,pointer,exchange=false){
  const i=plan.findIndex(p=>p.child===child),start=shown[i]
  const swap=exchange?i+Math.sign(dx||dy):pointer?shown.findIndex((b,j)=>j!==i&&Math.abs(pointer.x-b.x)<b.halfW*.75&&
    Math.abs(pointer.y-b.y)<b.halfH*.75):-1
  const next=plan.map((p,j)=>p.centre?{child:p.child,centre:{x:shown[j].x,y:shown[j].y}}:p)
  if(plan[swap]){
    next[i]={child:plan[swap].child}
    next[swap]={child}
    return next
  }
  if(exchange)return
  // Keep as much travel as possible along the free axis beside a neighbour.
  const end=constrain(start,{x:start.x+dx,y:start.y+dy},bounds)
  for(const [j,b] of shown.entries()){
    if(i===j||!overlap(end,b,gap))continue
    const w=start.halfW+b.halfW+gap,h=start.halfH+b.halfH+gap
    if(Math.abs(start.x-b.x)>=w-1e-8)end.x=b.x+Math.sign(start.x-b.x)*w
    else end.y=b.y+Math.sign(start.y-b.y)*h
  }
  if(Math.hypot(end.x-start.x,end.y-start.y)<1e-8||
    shown.some((a,j)=>j!==i&&overlap(a,end,gap)))return
  next[i]={child,centre:{x:end.x,y:end.y}}
  return next
}

// Centre each direction marker on the exposed part of its wire, including
// when one endpoint is a much wider open operations card.
export function wireCentre(a,b){
  const dx=b.x-a.x,dy=b.y-a.y
  const edge=p=>p.halfW?Math.min(p.halfW/Math.abs(dx),p.halfH/Math.abs(dy)):0
  const portion=(1+edge(a)-edge(b))/2
  return {x:a.x+dx*portion,y:a.y+dy*portion}
}
