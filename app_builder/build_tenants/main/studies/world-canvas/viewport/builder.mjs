// The only adapter that loads Builder. Never dispatch or walk the work graph.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'

const root=fileURLToPath(new URL('../../../../../',import.meta.url))
const sha=b=>createHash('sha256').update(b).digest('hex')
const checked=(command,args)=>JSON.parse(execFileSync(command,args,{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024}))
const route=m=>JSON.stringify([m.file,m.section])
const freeze=value=>{
  if(value && typeof value==='object' && !Object.isFrozen(value)){
    for(const child of Object.values(value))freeze(child)
    Object.freeze(value)
  }
  return value
}

export async function prepare(){
  // Reuse the individual provenance checks for just the inputs of this trial.
  // The older project() checks a different, wider snapshot of UI sources.
  const pins=checked('python3.13',['-IB','-c',`
import json,runpy
s=runpy.run_path('scripts/check_build_chain.py')
for name in ['definition','settings','method','builder']:
    s[name]()
file='.stdo-builder/graph.json'
s['exact'](s['ROOT'],file,s['LOCAL'][file])
print(json.dumps(dict(graph=s['LOCAL'][file],uri=s['METHOD'],method=s['METHOD_SHA'],builder=s['BUILDER_SHA'],version=s['BUILDER'])))
`])
  const definition=join(root,'stdo_app_builder.json')
  const graphBytes=readFileSync(join(root,'.stdo-builder/graph.json'))
  assert.equal(sha(graphBytes),pins.graph)
  const vectors=JSON.parse(graphBytes).vectors
  const frames=vectors.flatMap(v=>Object.entries(v.frames).map(([role,frame])=>({title:v.name,role,frame})))
  const {STDO_PREFIX,STDO_STORE,STDO_BUILDER_PREFIX}=process.env
  // The store also contains older examples. Use only the verified construction basis.
  const match=/^stdo:\/\/releases\/(v\d+\.\d+\.\d+(?:-beta\.\d+)?)\/$/.exec(pins.uri)
  assert.ok(match,'Expected an exact installed Method release')
  const path=join(STDO_STORE,'releases',match[1])
  assert.equal(sha(readFileSync(join(path,'manifest.json'))),pins.method)
  const release={path,manager:join(STDO_PREFIX,'bin/stdo'),store:STDO_STORE,reader:join(path,'plugins/spec/scripts/read_basis.py')}
  const basis={places:{definition},release}
  const code=join(STDO_BUILDER_PREFIX,'lib/stdo-builder','stdo-builder-'+pins.version,'src/algorithms/brief.js')
  const {methodOf}=await import(pathToFileURL(code).href)
  const args=['-B',release.reader,'read','--stdo',release.manager,'--store',release.store,'--definition',definition]
  const files=new Map()
  for(const {frame} of frames) for(const m of frame.method){
    if(!files.has(m.file))files.set(m.file,new Set())
    files.get(m.file).add(m.section)
  }
  const sections=[]
  for(const [file,names] of files){
    const receipt=checked('python3',[...args,'--member',file,...Array.from(names,h=>['--heading',h]).flat()])
    assert.equal(receipt.status,'checked')
    assert.equal(receipt.valid,true)
    assert.equal(receipt.definition_sha256,sha(readFileSync(definition)))
    assert.equal(receipt.manifest_sha256,pins.method)
    assert.equal(receipt.member_uri,pins.uri+file)
    assert.equal(receipt.member_sha256,sha(readFileSync(join(path,file))))
    assert.deepEqual(receipt.sections.map(s=>s.heading),[...names])
    for(const s of receipt.sections){
      assert.equal(sha(s.text),s.sha256)
      sections.push({id:'s'+sections.length,title:s.heading,file,line:s.first_line,end:s.last_line,sha:s.sha256})
    }
  }
  let calls=0
  return {pins:freeze(pins),frames:freeze(frames),sections:freeze(sections),
    project(frame){
      const reply=methodOf({frame,basis})
      calls++
      assert.deepEqual(reply.call,['python3',...args])
      checkProjection(frame.method,reply.sections)
      return reply.sections
    },get calls(){return calls}}
}

export function checkProjection(expected,observed){
  assert.deepEqual(observed,expected,'Projected reading differs from the verified frame')
}

export function execute(source,run){
  assert.ok(['original','omission'].includes(run))
  const keys=new Map(source.sections.map(s=>[route({file:s.file,section:s.title}),s.id]))
  let removed=0
  const frames=source.frames.map(({title,role,frame},i)=>{
    let input=frame
    if(run==='omission' && title==='write-code' && role==='work'){
      const method=frame.method.filter(m=>m.file!=='standards/UX.md'||m.section!=='Effect membrane')
      removed+=frame.method.length-method.length
      input=freeze({...frame,method})
    }
    const inputs=source.project(input).map(m=>{
      const ref=keys.get(route(m))
      assert.ok(ref,'Unknown projected heading')
      return {...m,ref}
    })
    return {id:'f'+i,title,role,inputs}
  })
  assert.equal(removed,run==='original'?0:1)
  const result={run,pins:source.pins,frames,sections:source.sections}
  return freeze({...result,digest:sha(JSON.stringify(result))})
}
