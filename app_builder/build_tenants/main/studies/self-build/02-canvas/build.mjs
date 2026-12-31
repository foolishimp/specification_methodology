import assert from 'node:assert/strict'
import {cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync, renameSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {Model, stamp, key, pin} from '../../../code/projects/model.ts'
import {Project, recovery} from '../../../code/projects/state.ts'
import {catalogue, itemKey, modelKey, sha} from '../../navigation-calculus-5/catalogue.mjs'
import {registry} from '../../navigation-calculus-5/identity.mjs'
import {probe} from './probe.mjs'

const root=fileURLToPath(new URL('../../../../../',import.meta.url))
const main='build_tenants/main/', nav=main+'studies/navigation-calculus-5/'
const flags=process.argv.slice(2)
assert(flags.every(f=>['--fixture','--static'].includes(f)))
const fixture=flags.includes('--fixture')
const source=fixture?'examples/project-recovery/':main+'studies/self-build/02-model/'
const scope='self-build', projectId='project/'+scope
const read=file=>readFileSync(file,'utf8')
const json=file=>JSON.parse(read(file))
const inputs={'models.json':read(root+source+'models.json'),'project.json':read(root+source+'project.json')}
const models=JSON.parse(inputs['models.json']).map(m=>Model.parse(m))
const project=Project.parse(JSON.parse(inputs['project.json']))

function validate(list,p){
  const index=registry()
  index.add(scope,list,p,source)
  assert.equal(list.length,p.members.length,'Unpinned record')
  for(const ref of [...p.kept,...[p.view,...p.trail].map(v=>v.selection).filter(Boolean),
    ...list.flatMap(m=>m.links.map(l=>l.to))])
    assert.equal(recovery(p,list,ref),null,'Unresolved '+key(ref))
  return index
}
const index=validate(models,project)
const changed={...models[0],title:models[0].title+'!'}
assert.throws(()=>validate([changed,...models.slice(1)],project),/stamp drift/)
assert.throws(()=>index.add('other',[changed],{members:[]},source),/Conflicting content/)
assert.throws(()=>validate(models.slice(1),project),/Missing member/)
const broken=structuredClone(models)
const origin=broken.find(m=>m.links.length)
origin.links[0].to.item+='-absent'
const invalid=structuredClone(project)
invalid.members.find(p=>key(p)===key(pin(origin))).stamp=stamp(origin)
assert.throws(()=>validate(broken,invalid),/Unresolved/)
const roots=models.filter(m=>m.id===(fixture?'recovery':'multiverse'))
assert.equal(roots.length,1,'Missing or ambiguous landing model')
assert.deepEqual(project.view.selection,{...pin(roots[0]),item:fixture?'gap':'back'})
const landing=itemKey(scope,project.view.selection)
const baseline=catalogue()
const temp=mkdtempSync(join(tmpdir(),'multiverse-'))
const stage=rel=>join(temp,rel)
const output=stage('output')
const prefix='multiverse.self-build.'+sha(JSON.stringify(project.members))+'.'
function amend(rel,from,to){
  const file=stage(nav+rel), body=read(file)
  assert.equal(body.split(from).length,2,'Unexpected study source '+rel+' '+from)
  writeFileSync(file,body.replace(from,()=>to))
}
try{
  for(const path of new Set([...Object.keys(baseline.sources),main+'tsconfig.json',main+'code','examples']))
    cpSync(root+path,stage(path),{recursive:true})
  symlinkSync(root+main+'node_modules',stage(main+'node_modules'),'dir')
  const file=stage('examples/starters.json'), starters=json(file)
  starters.push({folder:scope,key:scope,question:roots[0].summary})
  writeFileSync(file,JSON.stringify(starters))
  for(const name of ['models.json','project.json']){
    mkdirSync(stage(source),{recursive:true})
    writeFileSync(stage(source+name),inputs[name])
    cpSync(stage(source+name),stage('examples/'+scope+'/'+name))
  }
  for(const name of ['app.jsx','detail.mjs','workspace.mjs','presentation.mjs','input.mjs'])
    amend(name,'multiverse.navigation.study5.',prefix)
  amend('catalogue.mjs',"const path = 'examples/'+folder",`const path = folder==='self-build'?'${source}models.json':'examples/'+folder`)
  amend('catalogue.mjs',"source:s.project?",`source:folder==='self-build'?'${source}project.json':s.project?`)
  amend('catalogue.mjs','models(folder, list, path, project)',`models(folder, list, path, project)
    if(folder==='self-build'){
      link(project,itemKey(folder,spec.view.selection),'Saved selection')
      for(const ref of spec.kept)link(project,itemKey(folder,ref),'Kept in project')
      for(const p of spec.members)nodes[modelKey(folder,p.model,p.revision)].stamp=p.stamp
    }`)
  amend('app.jsx','<code>{n.id}</code>\n    <details>',`<code>{n.id}</code>
    {record.stamp&&<code>Member stamp · {record.stamp}</code>}
    <details>`)
  amend('app.jsx','start=()=>initial(d)',`start=()=>transition(d,initial(d),{type:'find',id:${JSON.stringify(landing)}})`)
  amend('app.jsx','<p className="intro">',`{n.project==='self-build'&&<div className="guide">
    <button data-focus="project" onClick={()=>send({type:'find',id:'project/self-build'})}>Project overview</button>
    <button data-focus="worlds" onClick={()=>send({type:'find',id:d.root})}>All worlds</button>
    </div>}<p className="intro">`)
  amend('app.jsx','{n.record&&<RecordContext key={n.id} n={n} send={send}/>}','{n.record&&n.project!=="self-build"&&<RecordContext key={n.id} n={n} send={send}/>}')
  amend('app.jsx','<section className="source">','{n.record&&n.project==="self-build"&&<RecordContext key={n.id} n={n} send={send}/>}<section className="source">')
  writeFileSync(stage(nav+'style.css'),read(stage(nav+'style.css'))+read(new URL('study.css',import.meta.url)))
  amend('build.mjs','Multiverse · Navigation lab','Multiverse · Self-build')
  const {buildPage,bundle}=await import(pathToFileURL(stage(nav+'build.mjs')))
  const page=await buildPage(output)
  const data=json(output+'/dataset.json'), nodes=data.nodes
  for(const field of ['machines','runs','inputs'])assert.deepEqual(data[field],baseline[field])
  assert.deepEqual(nodes.atlas.children,baseline.nodes.atlas.children)
  assert.equal(nodes.atlas.children.length,7)
  assert.deepEqual(nodes[projectId].pins,project.members)
  assert.deepEqual(nodes[projectId].links.map(l=>l.to),[landing,...project.kept.map(r=>itemKey(scope,r))])
  assert(!read(page).includes('multiverse.navigation.study5.'))
  const ids=new Set()
  for(const [id,n] of Object.entries(nodes)){
    assert.equal(id,n.id)
    for(const l of n.links){
      assert(!ids.has(l.id)&&Object.hasOwn(nodes,l.to),l.id)
      ids.add(l.id)
    }
  }
  for(const m of models){
    const id=modelKey(scope,m.id,m.revision)
    assert.equal(nodes[id].stamp,stamp(m))
    for(const i of m.items){
      const n=nodes[id+'/'+i.id]
      for(const field of ['title','summary','basis','kind','evidence'])assert.deepEqual(n[field],i[field])
      assert.deepEqual(n.links.filter(l=>l.pin).map(l=>[l.label,l.kind,l.pin,l.to]),
        m.links.filter(l=>l.from===i.id).map(l=>[l.label,l.kind,l.to,itemKey(scope,l.to)]))
    }
  }
  console.log(Object.keys(nodes).length,'subjects',ids.size,'links',landing)
  cpSync(fileURLToPath(new URL('render.jsx',import.meta.url)),stage(nav+'render.jsx'))
  const result=await bundle(data,'render.jsx','node')
  writeFileSync(stage('render.cjs'),result.outputFiles[0].text)
  const {default:check}=await import(pathToFileURL(stage('render.cjs')))
  check.default(landing)
  if(flags.includes('--static'))console.log('Browser checks pending')
  else await probe(page,nodes,landing,prefix)
  for(const name of ['models.json','project.json'])assert.equal(data.sources[source+name],sha(read(root+source+name)))
  if(!fixture){
    const dest=root+main+'dist/multiverse-lab/self-build/world/'
    mkdirSync(dest,{recursive:true})
    for(const name of ['dataset.json','index.html']){
      cpSync(output+'/'+name,dest+name+'.new',{force:false,errorOnExist:true})
      renameSync(dest+name+'.new',dest+name)
    }
    console.log(dest+'index.html')
  }
}finally{rmSync(temp,{recursive:true,force:true})}
