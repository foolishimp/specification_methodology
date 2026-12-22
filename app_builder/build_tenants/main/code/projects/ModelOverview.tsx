import {ArrowRight,Link2} from 'lucide-react'
import {key,linkKey,ref,type Item,type Link,type Model,type Pin,type Ref} from './model.ts'
import type {Active,Dispatch} from './host.ts'

type Member={target:Pin|Ref,model?:Model,item?:Item,primary?:boolean}
type Overview={cards:Member[],edges:{from:string,to:string,link:Link}[]}

// Keep connected-item and simple model layouts. Long or branching groups, back
// edges and links that cross levels cannot share a clear label gutter.
export function needsGrid({cards,edges,groups}:Overview & {groups:string[][]}){
  if(cards.length<=2||cards.some(c=>c.primary))return false
  if(!('item' in cards[0].target)||cards.length>=5)return true
  const levels=new Map(groups.flatMap((group,i)=>group.map(id=>[id,i] as const)))
  const pairs=new Set<string>()
  for(const {from,to} of edges){
    const id=JSON.stringify([from,to])
    const next=levels.get(from)!+1
    if(levels.get(to)!==next||pairs.has(id))return true
    pairs.add(id)
  }
  return false
}

// T-008 · Place models in project order. Link multiplicity cannot affect the grid.
export function modelGrid(cards:Member[],size:Active['size']){
  const width=Math.max(280,size.width-(size.width<570?28:48))
  const gap=12
  const columns=Math.max(1,Math.min(cards.length,Math.floor((width+gap)/226)))
  const w=(width+gap)/columns-gap,h=columns===1?77:88
  const height=Math.ceil(cards.length/columns)*(h+gap)-gap
  const scale=Math.min(1,(size.height-108)/height)
  const points=new Map(cards.map(({target},i)=>[key(target),{
    x:w/2+(i%columns)*(w+gap),y:h/2+Math.floor(i/columns)*(h+gap)
  }]))
  return {points,width,height,scale,w,h,lines:[]}
}

// Each model here was checked against its member stamp by the map. Never
// substitute the title of a later or conflicting revision for an absent item.
export function ModelLinks({cards,edges,send,tone}:Overview & {send:Dispatch,tone:(target:Pin)=>string}){
  const positions=new Map(cards.map((card,i)=>[key(card.target),i]))
  const name=cards[0].item?'Connections within this model':'Connections between models'
  const rows=edges.map(({from,to,link})=>{
    const id=from+'-'+linkKey(link)
    function endpoint(index:number,item:string,side:string){
      const card=cards[index],{target}=card
      const title=card.item?.title??card.model?.items.find(entry=>entry.id===item)?.title
      const origin=side+'-'+id
      return <button className={tone(target)} disabled={!title} data-place={origin}
        onClick={()=>send({type:'navigate',origin,msg:{type:'select',ref:ref(target,item)}})}>
        <b>{index+1}</b>
        <span><strong>{title??'Unavailable'}</strong>
          <small>{target.model} · Rev {target.revision} · {item}</small>
        </span>
      </button>
    }
    return <li key={id}>
      {endpoint(positions.get(from)!,link.from,'source')}
      <span className={'pv-peer-link pv-'+link.kind}>
        <span><strong>{link.label}</strong>
          <small>{link.kind==='input'?'Input'+(link.input?' · '+link.input:''):link.kind==='evidence'?'Evidence':'Relationship'}</small>
        </span>
        <ArrowRight aria-hidden="true"/><span className="pv-sr">to</span>
      </span>
      {endpoint(positions.get(to)!,link.to.item,'destination')}
    </li>
  })
  return <section className="pv-peer-links" aria-label={name}>
    <h3><Link2 aria-hidden="true"/>{name}<span>{rows.length}</span></h3>
    {rows.length?<ol role="list">{rows}</ol>:<p>No connections between these revisions.</p>}
  </section>
}
