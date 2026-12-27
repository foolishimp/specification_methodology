import {offer,resolve} from './candidate/selection.ts'
import {read} from '../../code/simulation/continuous/platform/index.ts'
import {inspectSystems} from '../../code/simulation/continuous/visualisation/index.ts'
import {createLayout,createPlace,updateVisits,beginRead,acceptReply,revokeReads} from '../../code/simulation/continuous/interaction/index.ts'

// Only this binding knows how the graph represents a result and its producer.
export function linksAt({answer,place}) {
  if (!answer) return []
  const {selection,path}=place
  const anchor=path[0]?.from??selection
  const catalogue=!!answer.publications
  const route=path.map(step=>step.to)
  if (catalogue) route.unshift(anchor)
  const view=inspectSystems(answer,anchor,route)
  if (!catalogue && !path.length) {
    return view.edges.filter(e=>e.type==='producer' && e.event===selection)
      .map(e=>({from:selection,to:e.from,type:'inspection',label:'Follow producer'}))
  }
  if (view.current!==selection || view.path.length!==route.length) return []
  const targets=new Set(view.nodes.map(n=>n.id))
  const seen=new Set(route)
  return view.edges.filter(e=>e.from===selection && targets.has(e.to) && !seen.has(e.to))
}

export function session(history,project,role,position,selection,{format,roles,validTime}) {
  const id=crypto.randomUUID()
  const {subject,trial,branch}=history
  const question={subject,trial,branch,role,position,effective:position,known:position}
  const place=createPlace({question,selection,focus:'source',perspective:trial?'timeline':'systems',
    camera:'top-down',viewport:{x:0,y:0,zoom:1},path:[],panels:[],scroll:0,kept:[],layer:'business'})
  let state=createLayout({session:id,origin:{project,revision:trial??subject,visit:id},pane:'a',place})
  let open=true, sequence=0
  const commands=[]
  const pane=key=>state.panes.find(p=>p.id===key)

  function refresh(key) {
    const q=pane(key).place.question
    const request={caller:key,id:String(++sequence),grant:id+'/'+key}
    const grant={caller:key,id:request.grant,active:open,subject,trial,branch,role:q.role}
    const pending=beginRead(state,key,request,grant)
    const token=pending.panes.find(p=>p.id===key).pending
    const {reply}=read({format,history,question:q,request,grant})
    const accepted=acceptReply(pending,key,token,reply,grant)
    if (!accepted.accepted) throw Error('Unconfirmed answer')
    state=accepted.state
  }
  function move(action) {
    if (!open) return false
    const result=updateVisits(state,action)
    state=result.state
    commands.push(...result.commands)
    for (const p of state.panes) if (!p.answer) refresh(p.id)
    return true
  }
  function menu(key) {
    const p=pane(key)
    if (!open || !p?.answer || p.pending || p.freshness!=='confirmed') return offer(null,'',[])
    return offer(JSON.stringify([id,key,p.generation]),p.place.selection,linksAt(p))
  }
  function follow(key,choice) {
    const link=resolve(menu(key),choice)
    if (!link) return false
    const {from,to,type,label}=link
    return move({type:'follow',pane:key,edge:{from,to,type,id:JSON.stringify([from,to,type,label])},
      perspective:'systems',focus:'source'})
  }
  function split() {
    if (!open || state.panes.length>1) return false
    const peer=state.usedPanes.length===1?'b':'b'+state.usedPanes.length
    move({type:'split',pane:'a',id:peer})
    for (const coordinate of ['time','subject']) move({type:'mode',pane:peer,coordinate,mode:'local'})
    return peer
  }
  refresh('a')
  return {
    pane:key=>structuredClone(pane(key)), menu, follow, split,
    unsplit:key=>key!=='a' && !!pane(key) && move({type:'close',pane:key}),
    support(key) {
      const p=pane(key)
      if (!open || !p?.answer?.facts || p.pending || p.freshness!=='confirmed') return []
      return p.answer.facts.filter(f=>linksAt({answer:p.answer,place:{selection:f.id,path:[]}}).length)
        .map(f=>f.id)
    },
    get commands(){return [...commands]},
    back:key=>move({type:'back',pane:key}),
    select(key,selection) {
      if (!pane(key)?.answer?.facts?.some(f=>f.id===selection)) return false
      return move({type:'select',pane:key,selection,focus:'source'})
    },
    seek(key,t) {
      if (!trial || !validTime(t) || pane(key).place.path.length) return false
      return move({type:'seek',pane:key,time:{position:t,effective:t,known:t}})
    },
    reader(key,role) {
      if (!trial || !Object.hasOwn(roles,role) || pane(key).place.path.length) return false
      return move({type:'subject',pane:key,subject:{subject,trial,branch,role}})
    },
    close() {open=false; state=revokeReads(state)}
  }
}
