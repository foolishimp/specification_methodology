import {DatabaseSync} from 'node:sqlite'
import {z} from 'zod'

export const LIMIT=16, MAX_BYTES=12288
export const request=z.strictObject({
  run:z.enum(['original','omission']),mode:z.enum(['world','links','trace','find']),
  id:z.string().regex(/^[fs]\d{1,4}$/).optional(),page:z.union([z.int().min(0).max(1000),z.literal('change')]).default(0),
  x:z.number().finite().min(-1e7).max(1e7).default(0),y:z.number().finite().min(-1e7).max(1e7).default(0),
  w:z.number().min(0).max(32768).default(0),h:z.number().min(0).max(32768).default(0),
  text:z.string().max(80).default('')
})
const zones=[
  ['standards/UX.md','UX'],['builder','STDO Builder'],['standards/DESIGN_MODULE.md','Design'],
  ['standards/TICKETS.md','Tickets'],['standards/SPEC_METHOD.md','Specification'],['standards/WORLD_MODEL.md','World model']
]
const locations=new Map(zones.map(([file,label],i)=>[file,{label,x:(i%3-1)*1250,y:Math.floor(i/3)*1140}]))
const pageSize=5

// Only this adapter assigns display positions to the supplied observations.
function layout(run){
  const frames=run.frames.map(({id,title,role,inputs},i)=>({id,title,role,count:inputs.length,order:i+1,group:'builder'}))
  const counts=new Map()
  for(const f of run.frames) for(const m of f.inputs)counts.set(m.ref,(counts.get(m.ref)??0)+1)
  const sections=run.sections.map(s=>({...s,group:s.file,count:counts.get(s.id)??0}))
  const places=[]
  for(const [group,{x,y,label}] of locations){
    const items=[...frames,...sections].filter(v=>v.group===group)
    const cols=Math.ceil(Math.sqrt(items.length)),rows=Math.ceil(items.length/cols)
    items.forEach((v,i)=>places.push({...v,zone:label,
      x:x+(i%cols-(Math.min(cols,items.length-Math.floor(i/cols)*cols)-1)/2)*268,
      y:y+(Math.floor(i/cols)-(rows-1)/2)*240}))
  }
  if(places.length!==frames.length+sections.length) throw Error('Missing display group')
  return places
}

export function spatial(places){
  const db=new DatabaseSync(':memory:')
  const groups=new Map()
  db.exec('CREATE VIRTUAL TABLE bounds USING rtree_i32(n,x0,x1,y0,y1); BEGIN')
  const add=db.prepare('INSERT INTO bounds VALUES (?,?,?,?,?)')
  for(const [i,p] of places.entries()){
    add.run(i,p.x-120,p.x+120,p.y-110,p.y+110)
    if(!groups.has(p.group))groups.set(p.group,{group:p.group,...locations.get(p.group),count:0,uses:0})
    const g=groups.get(p.group)
    g.count++
    g.uses+=p.count
  }
  db.exec('COMMIT')
  const query=db.prepare('SELECT n FROM bounds WHERE x0<=? AND x1>=? AND y0<=? AND y1>=? LIMIT ?')
  return {
    window({x,y,w,h}){
      if(w&&h){
        const hits=query.all(x+w/2,x-w/2,y+h/2,y-h/2,LIMIT+1)
        if(hits.length<=LIMIT)return {kind:'detail',items:hits.map(r=>places[r.n]).sort((a,b)=>a.y-b.y||a.x-b.x)}
      }
      return {kind:'summary',crowded:!!(w&&h),items:[...groups.values()]}
    },
    close(){db.close()}
  }
}

function index(run,comparison){
  const places=layout(run), map=spatial(places)
  const nodes=new Map(places.map(p=>[p.id,p]))
  const db=new DatabaseSync(':memory:')
  db.exec(`CREATE TABLE edges(node TEXT, seq INTEGER, peer TEXT, term TEXT, PRIMARY KEY(node,seq));
    CREATE TABLE subject(id TEXT PRIMARY KEY, label TEXT, step INTEGER UNIQUE)`)
  const add=db.prepare('INSERT INTO edges VALUES (?,?,?,?)')
  const subject=db.prepare('INSERT INTO subject VALUES (?,?,?)')
  for(const p of places)subject.run(p.id,[p.title,p.role,p.zone].join(' ').replaceAll('-',' '),p.order??null)
  let uses=0
  for(const f of run.frames)for(const [i,m] of f.inputs.entries()){
    add.run(f.id,i,m.ref,m.term)
    add.run(m.ref,uses++,f.id,m.term)
  }
  const links=db.prepare('SELECT peer AS id,term FROM edges WHERE node=? ORDER BY seq LIMIT ? OFFSET ?')
  const trace=db.prepare('SELECT id FROM subject WHERE step IS NOT NULL ORDER BY step LIMIT ? OFFSET ?')
  const find=db.prepare('SELECT id FROM subject WHERE instr(lower(label),lower(?))>0 ORDER BY id LIMIT ? OFFSET ?')
  const totals={frames:run.frames.length,sections:run.sections.length,uses}
  const start=comparison?.id??run.frames[0].id
  return {
    places,close(){map.close();db.close()},
    read(q){
      const focus=nodes.get(q.id??start)
      if(!focus)throw Error('Unknown focus')
      const common={run:run.run,stamp:run.digest,totals,focus,mode:q.mode}
      if(comparison?.id===focus.id)common.comparison=comparison
      if(q.mode==='world')return {...common,...map.window(q)}
      if(q.page==='change'&&(!common.comparison||q.mode!=='links'))throw Error('No comparison page')
      const number=q.page==='change'?comparison.page:q.page
      const page=[pageSize+1,number*pageSize]
      const data=q.mode==='links'?links.all(focus.id,...page):q.mode==='trace'?trace.all(...page):
        find.all(q.text.trim().replaceAll('-',' '),...page)
      return {...common,more:data.length>pageSize,page:number,
        rows:data.slice(0,pageSize).map(({id,term})=>({...nodes.get(id),...(term?{term}:{})}))}
    }
  }
}

// Compute the observed delta once. A view never infers an omission from a missing page.
function difference(runs){
  const base=runs.find(r=>r.run==='original'),copy=runs.find(r=>r.run==='omission')
  if(!base||!copy)return
  const changes=[]
  for(const f of base.frames){
    const next=copy.frames.find(other=>other.id===f.id)
    if(!next)throw Error('Lost frame')
    const keys=new Set(next.inputs.map(m=>JSON.stringify([m.ref,m.term])))
    f.inputs.forEach((m,i)=>{
      if(!keys.has(JSON.stringify([m.ref,m.term])))changes.push({id:f.id,section:m.section,ref:m.ref,page:Math.floor(i/pageSize)})
    })
  }
  if(changes.length!==1)throw Error('Expected one missing reference')
  return changes[0]
}

export function reader(runs){
  const comparison=difference(runs)
  const indexes=new Map(runs.map(r=>[r.run,index(r,comparison)]))
  if(indexes.size!==runs.length)throw Error('Duplicate run')
  return {
    places:key=>indexes.get(key).places,
    read(input){
      const q=request.parse(input)
      const result=indexes.get(q.run).read(q)
      const encoded=JSON.stringify(result)
      if(Buffer.byteLength(encoded)>MAX_BYTES)throw Error('Reply exceeds pane budget')
      return JSON.parse(encoded)
    },
    close(){for(const i of indexes.values())i.close()}
  }
}
