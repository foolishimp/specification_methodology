import {mkdtemp,readFile,mkdir,writeFile,symlink,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,dirname,resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
export const study=fileURLToPath(new URL('./',import.meta.url))
export const tenant=resolve(study,'../..'), product=resolve(tenant,'../..')
export const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
export async function stage({returned=false}={}){
 const manifest=JSON.parse(await readFile(join(study,'inputs.json'),'utf8'))
 for(const dep of manifest.dependencies??[]){
  const bytes=await readFile(join(tenant,'node_modules',dep.path))
  if(digest(bytes)!==dep.sha256)throw Error('Installed dependency mismatch: '+dep.path)
 }
 const repairBytes=await readFile(join(study,'repairs.json'))
 if(digest(repairBytes)!==manifest.repairsSha256)throw Error('Repair record mismatch')
 const repairs=JSON.parse(repairBytes)
 const root=await mkdtemp(join(tmpdir(),'multiverse-one-world-')), target=join(root,'build_tenants/main')
 async function copy(source,destination,expected){
  const bytes=await readFile(source)
  if(expected&&digest(bytes)!==expected)throw Error('Input digest mismatch: '+source.slice(product.length+1))
  await mkdir(dirname(destination),{recursive:true});await writeFile(destination,bytes)
 }
 try{
  for(const item of manifest.baseline)await copy(join(product,item.path),join(root,item.path),item.sha256)
  for(const item of manifest.candidate){
   await copy(join(study,'candidate',item.path),join(target,item.path),item.sha256)
   if(returned){
    const repair=repairs.find(r=>r.path===item.path)
    if(repair){
     let bytes=await readFile(join(target,item.path),'utf8')
     for(const edit of [...repair.edits].reverse()){
      if(bytes.split(edit.after).length!==2)throw Error('Repair reversal is ambiguous: '+item.path)
      bytes=bytes.replace(edit.after,edit.before)
     }
     if(digest(bytes)!==item.returnedSha256)throw Error('Returned source mismatch: '+item.path)
     await writeFile(join(target,item.path),bytes)
    }
   }
  }
  // Fixed proof membership: neighboring QA reports and future files are never inputs.
  for(const item of manifest.proof)await copy(join(study,item.path),join(target,'studies/one-world',item.path),item.sha256)
  await symlink(join(tenant,'node_modules'),join(target,'node_modules'),'dir')
  return {root,tenant:target,manifest,async close(){await rm(root,{recursive:true,force:true})}}
 }catch(error){await rm(root,{recursive:true,force:true});throw error}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const result=await stage();console.log(result.tenant)
}
