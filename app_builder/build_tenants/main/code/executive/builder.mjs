// T-012 · One authorised local backlog rehearsal. No browser or agent entry point.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,lstatSync,readFileSync,readdirSync,realpathSync,writeFileSync} from 'node:fs'
import {basename,dirname,join,resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {isDeepStrictEqual} from 'node:util'
import {proposalText,verifyPacket} from './review.ts'
import {checkKit,readPacket} from './files.mjs'

const sha=data=>createHash('sha256').update(data).digest('hex')
const version='3.3.3-dev.w52b.g771c83dda8'
const manifest='333db4807d375d2ab4615b263b70997cbe9fa647d115679baef8599721b512b5'
const method='14b5570a16ac6060b5c75479556c4bf92899e5b3d265e6d11eba1854398df383'
const binding={
  'stdo_app_builder.json':'bd8a0bfe115f0269e273fec262aec32761345eb3e59937258c22d9190e383bd6',
  '.stdo-builder/settings.json':'7ef96c884529823efd834a926378d520f1d60efb89192ed26ece411384062fdd',
  '.stdo-builder/graph.json':'7294cead6ed8117b6ee6a8aaf493eaafd2d46cb8e1165497377c134559d419c2',
  '.stdo-builder/registry.json':'62352a765a6c3a6217afbc7e0bcfb106d3531599a0d573a9723791c81a89792b'
}
const lane='.ai-workspace/tickets/backlog'
const format='multiverse.intake/1'
const frozen=typeof MULTIVERSE_SEED!=='undefined'&&MULTIVERSE_SEED
const kit=dirname(fileURLToPath(import.meta.url))
const label=/^\d{6}-\d{6}-[0-9a-f]{4}-[a-z0-9-]+$/
const read=file=>readFileSync(file,'utf8')
const json=file=>JSON.parse(read(file))
const reserve=(file,record)=>writeFileSync(file,JSON.stringify(record)+'\n',{flag:'wx',mode:0o600,flush:true})
class Refusal extends Error {}
function check(ok,message='Check the original private workspace and its records. Do not repeat intake.'){
  if(!ok)throw new Refusal(message)
}

export async function previewIntake(packet){
  const {review}=await verifyPacket(packet)
  const words=proposalText(review)
  check(Buffer.byteLength(words)<=32768,'The proposal exceeds the local 32 KiB limit. Revise and review it again.')
  check(Buffer.from(words).toString()===words,'The proposal needs valid UTF-8 text.')
  return {status:'preview',review:review.id,revision:review.brief.revision,sha256:sha(words),words}
}

// Limit the child to the installed CLI, its Node interpreter and local Git.
function command(root,file,args){
  return execFileSync(file,args,{cwd:root,encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe'],
    env:{PATH:dirname(process.execPath)+':/usr/bin:/bin',GIT_OPTIONAL_LOCKS:'0',GIT_CONFIG_NOSYSTEM:'1',
      GIT_CONFIG_GLOBAL:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_ALLOW_PROTOCOL:''}}).trimEnd()
}
const git=(root,...args)=>command(root,'/usr/bin/git',['-c','core.fsmonitor=false','-c','core.hooksPath=/dev/null',...args])

function installed(root){
  const {STDO_STORE:store,STDO_BUILDER_PREFIX:prefix}=process.env
  check(store&&prefix,'Select the verified local Method and standalone Builder installations.')
  const exact=(file,digest)=>check(sha(readFileSync(file))===digest,'The workspace or installed release differs from the rehearsal basis.')
  for(const [file,digest] of Object.entries(binding))exact(join(root,file),digest)
  exact(join(store,'releases/v3.3.3/manifest.json'),method)
  const release='stdo-builder-'+version
  const base=join(prefix,'lib/stdo-builder',release)
  const data=readFileSync(join(base,'manifest.json'))
  check(sha(data)===manifest,'The standalone Builder manifest differs.')
  for(const entry of JSON.parse(data).files)if(entry.path.startsWith('lib/')){
    exact(join(base,entry.path.slice(4)),entry.sha256)
  }
  const cli=join(prefix,'bin/stdo-builder')
  const program=join(base,'src/programs/cli.js')
  check(!program.includes("'")&&read(cli)===`#!/bin/sh\n# STDO Builder ${release}, installed by its install.sh.\nexec node '${program}' "$@"\n`,
    'The standalone Builder launcher differs.')
  return (verb,...args)=>command(root,cli,[verb,'.',...args])
}

// A dedicated, single-operator checkout. A linked worktree or shared file can
// silently redirect a write, even if Git reports the checkout as clean.
function workspace(directory,ports){
  const root=realpathSync(directory),parent=dirname(root)
  const container=lstatSync(parent)
  check([root,join('/tmp',basename(parent),'app_builder')].includes(resolve(directory))&&
    dirname(parent)===realpathSync('/tmp')&&/^mv-boot-[a-zA-Z0-9]+$/.test(basename(parent))&&
    basename(root)==='app_builder'&&container.uid===process.getuid()&&(container.mode&0o077)===0,
    'Use an independent private /tmp/mv-boot-*/app_builder checkout.')
  check(!Object.keys(process.env).some(k=>k.startsWith('STDO_BUILDER_SESSION_')),'A managed session cannot rehearse intake.')
  for(const entry of readdirSync(root,{recursive:true,withFileTypes:true})){
    check(entry.isDirectory()||entry.isFile()&&lstatSync(join(entry.parentPath,entry.name)).nlink===1,
      'The rehearsal checkout contains linked or special files.')
  }
  check(lstatSync(join(root,'.git')).isDirectory()&&
    !['objects/info/alternates','commondir','worktrees'].some(file=>existsSync(join(root,'.git',file))))
  const query=(...args)=>(ports.git??git)(root,...args)
  check(query('rev-parse','--show-toplevel')===root&&query('branch','--show-current')==='main'&&!query('remote'),
    'Use a standalone main checkout without remotes.')
  const head=query('rev-parse','HEAD')
  check(/^[a-f0-9]{40}$/.test(head))
  const identity=lstatSync(root,{bigint:true})
  const seed=frozen?sha(readFileSync(join(kit,'manifest.json'))):null
  const origin={head,checkout:sha(identity.dev+'/'+identity.ino),seed,version,manifest,method,binding}
  return {root,query,origin,changes:()=>query('status','--porcelain=v1','--untracked-files=all'),
    attempt:join(parent,'.multiverse-attempt.json'),response:join(parent,'.multiverse-reply.json')}
}

const subject=p=>({review:p.review,revision:p.revision,sha256:p.sha256})
const observed=(p,origin,reply,name)=>({format,...subject(p),origin,reply,status:'observed',
  board:'- '+name+': backlog',ticket:{path:lane+'/'+name+'.md',sha256:p.sha256,lane:'backlog'}})

// Portable consistency check only. The recorded origin is evidence supplied by
// the operator. Only status can inspect the original board again.
export async function verifyIntake(packet,receipt,ticketBytes){
  const p=await previewIntake(packet)
  const {origin,reply}=receipt
  const name=basename(receipt.ticket?.path??'','.md')
  check(label.test(name)&&['acknowledged','unknown'].includes(reply)&&
    /^[a-f0-9]{40}$/.test(origin.head)&&/^[a-f0-9]{64}$/.test(origin.checkout)&&
    (origin.seed===null||/^[a-f0-9]{64}$/.test(origin.seed))&&
    isDeepStrictEqual(origin,{head:origin.head,checkout:origin.checkout,seed:origin.seed,version,manifest,method,binding})&&
    isDeepStrictEqual(receipt,observed(p,origin,reply,name))&&sha(ticketBytes)===p.sha256,
    'The review, recorded observation and supplied ticket do not agree.')
  return {...receipt,status:'verified-copy'}
}

function reconcile(p,directory,ports){
  const unknown={format,...subject(p),status:'unknown',ticket:null,reply:'unknown',
    message:'Inspect the original target and attempt. Do not repeat intake.'}
  try{
    const {root,origin,attempt,response,changes,query}=workspace(directory,ports)
    check(isDeepStrictEqual(json(attempt),{...subject(p),origin}))
    unknown.origin=origin
    const name=existsSync(response)?json(response).acknowledged:null
    const board=(ports.builder??installed)(root)('show').split('\n')
    const written=join(root,'.stdo-builder/local/written')
    const names=readdirSync(written)
    const id=names[0]
    check(names.length===1&&label.test(id)&&(!name||id===name))
    const receipt=observed(p,origin,name?'acknowledged':'unknown',id)
    unknown.reply=receipt.reply
    check(changes()==='?? '+receipt.ticket.path&&board.filter(s=>s===receipt.board).length===1)
    check(sha(readFileSync(join(root,receipt.ticket.path)))===p.sha256&&
      read(join(written,id))===query('hash-object','--no-filters',receipt.ticket.path)+'\n')
    return receipt
  }catch{return unknown}
}

export async function statusIntake(packet,directory,ports={}){
  return reconcile(await previewIntake(packet),directory,ports)
}

export async function rehearseIntake(packet,directory,expected,ports={}){
  const p=await previewIntake(packet)
  check(expected===p.sha256,'Review the exact proposal digest before intake.')
  check(frozen||ports.builder,'Use the frozen local kit for a rehearsal.')
  const {root,origin,attempt,response,changes}=workspace(directory,ports)
  if(existsSync(attempt))return reconcile(p,directory,ports)
  check(!changes()&&!existsSync(join(root,'.stdo-builder/local'))&&!existsSync(response),
    'Use a clean rehearsal checkout. For an earlier attempt, inspect status.')
  const invoke=(ports.builder??installed)(root)
  const board=invoke('show')
  check(/^(?:The tickets:|No ticket is on the board\.)\n/.test(board)&&!/^-.+: active/m.test(board))
  for(const file of readdirSync(join(root,lane))){
    if(file.endsWith('.md'))check(sha(readFileSync(join(root,lane,file)))!==p.sha256,
      'A matching proposal already exists on this board.')
  }
  check(!changes())
  // One exclusive durable reservation per rehearsal, even if the process exits
  // between Builder writing the ticket and the CLI returning a response.
  reserve(attempt,{...subject(p),origin})
  let acknowledged=null
  try{
    const [line]=invoke('ticket',p.words).split('\n')
    const name=line.split(' ')[2]
    if(label.test(name)&&line===`The ticket ${name} is written in the backlog, at ${lane}/${name}.md.`)acknowledged=name
  }catch{/* A lost reply can still leave a ticket. */}
  try{reserve(response,{acknowledged})}catch{/* The reservation still blocks a second write. */}
  return reconcile(p,directory,ports)
}

async function cli([verb,file,...args]){
  if(frozen)checkKit(kit)
  if(verb==='preview'&&file&&!args.length)return previewIntake(await readPacket(file))
  if(verb==='rehearse'&&args.length===2)return rehearseIntake(await readPacket(file),args[0],args[1])
  if(verb==='status'&&args.length===1)return statusIntake(await readPacket(file),args[0])
  if(verb==='verify'&&args.length===2)return verifyIntake(await readPacket(file),json(args[0]),readFileSync(args[1]))
  throw new Refusal('Use preview REVIEW, rehearse REVIEW WORKSPACE SHA256, status REVIEW WORKSPACE or verify REVIEW RECEIPT TICKET.')
}

if(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url){
  try{
    const result=await cli(process.argv.slice(2))
    console.log(JSON.stringify(result,null,2))
    if(result.status==='unknown')process.exitCode=3
  }catch(error){
    console.error(JSON.stringify({status:'refused',message:error instanceof Refusal?error.message:
      'Cannot verify the review or private rehearsal inputs. Check the original records before proceeding.'}))
    process.exitCode=2
  }
}
