/** The bounded v3 data interface; none of these declarations owns occurrences. */
export type Link={from:string,type:string,to:string,role?:string}
export type Policy={mode:'seal'|'wait',required:string[]}
export type Publication={id:string,owner:string,unit:string,definitions:string[],links:Link[],policies?:Record<string,Policy>}
export type Catalogue={format:'multiverse.model/1',id:string,revision:string,owner:string,
  items:{id:string,[key:string]:unknown}[],links:unknown[],[key:string]:unknown}
export type Pin={id:string,at:number,actor:string,source:string}
export type Call={id:string,definition:string}
export type Reference={id:string,path:string[],call:string}
export type Calendar={id:string,day:string,zone:string,deadline:string,readerZone:string}
export type Channel={kind:string,node:string,clock:string,source:string,visible:string[]}
export type BoundChannel=Channel & {owner:string,actor:string}
export type Application={id:string,stack:string,unit:string,weights:{id:string,latency:number,cost:number},
  bindings:Record<string,string>,calls:Call[],references:Reference[],calendar:Calendar,
  clocks:Record<string,string>,mappings:Record<string,string>,standpoints:string[],
  rules:Record<string,string>,rule:string,actors:Record<string,string>,channels:Record<string,Channel>,
  flow:{providers:string[],decision:string,supplied:string,derived:string,inbox:string,argumentOrder:string[],subject:string}}
export type Inputs={branch:string,subject:string,through:number,queue:{clock:string,unit:string,source:string},
  pins:Pin[],run:string,start:number,compute:number,record:number,deliver:number|null,restore:number,trial?:string}
export type CompileInput={format:string,publications:(Publication|Catalogue)[],application:Application|null,inputs:Inputs|null}
