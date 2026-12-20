// Private G7 preview only. The browser never supplies a workspace, CLI command or ticket text.
import {execFileSync} from 'node:child_process'
import {createHash, createHmac, randomBytes} from 'node:crypto'
import {lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync} from 'node:fs'
import {basename, dirname, isAbsolute, join} from 'node:path'
import {Request, Receipt, requestBody} from './src/handoff.ts'

const release='stdo://releases/v3.3.2/'
const manifest='bf6c91bb603918f138e7cea170a1d8d94999f81ea65d8c8d38f25ff930e8d226'
const stat=path=>lstatSync(path,{throwIfNoEntry:false})
const requireMatch=(ok,message='The G7 test workspace has changed.')=>{if(!ok) throw new Error(message)}
function read(path){
  const file=stat(path)
  requireMatch(file?.isFile()&&file.nlink===1&&file.size<=65536&&realpathSync(path)===path)
  return readFileSync(path,'utf8')
}
const digest=path=>createHash('sha256').update(read(path)).digest('hex')
const create=(path,text)=>writeFileSync(path,text,{flag:'wx',mode:0o600,flush:true})

function isolated(target,prefix){
  for(let dir=dirname(target);;dir=dirname(dir)){
    requireMatch(dir!==prefix&&!stat(join(dir,'.git'))&&!stat(join(dir,'.stdo-builder'))&&
      !(stat(join(dir,'HEAD'))&&stat(join(dir,'objects'))),
      'Choose a new G7 test directory outside Git, Builder and the private installation.')
    if(dir===dirname(dir)) break
  }
}

export function openSandbox(prefix,path){
  requireMatch(isAbsolute(prefix||'')&&isAbsolute(path||'')&&basename(path)&&!prefix.includes(':'),
    'Use absolute paths for STDO_PREFIX and STDO_G7_SANDBOX.')
  requireMatch(!Object.keys(process.env).some(k=>k.startsWith('STDO_BUILDER_SESSION_')),
    'Start the test preview outside a managed Builder session.')
  prefix=realpathSync(prefix)
  const target=join(realpathSync(dirname(path)),basename(path))
  const local=join(target,'.stdo-builder/local')
  const marker=join(local,'g7-owner.json')
  const claim=join(local,'g7-request.json')
  const written=join(local,'written')
  const workspace=join(target,'.ai-workspace')
  const key=randomBytes(32)
  const env={
    PATH:dirname(process.execPath)+':/usr/bin:/bin',HOME:target,STDO_PREFIX:prefix,
    GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_TERMINAL_PROMPT:'0',
    GIT_CONFIG_COUNT:'1',GIT_CONFIG_KEY_0:'core.hooksPath',GIT_CONFIG_VALUE_0:'/dev/null',
    GIT_AUTHOR_NAME:'G7 Sandbox',GIT_COMMITTER_NAME:'G7 Sandbox',
    GIT_AUTHOR_EMAIL:'g7@example.invalid',GIT_COMMITTER_EMAIL:'g7@example.invalid'
  }
  function command(binary,args,cwd=target){
    return execFileSync(binary,args,{cwd,env,encoding:'utf8',stdio:['ignore','pipe','pipe'],
      timeout:8000,killSignal:'SIGKILL',maxBuffer:65536}).trimEnd()
  }
  const builder=(action,...args)=>command(join(prefix,'bin/stdo-builder'),[action,'.',...args])
  function installation(){
    // Pin this private preview's verifier and inventory before running doctor. It checks
    // Builder's launcher, version and package files, manager and installed Method.
    requireMatch(digest(join(prefix,'sdlc.json'))==='82c4a241c96eb914ebc67e31e1568a77dc392369ae82098ca750fb25a822be7c'&&
      digest(join(prefix,'sdlc.py'))==='80cd20404ff7ad7f639317dc6dee642fff34ff56dc1f01a57ab6c803b6f14092'&&
      digest(join(prefix,'bin/stdo-sdlc'))==='df4a7fef03b8779bd31adf0e6a77d8966649a9a2c07448469c9204c0adf20a34',
      'Select the verified private STDO installation for this G7 preview.')
    const check=JSON.parse(command(join(prefix,'bin/stdo-sdlc'),['doctor'],prefix))
    requireMatch(check.status==='verified'&&check.manifest===manifest&&check.builder==='3.3.3-dev.1')
  }
  function identity(){
    isolated(target,prefix)
    const root=stat(target)
    requireMatch(root?.isDirectory()&&root.uid===process.getuid()&&!(root.mode&0o077)&&realpathSync(target)===target)
    // Exact generated G7Sandbox definition and default managed workflow of this cut.
    const hashes={
      'stdo_g7sandbox.json':'3f0b153e20f3d018acd1029c56f8cf86c650d8f84c67df45b385335c23a3d7b2',
      '.stdo-builder/settings.json':'a6be592e4ee1ab0afee116e6664fb06ed51679f08c78a4fb560e0002ec49177a',
      '.stdo-builder/graph.json':'8ef1bd8de14f88404f80872554fad1566c8e52bacd2d8f96da54743823efb8ee',
      '.stdo-builder/registry.json':'62352a765a6c3a6217afbc7e0bcfb106d3531599a0d573a9723791c81a89792b'
    }
    for(const [file,hash] of Object.entries(hashes)) requireMatch(digest(join(target,file))===hash)
    requireMatch(realpathSync(local)===local&&read(join(target,'.git/HEAD'))==='ref: refs/heads/main\n')
    return JSON.stringify({target,prefix,dev:root.dev,ino:root.ino,
      head:read(join(target,'.git/refs/heads/main')),config:digest(join(target,'.git/config'))})
  }
  isolated(target,prefix)
  if(stat(target)){
    requireMatch(stat(marker)?.isFile()&&read(marker)===identity(),
      'Refusing an existing directory. Use a new private G7 test path or reopen its original sandbox.')
    installation()
  }else{
    installation()
    mkdirSync(target,{mode:0o700})
    builder('setup','--name','G7Sandbox','--release',release,'--manifest',manifest)
    create(marker,identity())
  }
  const owner=read(marker)
  function verify(){
    requireMatch(read(marker)===owner&&identity()===owner)
    // Reject redirection of any Builder read/write path, including a replaced
    // ticket directory, before starting the CLI in this small private repo.
    for(const file of readdirSync(target,{recursive:true,withFileTypes:true})){
      requireMatch(file.isDirectory()||file.isFile()&&stat(join(file.parentPath,file.name)).nlink===1)
    }
  }
  const details=run=>({target,runId:run.id,body:requestBody(run)})
  const tokenFor=run=>createHmac('sha256',key).update(JSON.stringify([owner,run,details(run)])).digest('hex')
  const unknown={state:'unknown',target,message:'Cannot confirm the request. Check the original G7 sandbox in Builder. Do not submit again.'}
  function observe(){
    verify()
    const board=builder('show')
    if(!stat(claim)){
      requireMatch(!stat(workspace)&&!stat(written)&&board.startsWith('No ticket is on the board.\n'))
      return {state:'available',target,message:'The private G7 test backlog is empty.'}
    }
    const saved=JSON.parse(read(claim))
    const {run}=Request.parse(saved.request)
    const exact=details(run)
    requireMatch(saved.owner===owner&&saved.body===exact.body)
    const ticket=/^The tickets:\n- (\d{6}-\d{6}-[a-f0-9]{4}-[a-z0-9-]+): backlog\nThe event log is at \.stdo-builder\/local\/events\.log\.$/.exec(board)?.[1]
    requireMatch(ticket&&readdirSync(written).length===1)
    const file=join(workspace,'tickets/backlog',ticket+'.md')
    requireMatch(read(file)===exact.body+'\n'&&
      read(join(written,ticket))===command('/usr/bin/git',['hash-object','--no-filters',file])+'\n')
    return {...exact,ticket,state:'submitted',message:'Builder confirms this test ticket in the backlog. No build has started.'}
  }
  function handle(input){
    const parsed=Request.safeParse(input)
    if(!parsed.success) return {state:'blocked',target,message:'Use a complete saved run of the original G7 scenario and review it again.'}
    const {action,run,token}=parsed.data
    try{
      installation()
      const prior=observe()
      if(action==='inspect') return prior
      if(prior.state==='submitted'){
        if(prior.runId===run.id) return prior
        return {state:'blocked',target,message:'This test target already has a request. Reopen the original ticket.'}
      }
      const expected=tokenFor(run)
      if(action==='prepare') return {...details(run),token:expected,state:'ready',message:'Review this request before creating one test ticket.'}
      if(token!==expected) return {state:'blocked',target,message:'That review is stale. Reopen the review for this target and run.'}
      // The claim is never cleared, even after an interruption. A later visit can
      // only recover Builder's exact record or report an unresolved outcome.
      verify()
      const body=requestBody(run)
      create(claim,JSON.stringify({owner,request:{action:'prepare',run},body}))
      builder('ticket',body)
      return observe()
    }catch{
      return unknown
    }
  }
  return input=>Receipt.parse(handle(input))
}
