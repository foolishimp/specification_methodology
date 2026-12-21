// STDO_PREFIX=/absolute/private/preview node --test tests/bridge.mjs
// Creates only fresh, disposable test Products under the OS temporary directory.
import assert from 'node:assert/strict'
import {execFileSync, spawn} from 'node:child_process'
import {once} from 'node:events'
import {existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, symlinkSync, writeFileSync} from 'node:fs'
import {request} from 'node:http'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {test} from 'node:test'
import {openSandbox} from '../code/bridge.mjs'
import {baseline} from '../code/contracts.ts'
import {initialTrace} from '../code/trade.ts'
import {Receipt, requestBody} from '../code/handoff.ts'

const prefix=process.env.STDO_PREFIX
assert(prefix,'Select the private Builder installation with STDO_PREFIX')
const root=realpathSync(mkdtempSync(join(tmpdir(),'g7-bridge-')))
const target=join(root,'demo')
const run={id:35,plan:baseline,steps:initialTrace}
const inspect={action:'inspect'}
const prepare={action:'prepare',run}
const show=()=>execFileSync(join(prefix,'bin/stdo-builder'),['show',target],{encoding:'utf8'})
console.log('Private proof directory',root)

test('refuses existing, linked, nested Git and unverified installation targets before setup',()=>{
  const other=join(root,'other')
  mkdirSync(other)
  symlinkSync(other,join(root,'link'))
  assert.throws(()=>openSandbox(prefix,other))
  assert.throws(()=>openSandbox(prefix,join(root,'link')))
  assert.throws(()=>openSandbox(root,target))
  assert(!existsSync(target))
  mkdirSync(join(other,'.git'))
  assert.throws(()=>openSandbox(prefix,join(other,'new')))
  assert.deepEqual(readdirSync(other),['.git'])
})

test('loopback review, cancellation, exact submission, duplicate suppression and recovery',async t=>{
  const child=spawn(process.execPath,['code/preview.mjs','--serve'],{
    cwd:new URL('../',import.meta.url),env:{...process.env,STDO_G7_SANDBOX:target,PORT:'0'},
    stdio:['ignore','pipe','inherit']
  })
  t.after(()=>child.kill())
  const [output]=await once(child.stdout,'data',{signal:AbortSignal.timeout(15000)})
  const origin=new URL(String(output).match(/http:\/\/127\.0\.0\.1:\d+/)[0]).origin
  function send(data,headers={}){
    const body=typeof data==='string'?data:JSON.stringify(data)
    return new Promise((resolve,reject)=>{
      request(origin+'/api/handoff',{method:'POST',headers:{
        Origin:origin,'Content-Type':'application/json','Content-Length':Buffer.byteLength(body),...headers
      }},res=>{
        let text=''
        res.setEncoding('utf8')
        res.on('data',chunk=>{text+=chunk})
        res.on('end',()=>resolve({status:res.statusCode,text,cors:res.headers['access-control-allow-origin']}))
      }).on('error',reject).end(body)
    })
  }
  async function post(data){
    const reply=await send(data)
    assert.equal(reply.status,200)
    assert.equal(reply.cors,undefined)
    return Receipt.parse(JSON.parse(reply.text))
  }
  const page=await (await fetch(origin)).text()
  assert.match(page,/connect-src 'self'/)
  assert.match(page,/name="stdo-handoff" content="sandbox"/)
  assert.equal((await send(inspect,{Origin:'null'})).status,403)
  assert.equal((await send(inspect,{Host:'example.invalid'})).status,403)
  assert.equal((await send(inspect,{'Content-Type':'text/plain'})).status,415)
  assert.equal((await send('{')).status,400)
  assert.equal((await send('x'.repeat(16385))).status,413)
  assert.equal((await post({action:'run'})).state,'blocked')
  assert.equal((await post({...prepare,run:{...run,steps:run.steps.slice(1)}})).state,'blocked')
  assert.equal((await post({...prepare,run:{...run,plan:{...baseline,fixing:'B'}}})).state,'blocked')
  const review=await post(prepare)
  assert.equal(review.state,'ready')
  assert.equal(review.target,target)
  assert.equal(review.body,requestBody(run))
  const submit={action:'submit',run,token:review.token}
  assert.equal((await post({...submit,run:{...run,id:36}})).state,'blocked')
  assert.equal((await post({...submit,token:'stale'})).state,'blocked')
  assert.equal((await post(inspect)).state,'available')
  assert.match(show(),/^No ticket is on the board\./)
  const [receipt,duplicate]=await Promise.all([post(submit),post(submit)])
  assert.equal(receipt.state,'submitted')
  assert.deepEqual(duplicate,receipt)
  assert.equal(receipt.body,review.body)
  const lane=join(target,'.ai-workspace/tickets/backlog')
  assert.deepEqual(readdirSync(lane),[receipt.ticket+'.md'])
  const file=join(lane,receipt.ticket+'.md')
  assert.equal(readFileSync(file,'utf8'),review.body+'\n')
  assert(show().includes('- '+receipt.ticket+': backlog'))
  const reopen=openSandbox(prefix,target)
  assert.deepEqual(reopen(inspect),receipt)
  assert.equal(reopen({...prepare,run:{...run,id:36}}).state,'blocked')
  writeFileSync(file,'different request\n')
  assert.equal(reopen(inspect).state,'unknown')
  assert.equal((await post(submit)).state,'unknown')
  assert.deepEqual(readdirSync(lane),[receipt.ticket+'.md'])
})
