import {useLayoutEffect, useReducer} from 'react'
import {examples} from './examples.ts'
import {exportJSON, importJSON, load, save} from './storage.ts'
import {dirty, initial, transition, type Command, type Dispatch} from './host.ts'

export type Boundary={onExit:()=>void,onDirty:(unsaved:boolean)=>void}

// Browser-only interpreter. Never look up by an untrusted selector or reactivate a command on focus.
function interpret(c:Command,send:Dispatch,onExit:Boundary['onExit']){
  switch(c.kind){
    case 'load':return send({type:'loaded',shelf:load(examples),restore:c.restore})
    case 'save':return send({type:'receipt',command:c,receipt:save(c.project,c.previous,undefined,c.sharing)})
    case 'import':return send({type:'receipt',command:c,receipt:importJSON(c.text,examples)})
    case 'exit':return queueMicrotask(onExit)
    case 'identity':return send({type:'created',id:crypto.randomUUID()})
    case 'starter':return send({type:'started',starter:c.starter,id:crypto.randomUUID(),shelf:load(examples)})
    case 'modal':return document.querySelector<HTMLDialogElement>('.pv dialog.pv-dialog')?.showModal()
    case 'focus':{
      const targets=Array.from(document.querySelectorAll<HTMLElement>('.pv [data-place]'))
      const target=targets.find(el=>el.dataset.place===c.place)??targets.find(el=>el.dataset.place==='location')
      const list=document.getElementById('project-list')
      if(c.scrollY!==undefined&&list)list.scrollTop=c.scrollY
      target?.focus({preventScroll:true})
      target?.scrollIntoView({block:c.place==='evidence'?'start':'nearest',inline:'nearest'})
      if(target instanceof HTMLInputElement)target.select()
      return
    }
    case 'capture':return document.getElementById('project-map')?.setPointerCapture(c.pointer)
    case 'pick':{
      const input=document.getElementById('project-file') as HTMLInputElement
      input.value=''
      input.click()
      return
    }
    case 'read':
      c.file.text().then(text=>send({type:'read',id:c.id,text}),()=>send({type:'error',id:c.id,error:'This file could not be read. Choose another JSON file.'}))
      return
    case 'download':{
      try{
        const link=document.createElement('a')
        link.href=URL.createObjectURL(new Blob([exportJSON(c.data)],{type:'application/json'}))
        link.download=c.name
        link.click()
        window.setTimeout(()=>URL.revokeObjectURL(link.href),1000)
        send({type:'downloaded',name:c.name})
      }catch{send({type:'error',error:'This copy could not be exported. Your project is still open.'})}
    }
  }
}

export function useProjects({onExit,onDirty}:Boundary){
  const [s,send]=useReducer(transition,initial)
  const isDirty=dirty(s)
  useLayoutEffect(()=>onDirty(isDirty),[isDirty,onDirty])
  useLayoutEffect(()=>{for(const command of s.commands)interpret(command,send,onExit)},[s.commands,onExit])
  const mapOpen=s.project?.view.layer==='map'&&!!s.project.members.length&&!s.project.view.query.trim()
  useLayoutEffect(()=>{
    const map=mapOpen&&document.getElementById('project-map')
    if(!map)return
    const observer=new ResizeObserver(([{contentRect:{width,height}}])=>send({type:'size',width,height}))
    observer.observe(map)
    return ()=>observer.disconnect()
  },[mapOpen])
  useLayoutEffect(()=>{
    const keydown=(e:KeyboardEvent)=>{
      if(e.defaultPrevented||s.dialog||!s.project||!(e.metaKey||e.ctrlKey)||document.querySelector('.pv dialog[open]'))return
      if(e.key.toLowerCase()==='k'&&s.project.members.length){
        e.preventDefault()
        send({type:'focus',place:'search'})
      }
      if(e.key.toLowerCase()==='s'){
        e.preventDefault()
        send({type:'save'})
      }
    }
    window.addEventListener('keydown',keydown)
    return ()=>window.removeEventListener('keydown',keydown)
  },[s.dialog,!!s.project,!!s.project?.members.length])
  return {s,send}
}
