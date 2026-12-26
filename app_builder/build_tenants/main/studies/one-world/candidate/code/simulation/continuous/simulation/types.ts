export type Pin = {id:string;at:number;actor?:string;source?:string;type?:string;target?:string}
export type Calendar = {id:string;day:string;zone:string;deadline:string;readerZone:string}
export type Channel = {kind:string;node:string;owner:string;actor:string;clock:string;source:string;visible:string[]}
export type Protocol = {
 type:'inbox/1';operation:string;links:{from:string;type:string;to:string}[];
 args:Record<string,string>;argumentOrder:string[];supplied:string;derived:string;
 needs:Record<string,string>;bindings:Record<string,string>;scope:string;
 policy:{id:string;mode:'seal'|'wait';required:string[]};channels:Record<string,Channel>;
 roles:string[];clocks:Record<string,string>;calendar:Calendar;pins:Pin[]
}
export type Command = {type:'run';actor:string;source:string} | Correction
export type Correction = {type:'correct';at:number;source:string;target:string}
export type InputState = {required:boolean;available:boolean;admitted:boolean;consumed:boolean}
export type Event = {
 id:string;kind:string;subject:string;branch:string;order:number;clock:string;actor:string;source:string;
 at:number;effective:number;causes:string[];visible:string[];known?:Record<string,number|null>;
 call?:string;role?:string;roles?:string[];scope?:string;rule?:string;inputs?:Record<string,InputState>;
 state?:'blocked'|'waiting'|'ready';target?:string
}
export type Plan = {
 trial:string;branch:string;subject:string;calendar:Calendar;cutoff:number;clocks:Record<string,string>;
 mappings:Record<string,string>;unit:string;rule:string;roles:string[];protocol:Protocol;
 stack:string;weights:Record<string,unknown>;bindings:Record<string,string>;needs:Record<string,string>;
 calls:{id:string;definition:string;args:Record<string,string>}[];references:{id:string;path:string[];call:string}[];
 pins:Pin[];start:number;compute:number;record:number;deliver:number|null;through:number;
 queue:{clock:string;unit:string;source:string;restore:number};costMinutes:number;
 provenance?:{source:string;detail:string}[]
}
export type History = {
 trial:string;branch:string;subject:string;rule?:string;calendar?:Calendar;clocks:Record<string,string>;
 through:number;inputs:Pin[];events:Event[];protocol:Protocol|{type:'observed/1'};
 complete:boolean;roles:string[];costMinutes?:number;commands?:Command[];queue?:Plan['queue'];
 provenance?:{source:string;detail:string}[]
}
export type RunState = {plan:Plan;commands:Command[];history:History;done:boolean}
export type SimulationInput = {format:string;plan:Plan;commands:Command[]}
export const format = 'multiverse.g7-flow/3'
export const copy = <T>(value:T):T => structuredClone(value)
export function requireThat(ok:unknown,message:string):asserts ok {if(!ok)throw Error(message)}
export function integer(n:unknown){return Number.isSafeInteger(n)&&Number(n)>=0}
export function text(s:unknown){return typeof s==='string'&&s.length>0}
export function equal(a:unknown,b:unknown):boolean {
 if(a===b)return true
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return false
 if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>equal(v,b[i]))
 const x=a as Record<string,unknown>,y=b as Record<string,unknown>
 return Object.keys(x).length===Object.keys(y).length&&Object.keys(x).every(k=>Object.hasOwn(y,k)&&equal(x[k],y[k]))
}
