import {useLayoutEffect,useReducer,useRef} from 'react'
import {ArrowLeft,ArrowRight,Box,Clock3,Info,Network} from 'lucide-react'
import {itemId,roles} from './session.mjs'

const events={start:'Valuation begins',calculated:'Risk calculated',recorded:'Written to ledger',
  desk:'Visible to risk desk',seal:'Inbox sealed',close:'Close decision',consume:'Inputs used',packet:'Packet assembled'}
const systems={'R@3':'Risk result','valuation@3':'Valuation','calculation@1':'Calculation','desk@1':'Risk desk'}
const ny=new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit'})
const clock=t=>ny.format(Date.UTC(2026,2,6,0,t))
const eventName=f=>events[f.id]??(f.role==='P'?'P&L':'Risk')+(f.kind==='receipt'?' received':' admitted')
const times=[1320,1321,1328,1352,1360]

function Reading({pane,change,session}) {
  const {place,id}=pane
  const {role,position}=place.question
  return <div className="readers">
    <label>Read as<select value={role} disabled={!!place.path.length}
      onChange={e=>change(()=>session.reader(id,e.target.value))}>
      {Object.entries(roles).map(([key,name])=><option key={key} value={key}>{name}</option>)}
    </select></label>
    <label>New York time<select value={position} disabled={!!place.path.length}
      onChange={e=>change(()=>session.seek(id,+e.target.value))}>
      {times.map(t=><option key={t} value={t}>{clock(t)}</option>)}
    </select></label>
  </div>
}

function Timeline({pane,change,session}) {
  const {facts}=pane.answer
  const {id,place}=pane
  const selected=place.path[0]?.from??place.selection
  const supported=new Set(session.support(id))
  return <div className="rail">
    <h3><Clock3/>Trade journey</h3>
    {!facts.length&&<p>No events visible to this reader at this time.</p>}
    {facts.map(f=><button key={f.id} aria-label={eventName(f)} aria-pressed={selected===f.id}
      onClick={()=>change(()=>session.select(id,f.id))}>
      <time>{clock(f.at)}</time><span className="point"/><span>{eventName(f)}<small>{f.actor}
        {supported.has(f.id)&&<> · <span className="producer-hint">Producer link</span></>}
      </small></span>
    </button>)}
  </div>
}

function Evidence({item}) {
  return <>
    <p>{item.summary}</p>
    {item.evidence?.map((e,i)=><details key={i}>
      <summary>{e.title}</summary><p>{e.detail}</p><small>{e.source}</small>
    </details>)}
  </>
}

export function View({session,id}) {
  const [,repaint]=useReducer(i=>i+1,0)
  const pane=session.pane(id)
  const {place,answer,back}=pane
  const {selection,path,question}=place
  const heading=useRef(null), restore=useRef(null), buttons=useRef([])
  const positions=useRef(new Map())
  const menu=session.menu(id)
  const event=answer.facts?.find(f=>f.id===selection)
  const library=!!answer.publications
  const itemFor=key=>{
    for (const m of answer.publications??[]) {
      const item=m.items.find(i=>itemId(m,i)===key)
      if(item) return item
    }
  }
  const name=key=>itemFor(key)?.title??systems[key]??key
  const item=itemFor(selection)
  const entry=!library&&!path.length
  const title=entry?(event?eventName(event):'Select an event'):name(selection)
  const label=id==='a'?'View A':'View B'
  const noMatch=entry?'No producer is available for this event in the current record.':
    'No further links are available from this item.'
  const change=fn=>{if(fn()) repaint()}
  function follow(key,index) {
    if(session.follow(id,key)){
      positions.current.set(back.length,index)
      restore.current='heading'
      repaint()
    }
  }
  function goBack() {
    const depth=back.length-1
    if(session.back(id)){
      restore.current=positions.current.get(depth)??'heading'
      positions.current.delete(depth)
      repaint()
    }
  }
  useLayoutEffect(()=>{
    if (restore.current===null) return
    const target=restore.current==='heading'?heading.current:buttons.current[restore.current]
    ;(target??heading.current)?.focus()
    restore.current=null
  })
  return <section className="pane sheet" aria-label={label}>
    <div className="toolbar">
      <button className="control" disabled={!back.length} onClick={goBack}><ArrowLeft/>Back</button>
      <span>{label}</span>
      {!library?<Reading {...{pane,change,session}}/>:<span className="tag"><Box/>Published items</span>}
    </div>
    <div className={library?'content':'content journey'}>
      {!library&&<Timeline {...{pane,change,session}}/>}
      <div className="detail">
        {path.length>0&&<ol aria-label="Path">
          {path.map(e=><li key={e.id}>{entry?e.from:
            answer.facts?.some(f=>f.id===e.from)?eventName(answer.facts.find(f=>f.id===e.from)):name(e.from)}
            <ArrowRight/></li>)}
        </ol>}
        <div className="tag">{item?.kind??(entry?'Recorded event':'Systems')}</div>
        <h2 tabIndex="-1" ref={heading}>{title}</h2>
        {(item||event||path.length>0)&&<code>{selection}</code>}
        {item&&<Evidence item={item}/>}
        {event&&<dl className="facts">
          <div><dt>Visible event</dt><dd>{clock(event.at)} · {event.actor}</dd></div>
          {event.effective!==undefined&&<div><dt>Effective</dt><dd>{clock(event.effective)}</dd></div>}
          {event.source&&<div><dt>Source</dt><dd>{event.source}</dd></div>}
          {event.state&&<div><dt>Decision</dt><dd>{event.state}</dd></div>}
          {Object.entries(event.inputs??{}).map(([key,input])=>{
            const name=key==='P'?'P&L':key==='R'?'Risk':key
            return <div key={key}><dt>{name}</dt><dd>{input.admitted?'Admitted':
              input.available?'Received outside the rule':name+' missing at close'}</dd></div>
          })}
        </dl>}
        <div className="options">
          <h3><Network/>{entry?'Producer':'Related items'}</h3>
          {menu.kind==='none'&&<p className="gap" role="status"><Info/>{entry&&!event?
            'Select a visible event to inspect its producer.':noMatch}</p>}
          {menu.kind==='many'&&<p>Choose a link to follow.</p>}
          {menu.options.map(({key,link},i)=>{
            const text=entry&&menu.kind==='one'?link.label:link.label+' · '+name(link.to)
            return <button ref={node=>buttons.current[i]=node} key={key} className="target" aria-label={text}
              onClick={()=>follow(key,i)}>
              <span>{text}<small>{link.to}</small></span><ArrowRight/>
            </button>
          })}
        </div>
        <small className="origin">{question.subject} · {question.trial??'Pinned catalogue'}</small>
      </div>
    </div>
  </section>
}
