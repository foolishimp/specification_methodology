import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {simulate, createRun, stepRun, restorePrefix, replay, appendCorrection, forkRun, validateHistory} from '../code/simulation/continuous/simulation/index.ts'
const format = 'multiverse.g7-flow/3'
const base = {"trial": "run-51/hard@1", "branch": "main", "subject": "G7.trade@2", "calendar": {"id": "NY@1", "day": "2026-03-06", "zone": "America/New_York", "deadline": "2026-03-06T17:00-05:00", "readerZone": "Australia/Sydney"}, "cutoff": 1320, "clocks": {"valuation": "utc-minute", "ledger": "utc-minute", "inbox": "utc-minute", "calendar": "utc-minute"}, "mappings": {"P": "inbox", "R": "inbox"}, "unit": "minute", "rule": "hard@1", "roles": ["record", "controller", "desk", "observer"], "protocol": {"type": "inbox/1", "operation": "valuation@3", "links": [{"from": "valuation@3", "type": "part", "to": "calculation@1"}, {"from": "R@3", "type": "producer", "to": "valuation@3"}], "args": {"trade": "trade@2", "mark": "mark@3"}, "argumentOrder": ["trade", "mark"], "supplied": "P", "derived": "R", "needs": {"P": "pnl-slot@1", "R": "risk-slot@1"}, "bindings": {"pnl-slot@1": "P@3", "risk-slot@1": "R@3"}, "scope": "controller", "policy": {"id": "hard@1", "mode": "seal", "required": ["P", "R"]}, "channels": {"start": {"kind": "start", "node": "valuation@3", "owner": "desk@1", "actor": "Desk", "clock": "valuation", "source": "risk@3", "visible": []}, "calculated": {"kind": "calculated", "node": "valuation@3", "owner": "desk@1", "actor": "Desk", "clock": "valuation", "source": "risk@3", "visible": []}, "recorded": {"kind": "recorded", "node": "entry@1", "owner": "ledger@1", "actor": "Ledger", "clock": "ledger", "source": "risk@3", "visible": []}, "desk": {"kind": "desk", "node": "valuation@3", "owner": "desk@1", "actor": "Desk", "clock": "ledger", "source": "risk@3", "visible": ["desk"]}, "P.in": {"kind": "receipt", "node": "D@1", "owner": "controller@1", "actor": "Controller", "clock": "inbox", "source": "pnl@3", "visible": ["controller", "observer"]}, "R.in": {"kind": "receipt", "node": "D@1", "owner": "controller@1", "actor": "Controller", "clock": "inbox", "source": "risk@3", "visible": ["controller"]}, "admit-P": {"kind": "admission", "node": "D@1", "owner": "controller@1", "actor": "Controller", "clock": "inbox", "source": "hard@1", "visible": ["controller"]}, "admit-R": {"kind": "admission", "node": "D@1", "owner": "controller@1", "actor": "Controller", "clock": "inbox", "source": "hard@1", "visible": ["controller"]}, "seal": {"kind": "seal", "node": "D@1", "owner": "controller@1", "actor": "Controller", "clock": "calendar", "source": "NY@1", "visible": ["controller"]}, "close": {"kind": "decision", "node": "D@1", "owner": "controller@1", "actor": "Controller", "clock": "inbox", "source": "hard@1", "visible": ["controller"]}, "ready": {"kind": "decision", "node": "D@1", "owner": "controller@1", "actor": "Controller", "clock": "inbox", "source": "hard@1", "visible": ["controller"]}, "consume": {"kind": "consume", "node": "D@1", "owner": "controller@1", "actor": "Controller", "clock": "inbox", "source": "hard@1", "visible": ["controller"]}, "packet": {"kind": "packet", "node": "D@1", "owner": "controller@1", "actor": "Controller", "clock": "inbox", "source": "hard@1", "visible": ["controller"]}, "correct": {"kind": "correction", "node": "valuation@3", "owner": "desk@1", "actor": "Desk", "clock": "ledger", "source": "risk@4", "visible": ["desk"]}}, "roles": ["record", "controller", "desk", "observer"], "clocks": {"valuation": "utc-minute", "ledger": "utc-minute", "inbox": "utc-minute", "calendar": "utc-minute"}, "calendar": {"id": "NY@1", "day": "2026-03-06", "zone": "America/New_York", "deadline": "2026-03-06T17:00-05:00", "readerZone": "Australia/Sydney"}, "pins": [{"id": "trade@2", "at": 1275, "actor": "Trader", "source": "blotter@2"}, {"id": "mark@3", "at": 1280, "actor": "Desk", "source": "prices@3"}, {"id": "P@3", "at": 1311, "actor": "P&L", "source": "pnl@3"}]}, "stack": "theory@1", "weights": {"id": "preferences@1", "latency": 80, "cost": 20}, "bindings": {"pnl-slot@1": "P@3", "risk-slot@1": "R@3"}, "needs": {"P": "pnl-slot@1", "R": "risk-slot@1"}, "calls": [{"id": "valuation-1", "definition": "valuation@3", "args": {"trade": "trade@2", "mark": "mark@3"}}], "references": [{"id": "desk-risk", "path": ["desk@1", "risk@3"], "call": "valuation-1"}, {"id": "control-risk", "path": ["close@1", "check-R@1"], "call": "valuation-1"}], "pins": [{"id": "trade@2", "at": 1275, "actor": "Trader", "source": "blotter@2"}, {"id": "mark@3", "at": 1280, "actor": "Desk", "source": "prices@3"}, {"id": "P@3", "at": 1311, "actor": "P&L", "source": "pnl@3"}], "start": 1320, "compute": 1, "record": 7, "deliver": 24, "through": 1360, "queue": {"clock": "queue@1", "unit": "ms", "source": "pool@1", "restore": 3000}, "costMinutes": 1}
const oil = {"subject": "oil-terminal@1/finish", "branch": "original", "protocol": {"type": "observed/1"}, "trial": "Shipment-42", "roles": ["Reviewer", "Operator"], "events": [{"subject": "oil-terminal@1/finish", "branch": "original", "id": "finish", "kind": "transfer", "order": 1, "actor": "Operator", "source": "oil-terminal@1/finish", "clock": "terminal", "at": 1075, "effective": 1075, "causes": ["manifest"], "visible": ["Reviewer", "Operator"], "known": {"Operator": 1075, "Reviewer": 1087}}, {"subject": "oil-terminal@1/finish", "branch": "original", "id": "entry", "kind": "recording", "order": 2, "actor": "Ledger", "source": "oil-log@1/entry", "clock": "terminal", "at": 1087, "effective": 1087, "causes": ["finish"], "visible": ["Reviewer", "Operator"], "known": {"Operator": 1087, "Reviewer": 1087}}, {"subject": "oil-terminal@1/finish", "branch": "original", "id": "accepted", "kind": "acceptance", "order": 3, "actor": "Reviewer", "source": "oil-log@1/accepted", "clock": "terminal", "at": 1095, "effective": 1095, "causes": ["entry"], "visible": ["Reviewer", "Operator"], "known": {"Operator": 1095, "Reviewer": 1095}}], "through": 1095, "complete": true, "inputs": [{"id": "manifest", "at": 0, "source": "Synthetic jetty log \u00b7 42"}], "clocks": {"terminal": "local-minute"}}
const commands = [{type:'run', actor:'Scheduler', source:'schedule@1'}]
function input(mode='seal', changes:Record<string,unknown>={}) {
 const plan=structuredClone(base)
 Object.assign(plan,changes)
 plan.protocol.policy.mode=mode
 plan.rule=mode==='wait'?'wait@1':'hard@1'
 plan.trial='private-test/'+plan.rule
 plan.protocol.policy.id=plan.rule
 for (const c of Object.values(plan.protocol.channels)) if(c.source==='hard@1')c.source=plan.rule
 return {format,plan,commands:structuredClone(commands)}
}
const event=(h:any,id:string)=>h.events.find((e:any)=>e.id===id)
const roundtrip=<T>(x:T):T=>JSON.parse(JSON.stringify(x))

test('hard close derives from actual receipts, stays blocked after late delivery',()=>{
 const source=input();const before=roundtrip(source); const {history:h}=simulate(source)
 assert.deepEqual(source,before)
 assert.equal(event(h,'close').state,'blocked')
 assert.deepEqual(event(h,'close').inputs.P,{required:true,available:true,admitted:true,consumed:false})
 assert.deepEqual(event(h,'close').inputs.R,{required:true,available:false,admitted:false,consumed:false})
 assert.equal(event(h,'R.in').at,1352); assert.equal(event(h,'admit-R'),undefined)
 assert.equal(event(h,'packet'),undefined)
})
test('waiting distinguishes withheld delivery, compute delay, and unrelated queue restoration',()=>{
 const waiting=simulate(input('wait')).history
 assert.equal(event(waiting,'close').state,'waiting');assert.equal(event(waiting,'ready').at,1352)
 const withheld=simulate(input('wait',{deliver:null})).history
 assert.equal(event(withheld,'packet'),undefined);assert.equal(event(withheld,'R.in'),undefined)
 const slow=simulate(input('wait',{compute:25,deliver:0,costMinutes:25})).history
 assert.equal(event(slow,'R.in').at,1352);assert.equal(event(slow,'calculated').at,1345)
 const source=input(); source.plan.queue.restore=2000
 assert.deepEqual(simulate(source).history.events,simulate(input()).history.events)
})
test('same-minute work then receipts, admissions, seal; earlier start is not receipt',()=>{
 const equal=simulate(input('seal',{start:1288})).history
 assert.equal(event(equal,'close').state,'ready')
 assert.ok(event(equal,'R.in').order<event(equal,'seal').order)
 assert.ok(event(equal,'admit-R').order<event(equal,'seal').order)
 assert.equal(event(equal,'packet').at,1320)
 const late=simulate(input('seal',{start:1319})).history
 assert.equal(event(late,'R.in').at,1351);assert.equal(event(late,'close').state,'blocked')
 assert.equal(event(simulate(input('seal',{start:1280})).history,'close').state,'ready')
})
test('policy obligations and channels are data; optional P is not consumed',()=>{
 const source=input();source.plan.protocol.policy.required=['R']
 source.plan.start=1288
 source.plan.protocol.channels.start.actor='Changed owner'
 const h=simulate(source).history
 assert.equal(event(h,'start').actor,'Changed owner')
 assert.equal(event(h,'close').inputs.P.consumed,false)
 assert.deepEqual(event(h,'consume').roles,['R'])
})
test('full and single-minute steps agree across JSON restart with no caches',()=>{
 const source=input('wait');let state=createRun(source);let steps=0
 while(!state.done){ state=stepRun(roundtrip(state));assert.ok(++steps<30) }
 assert.deepEqual(state.history,simulate(source).history)
 assert.equal(state.history.costMinutes,1)
})
test('actual prefix restoration has no future events and reproduces blocked decision',()=>{
 const h=simulate(input()).history
 const prefix=restorePrefix(h,1320)
 assert.equal(prefix.through,1320);assert.equal(prefix.complete,false)
 assert.ok(prefix.events.every((e:any)=>e.at<=1320))
 const a=replay(h,{position:1320,known:1320,role:'controller'})
 const b=replay(roundtrip(prefix),{position:1320,known:1320,role:'controller'})
 assert.deepEqual(a.events,b.events);assert.equal(b.decision.state,'blocked')
 assert.equal(b.decision.support,'established')
 assert.equal(event(prefix,'R.in'),undefined)
 assert.throws(()=>replay(prefix,{position:1352,known:1352,role:'controller'}))
})
test('missing seal holds absence; broken cause refuses; imported decision cannot invent seal',()=>{
 const h=restorePrefix(simulate(input()).history,1320)
 const partial=roundtrip(h);partial.events=partial.events.filter((e:any)=>!['seal','close'].includes(e.id))
 partial.events.forEach((e:any,i:number)=>e.order=i+1)
 assert.equal(replay(partial,{position:1320,known:1320,role:'controller'}).decision.support,'unresolved')
 const broken=roundtrip(h);broken.events=broken.events.filter((e:any)=>e.id!=='seal')
 broken.events.forEach((e:any,i:number)=>e.order=i+1)
 assert.throws(()=>validateHistory(broken),/cause|seal/i)
 const receipt=simulate(input()).history;event(receipt,'R.in').causes=['start']
 assert.throws(()=>validateHistory(receipt),/cause|receipt/i)
})
test('desk knows recording at 17:08; controller does not; repeated readers leave owner unchanged',()=>{
 const h=simulate(input()).history;const before=roundtrip(h)
 const desk=replay(h,{position:1328,known:1328,role:'desk'})
 const controller=replay(h,{position:1328,known:1328,role:'controller'})
 assert.ok(desk.events.some((e:any)=>e.id==='desk'))
 assert.ok(!controller.events.some((e:any)=>e.id==='desk'||e.id==='R.in'))
 for(let i=0;i<3;i++)replay(h,{position:1328,known:1328,role:'controller'})
 assert.deepEqual(h,before)
})
test('correction appends only, preserves earlier effective time and existing packet',()=>{
 for(const mode of ['seal','wait']){
  const h=simulate(input(mode)).history;const before=roundtrip(h)
  const amended=appendCorrection(h,{type:'correct',at:1361,source:'risk@4',target:'desk'})
  assert.deepEqual(h,before);assert.deepEqual(amended.events.slice(0,-1),h.events)
  assert.equal(event(amended,'correct').effective,1320)
  assert.deepEqual(event(amended,'correct').causes,['desk','amend'])
  assert.deepEqual(replay(amended,{position:1320,known:1320,role:'controller'}).events,replay(h,{position:1320,known:1320,role:'controller'}).events)
 }
 assert.throws(()=>appendCorrection(simulate(input()).history,{type:'correct',at:1361,source:'wait@1',target:'desk'}))
})
test('fork before delivery preserves prefix and recomputes dependent future',()=>{
 const source=input('wait');const original=simulate(source).history
 let state=forkRun(source.plan,restorePrefix(original,1328),{branch:'delivery-copy',deliver:null})
 while(!state.done)state=stepRun(roundtrip(state))
 assert.equal(event(state.history,'R.in'),undefined);assert.equal(event(state.history,'packet'),undefined)
 assert.deepEqual(state.history.events.map((e:any)=>({...e,branch:'main'})),original.events.filter((e:any)=>e.at<=1328))
 assert.equal(event(original,'packet').at,1352)
 assert.throws(()=>forkRun(source.plan,original,{branch:'too-late',deliver:0}))
})
test('reject invalid format, clocks, bindings, commands and temporal causes',()=>{
 assert.throws(()=>simulate({...input(),format:'multiverse.g7-flow/2'}))
 const bad=input();bad.plan.clocks.ledger='local-minute';bad.plan.protocol.clocks.ledger='local-minute'
 assert.throws(()=>simulate(bad),/clock|mapping/i)
 const drift=input();drift.plan.bindings['risk-slot@1']='other@1';assert.throws(()=>simulate(drift))
 const badCommand=input();(badCommand.commands[0] as any).type='read';assert.throws(()=>simulate(badCommand))
 const h=simulate(input()).history;event(h,'recorded').at=1310;assert.throws(()=>validateHistory(h))
})
test('observed history retains all five oil stops and never executes a simulation',()=>{
 const counts=[0,0,0,2,3]
 for(const [i,position] of [1075,1077,1080,1087,1095].entries()){
  const original=replay(oil,{position,known:position,role:'Reviewer'})
  const prefix=restorePrefix(oil,position)
  assert.equal(original.events.length,counts[i])
  assert.deepEqual(replay(prefix,{position,known:position,role:'Reviewer'}).events,original.events)
 }
 assert.equal(replay(oil,{position:1075,known:1075,role:'Operator'}).events.length,1)
 assert.throws(()=>simulate({format,plan:oil,commands}))
})

test('partial recorded decision without seal is an assertion with unresolved support',()=>{
 const h=restorePrefix(simulate(input()).history,1320)
 h.events=h.events.filter((e:any)=>e.id!=='seal')
 h.events.forEach((e:any,i:number)=>{e.order=i+1;e.causes=e.causes.filter((id:string)=>id!=='seal')})
 const answer=replay(h,{position:1320,known:1320,role:'controller'})
 assert.equal(answer.decision.support,'unresolved')
 assert.equal(answer.decision.state,'unresolved')
 assert.equal(answer.decision.recordedState,'blocked')
 h.complete=true
 assert.throws(()=>validateHistory(h),/seal/i)
})
test('restart refuses altered past schedule, input and declaration despite valid causal references',()=>{
 let s=createRun(input('wait'))
 while(!event(s.history,'desk'))s=stepRun(s)
 const wrongTime=roundtrip(s);event(wrongTime.history,'calculated').at+=1
 assert.throws(()=>stepRun(wrongTime),/schedule|timing/i)
 const wrongInput=roundtrip(s);wrongInput.history.inputs[0].source='different@1'
 assert.throws(()=>stepRun(wrongInput),/input|pin/i)
 const wrongQueue=roundtrip(s);wrongQueue.history.queue.restore=42
 assert.throws(()=>stepRun(wrongQueue),/queue|assumption/i)
})
test('imports reject reversed same-minute receipts and events without a call',()=>{
 const source=input('wait',{start:1279,compute:0,record:0,deliver:32,costMinutes:0})
 source.plan.pins[1].at=1279;source.plan.protocol.pins[1].at=1279
 const h=simulate(source).history
 assert.equal(event(h,'R.in').at,event(h,'P.in').at)
 const reversed=roundtrip(h)
 const middle=reversed.events.filter((e:any)=>['P.in','R.in','admit-P','admit-R'].includes(e.id))
 const others=reversed.events.filter((e:any)=>!middle.includes(e))
 const pivot=others.findIndex((e:any)=>e.at>=1311)
 others.splice(pivot,0,...middle.slice(2),...middle.slice(0,2))
 reversed.events=others;reversed.events.forEach((e:any,i:number)=>e.order=i+1)
 assert.throws(()=>validateHistory(reversed))
 const missingCall=roundtrip(h);delete event(missingCall,'start').call
 assert.throws(()=>validateHistory(missingCall))
})
test('fork recomputes delivery at a new minute and refuses hidden changes to plan',()=>{
 const source=input('wait');const h=simulate(source).history
 const prefix=restorePrefix(h,1328)
 let fork=forkRun(source.plan,prefix,{branch:'fast',deliver:1})
 while(!fork.done)fork=stepRun(fork)
 assert.equal(event(fork.history,'packet').at,1329)
 assert.equal(event(h,'packet').at,1352)
 const changed=roundtrip(source.plan);changed.compute=4;changed.costMinutes=4
 assert.throws(()=>forkRun(changed,prefix,{branch:'illegal',deliver:1}))
 assert.throws(()=>forkRun(source.plan,prefix,{branch:'rewrites-time',deliver:0}))
})
test('observed clocks never acquire a guessed cross-clock conversion',()=>{
 const h=roundtrip(oil)
 h.clocks.ledger='local-minute';event(h,'entry').clock='ledger'
 assert.throws(()=>validateHistory(h),/clock|mapping/i)
})


test('fresh process replay and restart consume only supplied JSON after dropping all caches',()=>{
 const source=input('wait');let state=createRun(source)
 while(!event(state.history,'desk'))state=stepRun(state)
 const moduleURL=new URL('../code/simulation/continuous/simulation/index.ts',import.meta.url).href
 const call=(operation:string,value:unknown)=>JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',
  `import {readFileSync} from 'node:fs'; import * as api from ${JSON.stringify(moduleURL)}; const input=JSON.parse(readFileSync(0,'utf8')); process.stdout.write(JSON.stringify(api.${operation}(...input)));`],
  {input:JSON.stringify(value),encoding:'utf8'}))
 assert.deepEqual(call('stepRun',[state]),stepRun(state))
 const prefix=restorePrefix(simulate(input()).history,1320)
 const question={position:1320,known:1320,role:'controller'}
 assert.deepEqual(call('replay',[prefix,question]),replay(prefix,question))
})
