import {useState} from 'react'
import {builderPlan,sample} from '../builder.ts'
import {Evidence} from '../inspection/evidence.ts'
import retained from '../inspection/retained.json' with {type:'json'}
import {Versions} from './Versions.tsx'
import {Game} from './Game.tsx'
import {Handover} from './Handover.tsx'
import {Stacks} from './Stacks.tsx'
import {Shipment} from './Shipment.tsx'
import type {PageProps,Scenario} from './Controls.tsx'

import type {Camera} from './Board.tsx'

const plan=builderPlan(sample),proof=Evidence.parse(retained)
type Options={camera?:Camera,initial?:Scenario,close?:()=>void,menu?:PageProps['menu']}

// No project, workspace session, transport or ambient host is needed to play.
export function Lab({initial='queue',camera='isometric',close,menu}:Options){
  const [scenario,switchTo]=useState<Scenario>(initial)
  const options={initialCamera:camera,files:!close,switchTo,close,menu}
  return <>
    <Game {...options} plan={plan} proof={proof} versions={close?undefined:Versions} active={scenario==='queue'}/>
    <Shipment {...options} active={scenario==='shipment'}/>
    <Handover {...options} active={scenario==='handover'}/>
    <Stacks {...options} active={scenario==='stacks'}/>
  </>
}
