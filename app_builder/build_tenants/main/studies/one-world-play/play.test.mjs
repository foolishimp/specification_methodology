import test from 'node:test'
import assert from 'node:assert/strict'
import {createStudy} from './model.mjs'
test('opening shows only the controller at the close',()=>{
 const s=createStudy(); const p=s.pane(); assert.equal(p.place.question.role,'controller');
 assert.equal(p.place.question.position,1320); assert.equal(s.scene().nodes.some(n=>n.kind==='calculated'),false)
})
test('split and pin keep independent time, focus and camera',()=>{
 const s=createStudy();s.act({type:'split',pane:'a',id:'b'});s.act({type:'mode',pane:'a',coordinate:'time',mode:'pinned'});
 s.seek('b',1352);assert.equal(s.pane('a').place.question.position,1320);assert.equal(s.pane('b').place.question.position,1352);
 s.act({type:'camera',pane:'b',camera:'isometric'});assert.equal(s.pane('a').place.camera,'top-down');assert.deepEqual(s.commandLog,[])
})
import {makeWorld} from './model.mjs'
import {projectionInput,projectView,projectionToken,acceptProjection} from './projection.mjs'
const world=makeWorld()
const fresh=()=>createStudy({world})
test('all standard trials and policies traverse actual permitted positions',()=>{
 for(const name of ['baseline','slow','immediate','early','withheld','restore'])for(const rule of ['hard','wait']){
  const s=fresh();s.predict('test');s.setTrial('a',name,rule)
  for(const role of ['record','controller','desk','observer'])for(const at of [1320,1328,1352]){
   s.setRole('a',role);s.seek('a',at);const v=s.scene();assert.equal(v.scene.question.role,role);assert.equal(v.position.through,at)
   for(const n of v.nodes)assert.ok(n.at<=at)
   if(role!=='record')assert.equal(v.nodes.some(n=>n.kind==='calculated'),false)
  }
  assert.ok(s.invariant());assert.deepEqual(s.commandLog,[])
 }
})
test('record evidence distinguishes earlier start from faster delivery',()=>{
 const s=fresh();s.predict('test');s.setRole('a','record');s.seek('a',1352)
 assert.deepEqual(s.scene().diagnosis.durations,[1,7,24]);assert.equal(s.scene().scene.state,'blocked')
 s.setTrial('a','immediate');assert.deepEqual(s.scene().diagnosis.durations,[1,7,0]);assert.equal(s.scene().scene.state,'blocked')
 s.setTrial('a','early');s.seek('a',1320);assert.equal(s.scene().scene.state,'ready')
 s.setTrial('a','baseline');assert.equal(s.scene().scene.state,'blocked');assert.ok(s.invariant())
})
test('hidden worlds have identical observer projections including text and geometry',()=>{
 const a=fresh(),b=fresh();a.predict('test');b.predict('test');a.setRole('a','observer');b.setRole('a','observer');b.setTrial('a','withheld');a.seek('a',1352);b.seek('a',1352)
 const normalize=v=>JSON.stringify(v).replaceAll('run-51/hard@1','trial').replaceAll('run-55/hard@1','trial')
 assert.equal(normalize(a.scene()),normalize(b.scene()))
})
test('camera and responsibility change presentation while preserving permitted evidence',()=>{
 const s=fresh();s.predict('test');s.setRole('a','record');s.seek('a',1352)
 const a=s.scene();s.act({type:'camera',pane:'a',camera:'isometric'});const b=s.scene()
 assert.deepEqual(a.readingOrder,b.readingOrder);assert.deepEqual(a.edges,b.edges);assert.notDeepEqual(a.nodes.map(n=>n.position),b.nodes.map(n=>n.position))
 s.act({type:'perspective',pane:'a',perspective:'responsibility'});const c=s.scene();assert.notDeepEqual(c.readingOrder,a.readingOrder)
 assert.deepEqual([...c.readingOrder].sort(),[...a.readingOrder].sort());assert.ok(s.invariant())
})
test('producer refinement and Back recover initiating focus, selection and camera',()=>{
 const s=fresh();s.predict('test');s.setRole('a','record');s.seek('a',1352)
 s.act({type:'focus',pane:'a',focus:'a-producer'});assert.ok(s.producer('a'));const before=structuredClone(s.pane().place)
 const sys=s.scene().systems;const edge=sys.edges.find(e=>e.from===sys.current);assert.ok(edge)
 s.follow('a',{...edge,id:'follow-'+edge.to});s.act({type:'camera',pane:'a',camera:'text'});s.act({type:'back',pane:'a'});assert.deepEqual(s.pane().place,before)
 s.act({type:'back',pane:'a'});assert.equal(s.pane().place.focus,'a-producer');assert.equal(s.pane().place.selection,'start');assert.ok(s.invariant())
})
test('saved layout reopens paused, empty of grants and evidence; fresh open is explicit',()=>{
 const s=fresh();s.act({type:'split',pane:'a',id:'b'});s.act({type:'detach',pane:'b'});const saved=s.save()
 const bytes=JSON.stringify(saved);assert.ok(!bytes.includes('answer'));assert.ok(!bytes.includes('grant'));s.restore(saved)
 assert.equal(s.layout.paused,true);assert.equal(s.access,false);assert.equal(s.grants.size,0);assert.equal(s.scene(),null);assert.throws(()=>s.refresh())
 s.reopen();assert.ok(s.scene());assert.ok(s.invariant())
})
test('delayed answers after projection, trial, permission and ABA changes apply no field',()=>{
 for(const mutate of [s=>s.act({type:'camera',pane:'a',camera:'text'}),s=>s.setTrial('a','early'),s=>s.revoke(),s=>{s.seek('a',1328);s.act({type:'back',pane:'a'})}]){
  const s=fresh(),op=s.begin('a'),output=s.read(op.input);mutate(s);const before=JSON.stringify(s.layout)
  assert.equal(s.receive('a',op,output),false);assert.equal(JSON.stringify(s.layout),before)
 }
})
test('crossed reply and repeated reply are rejected before any visible mutation',()=>{
 const s=fresh(),op=s.begin('a'),output=s.read(op.input),bad=structuredClone(output);bad.reply.answer.question.role='record'
 const before=JSON.stringify(s.layout);assert.equal(s.receive('a',op,bad),false);assert.equal(JSON.stringify(s.layout),before)
 assert.equal(s.receive('a',op,output),true);assert.equal(s.receive('a',op,output),false)
})
test('failed refresh retains confirmation and marks freshness unknown',()=>{
 const s=fresh();s.seek('a','latest');const before=s.pane().answer;s.fail('a');assert.deepEqual(s.pane().answer,before);assert.equal(s.status(),'unknown');assert.equal(s.scene().position.freshness,'unknown');s.refresh();assert.equal(s.status(),'confirmed')
})
test('lost notice cannot preserve a latest freshness claim after the lease',()=>{
 let now=0;const s=createStudy({world,now:()=>now});s.seek('a','latest');assert.equal(s.status(),'confirmed');now=1201;assert.equal(s.status(),'unknown');assert.ok(s.invariant())
})
test('detached projection cannot apply an old generation or crossed question',()=>{
 const s=fresh();s.act({type:'detach',pane:'a'});const p=s.pane(),token=projectionToken(p),result=projectView(projectionInput(p),p.place)
 assert.equal(acceptProjection(p,token,result),true);s.seek('a',1328);assert.equal(acceptProjection(s.pane(),token,result),false)
 const crossed=structuredClone(result);crossed.scene.question.role='record';assert.equal(acceptProjection(p,token,crossed),false)
})
test('subject and time pins are selective and Back stays local',()=>{
 const s=fresh();s.act({type:'split',pane:'a',id:'b'});s.act({type:'mode',pane:'a',coordinate:'subject',mode:'pinned'});s.setTrial('b','early');assert.notEqual(s.pane('a').place.question.trial,s.pane('b').place.question.trial)
 s.seek('b',1328);assert.equal(s.pane('a').place.question.position,1328);s.act({type:'back',pane:'b'});assert.equal(s.pane('a').place.question.position,1328);assert.equal(s.pane('b').place.question.position,1320)
})
test('Builder exercise and return preserve the other visit and original trial',()=>{
 const s=fresh();s.act({type:'split',pane:'a',id:'b'});const before=structuredClone(s.pane('a').place);s.builder('b');assert.deepEqual(s.pane('a').place,before);assert.equal(s.pane('b').answer.confirmed,null)
 s.setTrial('b','baseline');assert.equal(s.pane('b').place.question.position,1320);assert.equal(s.pane('b').place.question.trial,'run-51/hard@1');assert.ok(s.invariant())
})
test('prediction precedes wider read; no cost or unsupported intervention is invented',()=>{
 const s=fresh();assert.throws(()=>s.setRole('a','record'));assert.equal(s.scene().diagnosis.durations,null);assert.equal('cost' in s.scene(),false)
 s.predict('test');s.setRole('a','record');s.setTrial('a','withheld');s.seek('a',1360);assert.equal(s.scene().diagnosis.durations,null)
})
test('continuous cursor positions include empty and pre-start prefixes without future disclosure',()=>{
 const s=fresh();s.predict('test')
 for(const role of ['controller','record']){
  s.setRole('a',role)
  for(let at=1280;at<=1360;at++){
   s.seek('a',at);const v=s.scene();assert.equal(v.position.through,at);assert.ok(v.nodes.every(n=>n.at<=at));if(at<1320)assert.equal(v.diagnosis.mechanism?.includes('start')??false,false)
  }
 }
 assert.ok(s.invariant())
})
test('a split gives its copied focus a new pane-local target before any Back',()=>{
 const s=fresh();s.act({type:'split',pane:'a',id:'b'});assert.equal(s.pane('b').place.focus,'b-heading');assert.equal(s.pane('a').place.focus,'a-heading')
 s.seek('b',1328);s.act({type:'back',pane:'b'});assert.equal(s.pane('b').place.focus,'b-heading');assert.deepEqual(s.commandLog,[])
})
test('isolated projection freshness is part of the binding, even without another owner event',()=>{
 const s=fresh(),p=s.pane(),input=s.projectionInput('a'),token=projectionToken(p,'confirmed'),result=projectView(input,p.place,'confirmed')
 assert.equal(acceptProjection(p,token,result,'unknown'),false)
 const unknown=projectView(input,p.place,'unknown');assert.equal(unknown.position.freshness,'unknown');assert.match(unknown.text,/freshness unknown/)
})
test('reopened projection session rejects identical old pane bytes after a fresh grant',()=>{
 const s=fresh(),p=s.pane(),result=projectView(s.projectionInput('a'),p.place),token=projectionToken(p,'confirmed','old-session')
 assert.equal(acceptProjection(p,token,result,'confirmed','new-session'),false)
})
