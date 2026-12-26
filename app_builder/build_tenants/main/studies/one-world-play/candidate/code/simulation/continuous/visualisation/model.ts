import { localMinute } from '../../time.ts';

export const FORMAT = 'multiverse.g7-flow/3' as const;
export type Camera = 'top-down' | 'isometric' | 'text';
export type Perspective = 'timeline' | 'systems' | 'responsibility';
export type Question = {subject:string; trial:string|null; branch:string|null; role:string; position:number|'latest'|null; effective:number|null; known:number|null};
export type Confirmation = {through:number|null; complete:boolean};
export type InputUse = {required:boolean; available:boolean; admitted:boolean; consumed:boolean};
export type Fact = {id:string; kind:string; actor:string; at:number; effective?:number; known?:number; clock?:string; source?:string; causes:string[]; inputs?:Record<string,InputUse>; state?:string};
export type Relation = {event:string; from:string; type:string; to:string; actor?:string};
export type Catalogue = {format:string; id:string; revision:string; owner?:string; items:Array<{id:string;title?:string;[key:string]:unknown}>; links:Array<{from:string;label?:string;kind?:string;to:{model:string;revision:string;item:string}}>};
export type Answer = {question:Question; confirmed:Confirmation|null; facts?:Fact[]; relations?:Relation[]; inputs?:Array<{id:string;[key:string]:unknown}>; calendar?:{day:string;zone:string;readerZone:string}; publications?:Catalogue[]; gap?:unknown};
export type Visit = {question:Question;focus:string;camera:Camera;perspective:Perspective;pinned:boolean};
export type ProjectionInput = {format:typeof FORMAT;answer:Answer;diagnosis:{question:Question;confirmed:Confirmation|null;state:string};nextVisit:Visit};
export type Lane = {id:string;kind:string;actor:string;causes:string[];inputs?:Record<string,InputUse>;local:string|null;reader:string|null};
export type Scene = {question:Question;confirmed:Confirmation|null;camera:Camera;perspective:Perspective;focus:string;pinned:boolean;state:string;lanes:Lane[]};
export type Gap = {code:string;message:string;event?:string};

export function object(value:unknown):value is Record<string,unknown> {return value!==null && typeof value==='object' && !Array.isArray(value);}
export function copy<T>(value:T):T {return structuredClone(value);}
export function equal(a:unknown,b:unknown):boolean {
  if(a===b)return true;
  if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((x,i)=>equal(x,b[i]));
  if(!object(a)||!object(b))return false;
  const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
}
function string(value:unknown):value is string {return typeof value==='string'&&value.length>0;}
function question(value:unknown):value is Question {
  return object(value)&&string(value.subject)&&string(value.role)
    &&(value.trial===null||string(value.trial))&&(value.branch===null||string(value.branch))
    &&(value.position===null||value.position==='latest'||Number.isSafeInteger(value.position))
    &&(value.effective===null||Number.isSafeInteger(value.effective))&&(value.known===null||Number.isSafeInteger(value.known));
}
function confirmed(value:unknown):value is Confirmation {
  return object(value)&&typeof value.complete==='boolean'&&(value.through===null||Number.isSafeInteger(value.through));
}
export function readAnswer(value:unknown):Answer {
  if(!object(value)||!question(value.question))throw Error('Invalid answer binding');
  const staticQuestion=value.question.trial===null&&value.question.branch===null&&value.question.position===null&&value.question.known===null&&value.question.effective===null;
  if(staticQuestion?value.confirmed!==null:!confirmed(value.confirmed))throw Error('Invalid confirmation binding');
  if(!Array.isArray(value.facts)&&!Array.isArray(value.publications))throw Error('Expected permitted facts or publications');
  const seen=new Set<string>();
  for(const f of (value.facts??[]) as unknown[]) {
    if(!object(f)||!string(f.id)||seen.has(f.id)||!string(f.kind)||!string(f.actor)||!Number.isSafeInteger(f.at)
      ||!Array.isArray(f.causes)||!f.causes.every(string))throw Error('Invalid or duplicate permitted fact');
    seen.add(f.id);
    if(f.inputs!==undefined) {
      if(!object(f.inputs))throw Error('Invalid input use');
      for(const flags of Object.values(f.inputs))if(!object(flags)||!['required','available','admitted','consumed'].every(k=>typeof flags[k]==='boolean'))throw Error('Invalid input use flags');
    }
  }
  if(value.relations!==undefined&&!Array.isArray(value.relations))throw Error('Invalid relations');
  if(value.inputs!==undefined&&(!Array.isArray(value.inputs)||!value.inputs.every(i=>object(i)&&string(i.id))))throw Error('Invalid inputs');
  if(Array.isArray(value.publications))for(const p of value.publications) {
    if(!object(p)||!string(p.id)||!string(p.revision)||!Array.isArray(p.items)||!Array.isArray(p.links))throw Error('Invalid pinned catalogue');
  }
  return value as unknown as Answer;
}
export function readProjection(value:unknown):ProjectionInput {
  if(!object(value)||value.format!==FORMAT)throw Error('Unsupported projection format');
  const a=readAnswer(value.answer), d=value.diagnosis, v=value.nextVisit;
  if(!object(d)||!object(v)||!equal(d.question,a.question)||!equal(d.confirmed,a.confirmed)||!equal(v.question,a.question))throw Error('Crossed question or confirmation');
  if(!string(d.state)||!string(v.focus)||typeof v.pinned!=='boolean'
    ||!['top-down','isometric','text'].includes(v.camera as string)
    ||!['timeline','systems','responsibility'].includes(v.perspective as string))throw Error('Invalid visit or diagnosis');
  return value as unknown as ProjectionInput;
}
// Only a permitted event can authorize a relation. Orphan relations do not even
// contribute to gap counts. No actor label is interpreted as a graph edge.
export function permittedRelations(a:Answer):Relation[] {
  const ids=new Set((a.facts??[]).map(f=>f.id));
  return (a.relations??[]).filter(r=>object(r)&&ids.has(r.event)&&string(r.from)&&string(r.to)&&string(r.type)).map(copy);
}
export function dates(a:Answer,f:Fact):{local:string|null;reader:string|null} {
  if(!a.calendar)return {local:null,reader:null};
  const {day,zone,readerZone}=a.calendar;
  // The v3 answer calendar declares the UTC-minute coordinate (CONTRACT/TIME).
  // No fallback to a system zone, current date or guessed clock is allowed.
  return {local:localMinute(day,f.at,zone),reader:localMinute(day,f.at,readerZone)};
}
export function lane(a:Answer,f:Fact):Lane {
  return {id:f.id,kind:f.kind,actor:f.actor,causes:copy(f.causes),
    ...(f.inputs?{inputs:copy(f.inputs)}:{}),...dates(a,f)};
}
export type ResponsibilityGroup = {owner:string|null;ownerId:string|null;ownerIds:string[];status:'known'|'unknown'|'ambiguous';eventIds:string[]};
export function responsibilityGroups(value:unknown):ResponsibilityGroup[] {
  const a=readAnswer(value), relations=permittedRelations(a), groups:ResponsibilityGroup[]=[];
  for(const f of a.facts??[]) {
    const owners=relations.filter(r=>r.event===f.id&&r.type==='owner');
    const unique=[...new Map(owners.map(r=>[JSON.stringify([r.to,r.actor]),r])).values()];
    const status=unique.length>1?'ambiguous':unique.length===1&&string(unique[0].actor)?'known':'unknown';
    const owner=status==='known'?unique[0].actor!:null, ownerId=status==='known'?unique[0].to:null;
    let group=groups.find(g=>g.status===status&&g.owner===owner);
    if(!group){group={owner,ownerId,ownerIds:ownerId?[ownerId]:[],status,eventIds:[]};groups.push(group);}
    if(ownerId&&!group.ownerIds.includes(ownerId))group.ownerIds.push(ownerId);
    group.ownerId=group.ownerIds.length===1?group.ownerIds[0]:null;
    group.eventIds.push(f.id);
  }
  return groups.sort((a,b)=>a.owner===null?(b.owner===null?0:1):b.owner===null?-1:a.owner.localeCompare(b.owner));
}
export function project(value:unknown):{format:typeof FORMAT;scene:Scene} {
  const {answer:a,diagnosis:d,nextVisit:v}=readProjection(value);
  const facts=a.facts??[], byId=new Map(facts.map(f=>[f.id,f]));
  const ordered=v.perspective==='responsibility'?responsibilityGroups(a).flatMap(g=>g.eventIds.map(id=>byId.get(id)!)):facts;
  return {format:FORMAT,scene:{question:copy(a.question),confirmed:copy(a.confirmed),camera:v.camera,perspective:v.perspective,focus:v.focus,pinned:v.pinned,state:d.state,lanes:ordered.map(f=>lane(a,f))}};
}
