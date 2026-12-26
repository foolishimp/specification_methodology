import test from 'node:test'
import assert from 'node:assert/strict'
import { navigate, createPlace, createLayout, updateVisits, saveLayout, restoreLayout,
  beginRead, acceptReply, failRead, revokeReads, describeVisits, intentFromControl } from '../code/simulation/continuous/interaction/index.ts'

const q = {subject:'trade@2',trial:'run/hard@1',branch:'main',role:'record',position:1320,effective:1320,known:1320}
const origin = {project:'project@1',revision:'members@2',visit:'shared-origin'}
const place = () => createPlace({question:q,selection:'close',focus:'open-producer',camera:'isometric',perspective:'timeline',
  viewport:{x:12,y:27,zoom:2},path:[],panels:['details'],scroll:19,kept:['close'],layer:'business'})
const initial = () => createLayout({session:'session-1',origin,pane:'left',place:place()})
const pane = (s:any,id='left') => s.panes.find((p:any)=>p.id===id)
const act = (s:any,a:any) => {const r=updateVisits(s,a);assert.deepEqual(r.commands,[]);return r.state}
const request = (id='r1') => ({id,caller:'local',grant:'g1'})
const grant = (question=q) => ({id:'g1',caller:'local',active:true,subject:question.subject,trial:question.trial,branch:question.branch,role:question.role})
const reply = (s:any,id='left',through=1320) => ({request:pane(s,id).pending.request,answer:{question:pane(s,id).place.question,confirmed:{through,complete:true},facts:[]}})
const edge = (id:string,from:string,to:string,type='part') => ({id,from,to,type})

test('public adapter changes one coordinate, preserves input and rejects crossed questions',()=>{
 const visit={question:q,focus:'close',camera:'isometric',perspective:'timeline',pinned:false,extension:{x:1}}
 for(const [type,value,key,expected] of [['camera','text','camera','text'],['perspective','systems','perspective','systems'],['pin',undefined,'pinned',true]]){
  const before=structuredClone(visit)
  const r=navigate({format:'multiverse.g7-flow/3',visit,command:{question:q,type,...(value===undefined?{}:{value})}})
  assert.deepEqual(r,{format:'multiverse.g7-flow/3',nextVisit:{...visit,[key as string]:expected}})
  assert.deepEqual(visit,before)
 }
 for(const command of [{question:{...q,trial:'other'},type:'pin'},{question:q,type:'run'},{question:q,type:'camera',value:'bad'}])
  assert.throws(()=>navigate({format:'multiverse.g7-flow/3',visit,command}))
 assert.throws(()=>navigate({format:'bad',visit,command:{question:q,type:'pin'}}))
})

test('split links subject and time, each pin and camera is independent',()=>{
 let s=act(initial(),{type:'split',pane:'left',id:'right'})
 s=act(s,{type:'mode',pane:'left',coordinate:'time',mode:'pinned'})
 const left=structuredClone(pane(s).place)
 s=act(s,{type:'seek',pane:'right',time:{position:1352,effective:1320,known:1352}})
 assert.deepEqual(pane(s).place,left)
 assert.equal(pane(s,'right').place.question.position,1352)
 s=act(s,{type:'mode',pane:'right',coordinate:'subject',mode:'pinned'})
 s=act(s,{type:'subject',pane:'left',subject:{subject:'other@1',trial:'second',branch:'main',role:'record'}})
 assert.equal(pane(s,'right').place.question.subject,'trade@2')
 s=act(s,{type:'camera',pane:'right',camera:'text'})
 s=act(s,{type:'viewport',pane:'right',viewport:{x:3,y:4,zoom:8}})
 assert.equal(pane(s).place.camera,'isometric');assert.deepEqual(pane(s).place.viewport,left.viewport)
 assert.deepEqual(s.origin,origin)
 s=act(s,{type:'mode',pane:'left',coordinate:'time',mode:'linked',from:'right'})
 assert.equal(pane(s).place.question.position,1352)
})

test('keyboard and pointer journey have identical state, exact Back and no effects',()=>{
 function journey(modality:'keyboard'|'pointer'){
  let s=act(initial(),{type:'split',pane:'left',id:'right'})
  s=act(s,{type:'mode',pane:'left',coordinate:'time',mode:'pinned'})
  s=act(s,{type:'seek',pane:'right',time:{position:1352,effective:1320,known:1352}})
  const before=structuredClone(pane(s,'right').place)
  const route=[edge('producer','close','application','producer'),edge('run','application','run'),edge('composition','run','composition'),edge('weights','composition','weights'),edge('provider','weights','provider')]
  for(const e of route)s=act(s,intentFromControl(modality,{type:'follow',pane:'right',edge:e,focus:'heading:'+e.to,perspective:'systems'}))
  assert.deepEqual(pane(s,'right').place.path,route)
  for(const _ of route)s=act(s,intentFromControl(modality,{type:'back',pane:'right'}))
  assert.deepEqual(pane(s,'right').place,before)
  assert.equal(pane(s).place.question.position,1320)
  return s
 }
 assert.deepEqual(journey('keyboard'),journey('pointer'))
})

test('same target through different edges retains chosen path and initiating focus',()=>{
 const a=act(initial(),{type:'follow',pane:'left',edge:edge('use-a','close','shared'),focus:'heading'})
 const b=act(initial(),{type:'follow',pane:'left',edge:edge('use-b','close','shared'),focus:'heading'})
 assert.notDeepEqual(pane(a).place.path,pane(b).place.path)
 assert.deepEqual(pane(act(a,{type:'back',pane:'left'})).place,place())
 assert.throws(()=>act(a,{type:'follow',pane:'left',edge:edge('bad','wrong','shared'),focus:'heading'}))
})

test('detached pane is local, rejoin is explicit, close and activate are bounded',()=>{
 let s=act(initial(),{type:'split',pane:'left',id:'right'})
 s=act(s,{type:'detach',pane:'right'})
 const detached=structuredClone(pane(s,'right').place)
 s=act(s,{type:'seek',pane:'left',time:{position:1352,effective:1352,known:1352}})
 assert.deepEqual(pane(s,'right').place,detached)
 s=act(s,{type:'activate',pane:'right'});assert.equal(s.active,'right')
 s=act(s,{type:'close',pane:'right'});assert.equal(s.active,'left')
 assert.deepEqual(act(s,{type:'close',pane:'left'}),s)
})

test('save/restore retains place and Back but strips all authority, responses and pending work',()=>{
 let s=act(initial(),{type:'follow',pane:'left',edge:edge('p','close','producer'),focus:'heading'})
 s=beginRead(s,'left',request(),grant())
 const saved=saveLayout(s)
 const encoded=JSON.stringify(saved)
 assert.ok(!encoded.includes('g1')&&!encoded.includes('pending')&&!encoded.includes('answer'))
 const restored=restoreLayout(saved,{session:'session-2',origin})
 assert.equal(restored.paused,true);assert.equal(pane(restored).pending,null)
 assert.equal(pane(restored).answer,null)
 assert.deepEqual(pane(restored).place,pane(s).place)
 assert.deepEqual(pane(act(restored,{type:'back',pane:'left'})).place,place())
 assert.throws(()=>restoreLayout(saved,{session:'session-1',origin}))
 assert.throws(()=>restoreLayout(saved,{session:'session-2',origin:{...origin,revision:'changed'}}))
})

test('reply applies only to exact pending pane and changes no navigation',()=>{
 let s=act(initial(),{type:'split',pane:'left',id:'right'})
 s=beginRead(s,'right',request(),grant())
 const before=structuredClone(s)
 const r=acceptReply(s,'right',pane(s,'right').pending,reply(s,'right'),grant())
 assert.equal(r.accepted,true)
 assert.deepEqual(pane(r.state).place,pane(s).place)
 assert.deepEqual(pane(r.state,'right').place,pane(s,'right').place)
 assert.deepEqual(s,before)
 assert.deepEqual(r.commands,[])
 assert.equal(pane(r.state,'right').freshness,'confirmed')
})

test('stale request, grant, trial, pane, epoch and malformed payload alter no state',()=>{
 const s=beginRead(initial(),'left',request(),grant())
 const token=pane(s).pending, good=reply(s)
 const cases=[
  [token,{...good,request:{...good.request,id:'wrong'}},grant()],
  [token,{...good,answer:{...good.answer,question:{...q,trial:'other'}}},grant()],
  [token,good,{...grant(),active:false}],
  [token,good,{...grant(),id:'renewed'}],
  [{...token,session:'old'},good,grant()],
  [{...token,pane:'right'},good,grant()],
  [token,{...good,answer:{...good.answer,confirmed:{through:1319,complete:true}}},grant()],
  [token,{...good,answer:{...good.answer,facts:[{at:1400}]}},grant()],
 ]
 for(const [t,r,g] of cases){const result=acceptReply(s,'left',t,r,g);assert.equal(result.accepted,false);assert.deepEqual(result.state,s)}
})

test('projection changes and ABA Back invalidate a delayed answer before any field changes',()=>{
 const s=beginRead(initial(),'left',request(),grant()), token=pane(s).pending, r=reply(s)
 for(const action of [{type:'perspective',pane:'left',perspective:'systems'},{type:'camera',pane:'left',camera:'text'},{type:'focus',pane:'left',focus:'other'}]){
  const moved=act(s,action);assert.equal(pane(moved).answer,null)
  assert.deepEqual(acceptReply(moved,'left',token,r,grant()).state,moved)
 }
 let moved=act(s,{type:'follow',pane:'left',edge:edge('p','close','producer'),focus:'heading'})
 moved=act(moved,{type:'back',pane:'left'})
 assert.deepEqual(pane(moved).place,pane(s).place)
 assert.equal(acceptReply(moved,'left',token,r,grant()).accepted,false)
})

test('refresh failure retains confirmation; latest regression refuses; explicit history is allowed',()=>{
 let s=initial();pane(s).place.question={...q,position:'latest',known:1320}
 s=beginRead(s,'left',request(),grant())
 s=acceptReply(s,'left',pane(s).pending,reply(s,'left',1352),grant()).state
 s=beginRead(s,'left',request('r2'),grant())
 const failed=failRead(s,'left',pane(s).pending)
 assert.equal(pane(failed).freshness,'unknown');assert.equal(pane(failed).answer.confirmed.through,1352)
 s=beginRead(failed,'left',request('r3'),grant())
 assert.equal(acceptReply(s,'left',pane(s).pending,reply(s,'left',1320),grant()).accepted,false)
 s=act(s,{type:'seek',pane:'left',time:{position:1320,effective:1320,known:1320}})
 s=beginRead(s,'left',request('r4'),grant())
 assert.equal(acceptReply(s,'left',pane(s).pending,reply(s),grant()).accepted,true)
 assert.throws(()=>beginRead(s,'left',request('r4'),grant()))
 const revoked=revokeReads(s)
 assert.equal(pane(revoked).pending,null);assert.equal(pane(revoked).answer,null)
})

test('ordered text descriptions expose pins and local focus without simulation commands',()=>{
 let s=act(initial(),{type:'split',pane:'left',id:'right'})
 s=act(s,{type:'mode',pane:'left',coordinate:'time',mode:'pinned'})
 const rows=describeVisits(s)
 assert.deepEqual(rows.map((r:any)=>r.id),['left','right'])
 assert.equal(rows[0].timeMode,'pinned');assert.equal(rows[0].focus,'open-producer')
 assert.ok(rows[0].controls.some((c:any)=>c.action.type==='back'))
 assert.throws(()=>act(s,{type:'run',pane:'left'}))
 assert.throws(()=>act(s,{type:'viewport',pane:'left',viewport:{x:0,y:0,zoom:0}}))
})

test('local mode stops propagation; both linked peers move without sharing focus or Back',()=>{
 let s=act(initial(),{type:'split',pane:'left',id:'right'})
 const right=structuredClone(pane(s,'right').place)
 s=act(s,{type:'seek',pane:'left',time:{position:1352,effective:1352,known:1352}})
 assert.equal(pane(s,'right').place.question.position,1352)
 assert.equal(pane(s,'right').place.focus,right.focus)
 assert.deepEqual(pane(s,'right').place.path,right.path)
 s=act(s,{type:'back',pane:'right'})
 assert.equal(pane(s,'right').place.question.position,1320)
 assert.equal(pane(s).place.question.position,1352)
 s=act(s,{type:'mode',pane:'right',coordinate:'time',mode:'local'})
 s=act(s,{type:'seek',pane:'right',time:{position:1310,effective:1310,known:1310}})
 assert.equal(pane(s).place.question.position,1352)
})

test('invalid combined peer binding refuses atomically and duplicate identities cannot revive a pane',()=>{
 let s=act(initial(),{type:'split',pane:'left',id:'right'})
 const before=structuredClone(s)
 assert.throws(()=>act(s,{type:'subject',pane:'right',subject:{subject:'model@1/node',trial:null,branch:null,role:'record'}}))
 assert.deepEqual(s,before)
 assert.throws(()=>act(s,{type:'split',pane:'left',id:'right'}))
 s=act(s,{type:'close',pane:'right'})
 assert.throws(()=>act(s,{type:'split',pane:'left',id:'right'}))
})

test('malformed saved paths and coordinates cannot replace the current layout',()=>{
 const saved=saveLayout(initial())
 for(const corrupt of [
  (x:any)=>x.panes.push(x.panes[0]),
  (x:any)=>x.active='missing',
  (x:any)=>x.panes[0].place.viewport.zoom=-1,
  (x:any)=>x.panes[0].place.question.known=2000,
  (x:any)=>x.panes[0].place.path.push(edge('bad','close','elsewhere')),
 ]){
  const x=structuredClone(saved);corrupt(x)
  assert.throws(()=>restoreLayout(x,{session:'next',origin}))
 }
 const decorated:any=structuredClone(saved)
 decorated.grant=grant();decorated.panes[0].pending={grant:grant()};decorated.panes[0].place.share='secret'
 const restored=restoreLayout(decorated,{session:'next',origin})
 assert.ok(!JSON.stringify(restored).includes('secret'))
 assert.equal(pane(restored).pending,null)
})

test('static inspection supports null clocks without inventing events or commands',()=>{
 const p=place();p.question={subject:'model@4/item',trial:null,branch:null,role:'reader',position:null,effective:null,known:null}
 let s=createLayout({session:'static',origin,pane:'single',place:p})
 const g={id:'g1',caller:'local',active:true,subject:p.question.subject,trial:null,branch:null,role:'reader'}
 s=beginRead(s,'single',request(),g)
 const r={request:request(),answer:{question:p.question,confirmed:{through:null,complete:true},publications:[]}}
 assert.equal(acceptReply(s,'single',pane(s,'single').pending,r,g).accepted,true)
 const corrupt={...r,answer:{...r.answer,facts:[{at:1}]}}
 assert.equal(acceptReply(s,'single',pane(s,'single').pending,corrupt,g).accepted,false)
})

test('successful repeated answer, failed stale read and revoked pending reply are inert',()=>{
 const s=beginRead(initial(),'left',request(),grant()),token=pane(s).pending,r=reply(s)
 const accepted=acceptReply(s,'left',token,r,grant()).state
 assert.strictEqual(acceptReply(accepted,'left',token,r,grant()).state,accepted)
 assert.strictEqual(failRead(accepted,'left',token),accepted)
 const revoked=revokeReads(s)
 assert.strictEqual(acceptReply(revoked,'left',token,r,grant()).state,revoked)
 assert.throws(()=>beginRead(s,'left',request('next'),{...grant(),active:false}))
})

test('all inputs stay immutable through split, navigation and rejected replies',()=>{
 const freeze=(x:any)=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x}
 const s=freeze(initial())
 const action=freeze({type:'follow',pane:'left',edge:edge('use','close','operation'),focus:'heading'})
 const next=act(s,action)
 assert.equal(pane(s).place.selection,'close');assert.equal(pane(next).place.selection,'operation')
 const read=freeze(beginRead(next,'left',request(),grant()))
 assert.equal(acceptReply(read,'left',pane(read).pending,freeze(reply(read)),freeze(grant())).accepted,true)
})

test('local camera and zoom during inspection do not insert extra Back stops',()=>{
 let s=act(initial(),{type:'follow',pane:'left',edge:edge('p','close','producer'),focus:'heading'})
 s=act(s,{type:'camera',pane:'left',camera:'text'})
 s=act(s,{type:'viewport',pane:'left',viewport:{x:90,y:20,zoom:4}})
 s=act(s,{type:'back',pane:'left'})
 assert.deepEqual(pane(s).place,place())
})

test('panel, layer, kept items and scroll enter replay state and return with the opener',()=>{
 let s=act(initial(),{type:'presentation',pane:'left',patch:{panels:['evidence'],scroll:92,kept:['close','receipt'],layer:'application'}})
 const before=structuredClone(pane(s).place)
 s=act(s,{type:'follow',pane:'left',edge:edge('p','close','producer'),focus:'heading'})
 s=act(s,{type:'presentation',pane:'left',patch:{panels:['inputs'],scroll:3,layer:'provider'}})
 s=act(s,{type:'back',pane:'left'})
 assert.deepEqual(pane(s).place,before)
 assert.throws(()=>act(s,{type:'presentation',pane:'left',patch:{question:{...q,subject:'injected'}}}))
})
