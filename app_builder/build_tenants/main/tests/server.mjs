import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {createInterface} from 'node:readline'
import {test} from 'node:test'

test('the local server serves the offline Multiverse build without a ticket endpoint',async t=>{
  const offline=await readFile(new URL('../dist/index.html',import.meta.url),'utf8')
  const server=spawn(process.execPath,['code/preview.mjs','--serve'],{
    cwd:new URL('../',import.meta.url),env:{...process.env,STDO_G7_SANDBOX:'',PORT:'0'},
    stdio:['ignore','pipe','inherit'],timeout:15000
  })
  t.after(()=>server.kill())
  const lines=createInterface({input:server.stdout})
  const signal=AbortSignal.timeout(15000)
  let origin
  for await(const line of lines){
    origin=line.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
    if(origin) break
  }
  assert.ok(origin,'No loopback URL from the server')
  const response=await fetch(origin,{signal})
  assert.equal(response.status,200)
  assert.equal(await response.text(),offline)
  assert.match(offline,/<title>World Builder · Multiverse<\/title>/)
  // The Apps SDK includes the words "connect-src" in schema descriptions.
  // Check the actual policy and the absence of the sandbox marker.
  const policy=offline.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)[1]
  assert.match(policy,/default-src 'none'/)
  assert.doesNotMatch(policy,/connect-src/)
  assert.doesNotMatch(offline,/<meta name="stdo-handoff"/)
  const request=await fetch(origin+'/api/handoff',{method:'POST',headers:{Origin:origin},signal})
  assert.equal(request.status,404)
})
