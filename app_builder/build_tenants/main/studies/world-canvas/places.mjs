import {z} from 'zod'
import {encode,decode} from './candidate/machine.ts'
import {fresh} from './workspace.mjs'
import {position,resolvePosition} from './visits.mjs'
import policy from '../../design/editor/controls.json' with {type:'json'}
import {maxZoom} from './navigation.mjs'
import {tuning} from './tuning.mjs'
import {divider,leaves,replace,slots} from './layout.mjs'

const prefix='multiverse.private.views.1.'
const archive='multiverse.local.cuts.1.'
const camera=z.strictObject({x:z.number(),y:z.number(),k:z.number().positive().max(maxZoom)})
const fraction=z.number().min(0).max(1)
const instrument=z.enum(policy.rules.instruments)
const dock=z.strictObject({left:z.boolean(),wide:z.boolean(),x:fraction.optional(),y:fraction.optional(),
  width:z.number().positive().optional(),height:z.number().positive().optional()})
const instruments={
  hud:z.array(instrument).max(policy.rules.instruments.length).refine(names=>new Set(names).size===names.length),
  dock:dock.default({left:false,wide:false}),
  widgets:z.partialRecord(instrument,dock.extend({collapsed:z.boolean()})).optional()
}
const placement=z.strictObject({child:z.string(),centre:z.strictObject({x:z.number(),y:z.number()}).optional()})
const [minW,maxW]=policy.rules.zoneWidth,[minH,maxH]=policy.rules.zoneHeight
const zone=z.strictObject({w:z.int().min(minW).max(maxW),h:z.int().min(minH).max(maxH)})
const frame=camera.extend({roots:z.array(z.string()).max(16)})
const canvas=z.strictObject({app:z.string(),revision:z.int().positive(),path:z.array(z.string()).min(1)})
const drawing=z.strictObject({camera,relative:z.boolean().optional(),detail:camera.optional(),held:z.int().min(1).max(16).default(16),heldOpen:z.boolean().default(false),
  heldScale:z.number().positive().max(maxZoom).optional(),
  scroll:z.enum(['auto','mouse','trackpad']).optional(),
  tuning:tuning.optional(),magnifications:z.record(z.string(),z.number().positive().max(maxZoom)).optional(),
  arranged:z.array(z.string()).optional(),
  positions:z.record(z.string(),z.record(z.string(),z.array(placement))).optional(),
  sizes:z.record(z.string(),zone).optional(),packing:frame.optional(),
  centres:z.record(z.string(),z.strictObject({x:z.number(),y:z.number()})).optional(),
  canvas:canvas.optional(),picked:z.string().optional(),
  ...instruments,tray:z.boolean().optional(),
  areas:z.record(z.string(),z.enum(['Overview','Minimal','Automatic','Maximum'])).optional(),
  keptDetail:z.array(z.string()).optional(),
  question:z.string().max(240).optional(),
  mode:z.enum(['map','list']),
  motion:z.enum(['Automatic','Smooth','Instant']),detailMode:z.enum(['Automatic','Overview','Minimal','Hold','Maximum'])})
const index=z.int().nonnegative()
const location=z.strictObject({app:z.string(),revision:index,
  unit:z.string().nullable(),cursor:z.strictObject({run:index,index}).nullable(),event:z.string().nullable(),
  view:z.enum(['world','systems','timeline']),plan:z.boolean(),expanded:z.boolean().default(false)})
const visit=location.extend({pose:drawing,title:z.string(),path:z.array(z.string()),rootRevision:index.optional(),
  rootApp:z.string().optional(),rootAppRevision:index.optional(),
  question:z.string().max(240),focus:z.string()})
const pose=drawing.extend({pages:z.record(z.string(),drawing).optional(),visits:z.strictObject({trail:z.array(visit).max(policy.rules.historyLimit),
  kept:z.array(visit),pin:visit.optional()}).optional()})
const address=location.extend({source:z.string().regex(/^[a-f0-9]{64}$/),pose,
  issued:z.record(z.string(),index).optional()})
const name=z.string().min(1).max(80),slot=z.enum(slots)
// Reusable across panes and projects. Only instrument names and geometry
// belong here. A question, reading or route belongs to a private visit.
const hudKey='multiverse.private.hud.1'
const hudLayouts=z.array(z.strictObject({name,...instruments})).max(policy.rules.layoutLimit)
  .refine(rows=>new Set(rows.map(r=>r.name)).size===rows.length)
function readLayouts(){
  return hudLayouts.parse(JSON.parse(localStorage.getItem(hudKey)??'[]'))
}
export function loadLayouts(){
  try{return readLayouts()}catch{return []}
}
export function editLayouts(name,layout){
  const rows=readLayouts()
  const next=hudLayouts.parse(layout?[...rows,{name,...layout}]:rows.filter(r=>r.name!==name))
  localStorage.setItem(hudKey,JSON.stringify(next))
  return next
}
const peer=z.strictObject({address,linked:z.boolean(),follow:z.boolean()})
function shape(depth){
  if(!depth)return slot
  const child=shape(depth-1)
  return z.union([slot,z.strictObject({axis:z.enum(['x','y']),ratio:z.int().min(divider.min).max(divider.max),a:child,b:child})])
}
const layout=z.strictObject({name,main:address,tree:shape(slots.length-1),active:slot,peers:z.partialRecord(slot,peer)})
  .refine(({tree,active,peers})=>{
    const ids=leaves(tree)
    return ids[0]==='A'&&new Set(ids).size===ids.length&&ids.includes(active)&&
      ids.slice(1).every(id=>peers[id])&&Object.keys(peers).length===ids.length-1
  })
// Existing two-pane saves named one right-hand comparison in percent.
const previous=z.strictObject({name,main:address,other:address.nullable(),ratio:z.number().min(25).max(75),
  linked:z.boolean(),follow:z.boolean()}).transform(({name,main,other,ratio,linked,follow})=>({
    name,main,active:'A',tree:other?{a:'A',b:'B',axis:'x',ratio:Math.round(100*ratio)}:'A',
    peers:other?{B:{address:other,linked,follow}}:{}
  }))
const stored=z.union([layout,previous])
const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',
  new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('')

// A private layout names a project cut. The owner stores the canvas in the
// ordinary file format, separately from the private address and instruments.
export function places(storage){
  async function retain({s,pose}){
    const body=encode(s.project),source=await hash(body)
    const ref=address.parse({source,...position(s),pose,issued:s.issued})
    if(storage.getItem(archive+source)!==body)storage.setItem(archive+source,body)
    return ref
  }
  async function resolve(ref,reader){
    reader.check()
    const raw=storage.getItem(archive+ref.source)
    if(!raw||await hash(raw)!==ref.source)throw Error('Saved revision missing or changed')
    reader.check()
    const s=resolvePosition({...fresh(decode(raw)),issued:ref.issued??{}},ref,reader)
    if(ref.pose.visits?.pin)resolvePosition(s,ref.pose.visits.pin,reader)
    return {s,pose:ref.pose}
  }
  const keys=()=>Object.keys(storage).filter(k=>k.startsWith(prefix)).sort().reverse()
  return {
    list:()=>keys().map(key=>{
      try{
        const {name,tree}=stored.parse(JSON.parse(storage.getItem(key)))
        return {key,name,split:tree!=='A'}
      }catch{return {key,name:'Damaged saved view',broken:true}}
    }),
    async save({name,main,tree='A',active='A',peers={}}){
      const key=prefix+Date.now()+'.'+crypto.randomUUID()
      const refs={}
      for(const [id,p] of Object.entries(peers))
        refs[id]={address:await retain(p),linked:p.linked,follow:p.follow}
      const row=layout.parse({name,main:await retain(main),tree,active,peers:refs})
      storage.setItem(key,JSON.stringify(row))
      return key
    },
    async open(key,mainReader,peerReader){
      if(!key.startsWith(prefix))throw Error('Unknown view')
      const row=stored.parse(JSON.parse(storage.getItem(key)))
      const main=await resolve(row.main,mainReader)
      let tree=row.tree,issue=''
      const peers={}
      for(const [id,p] of Object.entries(row.peers)){
        try{
          peers[id]={...await resolve(p.address,peerReader),linked:p.linked,follow:p.follow}
        }catch(e){issue=e.message;tree=replace(tree,id,null)}
      }
      if(tree!=='A'){
        try{peerReader.check()}
        catch(e){mainReader.check();return {name:row.name,main,tree:'A',active:'A',peers:{},issue:e.message}}
      }
      mainReader.check()
      return {name:row.name,main,tree,active:leaves(tree).includes(row.active)?row.active:'A',peers,issue}
    },
    forget(){
      for(const key of Object.keys(storage))if(key.startsWith(prefix)||key.startsWith(archive))storage.removeItem(key)
    }
  }
}
