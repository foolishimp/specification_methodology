// Space inside a 208 × 114 assembly, below its 14-unit heading. Work in
// parent coordinates, then return centres in the existing component frame.
const width=200,height=92,centreY=7

function pack(boxes){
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
function constrain(box,p){
  return {...box,x:bound(p.x,width/2-box.halfW),y:centreY+bound(p.y-centreY,height/2-box.halfH)}
}
const overlap=(a,b,gap)=>Math.abs(a.x-b.x)<a.halfW+b.halfW+gap-1e-8&&
  Math.abs(a.y-b.y)<a.halfH+b.halfH+gap-1e-8

// Order and preferred centres belong to the fitted parent. Never use a
// saved list to introduce a child or hide a current one. Keep the slots
// indexed by the original occurrences so wires and hit tests agree.
export function childLayout(boxes,local,saved){
  const byId=new Map(boxes.map(b=>[b.child,b]))
  const valid=saved?.length===boxes.length&&new Set(saved.map(p=>p.child)).size===boxes.length&&
    saved.every(p=>byId.has(p.child))
  const plan=valid?saved:boxes.map(({child})=>({child}))
  const fitted=pack(plan.map(p=>byId.get(p.child)))
  const wanted=plan.map(({centre},i)=>centre?constrain(fitted[i],centre):fitted[i])
  // A newly opened card can need more room. Project a safe fit until
  // the preferred centres work again at the original detail level.
  const gap=Math.min(6,height/(2*boxes.length))
  const clash=valid&&wanted.some((b,i)=>plan[i].centre&&wanted.some((a,j)=>j!==i&&overlap(a,b,gap)))
  const shown=clash?fitted:wanted
  const slots=new Map(plan.map((p,i)=>[p.child,toSlot(shown[i],local)]))
  return {plan,shown,gap,slots:boxes.map(b=>slots.get(b.child))}
}

// Use the positions at pointer-down throughout a drag. A preview must not
// change the next hit or swap a pair back on a second pointer sample.
export function moveChild({plan,shown,gap},child,dx,dy,pointer,exchange=false){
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
  const end=constrain(start,{x:start.x+dx,y:start.y+dy})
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
