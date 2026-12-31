import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'

export const hash = value => createHash('sha256').update(value).digest('hex')
export function catalogue() {
  const zip = fileURLToPath(new URL('../self-build/05-offline/Multiverse.zip',import.meta.url))
  const bytes = execFileSync('unzip',['-p',zip,'Multiverse/world/dataset.json'],{maxBuffer:2**21})
  if (hash(bytes) !== '3e11d404ecaeda4a3d09c479997eceaef50c286116c51e32abbc4fdefad39422')
    throw Error('Wrong T-039 world')
  return JSON.parse(bytes)
}
