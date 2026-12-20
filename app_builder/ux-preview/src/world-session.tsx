import {evaluateWorld,makeNode,ports,type World,type WorldNode,type Kind} from './world.ts'

export const labels:Record<Kind,string>={
  record:'Record', quantity:'Quantity', price:'Unit price', money:'Amount', date:'Date', calendar:'Calendar',
  decision:'Human decision', multiply:'Multiply', offset:'Business days', gate:'Decision gate'
}
export type Point={x:number;y:number}
export type Camera=Point&{zoom:number}
export type Size={width:number;height:number}
type Layer='entities'|'algorithms'|'simulation'
type Mode='add'|'edit'|'title'|'link'|'remove'
type Fields={name:string;purpose:string;verb:string;to:string;scalar:string;closures:string}
type Editor=Fields&{node:WorldNode;mode:Mode;dirty:boolean;warning:boolean;error?:string}
export type Scene={
  layer:Layer;selected:string;target:string;query:string;listing:boolean;camera?:Camera
  editor?:Editor;cursor:number;playing:boolean;tick:number;focus?:{id:string};notice?:string
}
export type Msg=
  | {type:'layer';layer:Layer}
  | {type:'select';id:string;locate?:boolean;focus?:boolean}
  | {type:'query';query:string}
  | {type:'list';open:boolean}
  | {type:'move';id:string;pos:Point}
  | {type:'view';camera?:Camera}
  | {type:'editor';mode:Mode;id?:string}
  | {type:'change';node?:Partial<WorldNode>;fields?:Partial<Fields>}
  | {type:'kind';kind:Kind}
  | {type:'cancel'|'apply'|'discard'|'stay'}
  | {type:'output';id:string}
  | {type:'unlink';index:number}
  | {type:'target';id:string}
  | {type:'play'|'exit'}
  | {type:'seek';cursor:number}
  | {type:'tick';token:number}
export type Send=(msg:Msg)=>void
export type Tools={w:World;s:Scene;send:Send;locked:boolean}
type Command={type:'replace';world:World}|{type:'exit'}
type Transition=[Scene,Command?]
export const title=(n:WorldNode)=>n.name.trim()||'Untitled '+labels[n.kind].toLowerCase()
export const current=(w:World,s:Scene)=>w.nodes.find(n=>n.id===s.selected)
export const traceOf=(w:World,s:Scene)=>evaluateWorld(w,s.target?[s.target]:w.outputs)
export const initial=(w:World):Scene=>({
  layer:'entities',selected:w.outputs[0]??w.nodes[0]?.id??'',query:'',listing:false,target:'',
  playing:false,cursor:0,tick:0
})
export const bound=(v:number,low:number,high:number)=>Math.max(low,Math.min(high,v))
const position=(w:World)=>{
  for(let i=0;;i++){
    const x=165+Math.floor(i/3)*320,y=116+(i%3)*176
    if(w.nodes.every(n=>Math.abs(n.x-x)>218||Math.abs(n.y-y)>121))return {x,y}
  }
}
const scalar=(n:WorldNode)=>n.kind==='quantity'?String(n.quantity):n.kind==='offset'?String(n.days):Math.floor(n.cents/100)+'.'+String(n.cents%100).padStart(2,'0')
const numeric=['quantity','price','money','offset']
function editorNode(d:Editor):WorldNode|string{
  const n={...d.node,name:d.node.name.trim(),source:d.node.source.trim(),unit:d.node.unit.trim(),claim:d.node.claim.trim()}
  if(n.kind==='calendar'){
    const days=d.closures.split(/[\s,]+/).filter(Boolean)
    if(days.some(v=>!/^\d{4}-\d\d-\d\d$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))
      return 'Use one valid YYYY-MM-DD date for each closure.'
    n.closed=Array.from(new Set(days))
    if(n.closed.length>366)return 'List at most 366 closures.'
  }
  if(!numeric.includes(n.kind))return n
  const text=d.scalar.trim(),v=Number(text)
  if(!text||!Number.isFinite(v)||v<0||!/^\d+(\.\d+)?$/.test(text))return 'Enter a nonnegative number. Use 0 only for a known zero.'
  if(n.kind==='quantity'){
    if((text.split('.')[1]?.length??0)>6||v>Number.MAX_SAFE_INTEGER)return 'Use up to six decimal places for the quantity.'
    n.quantity=v
  }else if(n.kind==='offset'){
    if(!Number.isInteger(v)||v<1||v>366)return 'Use a whole number from 1 to 366.'
    n.days=v
  }else{
    const [whole,fraction='']=text.split('.')
    const cents=Number(whole+fraction.padEnd(2,'0'))
    if(fraction.length>2||!Number.isSafeInteger(cents))return 'Use a USD amount with at most two decimal places.'
    n.cents=cents
  }
  return n
}
const locate=(id:string)=>({id:'world-'+id})
export function update(w:World,s:Scene,m:Msg,locked:boolean):Transition{
  const d=s.editor,chosen=current(w,s)
  const stop={playing:false,tick:s.tick+1}
  const reset={...stop,cursor:0}
  const change=(world:World,next:Partial<Scene>):Transition=>locked?[s]:[{...s,...next},{type:'replace',world}]
  const error=(text:string):Transition=>d?[{...s,editor:{...d,error:text},focus:locate('error')}]:[s]
  if(d&&!['cancel','discard','stay','change','kind','apply'].includes(m.type))return [s]
  switch(m.type){
    case 'exit':return [{...s,...stop},{type:'exit'}]
    case 'layer':return [{...s,...stop,layer:m.layer,listing:false,query:''}]
    case 'select':{
      const node=w.nodes.find(n=>n.id===m.id)
      if(!node&&m.id)return [s]
      const camera=m.locate&&node?{x:node.x,y:node.y,zoom:Math.max(1,s.camera?.zoom??1)}:s.camera
      return [{...s,selected:m.id,query:'',listing:false,camera,focus:m.focus?locate('detail'):undefined}]
    }
    case 'query':return [{...s,query:m.query,listing:true}]
    case 'list':return [{...s,listing:m.open,query:m.open?s.query:''}]
    case 'view':return [{...s,camera:m.camera}]
    case 'move':{
      if(locked||!Number.isFinite(m.pos.x)||!Number.isFinite(m.pos.y))return [s]
      return change({...w,nodes:w.nodes.map(n=>n.id===m.id?{...n,x:Math.round(m.pos.x),y:Math.round(m.pos.y)}:n)},{})
    }
    case 'editor':{
      if(locked)return [s]
      const n=m.mode==='add'?{...makeNode('quantity',m.id!),...position(w)}:chosen??makeNode('quantity','draft')
      if(!chosen&&!['add','title'].includes(m.mode))return [s]
      return [{...s,...stop,listing:false,editor:{node:n,mode:m.mode,name:w.name,purpose:w.purpose,verb:'',to:'',
        scalar:m.mode==='add'?'':scalar(n),closures:n.closed.join(', '),dirty:false,warning:false}}]
    }
    case 'kind':{
      if(!d||d.mode!=='add')return [s]
      const n=d.node
      const node={...makeNode(m.kind,n.id),x:n.x,y:n.y,name:n.name,claim:n.claim,source:n.source,at:n.at}
      return [{...s,editor:{...d,node,scalar:m.kind==='offset'?'1':'',closures:'',dirty:true,error:undefined}}]
    }
    case 'change':return d?[{...s,editor:{...d,...m.fields,node:{...d.node,...m.node},dirty:true,error:undefined}}]:[s]
    case 'stay':return d?[{...s,editor:{...d,warning:false},focus:locate(d.mode==='title'?'name':d.mode==='link'?'verb':'node-name')}]:[s]
    case 'cancel':
    case 'discard':
      if(!d)return [s]
      if(d.dirty&&m.type==='cancel')return [{...s,editor:{...d,warning:true},focus:locate('stay')}]
      return [{...s,editor:undefined,focus:locate(d.mode)}]
    case 'apply':{
      if(!d||locked||d.warning)return [s]
      const close={editor:undefined,focus:locate('detail')}
      if(d.mode==='title')return change({...w,name:d.name.trim(),purpose:d.purpose.trim()},{...close,...reset,focus:locate('title')})
      const id=d.node.id
      if(d.mode==='remove')return change({...w,
        nodes:w.nodes.filter(n=>n.id!==id).map(n=>({...n,inputs:n.inputs.map(i=>i===id?'':i)})),
        links:w.links.filter(l=>l.from!==id&&l.to!==id),outputs:w.outputs.filter(i=>i!==id)
      },{...close,...reset,selected:'',target:s.target===id?'':s.target,focus:locate('add'),notice:'Removed '+title(d.node)})
      if(d.mode==='link'){
        if(w.links.length>=128)return error('A model can have at most 128 relationships.')
        const verb=d.verb.trim()
        if(!verb||!d.to||d.to===id||!w.nodes.some(n=>n.id===d.to))return error('Name the relationship and choose another entity.')
        if(w.links.some(l=>l.from===id&&l.to===d.to&&l.verb===verb))return error('This relationship is already here.')
        return change({...w,links:[...w.links,{from:id,to:d.to,verb}]},{...close,layer:'entities'})
      }
      const node=editorNode(d)
      if(typeof node==='string')return error(node)
      if(d.mode==='add'&&(w.nodes.length>=64||w.nodes.some(n=>n.id===id)))return error('Cannot add another entity to this model.')
      const nodes=d.mode==='add'?[...w.nodes,node]:w.nodes.map(n=>n.id===id?node:n)
      return change({...w,nodes},{...close,...reset,selected:id,notice:title(node)+' updated',
        camera:d.mode==='add'?undefined:s.camera,layer:s.layer==='simulation'?'entities':s.layer})
    }
    case 'output':{
      const outputs=w.outputs.includes(m.id)?w.outputs.filter(id=>id!==m.id):[...w.outputs,m.id]
      return change({...w,outputs},{...reset,target:''})
    }
    case 'unlink':return change({...w,links:w.links.filter((_,i)=>i!==m.index)},{focus:locate('detail')})
    case 'target':return [{...s,...reset,target:m.id}]
    case 'seek':
    case 'play':
    case 'tick':{
      if(s.layer!=='simulation'||m.type==='tick'&&(!s.playing||m.token!==s.tick))return [s]
      const steps=traceOf(w,s).steps,last=steps.length
      if(!last)return [s]
      if(m.type==='play')return [{...s,...stop,cursor:s.cursor===last?0:s.cursor,playing:!s.playing}]
      const cursor=bound(m.type==='seek'?m.cursor:s.cursor+1,0,last)
      return [{...s,...stop,cursor,playing:m.type==='tick'&&cursor<last,selected:steps[cursor-1]?.id??s.selected}]
    }
  }
}

export const op=(n:WorldNode)=>ports(n.kind).length>0
