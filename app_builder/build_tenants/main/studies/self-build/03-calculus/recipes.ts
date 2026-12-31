import {identity} from './calculus.ts'
import type {Recipe,Grant} from './language.ts'
import type {Dataset} from './lab.ts'
import type {Seed} from './projects.ts'

export type Sequence = Recipe['sequence']
export const inspect=(id:string,revision='1'):Sequence[number]=>({op:'inspect',id,revision,question:'Evidence'})
export function compare(id:string,revision:string,changes:Record<string,string>):Sequence{
  return [inspect(id,revision),{op:'branch',changes},{op:'read'},{op:'back'},{op:'read'}]
}
export const comparisons:Record<string,Sequence>={
  recovery:compare('replay/result','1',{library:'missing'}),
  handover:compare('terminal','1',{scenario:'fast'}),
  settlement:compare('payable','A',{scenario:'later'})
}

export const audit:Sequence=[
  {op:'find',id:'regional',revision:'1'},{op:'choose',ref:'r7',pick:'audit-copy'},
  {op:'overlay',value:'Evidence'},{op:'read'},
  {op:'seek',changes:{time:420}},{op:'read'},{op:'pin'},
  {op:'seek',changes:{time:300}},inspect('payable','A'),
  {op:'visitPin',index:0},{op:'read'},{op:'back'},{op:'read'}
]

// Fixture defaults. The program has no field for granting itself rights.
export function bind(input:Seed|{receiver:'lab',data:Dataset},sequence:Sequence){
  const binding={receiver:input.receiver,cut:identity(input),actor:'reader',session:'offline-1'}
  const recipe:Recipe={version:1,...binding,sequence}
  const grant:Grant={...binding,issuer:'synthetic owner',from:0,until:48,rights:['view']}
  return {recipe,grant}
}
