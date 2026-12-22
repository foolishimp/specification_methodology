// T-023. Navigation is diagnostic. Even refused actions leave the inspected history intact.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {makeReview,verifyReview,type Review} from '../code/executive/review.ts'
import {begin,choices,openPlace,savePlace,update,type Action} from '../code/executive/trace/trace.ts'
import {startJournal,logReview,logTrace,clearJournal,formatJournal} from '../code/executive/trace/journal.ts'

const project=JSON.parse(readFileSync(new URL('../../../examples/self-evolution/challenge-project.json',import.meta.url),'utf8'))
const review=(app:string,rev:string)=>verifyReview(project.applications.flatMap(a=>a.reviews)
  .find((r:Review)=>r.brief.id===app&&r.brief.revision===rev))
const oil=await review('delivery-review','B'),upgrade=await review('parallel-upgrades','2')
const lines=(text:string)=>text.split('\n').filter(line=>line.startsWith('#'))

test('A shared record retains each review step, return and stopping point in elapsed order',()=>{
  let j=startJournal(upgrade,-1,100)
  for(const [index,step] of ['scope','split'].entries()){
    j=logReview(j,upgrade,index,'step',1100+5000*index)
    const t=begin(upgrade,step)
    j=logTrace(j,t,'open',2100+5000*index)
    const a={type:'visit',key:choices(t).find(c=>c.ref.item==='A')!.key} as const
    const visited=update(t,a)
    j=logTrace(j,visited,a,3100+5000*index)
    j=logTrace(j,update(visited,{type:'back'}),{type:'back'},4100+5000*index)
    j=logTrace(j,t,'close',5100+5000*index)
  }
  const text=formatJournal(j,{surface:'embedded',build:'abcdef012345',width:375,height:650})
  assert.ok(text.includes('Navigation log · parallel-upgrades · Rev 2'))
  assert.ok(text.includes('Review '+upgrade.id))
  assert.ok(text.includes('Embedded · build abcdef012345 · 375×650'))
  assert.match(text,/Now · Review · Flow and sources · .*split/)
  assert.match(text,/Last · #11 Close Trace/)
  assert.equal(lines(text).length,11)
  assert.match(lines(text)[0],/^#1 \+00:00 Open review/)
  assert.match(lines(text)[3],/^#4 \+00:03 Visit.*workstreams@1\/A.*A · Navigation/)
  assert.match(lines(text)[4],/Back.*scope/)
  assert.match(lines(text)[8],/^#9 \+00:08 Visit.*workstreams@1\/A/)
  assert.match(lines(text)[9],/Back.*split/)
  assert.doesNotMatch(text,/\{|\[|\]|"fromFocus"|feedback/i)
})

test('Keep the attempted queue target, actual cursor, branch, stop and refusal after closing Trace',()=>{
  let t=begin(oil,'adjust')
  let j=logTrace(startJournal(oil,3,0),t,'open',20)
  const queued=choices(t).find(c=>c.ref.item==='batch')!
  for(const a of [{type:'append',key:queued.key},{type:'next'},{type:'seek',cursor:1},{type:'fork'}] as const){
    t=update(t,a)
    assert.equal(t.error,null)
    j=logTrace(j,t,a,100)
  }
  const before=savePlace(t)
  j=logTrace(j,t,'stop',200,false,queued.ref)
  j=logTrace(j,t,'restore',300,true)
  const report=formatJournal(j)
  assert.match(report,/Now · Trace.*adjust.*branch 1\/1.*queued 1/)
  assert.match(report,/Last · #8 Restore place · refused/)
  assert.match(report,/Add to queue.*oil-accounts@1\/batch.*Ledger proposal/)
  assert.match(report,/Stop movement · stopped.*oil-accounts@1\/batch/)
  assert.equal(savePlace(t),before)
  const closed=logTrace(j,t,'close',400)
  assert.match(formatJournal(closed),/Now · Review.*adjust/)
  assert.match(formatJournal(closed),/Restore place · refused/)
  assert.equal(formatJournal(j),report)
})

test('A map visit, refused attempt and return retain the correct origin',()=>{
  const source=oil.brief.steps[3].sources[0]
  let j=startJournal(oil,3,0,'Changes')
  j=logReview(j,oil,3,'open map',200)
  j=logReview(j,oil,3,{type:'map',action:'follow',target:source,refused:false},500)
  j=logReview(j,oil,3,{type:'map',action:'select',target:null,refused:true},800)
  assert.match(formatJournal(j),/Now · Map.*oil-accounts@1\/credit/)
  j=logReview(j,oil,3,'close map',1300)
  assert.match(formatJournal(j),/Now · Review · Changes · .*adjust/)
  assert.match(formatJournal(j),/Map select · refused/)
})

test('Reject raw keys, errors, paste, injected labels, paths and unrelated reviews',async()=>{
  const secret='T023_PRIVATE'
  const brief={...upgrade.brief,id:'demo',revision:'/tmp/sample/secret.txt',request:secret,
    steps:[{...upgrade.brief.steps[0],title:'Injected\n#7 '+secret,action:secret,sources:[]}]}
  delete brief.feedback
  const r=await makeReview(brief)
  const t=begin(r,'scope')
  const j=startJournal(r,0,1)
  const refused=logTrace(j,{...t,error:secret},{type:'visit',key:secret,fromFocus:secret},100)
  const pasted=logTrace(refused,t,'restore',200,true,{model:secret,revision:secret,item:secret})
  const after=logTrace(pasted,t,{type:secret} as Action,300)
  const text=formatJournal(after,{surface:'standalone',build:'file:///private/'+secret,width:Infinity,height:1})
  for(const rendered of [text,JSON.stringify(after)]){
    assert.doesNotMatch(rendered,/T023_PRIVATE|sample|private|secret\.txt|Injected|fromFocus/)
    assert.match(rendered,/refused/)
  }
  assert.equal(logTrace(after,begin(oil,'adjust'),'open',500),after)
  assert.equal(logReview(after,oil,3,'step',500),after)
  assert.ok(!formatJournal(startJournal(oil,3,500)).includes(r.id))
})

test('Bound history, group camera moves and clear without losing the current selection',()=>{
  const t=begin(oil,'adjust')
  let j=startJournal(oil,3,0)
  for(let i=0;i<100;i++)j=logTrace(j,t,i%2?'sources':'trail',1000*i)
  j=logTrace(j,t,'restore',100000,true)
  for(let i=0;i<500;i++)j=logTrace(j,t,{type:'view',patch:{x:i}},100000+i)
  const text=formatJournal(j)
  assert.equal(lines(text).filter(x=>x.includes('Adjust view')).length,1)
  assert.match(text,/Restore place · refused/)
  assert.match(text,/earlier entries omitted/)
  assert.ok(j.entries.length<=48&&lines(text).length<=48)
  assert.ok(Buffer.byteLength(text)<=8192)
  const clean=clearJournal(j,105000)
  assert.equal(clean.entries.length,0)
  assert.match(formatJournal(clean),/Now · Trace.*adjust/)
  assert.match(formatJournal(clean),/Log cleared. No navigation since clear./)
  assert.doesNotMatch(formatJournal(clean),/refused|Adjust view|omitted/)
  const restart=logTrace(clean,t,'compare',106100)
  assert.match(lines(formatJournal(restart))[0],/^#1 \+00:01 Compare/)
})

test('Attribute refusals to the failed attempt, omitting the original error',()=>{
  const t=begin(oil,'adjust')
  const choice=choices(t).find(c=>c.ref.item==='batch')!
  const append={type:'append',key:choice.key} as const
  const queued=update(t,append)
  const rewound=update(queued,{type:'seek',cursor:0})
  let j=startJournal(oil,3,0)
  for(const [failed,action,expected] of [
    [update(t,{type:'next'}),{type:'next'},'empty queue'],
    [update(queued,append),append,'already queued'],
    [update(rewound,append),append,'rewound']
  ] as const){
    assert.ok(failed.error)
    j=logTrace(j,failed,action,100,true,action.type==='append'?choice.ref:undefined)
    const report=formatJournal(j)
    assert.ok(report.includes('refused · '+expected))
    assert.ok(!report.includes(failed.error))
  }
  for(const [raw,expected] of [
    [savePlace(begin(oil,'value')),'wrong review or starting step'],
    [savePlace(begin(upgrade,'scope')),'wrong review or starting step'],
    ['paste from private notes','invalid place']
  ]){
    assert.throws(()=>openPlace(oil,t.step,raw),e=>{
      assert.ok(e instanceof Error)
      j=logTrace(j,{...t,error:e.message},'restore',200,true)
      assert.ok(lines(formatJournal(j)).at(-1)?.includes('Restore place · refused · '+expected))
      assert.ok(!JSON.stringify(j).includes(e.message))
      return true
    })
  }
  assert.ok(!JSON.stringify(j).includes(choice.key))
})

test('Use final rounded camera coordinates and only known input methods, even with a clock reset',()=>{
  let t=begin(oil,'adjust')
  let j=logTrace(startJournal(oil,3,500),t,'open',600)
  for(const x of [2,24.7]){
    const a={type:'view',patch:{x,y:-11.6,zoom:1.252}} as const
    t=update(t,a)
    j=logTrace(j,t,a,2600)
  }
  const v={type:'visit',key:choices(t)[0].key,via:'keyboard'} as const
  t=update(t,v)
  j=logTrace(j,t,v,-100)
  j=logTrace(j,update(t,{type:'back'}),{type:'back',via:'pointer'},Number.NaN)
  const rows=lines(formatJournal(j))
  assert.match(rows[2],/^#3 \+00:02 Adjust view · done ×2 → x 25 y -12 · 125%/)
  assert.match(rows[3],/^#4 \+00:02 Visit · done · keyboard/)
  assert.match(rows[4],/^#5 \+00:02 Back · done · pointer/)
})

test('Truncate titles and whole rows, never an identifier or UTF-8 character midway',async()=>{
  const brief={...upgrade.brief,id:'unicode',revision:'long-title',
    steps:[{...upgrade.brief.steps[0],title:'区'.repeat(200),sources:[]}]}
  delete brief.feedback
  const r=await makeReview(brief)
  const t=begin(r,'scope')
  let j=startJournal(r,0,0)
  for(let i=0;i<48;i++)j=logTrace(j,t,'context',i*1000,false,t.project.view.selection!)
  const text=formatJournal(j,{surface:'embedded',width:1234,height:720,build:'ca20c589dffe'})
  assert.ok(Buffer.byteLength(text)<=8192)
  assert.ok(j.entries.length<48)
  assert.match(text,/earlier entries omitted/)
  assert.match(text,/区…/)
  assert.doesNotMatch(text,/�/)
  assert.ok(lines(text).every(line=>line.includes('proposal/unicode@long-title/scope')))
  assert.match(lines(text).at(-1)!,/^#49 \+00:47 /)
})
