import {createHash} from 'node:crypto'
import {readFile, writeFile, mkdir} from 'node:fs/promises'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {stage, study} from '../one-world-play/stage.mjs'

export const here = fileURLToPath(new URL('.',import.meta.url))
export const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const pins = {
  'candidate/selection.ts':'8cc7c3c7a1901264823bb90780515554dfee557473274e64aa46a657363e3bf7',
  '../../../../examples/build-chain/project.json':'fe3ded0b6f626bc92f70322b2a5414b4e5874b99a8e6b131161fd751efea3f5c',
  '../../code/projects/state.ts':'233e6168e28eb8c38ee2239e7293340e66f156c1959bd3bfb1fd24d070d69455',
  '../../code/theme.tsx':'2fb2447873b8ea83799dbec7f75d520750ab5a15debde520795e27da5e225ffd'
}

async function checked(file,pin) {
  const bytes = await readFile(file)
  if (pin && digest(bytes)!==pin) throw Error('Recheck changed input '+file)
  return bytes
}

// All assembly happens in the predecessor's temporary tree. No patches to the study.
export async function assembled(files, run) {
  const manifest = await checked(join(study,'FREEZE.json'),
    'f53cdbaf9696c38f169579990f904ea1890373aa042b1d0dba5e9b9274133c98')
  const {files:frozen} = JSON.parse(manifest)
  for (const key of ['model.mjs','projection.mjs','inputs.json','stage.mjs']) {
    await checked(join(study,key),frozen[key])
  }
  const temp = await stage()
  try {
    const folder = join(temp.tenant,'studies/project-play')
    for (const key of [...Object.keys(pins),'session.mjs','visits.mjs',...files]) {
      const target=resolve(folder,key)
      await mkdir(dirname(target),{recursive:true})
      await writeFile(target,await checked(resolve(here,key),pins[key]))
    }
    return await run(folder,temp.tenant)
  } finally { await temp.close() }
}
