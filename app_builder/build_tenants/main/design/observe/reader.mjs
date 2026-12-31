// A reader is a server-side capability, not a name supplied by a view.
// Grants in this executable example are hypothetical, owner-local and volatile.
import {inputs,resolve,openProject,roles,sha} from './project.mjs'

export function makeOwner(files,local=inputs()){
  // An unavailable serving revision cannot erase the pinned local visit.
  // Private addresses are recovered only from the retained Projects record.
  const project=openProject(local)
  const grants=new Map()
  const key=sha(local.visits)
  function grant(reader,enabled){
    if(!roles.includes(reader))throw Error('Unknown reader')
    // A replacement, including regrant, invalidates every outstanding read.
    grants.set(reader,{enabled:enabled===true})
  }
  function connect(reader){
    if(!roles.includes(reader))throw Error('Unknown reader')
    const initial=project.start(reader)
    const identity=sha(JSON.stringify([key,reader,initial]))
    function place(step){
      const p=step==='origin'?project.back(initial):initial
      const v=p.view
      return {selection:v.selection,focus:v.focus,layer:v.layer,zoom:v.zoom,x:v.x,y:v.y,
        incoming:p.trail.at(-1)?.focus??null,depth:p.trail.length,source:project.status(p)}
    }
    // Store only the address of this already retained visit. A bookmark carries
    // neither an answer nor a right. No cross-observer fallback on a bad address.
    const bookmark=step=>({identity,step})
    const acceptable=b=>b&&b.identity===identity&&['finding','evidence','origin'].includes(b.step)
    let active
    return {
      initial:bookmark('finding'),
      share:()=>project.named(initial),
      cancel(){active=undefined},
      async read(address,delay=()=>Promise.resolve()){
        const token=active={}
        if(!acceptable(address))return {status:'invalid'}
        const step=address.step
        const local={step,place:place(step)}
        if(step==='origin'&&local.place.source)return {status:'unresolved-origin',...local}
        if(step!=='evidence')return {status:'local',...local}
        const prior=grants.get(reader)
        if(prior?.enabled!==true)return {status:'withheld',...local}
        await delay()
        if(token!==active||grants.get(reader)!==prior)return {status:'obsolete'}
        return {...resolve(files,initial.view.selection),...local}
      },
      move(address,action){
        active=undefined
        if(!acceptable(address))return null
        const step=address.step
        if(action==='back'&&step!=='origin')return bookmark(step==='evidence'?'finding':'origin')
        if(action==='inspect'&&step==='finding')return bookmark('evidence')
        if(action==='revisit'&&step==='origin')return bookmark('finding')
        return null
      }
    }
  }
  return {connect,grant}
}

// This projection is shared by the keyboard and terminal views.
export function lines(record){
  switch(record.status){
    case 'supported':{
      const v=record.value
      return [v.subject+' · '+v.trial, v.branch+' · '+v.role+' · position '+v.position,
        'Effective '+v.effective+' · known '+v.known,
        v.event+' · '+v.kind+' · '+v.clock+' at '+v.eventTime+' · effective '+v.eventEffective,
        v.producers.length?'Producer · '+v.producers.join(', '):'No producer disclosed for this receipt.',
        (v.reading==='simulation'?'Simulation':'Unclassified')+' · '+v.owner+' · '+v.record,
        'Witness · '+v.relation, v.witness]
    }
    case 'withheld':return ['Access withheld. Return to the finding or ask the evidence owner for access.']
    case 'conflict':return ['Evidence changed. Return to the finding and check its revision.']
    case 'unresolved':return ['Evidence unavailable. Return to the original finding.']
    case 'unresolved-origin':{
      const {model,revision,item}=record.place.selection
      return ['Previous visit unavailable · '+item,
        model+' · '+revision+' · '+record.place.source,
        'History depth · '+record.place.depth+' · Revisit the finding to continue.']
    }
    case 'local':return record.step==='origin'?
      ['Returned to '+(record.place.selection?.item??'overview'), 'History depth · '+record.place.depth]:
      ['The receipt stays selected','Open the cited observation to check this finding.']
    default:return ['This address cannot be restored.']
  }
}
