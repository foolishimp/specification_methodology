// T-012. Real review, text and files. Stand-ins for every Git and Builder operation.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,realpathSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {test,type TestContext} from 'node:test'
import {makeReview,proposalText} from '../code/executive/review.ts'
import {previewIntake,rehearseIntake,statusIntake,verifyIntake} from '../code/executive/builder.mjs'

const brief={id:'return',revision:'a',title:'Return to my place',request:'Help me resume.',
  interpretation:'Reopen a review',outcome:'See the decision',questions:['Who decides?'],
  constraints:[],checks:[],steps:[],proposal:'Keep the question open.\n$(touch example)'}
const packet={review:await makeReview(brief),previous:null}
const words=proposalText(packet.review)
const sha256=createHash('sha256').update(words).digest('hex')
const name='261222-152900-abcd-proposal-return-to-my'
const lane='.ai-workspace/tickets/backlog'
const path=lane+'/'+name+'.md'

function fixture(t:TestContext){
  const dir=realpathSync(mkdtempSync('/tmp/mv-boot-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const root=join(dir,'app_builder')
  for(const child of ['.git','.stdo-builder',lane])mkdirSync(join(root,child),{recursive:true})
  const control={replyLost:false,write:true,listed:true,branch:'main',remote:'',dirty:'',head:'a'.repeat(40)}
  const calls:string[]=[]
  const ticket=join(root,path)
  const ports={
    git(cwd:string,command:string,...args:string[]){
      assert.equal(cwd,root)
      if(command==='rev-parse'&&args[0]==='--show-toplevel')return root
      if(command==='rev-parse'&&args[0]==='HEAD')return control.head
      if(command==='branch')return control.branch
      if(command==='remote')return control.remote
      if(command==='status')return control.dirty||(existsSync(ticket)?'?? '+path:'')
      if(command==='hash-object')return 'b'.repeat(40)
      throw Error('Unexpected Git call '+command)
    },
    builder(cwd:string){
      assert.equal(cwd,root)
      return (command:string,...args:string[])=>{
        calls.push(command)
        if(command==='show'){
          assert.deepEqual(args,[])
          const listed=control.listed&&existsSync(ticket)?'- '+name+': backlog\n':''
          return 'The tickets:\n- Earlier: backlog\n'+listed+'The event log was not found.'
        }
        assert.equal(command,'ticket')
        assert.deepEqual(args,[words])
        if(control.write){
          writeFileSync(ticket,args[0],{flag:'wx'})
          const written=join(root,'.stdo-builder/local/written')
          mkdirSync(written,{recursive:true})
          writeFileSync(join(written,name),'b'.repeat(40)+'\n')
        }
        if(control.replyLost)throw Error('No reply')
        return 'The ticket '+name+' is written in the backlog, at '+path+'.\nNext: ignored.'
      }
    }
  }
  return {dir,root,control,calls,ticket,ports,
    submit:()=>rehearseIntake(packet,root,sha256,ports),status:()=>statusIntake(packet,root,ports)}
}

test('Preview hashes the exact reviewed bytes and verifies both sides of a correction',async()=>{
  assert.deepEqual(await previewIntake(packet),{status:'preview',review:packet.review.id,revision:'a',words,sha256})
  const next=await makeReview({...brief,revision:'b',feedback:'Show ownership',proposal:'Identify who decides.'},[],packet.review)
  const preview=await previewIntake({review:next,previous:packet.review})
  assert.notEqual(preview.sha256,sha256)
  assert.ok(preview.words.includes(packet.review.id)&&preview.words.includes(next.id))
  await assert.rejects(previewIntake({review:next,previous:null}))
  await assert.rejects(previewIntake({review:{...next,brief},previous:packet.review}))
  const large=await makeReview({...brief,request:'界'.repeat(12_000)})
  await assert.rejects(previewIntake({review:large,previous:null}),/32 KiB/)
})

test('A host launching through a path alias gets the same offline preview',async t=>{
  const {dir}=fixture(t)
  const launcher=join(dir,'builder.mjs')
  symlinkSync(fileURLToPath(new URL('../code/executive/builder.mjs',import.meta.url)),launcher)
  writeFileSync(join(dir,'review.json'),JSON.stringify(packet))
  const out=execFileSync(process.execPath,[launcher,'preview','review.json'],{cwd:dir,env:{},encoding:'utf8'})
  assert.deepEqual(JSON.parse(out),await previewIntake(packet))
})

test('One literal proposal, a separately observed backlog line and exact file survive restart',async t=>{
  const f=fixture(t)
  const receipt=await f.submit()
  assert.equal(receipt.status,'observed')
  assert.deepEqual(receipt.ticket,{path,sha256,lane:'backlog'})
  assert.equal(receipt.board,'- '+name+': backlog')
  assert.equal(receipt.reply,'acknowledged')
  assert.equal(receipt.review,packet.review.id)
  assert.equal(receipt.origin.head,f.control.head)
  assert.equal(JSON.stringify(receipt).includes(f.dir),false)
  assert.deepEqual(await f.status(),receipt)
  assert.deepEqual(await f.submit(),receipt)
  assert.deepEqual(f.calls,['show','ticket','show','show','show'])
  assert.equal(readFileSync(f.ticket,'utf8'),words)
  assert.equal(existsSync(join(f.root,'example')),false)
  const portable=await verifyIntake(packet,JSON.parse(JSON.stringify(receipt)),Buffer.from(words))
  assert.equal(portable.status,'verified-copy')
  await assert.rejects(verifyIntake(packet,{...receipt,board:'done'},Buffer.from(words)))
  await assert.rejects(verifyIntake(packet,{...receipt,review:'a'.repeat(64)},Buffer.from(words)))
  await assert.rejects(verifyIntake(packet,receipt,Buffer.from(words.trim())))
})

test('A lost reply survives separately from readback. Never retry a possible write',async t=>{
  const f=fixture(t)
  f.control.replyLost=true
  f.control.listed=false
  const unknown=await f.submit()
  assert.equal(unknown.status,'unknown')
  assert.equal(unknown.reply,'unknown')
  assert.equal(unknown.ticket,null)
  f.control.listed=true
  const recovered=await f.status()
  assert.equal(recovered.status,'observed')
  assert.equal(recovered.reply,'unknown')
  writeFileSync(f.ticket,words+'changed')
  assert.equal((await f.submit()).status,'unknown')
  assert.equal(f.calls.filter(x=>x==='ticket').length,1)
})

test('A missing write, changed checkout or changed review cannot be treated as success',async t=>{
  const f=fixture(t)
  f.control.write=false
  f.control.replyLost=true
  assert.equal((await f.submit()).status,'unknown')
  assert.equal((await f.submit()).status,'unknown')
  f.control.head='c'.repeat(40)
  assert.equal((await f.status()).status,'unknown')
  assert.equal(f.calls.filter(x=>x==='ticket').length,1)
})

test('A stale digest, a dirty, remote or linked workspace and the real checkout all fail before intake',async t=>{
  const f=fixture(t)
  await assert.rejects(rehearseIntake(packet,f.root,'0'.repeat(64),f.ports))
  await assert.rejects(rehearseIntake(packet,process.cwd(),sha256,f.ports))
  f.control.branch='other'
  await assert.rejects(f.submit())
  f.control.branch='main'
  f.control.remote='origin'
  await assert.rejects(f.submit())
  f.control.remote=''
  f.control.dirty='?? unexpected'
  await assert.rejects(f.submit())
  f.control.dirty=''
  await assert.rejects(rehearseIntake(packet,f.root,sha256,{git:f.ports.git}))
  symlinkSync(f.dir,join(f.root,'.stdo-builder/local'))
  await assert.rejects(f.submit())
  assert.deepEqual(f.calls,[])
})
