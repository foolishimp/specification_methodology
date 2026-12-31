import {sha} from '../../navigation-calculus-5/catalogue.mjs'
import {expand,Grant,Recipe,Outcome,type Atom} from './language.ts'
import {labStep,startLab,type Dataset,type Lab,type LabResult,type LabMessage} from './lab.ts'
import {projectStep,reopen,type Projects,type Seed,type Effect,type ProjectResult} from './projects.ts'

type Input = {receiver:'lab',data:Dataset}|Seed
type State = {receiver:'lab',lab:Lab}|{receiver:'projects',projects:Projects}
type Step = {tick:number,atom:Atom,state:State,messages:(LabMessage|ProjectResult['messages'][number])[],effects:Effect[],stop?:string,
  view?:Omit<LabResult,'lab'|'message'|'stop'>,outcome?:Outcome}
type Trace = {recipe:Recipe,grant:Grant,initial:State,steps:Step[],final:State,effects:Effect[],end:string}
const bytes=(x:unknown)=>new TextEncoder().encode(JSON.stringify(x)).length

// Trust the verified constructor, never a recipe's assertion of its own revision.
export function identity(input:Input):string{
  if(input.receiver==='projects')return sha(JSON.stringify(input))
  const {revision,...data}=input.data
  if(sha(JSON.stringify(data))!==revision)throw Error('stale dataset')
  return revision
}

function denied(recipe:Recipe,g:Grant,tick:number,a:Atom){
  if(recipe.actor!==g.actor||recipe.session!==g.session||recipe.receiver!==g.receiver||
    recipe.cut!==g.cut)return 'wrong grant'
  if(tick<g.from||tick>=g.until)return 'outside grant interval'
  if(g.revokedAt!==undefined&&tick>=g.revokedAt)return 'revoked'
  if(!g.rights.includes('view'))return 'no access'
  if(['pin','move','save'].includes(a.op)&&!g.rights.includes('private'))return 'private access required'
  if(['undo','compensate','submit'].includes(a.op))return 'no domain authority'
}

// Closed fold. The outcome tape contains observations only, never callbacks.
// Invalid carriers fail before execution. Semantic stops keep the accepted prefix.
export function execute(input:Input,program:unknown,authority:unknown,tape:unknown=[]):Trace{
  if(bytes([program,authority,tape])>65536)throw Error('input bound')
  const recipe=Recipe.parse(program), grant=Grant.parse(authority)
  const outcomes=Outcome.array().max(32).parse(tape)
  const atoms=expand(recipe)
  if(identity(input)!==recipe.cut||input.receiver!==recipe.receiver)throw Error('stale receiver')
  let state:State=input.receiver==='lab'
    ? {receiver:'lab',lab:startLab(input.data)}
    : {receiver:'projects',projects:reopen(input)}
  const initial=state,steps:Step[]=[],effects:Effect[]=[]
  let size=bytes(initial)
  for(const [tick,atom] of atoms.entries()){
    const step:Step={tick,atom,state,messages:[],effects:[]}
    let stop=denied(recipe,grant,tick,atom)
    if(!stop){
      if(state.receiver==='lab'&&input.receiver==='lab'){
        try{
          const {lab,message,stop:reason,...view}=labStep(input.data,state.lab,atom)
          step.state={receiver:'lab',lab}
          if(message)step.messages.push(message)
          step.view=view
          stop=reason
        }catch(error){
          // Only data refusals belong in a trace. Surface programmer errors.
          if(!(error instanceof Error)||error.constructor!==Error)throw error
          stop=error.message
        }
      }else if(state.receiver==='projects'){
        if(atom.op==='save'&&outcomes.length)step.outcome=outcomes.shift()
        const result=projectStep(state.projects,atom,grant,step.outcome)
        step.state={receiver:'projects',projects:result.projects}
        step.messages=result.messages
        step.effects=result.effects
        stop=result.stop
      }else throw Error('invalid receiver')
    }
    if(stop)step.stop=stop
    size+=bytes(step)
    if(size>2_000_000)throw Error('trace bound')
    steps.push(step)
    state=step.state
    effects.push(...step.effects)
    if(stop)break
  }
  return {recipe,grant,initial,steps,final:state,effects,end:steps.at(-1)?.stop??'complete'}
}

export function replay(input:Input,record:Trace){
  const tape=record.steps.flatMap(s=>s.outcome?[s.outcome]:[])
  const again=execute(input,record.recipe,record.grant,tape)
  if(JSON.stringify(again)!==JSON.stringify(record))throw Error('replay mismatch')
  return again
}
