import {footprint} from './geometry.mjs'
// Presentation state lives outside visits, layouts and machine settings.
import {projection} from './runtime.mjs'

export const drawings=['Terrain','Process','Operations']
export const motions=['Smooth','Instant']
const key='multiverse.navigation.study5.presentation'
export function presentation(change,host=globalThis){
  let raw=change
  if(!raw)try{raw=JSON.parse(host.localStorage.getItem(key))}catch{}
  const result={drawing:drawings.includes(raw?.drawing)?raw.drawing:'Terrain',
    motion:motions.includes(raw?.motion)?raw.motion:'Smooth'}
  if(change)try{host.localStorage.setItem(key,JSON.stringify(result))}catch{}
  return result
}

const count=(n,word)=>n+' '+word+(n===1?'':'s')
export const structure=n=>count(n.children.length,'place')+' · '+count(n.links.length,'link')

// One reader for the map's values, tooltips and accessible descriptions.
// A rollup or a shortcut is always named separately from the containing world.
export function reading(d,v,n,drawing){
  if(v.overlay!=='Structure')return projection(d,v,n)
  if(drawing!=='Operations')return null
  const child=n.children.find(p=>p.ref===n.rollup)
  const related=d.nodes[child?.ref??n.shortcut?.to]
  const source=related?.machine?related:n
  if(source.machine||source.result||source.evidence?.length||source.provenance?.origin==='retained-run'){
    const result=projection(d,{...v,overlay:'Evidence'},source)
    return source===n?result:{...result,scope:source.title}
  }
  return {kind:'formal',standing:'Catalogue · '+n.kind,value:structure(n),source:n.source,structural:true}
}
export const description=result=>result?[result.scope,result.standing,result.value].filter(Boolean).join(' · '):''

// Box measurements are also the connection ports. The camera and placement
// centres are identical in all renderers.
export function box(scale,root,drawing,tagged){
  if(drawing==='Process')return {width:Math.min(198,scale*(root?248:205)),height:Math.min(tagged?124:90,scale*(root?176:162))}
  if(drawing==='Operations')return {width:Math.min(216,scale*(root?274:227)),height:Math.min(150,scale*(root?200:183))}
  return footprint(scale,root)
}

// Choose the shortest clear orthogonal route among the centre lines and
// nearby gutters. Private overlapping placements may leave no clear path.
export function route(s,t,boxes){
  const dx=t.x-s.x,dy=t.y-s.y
  if(Math.abs(dx)<1&&Math.abs(dy)<1)return null
  const mx=(s.x+t.x)/2,my=(s.y+t.y)/2
  const paths=[]
  const add=(p,q,r,u,horizontal)=>{
    const pts=[p,q,r,u].filter((pt,i,a)=>!i||pt.x!==a[i-1].x||pt.y!==a[i-1].y)
    let cost=pts.length*4
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i]
      cost+=Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
      for(const box of boxes){
        const w=box.width/2+2,h=box.height/2+2
        if(Math.min(a.x,b.x)<box.x+w&&Math.max(a.x,b.x)>box.x-w&&
           Math.min(a.y,b.y)<box.y+h&&Math.max(a.y,b.y)>box.y-h)cost+=1e5
      }
    }
    paths.push({pts,cost,horizontal})
  }
  const gap=12
  const x1=s.x-s.width/2-gap,x2=s.x+s.width/2+gap
  const y1=s.y-s.height/2-gap,y2=s.y+s.height/2+gap
  for(const x of [mx,x1,x2,Math.min(x1,t.x-t.width/2-gap),Math.max(x2,t.x+t.width/2+gap)]){
    if(Math.abs(x-s.x)<s.width/2+3||Math.abs(x-t.x)<t.width/2+5)continue
    const p={x:s.x+Math.sign(x-s.x)*(s.width/2+2),y:s.y}
    const u={x:t.x+Math.sign(x-t.x)*(t.width/2+2),y:t.y}
    add(p,{x,y:p.y},{x,y:u.y},u,true)
  }
  for(const y of [my,y1,y2,Math.min(y1,t.y-t.height/2-gap),Math.max(y2,t.y+t.height/2+gap)]){
    if(Math.abs(y-s.y)<s.height/2+3||Math.abs(y-t.y)<t.height/2+5)continue
    const p={x:s.x,y:s.y+Math.sign(y-s.y)*(s.height/2+2)}
    const u={x:t.x,y:t.y+Math.sign(y-t.y)*(t.height/2+2)}
    add(p,{x:p.x,y},{x:u.x,y},u,false)
  }
  const best=paths.sort((a,b)=>a.cost-b.cost)[0]
  if(!best)return null
  const tip=best.pts.at(-1)
  const angle=best.horizontal?(tip.x<t.x?0:180):(tip.y<t.y?90:-90)
  return {path:'M'+best.pts.map(p=>p.x+' '+p.y).join('L'),tip,angle}
}
