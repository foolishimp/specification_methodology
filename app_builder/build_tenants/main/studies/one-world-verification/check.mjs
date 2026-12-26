import {readFile,readdir,copyFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
import {stage} from '../one-world/stage.mjs'
const here=fileURLToPath(new URL('./',import.meta.url)),subject=fileURLToPath(new URL('../one-world/',import.meta.url))
const sha=b=>createHash('sha256').update(b).digest('hex')
const expected='0d65fbea14bf5c6a993d32e0d164fa8c5e49e5c4c85bb2580d77595dbd290ab0'
const bytes=await readFile(join(here,'subject.json'));if(sha(bytes)!==expected)throw Error('Reviewed manifest identity differs')
const manifest=JSON.parse(bytes)
async function verify(){
 async function files(dir,prefix=''){let out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=prefix+e.name;if(e.isDirectory())out.push(...await files(join(dir,e.name),p+'/'));else out.push(p)}return out}
 if(JSON.stringify((await files(subject)).sort())!==JSON.stringify(Object.keys(manifest).sort()))throw Error('Reviewed file membership changed')
 for(const [path,d] of Object.entries(manifest))if(sha(await readFile(join(subject,path)))!==d)throw Error('Reviewed bytes changed: '+path)
}
async function verifySupplement(){
 const freeze=JSON.parse(await readFile(join(here,'FREEZE.json'),'utf8'))
 if(freeze.reviewedSubject!==expected)throw Error('Supplement subject differs')
 async function files(dir,prefix=''){let out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=prefix+e.name;if(e.isDirectory())out.push(...await files(join(dir,e.name),p+'/'));else if(p!=='FREEZE.json')out.push(p)}return out}
 if(JSON.stringify((await files(here)).sort())!==JSON.stringify(Object.keys(freeze.files).sort()))throw Error('Supplement file membership changed')
 for(const [path,d] of Object.entries(freeze.files))if(sha(await readFile(join(here,path)))!==d)throw Error('Supplement bytes changed: '+path)
 return sha(await readFile(join(here,'FREEZE.json')))
}
await verify()
const supplementalFreeze=await verifySupplement()
const arg=process.argv.indexOf('--output'),output=arg<0?null:resolve(process.argv[arg+1])
if(output){if([here,subject,fileURLToPath(new URL('../one-world-play/',import.meta.url))].some(p=>output===p.slice(0,-1)||output.startsWith(p)))throw Error('Evidence output must be outside the studies');await mkdir(output,{recursive:true})}
const runs=[]
async function run(name,args,cwd){
 const start=new Date(),t=performance.now(),env={...process.env};delete env.MV_PROOF_TENANT;delete env.MV_PROOF_EVIDENCE
 const r=spawnSync(process.execPath,args,{cwd,env,encoding:'utf8',timeout:300000,maxBuffer:4*1024*1024})
 let log=(r.stdout??'')+(r.stderr??'');log=log.replaceAll(cwd,'<staged-or-main-tenant>').replaceAll('/private<staged-or-main-tenant>','<staged-or-main-tenant>')
 const record={name,command:['node',...args],start:start.toISOString(),seconds:(performance.now()-t)/1000,exit:r.status,error:r.error?.code,logSha256:sha(log)};runs.push(record)
 if(output)await writeFile(join(output,name+'.txt'),log)
 console.log(name+': '+(r.status===0?'PASS':'FAIL'));console.log(log)
 if(r.status!==0)process.exitCode=1
}
await run('unchanged-headless',['studies/one-world/check.mjs'],resolve(here,'../..'))
const workspace=await stage()
try{
 const dest=join(workspace.tenant,'studies/one-world-verification');await mkdir(dest,{recursive:true})
 for(const p of ['consumer.mjs','supplement.test.mjs'])await copyFile(join(here,p),join(dest,p))
 await run('supplement',['--test','studies/one-world-verification/supplement.test.mjs'],workspace.tenant)
}finally{await workspace.close();await verify();if(await verifySupplement()!==supplementalFreeze)throw Error('Supplement freeze changed during execution')}
const result={reviewedSubject:expected,runs,subjectUnchanged:true,supplementUnchanged:true,supplementalFreeze}
if(output)await writeFile(join(output,'runs.json'),JSON.stringify(result,null,2)+'\n')
console.log(JSON.stringify(result))
