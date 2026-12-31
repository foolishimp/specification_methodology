// Local draft reader. No approval or publication operation exists here.
import assert from 'node:assert/strict'
import {isDeepStrictEqual as equal} from 'node:util'
import {pathToFileURL} from 'node:url'
import {Model,findItem,findModel,key,pin,ref} from '../../../code/projects/model.ts'
import {exportJSON} from '../../../code/projects/storage.ts'
import {Project,gaps} from '../../../code/projects/state.ts'
import {json,read,sha} from './io.mjs'

export const aspects='identity boundary authority state evidence treatment covariance ambiguity'.split(' ')
const short=r=>r.model+'/'+r.item
const observedId=r=>'observation:'+short(r)
const families=['model','purpose','knowledge','identityAndBehaviour','evidenceAndClaims',
  'relationshipsAndComposition','assessmentAndChange']
export const sample=()=>({models:json('models.json'),project:json('project.json'),draft:json('evidence.json')})
function unique(rows,id,label){
  const table=new Map()
  for(const row of rows){
    const k=id(row)
    assert.ok(!table.has(k),'Equivocation in '+label+' '+k)
    table.set(k,row)
  }
  return table
}
function exact(a,b,where){assert.ok(equal(a,b),'Mismatch at '+where)}
function typed(models,r){
  const i=findItem(models,r)
  assert.ok(i,'Broken item '+key(r))
  return i
}

export function structure({models,project,draft:d}){
  for(const family of families)assert.ok(d[family],'Missing family '+family)
  assert.equal(d.format,'Multiverse local study draft 1')
  models.forEach(m=>Model.parse(m))
  unique(models,m=>key(pin(m)),'models')
  Project.parse(project)
  assert.equal(project.members.length,models.length)
  for(const m of project.members)assert.ok(findModel(models,m),'Missing or changed member '+key(m))
  for(const r of [...project.kept,...[project.view,...project.trail].flatMap(v=>v.selection??[])])typed(models,r)
  exact(d.entry,project.view.selection,'opening view')
  exact(d.entry,{model:'multiverse',revision:'study-1',item:'back'},'entry')
  assert.ok(project.trail.length)
  const {entities,behaviour}=d.identityAndBehaviour
  const {claims,observations}=d.evidenceAndClaims
  const {relationships,patterns,paths,projection}=d.relationshipsAndComposition
  const sources=unique(d.basis.files,s=>s.path,'source')
  const tables=[d.model,d.purpose,d.knowledge].map((a,i)=>unique(a,r=>key(r.subject),families[i]))
  const records=unique(entities,r=>key(r.subject),'entities')
  const ledger=unique(claims,r=>key(r.subject),'claims')
  const evidence=unique(observations,r=>r.id,'observations')
  const links=unique(relationships,r=>r.id,'links')
  for(const t of tables)assert.equal(t.size,models.length)
  const n=models.flatMap(m=>m.items).length
  for(const t of [records,ledger,evidence])assert.equal(t.size,n)
  assert.equal(links.size,models.flatMap(m=>m.links).length)
  for(const m of models){
    const scope=pin(m), k=key(scope)
    const [meta,purpose,knowledge]=tables.map(t=>t.get(k))
    assert.ok(meta&&purpose&&knowledge,'Missing world record '+k)
    exact(meta.predecessor,null,k+' ancestry')
    exact(meta.stamp,project.members.find(p=>key(p)===k).stamp,k+' stamp')
    exact(meta.owner,m.owner,k+' owner')
    exact(meta.roots,[ref(scope,m.items[0].id)],k+' root')
    exact(purpose.question,m.summary,k+' purpose')
    assert.ok(purpose.disproof&&purpose.affected.length&&purpose.beneficiaries.length&&purpose.limits&&purpose.outcome)
    assert.ok(knowledge.test&&knowledge.authority&&knowledge.assumption&&knowledge.uncertainty&&knowledge.time)
    exact(knowledge.purpose,scope,k+' test basis')
    exact(knowledge.disproof,purpose.disproof,k+' disproof')
    exact(knowledge.required,m.items.map(i=>ref(scope,i.id)),k+' coverage')
    for(const i of m.items){
      const subject=ref(scope,i.id),id=key(subject),label=short(subject)
      const entity=records.get(id), c=ledger.get(id), o=evidence.get(observedId(subject))
      assert.ok(entity&&c&&o,'Broken record '+label)
      exact(o.subject,subject,label+' observation subject')
      exact(o.source,sources.get(o.source.path),label+' source authority and revision')
      exact(o.source.revision,'sha256:'+o.source.sha256,label+' source hash')
      exact(i.evidence[0].source,o.source.path+'#L'+o.locator.line,label+' source locator')
      exact(c.support,[o.id],label+' support')
      exact(c.meaning,i.summary,label+' meaning')
      exact(c.basis,i.basis,label+' standing')
      exact(c.kind,i.kind,label+' kind')
      exact(c.standing,'draft',label+' assurance')
      for(const counter of c.counterevidence)assert.ok(evidence.has(counter),label+' counterevidence')
      const deps=m.links.filter(l=>l.from===i.id&&l.kind!=='relation').map(l=>l.to)
      exact(c.dependencies,deps,label+' dependencies')
      exact(entity.testFor,scope,label+' evidence test')
      for(const name of aspects){
        const a=entity.aspects[name]
        assert.ok(a,label+' missing aspect '+name)
        const valid=a.status==='value'&&a.value!=null&&a.value!==''||
          a.status==='unknown'&&a.question?.trim()||
          a.status==='not applicable'&&a.reason?.trim()||
          a.status==='absent'&&a.reason?.trim()&&c.support.includes(a.observation)
        assert.ok(valid,label+' unsupported aspect '+name)
      }
      const a=entity.aspects
      exact(a.identity.value.ref,subject,label+' identity')
      exact(a.identity.value.kind,i.kind,label+' type')
      exact(a.evidence.value,{claim:subject,observations:[o.id]},label+' evidence')
      exact(a.authority.value.source,o.source.authority,label+' authority')
      exact(a.covariance.value.recheckOnChange,deps,label+' covariance')
      if(i.basis==='unknown')assert.equal(a.ambiguity.status,'unknown',label+' unknown is not absence')
      else exact(gaps(project,models,subject),[],label+' native gaps')
    }
    for(const l of m.links){
      const from=ref(scope,l.from), to=typed(models,l.to)
      const id=short(from)+'→'+short(l.to), r=links.get(id)
      assert.ok(r,'Missing relationship '+id)
      exact(r.scope,scope,id+' scope')
      exact(r.from,from,id+' origin')
      exact(r.to,l.to,id+' destination')
      exact(r.fromKind,typed(models,from).kind,id+' origin kind')
      exact(r.toKind,to.kind,id+' destination kind')
      exact([r.kind,r.role,r.mapping],[l.kind,l.input??null,l.label],id+' mapping')
      exact(r.grounds,[observedId(from),observedId(l.to)],id+' grounds')
      assert.ok(r.loss,id+' missing loss')
    }
  }
  for(const b of behaviour)typed(models,b.subject)
  exact(patterns.map(p=>p.pattern),['map','fold','Update','View','Commands','Sequence','Choice','Return'],'reductions')
  for(const p of patterns){
    typed(models,p.subject)
    assert.ok(p.input&&p.output&&p.effects&&p.bound&&p.falsifier,p.pattern)
  }
  for(const [role,kind] of Object.entries({obligation:'Visit rule',operation:'Application operation',
    computation:'Return · Update',realisation:'Pure function',source:'Source evidence',test:'Test definition',
    invocation:'Recorded event',alternative:'Hypothesis'}))exact(typed(models,paths[0][role]).kind,kind,role)
  const ancestry=projection.example.ancestry
  for(const [i,r] of ancestry.entries())exact(r.previous,i?ancestry[i-1].id:null,'review predecessor '+i)
  assert.ok(projection.loss&&projection.native)
  assert.equal(d.assessmentAndChange.publication,false,'Draft cannot publish')
  exact(d.assessmentAndChange.acceptedLedger,[],'No accepted ledger')
}

function locate(o,bytes){
  const lines=bytes.toString().split('\n'), text=lines[o.locator.line-1]
  if(!text?.includes(o.locator.anchor)||sha(text)!==o.locator.lineSha256)return 'unresolved locator'
  if(o.build){
    if(o.build!=='ca07ef92'||o.source.path!=='scripts/t001-transfer/README.md'||
      !lines.slice(0,o.locator.line).some(l=>l.startsWith('## Keyboard observations'))||
      !lines.some(l=>l.includes('matched the offline file for `ca07ef92`')))return 'wrong build'
  }
  if(o.measurement){
    const [_,direction,series]=text.split('|')
    if(direction.trim()!==o.measurement.direction+' only'||Number(series.split(',')[0])!==o.measurement.value||
      o.measurement.visit!==1||o.measurement.unit!=='key presses')return 'conflicting measurement'
  }
  if(o.pointer){
    const value=o.pointer.split('/').slice(1).reduce((v,k)=>v?.[k],JSON.parse(bytes))
    if(typeof value!=='string'||!text.includes(JSON.stringify(value)))return 'unresolved field'
  }
  return 'available'
}

export function inspect(input,{fetch=read,withhold=[],revoked=[],access='current'}={}){
  structure(input)
  const {draft:d}=input
  const {claims,observations}=d.evidenceAndClaims
  const seen=new Set(observations.map(o=>short(o.subject)))
  for(const id of [...withhold,...revoked])assert.ok(seen.has(id),'Unknown observation '+id)
  const lock=json('snapshot.json')
  const native=sha(exportJSON(input.models))===lock.native['models.json']&&sha(exportJSON(input.project))===lock.native['project.json']
  const current=access==='current'&&sha(JSON.stringify(d.assessmentAndChange.grant))===lock.grant
  const sources={},cache=new Map()
  for(const s of d.basis.files){
    const relevant=observations.filter(o=>o.source.path===s.path)
    if(!current||relevant.length&&relevant.every(o=>revoked.includes(short(o.subject)))){
      sources[s.path]='forbidden'
      continue
    }
    if(!Object.hasOwn(lock.files,s.path)||lock.files[s.path]!==sha(JSON.stringify(s))){
      sources[s.path]='invalid source binding'
      continue
    }
    try{
      const bytes=fetch(s.path)
      if(sha(bytes)!==s.sha256)sources[s.path]='conflict'
      else {sources[s.path]='available';cache.set(s.path,bytes)}
    }catch(e){
      if(!['ENOENT','EACCES','EPERM'].includes(e.code))throw e
      sources[s.path]=e.code==='ENOENT'?'missing':'forbidden'
    }
  }
  const availability={}
  for(const o of observations){
    const id=short(o.subject), status=sources[o.source.path]
    availability[id]=!current||revoked.includes(id)?'forbidden':withhold.includes(id)?'withheld':
      status!=='available'?status:locate(o,cache.get(o.source.path))
  }
  const supported=new Map(claims.map(c=>[short(c.subject),c.basis!=='unknown'&&availability[short(c.subject)]==='available']))
  // Monotone loss along input and evidence links only. Descriptive relations stay independent.
  let changed
  do{
    changed=false
    for(const c of claims){
      const id=short(c.subject)
      if(supported.get(id)&&c.dependencies.some(r=>!supported.get(short(r)))){
        supported.set(id,false)
        changed=true
      }
    }
  }while(changed)
  const losses=Object.keys(availability).filter(id=>availability[id]!=='available')
  const conflicts=Object.entries(sources).filter(([,v])=>v!=='available')
  const blocked=Array.from(supported).filter(([,v])=>!v).map(([id])=>id)
  const unknown=d.identityAndBehaviour.entities.filter(e=>Object.values(e.aspects).some(a=>a.status==='unknown'))
  return {structure:'satisfied',references:'satisfied',sources:conflicts,observations:availability,
    evidence:losses.length||conflicts.length?'indeterminate':'satisfied',unsupported:blocked,
    semanticSupport:'indeterminate',reason:'Available sources still need interpretation and independent challenge.',
    unknownAspects:unknown.map(e=>short(e.subject)),permission:{localRead:current?'intake only':'held',
      publication:false,disclosure:false,dispatch:false},snapshot:native&&sha(JSON.stringify(d))===lock.draft?'satisfied':'invalid_basis'}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [option,id]=process.argv.slice(2)
  assert.ok(!option||(['--withhold','--revoke'].includes(option)&&id),'Expected --withhold or --revoke model/item')
  const answer=inspect(sample(),{withhold:option==='--withhold'?[id]:[],revoked:option==='--revoke'?[id]:[]})
  console.log(JSON.stringify(answer,null,2))
  if(answer.snapshot!=='satisfied'||answer.evidence!=='satisfied')process.exitCode=1
}
