// Installed command and library. Only this fixture's private repositories change.
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync, mkdirSync, rmSync, copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync, renameSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join,dirname,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const dist=resolve(process.argv[2],'dist/src')
const api=await import(pathToFileURL(join(dist,'library/library.js')))
const strict=process.argv.includes('--check')
const sha=b=>createHash('sha256').update(b).digest('hex')
const top=mkdtempSync(join(tmpdir(),'stdo-cases-'))
const out={cli:sha(readFileSync(join(dist,'programs/cli.js')))}
Object.assign(process.env,{GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_NOSYSTEM:'1',GIT_ALLOW_PROTOCOL:'file'})
for(const key of ['GIT_DIR','GIT_INDEX_FILE','GIT_WORK_TREE','GIT_COMMON_DIR','GIT_OBJECT_DIRECTORY'])delete process.env[key]
const git=(root,...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
const cli=(root,op,...args)=>{
  const p=spawnSync(process.execPath,[join(dist,'programs/cli.js'),op,root,...args],{encoding:'utf8',timeout:30000})
  assert.ifError(p.error)
  return {exit:p.status,text:(p.stdout+p.stderr).replaceAll(top,'<scratch>').trim()}
}
const work=join(top,'work'), g=(...args)=>git(work,...args)
const put=(file,value)=>{const p=join(work,file);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,value)}
const cat=file=>readFileSync(join(work,file),'utf8')
const words='Add an elapsed time to the local draft.'
const board='.ai-workspace/tickets/',backlog=board+'backlog/',settings='.stdo-builder/settings.json'
const standIn=join(work,'.stdo-builder/local/offline')
const proof='comparison.md'
const raw='first version\n',member='evidence/input.txt'
const input=(revision,path=member,data=raw)=>{
  const body=JSON.stringify({format:'reviewed-inputs/1',revision,scope:'workspace',members:[{id:'draft',role:'evidence',path,sha256:sha(data)}]})
  put('reviewed-inputs/'+sha(body)+'.json',body)
  return sha(body)
}
const configure=(reviewed,review)=>put(settings,JSON.stringify({builder:'unreleased build',definition:'project.json',
  agents:{offline:['/usr/bin/false','{brief}']},work:'offline',evaluation:'offline',intake:{sources:[proof],reviewed,review}}))
async function decide(pin,decision,carrier,request=words){
  configure(pin)
  const ctx=(await api.triage(work,request)).result?.context
  if(!ctx) return (await api.triage(work,request)).result
  const gap={owner:'Fixture',constraints:'Retain the draft',against:ctx.tickets.slice(0,1),reuse:'Draft',
    interaction:'Keep ordering',increment:request,disproof:'A reported duration.'}
  configure(pin,{subject:ctx.subject,requests:[ctx.request],decision,evidence:proof,carrier,...decision==='create'?{gap}:{}})
  return (await api.triage(work,request)).result
}
const evidence=async pin=>{
  configure(pin)
  const result=await api.triage(work,words)
  assert.equal(result.exitCode,2)
  return result.result.reason
}
try {
  mkdirSync(standIn,{recursive:true})
  mkdirSync(join(work,board,'active'),{recursive:true})
  mkdirSync(join(work,backlog),{recursive:true})
  g('init','-q','--initial-branch=main')
  g('config','user.name','Fixture')
  g('config','user.email','fixture@example.invalid')
  for(const f of ['graph.json','registry.json'])copyFileSync(join(dist,'method',f),join(work,'.stdo-builder',f))
  put('.stdo-builder/.gitignore','local/\n')
  put('project.json',JSON.stringify({product:{definition_id:'test'},constitution:{stdo:{basis:{uri:'stdo://releases/v1.0.0/',manifest_sha256:'a'.repeat(64)}}},paths:['./design/#design','./tests/#tests','./code/#code']}))
  put(proof,'This draft has no old duration.\n')
  put(member,raw)
  put('hidden.txt',raw)
  put('.gitignore','hidden.txt\n')
  out.wrongCase=await evidence(input('badcase','Evidence/input.txt'))
  out.ignored=await evidence(input('ignored','hidden.txt'))
  assert.match(out.ignored,/ignored/)
  assert.match(out.wrongCase,/wrong case/)
  const pin=input('first'), replacement=input('second')
  if(process.argv.includes('--ordinary')) {
    const name='ordinary', carrier=backlog+name+'.md'
    put(carrier,words+'\n')
    const second=backlog+'other.md'
    put(second,'Another review.\n')
    assert.equal((await decide(undefined,'continue',carrier)).action,'continue')
    g('add','-A')
    g('commit','-qm','Ordinary admission')
    const pulled=await api.run(work,{ticket:name,standIn})
    assert(existsSync(join(work,board,'active',name+'.md')),pulled.words)
    assert.equal((await decide(pin,'continue',second,'Another review.')).action,'continue')
    put(member,'superseded\n')
    g('add',settings,member)
    g('commit','-qm','Separate evidence changed for another ticket')
    put('local-edit.txt','ordinary change\n')
    const stale = '261231-123456-aaaa--reviewed-'+replacement
    for(const lane of ['active','backlog']){
      const extra=board+lane+'/'+stale+'.md'
      put(extra,'Stale review on another ticket.\n')
      g('add',extra)
      const pending=()=>[g('show-ref'),g('status','--porcelain=v1'),g('diff','--cached'),cat('local-edit.txt')]
      const before=pending()
      const held=await api.run(work,{ticket:stale,standIn})
      assert.equal(held.exitCode,2,held.words)
      assert.match(held.words,/original reviewed input selection/i)
      assert.deepEqual(pending(),before)
      g('restore','--staged',extra)
      rmSync(join(work,extra))
      out['named-'+lane]='pending changes preserved'
    }
    const resumed=await api.run(work,{ticket:name,standIn})
    assert.equal(g('show','HEAD:local-edit.txt'),'ordinary change',resumed.words)
    out.independent='ordinary change retained despite unrelated stale review'
  } else if(process.argv.includes('--manual')) {
  const name='manual', carrier=backlog+name+'.md'
  const receipt='.stdo-builder/local/written/'+name
  put(carrier,words+'\n')
  assert.equal((await decide(pin,'continue',carrier)).action,'continue')
  put(receipt,'conflicting identity\n')
  g('add','-A')
  g('commit','-qm','Reviewed hand addition')
  const before=g('rev-parse','HEAD')
  const stopped=await api.run(work,{ticket:name,standIn})
  out.conflict={exit:stopped.exitCode,held:existsSync(join(work,carrier)),same:before===g('rev-parse','HEAD'),
    explicit:stopped.words.includes('conflicting receipt'),receipt:cat(receipt)==='conflicting identity\n'}
  if(strict) {
    assert.deepEqual(out.conflict,{exit:2,held:true,same:true,explicit:true,receipt:true})
    rmSync(join(work,receipt))
    const recovered=await api.run(work,{ticket:name,standIn})
    out.recovery={exit:recovered.exitCode,active:existsSync(join(work,board,'active',name+'.md'))}
    assert(out.recovery.active,recovered.words)
    // Consuming the comparison or selecting another one must not dissolve
    // a handwritten ticket's original reviewed admission.
    const active=board+'active/'+name+'.md'
    const original=cat(active)
    const unchanged=()=>[g('show-ref'),g('status','--porcelain=v1'),g('diff','--cached'),g('diff'),cat(settings),cat(active)]
    const refuse=async label=>{
      const snapshot=unchanged()
      const stopped=await api.run(work,{ticket:name,standIn})
      assert.deepEqual(unchanged(),snapshot,label+' changed the working state')
      assert.equal(stopped.exitCode,2,stopped.words)
      assert.match(stopped.words,/reviewed (digest|input)/i)
      out[label]='refused without recording'
    }
    configure(pin)
    put(member,'changed after review\n')
    put('pending.txt','retained edit\n')
    g('add','pending.txt')
    await refuse('clearedComparison')
    put(member,raw)
    const other=backlog+'other.md'
    put(other,'Another review.\n')
    assert.equal((await decide(pin,'continue',other,'Another review.')).action,'continue')
    put(member,'changed under another comparison\n')
    await refuse('redirectedComparison')
    rmSync(join(work,other))
    put(member,raw)
    configure(replacement)
    await refuse('replacedSelection')
    configure(undefined)
    await refuse('removedSelection')
    configure(pin)
    put(active,words+'\n')
    await refuse('removedBinding')
    put(active,original)
    const resumed=await api.run(work,{ticket:name,standIn})
    assert.equal(g('show','HEAD:pending.txt'),'retained edit',resumed.words)
    out.retry='retained edit recorded on correction'
  }
  } else {
  const offer=await decide(pin,'create')
  assert.equal(offer.action,'create')
  const write=()=>cli(work,'ticket',words,'--admission',offer.admission)
  assert.equal(write().exit,0)
  const [file]=readdirSync(join(work,backlog))
  const carrier=backlog+file,name=file.slice(0,-3)
  assert(name.endsWith('--reviewed-'+pin))
  out.replay=write().exit
  out.changedSelection=(await decide(replacement,'continue',carrier)).action
  out.absentSelection=(await decide(undefined,'continue',carrier)).action
  out.sameWords=(await decide(replacement,'create')).action
  const peer=backlog+'manual.md'
  put(peer,words+'\n')
  out.competing=(await decide(pin,'continue',carrier)).action
  const receipt='.stdo-builder/local/written/'+name
  const saved=cat(receipt)
  rmSync(join(work,receipt))
  out.reconcileCompeting=(await decide(pin,'reconcile',carrier)).action
  put(receipt,saved);rmSync(join(work,peer))
  const damaged=carrier.replace(pin,'broken')
  renameSync(join(work,carrier),join(work,damaged))
  out.illformed=(await decide(pin,'continue',damaged)).action
  renameSync(join(work,damaged),join(work,peer))
  out.unmarked=(await decide(replacement,'continue',peer)).action
  renameSync(join(work,peer),join(work,carrier))
  assert.equal((await decide(pin,'continue',carrier)).action,'continue')
  assert.equal(out.replay,2)
  for(const k of ['changedSelection','absentSelection','sameWords','reconcileCompeting','illformed'])assert.equal(out[k],'hold',k)
  g('add','-A')
  g('commit','-qm','Controlled review')
  const old=g('rev-parse','HEAD')
  put(member,'changed\n')
  put('hidden.txt','handwritten recovery note\n')
  const pending=()=>[g('show-ref'),g('status','--porcelain=v1'),g('diff','--cached'),g('diff'),cat(carrier),cat(proof)]
  const initial=pending()
  const refusal=await api.run(work,{ticket:name,standIn})
  assert.deepEqual(pending(),initial)
  out.ignoredNote=cat('hidden.txt')==='handwritten recovery note\n' && !g('ls-files','--','hidden.txt')
  assert(out.ignoredNote)
  out.diagnosis=refusal.words.replaceAll(top,'<scratch>')
  out.stale={exit:refusal.exitCode,committed:old!==g('rev-parse','HEAD'),waiting:existsSync(join(work,carrier)),
     delta:g('diff','--name-only',old,'HEAD'),before:refusal.words.split('\n')[0].replaceAll(top,'<scratch>')}
  assert.equal(out.stale.exit,2)
  assert(out.stale.waiting)
  assert.equal(out.stale.committed, false)
  assert.match(refusal.words, /reviewed digest differs/i)
  const manifest = 'reviewed-inputs/'+pin+'.json'
  const removals = async (lane) => {
    for (const target of [member,manifest]) {
      const bytes=cat(target)
      rmSync(join(work,target))
      put('staged.txt',lane+' '+target+'\n')
      g('add','staged.txt')
      const snapshot=[g('show-ref'),g('status','--porcelain=v1'),g('diff','--cached'),g('diff'),cat(settings),cat(proof)]
      const held=await api.run(work,{ticket:name,standIn})
      assert.equal(held.exitCode,2,held.words)
      assert.match(held.words,/reviewed input/i)
      assert.deepEqual([g('show-ref'),g('status','--porcelain=v1'),g('diff','--cached'),g('diff'),cat(settings),cat(proof)],snapshot)
      put(target,bytes)
      g('restore','--staged','staged.txt')
      rmSync(join(work,'staged.txt'))
    }
    out[lane+'Refusals']=2
  }
  put(member,raw)
  await removals('backlog')
  const run=await api.run(work,{ticket:name,standIn})
  assert(existsSync(join(work,board,'active',file)),run.words)
  const line=g('branch','--show-current')
  assert.equal(line,'stdo/'+name)
  await removals('active')
  out.noteAfterRetry=cat('hidden.txt')==='handwritten recovery note\n' && !g('ls-files','--','hidden.txt')
  assert(out.noteAfterRetry)
  out.local=cli(work,'show').exit
  assert.equal(out.local,0)
  for(const [label,branch] of [['original',line],['left','main'],['single',line]]){
    const copy=join(top,label)
    git(top,'clone','--quiet',...label==='single'?['--single-branch']:[],'--branch',branch,work,copy)
    const state=()=>[git(copy,'show-ref'),git(copy,'status','--porcelain=v1'),existsSync(join(copy,'.stdo-builder/local/events.log'))]
    const before=state()
    const view=cli(copy,'show')
    const live=await api.show(copy)
    assert.equal(view.exit,live.exitCode)
    assert.deepEqual(state(),before)
    const ticket=live.result?.tickets.find(t=>t.name===name)
    out[label]={exit:view.exit,active:ticket?.lane==='active',reference:ticket?.reviewed?.sha256===pin,wait:ticket?.waits?.on,
      noWrite:true,diagnostic:view.exit?view.text.slice(0,350):undefined}
    if(strict&&label!=='single'){
      assert.equal(view.exit,0,view.text)
      assert(out[label].active&&out[label].reference)
    }
  }
  }
  console.log(JSON.stringify(out,null,2))
} finally {rmSync(top,{recursive:true,force:true})}
