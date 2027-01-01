import {useRef,type CSSProperties} from 'react'
import {magnifier,useMapInput} from '../map-input.mjs'
import { ArrowDownToLine, BookOpen, FileText, Hand, Layers3, Link2, Maximize, Minus, Plus, TriangleAlert } from 'lucide-react'
import {findItem, findModel, key, ref, type Item, type Link, type Model, type Pin, type Ref} from './model.ts'
import {connections, problem} from './state.ts'
import type {Active,Panel} from './host.ts'
import {needsGrid,modelGrid,ModelLinks} from './ModelOverview.tsx'

// The preview follows up to two actual local links. Labels and geometry never resolve identities.
export function Preview({model}:{model:Model}){
  const groups=model.items.map(item=>({item,children:model.links.flatMap(link=>{
    if(link.from!==item.id||link.to.model!==model.id||link.to.revision!==model.revision)return []
    return model.items.find(i=>i.id===link.to.item)??[]
  }).slice(0,2)}))
  const [root]=groups.sort((a,b)=>b.children.length-a.children.length)
  const node=(item:Item,x:number,y:number)=><span className="pv-mini" style={{left:x+'%',top:y+'%'}} key={x+'-'+y}>
    <FileText/><span>{item.title}</span></span>
  return <div className="pv-preview" aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      {root?.children.map((_,i)=>
        <path key={i} d={'M30 50 C54 50 46 '+(root.children.length===1?50:31+i*38)+' 70 '+(root.children.length===1?50:31+i*38)}/>)}
    </svg>
    {root&&node(root.item,root.children.length?25:50,50)}
    {root?.children.map((item,i)=>node(item,75,root.children.length===1?50:31+i*38))}
  </div>
}

export function tone(p:Pin){
  const hash=[...p.model].reduce((n,c)=>31*n+c.charCodeAt(0)|0,0)
  return 'pv-tone-'+Math.abs(hash%5)
}
type Card={target:Pin|Ref,title:string,caption:string,model?:Model,item?:Item,issue?:string,
  primary?:boolean,via?:Link}
type Edge={from:string,to:string,link:Link}
type Graph={cards:Card[],edges:Edge[],groups:string[][]}
type Point={x:number,y:number}

// Longest predecessor depth places acyclic inputs together. An explicit cycle is broken for layout only.
function bands(cards:Card[],edges:Edge[]){
  const remaining=new Set(cards.map(c=>key(c.target)))
  const groups:string[][]=[]
  while(remaining.size){
    const next=[...remaining].filter(id=>!edges.some(edge=>edge.to===id&&remaining.has(edge.from)))
    if(!next.length)next.push([...remaining][0])
    groups.push(next)
    for(const id of next)remaining.delete(id)
  }
  return groups
}
function scene(s:Active):Graph{
  const {project,shelf:{catalog}}=s
  const {selection,active}=project.view
  const edges:Edge[]=[]
  if(!active||problem(project,catalog,active)){
    const pins=new Set(project.members.map(key))
    const cards=project.members.map(target=>{
      const issue=problem(project,catalog,target)
      const model=!issue&&findModel(catalog,target)
      if(!model)return {target,title:target.model,caption:'Rev '+target.revision,issue:issue??'Unavailable'}
      // Larger projects list their links separately, including unresolved endpoints.
      for(const link of model.links){
        const destination={model:link.to.model,revision:link.to.revision}
        if(key(destination)!==key(target)&&pins.has(key(destination))&&
          (project.members.length>2||!problem(project,catalog,link.to)))
          edges.push({from:key(target),to:key(destination),link})
      }
      return {target,title:model.title,caption:model.owner+' · Rev '+model.revision,model}
    })
    return {cards,edges,groups:cards.map(c=>[key(c.target)])}
  }
  function node(target:Ref,via?:Link):Card{
    const issue=problem(project,catalog,target)
    if(issue)return {target,title:target.item,caption:target.model+' · Rev '+target.revision,issue}
    const model=findModel(catalog,target)!
    const item=findItem(catalog,target)!
    const duplicate=model.items.some(i=>i.id!==item.id&&i.title===item.title)
    return {target,title:item.title,caption:(duplicate?target.item:model.title)+' · Rev '+target.revision,item,via}
  }
  if(!selection||problem(project,catalog,selection)){
    const model=findModel(catalog,active)!
    const cards=model.items.map(item=>node(ref(active,item.id)))
    for(const link of model.links){
      if(active.model===link.to.model&&active.revision===link.to.revision&&!problem(project,catalog,link.to))
        edges.push({from:key(ref(active,link.from)),to:key(link.to),link})
    }
    return {cards,edges,groups:bands(cards,edges)}
  }
  const cards:Card[]=[{...node(selection),primary:true}]
  const groups:string[][]=[[],[key(selection)],[]]
  for(const {link,ref:target,direction} of connections(project,catalog,selection)){
    const out=direction==='out'
    if(!cards.some(c=>key(c.target)===key(target))){
      cards.push(node(target,out?link:undefined))
      groups[out?2:0].push(key(target))
    }
    edges.push({from:key(out?selection:target),to:key(out?target:selection),link})
  }
  return {cards,edges,groups:groups.filter(g=>g.length)}
}

// Narrow screens use a single column with the labelled arrows in their own gutter.
function stacked({groups,edges}:Graph,available:number){
  const width=Math.max(296,available-20)
  const w=Math.min(195,width-146),h=74
  const ids=groups.flat()
  const points=new Map<string,Point>()
  const left=width-w
  ids.forEach((id,i)=>points.set(id,{x:left+w/2,y:h/2+i*(h+14)}))
  const lines=edges.map((edge,i)=>{
    const a=points.get(edge.from)!,b=points.get(edge.to)!
    const shared=edges.some(other=>other!==edge&&other.to===edge.to)
    const base=shared?a.y:b.y
    const side=5+(i%4)*4
    const start=a.y+14,end=b.y-14
    const path='M'+left+' '+start+' H'+side+' V'+end+' H'+(left-2)
    return {...edge,path,mid:{x:left/2,y:base+(shared?14:-14)}}
  })
  return {points,width,height:ids.length*(h+14)-14,lines,w,h}
}

function layout({groups,cards,edges}:Graph,size:Active['size']){
  const worlds=cards.every(c=>!('item' in c.target))
  const w=worlds?274:194, h=worlds?204:92
  const compact=size.width<570
  if(compact&&!worlds){
    const layout=stacked({groups,cards,edges},size.width)
    return {...layout,scale:1}
  }
  function plan(groups:string[][]){
    const columns=[0],rows=[0]
    const suppliers=new Set(edges.filter(e=>e.link.input).map(e=>e.to))
    for(let i=1;i<groups.length;i++){
      const branch=groups[i-1].length>1||groups[i].length>1
      columns.push(columns[i-1]+w+(worlds?194:branch?216:164))
      const namedBranch=!worlds&&branch&&[...groups[i-1],...groups[i]].some(id=>suppliers.has(id))
      rows.push(rows[i-1]+h+(namedBranch?156:branch&&!worlds?104:68))
    }
    function arrange(vertical:boolean){
      const longest=Math.max(1,...groups.map(g=>g.length))
      const width=vertical?longest*(w+22)-22:columns[columns.length-1]+w
      const height=vertical?rows[rows.length-1]+h:longest*(h+24)-24
      const points=new Map<string,Point>()
      groups.forEach((group,i)=>group.forEach((id,j)=>{
        const index=j-(group.length-1)/2
        points.set(id,vertical?{x:width/2+index*(w+22),y:h/2+rows[i]}
          :{x:w/2+columns[i],y:height/2+index*(h+24)})
      }))
      const scale=Math.min((size.width-(compact?24:62))/width,compact?1:(size.height-108)/height,1.1)
      return {width,height,points,vertical,scale}
    }
    const across=arrange(false),down=arrange(true)
    return down.scale>across.scale&&!(worlds&&across.scale>=.9)?down:across
  }

  let best=plan(groups)
  // A single fan may read better around the selected item. Keep the same
  // endpoints and arrows, and change the arrangement only if the scale improves.
  const primary=cards.find(c=>c.primary)
  const fan=groups.find(g=>g.length>1)
  if(primary&&fan&&groups.length===2&&edges.length===fan.length){
    const split=Math.ceil(fan.length/2)
    const balanced=plan([fan.slice(0,split),[key(primary.target)],fan.slice(split)])
    if(balanced.scale>best.scale)best=balanced
  }
  const {vertical,points}=best
  const lines=edges.map(edge=>{
    const a=points.get(edge.from)!,b=points.get(edge.to)!
    const siblings=edges.filter(e=>(e.from===edge.from&&e.to===edge.to)||(e.from===edge.to&&e.to===edge.from))
    const offset=(siblings.indexOf(edge)-(siblings.length-1)/2)*(vertical?134:48)
    const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2}
    const dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y)
    // Put each branch label on a straight segment beside the distinct endpoint.
    // A midpoint label on a steep curve can cover another label or arrow.
    const fanOut=edges.some(e=>e.from===edge.from&&e.to!==edge.to)
    const fanIn=edges.some(e=>e.to===edge.to&&e.from!==edge.from)
    let path:string
    if(vertical){
      const ax=a.x+offset, bx=b.x+offset
      const start=a.y+dy*h/2, end=b.y-dy*(h/2+2)
      const side=!worlds&&fanIn!==fanOut?Math.min(112,Math.abs(end-start)-30)*dy:0
      const before=fanIn?start+side:start, after=fanOut?end-side:end
      const bend=side?(before+after)/2:mid.y
      path='M'+ax+' '+start+(before===start?'':'V'+before)+'C'+ax+' '+bend+' '+bx+' '+bend+' '+bx+' '+after
      if(after!==end)path+='V'+end
      mid.x=side?(fanIn?ax:bx):mid.x+offset
      mid.y=side?(fanIn?start+side/2:end-side/2):mid.y
    }else{
      const ay=a.y+offset, by=b.y+offset
      const start=a.x+dx*w/2, end=b.x-dx*(w/2+2)
      const side=!worlds&&fanIn!==fanOut&&Math.abs(end-start)>200?154*dx:0
      const before=fanIn?start+side:start, after=fanOut?end-side:end
      const bend=(before+after)/2
      path='M'+start+' '+ay+(before===start?'':'H'+before)+'C'+bend+' '+ay+' '+bend+' '+by+' '+after+' '+by
      if(after!==end)path+='H'+end
      mid.x=side?(fanIn?start+side/2:end-side/2):mid.x
      mid.y=side?(fanIn?ay:by):mid.y+offset
    }
    return {...edge,path,mid}
  })
  return {...best,lines,w,h}
}

function Node({send,card,point,w,h,number}:Panel & {card:Card,point:Point,w:number,h:number,number?:number}){
  const {title,target,model,item,issue,primary,caption,via}=card
  const place='node-'+key(target)
  const activate=()=>send({type:'navigate',origin:place,msg:'item' in target
    ?via?{type:'follow',link:via}:{type:'select',ref:target}:{type:'open',pin:{model:target.model,revision:target.revision}}})
  const Icon=issue||item?.basis==='unknown'?TriangleAlert:model?Layers3:FileText
  return <button className={'pv-node '+tone(target)+(number?' pv-peer':model?' pv-world-node':'')}
    aria-current={primary?'location':undefined} disabled={!!issue} title={issue??title+' · '+caption}
    aria-label={number?number+' · '+title+' · '+target.model+' · Rev '+target.revision+
      ('item' in target?' · '+target.item:'')+(issue?' · Unavailable':'')
      :title+' · '+caption+('item' in target?' · '+target.item:' · '+target.model)}
    data-place={place} onClick={primary?()=>send({type:'focus',place:'location'}):activate}
    style={{left:point.x-w/2,top:point.y-h/2,width:w,height:h}}>
    {number?<><span className="pv-peer-heading"><b>{number}</b><strong>{issue?'Unavailable':title}</strong></span>
      <small><span>{item?item.kind+' · '+item.id:target.model}</span> · Rev {target.revision}</small></>:<>
      {model&&<Preview model={model}/>}
      <span className="pv-card-label">
        <span className={issue||item?.basis==='unknown'?'pv-sign pv-unknown':'pv-sign'}><Icon/></span>
        <span>{!model&&<small>{issue?'Unavailable':item?.kind}{item?.basis==='unknown'?' · Unknown':''}</small>}
          <strong>{title}</strong>
          <small>{caption}</small>
        </span>
      </span>
    </>}
  </button>
}

const types={relation:Link2,input:ArrowDownToLine,evidence:BookOpen}
const delta:Record<string,[number,number]>={ArrowLeft:[-48,0],ArrowRight:[48,0],ArrowUp:[0,-48],ArrowDown:[0,48]}

export function ProjectMap({s,send}:Panel){
  const graph=scene(s)
  const surface=useRef<HTMLElement>(null)
  const {x,y,zoom,selection,active}=s.project.view
  const adjust=(patch:{x?:number,y?:number,zoom?:number})=>send({type:'navigate',msg:{type:'view',patch}})
  const peers=needsGrid(graph)
  // CSS puts a single scene at 49% height and an overview grid at 50%.
  const offset=peers?0:s.size.height*.01
  const pinch=magnifier({x:-x/zoom,y:(offset-y)/zoom,k:zoom},z=>Math.min(2,Math.max(.5,z)),
    (p,z)=>adjust({zoom:z,x:-p.x*z,y:offset-p.y*z}))
  useMapInput(surface,{pinch},!!graph.cards.length)
  if(!graph.cards.length)return <section className="pv-missing" aria-label="Project map"><p>This model has no items.</p>
    <button className="btn" onClick={()=>send({type:'navigate',msg:{type:'overview'}})}>Project overview</button></section>
  const sceneLayout=peers?modelGrid(graph.cards,s.size):layout(graph,s.size)
  const {w,h,points,width,height,lines}=sceneLayout
  const scale=Math.max(0.62,sceneLayout.scale)*zoom
  const change=(step:number)=>adjust({zoom:Math.min(2,Math.max(.5,Math.round((zoom+step)*100)/100))})
  const compact=s.size.width<570
  const plot=<div className={'pv-map-panel'+(compact?' pv-narrow':'')}
    style={{'--pv-height':(height+118)+'px'} as CSSProperties}>
    <section ref={surface} className="pv-map" id="project-map" aria-label="Project map" aria-describedby="pv-instructions" tabIndex={0}
      data-place="canvas" data-dragging={!!s.drag} style={{backgroundPosition:x+'px '+y+'px'}}
      onKeyDown={e=>{
        if(e.key in delta){
          e.preventDefault()
          const [dx,dy]=delta[e.key]
          adjust({x:x+dx,y:y+dy})
        }
      }}
      onPointerDown={e=>{
        if(e.button===0&&!(e.target as Element).closest('button'))
          send({type:'track',pointer:e.pointerId,x:e.clientX,y:e.clientY})
      }}
      onPointerMove={e=>{if(s.drag)send({type:'drag',pointer:e.pointerId,x:e.clientX,y:e.clientY})}}
      onLostPointerCapture={e=>send({type:'release',pointer:e.pointerId})}>
      <div className="pv-geometry" style={{width,height,transform:'translate(-50%, -50%) translate('+x+'px,'+y+'px) scale('+scale+')'}}>
        <svg width={width} height={height} aria-hidden="true">
          <defs>{Object.keys(types).map(type=><marker key={type} id={'pv-'+type} viewBox="0 0 12 12" refX={10} refY={6}
            markerWidth={6} markerHeight={6} orient="auto-start-reverse">
            <path d="M1 1 L11 6 L1 11 Z" className={'pv-'+type} fill="currentColor"/>
          </marker>)}</defs>
          {lines.map(({path,link},i)=><path key={i} className={'pv-line pv-'+link.kind} d={path} markerEnd={'url(#pv-'+link.kind+')'}/>)}
        </svg>
        {lines.map(({link,mid},i)=>{
          const {kind,input,label,to}=link
          const Icon=types[kind]
          const name=input?'Input '+input+' · '+link.from+' '+label+' '+to.model+' · Rev '+to.revision+' · '+to.item:undefined
          return <span key={i} className={'pv-label pv-'+kind} style={{left:mid.x,top:mid.y}} title={name??kind+' · '+label}
            role={input?'group':undefined} aria-label={name}>
            <Icon/><span>{input&&<b>Input {input}</b>}{label}{input&&' · '+to.item}</span>
          </span>
        })}
        {graph.cards.map((card,i)=><Node key={key(card.target)} number={peers?i+1:undefined}
          card={card} point={points.get(key(card.target))!} w={w} h={h} s={s} send={send}/>)}
      </div>
    </section>
    <div className="pv-map-title">{peers?(graph.cards[0].item?'Model overview · '+graph.cards.length+' items':
      'Project overview · '+graph.cards.length+' models'):
      selection?'Connected items':active?'Model overview':'Project overview'}</div>
    <div className="pv-zoom">
      <button data-place="zoom-out" aria-label="Zoom out" disabled={zoom<=.5} onClick={()=>change(-.25)}><Minus/></button>
      <span>{Math.round(zoom*100)}%</span>
      <button data-place="zoom-in" aria-label="Zoom in" disabled={zoom>=2} onClick={()=>change(.25)}><Plus/></button>
      <button data-place="fit" aria-label="Reset map" title="Reset map" onClick={()=>adjust({zoom:1,x:0,y:0})}><Maximize/></button>
    </div>
    <span id="pv-instructions"><Hand/>Drag or use arrow keys to pan</span>
  </div>
  // Keep #project-map mounted so its ResizeObserver survives entry and Back.
  return <div className={peers?'pv-peer-view':'pv-single-view'}>
    {plot}
    {peers&&<ModelLinks cards={graph.cards} edges={graph.edges} tone={tone} send={send}/>}
  </div>
}
