// Publication consumes the input exactly once. The query closure receives only
// detached rows, stable addresses and per-cell slot lists. No publisher array.
const key=(x,y)=>x+','+y
export function publish(placements,identify) {
  const cells=new Map(),byID=new Map(),rows=[]
  for(const p of placements) {
    if(!Number.isSafeInteger(p.x)||!Number.isSafeInteger(p.y)||!p.id||byID.has(p.id))
      throw Error('Invalid placement')
    const address=key(p.x,p.y)
    if(!cells.has(address))cells.set(address,[])
    cells.get(address).push(rows.length)
    byID.set(p.id,rows.length)
    rows.push(Object.freeze(structuredClone(p)))
  }
  return reader(rows,cells,byID,identify(rows))
}

function reader(backing,cells,byID,revision) {
  let rows=0,probes=0
  const table=new Proxy(backing,{get(target,k){
    if(typeof k==='string' && /^\d+$/.test(k) && ++rows>16)throw Error('Read work exceeded')
    return target[k]
  }})
  function query(window,budget) {
    rows=probes=0
    const {x,y,w,h,target,offset}=window
    if(![x,y,w,h,budget.items].every(Number.isSafeInteger)||Math.abs(x)>1e6||Math.abs(y)>1e6||
       w<1||h<1||w>8||h>8||budget.items<1||budget.items>16)throw Error('Invalid window or budget')
    if(window.revision!==undefined && window.revision!==revision)throw Error('Stale revision')
    if(offset!==undefined&&(!Number.isSafeInteger(offset)||offset<0||!window.revision||target))
      throw Error('Page needs its original revision')
    if(target) {
      if(!byID.has(target))throw Error('Unknown selection')
      const p=table[byID.get(target)]
      if(p.x<x||p.x>=x+w||p.y<y||p.y>=y+h)throw Error('Outside window')
      return {kind:'detail',items:[p]}
    }
    const selected=[]
    let count=0
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
      probes++
      const slots=cells.get(key(i,j))
      if(slots){selected.push({x:i,y:j,slots});count+=slots.length}
    }
    if(offset!==undefined) {
      if(offset>0&&offset>=count)throw Error('Missing page')
      let skip=offset
      const items=[]
      for(const {slots} of selected){
        if(skip>=slots.length){skip-=slots.length;continue}
        for(let i=skip;i<slots.length && items.length<budget.items;i++)items.push(table[slots[i]])
        if(items.length===budget.items)break
        skip=0
      }
      return {kind:'page',items,offset,count,next:offset+items.length<count?offset+items.length:null}
    }
    if(count<=budget.items) {
      const items=selected.flatMap(c=>c.slots.map(n=>table[n]))
      return {kind:'detail',items}
    }
    return summary(window,selected,budget.items)
  }
  return {revision,query,work:()=>({rows,cells:probes})}
}

function summary({x,y,w,h},selected,limit){
  const items=[]
  const dx=limit>=4?Math.ceil(w/2):w,dy=limit>=4?Math.ceil(h/2):h
  for(let j=y;j<y+h;j+=dy)for(let i=x;i<x+w;i+=dx) {
    const size=selected.reduce((n,c)=>n+(c.x>=i&&c.x<i+dx&&c.y>=j&&c.y<j+dy?c.slots.length:0),0)
    if(size)items.push({x:i,y:j,w:Math.min(dx,x+w-i),h:Math.min(dy,y+h-j),count:size})
  }
  return {kind:'summary',crowded:true,items}
}
