// Replay only the expanded messages. This path doesn't know recipe names or use
// the interpreter. It never calls storage, the DOM, a broker or a command runner.
import assert from 'node:assert/strict'
import {initial,transition,save,restore,projection,subject} from '../../navigation-calculus-5/navigation.mjs'
import {atlas} from '../../navigation-calculus-5/geometry.mjs'
import {capturePin,openPin,fresh} from '../../navigation-calculus-5/workspace.mjs'
import {transition as host} from '../../../code/projects/host.ts'
import {transition as sidecar} from '../../../code/executive/sidecar/protocol.ts'

export function raw(input,trace){
  const state=input.receiver==='lab'
    ? {receiver:'lab',lab:{nav:initial(input.data),drawing:'Terrain',hud:{current:fresh(),layouts:[],pins:[]}}}
    : structuredClone(trace.initial)
  const ordered=[]
  for(const step of trace.steps){
    const batch=[]
    for(const m of step.messages){
      if(state.receiver==='lab'){
        const {data:d}=input,{lab:l}=state
        if(m.type==='draw')l.drawing=m.drawing
        else if(m.type==='pin'){
          assert.deepEqual(m.pin,capturePin(l.nav.visit))
          l.hud.pins.push(m.pin)
        }else if(m.type==='visitPin')l.nav=openPin(d,atlas(d,l.nav.positions),l.nav,l.hud.pins[m.index])
        else l.nav=transition(d,l.nav,m)
        assert.deepEqual(restore(d,save(d,l.nav)),l.nav)
      }else{
        const p=state.projects
        if(['navigate','save','receipt'].includes(m.type)){
          p.host=host(p.host,m)
          batch.push(...p.host.commands)
        }else{
          const next=sidecar(p.session,m)
          p.session=next.state
          if(m.type==='share')p.spent=true
          if(next.command)batch.push(next.command)
        }
      }
    }
    const o=step.view?.observation
    if(o){
      const v=state.lab.nav.visit,n=subject(input.data,v)
      assert.deepEqual(o.visit,v)
      assert.equal(o.id,n.id)
      assert.equal(o.revision,n.revision)
      assert.deepEqual(o.answer,projection(input.data,v,n))
    }
    assert.deepEqual(state,step.state)
    assert.deepEqual(batch,step.effects)
    ordered.push(...batch)
  }
  assert.deepEqual(state,trace.final)
  assert.deepEqual(ordered,trace.effects)
}
