import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {Evidence} from './evidence.ts'

// Keep the offline projection fixed even on machines without the induction.
export function checkEvidence(){
  const file=readFileSync(new URL('./retained.json',import.meta.url))
  if(createHash('sha256').update(file).digest('hex')!=='f2c63f03b306080e3ea941e7492081095a9ea36c07b71876a4cc4e3196389fc2')
    throw Error('Recheck the Builder evidence against the exact induction.')
  Evidence.parse(JSON.parse(file))
}
