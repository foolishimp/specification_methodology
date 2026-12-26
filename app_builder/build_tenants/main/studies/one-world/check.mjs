import {spawnSync} from 'node:child_process'
import {stage,digest} from './stage.mjs'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {join,resolve} from 'node:path'
const output=process.argv.indexOf('--output')
const dest=output>=0?resolve(process.argv[output+1]):null
if(dest)await mkdir(dest,{recursive:true})
const returned=process.argv.includes('--returned')
const staged=await stage({returned}),runs=[]
try{
 for(const [name,args] of [
  ['private',['--test',...['models','simulation','platform','analysis'].map(n=>`tests/continuous-${n}.test.ts`)]],
  ['proof',returned?['--test','studies/one-world/regressions.test.mjs']:['--test','studies/one-world/regressions.test.mjs','studies/one-world/proof.test.mjs','studies/one-world/process.test.mjs']],
 ]){
  const start=new Date(),t=performance.now()
  const env={...process.env};delete env.MV_PROOF_TENANT;delete env.STDO_G7_SANDBOX
  delete env.MV_PROOF_EVIDENCE
  if(dest&&!process.argv.includes('--compact'))env.MV_PROOF_EVIDENCE=dest
  const r=spawnSync(process.execPath,args,{cwd:staged.tenant,env,encoding:'utf8',timeout:300000,maxBuffer:8*1024*1024})
  const log=(r.stdout??'')+(r.stderr??''),normalized=log.replaceAll('/private'+staged.root,'<stage>').replaceAll(staged.root,'<stage>')
  runs.push({name,command:['node',...args],start:start.toISOString(),seconds:(performance.now()-t)/1000,exit:r.status,signal:r.signal,error:r.error?.message,logSha256:digest(normalized)})
  if(dest)await writeFile(join(dest,name+'.log'),normalized)
  console.log(name+': '+(r.status===0?'PASS':'FAIL'));console.log(normalized.split('\n').filter(l=>/^(ℹ|# tests|# pass|# fail|✖|not ok)/.test(l)).join('\n'))
  if(r.status!==0){if(!dest)console.error(normalized);process.exitCode=1}
 }
 if(dest)await writeFile(join(dest,'runs.json'),JSON.stringify({node:process.version,manifestSha256:digest(await readFile(new URL('./inputs.json',import.meta.url))),runs},null,2)+'\n')
}finally{await staged.close()}
