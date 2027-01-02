import {CornerUpLeft,List,Map as MapIcon,Search,TriangleAlert} from 'lucide-react'
import type {Panel} from '../host.ts'
import {findModel,key} from '../model.ts'

// T-003 · Positions distinguish repeated visits to the same item.
export function Trail({s,send}:Panel){
  const {members,view,trail}=s.project
  // Verify each exact member once. A replacement must never supply a visit title.
  const sources=new Map(members.map(member=>{
    const model=findModel(s.shelf.catalog,member)
    return [key(member),model&&{title:model.title,items:new Map(model.items.map(i=>[i.id,i.title]))}]
  }))
  function retrace(steps:number){
    send({type:'close'})
    send({type:'navigate',msg:{type:'retrace',steps}})
  }
  return <>
    <p className="pv-visits-help">{trail.length
      ?'Choose a visit to return to it. Later visits will leave your trail.'
      :'Open a model or follow a connection to start your trail.'}</p>
    <ol className="pv-visits" role="list" aria-label="Project visits">
      {[...trail,view].reverse().map(({active,selection,layer,zoom,query},steps)=>{
        const source=active&&sources.get(key(active))
        const title=!active?'Project overview':selection?source?.items.get(selection.item):source?.title
        const Icon=!title?TriangleAlert:layer==='map'?MapIcon:List
        const content=<>
          <span className="pv-visit-icon"><Icon aria-hidden="true"/></span>
          <span className="pv-visit-card">
            <span className="pv-visit-detail">
              <b>{title??(source?'Item unavailable':'Revision unavailable')}</b>
              <small>{layer==='map'?'Map'+(zoom===1?'':' · '+Math.round(100*zoom)+'%'):'List'}
                {active&&' · '+active.model+' · Rev '+active.revision}{selection&&' · '+selection.item}</small>
              {query&&<span className="pv-visit-query"><Search aria-hidden="true"/>Search “{query}”</span>}
            </span>
            <span className="pv-visit-step">{steps
              ?<>{steps} {steps===1?'step':'steps'} back<CornerUpLeft aria-hidden="true"/></>
              :'Here now'}</span>
          </span>
        </>
        return <li key={trail.length-steps} aria-current={steps?undefined:'location'} data-blocked={!title}>
          {steps?<button type="button" className="pv-visit" onClick={()=>retrace(steps)}>{content}</button>
            :<div className="pv-visit">{content}</div>}
        </li>
      })}
    </ol>
  </>
}
