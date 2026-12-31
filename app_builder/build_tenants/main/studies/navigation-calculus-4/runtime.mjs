import {answer,missing} from './observation.mjs'
import {domains} from './domains.mjs'

const registry=new Map(domains.map(m=>[m.key,m]))
function machine(d,key){
  const m=registry.get(key)
  return m&&Array.isArray(d.machines)&&d.machines.includes(key)&&m.available(d)?m:null
}
function binding(d,n){
  const m=machine(d,n.machine)
  return m?.subjects.includes(n.id)&&n.revision===m.revision&&d.nodes[n.id]===n?m:null
}
const defaults=m=>Object.fromEntries(m.controls.map(c=>[c.key,c.initial]))
function check(m,values) {
  if(!m||!values||Array.isArray(values)||Object.keys(values).length!==m.controls.length||
    !m.controls.every(c=>Object.hasOwn(values,c.key)&&(c.toggle?typeof values[c.key]==='boolean':
      c.options.some(([value])=>value===values[c.key]))))throw Error('Invalid machine settings')
}
export function validateCases(d,cases){
  if(!cases||typeof cases!=='object'||Array.isArray(cases))throw Error('Invalid machine state')
  for(const [key,values] of Object.entries(cases))check(machine(d,key),values)
}
export function changeCase(d,v,n,{type,...patch}){
  const m=binding(d,n)
  if(!m||!Object.keys(patch).length||!Object.keys(patch).every(key=>
    m.controls.some(c=>c.key===key&&!!c.branch===(type==='branch'))))throw Error('Unsupported machine action')
  const before=v.cases[m.key]??defaults(m)
  const next={...before,...patch}
  check(m,next)
  if(Object.keys(patch).every(k=>before[k]===next[k]))return v.cases
  return {...v.cases,[m.key]:next}
}
export function machineView(d,v,n){
  const m=binding(d,n)
  if(!m)return null
  const values=v.cases[m.key]??defaults(m)
  check(m,values)
  return {...m.read(d,values,n,v.via),controls:m.controls,values}
}
export function inspectionContext(d,v,n){
  const target=n.machine?n:n.rollup&&d.nodes[n.rollup]
  return target?machineView(d,v,target)?.context??null:null
}
export function projection(d,v,n){
  const source=n.source??'Local catalogue'
  const formal=value=>answer(value,{kind:'formal',label:'Formal · catalogue'},source)
  if(v.overlay==='Owner')return n.owner?formal(n.owner):missing('Owner unknown',source)
  if(v.overlay==='Structure')return formal(n.kind??'Subject')
  if(n.machine!=null){
    const view=machineView(d,v,n)
    if(!view)return missing('Machine unavailable',source)
    return view.answers[v.overlay]??missing('No '+v.overlay.toLowerCase()+' mapping',source)
  }
  const fixed=value=>n.provenance?answer(value,n.provenance,source):missing('Basis unknown',source)
  if(v.overlay==='Cost')return n.amount?fixed(n.amount):missing('No cost mapping',source)
  if(v.overlay==='Risk')return n.risk?fixed(n.risk):missing('Unassessed',source)
  if(n.result)return fixed(n.result)
  if(n.provenance?.origin==='retained-run')return fixed(n.amount??n.title)
  return n.evidence?.length?fixed(n.evidence.length+(n.evidence.length===1?' source':' sources')):
    missing('No attached evidence',source,n.provenance?.kind==='simulated'?n.provenance:undefined)
}
