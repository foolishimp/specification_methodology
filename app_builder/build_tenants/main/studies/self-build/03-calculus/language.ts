// The recipe is data. Its caller supplies a separate, synthetic authority record.
import {z} from 'zod'
import {Project} from '../../../code/projects/state.ts'
import {id,Point} from '../../../code/executive/sidecar/protocol.ts'

const word = z.string().regex(/\S/).max(256)
const number = z.number().min(-100000).max(100000)
const question = z.enum(['Structure','Evidence','Cost','Risk','Owner'])
const drawing = z.enum(['Terrain','Process','Operations'])
const basis = z.enum(['formal','observed','simulated','assumed','derived','interpreted','missing'])
const value = z.union([word,z.boolean(),z.int()])
const changes = z.record(z.string().regex(/^[a-z][a-zA-Z]*$/).max(32),value)
  .refine(p=>Object.keys(p).length>0 && !Object.hasOwn(p,'type'))
const target = {id:word,revision:word}
const atom = z.discriminatedUnion('op',[
  z.strictObject({op:z.literal('find'),...target}),
  z.strictObject({op:z.literal('choose'),ref:word,pick:word.nullable().optional()}),
  z.strictObject({op:z.literal('follow'),edge:word,...target}),
  z.strictObject({op:z.literal('move'),x:number,y:number}),
  z.strictObject({op:z.literal('pan'),x:number,y:number}),
  z.strictObject({op:z.literal('zoom'),z:number.positive()}),
  z.strictObject({op:z.literal('overlay'),value:question}),
  z.strictObject({op:z.literal('pivot'),view:z.enum(['map','list'])}),
  z.strictObject({op:z.literal('draw'),drawing}),
  z.strictObject({op:z.enum(['branch','seek']),changes}),
  z.strictObject({op:z.literal('read'),require:basis.optional()}),
  z.strictObject({op:z.literal('visitPin'),index:z.int().nonnegative()}),
  z.strictObject({op:z.literal('back')}),
  z.strictObject({op:z.literal('share'),id}),
  z.strictObject({op:z.literal('show'),id,index:z.int().nonnegative()}),
  z.strictObject({op:z.enum(['pin','save','withdraw','returnCitation','submit','undo','compensate'])})
])
export type Atom = z.infer<typeof atom>
const term = z.union([atom,z.strictObject({op:z.literal('inspect'),...target,question})])
const cut = z.string().regex(/^[0-9a-f]{64}$/)
const binding = {actor:word,session:word,cut,receiver:z.enum(['lab','projects'])}
export const Recipe = z.strictObject({
  version:z.literal(1),...binding,sequence:z.array(term).min(1).max(32)
})
export type Recipe = z.infer<typeof Recipe>
export const Grant = z.strictObject({
  ...binding,issuer:word,from:z.int().nonnegative(),until:z.int().positive(),
  revokedAt:z.int().nonnegative().optional(),
  rights:z.array(z.enum(['view','private'])).max(2),
  // Explicit permission for one exact projection and a separately bounded move.
  consent:z.strictObject({id,project:Project,point:Point,index:z.int().nonnegative().nullable()}).optional()
})
export type Grant = z.infer<typeof Grant>
export const Outcome = z.strictObject({
  id:z.int().positive(),commandSha256:cut,status:z.enum(['completed','completion_unknown','not_effected']),message:word
})
export type Outcome = z.infer<typeof Outcome>
export function expand(recipe:Recipe):Atom[]{
  const messages=recipe.sequence.flatMap((t):Atom[]=>t.op==='inspect'
    ? [{op:'find',id:t.id,revision:t.revision},{op:'overlay',value:t.question},{op:'read'}]
    : [t])
  if(messages.length>48)throw Error('expansion bound')
  return messages
}
