// A check reads only its own data and rule sources.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'

export function identity(id,sources){
  const hash=createHash('sha256')
  for(const file of sources)hash.update(file+'\0').update(readFileSync(new URL(file,import.meta.url))).update('\0')
  return {id,digest:hash.digest('hex')}
}

export function queueSources(id){
  const rules=['contract.ts','state.ts','queue.ts']
  if(id==='queue@1')return rules
  if(id==='queue@2')return [...rules,'diagnostics.ts']
  throw Error('Unknown queue revision.')
}
