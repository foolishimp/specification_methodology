// Reviewer probe (Stage 3). Read-only on the subject. Independent reconciliation from raw sources.
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {catalogue} from '../studies/navigation-calculus-2/catalogue.mjs'
import {registry} from '../studies/navigation-calculus-2/identity.mjs'
import {initial,transition,subject,save,restore} from '../studies/navigation-calculus-2/navigation.mjs'

const root=new URL('../../../',import.meta.url)
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'))
const out=[], fail=[]
const note=(k,v)=>out.push(k+': '+(typeof v==='string'?v:JSON.stringify(v)))
const check=(ok,what)=>{(ok?out:fail).push((ok?'PASS ':'FAIL ')+what)}

// --- A. dataset on disk equals the catalogue built from sources
const disk=read('build_tenants/main/dist/multiverse-lab/navigation-calculus-2/dataset.json')
const d=catalogue()
check(disk.revision===d.revision,'dist dataset revision equals rebuilt catalogue revision '+d.revision.slice(0,12))
check(JSON.stringify(disk)===JSON.stringify(d),'dist dataset deep-equals rebuilt catalogue')

// --- B. own canonical form, written without Product content()/key()
const canon=m=>{
  const srt=o=>Array.isArray(o)?o.map(srt):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,srt(o[k])])):o
  const c=srt(m)
  c.items=c.items.map(i=>({...i,requires:[...(i.requires??[])].sort()})).map(i=>JSON.stringify(i)).sort()
  c.links=c.links.map(l=>JSON.stringify(l)).sort()
  return JSON.stringify(c)
}
const isModel=x=>x&&typeof x==='object'&&x.format==='multiverse.model/1'
// every model object anywhere under examples/, with its JSON path
const found=[]
function walkFile(path){
  let j; try{j=read(path)}catch{return}
  const visit=(x,where)=>{
    if(isModel(x)){found.push({path,where,m:x});return}
    if(Array.isArray(x))x.forEach((y,i)=>visit(y,where+'['+i+']'))
    else if(x&&typeof x==='object')for(const k of Object.keys(x))visit(x[k],where+'.'+k)
  }
  visit(j,'')
}
function walkDir(dir){
  for(const e of readdirSync(new URL(dir,root))){
    const p=dir+e
    if(statSync(new URL(p,root)).isDirectory())walkDir(p+'/')
    else if(e.endsWith('.json'))walkFile(p)
  }
}
walkDir('examples/')
note('model objects found under examples/',found.length)
const byPin=new Map()
for(const f of found){
  const k=f.m.id+'@'+f.m.revision
  if(!byPin.has(k))byPin.set(k,[])
  byPin.get(k).push({...f,c:canon(f.m)})
}
note('distinct id@revision under examples/',byPin.size)
const conflicts=[...byPin].filter(([,v])=>new Set(v.map(x=>x.c)).size>1)
note('raw same-pin content conflicts under examples/ (all files)',conflicts.map(([k,v])=>[k,[...new Set(v.map(x=>x.path))]]))

// which source files the catalogue used for model records
const used=new Set(Object.values(d.nodes).filter(n=>n.model).map(n=>n.source))
note('model source files used by catalogue',[...used].sort())
const unusedFiles=[...new Set(found.map(f=>f.path))].filter(p=>!used.has(p))
note('files with model objects NOT used as record sources',unusedFiles)
const usedPins=new Set(d.pins.map(p=>p.model+'@'+p.revision))
const outside=[...byPin].filter(([k,v])=>v.some(x=>!used.has(x.path)))
note('pins with occurrences outside used files',outside.map(([k,v])=>({pin:k,inCatalogue:usedPins.has(k),sameContent:new Set(v.map(x=>x.c)).size===1,files:[...new Set(v.filter(x=>!used.has(x.path)).map(x=>x.path))]})))

// --- C. independent count of records / pins / appearances over the used sources
const recs=new Map() // record address -> {pin, canon set, appearances}
const addRec=(scope,m,app)=>{
  const id=scope+'/'+m.id+'@'+m.revision
  if(!recs.has(id))recs.set(id,{pin:m.id+'@'+m.revision,canon:new Set(),apps:[],m})
  const r=recs.get(id); r.canon.add(canon(m)); r.apps.push(app)
}
const scopes=new Map()
for(const n of Object.values(d.nodes).filter(n=>n.model)){
  if(n.project!=='history')scopes.set(n.project,n.source)
}
for(const [scope,path] of scopes)for(const m of read(path))addRec(scope,m,{file:path})
const bundle=read('examples/self-evolution/challenge-project.json')
for(const m of bundle.models)addRec('history',m,{top:true})
for(const a of bundle.applications)for(const r of a.reviews)for(const m of r.models)addRec('history',m,{review:r.id,project:r.project.id,name:r.project.name,proposalRevision:r.brief.revision})
const pinGroups=new Map()
for(const [id,r] of recs){if(!pinGroups.has(r.pin))pinGroups.set(r.pin,[]);pinGroups.get(r.pin).push(id)}
const apps=[...recs.values()].reduce((s,r)=>s+r.apps.length,0)
note('independent counts',{records:recs.size,pins:pinGroups.size,shared:[...pinGroups.values()].filter(v=>v.length>1).length,
  sharedRecords:[...pinGroups.values()].filter(v=>v.length>1).reduce((s,v)=>s+v.length,0),appearances:apps})
check(recs.size===76&&pinGroups.size===61&&apps===151,'76 records / 61 pins / 151 appearances reproduced from raw sources')
check([...pinGroups.values()].filter(v=>v.length>1).length===14,'14 shared pins reproduced')
// content agrees inside each pin by my canonical form
const drift=[...pinGroups].filter(([,ids])=>new Set(ids.flatMap(i=>[...recs.get(i).canon])).size!==1)
check(drift.length===0,'own canonical content agrees within every pin '+JSON.stringify(drift.map(x=>x[0])))
// dataset records equal mine
const dsRecords=new Set(d.pins.flatMap(p=>p.records))
check(dsRecords.size===recs.size&&[...recs.keys()].every(k=>dsRecords.has(k)),'dataset record addresses equal independent set')
for(const p of d.pins){
  const mine=pinGroups.get(p.model+'@'+p.revision)??[]
  if(JSON.stringify([...mine].sort())!==JSON.stringify([...p.records].sort()))fail.push('FAIL pin group '+p.model+'@'+p.revision)
}
// --- D. namesakes / near-identical content across DIFFERENT pins: must not be linked
const stripped=m=>{const {id,revision,...rest}=JSON.parse(JSON.stringify(m));return canon({...rest,id:'',revision:''})}
const sameBody=new Map()
for(const [id,r] of recs){const k=stripped(r.m);if(!sameBody.has(k))sameBody.set(k,new Set());sameBody.get(k).add(r.pin)}
note('groups of different pins with identical body (other than id/revision)',[...sameBody.values()].filter(s=>s.size>1).map(s=>[...s]))
const titles=new Map()
for(const [id,r] of recs){if(!titles.has(r.m.title))titles.set(r.m.title,new Set());titles.get(r.m.title).add(r.pin)}
note('same-title different-pin groups',[...titles].filter(([,s])=>s.size>1).map(([t,s])=>[t,[...s]]))
const ids=new Map()
for(const [id,r] of recs){if(!ids.has(r.m.id))ids.set(r.m.id,new Set());ids.get(r.m.id).add(r.m.revision)}
const multi=[...ids].filter(([,s])=>s.size>1).map(([i,s])=>[i,[...s]])
note('model ids with more than one revision (revision drift population)',multi)

// --- E. every identity link: same pin + same item, different record, target preserves its own scope facts
let links=0,bad=[]
for(const n of Object.values(d.nodes))for(const l of n.links.filter(l=>l.kind==='identity')){
  links++
  const t=d.nodes[l.to]
  const a=d.nodes[n.record],b=d.nodes[t.record]
  if(!a||!b||a.id===b.id||a.model!==b.model||a.revision!==b.revision)bad.push(['pin',l.id])
  if((n.original?.item??null)!==(t.original?.item??null))bad.push(['item',l.id])
  if(n.title!==t.title&&!n.review&&!t.review)bad.push(['title',l.id,n.title,t.title])
  if(JSON.stringify(n.evidence)!==JSON.stringify(t.evidence))bad.push(['evidence differs',l.id])
}
check(links===180,'180 identity links ('+links+')')
note('identity link anomalies',bad.slice(0,10))
// no non-identity link kind hides a cross-revision identity; no identity link crosses revisions
// each record node keeps facts of its own scope source
let scopeBad=[]
for(const [id,r] of recs){
  const n=d.nodes[id]
  if(!n){scopeBad.push(['absent',id]);continue}
  const scope=id.slice(0,id.length-r.pin.length-1)
  if(n.project!==scope)scopeBad.push(['project',id,n.project])
  if(scope!=='history'&&n.source!==scopes.get(scope))scopeBad.push(['source',id])
  if(n.owner!==r.m.owner)scopeBad.push(['owner',id])
  if(n.appearances.length!==r.apps.length)scopeBad.push(['appearances',id,n.appearances.length,r.apps.length])
  for(const item of r.m.items){
    const x=d.nodes[id+'/'+item.id]
    if(!x||x.record!==id||JSON.stringify(x.evidence)!==JSON.stringify(item.evidence)||x.basis!==item.basis||x.title!==item.title)scopeBad.push(['item',id+'/'+item.id])
  }
}
check(scopeBad.length===0,'each record and item keeps its own scope, source, owner, evidence, basis '+JSON.stringify(scopeBad.slice(0,5)))
// history appearances carry review + project identity as in the raw bundle
let appBad=0
for(const [id,r] of recs)if(id.startsWith('history/')){
  const n=d.nodes[id]
  const want=r.apps.map(a=>a.top?'top':a.review+'|'+a.project+'|'+a.proposalRevision).sort()
  const got=n.appearances.map(a=>a.review?a.review+'|'+a.project+'|'+a.proposalRevision:'top').sort()
  if(JSON.stringify(want)!==JSON.stringify(got))appBad++
}
check(appBad===0,'history appearances match raw reviews (review id, project id, proposal revision)')

// --- F. exact return through a route the Writer test does not use: arrive by relation, alter camera/overlay/case-free state, follow identity, deeper, back, reopen
const act=(s,type,props)=>transition(d,s,{type,...props})
let walked=0,retBad=[]
let seed=20261228
const rnd=n=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed%n}
const itemNodes=Object.values(d.nodes).filter(n=>n.links.some(l=>l.kind==='identity'))
for(let i=0;i<400;i++){
  const n=itemNodes[rnd(itemNodes.length)]
  // arrive at n via a non-identity relation when one exists
  const incoming=Object.values(d.nodes).flatMap(x=>x.links.filter(l=>l.kind!=='identity'&&l.to===n.id).map(l=>[x,l]))
  let s=initial(d)
  if(incoming.length){const [x,l]=incoming[rnd(incoming.length)];s=act(act(s,'find',{id:x.id}),'follow',{id:l.id})}
  else s=act(s,'find',{id:n.id})
  if(subject(d,s.visit).id!==n.id){retBad.push(['arrive',n.id]);continue}
  s=act(s,'pan',{x:rnd(900)-450,y:rnd(600)-300})
  s=act(s,'zoom',{z:[.5,.8,1.3,2.1][rnd(4)]})
  s=act(s,'overlay',{value:['Structure','Evidence','Cost','Risk','Owner'][rnd(5)]})
  if(rnd(2))s=act(s,'pivot',{view:'list'})
  s={...s,visit:{...s.visit,scroll:rnd(300),focus:'link:'+n.links[0].id}}
  const origin=s
  const peers=n.links.filter(l=>l.kind==='identity')
  const l=peers[rnd(peers.length)]
  let t=act(s,'follow',{id:l.id})
  const tn=subject(d,t.visit)
  if(tn.id!==l.to)retBad.push(['dest',l.id])
  // destination path lies wholly inside the peer record's own placement (scope preserved)
  const destRecord=d.nodes[tn.record]
  const chain=[...t.visit.path.map(p=>d.nodes[p.surface].children.find(c=>c.id===p.pick).ref),tn.id]
  if(!chain.includes(destRecord.id))retBad.push(['placement',l.id,chain])
  if(t.visit.via?.edge!==l.id||t.visit.via.origin.surface!==origin.visit.surface||t.visit.via.origin.pick!==origin.visit.pick)retBad.push(['via',l.id])
  // wander at destination: another hop back across identity where possible, then persist
  const again=tn.links.filter(x=>x.kind==='identity')
  let hops=1
  if(again.length&&rnd(2)){t=act(t,'follow',{id:again[rnd(again.length)].id});hops++}
  t=restore(d,save(d,t))
  for(let h=0;h<hops;h++)t=act(t,'back')
  if(JSON.stringify(t)!==JSON.stringify(origin))retBad.push(['return',n.id,l.id])
  walked++
}
check(retBad.length===0,'400 seeded identity walks: exact destination, peer placement, incoming edge, persisted exact return '+JSON.stringify(retBad.slice(0,3)))
note('walks',walked)

// --- G. registry refusals the Writer test does not cover
const base=read('examples/build-chain/models.json').find(m=>m.id==='calculus')
const proj=m=>({id:'p',name:'P',members:[{model:m.id,revision:m.revision}]})
const tryAdd=(label,mut,expect)=>{
  const reg=registry(); reg.add('a',[base],proj(base),'a.json')
  const c=structuredClone(base); mut(c)
  let res='accepted'
  try{reg.add('b',[c],proj(c),'b.json')}catch(e){res='refused: '+e.message.slice(0,60)}
  check(res.startsWith(expect),label+' -> '+res)
}
tryAdd('title change same pin',m=>{m.title+=' '},'refused')
tryAdd('summary trailing whitespace',m=>{m.summary+=' '},'refused')
tryAdd('item removed',m=>{const id=m.items.at(-1).id;m.links=m.links.filter(l=>l.from!==id);m.items.pop()},'refused')
tryAdd('item added',m=>{m.items.push({id:'zz-new',title:'N',kind:'K',summary:'S',basis:'unknown',evidence:[]})},'refused')
tryAdd('link target revision changed',m=>{if(m.links[0])m.links[0].to.revision+='x';else m.owner+='x'},'refused')
tryAdd('link kind changed',m=>{const l=m.links.find(l=>l.input===undefined&&l.kind!=='evidence');if(l)l.kind='evidence';else m.owner+='x'},'refused')
tryAdd('unicode look-alike id (different pin, no merge)',m=>{m.id=m.id+'\u200b'},'accepted')
tryAdd('revision "2" vs " 2" (different pin, no merge)',m=>{m.revision=' '+m.revision},'accepted')
tryAdd('same title+content, different id (no join by name)',m=>{m.id='calculus-copy'},'accepted')
{ // look-alike must not be grouped with base
  const reg=registry(); reg.add('a',[base],proj(base),'a.json')
  const c=structuredClone(base); c.id='calculus-copy'; reg.add('b',[c],proj(c),'b.json')
  const nodes={}
  for(const r of reg.records.values()){nodes[r.id]={id:r.id,model:r.model.id,revision:r.model.revision,links:[]}
    for(const it of r.model.items)nodes[r.id+'/'+it.id]={id:r.id+'/'+it.id,original:{model:r.model.id,revision:r.model.revision,item:it.id},links:[]}}
  let n=0; const pins=reg.connect(nodes,()=>{n++})
  check(n===0&&pins.length===2,'identical content under a different id produces no identity link')
}
{ // order of arrival must not change which content wins: conflict is symmetric
  const c=structuredClone(base); c.owner+='!'
  for(const [x,y] of [[base,c],[c,base]]){
    const reg=registry(); reg.add('a',[x],proj(x),'a.json')
    let r='accepted'; try{reg.add('b',[y],proj(y),'b.json')}catch(e){r='refused'}
    check(r==='refused','conflict refused regardless of arrival order')
  }
}
{ // stamp present on one member only, stale
  const reg=registry()
  let r='accepted'
  try{reg.add('a',[base],{id:'p',name:'P',members:[{model:base.id,revision:base.revision,stamp:'0000000000000000'}]},'a.json')}catch(e){r='refused: '+e.message}
  check(r.startsWith('refused'),'stale member stamp -> '+r)
}
console.log(out.join('\n'))
console.log('\nFAILURES '+fail.length)
console.log(fail.join('\n'))
console.log('sha256 dataset.json '+createHash('sha256').update(readFileSync(new URL('build_tenants/main/dist/multiverse-lab/navigation-calculus-2/dataset.json',root))).digest('hex'))
