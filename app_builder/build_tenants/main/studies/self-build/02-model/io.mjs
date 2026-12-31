import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
export const root=new URL('../../../../../',import.meta.url)
export const read=path=>readFileSync(new URL(path,root))
export const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
export const local=name=>new URL(name,import.meta.url)
export const json=name=>JSON.parse(readFileSync(local(name)))
