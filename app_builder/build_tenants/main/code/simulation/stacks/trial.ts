import {z} from 'zod'
import {application,bind,catalog,cloud,Profile,type Key} from './model.ts'
import {difference,run,type Pair,type Run} from './runner.ts'
import {compare,preferences} from './weights.ts'
import pin from './pin.json' with {type:'json'}

type Keys=[Key,Key|'ec2']
type Trial={keys:Keys,profile:Profile|null,pair:Pair,branch:Run|null,inBranch:boolean,originalCursor:number,copyCursor:number,
  cursor:number,weight:number,playing:boolean,generation:number}
type Action={type:'play'|'pause'|'step'|'fork'|'original'}|{type:'tick',generation:number}|
  {type:'seek',at:number}|{type:'weight',value:number}|{type:'bind',side:0|1,id:Key}|{type:'ec2',profile:Profile}

export function start(keys:Keys=['a','b'],profile:Profile|null=null):Trial{
  const [first,second]=keys
  if(first===second)throw Error('Select two different bindings')
  if((second==='ec2')!==!!profile)throw Error('Supply a profile only for the EC2 stack')
  const right=second==='ec2'?cloud(profile):catalog[second]
  return {keys,profile,pair:[run(bind(catalog[first])),run(bind(right))],branch:null,
    inBranch:false,originalCursor:0,copyCursor:0,cursor:0,weight:70,playing:false,generation:0}
}
export function selected(t:Trial):Pair{
  return t.inBranch&&t.branch?[t.branch,t.pair[1]]:t.pair
}
const position=z.int().min(0).max(application.bound)
const percent=z.int().min(0).max(100)
const key=z.enum(['a','b','local'])
export function update(t:Trial,msg:Action):Trial{
  const paused={...t,playing:false,generation:t.generation+1}
  switch(msg.type){
    case 'ec2':{
      const profile=Profile.parse(msg.profile)
      return {...paused,keys:[t.keys[0],'ec2'],profile,pair:[t.pair[0],run(bind(cloud(profile)))],
        inBranch:false,branch:null,cursor:0,originalCursor:0,copyCursor:0}
    }
    case 'bind':{
      if(t.keys[msg.side]===msg.id)return t
      const keys:Keys=[...t.keys]
      keys[msg.side]=key.parse(msg.id)
      if(keys[0]===keys[1])throw Error('Select two different bindings')
      const pair:Pair=[...t.pair]
      pair[msg.side]=run(bind(catalog[msg.id]))
      return {...paused,keys,pair,profile:keys[1]==='ec2'?t.profile:null,
        inBranch:false,branch:null,cursor:0,originalCursor:0,copyCursor:0}
    }
    case 'weight':return {...paused,weight:percent.parse(msg.value)}
    case 'fork':{
      if(t.inBranch)return t
      const parent=t.pair[0].binding.stack
      if(parent.kind!=='theory')throw Error('A measured pool cannot predict a worker loss')
      const branch=t.branch??run(bind({...parent,workers:parent.workers-1}))
      return {...paused,originalCursor:t.cursor,cursor:t.copyCursor,copyCursor:0,inBranch:true,branch}
    }
    case 'original':return t.inBranch?{...paused,inBranch:false,copyCursor:t.cursor,cursor:t.originalCursor}:t
    case 'seek':return {...paused,cursor:position.parse(msg.at)}
    case 'pause':return paused
    case 'play':return {...paused,playing:t.cursor<application.bound}
    case 'tick':if(!t.playing||msg.generation!==t.generation)return t
    // fall through
    case 'step':{
      const cursor=Math.min(application.bound,t.cursor+1)
      return {...paused,cursor,playing:msg.type==='tick'&&cursor<application.bound}
    }
  }
}

const Saved=z.strictObject({format:z.literal('g7.comparison/1'),rules:z.literal(pin.digest),
  keys:z.tuple([key,z.union([key,z.literal('ec2')])]),profile:Profile.nullable(),
  weight:percent,cursor:position,originalCursor:position,copyCursor:position,inBranch:z.boolean(),
  pair:z.array(z.unknown()).length(2),branch:z.unknown(),comparison:z.unknown()})
export function save(t:Trial){
  const {keys,profile,weight,cursor,originalCursor,copyCursor,inBranch,pair,branch}=t
  const runs=selected(t)
  const comparison={preferences,firstDifference:difference(...runs),...compare(runs,weight)}
  return JSON.stringify({format:'g7.comparison/1',rules:pin.digest,keys,profile,weight,cursor,
    originalCursor,copyCursor,inBranch,pair,branch,comparison})
}
export function restore(raw:string):Trial{
  if(raw.length>128000)throw Error('Comparison too large')
  const doc=Saved.parse(JSON.parse(raw))
  let t=start(doc.keys,doc.profile)
  if(doc.branch!==null){
    t=update({...t,cursor:doc.originalCursor},{type:'fork'})
    if(!doc.inBranch)t=update({...t,cursor:doc.copyCursor},{type:'original'})
  }
  t={...t,cursor:doc.cursor,weight:doc.weight}
  if(save(t)!==JSON.stringify(doc))throw Error('Stack bindings or history differ')
  return t
}
