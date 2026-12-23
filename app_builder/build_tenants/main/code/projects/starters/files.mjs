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
  retained:slug.array().optional()
}).refine(e=>!!e.folder!==!!e.project,'Provide either a folder or an opening project for the built-in library')
  .refine(e=>!e.retained||e.folder&&new Set(e.retained).size===e.retained.length,'Expected distinct retained folders')

function read(path){
  const file=new URL(path,root)
  if(!lstatSync(file).isFile())throw new Error('Expected a regular example file at '+path)
  return JSON.parse(readFileSync(file,'utf8'))
}
if(!lstatSync(directory).isDirectory())throw new Error('Expected an examples directory')
const entries=entry.array().parse(read('starters.json'))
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
export default entries.map(({folder,scenario,retained=[],...entry})=>{
  const source=folder?bundle(folder):{project:entry.project}
  return {...entry,...source,retained:retained.map(name=>bundle(folder+'/'+name)),scenario:link(source.project,scenario)}
})
