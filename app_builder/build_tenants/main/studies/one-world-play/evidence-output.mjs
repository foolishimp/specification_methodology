import {writeFile as write,mkdir} from 'node:fs/promises'
import {resolve,dirname,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('./',import.meta.url))
export async function writeEvidence(path,data){
 const i=process.argv.indexOf('--evidence');if(i<0)return
 const dest=resolve(root,process.argv[i+1]||'evidence/corrective')
 if(relative(root,dest).startsWith('..'))throw Error('Evidence must stay inside this study')
 const target=resolve(dest,String(path).split('/').at(-1));await mkdir(dirname(target),{recursive:true});await write(target,data)
}
