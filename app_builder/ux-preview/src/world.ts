import {z} from 'zod'
import {runtime,legacyWorld,legacyTrace} from './world-models/index.ts'

export {Basis,Kind,WorldNode,WorldStep,emptyWorld,type Field,type Port} from './world-core.ts'
export {examples,exampleWorld,defaultKind,sampleWorld,alternateWorld} from './world-models/index.ts'
export const {kinds,describe,ports,outputKind,nodeUnit,caption,validateFields,makeNode,bindingIssue,comparisonIssue,evaluateWorld}=runtime
export const World=z.union([runtime.World,legacyWorld.pipe(runtime.World)])
export const WorldTrace=z.union([runtime.WorldTrace,legacyTrace.pipe(runtime.WorldTrace)])
export type World=z.infer<typeof World>
export type WorldTrace=z.infer<typeof WorldTrace>
