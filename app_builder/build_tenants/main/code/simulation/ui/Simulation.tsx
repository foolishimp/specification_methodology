import {readEvidence} from '../inspection/evidence.ts'
import {Launcher} from './Launcher.tsx'
import {builderPlan,extract,sample} from '../builder.ts'
import type {Review} from '../../executive/review.ts'
import {Game} from './Game.tsx'

export function BuilderSimulation({review}:{review:Review}){
  if(review.id!==sample.review)return null
  return <Launcher render={close=><Game proof={readEvidence(review)} plan={builderPlan(extract(review))} close={close}/>}/>
}
