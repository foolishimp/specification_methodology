// Independent predictions from saved project bytes and the probe's serialization.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {sha,hash,json,study} from '../04s-assembly/files.mjs'

const eq=assert.deepEqual
const digest=x=>sha(JSON.stringify(x)??'undefined')
const at=name=>json(join(study,name))
const stops=['Projects','Feedback','Files','Save','Dark mode','Back']
const guards=[
  'outside Projects','shelf','simulated composition at capture','simulated stale focus at capture',
  ...['input','textarea','contenteditable','select','textbox','link','widget'].map(k=>'simulated placed '+k),
  'placed Keep','placed jump','placed connection 0','extra Control','extra Meta','only Alt','only Shift',
  'auto-repeat','composition','already consumed','selected text','stale target','focus lost during keydown',
  'stale place after blur','search','textarea','contenteditable','select','other action Save','other action Back',
  'other action Keep','Files dialog','Feedback dialog','Play dialog'
]
const focus=v=>({kind:'focus',place:v.focus,scrollY:v.scrollY})
const camera=v=>[v.x,v.y,v.zoom,v.scrollY]
const pan={type:'navigate',msg:{type:'view',patch:{x:-48,y:0}}}

function keys(c,prevented=false) {
  const n=c.name, stale=n==='stale target', synthetic=stale||n==='composition'
  const extra=n.startsWith('extra ')?[n.slice(6)]:[]
  const chord=n.startsWith('only ')?[n.slice(5)]:['Alt','Shift']
  const prefix=synthetic||n==='auto-repeat'?[]:[...extra,...chord]
  eq(c.keys.map(k=>k.key),n==='button'?['Enter']:[...prefix,'ArrowLeft'])
  for (const k of c.keys.slice(0,-1)) assert(k.trusted && !k.prevented && !k.repeat && !k.composing)
  const key=n==='button'?'Enter':'ArrowLeft'
  eq(c.keys.at(-1),{key,code:key,active:!stale,target:!stale,selected:n==='selected text',
    dialog:n.endsWith(' dialog'),trusted:!synthetic,repeat:n==='auto-repeat',
    composing:n==='composition'||n==='simulated composition at capture',
    modifiers:key==='Enter'?[]:[...chord,...extra],prevented:prevented||n==='already consumed'})
}

// Recreate the whole log hash as well as inspecting the report's short labels.
function effects(c,message,commands=[],calls=[],clicks=0,sameFocus=true) {
  const transitions=message?[{message,commands}]:[]
  eq(c.messages,message?[message.type==='navigate'?'navigate/'+message.msg.type:'other']:[])
  eq(c.commands,commands.map(x=>({...x,place:digest(x.place)})))
  eq([c.focusCalls,c.clicks],[calls.length,clicks])
  eq(c.trace,digest({transitions,calls,clicks,sameFocus,keys:c.keys}),c.name+' probe trace')
}

function view(s,p,dirty) {
  eq([s.project,s.trail,s.selection,s.camera,s.dirty],
    [digest(p),p.trail.length,digest(p.view.selection),camera(p.view),dirty])
}
function focused(s,place,tag) {
  eq([s.focus,s.tag,s.visible,s.ring],[digest(place),tag,true,true])
  const center=(s.screen.top+s.screen.bottom)/2
  assert(center>=0 && center<826)
}

function rejection(c,p) {
  const {name:n,before,after}=c
  keys(c)
  if (p) for (const s of [before,after]) view(s,p,false)
  const stale=n==='simulated stale focus at capture', blur=n==='focus lost during keydown'
  if (stale || n==='simulated composition at capture') {
    eq(c.capture,[true,true,stale,!stale])
    eq(before.focus,digest('evidence'))
  }
  if (n.startsWith('placed ')) eq(before.tag,'BUTTON')
  if (stale) {
    effects(c,{type:'focused',place:'location'},[],[{place:'location',commands:[focus(p.view)]}],0,false)
    eq([after.tag,after.focus],['H2',digest('location')])
    assert.notEqual(after.state,before.state)
  } else {
    effects(c,null,[],[],0,!blur)
    eq(after.state,before.state)
    if (blur) eq(after.tag,'BODY')
    else eq([after.tag,after.focus],[before.tag,before.focus])
  }
}

function native(origin,raw) {
  const models=at('02-model/models.json'), original=at('02-model/project.json')
  const to={model:'apps',revision:'study-1',item:'return'}
  const target=JSON.stringify([to.model,to.revision,to.item])
  const edge='edge-'+target+'-out-'+JSON.stringify(['back','relation',null,'trace the button',target])
  const prior={...original.view,x:-48,y:-48,zoom:1.25,focus:edge}
  const saved={...original,view:{...original.view,x:48,y:48,zoom:0.75,focus:'evidence',
    active:{model:to.model,revision:to.revision},selection:to},trail:[...original.trail,prior]}
  const {host,names}=raw
  eq(host.size,{width:967.6875,height:654})
  eq([host.project,host.confirmed,host.place,host.shelf.issues],[saved,saved,'evidence',[]])
  for (const m of models) eq(host.shelf.catalog.filter(x=>x.id===m.id && x.revision===m.revision),[m])
  const ids=models.map(m=>'multiverse.v1.model.'+JSON.stringify([m.id,m.revision]))
  ids.push('multiverse.v1.project.'+original.id)
  eq(names.toSorted(),ids.toSorted())
  const localStorage=ids.map((name,i)=>({name,value:JSON.stringify(models[i]??saved)}))
    .sort((a,b)=>a.name.localeCompare(b.name))
  const writes=[...ids,ids.at(-1)].map(k=>['local','setItem',k])
  const storage=digest({cookies:[],origins:[{origin,localStorage,indexedDB:[]}]})
  return {original,saved,host,writes,storage}
}

function activated(c,p,rule,isButton) {
  const wanted={...p,view:p.trail.at(-1),trail:p.trail.slice(0,-1)}
  const command=focus(wanted.view)
  keys(c,!isButton)
  effects(c,rule.message,[command],[{place:command.place,commands:[command]}],Number(isButton),false)
  eq(c.expected,{project:digest(wanted),message:'navigate/back',focus:digest(wanted.view.focus)})
  eq(c.keydown,isButton?undefined:{counts:[1,1,0],state:c.after.state})
  view(c.after,wanted,true)
  focused(c.after,wanted.view.focus,'BUTTON')
  return wanted
}

export function browser(b,pair,raw,rule) {
  eq([b.mode,b.result,b.failures],['comparison','satisfied',[]])
  eq([b.node,b.arch,b.platform],[pair.versions.node,pair.versions.arch,pair.versions.platform])
  eq(b.url,'http://127.0.0.1:4184/')
  eq(b.playwright,at('../../node_modules/playwright/package.json').version)
  for (const [name,pin] of Object.entries(b.inputs)) eq(hash(join(study,'04r-browser',name)),pin,name)
  eq(rule,{key:'ArrowLeft',alt:true,shift:true,ctrl:false,meta:false,message:{type:'navigate',msg:{type:'back'}}})
  const origin=new URL(b.url).origin, data=native(origin,raw)
  let i=0, last=Date.parse(b.started), cases=0
  const ids=['A','B']
  assert(last>=Date.parse(pair.end))
  for (const [index,id] of ids.entries()) {
    const {page,build}=pair.runs[index].output
    eq(b.builds[id],{sha256:page,tag:build})
  }
  function session(id,width,phase,storage,names) {
    const s=b.sessions[i++]
    eq([s.id,s.width,s.phase,s.initialStorage],[id,width,phase,storage])
    eq([s.failed,s.requests,s.faults,s.htmlSHA256,s.chromium],
      [undefined,1,[],b.builds[id].sha256,b.sessions[0].chromium])
    assert(last<=Date.parse(s.started) && Date.parse(s.started)<Date.parse(s.finished))
    last=Date.parse(s.finished)
    eq(s.cases.map(c=>c.name),names)
    cases+=names.length
    const setup=phase==='import'
    const writes=setup?data.writes:[]
    eq([s.choosers,s.writes,s.writeTrace,s.mutations,s.finalStorage],
      [setup?2:0,writes.length,digest(writes),setup?[...Array(writes.length-1).fill('ItemAdded'),'ItemUpdated']:[],
        setup?data.storage:storage])
    return s
  }
  for (const id of ids) {
    const [c]=session(id,1344,'import',digest({cookies:[],origins:[]}),['map pan']).cases
    keys(c,true)
    effects(c,pan)
    view(c.before,data.original,false)
    view(c.after,{...data.original,view:{...data.original.view,...pan.msg.patch}},true)
    eq(c.before.focus,c.after.focus)
  }
  const visits=[]
  function compare(width,phase,storage,p) {
    let initial,final
    const windows=[]
    for (const id of ids) for (const route of ['button','key']) {
      const button=route==='button', inert=!button && id==='A'
      const s=session(id,width,phase+'-'+route,storage,[inert?'seed shortcut':route])
      const [c]=s.cases
      eq(s.stops,button && phase!=='native'?stops:undefined)
      initial??=s.reopened
      eq(s.reopened,initial)
      view(initial,p,false)
      focused(initial,p.view.focus,'H3')
      view(c.before,p,false)
      eq(c.before.state,initial.state)
      if (button) focused(c.before,undefined,'BUTTON')
      else eq(c.before,initial)
      if (inert) {
        rejection(c,p)
        continue
      }
      const wanted=activated(c,p,rule,button)
      const {screen,...after}=c.after
      final??=after
      eq(after,final)
      windows.push(screen.window)
      if (phase==='native') {
        eq(initial.state,digest(data.host))
        eq(after.state,digest({...data.host,project:wanted,place:wanted.view.focus,
          commands:[focus(wanted.view)],notice:null}))
      }
    }
    visits.push({width,phase,trail:[initial.trail,final.trail],camera:final.camera,windows})
  }
  for (const width of [1344,390]) {
    const fixture=at('01-observation/results/'+width+'-storage.json')
    const [o]=fixture.origins
    eq(o.origin,origin)
    o.indexedDB??=[]
    const project=JSON.parse(o.localStorage[0].value)
    eq([project.trail.length,project.view.selection.item,project.trail.at(-1).selection.item],[9,'probe','take-up'])
    const stored=p=>{
      const clone=structuredClone(fixture)
      clone.origins[0].localStorage[0].value=JSON.stringify(p)
      return digest(clone)
    }
    const empty={...project,trail:[]}
    for (const id of ids) {
      const g=session(id,width,'guards',digest(fixture),guards)
      g.cases.forEach((c,i)=>rejection(c,i<2?null:project))
      const e=session(id,width,'empty',stored(empty),['no prior visit'])
      rejection(e.cases[0],empty)
    }
    compare(width,'exact',digest(fixture),project)
    const variant=structuredClone(project)
    Object.assign(variant.trail.at(-1),{x:41,y:-7,zoom:1.25})
    compare(width,'camera',stored(variant),variant)
  }
  compare(1344,'native',data.storage,data.saved)
  eq(i,b.sessions.length)
  assert(last<=Date.parse(b.finished))
  return {sessions:i,cases,visits}
}
