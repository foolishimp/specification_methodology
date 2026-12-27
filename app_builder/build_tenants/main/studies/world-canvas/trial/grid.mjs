import {createHash} from 'node:crypto'

export const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
const key=(x,y)=>x+','+y

// One immutable, already permitted revision. Addressing uses centre membership
// in half-open cells. All indexing cost is paid by the publisher.
export function grid(placements) {
  const cells=new Map(), byID=new Map()
  let rows=0, probes=0
  // Meter access to the actual backing rows, including Array.filter and iteration.
  const table=new Proxy(placements.map((p,i)=>{
    if(!Number.isSafeInteger(p.x)||!Number.isSafeInteger(p.y)||!p.id||byID.has(p.id))
      throw Error('Invalid placement')
    byID.set(p.id,i)
    const address=key(p.x,p.y)
    if(!cells.has(address))cells.set(address,[])
    cells.get(address).push(i)
    return Object.freeze({...p})
  }),{get(target,k){
    if(typeof k==='string' && /^\d+$/.test(k))rows++
    return target[k]
  }})
  const revision=digest(placements)
  function query(window,budget) {
    rows=probes=0
    const {x,y,w,h,target}=window
    if(window.revision && window.revision!==revision)throw Error('Stale revision')
    if(target) {
      if(!byID.has(target))throw Error('Unknown selection')
      return {kind:'detail',items:[table[byID.get(target)]]}
    }
    const selected=[]
    let count=0
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
      probes++
      const slots=cells.get(key(i,j))
      if(slots){selected.push({x:i,y:j,slots});count+=slots.length}
    }
    if(count<=budget.items) {
      const items=selected.flatMap(c=>c.slots.map(n=>table[n]))
      return {kind:'detail',items}
    }
    // Coarsen inside the requested rectangle. Repeated centres cost one cell lookup.
    const items=[]
    const dx=budget.items>=4?Math.ceil(w/2):w, dy=budget.items>=4?Math.ceil(h/2):h
    for(let j=y;j<y+h;j+=dy)for(let i=x;i<x+w;i+=dx) {
      const size=selected.reduce((n,c)=>n+(c.x>=i&&c.x<i+dx&&c.y>=j&&c.y<j+dy?c.slots.length:0),0)
      if(size)items.push({x:i,y:j,w:Math.min(dx,x+w-i),h:Math.min(dy,y+h-j),count:size})
    }
    return {kind:'summary',crowded:true,items}
  }
  return {revision,query,work:()=>({rows,cells:probes})}
}
