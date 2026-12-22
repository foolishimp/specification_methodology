// T-013. Use only public SDK calls against real child processes over stdio.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {RESOURCE_MIME_TYPE} from '@modelcontextprotocol/ext-apps/server'
import {mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {verifyPacket,proposalText,makeReview} from '../code/executive/review.ts'
import {starters} from '../code/projects/starters/catalogue.ts'

const server=resolve('code/executive/mcp/server.mjs')
const mime=RESOURCE_MIME_TYPE,uri='ui://multiverse/review.html'
const read=name=>readFileSync(name,'utf8')
const json=name=>JSON.parse(read(name))
const sample=resolve('../../examples/embedding')
const packet=json(join(sample,'review.json')),receipt=json(join(sample,'receipt.json'))
const expected=packet.review.id
const apps={extensions:{'io.modelcontextprotocol/ui':{mimeTypes:[mime]}}}
function scratch(t){
  const dir=mkdtempSync(join(tmpdir(),'mv-stdio-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return dir
}
async function open(t,cwd,args,capabilities={},file=server){
  const client=new Client({name:'local-test',version:'1.0.0'},{capabilities})
  const transport=new StdioClientTransport({command:process.execPath,args:[file,...args],cwd,stderr:'pipe',env:{}})
  let diagnostics=''
  transport.stderr.on('data',chunk=>diagnostics+=chunk)
  t.after(async()=>{await client.close()})
  try{await client.connect(transport)}catch(e){throw Error(e.message+' '+diagnostics)}
  return client
}
const call=(client,name,args={})=>client.callTool({name:'multiverse_'+name,arguments:args})
async function get(client,name,args={}){
  const result=await call(client,name,args)
  assert.ok(!result.isError,result.content[0]?.text)
  assert.equal(result.content[0].type,'text')
  return result.structuredContent
}
test('An ordinary client reads the exact seed proposal, cited sources and previously observed ticket',async t=>{
  const cwd=scratch(t)
  const client=await open(t,cwd,['--sample'])
  const {tools}=await client.listTools()
  assert.deepEqual(tools.map(t=>t.name).sort(),['builder_status','create','history','propose','review','step'].map(s=>'multiverse_'+s))
  assert.ok(tools.every(tool=>!tool._meta?.ui&&!tool._meta?.['ui/resourceUri']))
  assert.deepEqual((await client.listResources()).resources,[])
  await assert.rejects(client.readResource({uri}))
  const words=(await call(client,'review')).content[0].text
  for(const s of [packet.review.brief.request,...packet.review.brief.checks,...packet.review.brief.questions])
    assert.ok(words.includes(s))
  const result=await get(client,'review')
  assert.deepEqual(result.packet,packet)
  assert.equal(result.id,expected)
  assert.equal(result.intake.status,'observed')
  assert.deepEqual(result.intake.ticket,receipt.ticket)
  assert.equal(proposalText(result.packet.review),read(join(sample,'ticket.md')))
  assert.deepEqual(await get(client,'builder_status',{expected}),result.intake)
  const response=await get(client,'step',{expected,step:'embed'})
  assert.equal(response.step.kind,'program')
  assert.deepEqual(response.sourceDetails.map(s=>s.ref),response.step.sources)
  assert.equal(response.sourceDetails[0].title,'The effect boundary')
  assert.ok(response.sourceDetails[0].evidence.length)
  assert.ok(!JSON.stringify(result).includes(receipt.origin.checkout))
  for(const args of [{expected,step:'missing'},{expected,step:'embed',file:'../other.json'},{expected:'0'.repeat(64),step:'embed'}])
    assert.ok((await call(client,'step',args)).isError)
  assert.deepEqual(readdirSync(cwd),[])
})
test('A corrected action and a first requirement can be read back as distinct, portable proposals',async t=>{
  const dir=scratch(t)
  const client=await open(t,dir,['--sample'],apps)
  const {tools}=await client.listTools()
  assert.equal(tools.find(tool=>tool.name==='multiverse_review')._meta.ui.resourceUri,uri)
  const resource=(await client.readResource({uri})).contents[0]
  assert.equal(resource.mimeType,mime)
  assert.equal(resource.text,read('dist/review.html'))
  for(const marker of [expected,receipt.origin.checkout,packet.review.brief.title,'Shipment 42','oil-app'])
    assert.ok(!resource.text.includes(marker))
  const edit={expected,step:'embed',feedback:'Keep the previous view.',action:'Open beside the saved view.',revision:'2'}
  for(const bad of [{expected:'a'.repeat(64)},{step:'wrong'},{action:''},{revision:'1'},{path:'new-file'}])
    assert.ok((await call(client,'propose',{...edit,...bad})).isError)
  const result=await get(client,'propose',edit)
  const checked=await verifyPacket(result.packet)
  assert.deepEqual(checked.previous,packet.review)
  assert.equal(checked.review.brief.steps.find(s=>s.id===edit.step).action,edit.action)
  assert.equal(checked.review.brief.feedback,edit.feedback)
  assert.equal(result.intake.status,'unavailable')
  assert.deepEqual(await get(client,'review',{expected:result.id}),result)
  assert.deepEqual(await get(client,'propose',edit),result)
  assert.ok((await call(client,'propose',{...edit,action:'Other action'})).isError)
  assert.equal((await get(client,'builder_status',{expected:result.id})).status,'unavailable')
  assert.equal((await get(client,'builder_status',{expected})).status,'observed')
  assert.deepEqual((await get(client,'review')).packet,packet)
  const brief={id:'orchard',revision:'A',title:'Orchard',request:'Where should we plant?',interpretation:'Name a field.',
    outcome:'A decision',proposal:'Compare light.',steps:[],constraints:[],questions:['Who owns it?'],checks:[]}
  const fresh=await get(client,'create',{brief})
  assert.deepEqual(fresh.packet.review,await makeReview(brief))
  assert.equal(fresh.intake.status,'unavailable')
  assert.deepEqual(readdirSync(dir),[])
  writeFileSync(join(dir,'next.json'),JSON.stringify(checked))
  const next=await open(t,dir,['--packet','next.json','--expect',result.id])
  assert.deepEqual(await get(next,'review'),result)
  assert.ok((await call(next,'builder_status',{expected})).isError)
})
test('Wrong or changed retained evidence cannot start a trusted session',async t=>{
  const dir=scratch(t)
  const args=['--packet',join(sample,'review.json'),'--receipt',join(sample,'receipt.json'),'--ticket',join(sample,'ticket.md')]
  const client=await open(t,dir,args)
  assert.equal((await get(client,'review')).intake.status,'observed')
  writeFileSync(join(dir,'wrong.md'),read(args[5])+'!')
  const tampered=structuredClone(packet)
  tampered.review.models[1].owner='Changed'
  writeFileSync(join(dir,'wrong.json'),JSON.stringify(tampered))
  for(const invalid of [args.slice(0,4),[...args.slice(0,5),'wrong.md'],['--packet','wrong.json'],[...args,'--expect','0'.repeat(64)]])
    await assert.rejects(open(t,dir,invalid))
})
test('A copied kit serves another domain without the original subject, receipt or any checkout modules',async t=>{
  const dir=scratch(t),kit=join(dir,'kit')
  execFileSync(process.execPath,[resolve('code/executive/proxy.mjs'),'pack','--out',kit],{cwd:dir})
  const brief=json('../../examples/briefs/oil.json')
  const review=await makeReview(brief,starters.find(s=>s.key==='oil-app').data.models)
  writeFileSync(join(dir,'other.json'),JSON.stringify({review,previous:null}))
  const client=await open(t,dir,['--packet','other.json'],apps,join(kit,'mcp.mjs'))
  const result=await get(client,'review')
  assert.deepEqual(result.packet.review,review)
  assert.ok(!JSON.stringify(result).includes(expected))
  assert.equal(result.intake.status,'unavailable')
  assert.ok((await call(client,'review',{expected})).isError)
  assert.equal((await client.readResource({uri})).contents[0].mimeType,mime)
  const edit={expected:review.id,step:brief.steps[0].id,revision:'2',feedback:'Different route.',action:'Use another route.'}
  const changed=await get(client,'propose',edit)
  assert.equal((await verifyPacket(changed.packet)).previous.id,review.id)
  const demo=await open(t,dir,['--sample'],apps,join(kit,'mcp.mjs'))
  assert.equal((await get(demo,'review')).intake.ticket.sha256,receipt.sha256)
})

test('A resumed client cannot take the visible predecessor revision for a different correction',async t=>{
  const cwd=scratch(t)
  const original=await open(t,cwd,['--sample'])
  const change={expected,step:'embed',action:'Use the second version.',feedback:'Second.',revision:'2'}
  const second=await get(original,'propose',change)
  writeFileSync(join(cwd,'second.json'),JSON.stringify(second.packet))
  const reopened=await open(t,cwd,['--packet','second.json'])
  const request={...change,expected:second.id,action:'Use the new policy.',feedback:'Next.',revision:'1'}
  assert.ok((await call(reopened,'propose',request)).isError)
  const third=await get(reopened,'propose',{...request,revision:'3'})
  assert.equal(third.packet.previous.id,second.id)
  assert.deepEqual((await get(reopened,'review')).packet,second.packet)
})

test('History through stdio retains the whole tree and only the matching receipt after restart',async t=>{
  const dir=scratch(t)
  const first=await open(t,dir,['--sample'])
  const branch={expected,step:'embed',feedback:'Please keep the context.',action:'Read this step.',revision:'2'}
  const b=await get(first,'propose',branch)
  const other={...branch,step:null,action:'Explore a new option.',revision:'3'}
  const c=await get(first,'propose',other)
  const tree=await get(first,'history',{expected:b.id,step:'embed'})
  assert.deepEqual(tree.reviews.map(r=>r.id),[expected,b.id,c.id])
  assert.equal(tree.current,b.id)
  assert.equal(tree.step,'embed')
  assert.ok(!JSON.stringify(tree).includes(receipt.ticket.path))
  assert.deepEqual(readdirSync(dir),[])
  const pending={...branch,revision:'4',action:'Inspect the changed record.'}
  writeFileSync(join(dir,'tree.json'),JSON.stringify({...tree,pending}))
  const args=['--history','tree.json','--expect',b.id,'--receipt',join(sample,'receipt.json'),'--ticket',join(sample,'ticket.md')]
  const second=await open(t,dir,args)
  assert.equal((await get(second,'review')).id,b.id)
  assert.deepEqual((await get(second,'history')).pending,pending)
  assert.equal((await get(second,'builder_status',{expected})).status,'observed')
  for(const id of [b.id,c.id])
    assert.equal((await get(second,'builder_status',{expected:id})).status,'unavailable')
  for(const wrong of [{expected:b.id},{step:null},{feedback:'Another note.'},{revision:'3'}])
    assert.ok((await call(second,'propose',{...pending,...wrong})).isError)
  const corrected=await get(second,'propose',pending)
  assert.equal(corrected.packet.previous.id,expected)
  const h=await get(second,'history',{expected:corrected.id})
  assert.equal(h.reviews.length,4)
  assert.equal(h.pending,null)
  assert.equal(h.current,corrected.id)
  const noEvidence=await open(t,dir,['--history','tree.json'])
  assert.equal((await get(noEvidence,'builder_status',{expected})).status,'unavailable')
  assert.deepEqual(readdirSync(dir),['tree.json'])
  writeFileSync(join(dir,'bad.json'),JSON.stringify({...tree,reviews:tree.reviews.slice(1)}))
  await assert.rejects(open(t,dir,['--history','bad.json']))
  await assert.rejects(open(t,dir,['--history','tree.json','--packet',join(sample,'review.json')]))
  await assert.rejects(open(t,dir,['--history','tree.json','--expect-history','0'.repeat(64)]))
})

test('A partial pair is still readable and cannot impersonate a complete history',async t=>{
  const dir=scratch(t)
  const first=await open(t,dir,['--sample'])
  const change={expected,step:'embed',feedback:'First correction.',action:'Change it.',revision:'2'}
  const b=await get(first,'propose',change)
  const c=await get(first,'propose',{...change,expected:b.id,revision:'3',action:'Change it again.'})
  writeFileSync(join(dir,'pair.json'),JSON.stringify(c.packet))
  const next=await open(t,dir,['--packet','pair.json'])
  assert.deepEqual((await get(next,'review')).packet,c.packet)
  assert.ok((await call(next,'history')).isError)
})

test('A selected project scopes review data, can create against a named world and exports all applications on request',async t=>{
  const {exampleProject}=await import('../../../examples/one-project/example.mjs')
  const {verifyWorkspace,addModels}=await import('../code/executive/project.ts')
  const {createHash}=await import('node:crypto')
  const dir=scratch(t)
  const extra={format:'multiverse.model/1',id:'orchard',revision:'8',title:'Garden',owner:'Trust',summary:'Grass',links:[],
    items:[{id:'pear',title:'Pears',kind:'Produce',basis:'observed',summary:'A productive orchard.',evidence:[]}]}
  const project=await addModels(await exampleProject(),extra)
  const oil=project.applications[2]
  const pending={expected:oil.current,step:'adjust',revision:'C',feedback:'Private oil question.',action:'Inspect the line.'}
  oil.pending=pending
  const file=JSON.stringify(project)
  const sha=createHash('sha256').update(file).digest('hex')
  writeFileSync(join(dir,'review-project.json'),file)
  const args=['--project','review-project.json','--expect-project',sha,
    '--receipt',join(sample,'receipt.json'),'--ticket',join(sample,'ticket.md')]
  const client=await open(t,dir,args,apps)
  const index=await get(client,'project')
  assert.equal(index.id,project.id)
  assert.equal(index.active,project.active)
  assert.equal(index.applications.length,3)
  assert.ok(index.sources.some(s=>s.consumers.length>=2))
  assert.ok(!JSON.stringify(index).includes(pending.feedback))
  assert.deepEqual(await get(client,'export'),project)
  const active=await get(client,'review')
  assert.equal(active.id,project.applications[0].current)
  assert.ok(!JSON.stringify(active).includes(oil.current))
  assert.ok(!JSON.stringify(active).includes(pending.feedback))
  assert.ok(!JSON.stringify(active).includes(extra.items[0].summary))
  assert.deepEqual((await get(client,'review',{app:'embed-review'})).intake.ticket,receipt.ticket)
  assert.equal(active.intake.status,'unavailable')
  const oilId=oil.reviews[0].brief.id
  assert.deepEqual(await get(client,'history',{app:oilId}),oil)
  assert.ok((await call(client,'review',{app:oilId,expected})).isError)
  assert.ok((await call(client,'export',{app:'no-such-app'})).isError)
  assert.ok((await call(client,'export',{path:'elsewhere'})).isError)
  const edit={expected,step:'embed',revision:'2',feedback:'Second option.',action:'Offer an alternative.'}
  const next=await get(client,'propose',edit)
  assert.equal(next.intake.status,'unavailable')
  assert.equal((await get(client,'review',{app:'embed-review'})).id,next.id)
  const brief={id:'visitor',revision:'1',title:'Visit',request:'Can we pick?',interpretation:'Ask the owner.',
    outcome:'A decision',proposal:'Verify permission.',questions:['Who can agree?'],checks:[],constraints:[],
    steps:[{id:'collect',title:'Harvest',owner:'Trust',kind:'human',action:'Ask the gardener.',
      sources:[{model:extra.id,revision:extra.revision,item:'pear'}]}]}
  const fresh=await get(client,'create',{brief})
  assert.deepEqual(fresh.packet.review.models.slice(1),[extra])
  assert.equal(fresh.intake.status,'unavailable')
  assert.ok((await call(client,'create',{brief})).isError)
  const selected=await get(client,'export',{app:'visitor',step:'collect'})
  const saved=await verifyWorkspace(selected)
  assert.equal(saved.active,'visitor')
  assert.equal(saved.applications[3].step,'collect')
  assert.deepEqual(saved.applications[0],project.applications[0])
  assert.deepEqual(saved.applications[2],oil)
  assert.equal(saved.applications[1].current,next.id)
  assert.deepEqual(saved.models,project.models)
  assert.ok(!JSON.stringify(saved).includes(receipt.ticket.path))
  assert.deepEqual(readdirSync(dir),['review-project.json'])
  assert.equal(read(join(dir,'review-project.json')),file)
  writeFileSync(join(dir,'export.json'),JSON.stringify(saved))
  const after=await open(t,dir,['--project','export.json','--expect',fresh.id])
  assert.equal((await get(after,'review')).id,fresh.id)
  assert.equal((await get(after,'builder_status',{expected})).status,'unavailable')
  assert.deepEqual((await get(after,'step',{expected:fresh.id,step:'collect'})).sourceDetails[0].ref,brief.steps[0].sources[0])
  assert.deepEqual(await get(after,'history',{app:oilId}),oil)
  assert.deepEqual((await get(after,'export',{expected,step:'embed'})).applications[1].current,expected)
  await assert.rejects(open(t,dir,['--project','export.json','--expect-project',sha]))
  await assert.rejects(open(t,dir,['--project','export.json','--packet',join(sample,'review.json')]))
  await assert.rejects(open(t,dir,['--project','export.json','--app','unknown']))
  writeFileSync(join(dir,'broken.json'),JSON.stringify({...saved,models:[{...extra,owner:'School'}]}))
  await assert.rejects(open(t,dir,['--project','broken.json']))
})

test('An empty project exposes its index and supports a first requirement after restart',async t=>{
  const dir=scratch(t)
  const file={format:'multiverse.project/2',id:'unknown-site',name:'New site',active:null,models:[],applications:[]}
  writeFileSync(join(dir,'empty.json'),JSON.stringify(file))
  const c=await open(t,dir,['--project','empty.json'])
  assert.deepEqual(await get(c,'export'),file)
  assert.ok((await call(c,'review')).isError)
  const brief={id:'site',revision:'r',title:'Move a school',request:'Where?',interpretation:'Select a site.',
    outcome:'A new site',proposal:'Assess locations.',steps:[],checks:[],questions:['Which land?'],constraints:[]}
  const first=await get(c,'create',{brief})
  assert.equal((await get(c,'review')).id,first.id)
  assert.equal((await get(c,'export')).active,brief.id)
  const old=await open(t,dir,['--sample'])
  assert.ok(!(await old.listTools()).tools.some(tool=>tool.name==='multiverse_export'))
})

test('A project client can turn a fourth requirement into a mixed flow and revise it without rewriting the others',async t=>{
  const {exampleProject}=await import('../../../examples/one-project/example.mjs')
  const input=await exampleProject()
  const dir=scratch(t)
  writeFileSync(join(dir,'source.json'),JSON.stringify(input))
  const client=await open(t,dir,['--project','source.json'])
  const brief={id:'investigate',revision:'1',title:'A question',request:'What can change?',
    interpretation:'Separate inspection from delivery.',outcome:'A decision',proposal:'Make the effect clear.',
    questions:['Who authorises this?'],steps:[],constraints:['No writes.'],checks:['Review authority.']}
  const original=await get(client,'create',{brief})
  const step={id:'find',title:'Inspect',kind:'program',owner:'Reader',action:'Locate the policy.',
    sources:[{model:'stdo-ux',revision:'1',item:'effects'}]}
  const decide={id:'human',title:'Inspect',kind:'human',owner:'Owner',action:'Inspect the policy.',sources:[]}
  const first={...brief,revision:'plan',feedback:'Separate locating from deciding.',steps:[step,decide]}
  const req={expected:original.id,brief:first}
  for(const invalid of [{request:'Different'},{questions:[]},{revision:'1'},
    {steps:[{...step,sources:[{...step.sources[0],revision:'2'}]}]}])
    assert.ok((await call(client,'revise',{...req,brief:{...first,...invalid}})).isError)
  const plan=await get(client,'revise',req)
  assert.equal(plan.packet.previous.id,original.id)
  assert.deepEqual(plan.packet.review.brief,first)
  assert.ok((await call(client,'revise',req)).isError)
  assert.equal((await get(client,'step',{expected:plan.id,step:'find'})).sourceDetails[0].title,'The effect boundary')
  const revised={...first,revision:'trial',feedback:'Change who starts.',steps:[decide,{...step,owner:'Desk',kind:'mixed'}]}
  const second=await get(client,'revise',{expected:plan.id,brief:revised})
  assert.equal(second.packet.previous.id,plan.id)
  assert.equal(second.intake.status,'unavailable')
  const file=await get(client,'export')
  assert.deepEqual(file.applications.slice(0,3),input.applications)
  assert.deepEqual(file.applications[3].reviews.map(r=>r.brief),[brief,first,revised])
  assert.deepEqual(readdirSync(dir),['source.json'])
  writeFileSync(join(dir,'result.json'),JSON.stringify(file))
  const after=await open(t,dir,['--project','result.json'])
  assert.equal((await get(after,'review')).id,second.id)
  assert.equal((await get(after,'review',{expected:original.id})).packet.review.brief.steps.length,0)
  assert.deepEqual((await get(after,'export')).applications[3].reviews[1].brief.questions,brief.questions)
})

test('Project Trace follows pinned evidence across both subjects, without exposing another application or changing a project',async t=>{
  const dir=scratch(t)
  const input=read(resolve('../../examples/self-evolution/challenge-project.json'))
  const project=JSON.parse(input)
  writeFileSync(join(dir,'project.json'),input)
  const c=await open(t,dir,['--project','project.json'])
  const tool=(await c.listTools()).tools.find(tool=>tool.name==='multiverse_trace')
  assert.equal(tool.annotations.readOnlyHint,true)
  const files=readdirSync(dir)
  for(const [app,step,items] of [['parallel-upgrades','replay',['H','replay','proof']],['delivery-review','adjust',['credit','batch']]]){
    const expected=project.applications.find(h=>h.reviews[0].brief.id===app).current
    const start={app,expected,step}
    const initial=await get(c,'trace',start)
    const choices=initial.choices.filter(o=>o.direction==='out'&&o.kind==='evidence')
    assert.deepEqual(choices.map(o=>o.ref.item),items)
    for(const choice of choices){
      const result=await get(c,'trace',{...start,route:[choice.key]})
      assert.deepEqual(result.selection,choice.ref)
      assert.ok(result.item.evidence.length)
      assert.deepEqual(await get(c,'trace',{...start,place:result.place}),result)
      assert.ok(!JSON.stringify(result).includes(project.applications[0].current))
    }
    const preview=await get(c,'trace',{...start,queue:choices.map(o=>o.key)})
    assert.deepEqual(preview.selection,initial.selection)
    assert.deepEqual(preview.queue.map(o=>o.ref.item),items)
    const next=await get(c,'trace',{...start,place:preview.place,action:'next'})
    assert.deepEqual(next.selection,choices[0].ref)
    const cancel=await get(c,'trace',{...start,place:next.place,action:'cancel'})
    assert.equal(cancel.queue.length,0)
    for(const other of [{app:'one-project'},{step:'missing'},{route:['informed by']},{place:'{'},{path:'file'},
      {action:'retry'},{place:preview.place,expected:project.applications[0].current}])
      assert.ok((await call(c,'trace',{...start,...other})).isError)
    assert.deepEqual(await get(c,'export'),project)
  }
  assert.deepEqual(readdirSync(dir),files)
  assert.equal(read(join(dir,'project.json')),input)
})
