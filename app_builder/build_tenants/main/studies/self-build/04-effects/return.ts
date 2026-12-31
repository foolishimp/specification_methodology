import {z} from 'zod'
import {sha} from '../../navigation-calculus-5/catalogue.mjs'
import {execute} from '../03-calculus/calculus.ts'
import {expand,Recipe,type Grant} from '../03-calculus/language.ts'

export type Input=Parameters<typeof execute>[0]
type State=ReturnType<typeof execute>['initial']
export const digest=(x:unknown):string=>sha(JSON.stringify(x))

// Only these local rendering fields cross the boundary. The visit digest
// keeps equal-looking branches distinct without interpreting their controls.
const Observation=z.strictObject({
  depth:z.int().nonnegative(),visit:z.string().length(64),
  focus:z.string().min(1).nullable(),x:z.number(),y:z.number(),zoom:z.number().positive()
})
type Observation=z.infer<typeof Observation>
const Restore=z.strictObject({kind:z.literal('restore'),from:Observation,to:Observation})
export type Restore=z.infer<typeof Restore>

function snapshot(s:State,previous=false){
  if(s.receiver==='projects'){
    const {view,trail}=s.projects.host.project!
    const v=previous?trail.at(-1)!:view
    return Observation.parse({depth:trail.length-Number(previous),visit:digest(v),
      focus:v.focus,x:v.x,y:v.y,zoom:v.zoom})
  }
  const {visit,back}=s.lab.nav
  const v=previous?back.at(-1)!:visit
  return Observation.parse({depth:back.length-Number(previous),visit:digest(v),
    focus:v.focus||null,x:v.x,y:v.y,zoom:v.z})
}

// Prefixes prepare a visit through the original interpreter and its guards.
// Back must be the only return and must finish the program.
export function returning(input:Input,recipe:Recipe,grant:Grant){
  const atoms=expand(Recipe.parse(recipe))
  const setup=['find','overlay','read','seek','branch','pan','zoom','choose']
  if(atoms.at(-1)?.op!=='back'||atoms.slice(0,-1).some(a=>!setup.includes(a.op)))
    throw Error('outside return probe')
  const trace=execute(input,recipe,grant)
  if(trace.end!=='complete')return {trace,command:null}
  const before=trace.steps.at(-2)?.state??trace.initial
  const from=snapshot(before),to=snapshot(trace.final)
  if(!from.depth||digest(to)!==digest(snapshot(before,true)))throw Error('wrong return')
  const expected=trace.final.receiver==='projects'
    ? [{kind:'focus',place:to.focus,scrollY:trace.final.projects.host.project!.view.scrollY}]:[]
  if(digest(trace.effects)!==digest(expected))throw Error('unexpected native effects')
  return {trace,command:Restore.parse({kind:'restore',from,to})}
}

// The only consumer is this study's private viewport. It gets a command
// from the checked return, never a recipe, a grant or a domain operation.
export function viewport(initial:Observation,previous:Observation){
  const target=Observation.parse(previous)
  let frame=Observation.parse(initial)
  return {
    current:()=>({...frame}),
    apply(command:Restore){
      const {from,to}=Restore.parse(command)
      if(digest(frame)!==digest(from)||to.depth!==from.depth-1)throw Error('stale frame')
      if(digest(to)!==digest(target))throw Error('wrong target')
      frame=to
    }
  }
}
