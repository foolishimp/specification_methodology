// Private names refer to exact, replayable visits. Nothing here is a project view.
import {z} from 'zod'
import {encode,decode,type Project,type Command} from './memory.ts'
import type {Visit} from '../trace/trace.ts'

export const appearanceKey='multiverse.trace-appearance/1'
export const plainBackground='plain'
const format='multiverse.private-bookmarks/1'
export const bookKey=(project:Project)=>format+':'+project.workspace.id
const Name=z.string().trim().min(1).max(64).regex(/^[^\p{Cc}\p{Bidi_Control}]+$/u)
const Book=z.strictObject({
  format:z.literal(format),project:z.string(),sha:z.string(),
  entries:z.array(z.strictObject({name:Name,place:z.string()}))
}).refine(b=>new Set(b.entries.map(e=>e.name)).size===b.entries.length)

function book(p:Project,raw:string|null):z.infer<typeof Book>{
  if(raw===null)return {format,project:p.workspace.id,sha:p.sha,entries:[]}
  const b=Book.parse(JSON.parse(raw))
  if(b.project!==p.workspace.id||b.sha!==p.sha)throw Error('different file')
  return b
}
export function readBookmarks(p:Project,raw:string|null){
  return book(p,raw).entries.map(e=>e.name)
}
export function addBookmark(p:Project,raw:string|null,label:string,visit:Visit){
  const b=book(p,raw)
  const name=Name.safeParse(label).data
  if(!name)throw Error('Choose a single line of 1 to 64 characters.')
  if(b.entries.some(e=>e.name===name))throw Error('That bookmark name is already in use.')
  const place=encode(p,visit)
  b.entries.push({name,place})
  return {type:'remember',expected:raw,value:JSON.stringify(b)} as const
}
export function openBookmark(p:Project,raw:string,name:string){
  const match=book(p,raw).entries.find(e=>e.name===name)
  if(!match)throw Error('Bookmark unavailable.')
  return decode(p,match.place)
}
export function removeBookmark(p:Project,raw:string,name:string):Command{
  const b=book(p,raw)
  const keep=b.entries.filter(e=>e.name!==name)
  if(keep.length===b.entries.length)throw Error('Bookmark unavailable.')
  return keep.length?{type:'remember',expected:raw,value:JSON.stringify({...b,entries:keep})}:
    {type:'forget',expected:raw}
}
