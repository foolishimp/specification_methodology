// Each occurrence has its own frame. A frame's unit maps local layout units to
// atlas units. Its span gives the size of its contents at Fit, independent of zoom.
export const pathKey=path=>JSON.stringify(path.map(p=>p.pick))
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const aspect=1.44
const cell=(i,count)=>{
  const cols=Math.ceil(Math.sqrt(count*1.32)),row=Math.floor(i/cols)
  return [(i%cols-(Math.min(cols,count-row*cols)-1)/2)*255,(row-(Math.ceil(count/cols)-1)/2)*218]
}
export function atlas(d,positions={}){
  const frames=new Map(), sites=[]
  function build(id,path,x,y,span,parent){
    const children=d.nodes[id].children, key=pathKey(path)
    const cells=children.map((p,i)=>p.position??cell(i,children.length))
    const width=2*Math.max(...cells.map(c=>Math.abs(c[0])))+250
    const height=2*Math.max(...cells.map(c=>Math.abs(c[1])))+(parent?206:250)
    const extent=Math.max(670,width,height*aspect),unit=span?span/extent:1
    const frame={id,key,x,y,unit,span:extent*unit,width,height,parent,path,sites:[],edges:[]}
    frames.set(key,frame)
    for(const [i,p] of children.entries()){
      const moved=positions[JSON.stringify([id,p.id])]
      const u=moved?.x??cells[i][0], v=moved?.y??cells[i][1]
      const n=d.nodes[p.ref], site={...p,n,frame,u,v,x:x+u*unit,y:y+v*unit}
      frame.sites.push(site)
      sites.push(site)
      if(n.children.length){
        if(path.length>=64||path.some(s=>s.surface===p.ref))throw Error('Recursive placement')
        site.inside=build(p.ref,[...path,{surface:id,pick:p.id}],site.x,site.y,(parent?236:294)*unit,frame)
      }
    }
    for(const a of frame.sites)for(const edge of a.n.links){
      const matches=frame.sites.filter(b=>b.ref===edge.to)
      if(matches.length===1&&matches[0]!==a)frame.edges.push({a,b:matches[0],edge})
    }
    return frame
  }
  const root=build(d.root,[],0,0,null,null)
  return {root,frames,sites}
}
export const lens=({w,h})=>clamp(Math.min(w-24,(h-24)*aspect),120,1030)
export const project=(c,p)=>({x:(p.x-c.x)*c.k,y:(p.y-c.y)*c.k})
export const unproject=(c,p)=>({x:c.x+p.x/c.k,y:c.y+p.y/c.k})
export function camera(frame,v,size){
  return {x:frame.x-v.x*frame.unit,y:frame.y-v.y*frame.unit,k:v.z*lens(size)/frame.span}
}
export function local(frame,c,size){
  return {path:frame.path,x:(frame.x-c.x)/frame.unit,y:(frame.y-c.y)/frame.unit,z:c.k*frame.span/lens(size)}
}
export function fit(frame,size){
  const xs=frame.sites.map(p=>p.x),ys=frame.sites.map(p=>p.y)
  const w=Math.max(...xs)-Math.min(...xs)+250*frame.unit
  const h=Math.max(...ys)-Math.min(...ys)+(frame.parent?206:250)*frame.unit
  return {x:(Math.min(...xs)+Math.max(...xs))/2,y:(Math.min(...ys)+Math.max(...ys))/2,
    k:lens(size)/Math.max(frame.span,w,h*aspect)}
}
export function midpoint(points){
  const [a,b=a]=points
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
}
// Carry the point under the first centroid to the new centroid, including when
// the number of touches changes. Rebase the pair outside this function.
export function transform(c,start,end,k){
  const p=unproject(c,start)
  return {x:p.x-end.x/k,y:p.y-end.y/k,k}
}
export function moveCamera(world,size,c,start,end,factor){
  const base=lens(size)/world.root.span
  let k=Math.max(.45*base,c.k*factor)
  if(k>c.k){
    // Don't magnify an empty gutter indefinitely. Stop before the last nearby
    // detail leaves the viewport. Never move the anchor to a site.
    const anchor=unproject(c,start)
    let limit=c.k
    for(const p of world.sites){
      const dx=p.x-anchor.x,dy=p.y-anchor.y
      const bound=(delta,half,offset)=>delta===0?Infinity:(half-Math.sign(delta)*offset)/Math.abs(delta)
      limit=Math.max(limit,Math.min(bound(dx,size.w/2-16,end.x),bound(dy,size.h/2-16,end.y),
        2.8*lens(size)/p.frame.span))
    }
    k=Math.min(k,limit)
  }
  const next=transform(c,start,end,k)
  if(factor===1){
    // Allow the outermost site centres to reach the middle, leaving a margin.
    for(const axis of ['x','y']){
      const values=world.sites.map(p=>p[axis]), margin=(axis==='x'?size.w:size.h)*.32/k
      next[axis]=clamp(next[axis],Math.min(c[axis],Math.min(...values)-margin),Math.max(c[axis],Math.max(...values)+margin))
    }
  }
  return next
}
export function focusFrame(world,size,c,prior,point={x:0,y:0}){
  const target=unproject(c,point)
  let f=world.root
  while(true){
    let best=null,score=Infinity
    for(const site of f.sites){
      const child=site.inside
      if(!child)continue
      const held=prior.path[f.path.length]?.pick===site.id
      const z=c.k*child.span/lens(size)
      if(z<(held?.55:.62))continue
      const dist=Math.hypot(child.x-target.x,(child.y-target.y)*aspect)/child.span
      const cost=dist-(held?.075:0)
      if(cost<score&&cost<.78){best=child;score=cost}
    }
    if(!best)return f
    f=best
  }
}
const smooth=t=>t*t*(3-2*t)
export const reveal=z=>smooth(clamp((z-.365)/.32,0,1))
// Animate in atlas space. For far jumps widen the view in transit. Scaling
// about a fixed point uses inverse scale for the centre interpolation.
export function travel(a,b,t,size){
  if(t<=0)return a
  if(t>=1)return b
  const u=smooth(t), ratio=b.k/a.k, dist=Math.hypot(a.x-b.x,a.y-b.y)
  const k=a.k*Math.pow(ratio,u)
  const s=Math.abs(ratio-1)<1e-7?u:(1-a.k/k)/(1-1/ratio)
  const far=dist*Math.min(a.k,b.k)/lens(size)
  return {x:a.x+(b.x-a.x)*s,y:a.y+(b.y-a.y)*s,k:k/(1+Math.max(0,far-.6)*4*u*(1-u))}
}

// Project only the visible subtree. The semantic route does not participate in
// clipping or opacity, so changing the inspector cannot move the scene.
export function scene(world,c,size,arranging,open){
  const regions=[],sites=[],edges=[]
  const visible=(p,w,h)=>Math.abs(p.x)<size.w/2+w/2&&Math.abs(p.y)<size.h/2+h/2
  function draw(f,opacity){
    const scale=c.k*f.unit, centre=project(c,f)
    const w=f.width*scale,h=f.height*scale
    if(f.parent)regions.push({f,...centre,w,h,opacity})
    if(!open)for(const {a,b,edge} of f.edges){
      const s=project(c,a),t=project(c,b)
      if(scale<6&&visible({x:(s.x+t.x)/2,y:(s.y+t.y)/2},Math.abs(s.x-t.x)+160,Math.abs(s.y-t.y)+160))
        edges.push({f,s,t,a,b,edge,opacity:opacity*clamp((6-scale)/3,0,1)})
    }
    for(const p of f.sites){
      const pt=project(c,p), child=p.inside
      const extent=child?child.span*c.k:0
      const mix=child&&!arranging?(open?Number(open.has(child.key)):reveal(extent/lens(size))):0
      if(mix<1&&visible(pt,320,260))sites.push({p,...pt,scale,opacity:opacity*(1-mix)})
      if(mix>0&&visible(pt,extent+150,extent/aspect+140))draw(child,mix)
    }
  }
  draw(arranging??world.root,1)
  return {regions,sites,edges}
}

// The atlas keeps the original place footprint at every scale. Captions,
// keyboard access and partial visibility are resolved before painting cards.
export function footprint(scale,root){
  return {width:Math.min(224,scale*(root?285:238)),height:Math.min(196,scale*(root?211:200))}
}
export function targetAt(x,y,scale,root,open,expanded,tagged,captions,size){
  const {width,height}=footprint(scale,root)
  const tiny=width<58||height<46
  if(open&&!(root&&tiny)&&(width<48||height<40))return null
  let clearance=height
  if(expanded)for(const heading of captions){
    if(Math.abs(x-heading.x)<(width+Math.min(heading.w-8,166))/2+2)
      clearance=Math.min(clearance,2*(Math.abs(y-heading.top)-13))
  }
  if(expanded&&clearance<24)return null
  const symbol=expanded&&(width<(tagged?150:110)||clearance<(tagged?134:84))
  const w=symbol?Math.min(34,clearance):width,h=symbol?w:clearance
  const centred=Math.abs(x)<size.w/2&&Math.abs(y)<size.h/2
  const onScreen=centred||(Math.abs(x)<(size.w+w)/2-24&&Math.abs(y)<(size.h+h)/2-24)
  return {tiny,clearance,symbol,centred,onScreen,w,h}
}
