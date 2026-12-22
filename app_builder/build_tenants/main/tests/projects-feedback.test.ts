// T-004 · REQ-UX-001, REQ-UX-003, REQ-UX-004. No browser or real I/O.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {initial} from '../code/projects/host.ts'
import {createProject} from '../code/projects/state.ts'
import {examples} from '../code/projects/examples.ts'
import {pin,ref,stamp} from '../code/projects/model.ts'
import {context,empty,preview,update,type Msg} from '../code/projects/feedback/note.ts'

const model=examples[0], active=pin(model)
const project=createProject('example-id','Private project title')
const shelf={...initial.shelf,catalog:[model]}
const selected={...initial,shelf,project:{...project,members:[{...active,stamp:stamp(model)}],
  view:{...project.view,layer:'list' as const,active,selection:ref(active,'work-authority')}}}
const opened={type:'open',here:context(selected,'3493a721dfbc')} as const
const note={type:'edit',note:'The connection was easy to follow.'} as const

test('Context distinguishes shelf, empty project, overview, search and the exact pinned selection',()=>{
  const before=JSON.stringify(selected)
  assert.match(context(initial,null),/Projects shelf/)
  assert.match(context({...initial,project},null),/Choose models/)
  const overview={...selected.project,view:project.view}
  assert.match(context({...selected,project:overview},null),/Map · Project overview/)
  assert.match(context({...selected,project:{...overview,view:{...project.view,active}}},null),/Map · Model overview/)
  const line=opened.here
  assert.match(line,/Build 3493a721dfbc/)
  assert.match(line,/List · Item/)
  for(const s of ['example-id','stdo-method','revision "1"','work-authority'])assert.ok(line.includes(s))
  const search=context({...selected,project:{...selected.project,view:{...selected.project.view,query:'Private search'}}},null)
  assert.match(search,/Search results/)
  for(const s of [line,search])assert.doesNotMatch(s,/Private|admission|Before work|Authority to start|STDO Method|TICKETS/i)
  assert.equal(JSON.stringify(selected),before)
})

test('A changed or missing source keeps the original IDs and omits replacements and arbitrary build metadata',()=>{
  for(const catalog of [[],[{...model,revision:'later'}],[{...model,title:'Conflict'}]]){
    const line=context({...selected,shelf:{...shelf,catalog}},'../Private')
    assert.match(line,/Unavailable/)
    assert.match(line,/revision "1"/)
    assert.match(line,/work-authority/)
    assert.doesNotMatch(line,/later|Conflict|Private/)
  }
  for(const invalid of [null,'not-a-build!','ABCDEF123456','0123456789abc','0123456789ab\n']){
    assert.match(context(initial,invalid),/Build unknown/)
  }
})

test('Copy requires a note and a separate request. Closing preserves the original context until cleared',()=>{
  let s=update(empty,opened)
  assert.equal(update(s,{type:'copy'}).cmd,null)
  s=update(update(s,note),{type:'close'})
  s=update(s,{type:'open',here:context(initial,null)})
  assert.equal(s.draft?.context,opened.here)
  const body=preview(s.draft!)
  assert.ok(body.includes(note.note)&&body.includes(opened.here))
  s=update(s,{type:'copy'})
  assert.deepEqual(s.cmd,{kind:'copy',id:1,text:body})
  assert.equal(update(s,{type:'copy'}).cmd,null)
  s=update(s,{type:'clear'})
  assert.equal(s.draft?.note,'')
  assert.equal(s.draft?.context,s.here)
  assert.equal(update(s,{type:'receipt',id:1,ok:true}).outcome,'idle')
})

test('Replay records only explicit clipboard writes and ignores a late response from an older copy',()=>{
  const messages:Msg[]=[opened,note,{type:'copy'},{type:'close'},opened,{type:'copy'},
    {type:'receipt',id:1,ok:true},{type:'receipt',id:2,ok:false},{type:'copy'},{type:'receipt',id:3,ok:true}]
  let s=empty
  const actions=[]
  for(const message of messages){
    s=update(s,message)
    if(s.cmd)actions.push(s.cmd.kind)
    if(message.type==='receipt')assert.equal(s.outcome,['','pending','manual','copied'][message.id])
  }
  assert.deepEqual(actions,['open','copy','restore','open','copy','select','copy'])
  assert.equal(s.draft?.note,note.note)
})
