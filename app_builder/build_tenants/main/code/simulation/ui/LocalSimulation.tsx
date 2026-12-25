import type {Review} from '../../executive/review.ts'
import {binding} from '../delivery/case.ts'
import {Shipment} from './Shipment.tsx'
import {Launcher} from './Launcher.tsx'
import {BuilderSimulation} from './Simulation.tsx'

// Only the local workspace bundles the separately verified delivery fixture.
export function LocalSimulation({review}:{review:Review}){
  return binding(review)?<Launcher render={close=><Shipment close={close}/>}/>:<BuilderSimulation review={review}/>
}
