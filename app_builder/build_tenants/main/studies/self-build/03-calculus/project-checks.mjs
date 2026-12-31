import {sha} from '../../navigation-calculus-5/catalogue.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import React from 'react'
import {transformSync} from 'esbuild'
import {Model} from '../../../code/projects/model.ts'
import {Project,update,connections,connectionPlace} from '../../../code/projects/state.ts'
import {transition} from '../../../code/projects/host.ts'
import {save,load} from '../../../code/projects/storage.ts'
import {investigation} from '../../../code/executive/sidecar/investigation.ts'
import {replay} from './calculus.ts'
import {raw} from './witnesses.mjs'

// Compile only the actual Back element from the checked toolbar source.
// React returns its props. The test respects disabled and calls the handler once.
const source=readFileSync(new URL('../../../code/projects/Projects.tsx',import.meta.url),'utf8')
const [button]=source.match(/<button [^>]*aria-label="Back"[\s\S]*?<\/button>/g)
const {code}=transformSync('export function control(project,send,React,ArrowLeft){return ('+button+')}',
  {loader:'tsx',format:'esm'})
const {control}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))

function store(project,interrupt=false){
  const key='multiverse.v1.project.'+project.id
  let bytes=JSON.stringify(project),writes=0
  return {length:1,key:i=>i===0?key:null,get writes(){return writes},
    getItem(k){
      assert.equal(k,key)
      if(writes&&interrupt)throw Error('lost readback')
      return bytes
    },
    setItem(k,value){assert.equal(k,key);writes++;bytes=value},
    inspect(){return JSON.parse(bytes)}
  }
}
function evidence(data){
  const seed=data.inputs['project-recovery@1']
  const models=Model.array().parse(seed.models)
  let p=Project.parse(seed.project)
  for(const label of ['uses','tested by']){
    const c=connections(p,models,p.view.selection).find(x=>x.link.label===label&&x.direction==='out')
    const fromFocus=connectionPlace(c.ref,c.direction,c.link)
    p=update(p,models,{type:'view',patch:{x:41,y:-7,zoom:1.25,scrollY:59}}).project
    p=update(p,models,{type:'follow',link:c.link,fromFocus}).project
  }
  p=update(p,models,{type:'view',patch:{focus:'evidence'}}).project
  const disk=store(p)
  const {projects:[project],issues}=load(models,disk)
  assert.deepEqual(issues,[])
  assert.deepEqual(project,p)
  assert.equal(project.view.selection.item,'test')
  return {receiver:'projects',project,models}
}

export function projects(data,run){
  const input=evidence(data),{project,models}=input
  const back={op:'back'},sequence=[back]
  const result=run('button',input,sequence)
  const {host}=result.initial.projects
  assert.deepEqual(host.commands,[{kind:'focus',place:'evidence',scrollY:0}])
  const clicks=[]
  const render=p=>control(p,m=>clicks.push(m),React,'span').props
  const props=render(project)
  assert.equal(props.disabled,false)
  props.onClick()
  assert.deepEqual(clicks,[{type:'navigate',msg:{type:'back'}}])
  assert.deepEqual(result.steps[0].messages,clicks)
  const target=project.trail.at(-1)
  assert.equal(target.selection.item,'match')
  const expected={...project,view:target,trail:project.trail.slice(0,-1)}
  assert.deepEqual(result.final.projects.host,transition(host,clicks[0]))
  assert.deepEqual(result.final.projects.host.project,expected)
  assert.deepEqual(result.effects,[{kind:'focus',place:target.focus,scrollY:59}])
  const empty={...project,trail:[]}
  assert.equal(render(empty).disabled,true)
  const inert=run('empty',{...input,project:empty},sequence,{},'empty trail')
  assert.deepEqual(inert.final,inert.initial)
  const forced=transition(inert.initial.projects.host,clicks[0])
  assert.equal(forced.notice.text,'No previous visit.')
  assert.deepEqual(forced.commands,[])
  const other={...project,trail:[{...target,scrollY:23,focus:'location',x:-77}]}
  const changed=run('changed visit',{...input,project:other},sequence)
  assert.deepEqual(changed.effects,[{kind:'focus',place:'location',scrollY:23}])
  assert.equal(changed.final.projects.host.project.view.x,-77)
  assert.throws(()=>replay({...input,project:other},result),/stale receiver/)
  assert.throws(()=>run('bad source',{...input,models:models.slice(1)},sequence),/stale member/)
  assert.throws(()=>Project.parse({...project,format:'multiverse.project/2'}))

  const write={op:'save'},privateGrant={rights:['view','private']}
  const saveCommand={kind:'save',id:1,project:expected,previous:project}
  const commandSha256=sha(JSON.stringify(saveCommand))
  for(const interrupt of [false,true]){
    const disk=store(project,interrupt)
    const receipt=save(expected,project,disk)
    const status=interrupt?'completion_unknown':'completed'
    assert.equal(receipt.status,status)
    const trace=run(status,input,[back,write,...(interrupt?[write]:[])],privateGrant,
      interrupt?status:'complete',[{id:1,commandSha256,...receipt}])
    assert.equal(trace.steps.length,2)
    assert.deepEqual(trace.effects.map(e=>e.kind),interrupt?['focus','save']:['focus','save','load'])
    assert.deepEqual(trace.effects[1],saveCommand)
    assert.equal(disk.writes,1)
    assert.deepEqual(disk.inspect(),expected)
    if(interrupt){
      const held=trace.final.projects.host
      assert.deepEqual(held.uncertain,trace.effects[1])
      assert.deepEqual(transition(held,{type:'save'}).commands,[])
      const checked=transition(held,{type:'loaded',shelf:load(models,store(disk.inspect()))})
      assert.equal(checked.uncertain,null)
      assert.deepEqual(checked.confirmed,expected)
    }
    const swapped=structuredClone(trace)
    swapped.effects.reverse()
    assert.throws(()=>raw(input,swapped))
    assert.throws(()=>replay(input,swapped),/mismatch/)
  }
  run('wrong receipt',input,[back,write,back],privateGrant,'unmatched outcome',
    [{id:1,commandSha256:sha(JSON.stringify({...saveCommand,project:other})),status:'completed',message:'another save'}])
  const unchanged=store(project)
  unchanged.setItem=()=>{throw Error('denied')}
  const refused=save(expected,project,unchanged)
  assert.equal(refused.status,'not_effected')
  const failed=run('failed save',input,[back,write,back],privateGrant,'not_effected',
    [{id:1,commandSha256,...refused}])
  assert.deepEqual(failed.final.projects.host.confirmed,project)
  assert.deepEqual(unchanged.inspect(),project)
  const revoked=run('revoked save',input,[back,write],{...privateGrant,revokedAt:1},'revoked')
  assert.deepEqual(revoked.effects,result.effects)

  const id='c506b165-9f4c-49bc-a486-27fa6188dc5f'
  const consent={id,project,point:investigation(project,models),index:0}
  const share={op:'share',id},show={op:'show',id,index:0}
  const permission={consent,actor:'reader'}
  run('no consent',input,[share],{},'no consent')
  run('denied citation',input,[share,show],{consent:{...consent,index:null}},'ungranted citation')
  run('revoked proxy',input,[share,show],{...permission,revokedAt:1},'revoked')
  run('route changed',input,[back,share],permission,'stale consent')
  const once=run('explicit citation',input,[share,show,{op:'returnCitation'},show],permission,'inactive share')
  assert.deepEqual(once.effects,[{type:'share',id,seq:1,point:consent.point}])
  assert.equal(once.final.projects.session.active.phase,'returned')
  assert.deepEqual(once.final.projects.host,host)
  const withdrawn=run('withdraw',input,[share,{op:'withdraw'},show],permission,'inactive share')
  assert.deepEqual(withdrawn.effects.map(e=>e.type),['share','withdraw'])
  run('submission',input,[share,show,{op:'submit'}],permission,'no domain authority')
}
