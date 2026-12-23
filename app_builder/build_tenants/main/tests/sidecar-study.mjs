// Bounded in-process trials of the real reducer and broker. No clock waits,
// credentials, live session data, model requests or file writes during a trial.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash,randomUUID} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {verifyWorkspace} from '../code/executive/project.ts'
import {begin,choices,update as traceUpdate} from '../code/executive/trace/trace.ts'
import {investigation} from '../code/executive/sidecar/investigation.ts'
import {exchange} from '../code/executive/sidecar/server.mjs'
import {initial,limits,point,transition} from '../code/executive/sidecar/protocol.ts'
import {compress,expand,match} from '../code/executive/sidecar/calculus.ts'
import {connectionPlace,createProject,update} from '../code/projects/state.ts'
import {Model,pin,ref} from '../code/projects/model.ts'

const root=new URL('../../../',import.meta.url)
const read=path=>readFileSync(new URL(path,root),'utf8')
const data=name=>JSON.parse(read('examples/'+name+'.json'))
const sha=s=>createHash('sha256').update(s).digest('hex')

export async function subjects(){
  const work=await verifyWorkspace(data('self-evolution/challenge-project'))
  function visit(app,...route){
    const h=work.applications.find(h=>h.reviews[0].brief.id===app)
    let t=begin(h.reviews.find(r=>r.id===h.current),h.step)
    for(const item of route){
      const edge=choices(t).find(c=>c.ref.item===item)
      t=traceUpdate(t,{type:'visit',key:edge.key,fromFocus:'study'})
    }
    return {subject:[app,...route].join('/'),point:point(t)}
  }
  return [
    ...['build-chain','oil-app'].map(subject=>({subject,point:investigation(data(subject+'/project'),data(subject+'/models'))})),
    visit('self-evolution','meeting','layers','batch'),
    visit('self-evolution','meeting','jump','batch'),
    visit('delivery-review','credit')
  ]
}

export async function walk({subject,point},outcome){
  let clock=0,state=initial
  const service=exchange(undefined,()=>clock)
  const auth='Bearer '+service.pair({key:service.open(),project:sha(subject)}).token
  const steps=[],id=randomUUID()
  function send(message){
    const next=transition(state,message)
    steps.push({message,...next})
    state=next.state
    return next.command&&service.receive(auth,next.command)
  }
  async function request(tool,args){
    const pending=service.confirm(tool,args)
    const {observation,id,request}=service.receive(auth,{type:'poll'})
    if(observation)send(observation)
    send({type:'confirm',id,request})
    return pending
  }
  send({type:'share',point,id})
  send({type:'shared',id})
  assert.deepEqual((await request(service.selection)).point,point)
  if(outcome==='loss'){
    clock+=limits.leaseMs+1
    assert.throws(()=>service.receive(auth,{type:'poll'}))
    send({type:'lost'})
  }else{
    if(outcome!=='withdraw'){
      const citation=await request(service.cite,{id,index:0})
      assert.equal(state.active.phase,'ready')
      if(outcome==='refused'){
        assert.throws(()=>service.confirm(service.show,{id,receipt:randomUUID()}))
        assert.equal(state.active.phase,'ready')
      }else{
        if(outcome==='show')await request(service.show,citation)
        else send(send({type:'follow'}).observation)
        assert.throws(()=>service.confirm(service.show,citation))
        send({type:'back'})
      }
    }
    send({type:'withdraw'})
    send({type:'withdrawn'})
    assert.throws(()=>service.selection())
    send({type:'disconnect'})
    send({type:'disconnected'})
  }
  // A late result from this case never becomes a new visit.
  send({type:'observe',id,index:0,show:true})
  return {subject,outcome,steps}
}

// Match against specific existing operations, not English names or a count
// of repeated actions. A missing source or a failed law stops the projection.
export function compare(runs,patterns){
  const pinned=sha(JSON.stringify(patterns))==='ed2bc6d36448cbd6515d4a0d9b48c15660a4633eb5fa46a1a13a00cf98ec8a28'
  const observations=runs.map(r=>match(r).rules)
  const all=predicate=>runs.length>0&&runs.every(predicate)
  const cases=new Set(runs.map(r=>r.outcome))
  const ordered=all((r,i)=>observations[i].replay&&r.steps.every(s=>!s.command||
    ({share:'share',ack:'confirm',follow:'follow',withdraw:'withdraw',disconnect:'disconnect'})[s.command.type]===s.message.type))
  const results={
    update:all((r,i)=>observations[i].replay),
    commands:ordered&&all((r,i)=>observations[i].consent),
    replay:ordered&&all((r,i)=>observations[i].terminal),
    each:ordered&&all(r=>r.steps.every(s=>s.state&&s.message)),
    decide:cases.has('refused')&&cases.has('loss')&&cases.has('show')&&cases.has('follow')&&cases.has('withdraw')&&
      all((r,i)=>observations[i].consent&&observations[i].return&&observations[i].terminal)
  }
  return patterns.items.map(({id,title})=>({id,title,matched:pinned&&results[id]===true}))
}

export async function study(){
  const patterns=data('build-chain/models').find(m=>m.id==='calculus'&&m.revision==='2')
  const ux=data('sidecar-calculus/interaction-model')
  assert.equal(sha(JSON.stringify(ux)),'a37dbe5972bb274bd3fcbe2d0af14b1d8ed0b8926cd9de201ac796b17700c912','Recheck the interaction model before regenerating')
  const manifest=sha(read('specification/requirements/COMPUTATIONAL_PATTERNS.md'))
  assert.equal(manifest,'5947965d6d02c55cd8b2491cdc266a3beaaa78d4b7d3d42bff1bd8e20dbf7fcb','Recheck the manifest before regenerating')
  const inputs=await subjects()
  const runs=await Promise.all(inputs.flatMap(s=>['show','follow','withdraw','loss','refused'].map(f=>walk(s,f))))
  const family=compress(runs)
  assert.deepEqual(expand(family),runs)
  const matches=compare(runs,patterns)
  assert.deepEqual(matches.filter(m=>m.matched).map(m=>m.id),['update','commands','replay','each','decide'])
  const forms=family.forms.map((raw,index)=>{
    const steps=JSON.parse(raw)
    const outcomes=new Set(family.cases.filter(c=>c.form===index).map(c=>c.outcome))
    assert.equal(outcomes.size,1,'The observation lost an outcome distinction')
    const [outcome]=outcomes
    return {outcome,steps:steps.map(({message,state,command})=>[
      message.type,state.active?.phase??state.notice,command?.type??null
    ])}
  })
  const size=value=>Buffer.byteLength(JSON.stringify(value))
  const comparison={manifest,limits,patterns:sha(JSON.stringify(patterns)),interaction:sha(JSON.stringify(ux)),
    observations:runs.reduce((n,r)=>n+r.steps.length,0),runs:runs.length,originalBytes:size(runs),compressedBytes:size(family),
    matches,forms,instances:family.cases.map(({subject,form,points})=>({subject,form,
      ref:points[0].ref,via:points[0].via?.key??null}))}
  const source='examples/sidecar-calculus/comparison.json'
  const model={format:'multiverse.model/1',id:'sidecar-study',revision:'2',title:'Sidecar interchange',
    owner:'Multiverse · T-024',summary:'Can two ways of following evidence share one computation?',items:[],links:[]}
  const add=(id,title,summary,detail,basis='interpreted')=>model.items.push({id,title,summary,
    kind:basis==='observed'?'Observation':'Pattern comparison',basis,
    evidence:[{title:'Bounded PoC comparison',source,detail}]})
  const link=(from,label,to,owner=model)=>model.links.push({from,label,kind:'relation',to:ref(pin(owner),to)})
  add('question','What can the two surfaces share?',
    'Start with the observed steps. Compare the two ways to follow a citation, then inspect the pattern matches.',
    'Five subjects include the build chain, oil, two approaches to the same ledger record, and a credit decision. Each has five possible endings.')
  add('compression','One expression per outcome',
    comparison.runs+' trials with '+comparison.observations+' transitions reduce to '+forms.length+' forms. Each expansion recovers its original messages, states and commands.',
    'Keep the exact record and incoming edge as arguments. Repeated identifiers share a slot. Keep the sequence, evidence index, authority and result in the expression. A changed acknowledgement must fail replay.','observed')
  link('question','compress the trials','compression')
  const outcomes={
    show:['Show me','The host supplies the citation receipt after a separate request. The live canvas confirms that request.'],
    follow:['Local Follow','The person follows directly on the canvas. The same receipt cannot authorise a second move.'],
    withdraw:['Withdrawal','The person ends the share before citation. Later requests have no subject.'],
    loss:['Lost contact','After the lease expires, the old session cannot resume. No automatic retry follows.'],
    refused:['Wrong receipt','The service refuses the request. The canvas stays at the current visit.']
  }
  for(const {outcome,steps} of forms){
    const [title,summary]=outcomes[outcome]
    add(outcome,title,summary,'Ordered commands in each of five trials · '+steps.flatMap(s=>s[2]?[s[2]]:[]).join(' → ')+'. No command runs during replay.','observed')
    link('compression','preserves',outcome)
  }
  add('limit','Which permission is still needed?',
    'Choice, Sequence and Return describe a visit. They cannot establish permission to move. The project, share, receipt and live confirmation must still match.',
    'Counterexample · substituting local Follow for Show me gives the same destination with a different command. With a stale receipt the host must stay put.')
  link('question','challenge the match','limit')
  link('show','compare the command with','follow')
  link('show','refuse a different receipt','refused')
  link('follow','check authority','limit')
  link('refused','keeps the user in control','limit')
  const applications={
    update:['Same input, same next state','Use the selected item, current authority and message to compute the next state. Read the clock and transport outside the reducer.'],
    commands:['Route the command','The runtime sends the command over HTTP or the host bridge. Navigation and Back issue no interchange command.'],
    replay:['Recover the observation','Expanding a form and replaying its messages recovers all states and ordered commands with no network effects.'],
    each:['Traverse a closed recording','Ordered traversal applies to the finite recording. A live session can still be open or interrupted.'],
    decide:['Wait for the result','A refusal, a missing response and a confirmed visit have different continuations. A successful read gives no permission to move.']
  }
  for(const {id,title} of matches){
    const [name,description]=applications[id]
    add(id,name,description,'Compared with '+title+' in '+patterns.title+' revision '+patterns.revision+'. This is a local match to the observed trials.')
    link(id,'matches',id,patterns)
  }
  link('question','match an existing pattern','update')
  link('update','can emit','commands')
  link('commands','observe the result','decide')
  link('decide','apply the local rule','limit')
  link('loss','wait for new consent','decide')
  link('withdraw','invalidates the subject','decide')
  link('compression','check by replay','replay')
  link('replay','visit every message','each')
  const models=Model.array().parse([model,patterns])
  let project=createProject('multiverse.sidecar.study.2','Sidecar calculus')
  for(const m of models)project=update(project,models,{type:'add',pin:pin(m)}).project
  for(const item of ['question','compression','show','follow']){
    const edge=model.links.find(l=>l.from===project.view.selection?.item&&l.to.item===item)
    const result=update(project,models,edge?{type:'follow',link:edge,fromFocus:connectionPlace(edge.to,'out',edge)}:{type:'select',ref:ref(pin(model),item)})
    assert.ok(!result.error)
    project=result.project
  }
  project=update(project,models,{type:'keep',ref:ref(pin(model),'question')}).project
  project=update(project,models,{type:'keep',ref:ref(pin(model),'limit')}).project
  return {comparison,models,project}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=await study()
  const dir=new URL('examples/sidecar-calculus/',root)
  if(process.argv.includes('--write')){
    mkdirSync(dir,{recursive:true})
    for(const [name,value] of Object.entries(result))
      writeFileSync(new URL(name+'.json',dir),JSON.stringify(value,null,2)+'\n')
  }
  const {observations,runs,originalBytes,compressedBytes,matches,forms}=result.comparison
  console.log({observations,runs,originalBytes,compressedBytes,matches,forms:forms.map(f=>f.outcome)})
}
