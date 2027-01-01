// Compile the downstream definitions in isolation. Only the generated finite
// decisions enter the offline page. The host can check freshness without Lean.
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const here=name=>new URL(name,import.meta.url)
const sha=data=>createHash('sha256').update(data).digest('hex')
const kitPin='c2bce2ce9ef12b40206dbbdd4c816c52776a4426082060a6b71125cedf1d9c45'
const definitions=['Selection','Window','Controls']
function projection(rules){
  const inputs=Object.fromEntries(definitions.map(n=>[n,sha(readFileSync(here(n+'.lean')))]))
  const adapters=Object.fromEntries(['input','geometry'].map(n=>
    [n,sha(readFileSync(here('../../studies/navigation-calculus-5/'+n+'.mjs')))]))
  adapters.mapInput=sha(readFileSync(here('../../code/map-input.mjs')))
  const body={kit:kitPin,inputs,adapters,rules}
  return {...body,sha256:sha(JSON.stringify(body))}
}
export function checkControls(){
  const current=JSON.parse(readFileSync(here('controls.json')))
  assert.deepEqual(current,projection(current.rules),'Canvas controls have changed. Check the Lean model before rebuilding.')
}

function verify(dir){
  const kit=join(process.env.STDO_PREFIX,'kit')
  const manifest=readFileSync(join(kit,'SHA256SUMS'),'utf8')
  assert.equal(sha(manifest),kitPin)
  const lean=(...args)=>execFileSync('lean',args,{cwd:dir,encoding:'utf8',
    env:{...process.env,LEAN_PATH:dir}})
  assert.match(lean('--version'),/version 4\.35\.0,/)
  mkdirSync(join(dir,'STDO'))
  for(const name of ['Primitives','Foundations']){
    const file='STDO/'+name+'.lean'
    const body=readFileSync(join(kit,'stdo/lean',file))
    assert.ok(manifest.split('\n').includes(sha(body)+'  stdo/lean/'+file))
    writeFileSync(join(dir,file),body)
    lean('-DwarningAsError=true','-o','STDO/'+name+'.olean',file)
  }
  for(const name of definitions){
    const text=readFileSync(here(name+'.lean'),'utf8')
    assert.doesNotMatch(text,/\b(?:sorry|admit|axiom|native_decide)\b/)
    const laws=[]
    const ns=[]
    for(const line of text.split('\n')){
      const [word,id]=line.split(' ')
      if(word==='namespace')ns.push(id)
      if(word==='end')ns.pop()
      if(word==='theorem')laws.push([...ns,id].join('.'))
    }
    assert.ok(laws.length)
    const audit=text+'\n'+laws.map(id=>'#print axioms '+id).join('\n')+'\n'
    writeFileSync(join(dir,name+'.lean'),audit)
    const log=lean('-DwarningAsError=true','-o',name+'.olean',name+'.lean')
    for(const law of laws){
      const line=log.split("'"+law+"' ")[1]
      assert.ok(line,law)
      const match=line.match(/^depends on axioms: \[([^\]]*)\]/)
      if(!match)assert.ok(line.startsWith('does not depend on any axioms'),law)
      else assert.ok(match[1].split(', ').every(a=>['Classical.choice','propext','Quot.sound'].includes(a)),line)
    }
    console.log(name,laws.length,'theorems checked')
  }
  writeFileSync(join(dir,'Controls.lean'),readFileSync(here('Controls.lean')))
  const rules=JSON.parse(lean('-DwarningAsError=true','--run','Controls.lean'))
  const file=here('controls.json')
  if(process.argv.includes('--emit'))writeFileSync(file,JSON.stringify(projection(rules),null,2)+'\n')
  checkControls()
  assert.deepEqual(JSON.parse(readFileSync(file)).rules,rules)
  console.log(rules.revision,'matches the executable projection')
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const dir=mkdtempSync(join(tmpdir(),'mv-lean-'))
  try{verify(dir)}finally{rmSync(dir,{recursive:true,force:true})}
}
