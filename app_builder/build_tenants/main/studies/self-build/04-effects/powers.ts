import {z} from 'zod'
import {execute,identity} from '../03-calculus/calculus.ts'
import {Grant,Recipe} from '../03-calculus/language.ts'
import {projectStep,type Projects,type Seed} from '../03-calculus/projects.ts'
import {digest,type Input} from './return.ts'

const name=z.string().min(1)
const tick=z.int().nonnegative()
const Authority=z.strictObject({
  grant:Grant,run:name,share:name,only:z.literal('withdraw'),clock:name
})
const Case=z.strictObject({run:name,recipe:Recipe,grant:Grant,clock:name,deadline:tick})
type Case=z.infer<typeof Case>

// The holder of the fixture ledger records an outstanding obligation at revocation.
// Keep the receiver and evidence private. This observation conveys no mandate.
export function interrupt(seed:Seed,original:Case){
  const {run,recipe,grant,clock,deadline}=Case.parse(original)
  const trace=execute(seed,recipe,grant)
  const trigger=grant.revokedAt
  if(trace.end!=='revoked'||trigger!==1||deadline<=trigger||
    trace.steps.length!==2||trace.steps[1].atom.op!=='withdraw'||
    trace.final.receiver!=='projects'||trace.effects.length!==1)throw Error('wrong interruption')
  const projects=trace.final.projects
  const share=projects.session.active?.id
  if(!share)throw Error('no outstanding share')
  return {run,share,clock,trigger,deadline,last:trigger,projects,
    revoked:grant.actor,basis:grant.cut,session:grant.session,evidence:digest(trace),issued:false}
}
type Ledger=ReturnType<typeof interrupt>

// Only the trusted observer provides the current checkpoint, clock and current
// appointment. Neither a saved state nor a claimant can supply those inputs.
export function protect(saved:Ledger,checkpoint:string,clock:string,now:number,
                        appointment:unknown,holder:string){
  if(digest(saved)!==checkpoint||clock!==saved.clock||!tick.safeParse(now).success||now<saved.last)
    throw Error('invalid checkpoint or clock')
  if(saved.issued)throw Error('already issued')
  const ledger={...saved,last:now}
  const overdue=now>ledger.deadline
  const held={ledger,overdue,effect:null,evidence:null}
  const parsed=Authority.safeParse(appointment)
  if(!parsed.success)return held
  const {grant:g,run,share,clock:domain}=parsed.data
  if(run!==saved.run||share!==saved.share||domain!==clock||holder===saved.revoked||
    g.actor!==holder||g.issuer!=='fixture trustee'||g.receiver!=='projects'||
    g.cut!==saved.basis||g.session!==saved.session||g.consent||g.rights.join()!=='view'||
    now<g.from||now>=g.until||now>=(g.revokedAt??Infinity))return held

  const before:Projects=saved.projects
  if(before.session.active?.id!==share)return held
  const step=projectStep(before,{op:'withdraw'},g)
  const [effect]=step.effects
  if(step.stop||step.effects.length!==1||!('type' in effect)||effect.type!=='withdraw'||
    step.projects.session.active||step.projects.host!==before.host)return held
  const evidence={run,share,holder,clock,now,deadline:saved.deadline,
    mandate:digest(parsed.data),prior:checkpoint,producer:'03-calculus/projectStep',
    command:digest(effect),standing:'local withdrawal requested'}
  return {ledger:{...ledger,issued:true,projects:step.projects,request:evidence},overdue,effect,evidence}
}

// The operator gives a simulated chooser an exact prompt. Only the original
// navigation actor dispatches. The reply cannot carry a grant or a new action.
const Reply=z.strictObject({actor:name,prompt:name,pick:name.nullable()})
export function offer(input:Input,recipe:Recipe,grant:Grant,chooser:string){
  const attempt=execute(input,recipe,grant)
  const step=attempt.steps.at(-1)!
  if(input.receiver!=='lab'||attempt.end!=='choose one'||step.atom.op!=='choose'||
    step.atom.pick!==undefined||step.tick!==1||recipe.sequence.length!==2||
    recipe.sequence[0].op!=='find'||!step.view?.hits||chooser===grant.actor)throw Error('no choice')
  const hits=step.view.hits.map(h=>h.id)
  const prompt=digest([identity(input),recipe,grant,hits,chooser])
  return {hits,prompt,answer(raw:unknown){
    const reply=Reply.parse(raw)
    if(reply.actor!==chooser||reply.prompt!==prompt||prompt!==digest([identity(input),recipe,grant,hits,chooser]))
      throw Error('wrong prompt')
    if(reply.pick!==null&&!hits.includes(reply.pick))throw Error('not offered')
    const sequence=[recipe.sequence[0],{...step.atom,pick:reply.pick}]
    return execute(input,{...recipe,sequence},grant)
  }}
}
