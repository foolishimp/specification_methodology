// Inspect the comparison through the existing Projects format. These are review
// projections of three definitions. They do not execute Lean or import a grant.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {Model,pin,ref,findItem} from '../../code/projects/model.ts'
import {createProject,update} from '../../code/projects/state.ts'
const out=resolve(process.argv[2])
const read=name=>JSON.parse(readFileSync(out+'/'+name+'.json'))
const rows=read('cases'), play=read('play')
const requests=read('requests'), actual=read('actual')
assert.equal(actual.length,72)
assert.deepEqual(actual,read('lean'))
const receipt=rows.find(r=>r.id==='P.in'&&r.at===1352&&r.role==='record')
assert.equal(receipt.previous,'R@3')
assert.equal(receipt.priorBack,'start')
assert.deepEqual(receipt.expected,[])
assert.equal(receipt.moved,false)
assert.equal(receipt.returned,'P.in')
assert.deepEqual(play.map(p=>p.width),[1280,390])
for(const p of play){
  assert.match(p.beforeExit,/P\.in/)
  assert.match(p.onReturn,/Run simulation/)
  assert.doesNotMatch(p.onReturn,/resume|restore|return to/i)
}
assert.equal(requests.length,actual.length)
const design='build_tenants/main/design/induction/'
const evidence='specification/proposals/formal-induction/evidence/'
const product='specification/proposals/formal-induction/PRODUCT-addition.md'
const host='build_tenants/main/studies/project-play/'
const revision='mv.return.2'
const definition=(id,title,summary)=>({format:'multiverse.model/1',id:'mv.'+id,revision,
  title,summary,owner:'Multiverse · Phase 0 review',items:[],links:[]})
const inspection=definition('inspection','01 · Investigation','How does a Product promise constrain a particular move?')
const record=definition('record','02 · Record','Which producer belongs to the selected event in this disclosed record?')
const visits=definition('visits','03 · Visits','What can the modeller recover on the way back?')
const refs=new Map()
function add(m,id,title,kind,basis,summary,source,detail,requires=[]){
  assert.ok(!refs.has(id))
  m.items.push({id,title,kind,summary,basis,requires,evidence:[{title:kind,source,detail}]})
  refs.set(id,ref(pin(m),id))
}
add(inspection,'promise','Can I return to my evidence?','Product proposal','interpreted',
  'Follow the source of a result and recover the investigation. Start with the requirement, then compare a wrong jump, a valid visit and a lost return.',
  product,'Review candidate. The current Product remains in force.')
add(inspection,'requirement','Respect the selected occurrence','Requirement 03','interpreted',
  'Use the event I selected. Stay here when there is no producer. Resume must restore my place across project changes. If access or the location is lost, explain the gap and retain permitted references.',
  design+'requirements.md','Refines REQ-UX-001, REQ-UX-003 and REQ-BUILD-003. Project exit is still open.')
add(inspection,'law','Resolve one permitted move','Lean · Inspection','derived',
  'Require a current choice for this event. A live matching choice moves. A successful move has a producer witness. Back restores the origin. A refusal preserves the visit.',
  design+'Return.lean','Inspection.exact_source, refusal_stays and return_exact. Assumes a faithfully disclosed record and snapshot.', ['record','visit'])
add(inspection,'binding','Bind the decision to Play','Design and code','observed',
  'Filter producer edges by event, map to destinations, bind the menu to the current read and push the actual origin. The host supplies the roles and allowed data.',
  host+'visits.mjs','See also candidate/selection.ts. One producer at most per event in this example.')
add(record,'witness','Prove the producer belongs here','Lean · Record','derived',
  'A displayed target must have a matching producer relation for this event in this record. A neighbouring event cannot supply it.',
  design+'Return.lean','Record.target_has_witness. This proof assumes the input belongs to the disclosed cut.')
add(record,'wrong','P&L went to the wrong producer','Historical counterexample','observed',
  'Select P.in at 17:32 as record inspector. The earlier version jumps to R@3. Back selects start. The receipt has no producer here.',
  evidence+'cases.json','G7.trade@2 · run-51/hard@1 · record · 1352 · P.in. The historical run is preserved.')
add(record,'corrected','The receipt stays selected','Corrected implementation','observed',
  'The later version offers no producer for P.in. It preserves the receipt. Both versions received the same disclosed answer.',
  evidence+'cases.json','The earlier behaviour diverged on 32 of 67 selections. The earlier fallback is visible in the source. Responsibility remains open.')
add(visits,'address','Restore the original visit','Lean · Visits','derived',
  'Entering pushes the exact place onto a private stack. Back pops that place. A saved address carries no authority.',
  design+'Return.lean','Visits.back_enter. Place contains a selection and an opaque snapshot. Browser fidelity is tested separately.')
add(visits,'success','Valuation returns to its source','Positive control','observed',
  'Select Valuation begins. Follow producer opens Risk result. Back restores Valuation begins and keyboard focus. View B retains its reader and time.',
  evidence+'play.json','Verified inside Play at 1280 and 390 pixels. This does not establish cross-project return.')
add(visits,'loss','Switching projects loses the visit','Open gap','observed',
  'Select P&L received. Open The build chain, then G7 trade. Only the setup returns. A new explicit run starts with one pane and no receipt selected.',
  evidence+'play.json','No return address or loss notice on this route. Compare Project Play app.jsx, leave().')
add(visits,'decision','Keep the investigation open','T-051','interpreted',
  'Preserve the local Back operation. Test the missing handoff with a copy, two placements and a changed permission before accepting continuity.',
  '.ai-workspace/tickets/backlog/T-051-investigation-continuity.md','The Product owner decides the promise. No ticket closure, adoption or new grant.')
function link(from,to,label,kind='relation',input){
  const origin=refs.get(from)
  const m=[record,visits,inspection].find(m=>m.id===origin.model)
  m.links.push({from,to:refs.get(to),kind,label,...input&&{input}})
}
link('promise','requirement','Requires')
link('requirement','law','Formalised locally by')
link('law','witness','Uses the disclosed record','input','record')
link('law','address','Uses a private stack','input','visit')
link('law','binding','Implemented by')
link('binding','wrong','Explains the earlier failure','evidence')
link('wrong','corrected','Compare the same receipt')
link('binding','corrected','Checks a refusal','evidence')
link('binding','success','Checks a valid move','evidence')
link('success','loss','Change the project')
link('requirement','loss','Still fails on exit','evidence')
link('loss','decision','Reopen the decision')
const models=[inspection,record,visits].map(m=>Model.parse(m))
for(const m of models)for(const edge of m.links)assert.ok(findItem(models,edge.to))
let project=createProject('mv-phase-zero','Why did I lose my place?')
function apply(message){
  const next=update(project,models,message)
  assert.ok(!next.error,next.error)
  project=next.project
}
for(const m of models)apply({type:'add',pin:pin(m)})
apply({type:'select',ref:refs.get('promise')})
for(const [name,data] of Object.entries({models,project})){
  writeFileSync(out+'/'+name+'.json',JSON.stringify(data,null,2)+'\n')
}
