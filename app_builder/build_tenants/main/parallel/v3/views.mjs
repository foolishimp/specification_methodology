import assert from 'node:assert/strict'
import {localMinute} from '../../code/simulation/time.ts'

// Only local coordinates travel here. No run handle or writable history.
export function navigate({visit,command}){
  assert.deepEqual(command.question,visit.question,'expired visit')
  const next=structuredClone(visit)
  switch(command.type){
    case 'camera':
      assert.ok(['isometric','top-down','text'].includes(command.value))
      next.camera=command.value
      break
    case 'perspective':
      assert.ok(['timeline','systems','responsibility'].includes(command.value))
      next.perspective=command.value
      break
    case 'pin': next.pinned=true; break
    default: throw Error('unknown local command')
  }
  return next
}

export function project({answer,diagnosis,nextVisit}){
  const {question,confirmed,calendar,facts}=answer
  assert.deepEqual(question,diagnosis.question,'wrong diagnosis')
  assert.deepEqual(confirmed,diagnosis.confirmed,'wrong position')
  assert.deepEqual(question,nextVisit.question,'wrong visit')
  const {camera,perspective,focus,pinned}=nextVisit
  const lanes=facts.map(({id,kind,at,actor,causes,inputs})=>({
    id,kind,actor,causes,...(inputs?{inputs}:{}),
    local:localMinute(calendar.day,at,calendar.zone),
    reader:localMinute(calendar.day,at,calendar.readerZone)
  }))
  if(perspective==='responsibility'){
    const owners=new Map(answer.relations.filter(r=>r.type==='owner').map(r=>[r.event,r]))
    for(const lane of lanes)assert.ok(owners.get(lane.id)?.to,'missing owner')
    lanes.sort((a,b)=>owners.get(a.id).actor.localeCompare(owners.get(b.id).actor))
  }
  return {question,confirmed,camera,perspective,focus,pinned,state:diagnosis.state,lanes}
}
