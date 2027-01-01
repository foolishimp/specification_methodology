// Living application, revision 1. Local, hypothetical state transitions only.
import {ok,type Field,type Input,type Model} from '../world-core.ts'
import {choose,means,type Intent} from './creature-policy.ts'

type State={individual:string,tick:number,reserve:number,due:number,done:number}
type Environment={drain:number,arrivals:number,supply:number}
type Values={target:number,workFirst:boolean}
type Reading={state:State,supply:number}
type Decision={reading:Reading,intent:Intent}

// The runtime checks each port's pinned kind. Only this model creates these raw values.
const read=<T>(input:Input):T=>JSON.parse(String(input.raw))
const result=(value:string,detail:string,data:object)=>ok(value,detail,JSON.stringify(data))
const stateLabel=(s:State)=>s.individual+' · '+s.tick+' · reserve '+s.reserve+' · due '+s.due+' · done '+s.done
const number=(key:string,label:string,initial:string):Field=>({key,label,type:'decimal',initial,maxLength:2})
const quantity=(s:string)=>/^(0|[1-9]\d?)$/.test(s)
const range='Use whole numbers from 0 to 99.'
const purposes={restore:'Restore reserve',fulfil:'Fulfil obligation',none:'No active intent'}
const actions={take:'Take supply',serve:'Serve one obligation',wait:'Wait for supply',rest:'Rest'}
const port=(key:string,label:string)=>({kind:'creature@1/'+key,label})

export const creature:Model={id:'creature',revision:'1',category:'Applications',owner:'Living application model author',operations:{
  state:{
    label:'Living application',icon:'person',unit:'state',
    meaning:'One individual with a finite reserve and outstanding obligations at tick zero.',
    constraints:'Give the individual a name. '+range,
    fields:[{key:'individual',label:'Individual',type:'text',initial:'Ember',maxLength:32},
      number('reserve','Initial reserve','3'),number('due','Work due','1')],
    validate:({params:p})=>!p.individual.trim()?'Name the individual.':
      !quantity(p.reserve)||!quantity(p.due)?range:undefined,
    run:({params:p})=>{
      const state:State={individual:p.individual.trim(),tick:0,reserve:Number(p.reserve),due:Number(p.due),done:0}
      return result(stateLabel(state),'Initial state before upkeep.',state)
    }
  },
  environment:{
    label:'Environment',icon:'grid',unit:'per tick',
    meaning:'Each tick brings upkeep, new work and an offer of supply. An unused offer expires.',
    constraints:range,
    fields:[number('drain','Upkeep','1'),number('arrivals','Arrivals','0'),
      number('supply','Supply','4')],
    validate:({params})=>Object.values(params).every(quantity)?undefined:range,
    run:({params:p})=>{
      const e:Environment={drain:Number(p.drain),arrivals:Number(p.arrivals),supply:Number(p.supply)}
      return result('Upkeep '+e.drain+' · new '+e.arrivals+' · offer '+e.supply,'Applied once per tick.',e)
    }
  },
  values:{
    label:'Values',icon:'shield',unit:'priority',
    meaning:'Choose which need comes first when both compete. Work must leave one unit in reserve.',
    constraints:'Set a target from 2 to 99. Higher priority wins, with ties going to reserve. '+range,
    fields:[number('target','Reserve target','3'),number('reservePriority','Reserve priority','2'),
      number('workPriority','Work priority','1')],
    validate:({params:p})=>!Object.values(p).every(quantity)?range:
      Number(p.target)<2?'Set a whole target from 2 to 99.':undefined,
    run:({params:p})=>{
      const workFirst=Number(p.workPriority)>Number(p.reservePriority)
      return result((workFirst?'Work':'Reserve')+' first · target '+p.target,
        'Priority for work '+p.workPriority+' · reserve '+p.reservePriority+'. Work must leave at least one unit.',
        {target:Number(p.target),workFirst})
    }
  },
  sense:{
    label:'Sense conditions',icon:'measure',unit:'reading',
    meaning:'Read the same individual after upkeep and new arrivals, before any response.',
    constraints:'Reserve bottoms out at zero. Receiving supply is still possible.',
    ports:[port('state','Prior state'),port('environment','Surroundings')],
    run:(_,[prior,context])=>{
      const s=read<State>(prior),e=read<Environment>(context)
      const state={...s,tick:s.tick+1,reserve:Math.max(0,s.reserve-e.drain),due:s.due+e.arrivals}
      return result(stateLabel(state),'Upkeep '+e.drain+' · arrivals '+e.arrivals+' · supply offered '+e.supply+'.',
        {state,supply:e.supply})
    }
  },
  intent:{
    label:'Form intent',icon:'operation',unit:'intent',
    meaning:'Compare the reading with the two needs. Intent arises only when a need is unmet.',
    constraints:'An offer affects the means of acting. It cannot settle which need matters more.',
    ports:[port('sense','Reading'),port('values','Values')],
    run:(_,[current,policy])=>{
      const reading=read<Reading>(current),s=reading.state,v=read<Values>(policy)
      const intent=choose(s.reserve<v.target,s.due>0,s.reserve>1,v.workFirst)
      const reason=s.reserve<=1&&s.due>0?'Work would spend the last unit.':
        s.reserve<v.target&&s.due>0?'Both needs compete. '+(v.workFirst?'Work':'Reserve')+' comes first.':
        s.reserve<v.target?'Reserve is below target.':s.due>0?'Work remains.':'Both needs are met.'
      return result(purposes[intent],reason+' Reserve '+s.reserve+' of '+v.target+' · due '+s.due+'.',{reading,intent})
    }
  },
  act:{
    label:'Act and carry forward',icon:'clock',unit:'state',output:'creature@1/state',
    meaning:'Perform at most one action. The actual result becomes the next prior state.',
    constraints:'Only an available offer can replenish reserves. Only service counts as delivery.',
    ports:[port('intent','Derived intent')],
    run:(_,[decision])=>{
      const {reading:{state:s,supply},intent}=read<Decision>(decision)
      const action=means(intent,supply>0)
      const next=action==='take'?{...s,reserve:s.reserve+supply}:
        action==='serve'?{...s,reserve:s.reserve-1,due:s.due-1,done:s.done+1}:s
      return result(actions[action]+' · '+stateLabel(next),purposes[intent]+' → '+actions[action]+'. Reserve '+s.reserve+' → '+next.reserve+
        ' · due '+s.due+' → '+next.due+'.',next)
    }
  }
}}
