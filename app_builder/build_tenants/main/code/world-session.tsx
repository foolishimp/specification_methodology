import {bindingIssue,caption,defaultKind,describe,evaluateWorld,kinds,makeNode,ports,validateFields,
  type World,type WorldNode,type Kind} from './world.ts'

export type Point={x:number;y:number}
export type Camera=Point&{zoom:number}
export type Size={width:number;height:number}
type Layer='entities'|'algorithms'|'simulation'
type Mode='add'|'edit'|'title'|'link'|'remove'
type Fields={name:string;purpose:string;verb:string;to:string}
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
  | {type:'change';node?:Partial<Pick<WorldNode,'name'|'source'|'claim'|'basis'|'at'>>;fields?:Partial<Fields>}
  | {type:'kind';kind:Kind}
  | {type:'parameter';key:string;value:string}
  | {type:'bind';index:number;id:string}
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
export const title=(n:WorldNode)=>n.name.trim()||'Untitled '+describe(n.kind).label.toLowerCase()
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
const locate=(id:string)=>({id:'world-'+id})
export function update(w:World,s:Scene,m:Msg,locked:boolean):Transition{
  const d=s.editor,chosen=current(w,s)
  const stop={playing:false,tick:s.tick+1}
  const reset={...stop,cursor:0}
  const change=(world:World,next:Partial<Scene>):Transition=>locked?[s]:[{...s,...next},{type:'replace',world}]
  const error=(text:string):Transition=>d?[{...s,editor:{...d,error:text},focus:locate('error')}]:[s]
  if(d&&!['cancel','discard','stay','change','kind','parameter','bind','apply'].includes(m.type))return [s]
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
      const n=m.mode==='add'?{...makeNode(defaultKind,m.id!),...position(w)}:chosen??makeNode(defaultKind,'draft')
      if(!chosen&&!['add','title'].includes(m.mode))return [s]
      return [{...s,...stop,listing:false,editor:{node:n,mode:m.mode,name:w.name,purpose:w.purpose,verb:'',to:'',
        dirty:false,warning:false}}]
    }
    case 'kind':{
      if(!d||d.mode!=='add'||!kinds().includes(m.kind))return [s]
      const n=d.node
      const node={...makeNode(m.kind,n.id),x:n.x,y:n.y,name:n.name,claim:n.claim,source:n.source,at:n.at}
      return [{...s,editor:{...d,node,dirty:true,error:undefined}}]
    }
    case 'parameter':{
      if(!d||!describe(d.node.kind).fields.some(f=>f.key===m.key))return [s]
      const node={...d.node,params:{...d.node.params,[m.key]:m.value}}
      return [{...s,editor:{...d,node,dirty:true,error:undefined}}]
    }
    case 'bind':{
      if(!d||!ports(d.node.kind)[m.index])return [s]
      if(m.id){
        const source=w.nodes.find(n=>n.id===m.id)
        if(!source||source.id===d.node.id)return error('Choose another source on this canvas.')
        const issue=bindingIssue(d.node,m.index,source)
        if(issue)return error(title(d.node)+' ← '+title(source)+' · '+issue+' The input is unchanged.')
      }
      const inputs=[...d.node.inputs]
      inputs[m.index]=m.id
      return [{...s,editor:{...d,node:{...d.node,inputs},dirty:true,error:undefined}}]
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
      const node={...d.node,name:d.node.name.trim(),source:d.node.source.trim(),claim:d.node.claim.trim()}
      const issue=validateFields(node)
      if(issue)return error(issue)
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

export function summary(n:WorldNode){
  if(n.basis==='unknown')return 'Value unknown'
  const text=caption(n)
  return text===title(n)&&op(n)?describe(n.kind).meaning:text
}
