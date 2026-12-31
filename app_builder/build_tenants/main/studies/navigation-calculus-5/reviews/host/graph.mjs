import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {atlas,fit,lens} from './studies/navigation-calculus-5/geometry.mjs'
import {connections,network,expansion,override,defaults,changeMode} from './studies/navigation-calculus-5/detail.mjs'
const d=JSON.parse(readFileSync('dist/multiverse-lab/navigation-calculus-5/dataset.json')), world=atlas(d)
const size={w:1058,h:622}
const C={x:0,y:0,k:lens(size)/world.root.span*.45}
const groups=Object.groupBy(world.sites,p=>p.ref), drawn=connections(world)
const paths=new Map(), ambiguous=[],omitted=[]
for(const subj of Object.values(d.nodes))for(const e of subj.links){
  const sources=groups[subj.id]??[],targets=groups[e.to]??[]
  const links=drawn.filter(l=>l.edge.id===e.id)
  if(!links.length)omitted.push(e.id)
  if(targets.length>1)ambiguous.push(e.id)
  for(const l of links){
    assert.equal(l.a.ref,subj.id)
    assert.equal(l.b.ref,e.to)
    if(targets.length>1)assert.equal(l.a.frame.key,l.b.frame.key)
    const key=JSON.stringify([l.a.frame.key,l.a.id,l.b.frame.key,l.b.id])
    paths.set(key,1+(paths.get(key)||0))
  }
  if(sources.length===1&&targets.length===1&&sources[0]!==targets[0])assert.equal(links.length,1)
}
const max=expansion(world,world.root,.45,{...defaults,mode:'Maximum'})
assert.equal(max.size,world.frames.size)
let {counts}=network(drawn,max,C,size)
assert.equal(counts[0]+counts[1],drawn.length)
console.log(JSON.stringify({revision:d.revision,regions:max.size,placements:world.sites.length,sourceCount:Object.values(d.nodes).flatMap(n=>n.links).length,ambiguous,omitted,drawn:drawn.length,distinctSourceRelationships:new Set(drawn.map(l=>l.edge.id)).size,distinctPaths:paths.size,counts}))
const prefs={...defaults,mode:'Custom',rules:{'["harbour","terminal","gate"]':'Maximum','["trade"]':'Maximum','["trade","g7"]':'Minimal'}}
const hold=changeMode(world,{path:[],z:.45},prefs,'Hold')
let open=expansion(world,world.root,.45,prefs)
for (const k of ['["harbour"]','["harbour","terminal"]','["harbour","terminal","gate"]','["trade"]'])assert.ok(open.has(k))
for (const k of ['["harbour","audit"]','["harbour","audit","gate"]','["trade","g7"]'])assert.ok(!open.has(k))
for(const f of world.frames.values())assert.deepEqual(expansion(world,f,1,hold),open)
console.log('independent interests',open.size,'hold identical in',world.frames.size,'frames')

