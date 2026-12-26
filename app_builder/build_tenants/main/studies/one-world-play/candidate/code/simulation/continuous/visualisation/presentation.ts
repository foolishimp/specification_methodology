import { copy, lane, permittedRelations, project, readAnswer, readProjection, responsibilityGroups } from './model.ts';
import type { Answer, Camera, Gap, Lane, ProjectionInput } from './model.ts';
import { inspectSystems } from './systems.ts';
export type LaneSpec = {id:string;label:string;mode:'events'|'streaming'|'batch';eventIds:string[]};
export type BusinessLane = LaneSpec & {sealed:boolean};
export type PresentationOptions = {freshness?:'confirmed'|'unknown';lanes?:LaneSpec[];systems?:{anchor:string;path?:string[]}};
export type Point = {x:number;y:number;z:number};
export type SceneNode = Lane & {at:number;clock:string|null;state:string|null;effective:number|null;known:number|null;source:string|null;position:Point;readingIndex:number;selected:boolean};
export type Dependency = {from:string;to:string;type:'cause';source:'event'|'input'};

/** Caller lane declarations describe presentation only, never a domain rule. */
export function buildLanes(value:unknown,specs:LaneSpec[]=[]):BusinessLane[] {
  const a=readAnswer(value),facts=a.facts??[],seen=new Set<string>(),lanes:BusinessLane[]=[];
  const declared=specs.length?specs:[{id:'events',label:'Events',mode:'events' as const,eventIds:facts.map(f=>f.id)}];
  const laneIds=new Set<string>();
  for(const s of declared) {
    if(!s.id||laneIds.has(s.id)||!s.label||!['events','streaming','batch'].includes(s.mode)||!Array.isArray(s.eventIds))throw Error('Invalid business lane');
    laneIds.add(s.id);
    const requested=new Set(s.eventIds),members=facts.filter(f=>requested.has(f.id)&&!seen.has(f.id));
    if(!members.length)continue; // No hidden-only lane label, count or gap.
    members.forEach(f=>seen.add(f.id));
    lanes.push({id:s.id,label:s.label,mode:s.mode,eventIds:members.map(f=>f.id),sealed:members.some(f=>f.kind==='seal')});
  }
  const rest=facts.filter(f=>!seen.has(f.id));
  if(rest.length)lanes.push({id:'unassigned',label:'Other permitted events',mode:'events',eventIds:rest.map(f=>f.id),sealed:rest.some(f=>f.kind==='seal')});
  return lanes;
}
function point(camera:Camera,column:number,row:number):Point {
  const x=column*240,y=row*96;
  return camera==='isometric'?{x:x-y,y:(x+y)/2,z:0}:{x,y,z:0};
}
function position(input:ProjectionInput,freshness:'confirmed'|'unknown') {
  return {status:input.answer.confirmed===null?'static-inspection':input.nextVisit.pinned?'historical-pin':freshness==='unknown'?'unconfirmed-latest':input.diagnosis.state==='waiting'?'confirmed-wait':'confirmed',through:input.answer.confirmed?.through??null,complete:input.answer.confirmed?.complete??null,freshness};
}
function dependencies(a:Answer):{edges:Dependency[];gaps:Gap[]} {
  const facts=a.facts??[],ids=new Set(facts.map(f=>f.id)),inputs=new Set((a.inputs??[]).map(i=>i.id)),edges:Dependency[]=[],gaps:Gap[]=[];
  for(const f of facts) {
    let missing=false;
    for(const id of f.causes)if(ids.has(id)||inputs.has(id))edges.push({from:id,to:f.id,type:'cause',source:ids.has(id)?'event':'input'});else missing=true;
    if(missing)gaps.push({code:'cause-unavailable',event:f.id,message:'A cited cause has no permitted endpoint'});
  }
  return {edges,gaps};
}
export function buildPresentation(value:unknown,options:PresentationOptions={}) {
  const input=readProjection(value),{answer:a,nextVisit:v}=input;
  const freshness=options.freshness??'confirmed';
  if(!['confirmed','unknown'].includes(freshness))throw Error('Invalid freshness');
  const scene=project(input).scene,groups=responsibilityGroups(a),businessLanes=buildLanes(a,options.lanes);
  const facts=a.facts??[],byId=new Map(facts.map(f=>[f.id,f]));
  const groupsForLayout=v.perspective==='responsibility'?groups.map(g=>g.eventIds):businessLanes.map(l=>l.eventIds);
  const nodes:SceneNode[]=scene.lanes.map((l,i)=>{
    const f=byId.get(l.id)!, column=Math.max(0,groupsForLayout.findIndex(g=>g.includes(l.id)));
    return {...copy(l),at:f.at,clock:f.clock??null,state:f.state??null,effective:f.effective??null,known:f.known??null,source:f.source??null,position:point(v.camera,column,i),readingIndex:i,selected:l.id===v.focus};
  });
  const {edges,gaps}=dependencies(a);
  for(const g of groups)if(g.status!=='known')for(const event of g.eventIds)gaps.push({code:`owner-${g.status}`,event,message:`Owner relationship ${g.status}`});
  if(facts.length&&!a.calendar)gaps.push({code:'mapping-unavailable',message:'Calendar mapping unavailable'});
  const inspected=options.systems?inspectSystems(a,options.systems.anchor,options.systems.path):v.perspective==='systems'?inspectSystems(a,v.focus):null;
  const system=inspected?{...inspected,geometry:{nodes:inspected.nodes.map((n,i)=>({...n,position:point(v.camera,i,0),selected:n.id===inspected.current})),edges:copy(inspected.edges)}}:null;
  return {scene,selection:v.focus,position:position(input,freshness),readingOrder:nodes.map(n=>n.id),nodes,edges,
    // Inputs are permitted endpoints, not inferred work or costs.
    inputNodes:(a.inputs??[]).map((input,i)=>({id:input.id,position:point(v.camera,i,-1)})),timeline:facts.map(f=>lane(a,f)),responsibility:groups,businessLanes,
    relations:permittedRelations(a),systems:system,gaps:[...gaps,...(system?.gaps??[])],
    catalogueGap:a.gap===undefined?null:copy(a.gap)};
}
export type Presentation = ReturnType<typeof buildPresentation>;
function flag(name:string,value:boolean):string{return value?name:`not ${name}`;}
/** Plain text, not HTML. Consumers must use text nodes or escape for their UI. */
export function renderText(p:Presentation):string {
  const q=p.scene.question;
  const lines=[`${q.subject} | trial ${q.trial??'none'} | branch ${q.branch??'none'} | standpoint ${q.role}`,
    `Selected ${p.selection}; effective ${q.effective??'unknown'}; knowledge ${q.known??'unknown'}`,
    `${p.position.status}; confirmed through ${p.position.through??'none'}; coverage ${p.position.complete===null?'not applicable':p.position.complete?'complete':'partial'}; freshness ${p.position.freshness}`,
    `State: ${p.scene.state}`];
  for(const n of p.nodes) {
    lines.push(`${n.readingIndex+1}. ${n.id}: ${n.kind}; state ${n.state??'not supplied'}; actor ${n.actor}; ${n.local??'local mapping unavailable'} / ${n.reader??'reader mapping unavailable'}; occurrence ${n.at} (${n.clock??'clock unavailable'}); effective ${n.effective??'unknown'}; known ${n.known??'unknown'}; source ${n.source??'unavailable'}; causes ${n.causes.join(', ')||'none supplied'}`);
    for(const [role,use] of Object.entries(n.inputs??{}))lines.push(`   ${role}: ${flag('required',use.required)}, ${flag('available',use.available)}, ${flag('admitted',use.admitted)}, ${use.consumed?'consumed':'unused'}`);
  }
  for(const l of p.businessLanes)lines.push(`Lane ${l.label} (${l.mode}${l.sealed?', seal recorded':''}): ${l.eventIds.join(', ')}`);
  for(const g of p.responsibility)lines.push(`Owner ${g.owner??g.status}${g.ownerIds.length?` [${g.ownerIds.join(', ')}]`:''}: ${g.eventIds.join(', ')}`);
  if(p.systems) {
    lines.push(`Systems anchor ${p.systems.anchor}; path ${p.systems.path.join(' → ')||'unavailable'}`);
    for(const n of p.systems.nodes)lines.push(`System ${n.id}: ${n.label}`);
    for(const e of p.systems.edges)lines.push(`${e.from} — ${e.label} (${e.type}) → ${e.to}`);
  }
  for(const g of p.gaps)lines.push(`Gap${g.event?` at ${g.event}`:''}: ${g.message}`);
  if(p.catalogueGap!==null)lines.push(`Pinned inspection gap: ${JSON.stringify(p.catalogueGap)}`);
  return lines.join('\n');
}
