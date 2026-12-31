// Reviewer probe 1 (Node). Independent derivations compared with the candidate's pure modules.
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const base=new URL('../',import.meta.url)
const html=await readFile(new URL('dist/multiverse-lab/navigation-calculus-4/index.html',base))
const raw=await readFile(new URL('dist/multiverse-lab/navigation-calculus-4/dataset.json',base))
console.log('html sha256',createHash('sha256').update(html).digest('hex'))
console.log('dataset sha256',createHash('sha256').update(raw).digest('hex'))
const d=JSON.parse(raw)
const out=(name,ok,extra='')=>console.log((ok?'PASS ':'FAIL ')+name+(extra?' · '+extra:''))

// A. Independent traversal: occurrences, regions, links
const occ=[],regions=[]
function walk(id,route){
  regions.push({id,route})
  const mine=[]
  for(const p of d.nodes[id].children){
    const o={p,ref:p.ref,region:route.join('/'),n:d.nodes[p.ref]}
    occ.push(o);mine.push(o)
    if(d.nodes[p.ref].children.length)walk(p.ref,[...route,p.id])
  }
}
walk(d.root,[])
const byRef=new Map()
for(const o of occ)byRef.set(o.ref,[...(byRef.get(o.ref)||[]),o])
let total=0,local=0,cross=0,ambiguous=0,none=0,self=0
for(const o of occ)for(const l of o.n.links){
  total++
  const here=occ.filter(q=>q.region===o.region&&q.ref===l.to)
  const all=byRef.get(l.to)||[]
  if(here.length===1){if(here[0]===o)self++;else local++}
  else if(all.length===1){if(all[0]===o)self++;else if(all[0].region===o.region)local++;else cross++}
  else if(all.length===0)none++
  else ambiguous++
}
const subjects=Object.keys(d.nodes).length
const srcLinks=Object.values(d.nodes).reduce((a,n)=>a+n.links.length,0)
console.log({subjects,srcLinks,placements:occ.length,regions:regions.length,total,local,cross,ambiguous,none,self})
out('claimed counts 748/1132/761/151/1144/482/657/5',
  subjects===748&&srcLinks===1132&&occ.length===761&&regions.length===151&&total===1144&&local===482&&cross===657&&ambiguous+none+self===5,
  'omitted: ambiguous '+ambiguous+', no placement '+none+', self '+self)

// B. Candidate modules against an independent reference for expansion
const G=await import(new URL('studies/navigation-calculus-4/geometry.mjs',base))
const D=await import(new URL('studies/navigation-calculus-4/detail.mjs',base))
const N=await import(new URL('studies/navigation-calculus-4/navigation.mjs',base))
const world=G.atlas(d,{})
const frames=[...world.frames.values()]
const links=D.connections(world)
out('connections() equals independent local+cross',links.length===local+cross,links.length+' vs '+(local+cross))
function reference(current,z,prefs){
  const open=new Set([world.root.key])
  const up=f=>{for(;f;f=f.parent)open.add(f.key)}
  if(prefs.mode==='Hold')return new Set(prefs.held)
  if(prefs.mode==='Minimal'){up(current);return open}
  for(const f of frames){
    let m=prefs.mode
    if(m==='Custom'){m='Minimal';for(let g=f;g;g=g.parent)if(prefs.rules[g.key]){m=prefs.rules[g.key];break}}
    if(m==='Maximum'||(m==='Automatic'&&z*f.span/current.span>=.525))up(f)
  }
  return open
}
let seed=7
const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648
const pick=a=>a[Math.floor(rnd()*a.length)]
let bad=0
for(let i=0;i<4000;i++){
  const rules={}
  for(let j=0,n=Math.floor(rnd()*7);j<n;j++)rules[pick(frames).key]=pick(['Minimal','Automatic','Maximum'])
  const mode=pick(['Custom','Custom','Minimal','Maximum','Automatic'])
  const current=pick(frames),z=.3+rnd()*4
  const a=D.expansion(world,current,z,{mode,rules,held:[]}),b=reference(current,z,{mode,rules})
  if(a.size!==b.size||[...a].some(k=>!b.has(k)))bad++
  for(const k of a){const f=world.frames.get(k);if(f.parent&&!a.has(f.parent.key))bad++}
}
out('expansion matches nearest-ancestor reference over 4000 random rule sets; open sets ancestor-closed',bad===0,'mismatches '+bad)

// C. Alias independence: one subject placed on several routes
const bySurface=new Map()
for(const f of frames)bySurface.set(f.id,[...(bySurface.get(f.id)||[]),f])
const aliases=[...bySurface.values()].filter(a=>a.length>1)
let leak=0,checked=0
for(const group of aliases)for(const f of group){
  const open=D.expansion(world,world.root,1,{mode:'Custom',rules:{[f.key]:'Maximum'},held:[]})
  for(const g of group)if(g!==f){
    checked++
    let under=false
    for(let h=f;h;h=h.parent)if(h===g)under=true
    if(open.has(g.key)&&!under)leak++
  }
}
out('Custom Maximum on one route never opens an alias route',leak===0,aliases.length+' aliased surfaces, '+checked+' pairs, leaks '+leak)

// D. Reachable cameras always store and reload as views (one invalid item would void the whole list)
const store=new Map(),host={localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,v)}}
let rejected=0,walks=0,minPct=Infinity
for(const size of [{w:1440,h:800},{w:390,h:600},{w:3000,h:420},{w:320,h:1400},{w:900,h:550}]){
  for(let run=0;run<60;run++){
    let f=pick(frames),c=G.fit(f,size)
    for(let step=0;step<40;step++){
      const a={x:(rnd()-.5)*size.w,y:(rnd()-.5)*size.h}
      const zooming=rnd()<.5
      const b=zooming?a:{x:a.x+(rnd()-.5)*4000,y:a.y+(rnd()-.5)*4000}
      c=G.moveCamera(world,size,c,a,b,zooming?pick([.2,.5,1/1.24,1.24,3]):1)
      f=rnd()<.15?f:G.focusFrame(world,size,c,f,zooming?b:{x:0,y:0}) // 15%: frame retained as in Arrange
    }
    const v={...N.home(d),...G.local(f,c,size),surface:f.id,pick:null}
    minPct=Math.min(minPct,c.k*world.root.span/G.lens(size))
    const prefs=D.changeMode(world,v,D.defaults,pick(D.modes))
    const item=D.snapshot('w'+walks++,v,prefs)
    store.clear()
    D.storeViews(d,[item],host)
    const back=D.loadViews(d,world,host)
    if(back.items.length!==1||back.notice)rejected++
  }
}
out('random reachable cameras survive store and reload',rejected===0,walks+' walks, rejected '+rejected+', lowest magnification '+minPct.toFixed(4))

// E. Tampered stored view cannot carry trial or history fields
const state={visit:{...N.home(d),cases:{}},kept:[],positions:{},back:[]}
const f0=frames.find(f=>f.path.length===2)
const dirty={name:'x',frame:f0.key,pick:null,x:0,y:0,z:1,overlay:'Risk',cases:{bogus:1},via:{from:'zz'},mirror:{},back:[1],
  prefs:{...D.defaults,extra:'y'}}
store.set('multiverse.navigation.study4.views',JSON.stringify({revision:d.revision,items:[dirty]}))
const got=D.loadViews(d,world,host)
const item=got.items[0]
const opened=item&&D.recall(d,world,state,item)
out('whitelist drops injected cases, via, mirror, back and unknown prefs',
  !!item&&Object.keys(item).sort().join()==='frame,name,overlay,pick,prefs,x,y,z'&&!('extra' in item.prefs)&&
  opened.next.visit.cases===state.visit.cases&&opened.next.visit.via===null&&opened.next.visit.mirror===null,
  item?Object.keys(item).join():'rejected: '+got.notice)
