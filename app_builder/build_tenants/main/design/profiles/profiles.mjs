// T-046. A synthetic per-profile host around the actual T-040 and T-033
// controllers. The two controllers own different state. The route table is
// a local association for this comparison, never a public interchange format.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,unlinkSync,mkdirSync,lstatSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHistory,historyKey} from '../../studies/viewport-history/history.mjs'
import {stage} from '../../studies/one-world-play/stage.mjs'
import {inputs,sha} from '../observe/project.mjs'
import {assess,fixtures,reader} from '../valuation/compare.mjs'

const [mode,folder]=process.argv.slice(2)
if(mode==='save')mkdirSync(folder,{mode:0o700})
else if(mode!=='restart'||!lstatSync(folder).isDirectory())throw Error('A fresh test directory is required')
const marker=join(folder,'.profile-test')
if(mode==='restart'){
  const previous=JSON.parse(readFileSync(marker))
  for(const id of ['Ada','Ben']){
    const path=join(folder,id+'.json')
    if(!lstatSync(path).isFile()||previous[id]!==sha(readFileSync(path)))throw Error('Preserve changed test store')
  }
}
const zip=fileURLToPath(new URL('../../studies/self-build/05-offline/Multiverse.zip',import.meta.url))
const bytes=execFileSync('unzip',['-p',zip,'Multiverse/world/dataset.json'],{maxBuffer:2**21})
assert.equal(sha(bytes),'3e11d404ecaeda4a3d09c479997eceaef50c286116c51e32abbc4fdefad39422')
const d=JSON.parse(bytes),sources=fixtures()
const baseline=sha(JSON.stringify([inputs(),d,sources]))
function store(person,denied=false){
  if(!['Ada','Ben'].includes(person))throw Error('Unknown profile')
  const file=join(folder,person+'.json')
  const all=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{}
  const localStorage={
    getItem(key){if(denied)throw Error('denied');return all()[key]??null},
    setItem(key,value){
      if(denied)throw Error('denied')
      const data={...all(),[key]:value}
      assert.doesNotMatch(JSON.stringify(data),/granted|pending|USD cents|637500|675000|G7 local replay|prior-grant|prior-read/)
      writeFileSync(file,JSON.stringify(data),{mode:0o600})
      assert.equal(all()[key],value)
    }
  }
  const host=Object.assign(new EventTarget(),{localStorage,document:new EventTarget(),clearTimeout,setTimeout})
  const {getSnapshot:current,mount,flush}=createHistory(d,host)
  const unmount=mount()
  const act=message=>current().act(message)
  return {current,act,nav:(id,action)=>act({type:'nav',id,action}),localStorage,file,
    close(){flush();unmount()}}
}

const staged=await stage()
try{
  const adapter=await import(join(staged.tenant,'code/simulation/continuous/interaction/index.ts'))
  const {createLayout,createPlace,saveLayout,restoreLayout,updateVisits,beginRead,acceptReply,failRead}=adapter
  const origin={project:sources.trade.subject,revision:sources.trade.revision,visit:'valuation'}
  const target=branch=>({subject:sources.trade.subject,trial:'local-comparison-1',branch,role:'record'})
  function valuation(q){
    const cut={effective:q.effective,known:q.known,branch:q.branch}
    return assess(sources,{trade:sources.trade,desk:sources.desk,
      maps:[{owner:sources.map.owner,revision:sources.map.revision,...sources.map.contract}]},cut)
  }
  const act=(s,a)=>{
    const reply=updateVisits(s,a)
    assert.deepEqual(reply.commands,[])
    return reply.state
  }
  async function build(person){
    const account=store(person)
    const place=createPlace({question:{...target('main'),position:970,effective:970,known:970},
      selection:'G7',focus:'receipt',camera:'isometric',perspective:'timeline',
      viewport:{x:12,y:27,zoom:2},path:[],panels:['details'],scroll:0,kept:[],layer:'business'})
    let layout=createLayout({session:person+'-prior',origin,place,pane:'A'})
    layout=act(layout,{type:'split',pane:'A',id:'B'})
    layout=act(layout,{type:'mode',pane:'B',coordinate:'time',mode:'local'})
    layout=act(layout,{type:'seek',pane:'B',time:{position:960,effective:960,known:960}})
    const {current,nav,act:change}=account
    if(person==='Ada'){
      change({type:'split',id:'B',axis:'y'})
      change({type:'resize',path:'',ratio:0.39})
      const other=structuredClone(current().space.panes.B)
      nav('A',{type:'pan',path:[],x:10,y:20,z:1.5,gesture:{device:'drag'}})
      nav('C',{type:'branch',scenario:'queue'})
      const entry=current().events.find(e=>e.kind==='Simulation')
      assert.equal(entry.space.tree.ratio,.39)
      assert.deepEqual(entry.space.panes.B,other)
      assert.notDeepEqual(entry.space.panes.C,other)
      const still=structuredClone(current().space.panes.B)
      nav('A',{type:'find',id:'payable'})
      assert.deepEqual(current().space.panes.B,still)
      change({type:'close',id:'C'})
      change({type:'pin',id:entry.id})
      assert.equal(current().pins[0].label,'')
      change({type:'label',id:entry.id,label:'Compare the two closes'})
      change({type:'restore',id:entry.id})
      assert.deepEqual(current().space,entry.space)
      layout=act(layout,{type:'split',pane:'A',id:'C'})
      layout=act(layout,{type:'mode',pane:'C',coordinate:'subject',mode:'local'})
      layout=act(layout,{type:'mode',pane:'C',coordinate:'time',mode:'local'})
      layout=act(layout,{type:'subject',pane:'C',subject:target('later-review')})
      const camera=structuredClone(layout.panes[1].place.viewport)
      for(const branch of ['later-review','main']){
        layout=act(layout,{type:'subject',pane:'A',subject:target(branch)})
        assert.equal(layout.panes[1].place.question.branch,branch)
        assert.deepEqual(layout.panes[1].place.viewport,camera)
        assert.equal(layout.panes[1].place.question.known,960)
        assert.equal(layout.panes[2].place.question.branch,'later-review')
      }
    }else change({type:'resize',path:'',ratio:0.64})
    assert.deepEqual(Object.keys(current().space.panes).sort(),layout.panes.map(p=>p.id))
    const before=saveLayout(layout)
    for(const pane of layout.panes){
      const q=pane.place.question,projection=valuation(q)
      const who=reader()
      who.bind(projection);who.set(projection.support.eligible)
      const {answers}=await who.read(projection,['value'])
      assert.ok([637500,675000].includes(answers.value))
      const request={id:'prior-read-'+pane.id,caller:person,grant:'prior-grant-'+pane.id}
      const grant={...target(q.branch),caller:person,id:request.grant,active:true}
      layout=beginRead(layout,pane.id,request,grant)
      const token=layout.panes.find(p=>p.id===pane.id).pending
      const reply={request,answer:{question:q,confirmed:{complete:true,through:q.position},
        facts:[{subject:q.subject,branch:q.branch,known:q.known,value:answers.value}]}}
      assert.equal(acceptReply(layout,pane.id,token,reply,{...grant,active:false}).accepted,false)
      const result=acceptReply(layout,pane.id,token,reply,grant)
      assert.equal(result.accepted,true)
      layout=result.state
      assert.equal(layout.panes.find(p=>p.id===pane.id).answer.facts[0].value,answers.value)
    }
    assert.deepEqual(saveLayout(layout),before)
    const first=layout.panes[0]
    layout=beginRead(layout,first.id,{id:'prior-read-pending',caller:person,grant:'prior-grant-pending'},
      {...target(first.place.question.branch),caller:person,id:'prior-grant-pending',active:true})
    assert.ok(layout.panes[0].pending)
    assert.deepEqual(saveLayout(layout),before)
    account.localStorage.setItem('addresses',JSON.stringify(saveLayout(layout)))
    console.log(person,'saved addresses unchanged after populated answers and a pending read')
    account.close()
  }
  async function restart(person){
    const account=store(person)
    const marks=JSON.parse(account.localStorage.getItem('addresses'))
    const context={origin,session:person+'-fresh'}
    assert.throws(()=>restoreLayout(marks,{...context,origin:{...origin,revision:'delivery-2'}}))
    let state=restoreLayout(marks,context)
    assert.equal(account.current().warning,'')
    const ada=person==='Ada'
    assert.equal(account.current().space.tree.ratio,ada ? .39 : .64)
    if(ada)assert.equal(account.current().pins[0].label,'Compare the two closes')
    const answers=[]
    for(const pane of state.panes){
      assert.equal(pane.pending,null);assert.equal(pane.answer,null)
      const q=pane.place.question
      assert.deepEqual([q.subject,q.trial,q.role],[sources.trade.subject,'local-comparison-1','record'])
      assert.notEqual(q.trial,sources.desk.revision)
      const current=valuation(q)
      const who=reader()
      who.bind(current)
      // Supply a fresh grant after restart. A valid in-flight answer cannot
      // populate Ben's restored pane if his grant changes before delivery.
      const request={id:'resumed-'+pane.id,caller:person,grant:'review-'+pane.id}
      const grant={...target(q.branch),caller:person,id:request.grant,active:true}
      who.set(current.support.eligible)
      state=beginRead(state,pane.id,request,grant)
      const token=state.panes.find(p=>p.id===pane.id).pending
      const delayed=await who.read(current,['value'])
      assert.ok([637500,675000].includes(delayed.answers.value))
      const reply={request,answer:{question:q,confirmed:{complete:true,through:q.position},
        facts:[{subject:q.subject,branch:q.branch,known:q.known,value:delayed.answers.value}]}}
      if(!ada){
        who.set([])
        assert.equal((await who.read(current,['value'])).answers.value,undefined)
      }
      assert.equal(acceptReply(state,pane.id,{...token,session:'older'},reply,grant).accepted,false)
      const result=acceptReply(state,pane.id,token,reply,{...grant,active:ada})
      assert.equal(result.accepted,ada)
      assert.deepEqual(result.commands,[])
      if(!ada)assert.equal(result.state,state)
      state=ada?result.state:failRead(state,pane.id,token)
      const updated=state.panes.find(p=>p.id===pane.id)
      assert.equal(updated.pending,null)
      answers.push(updated.answer?.facts[0].value??null)
    }
    assert.notEqual(marks.previousSession,context.session)
    assert.deepEqual(saveLayout(state),{...marks,previousSession:context.session})
    assert.deepEqual(answers,ada?[637500,637500,675000]:[null,null])
    console.log(person,answers.length,'address checks, values after current access check',answers)
    account.close()
  }
  if(mode==='save'){
    await build('Ada');await build('Ben')
    writeFileSync(marker,JSON.stringify(Object.fromEntries(['Ada','Ben'].map(id=>
      [id,sha(readFileSync(join(folder,id+'.json')))]))),{flag:'wx',mode:0o600})
  }else if(mode==='restart'){
    await restart('Ada');await restart('Ben')
    const ben=join(folder,'Ben.json')
    const before=sha(readFileSync(ben))
    const account=store('Ada')
    account.close()
    account.localStorage.setItem(historyKey(d),'{incomplete')
    const damaged=store('Ada')
    assert.ok(damaged.current().canRecover)
    assert.match(damaged.current().warning,/invalid/)
    damaged.close()
    assert.equal(account.localStorage.getItem(historyKey(d)),'{incomplete')
    const denied=store('Ada',true)
    assert.match(denied.current().warning,/unavailable/)
    denied.close()
    unlinkSync(account.file)
    assert.equal(sha(readFileSync(ben)),before)
    await restart('Ben')
    assert.equal(sha(readFileSync(ben)),before)
    console.log('Damaged, denied and forgotten profile isolated in the synthetic host.')
  }else throw Error('Use save then restart in a fresh private test directory')
  assert.equal(sha(JSON.stringify([inputs(),d,fixtures()])),baseline)
}finally{await staged.close()}
