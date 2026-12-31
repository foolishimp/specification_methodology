import {transition} from '../../../code/projects/host.ts'

const button = (p,name) => p.getByRole('button',{name,exact:true})
const back = p => button(p.locator('.pv-route'),'Back')
const settle = p => p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
const inspect = async p => { await settle(p); return p.evaluate(()=>window.probe.snapshot()) }
const command = v => ({kind:'focus',place:v.focus,scrollY:v.scrollY})
const message = {type:'navigate',msg:{type:'back'}}
const chord = 'Alt+Shift+ArrowLeft'
const stops = ['Projects','Feedback','Files','Save','Dark mode','Back']
const projectKey = project => 'multiverse.v1.project.'+project.id
const key = ref => JSON.stringify([ref.model,ref.revision,ref.item])
const projectOf = state => JSON.parse(state.origins[0].localStorage[0].value)

// This expectation uses saved bytes only. Neither the host nor either page chooses the visit.
function pop(project) {
  return {...project,view:project.trail.at(-1),trail:project.trail.slice(0,-1)}
}
function verifyView(t,s,expected,dirty) {
  const {check} = t, v = expected.view
  check(s.state.project,expected,'whole project')
  check(s.state.place,v.focus,'host place')
  check(s.focus,v.focus,'active element')
  check(s.visible,true,'focus centre visible')
  check(s.ring,true,'keyboard focus indicator')
  check(s.dirty,dirty,'dirty identity')
  check(s.status,dirty?'Unsaved changes':'Saved','announced status')
  check(s.trail,'Trail · '+expected.trail.length,'trail text')
  check(s.disabled,!expected.trail.length,'Back availability')
  check(s.query,v.query,'query')
  check(s.layer,v.layer,'pressed layer')
  if (v.layer==='list') {
    check(s.current,'row-'+key(v.selection),'current list item')
    check(s.listOffset,v.scrollY,'list offset')
  } else {
    check(s.zoom,Math.round(v.zoom*100)+'%','visible zoom')
    check(s.map,v.x+'px '+v.y+'px','map position')
  }
  const ref = v.selection
  const model = s.state.shelf.catalog.find(m=>m.id===ref.model && m.revision===ref.revision)
  check(s.heading,model.items.find(i=>i.id===ref.item).title,'inspector heading')
}
async function open(t,project) {
  const {p,mark,check} = t
  mark('open')
  await button(p,'Open '+project.name+' · '+project.id).press('Enter')
  const s = await inspect(p)
  verifyView(t,s,project,false)
  check(s.state.confirmed,project,'confirmed checkpoint')
  check(s.state.shelf.issues,[],'no missing records')
  check(s.state.notice,null,'no recovery warning')
  check(await back(p).count(),1,'named Back')
  check(await p.getByRole('region',{name:'Inspector'}).getByRole('heading',{name:s.heading,exact:true}).count(),1,'named inspector heading')
  return s
}
function summary(t,s) {
  const v = s.state?.project?.view
  return {state:t.digest(s.state),project:t.digest(s.state?.project),trail:s.state?.project?.trail.length,
    selection:t.digest(v?.selection),camera:v && [v.x,v.y,v.zoom,v.scrollY],dirty:s.dirty,
    focus:t.digest(s.focus),tag:s.tag,visible:s.visible,ring:s.ring,screen:s.screen}
}
// Keep only known vocabulary, hashes and measurements in the report.
async function trace(t,name,action) {
  const {p,mark,sample,digest} = t
  mark(name)
  const before = await inspect(p)
  const row = {name,before:summary(t,before)}
  sample.cases.push(row)
  await p.evaluate(()=>window.probe.start())
  await action()
  const after = await inspect(p)
  const log = await p.evaluate(()=>window.probe.stop())
  const label = m => m.type==='navigate' && m.msg?.type==='back'?'navigate/back':
    m.type==='navigate' && m.msg?.type==='view'?'navigate/view':'other'
  const keys = log.keys.map(e=>/^(Alt|Control|Shift|Meta|Enter|ArrowLeft)$/.test(e.key) &&
    /^(AltLeft|ControlLeft|ShiftLeft|MetaLeft|Enter|ArrowLeft)$/.test(e.code)?e:{unexpected:true})
  Object.assign(row,{after:summary(t,after),keys,clicks:log.clicks,
    messages:log.transitions.map(r=>label(r.message)),
    commands:log.transitions.flatMap(r=>r.commands.map(c=>c.kind==='focus'?{kind:'focus',place:digest(c.place),scrollY:c.scrollY}:'other')),
    focusCalls:log.calls.length,trace:digest(log)})
  return {before,after,log,row}
}
function checkKey(t,log,{trusted=true,repeat=false,composing=false,prevented=false,
  modifiers=['Alt','Shift'],stale=false,selected=false,dialog=false}={}) {
  const arrows = log.keys.filter(e=>e.key==='ArrowLeft')
  t.check(arrows,[{key:'ArrowLeft',code:'ArrowLeft',trusted,repeat,composing,prevented,
    modifiers,active:!stale,target:!stale,selected,dialog}],'ArrowLeft delivery and default')
}
// Read before keyup as well as after release. A keyup-only handler cannot pass.
async function hold(p) {
  await p.keyboard.down('Alt')
  await p.keyboard.down('Shift')
  await p.keyboard.down('ArrowLeft')
  const down = await inspect(p)
  const counts = await p.evaluate(()=>window.probe.counts())
  await p.keyboard.up('ArrowLeft')
  await p.keyboard.up('Shift')
  await p.keyboard.up('Alt')
  return {down,counts}
}
async function perform(t,project,route,six=false) {
  const {p,check,mark} = t
  const shortcut = route==='key'
  mark(route+' start')
  const start = await inspect(p)
  check(start.state.project,project,'known starting point')
  if (six) {
    await p.evaluate(()=>window.probe.start())
    for (const stop of stops) {
      await p.keyboard.press('Tab')
      check(await button(p,stop).evaluate(el=>el===document.activeElement),true,'Tab to '+stop)
    }
    const reached = await inspect(p)
    const tabs = await p.evaluate(()=>window.probe.stop())
    check(tabs.keys.map(e=>[e.key,e.trusted,e.prevented]),stops.map(()=>['Tab',true,false]),'six real Tabs')
    check([tabs.transitions,tabs.clicks,tabs.calls],[[],0,[]],'no work en route')
    check(reached.state,start.state,'six Tabs preserve host')
    check(reached.visible && reached.ring,true,'Back visible focused')
    t.sample.stops = stops
  } else if (!shortcut) await back(p).focus()
  let held
  const {before,after,log,row} = await trace(t,route,async()=>{
    if (shortcut) held = await hold(p)
    else await p.keyboard.press('Enter')
  })
  if (held) row.keydown = {counts:held.counts,state:t.digest(held.down.state)}
  check(before.state.project,project,'button focus preserves project')
  const wanted = pop(project), effect = command(wanted.view)
  const host = transition(before.state,message)
  check(host.project,wanted,'source host vs saved prior visit')
  check(host.commands,[effect],'source host ordered commands')
  row.expected = {project:t.digest(wanted),message:'navigate/back',focus:t.digest(wanted.view.focus)}
  check(log.transitions,[{message,commands:[effect]}],'one navigate/back and one focus command')
  check(log.calls,[{place:wanted.view.focus,commands:[effect]}],'one interpreted focus')
  check(log.clicks,shortcut?0:1,'activation count')
  if (shortcut) {
    checkKey(t,log,{prevented:true})
    check(held.counts,[1,1,0],'Back and focus during keydown')
    check(held.down.state,after.state,'no further change on release')
    verifyView(t,held.down,wanted,true)
    check(log.keys.map(e=>[e.key,e.trusted]),[['Alt',true],['Shift',true],['ArrowLeft',true]],'one trusted chord')
  } else check(log.keys.map(e=>[e.key,e.trusted]),[['Enter',true]],'real Enter')
  check(after.state,host,'complete committed host')
  check(after.state,{...before.state,project:wanted,place:wanted.view.focus,notice:null,
    commands:[effect]},'only allowed host changes')
  verifyView(t,after,wanted,true)
  const {screen,...semantic} = after
  return semantic
}
async function inert(t,name,options={},action=()=>t.p.keyboard.press(chord)) {
  const {before,after,log} = await trace(t,name,action)
  checkKey(t,log,options)
  t.check(log.transitions,[],'no Projects evaluation')
  t.check(log.calls,[],'no focus call')
  t.check(log.clicks,0,'no control activation')
  t.check(log.sameFocus,true,'same focused element')
  const stable = ({screen,visible,ring,...s})=>s
  t.check(stable(after),stable(before),'unchanged host and controls')
}
async function projects(t) {
  await t.p.getByRole('link',{name:'Projects',exact:true}).press('Enter')
  await button(t.p,'Import JSON').waitFor()
}

// Build the second checkpoint through native file selection and controls.
// The map owns Left. On both builds it must consume the chord as a pan.
async function prepare(t,files,origin) {
  const {p,check,mark,sample} = t
  const project = JSON.parse(files.project), models = JSON.parse(files.models)
  await projects(t)
  for (const [name,buffer] of Object.entries(files)) {
    mark('import '+name)
    const pending = p.waitForEvent('filechooser')
    await button(p,'Import JSON').press('Enter')
    await (await pending).setFiles({name:name+'.json',mimeType:'application/json',buffer})
    if (name==='models') await p.getByText('Multiverse study · multiverse',{exact:true}).waitFor()
  }
  const opened = await open(t,project)
  for (const m of models)
    check(opened.state.shelf.catalog.find(x=>x.id===m.id && x.revision===m.revision),m,'catalogue member')
  await p.getByRole('region',{name:'Project map'}).focus()
  const {before,after,log} = await trace(t,'map pan',()=>p.keyboard.press(chord))
  checkKey(t,log,{prevented:true})
  const pan = {type:'navigate',msg:{type:'view',patch:{x:-48,y:0}}}
  check(log.transitions,[{message:pan,commands:[]}],'pan only')
  check(log.calls,[],'pan has no focus effect')
  check(log.sameFocus,true,'map keeps focus')
  check(after.state,transition(before.state,pan),'map host')
  await p.keyboard.press('ArrowUp')
  await button(p,'Zoom in').press('Enter')
  const to = {model:'apps',revision:'study-1',item:'return'}
  const focus = 'edge-'+key(to)+'-out-'+JSON.stringify(['back','relation',null,'trace the button',key(to)])
  const prior = {...project.view,x:-48,y:-48,zoom:1.25,focus}
  const edge = p.getByRole('region',{name:'Inspector'}).getByRole('button',{name:/trace the button/})
  check(await edge.getAttribute('data-place'),focus,'known edge')
  await edge.press('Enter')
  await p.getByRole('region',{name:'Project map'}).focus()
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('ArrowDown')
  await button(p,'Zoom out').press('Enter')
  await p.locator('[data-place="jump-evidence"]').press('Enter')
  await p.keyboard.press('Control+s')
  await p.getByText('Saved',{exact:true}).waitFor()
  const saved = {...project,trail:[...project.trail,prior],
    view:{...project.view,x:48,y:48,zoom:0.75,active:{model:to.model,revision:to.revision},selection:to,focus:'evidence'}}
  const s = await inspect(p)
  mark('verify imported checkpoint')
  verifyView(t,s,saved,false)
  const names = models.map(m=>'multiverse.v1.model.'+JSON.stringify([m.id,m.revision]))
  const storage = await p.context().storageState()
  const local = storage.origins[0].localStorage
  const records = Object.fromEntries(local.map(({name,value})=>[name,JSON.parse(value)]))
  const expected = Object.fromEntries(names.map((n,i)=>[n,models[i]]))
  check(storage.cookies,[],'no cookies')
  check(storage.origins.map(o=>o.origin),[origin],'only fixture origin')
  check(records,{...expected,[projectKey(project)]:saved},'all saved records')
  check(await p.evaluate(()=>window.probe.writes),
    [...names,projectKey(project),projectKey(project)].map(n=>['local','setItem',n]),'only attributed setup writes')
  check(sample.mutations,[...Array(names.length+1).fill('ItemAdded'),'ItemUpdated'],'setup mutations')
  local.sort((a,b)=>a.name.localeCompare(b.name))
  return {project:saved,storage}
}

async function compareVisits(builds,session,check,width,phase,storage,project,six=false) {
  let baseline,initial
  for (const build of builds) {
    for (const route of ['button','key']) {
      await session(build,width,phase+'-'+route,storage,async t=>{
        await projects(t)
        const start = await open(t,project)
        t.sample.reopened = summary(t,start)
        initial ??= start.state
        check(start.state,initial,'same reopened host')
        if (route==='key' && build.id==='A') return inert(t,'seed shortcut',{},async()=>{
          const held = await hold(t.p)
          check(held.down.state,start.state,'seed unchanged during keydown')
          check(held.counts,[0,0,0],'seed keydown inert')
        })
        const result = await perform(t,project,route,six && route==='button')
        baseline ??= result
        check(result,baseline,'same return as A button')
      })
    }
  }
}

export async function exercise({builds,states,session,origin,check,files}) {
  let saved
  for (const build of builds) {
    await session(build,1344,'import',{cookies:[],origins:[]},async t=>{
      const actual = await prepare(t,files,origin)
      saved ??= actual
      check(actual,saved,'identical imported bytes')
    })
  }
  for (const [width,state] of states) {
    const project = projectOf(state)
    check(state.origins[0].origin,origin,'fixture origin')
    check([project.trail.length,project.view.focus,project.view.selection.item,pop(project).view.selection.item],
      [9,'evidence','probe','take-up'],'joined case')
    const variant = edit => {
      const storage = structuredClone(state)
      const copy = projectOf(storage)
      edit(copy)
      storage.origins[0].localStorage[0].value = JSON.stringify(copy)
      return {storage,copy}
    }
    const empty = variant(p=>{p.trail=[]})
    for (const build of builds) {
      await session(build,width,'guards',state,t=>guards(t,project))
      await session(build,width,'empty',empty.storage,t=>emptyTrail(t,empty.copy))
    }
    await compareVisits(builds,session,check,width,'exact',state,project,true)
    const camera = variant(p=>Object.assign(p.trail[8],{x:41,y:-7,zoom:1.25}))
    await compareVisits(builds,session,check,width,'camera',camera.storage,camera.copy,true)
  }
  await compareVisits(builds,session,check,1344,'native',saved.storage,saved.project)
}

async function guards(t,project) {
  const {p,check,cdp} = t
  const evidence = p.locator('[data-place="evidence"]')
  await p.getByRole('link',{name:'Projects',exact:true}).focus()
  await inert(t,'outside Projects')
  await projects(t)
  await inert(t,'shelf')
  await open(t,project)
  for (const modifier of ['Control','Meta'])
    await inert(t,'extra '+modifier,{modifiers:['Alt','Shift',modifier]},()=>p.keyboard.press(modifier+'+'+chord))
  for (const mod of ['Alt','Shift'])
    await inert(t,'only '+mod,{modifiers:[mod]},()=>p.keyboard.press(mod+'+ArrowLeft'))

  await inert(t,'auto-repeat',{repeat:true},async()=>{
    const key = {key:'ArrowLeft',code:'ArrowLeft',modifiers:9,windowsVirtualKeyCode:37}
    await cdp.send('Input.dispatchKeyEvent',{...key,type:'rawKeyDown',autoRepeat:true})
    await cdp.send('Input.dispatchKeyEvent',{...key,type:'keyUp'})
  })
  const synthetic = isComposing=>evidence.evaluate((el,isComposing)=>{
    el.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',code:'ArrowLeft',
      altKey:true,shiftKey:true,bubbles:true,cancelable:true,isComposing}))
  },isComposing)
  await inert(t,'composition',{trusted:false,composing:true},()=>synthetic(true))
  await evidence.evaluate(el=>{
    const consume = e=>{
      if (e.key==='ArrowLeft') {
        e.preventDefault()
        el.removeEventListener('keydown',consume)
      }
    }
    el.addEventListener('keydown',consume)
  })
  await inert(t,'already consumed',{prevented:true})
  await evidence.evaluate(el=>getSelection().selectAllChildren(el))
  await inert(t,'selected text',{selected:true})
  await p.evaluate(()=>getSelection().removeAllRanges())
  await p.locator('.pv-inspector [data-place="location"]').focus()
  await inert(t,'stale target',{trusted:false,stale:true},()=>synthetic(false))
  await evidence.focus()
  // Real event, valid target at capture, focus leaves before the window handler.
  await evidence.evaluate(el=>{
    const blur = e=>{
      if (e.key==='ArrowLeft') {
        el.blur()
        el.removeEventListener('keydown',blur)
      }
    }
    el.addEventListener('keydown',blur)
  })
  const lost = await trace(t,'focus lost during keydown',()=>p.keyboard.press(chord))
  checkKey(t,lost.log)
  check(lost.after.state,lost.before.state,'no work after focus loss')
  check([lost.log.transitions,lost.log.calls,lost.log.clicks],[[],[],0],'no effects after focus loss')
  check(await p.evaluate(()=>document.activeElement===document.body),true,'blurred to body')
  await inert(t,'stale place after blur')
  await p.keyboard.press('Control+k')
  check(await p.getByRole('searchbox',{name:'Search project'}).evaluate(e=>e===document.activeElement),true,'search owns focus')
  await inert(t,'search')
  // Isolated surrogate editors outside any dialog exercise the field veto on its own.
  for (const kind of ['textarea','contenteditable','select']) {
    await p.evaluate(kind=>{
      const el = document.createElement(kind==='contenteditable'?'div':kind)
      if (kind==='contenteditable') el.contentEditable = 'true'
      el.id = 'guard-editor'
      document.querySelector('.pv-inspector').append(el)
      el.focus()
    },kind)
    check(await p.evaluate(()=>document.activeElement.id),'guard-editor','editor focus')
    await inert(t,kind)
    await p.locator('#guard-editor').evaluate(el=>el.remove())
  }
  for (const name of ['Save','Back','Keep']) {
    await button(p,name).focus()
    await inert(t,'other action '+name)
  }
  for (const name of ['Files','Feedback','Play']) {
    await button(p,name).press('Enter')
    await p.getByRole('dialog').waitFor()
    await inert(t,name+' dialog',{dialog:true})
    await p.keyboard.press('Escape')
    await p.getByRole('dialog').waitFor({state:'hidden'})
  }
  check((await inspect(p)).state.project,project,'guard work preserved')
}

async function emptyTrail(t,project) {
  await projects(t)
  const s = await open(t,project)
  t.check(await back(t.p).isDisabled(),true,'disabled empty Back')
  t.check(transition(s.state,message).commands,[],'forced empty host emits no command')
  await inert(t,'no prior visit')
  for (const _ of stops) await t.p.keyboard.press('Tab')
  t.check(await t.p.evaluate(()=>document.activeElement.dataset.place),'overview','disabled Back skipped')
}
