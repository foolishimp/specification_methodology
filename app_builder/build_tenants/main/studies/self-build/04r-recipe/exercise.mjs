import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import React from 'react'
import {transformSync} from 'esbuild'
import {initial,transition,dirty} from '../../../code/projects/host.ts'
import {examples} from '../../../code/projects/examples.ts'
import {Model} from '../../../code/projects/model.ts'
import {Project} from '../../../code/projects/state.ts'

const read = name => JSON.parse(readFileSync(new URL('../'+name,import.meta.url)))
const left = {key:'ArrowLeft',altKey:true,shiftKey:true,ctrlKey:false,metaKey:false,keyCode:37,
  isTrusted:true,cancelable:true,defaultPrevented:false,repeat:false,isComposing:false}

// Evaluate only the original control and the two generated JSX expressions.
// Never mount, bundle or execute the successor.
async function button(main,keys) {
  const path = 'code/projects/Projects.tsx'
  const view = readFileSync(join(main,path),'utf8')
  const seed = readFileSync(new URL('../../../'+path,import.meta.url),'utf8')
  const [jsx] = seed.match(/<button [^>]*aria-label="Back"[\s\S]*?<\/button>/g)
  const click = jsx.slice(jsx.indexOf('disabled='),jsx.indexOf('\n'))
  assert(click.includes('onClick='))
  assert(view.includes(click))
  assert(view.includes('aria-keyshortcuts={hint?.chord}'))
  assert(view.includes('standalone && ready(s) ? e=>handle(e,s,send) : undefined'))
  const [control] = view.match(/<button [^>]*aria-label="Back"[\s\S]*?<\/button>/g)
  const [area] = view.match(/<main className="pv-work"[^\n]+/)
  const {code} = transformSync(`
    export function back(project,send,React,ArrowLeft){return (${jsx})}
    export function generated(s,send,React,ArrowLeft,standalone,{handle,ready,backHint}){
      const project=s.project
      const hint=standalone ? backHint() : undefined
      return [${control}, ${area}</main>]
    }`, {loader:'tsx',format:'esm'})
  const {back,generated} = await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
  const sample = resumed(Project.parse(read('02-model/project.json')),Model.array().parse(read('02-model/models.json')))
  for (const standalone of [false,true]) {
    const calls = []
    const [button,work] = generated(sample,m=>calls.push(m),React,'svg',standalone,keys)
    assert.equal(button.props['aria-label'],'Back')
    assert.equal(button.props['aria-keyshortcuts'],standalone ? keys.backHint()?.chord : undefined)
    assert.equal(button.props.children.at(-1)?.props.children,standalone ? keys.backHint()?.label : undefined)
    assert.equal(typeof work.props.onKeyDown,standalone ? 'function' : 'undefined')
    button.props.onClick()
    assert.deepEqual(calls,[{type:'navigate',msg:{type:'back'}}])
    const empty = {...sample,project:{...sample.project,trail:[]}}
    const [disabled,idle] = generated(empty,assert.fail,React,'svg',standalone,keys)
    assert.equal(disabled.props.disabled,true)
    assert.equal(idle.props.onKeyDown,undefined)
  }
  return project => {
    const messages = []
    const {props} = back(project,m=>messages.push(m),React,'svg')
    if (!props.disabled) props.onClick()
    return messages
  }
}

// Test doubles for DOM observations only. Browser layout, event ordering and
// actual OS key delivery remain outside this detached exercise.
// Model just the simple selectors used by the guard. Every control gets
// a valid place, so a missing place cannot mask a broken control veto.
class ElementStub {
  constructor(tag,place,role,parent) {
    this.tag = tag
    this.place = place
    this.role = role
    this.parent = parent
  }
  matches(selector) {
    return selector.split(',').some(part => {
      const token = part.trim()
      return token === this.tag || (token === '[data-place]' && !!this.place) ||
        (!!this.role && token === '[role~='+this.role+']')
    })
  }
  closest(selector) {
    return this.matches(selector) ? this : this.parent?.closest(selector) ?? null
  }
}
globalThis.HTMLElement = ElementStub
globalThis.CSS = {supports:()=>true}
function effects(keys,s,stroke,options={}) {
  const target = new ElementStub(options.tag ?? 'h3',options.unrelated ? null : options.place ?? 'evidence',
    options.role,options.parent)
  target.isContentEditable = !!options.editable
  if (options.blocked) target.closest = selector => selector.split(',').includes(options.blocked) ? target : null
  const doc = {
    activeElement:target,hasFocus:()=>!options.blur,hidden:!!options.hidden,designMode:options.design,
    getSelection:()=>({isCollapsed:!options.selection}),
    querySelectorAll:()=>({length:options.roots??1}),
    querySelector:q=>options.overlay && q.includes(options.overlay) ? {} : null
  }
  const seen = []
  keys.handle({
    nativeEvent:{...stroke,target:options.mismatch ? {} : target,getModifierState:()=>!!options.altGraph},
    currentTarget:{ownerDocument:doc,matches:()=>!options.scene,contains:()=>!options.outside},
    defaultPrevented:!!options.handled,preventDefault:()=>seen.push('preventDefault')
  },s,m=>seen.push(m))
  return seen
}

function resumed(project,catalog) {
  return transition({...initial,shelf:{projects:[project],catalog,issues:[]}}, {type:'resume',project})
}
function compare(keys,s,click,label) {
  const {project} = s
  const previous = project.trail.at(-1)
  const bytes = JSON.stringify(project)
  const viaButton = click(project)
  assert.deepEqual(viaButton,[{type:'navigate',msg:{type:'back'}}])
  const seen = effects(keys,s,left)
  assert.deepEqual(seen,['preventDefault',...viaButton])
  const after = transition(s,seen[1])
  assert.deepEqual(after,transition(s,viaButton[0]))
  assert.deepEqual(after.commands,[{kind:'focus',place:previous.focus,scrollY:previous.scrollY}])
  assert.deepEqual(after.project.view,previous)
  assert.deepEqual(after.project.trail,project.trail.slice(0,-1))
  assert.equal(JSON.stringify(after.confirmed),bytes)
  assert.equal(JSON.stringify(project),bytes)
  assert.equal(dirty(after),true)
  const empty = {...project,trail:[]}
  assert.deepEqual(click(empty),[])
  assert.deepEqual(effects(keys,{...s,project:empty},left),[])
  console.log(label,project.trail.length,'->',after.project.trail.length,'dirty',dirty(after),
    JSON.stringify({selection:previous.selection,x:previous.x,y:previous.y,zoom:previous.zoom,commands:after.commands}))
}

export async function exercise(keys,binding,main,thorough) {
  const click = await button(main,keys)
  const load = width => {
    const storage = read('01-observation/results/'+width+'-storage.json')
    const project = Project.parse(JSON.parse(storage.origins[0].localStorage[0].value))
    assert.equal(project.view.focus,'evidence')
    assert.equal(project.trail.length,9)
    assert.equal(project.trail.at(-1).selection.item,'take-up')
    return resumed(project,examples)
  }
  const s = load(1344)
  const stroke = {...left,key:binding.key}
  assert.deepEqual(effects(keys,s,stroke),['preventDefault',binding.message])
  for (const [tag,place] of [['h2','location'],['div','work']])
    assert.deepEqual(effects(keys,s,stroke,{tag,place}),['preventDefault',binding.message])
  const controls = [
    {tag:'button',place:'keep'}, {tag:'button',place:'jump-evidence'},
    {tag:'button',place:s.project.trail.at(-1).focus}, {tag:'a',place:'connection'},
    {tag:'span',parent:new ElementStub('button','keep')},
    ...['input','textarea','select','summary'].map(tag=>({tag})),
    ...['button','link','textbox','combobox','searchbox','slider','tab','switch','gridcell','treeitem']
      .map(role=>({tag:'div',role}))
  ]
  for (const control of controls)
    assert.deepEqual(effects(keys,s,stroke,control),[],JSON.stringify(control))
  console.log('Simulated focus:',controls.length,'controls untouched, evidence, location and work consumed once',binding.key,binding.message.type)
  if (binding.key !== left.key) assert.deepEqual(effects(keys,s,left),[])
  if (binding.message.type === 'focus') {
    assert.equal(keys.backHint(),undefined)
    const next = transition(s,keys.match(stroke,s))
    assert.deepEqual(next.commands,[{kind:'focus',place:'search'}])
    assert.equal(next.project,s.project)
  } else {
    assert.deepEqual(keys.backHint(),{chord:'Alt+Shift+'+binding.key,label:binding.key==='ArrowUp'?'⌥⇧↑':'⌥⇧←'})
  }
  if (!thorough) return
  compare(keys,s,click,'1344 retained')
  compare(keys,load(390),click,'390 retained')
  const project = Project.parse(read('02-model/project.json'))
  // This camera is a synthetic discriminator, never an observed browser fact.
  Object.assign(project.trail.at(-1),{x:42,y:-18,zoom:1.4})
  compare(keys,resumed(project,Model.array().parse(read('02-model/models.json'))),click,'02 synthetic camera')
  const strokes = [{isTrusted:false},{cancelable:false},{repeat:true},{defaultPrevented:true},
    {keyCode:229},{isComposing:true},{altKey:false},{shiftKey:false},{ctrlKey:true},{metaKey:true},
    {key:'k',ctrlKey:true},{key:'s',metaKey:true},{key:'ArrowRight'}]
  const contexts = [{handled:true},{editable:true},{design:'on'},{mismatch:true},{selection:true},
    {blur:true},{hidden:true},{unrelated:true},{scene:true},{outside:true},{roots:2},{altGraph:true},
    ...['input','textarea','select','[contenteditable]','[role=textbox]','#project-map','[inert]'].map(blocked=>({blocked})),
    ...['dialog[open]','[role=dialog]','[aria-modal=true]',':popover-open','.sc-strip','meta[name=mv-surface]'].map(overlay=>({overlay}))]
  const states = [{project:null},{project:{}},{dialog:'trail'},{reading:true},{drag:{}},{pending:{}},{uncertain:{}},
    {project:{...s.project,members:[]}},{project:{...s.project,format:'bad'}},
    {project:{...s.project,id:''}},{shelf:{...s.shelf,catalog:[]}},
    {project:{...s.project,view:{...s.project.view,selection:{...s.project.view.selection,item:'missing'}}}}]
  for (const patch of strokes) assert.deepEqual(effects(keys,s,{...left,...patch}),[],JSON.stringify(patch))
  for (const context of contexts) assert.deepEqual(effects(keys,s,left,context),[],JSON.stringify(context))
  for (const patch of states) assert.deepEqual(effects(keys,{...s,...patch},left),[])
  console.log(strokes.length,'stroke,',contexts.length,'DOM and',states.length,'host refusals with no preventDefault or dispatch')
}
