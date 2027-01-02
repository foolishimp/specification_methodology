import type {RefObject} from 'react'
type Point={x:number,y:number}
export function magnifier(camera:Point&{k:number},bound:(value:number)=>number,
  move:(position:Point,zoom:number)=>void,ratio?:()=>number):(p:Point,q:Point,factor:number)=>void
export function useMapInput(ref:RefObject<Element>,callbacks:{
  scope?:string
  shift?:{other:string,owns:(target:EventTarget|null)=>boolean,preview:(pressed:boolean)=>void,toggle:()=>void}
  target?:(point:Point,element:EventTarget|null,scope?:string)=>string|undefined
  pinch:(from:Point,to:Point,factor:number,hit?:string,scope?:string)=>void
  wheel?:(event:WheelEvent,point:Point,kind:'pan'|'zoom',hit?:string,scope?:string)=>void
  busy?:()=>boolean
  cancel?:()=>void
  middle?:boolean
  preference?:'mouse'|'trackpad'|'auto'
},enabled?:boolean):void
