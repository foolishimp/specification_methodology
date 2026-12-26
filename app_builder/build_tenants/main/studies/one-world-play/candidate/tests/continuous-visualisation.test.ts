import test from 'node:test';
import assert from 'node:assert/strict';
import { project, responsibilityGroups, buildLanes, inspectSystems, buildPresentation, renderText } from '../code/simulation/continuous/visualisation/index.ts';

function example() {
  const question = {subject:'sample@4',trial:'run-x',branch:'main',role:'record',position:1360,effective:1360,known:1360};
  const confirmed = {through:1360,complete:true};
  const facts = [
    {id:'s',kind:'start',at:1320,effective:1310,actor:'Misleading Z',causes:['arg'],clock:'work'},
    {id:'p',kind:'receipt',at:1320,effective:1320,actor:'Misleading A',causes:[],clock:'work'},
    {id:'seal',kind:'seal',at:1320,effective:1320,actor:'Misleading Z',causes:['p'],clock:'work'},
    {id:'d',kind:'decision',at:1352,effective:1320,actor:'Misleading A',causes:['p','seal'],clock:'work',state:'blocked',
      inputs:{P:{required:true,available:true,admitted:true,consumed:false},R:{required:true,available:false,admitted:false,consumed:false}}},
  ];
  const answer = {question,confirmed,facts,inputs:[{id:'arg',at:1280}],calendar:{day:'2026-03-06',zone:'America/New_York',readerZone:'Australia/Sydney'},relations:[
    {event:'s',from:'work@1',type:'owner',to:'team-b',actor:'Beta'},
    {event:'p',from:'receipt@1',type:'owner',to:'team-a',actor:'Alpha'},
    {event:'seal',from:'decision@1',type:'owner',to:'team-b',actor:'Beta'},
    {event:'d',from:'decision@1',type:'owner',to:'team-a',actor:'Alpha'},
    {event:'s',from:'result@1',type:'producer',to:'work@1'},
    {event:'s',from:'work@1',type:'part',to:'compute@1'},
    {event:'s',from:'compute@1',type:'part',to:'cpu@1'},
  ]};
  return {format:'multiverse.g7-flow/3',answer,diagnosis:{question,confirmed,state:'blocked',evidence:['p','seal'],mechanism:[],durations:null},nextVisit:{question,focus:'d',camera:'top-down',perspective:'timeline',pinned:false}};
}
function freeze(x:any):any { if(x && typeof x==='object') {Object.values(x).forEach(freeze);Object.freeze(x);} return x; }

test('adapter retains exact public shape, supplied input use, source order and both dates',()=>{
  const x=freeze(example()); const r=project(x);
  assert.deepEqual(Object.keys(r).sort(),['format','scene']);
  assert.deepEqual(Object.keys(r.scene).sort(),['camera','confirmed','focus','lanes','perspective','pinned','question','state']);
  assert.deepEqual(r.scene.lanes.map((n:any)=>n.id),['s','p','seal','d']);
  assert.equal(r.scene.lanes[3].local,'2026-03-06T17:32');
  assert.equal(r.scene.lanes[3].reader,'2026-03-07T09:32');
  assert.equal(r.scene.lanes[3].inputs.P.consumed,false);
});
test('responsibility follows the typed owner, not actor labels, and keeps timeline intact',()=>{
  const x=example(), before=project(x); x.nextVisit.perspective='responsibility';
  assert.deepEqual(project(x).scene.lanes.map((n:any)=>n.id),['p','d','s','seal']);
  x.answer.relations[0].actor='Aardvark';
  assert.equal(project(x).scene.lanes[0].id,'s');
  x.nextVisit.perspective='timeline'; assert.deepEqual(project(x),before);
  x.answer.relations=x.answer.relations.filter(r=>!(r.event==='s' && r.type==='owner'));
  const groups=responsibilityGroups(x.answer);
  assert.deepEqual(groups.find((g:any)=>g.status==='unknown').eventIds,['s']);
  assert.ok(!JSON.stringify(groups).includes('Misleading'));
});
test('ambiguous owner remains an explicit gap, and hidden relationships disclose nothing',()=>{
  const x=example();
  x.answer.relations.push({event:'s',from:'work@1',type:'owner',to:'team-c',actor:'Gamma'});
  assert.equal(responsibilityGroups(x.answer).find((g:any)=>g.eventIds.includes('s')).status,'ambiguous');
  const before=buildPresentation(x);
  x.answer.relations.push({event:'private-packet',from:'private',type:'owner',to:'secret',actor:'Secret'});
  assert.deepEqual(buildPresentation(x),before);
});
test('all cameras share claims and text, geometry changes only coordinates',()=>{
  const x=freeze(example()); const top=buildPresentation(x);
  const iso=buildPresentation({...x,nextVisit:{...x.nextVisit,camera:'isometric'}});
  const text=buildPresentation({...x,nextVisit:{...x.nextVisit,camera:'text'}});
  assert.deepEqual(top.readingOrder,iso.readingOrder);assert.deepEqual(iso.readingOrder,text.readingOrder);
  assert.deepEqual(top.edges,iso.edges); assert.equal(renderText(top),renderText(iso));assert.equal(renderText(top),renderText(text));
  assert.notDeepEqual(top.nodes.map((n:any)=>n.position),iso.nodes.map((n:any)=>n.position));
  assert.match(renderText(top),/P.*required.*available.*admitted.*unused/);
  assert.equal(top.selection,'d'); assert.equal(top.nodes[0].effective,1310);
});
test('business lanes keep streaming and batch order, actual seal, and supported dependencies',()=>{
  const x=example(); const lanes=buildLanes(x.answer,[
    {id:'stream',label:'Streaming',mode:'streaming',eventIds:['p','s','hidden']},
    {id:'batch',label:'Batch',mode:'batch',eventIds:['d','seal']},
  ]);
  assert.deepEqual(lanes.map((l:any)=>l.eventIds),[['s','p'],['seal','d']]);
  assert.equal(lanes[1].sealed,true);assert.equal(lanes[0].sealed,false);
  const p=buildPresentation(x); assert.ok(p.edges.some((e:any)=>e.from==='p'&&e.to==='d'));
  assert.ok(p.edges.some((e:any)=>e.from==='arg'&&e.to==='s'));
});
test('systems drill-down follows a producer and nested parts without moving selection',()=>{
  const x=freeze(example());
  const s=inspectSystems(x.answer,'s',['result@1','work@1','compute@1','cpu@1']);
  assert.deepEqual(s.path,['result@1','work@1','compute@1','cpu@1']);assert.equal(s.gaps.length,0);
  assert.equal(s.anchor,'s');assert.equal(s.current,'cpu@1');
  const bad=inspectSystems(x.answer,'s',['result@1','cpu@1']);
  assert.deepEqual(bad.path,['result@1']);assert.ok(bad.gaps.length);
  const unknown=inspectSystems(x.answer,'private-packet'); assert.equal(unknown.nodes.length,0);
  assert.ok(!JSON.stringify(unknown).includes('Secret'));
});
test('catalogue labels do not become typed relationships; exact pinned inspection remains possible',()=>{
  const q={subject:'catalog@2/a',trial:null,branch:null,role:'record',position:null,effective:null,known:null};
  const a={question:q,confirmed:null,publications:[{format:'multiverse.model/1',id:'catalog',revision:'2',owner:'Publisher',items:[{id:'a',title:'Anchor'},{id:'b',title:'Worker'}],links:[{from:'a',label:'producer',kind:'relation',to:{model:'catalog',revision:'2',item:'b'}}]}]};
  const s=inspectSystems(a,'catalog@2/a',['catalog@2/a','catalog@2/b']);
  const p=buildPresentation({format:'multiverse.g7-flow/3',answer:a,diagnosis:{question:q,confirmed:null,state:'unresolved'},nextVisit:{question:q,focus:'catalog@2/a',camera:'text',perspective:'systems',pinned:false}});
  assert.equal(p.position.status,'static-inspection');assert.match(renderText(p),/typed owner, producer and part/);
  assert.equal(s.current,'catalog@2/b');assert.ok(s.gaps.some((g:any)=>g.code==='typed-relations-unavailable'));
  assert.equal(s.edges[0].type,'descriptive');assert.equal(responsibilityGroups(a).length,0);
  assert.ok(inspectSystems(a,'catalog@3/a').gaps.length);
});
test('missing mapping, confirmed wait, historical pin and unknown freshness remain distinct',()=>{
  const x:any=example();delete x.answer.calendar;
  const p=buildPresentation(x);assert.equal(p.nodes[0].local,null);assert.match(renderText(p),/mapping unavailable/);
  x.diagnosis.state='waiting';x.answer.facts[3].state='waiting';
  assert.equal(buildPresentation(x).position.status,'confirmed-wait');
  assert.equal(buildPresentation(x,{freshness:'unknown'}).position.status,'unconfirmed-latest');
  x.nextVisit.pinned=true;assert.equal(buildPresentation(x,{freshness:'unknown'}).position.status,'historical-pin');
});
test('refuse wrong format, crossed diagnosis, confirmation or visit, duplicate facts and unsupported camera',()=>{
  assert.throws(()=>project({...example(),format:'multiverse.g7-flow/2'}));
  for(const which of ['diagnosis','nextVisit']) {const x:any=example();x[which]={...x[which],question:{...x.answer.question,trial:'elsewhere'}};assert.throws(()=>project(x));}
  const x=example();x.diagnosis.confirmed={through:1359,complete:true};assert.throws(()=>project(x));
  const y=example();y.answer.facts.push(y.answer.facts[0]);assert.throws(()=>project(y));
  const z=example();z.nextVisit.camera='secret';assert.throws(()=>project(z));
});

test('two owner nodes with the same actor form one stable responsibility group',()=>{
  const x=example();x.answer.relations[0].actor='Alpha';x.answer.relations[0].to='z-owner';
  x.nextVisit.perspective='responsibility';
  assert.deepEqual(project(x).scene.lanes.map((n:any)=>n.id),['s','p','d','seal']);
  const g=responsibilityGroups(x.answer).find((g:any)=>g.owner==='Alpha');
  assert.deepEqual(g.eventIds,['s','p','d']);
});
test('restricted formed/blocked sources produce identical full presentation bytes and counts',()=>{
  function restricted(hiddenState:string) {
    // A small independent provider substitute: only explicitly permitted IDs leave.
    const x:any=example();const history=[...x.answer.facts,{id:'hidden',kind:'packet',actor:'Secret',state:hiddenState,at:1352,causes:[]}];
    x.answer.facts=history.filter(f=>f.id==='p');x.answer.inputs=[];
    x.answer.relations=x.answer.relations.filter((r:any)=>r.event==='p');
    x.diagnosis.state='unresolved';x.diagnosis.evidence=[];x.nextVisit.focus='p';
    return x;
  }
  for(const camera of ['text','top-down','isometric'])for(const perspective of ['timeline','systems','responsibility']) {
    const a=restricted('formed'),b=restricted('blocked');
    Object.assign(a.nextVisit,{camera,perspective});Object.assign(b.nextVisit,{camera,perspective});
    assert.deepEqual(project(a),project(b));assert.deepEqual(buildPresentation(a),buildPresentation(b));
    assert.equal(renderText(buildPresentation(a)),renderText(buildPresentation(b)));
  }
});
test('drill-down detects cycles, missing part and missing catalogue revisions without fabricated edges',()=>{
  const x=example();x.answer.relations.push({event:'s',from:'cpu@1',type:'part',to:'work@1'});
  assert.ok(inspectSystems(x.answer,'s',['result@1','work@1','compute@1','cpu@1','work@1']).gaps.some((g:any)=>g.code==='cycle'));
  x.answer.relations=x.answer.relations.filter(r=>r.type!=='part');
  assert.ok(inspectSystems(x.answer,'s').gaps.some((g:any)=>g.code==='parts-unavailable'));
});
test('scene mutation cannot mutate original answer, visit or other renderings',()=>{
  const x=example(),before=structuredClone(x);const p=buildPresentation(x);
  p.nodes[3].inputs.P.consumed=true;p.scene.question.subject='changed';p.relations[0].actor='Changed';
  assert.deepEqual(x,before);assert.equal(project(x).scene.lanes[3].inputs.P.consumed,false);
});

test('player geometry supplies every dependency endpoint and per-decision state',()=>{
  const x=example(),p=buildPresentation(x,{systems:{anchor:'s',path:['result@1','work@1','compute@1']}});
  const all=[...p.nodes,...p.inputNodes];
  for(const e of p.edges)for(const id of [e.from,e.to])assert.ok(all.find((n:any)=>n.id===id)?.position);
  assert.equal(p.nodes.find((n:any)=>n.id==='d').state,'blocked');
  assert.equal(p.nodes[0].at,1320);assert.equal(p.nodes[0].clock,'work');
  assert.ok(p.systems.geometry.nodes.every((n:any)=>Number.isFinite(n.position.x)));
  assert.equal(p.systems.geometry.nodes.find((n:any)=>n.id==='compute@1').selected,true);
  assert.equal(p.selection,'d');
});
test('private lane and unknown-path inputs produce no hidden labels or empty lanes',()=>{
  const x=example();
  const base=buildPresentation(x);
  const p=buildPresentation(x,{lanes:[{id:'secret',label:'Secret packet',mode:'batch',eventIds:['hidden']}]});
  assert.ok(!JSON.stringify(p).includes('Secret packet'));
  assert.deepEqual(base.readingOrder,p.readingOrder);
  const missing=inspectSystems(x.answer,'s',['private-root']);
  assert.ok(!JSON.stringify(missing).includes('private-root'));
});
