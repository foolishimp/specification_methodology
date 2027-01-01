// Read the same explicit file list in native tests and at build time. Only
// the resulting JSON enters the browser. A key also identifies saved copies.
import {lstatSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {z} from 'zod'

const directory=new URL('../../../../../examples',import.meta.url)
const root=new URL(directory.href+'/')
const slug=z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const entry=z.strictObject({
  key:slug,question:z.string().regex(/\S/),provenance:z.string().regex(/\S/).optional(),
  folder:slug.optional(),project:z.object({}).passthrough().optional(),scenario:z.unknown().optional(),
  retained:slug.array().optional(),play:z.literal('trade').optional(),
  library:z.strictObject({folder:slug,previous:slug}).optional()
}).refine(e=>!!e.folder!==!!e.project,'Provide either a folder or an opening project for the built-in library')
  .refine(e=>!e.retained||e.folder&&new Set(e.retained).size===e.retained.length,'Expected distinct retained folders')

function read(path){
  const file=new URL(path,root)
  if(!lstatSync(file).isFile())throw new Error('Expected a regular example file at '+path)
  return JSON.parse(readFileSync(file,'utf8'))
}
const installed=lstatSync(directory,{throwIfNoEntry:false})
if(installed&&!installed.isDirectory())throw new Error('Expected an examples directory')
export const hasExample=path=>!!lstatSync(new URL(path,root),{throwIfNoEntry:false})
const optional=path=>hasExample(path)?read(path):[]
const entries=entry.array().parse(optional('starters.json'))
if(new Set(entries.map(e=>e.key)).size!==entries.length)throw new Error('Duplicate starter key')

function bundle(folder){
  if(!lstatSync(new URL(folder,root)).isDirectory())throw new Error('Expected an example folder at '+folder)
  return {project:read(folder+'/project.json'),models:read(folder+'/models.json')}
}
// Pin the association independently. A missing optional record cannot prevent design use.
function link(design,config){
  if(config===undefined)return
  try{
    const {folder,sample}=z.strictObject({folder:slug,sample:slug.optional()}).parse(config)
    const record=bundle(folder)
    const inputs=sample?read(folder+'/inputs.json'):undefined
    const token=createHash('sha256').update(JSON.stringify([
      design.id,design.members,record.project,sample,inputs
    ])).digest('hex').slice(0,24)
    return {...record,sample,inputs,token}
  }catch{
    return null
  }
}
const libraries=entries.flatMap(e=>e.library?[e.library]:[])
if(libraries.length>1)throw Error('Expected one shared example library')
const [library]=libraries
export const publications=library?{
  current:optional(library.folder+'/models.json'),
  previous:optional(library.folder+'/'+library.previous+'/models.json')
}:{current:[],previous:[]}
const present=folder=>hasExample(folder+'/models.json')&&hasExample(folder+'/project.json')
export const files=entries.flatMap(({folder,scenario,retained=[],...entry})=>{
  if(folder?!present(folder):!publications.current.length)return []
  const source=folder?bundle(folder):{project:entry.project}
  const earlier=retained.map(name=>folder+'/'+name).filter(present).map(bundle)
  return [{...entry,...source,retained:earlier,scenario:link(source.project,scenario)}]
})
export default files

// A project may add a unique scenario, never replace a published example.
export const worlds=optional('worlds.json')
for(const {scenario} of files){
  const sample=scenario?.sample
  if(!sample||scenario.inputs?.id!==sample||worlds.some(w=>w.inputs.id===sample)||
    files.filter(f=>f.scenario?.sample===sample).length!==1)continue
  worlds.push({label:scenario.inputs.name,inputs:scenario.inputs})
}
export const tradeAvailable=files.some(f=>f.play==='trade')
