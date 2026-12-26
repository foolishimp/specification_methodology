import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {stage as stageWorld} from '../one-world/stage.mjs'
export const study=fileURLToPath(new URL('./',import.meta.url))
export const files=['model.mjs','projection.mjs','viewer.jsx','style.css','projection-worker.mjs','play.test.mjs','process.test.mjs','projection-thread.mjs','static.test.mjs','ssr.mjs','system-layout.mjs','system-layout.test.mjs']
export async function stage(){
 const manifest=JSON.parse(await readFile(join(study,'inputs.json'),'utf8'))
 for(const [file,expected] of Object.entries(manifest.oneWorld)){
  const bytes=await readFile(join(study,'../one-world',file));if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('T-035 freeze changed: '+file)
 }
 const staged=await stageWorld()
 try{
  for(const item of manifest.candidate){
   const bytes=await readFile(join(study,'candidate',item.path))
   if(createHash('sha256').update(bytes).digest('hex')!==item.sha256)throw Error('View input changed: '+item.path)
   const dest=join(staged.tenant,item.path);await mkdir(dirname(dest),{recursive:true});await writeFile(dest,bytes)
  }
  for(const file of files){const dest=join(staged.tenant,'studies/one-world-play',file);await mkdir(dirname(dest),{recursive:true});await copyFile(join(study,file),dest)}
  return staged
 }catch(error){await staged.close();throw error}
}
