// 261220-135643-6e41 • DESIGN.md • REQ-UX-001/002/004, REQ-MODEL-002/004.
// Start each message log from cold state. The example supplies time and responses,
// the library serial supplies identities. No random values or wall clock enter.
// trade.test.ts checks the economics independently. Here the entire trace must
// travel with its command, and no additional commands may appear.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,update,type Cmd,type Msg,type State} from '../code/state.ts'
import {baseline,blank,empty,type Library,type Plan,type Run,type Pin} from '../code/contracts.ts'
import {evaluate} from '../code/trade.ts'
import {details,publication} from '../code/catalogue.ts'

const focus=(target:string):Cmd=>({kind:'focus',target})
const heading=focus('heading'), dialog=focus('dialog-title'), trace=focus('trace')
const saved=focus('drafts-button')
const read:Cmd={kind:'read'}
const start:Msg={type:'start'}
const request=(before:Library,next:Library,action:'save'|'run'|'delete')=>
  ({id:action+'-'+next.serial,before,next,action})
const write=(req:ReturnType<typeof request>):Cmd=>({kind:'save',request:req})
const completed=(id:string):Msg=>({type:'result',id,outcome:'completed'})
const load=(data:Library):Msg=>({type:'loaded',data})
const fixing:Pin={key:'fixing',rev:'A'}
const ready:State={
  library:empty(),storage:'ok',page:'models',pin:fixing,section:'Overview',query:'',
  draftStage:0,draftChanged:false,plan:baseline,projection:'Outcome',cursor:0,
  notice:'',error:'',trial:340,draftSearch:false
}
const boot=[start,load(empty())]

function replay(messages:Msg[],commands:Cmd[],end:Partial<State>) {
  const log:Cmd[]=[]
  let s=initial()
  for(const message of messages){
    const before=structuredClone([s,message])
    const [next,batch]=update(s,message)
    assert.deepEqual([s,message],before,'reducer mutated an input to '+message.type)
    log.push(...batch)
    s=next
  }
  assert.deepEqual(log,commands)
  // An absent optional property and an explicit undefined represent the same view.
  const present=(x:State)=>Object.fromEntries(Object.entries(x).filter(([,v])=>v!==undefined))
  assert.deepEqual(present(s),present({...ready,...end}))
}

const draft={id:1,base:fixing,fields:{...details(publication(fixing)),title:'Local history'},note:'FX-01 retained'}
const draftLibrary={...empty(),serial:1,drafts:[draft]}
const save=request(empty(),draftLibrary,'save')
const edit:Msg[]=[...boot,{type:'derive',trigger:'derive'},
  {type:'field',name:'title',value:draft.fields.title},{type:'field',name:'note',value:draft.note}]
const editing:Partial<State>={draft,draftChanged:true,trigger:'derive',modal:'edit'}

test('Draft, trial, save, compare and return leave the publication intact',()=>{
  replay([...edit,{type:'stage',index:2},{type:'trial',value:360},{type:'save'},completed('save-1'),
    {type:'open',modal:'compare',id:1,trigger:'compare'},{type:'close'}],
    [read,dialog,focus('editor-section'),write(save),saved,dialog,focus('compare')],
    {library:draftLibrary,draftSearch:true,draftStage:2,trial:360,compareId:1})
  assert.equal(publication(fixing).title,'Price fixings')
})

test('Incomplete model focuses the missing field and discards only after confirmation',()=>{
  const create:Msg[]=[...boot,{type:'derive',trigger:'create',fresh:true},
    {type:'field',name:'title',value:'Case'},{type:'save'}]
  replay(create,[read,dialog,focus('edit-purpose')],{
    ...editing,trigger:'create',draft:{id:1,base:null,fields:{...blank(),title:'Case'},note:''},
    error:'Enter a name and purpose and keep each field within its limit.'
  })
  replay([...create,{type:'close'},{type:'close'},{type:'close'},{type:'discard'}],
    [read,dialog,focus('edit-purpose'),dialog,dialog,dialog,focus('create')],{})
})

test('Restart retains a saved draft. Only confirmed deletion may change it',()=>{
  const open:Msg[]=[start,load(draftLibrary),{type:'derive',id:1,trigger:'d-1'}]
  replay([...open,{type:'delete'}],[read,dialog],{
    draft,trigger:'d-1',modal:'edit',library:draftLibrary,error:'Confirm the saved draft first.'
  })
  const next={...empty(),serial:2}
  replay([...open,{type:'open',modal:'delete',trigger:'d-1'},{type:'delete'},completed('delete-2')],
    [read,dialog,dialog,write(request(draftLibrary,next,'delete')),saved],
    {library:next,draftSearch:true,notice:'Local draft deleted.'})
})

test('Mismatched replies have no effect. Absence preserves edits for correction',()=>{
  replay([...edit,{type:'save'},completed('save-99'),
    {type:'result',id:'save-1',outcome:'not_effected',reason:'No room'},completed('save-1')],
    [read,dialog,write(save)],{...editing,error:'No room'})
})

test('Unknown effect blocks all dependent work until original or proposed data is observed',()=>{
  const lost:Msg[]=[...edit,{type:'save'},{type:'result',id:'save-1',outcome:'completion_unknown'}]
  const cmds=[read,dialog,write(save)]
  const unresolved:Partial<State>={...editing,pending:save,storage:'uncertain'}
  replay(lost,cmds,{...unresolved,error:'Completion of save-1 is unknown. Read the library before continuing.'})
  for(const type of ['save','run','delete','close'] as const)
    replay([...lost,{type}],cmds,{...unresolved,error:'Awaiting readback of save-1.'})
  replay([...lost,start,load(empty())],[...cmds,read],{...editing,error:'The original library is intact. No change was saved.'})
  replay([...lost,start,load({...empty(),serial:9})],[...cmds,read],{
    ...unresolved,error:'Cannot confirm save-1 from this library. Keep this tab open and check the original records.'
  })
  replay([...lost,start,load(draftLibrary)],[...cmds,read,saved],{
    library:draftLibrary,draftSearch:true,notice:'Draft saved in this browser. Published models are unchanged.'
  })
})

test('Stale edit is forked after readback. A later save retains the concurrent draft',()=>{
  const updated={...draft,note:'Other editor'}
  const other={...empty(),serial:2,drafts:[updated]}
  const local={...draft,id:3,note:'My evidence'}
  const copy={...empty(),serial:3,drafts:[local,updated]}
  replay([start,load(draftLibrary),{type:'derive',id:1,trigger:'d-1'},
    {type:'field',name:'note',value:local.note},{type:'changed'},{type:'save'},start,load(other),{type:'save'}],
    [read,dialog,read,dialog,write(request(other,copy,'save'))],
    {...editing,trigger:'d-1',draft:local,library:other,pending:request(other,copy,'save')})
})

const experiment=(id:number,plan:Plan):Run=>({id,plan,steps:evaluate(plan).steps})
const first=experiment(1,baseline)
const history={...empty(),serial:1,runs:[first]}
const saveRun=request(empty(),history,'run')
const run:Msg[]=[...boot,{type:'builder'},{type:'run'},completed('run-1')]
const runCmds=[read,heading,write(saveRun),trace]
const opened:Partial<State>={page:'builder',library:history,runId:1,cursor:first.steps.length}

test('Inspect one shared source in either path and return focus without repeating work',()=>{
  for(const [projection,from] of [['Outcome','flow-1-delivery'],['Responsibility','flow-0-delivery']] as const){
    const pin:Pin={key:'delivery',rev:'A'}
    replay([...run,{type:'projection',value:projection},{type:'view',pin,from},
      {type:'tab',section:'Evidence'},{type:'builder'},{type:'open',modal:'build',trigger:'build'},{type:'close'}],
      [...runCmds,heading,focus(from),dialog,focus('build')],
      {...opened,pin,section:'Evidence',projection})
  }
})

test('Step and reset are local. An incompatible plan cannot be run implicitly',()=>{
  replay([...boot,{type:'builder'},{type:'step'},{type:'reset'},{type:'plan',patch:{workers:0}}],
    [read,heading,trace],{page:'builder',error:'Check this input against the limits of the exercise.'})
  replay([...run,{type:'run'}],runCmds,{...opened,error:'This run is already saved. Change an input to run another experiment.'})
})

test('Unavailable and malformed pins cannot change the inspected source or migrate a copy',()=>{
  for(const pin of [{key:'review',rev:'B'},{key:'invalid',rev:'A'},{key:'calendar',rev:'C'}] as Pin[]){
    replay([...boot,{type:'view',pin}],[read],{error:'This model revision is unavailable.'})
    replay([...run,{type:'migrate',pin}],runCmds,{...opened,error:'That revision is unavailable.'})
  }
})

test('Inspecting B keeps A. Migrating and running a copy preserves the old run and both identities',()=>{
  const pin:Pin={key:'calendar',rev:'B'}
  const editPlan:Msg[]=[...run,{type:'view',pin,from:'flow-1-calendar'}]
  replay(editPlan,[...runCmds,heading],{...opened,page:'models',pin,returnId:'flow-1-calendar'})
  const plan:Plan={...baseline,calendar:'B'}
  const next={...empty(),serial:2,runs:[experiment(2,plan),first]}
  replay([...editPlan,{type:'migrate',pin},{type:'run'},completed('run-2'),
    {type:'open',modal:'runs',trigger:'compare-runs'},{type:'compareRun',id:1},{type:'close'},{type:'restore',id:1}],
    [...runCmds,heading,heading,write(request(history,next,'run')),trace,dialog,focus('compare-runs'),trace],
    {...opened,pin,library:next,compareRun:2,notice:'Reopened run 1. No action repeated.'})
})

test('Interrupted run save requires observation. Cold restart reopens the same trace without writing',()=>{
  replay([...boot,{type:'builder'},{type:'run'},{type:'result',id:'run-1',outcome:'completion_unknown'},
    {type:'run'},start,load(history)], [read,heading,write(saveRun),read,trace],
    {...opened,notice:'Run 1 saved locally. No live action.'})
  replay([start,load(history),{type:'restore',id:1}],[read,trace],
    {...opened,notice:'Reopened run 1. No action repeated.'})
  replay([start,{type:'loaded'},{type:'builder'},{type:'run'}],[read,heading],
    {page:'builder',storage:'off',error:'Read the library before recording this run.'})
})

for(const review of ['lost','inaccessible'] as const) test('Only one linked observation for '+review+', including after restart',()=>{
  const plan:Plan={...baseline,review}, observed:Plan={...plan,response:'observed'}
  const pending={...empty(),serial:1,runs:[experiment(1,plan)]}
  const checked={...experiment(2,observed),observes:1}
  const next={...empty(),serial:2,runs:[checked,...pending.runs]}
  const end:Partial<State>={page:'builder',library:next,plan:observed,runId:2,compareRun:1,cursor:checked.steps.length}
  replay([...boot,{type:'builder'},{type:'plan',patch:{review}},{type:'run'},completed('run-1'),
    {type:'recover'},completed('run-2')], [read,heading,write(request(empty(),pending,'run')),trace,
      write(request(pending,next,'run')),trace], {...end,notice:'Run 2 saved locally. No live action.'})
  replay([start,load(next),{type:'restore',id:1},{type:'recover'}],[read,trace,trace],
    {...end,notice:'Reopened run 2. No action repeated.'})
})
