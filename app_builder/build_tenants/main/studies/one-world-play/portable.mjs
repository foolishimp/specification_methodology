import {writeEvidence} from './evidence-output.mjs'
import {mkdtemp,readFile,mkdir,copyFile,symlink,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,dirname,resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {study,files} from './stage.mjs'
const tenant=resolve(study,'../..'),product=resolve(tenant,'../..'),world=resolve(study,'../one-world')
const root=await mkdtemp(join(tmpdir(),'multiverse-play-portable-')),main=join(root,'build_tenants/main'),started=new Date().toISOString()
const copied=[]
async function copy(source,path){const target=join(root,path);await mkdir(dirname(target),{recursive:true});await copyFile(source,target);copied.push(path)}
try{
 const manifest=JSON.parse(await readFile(join(world,'inputs.json'),'utf8'))
 for(const item of manifest.baseline)await copy(join(product,item.path),item.path)
 for(const name of ['stage.mjs','inputs.json','repairs.json','FREEZE.json',...manifest.proof.map(i=>i.path),...manifest.candidate.map(i=>'candidate/'+i.path)])await copy(join(world,name),'build_tenants/main/studies/one-world/'+name)
 const own=JSON.parse(await readFile(join(study,'inputs.json'),'utf8'))
 for(const name of [...files,'stage.mjs','build.mjs','check.mjs','evidence-output.mjs','inputs.json','repairs.json',...own.candidate.map(i=>'candidate/'+i.path)])await copy(join(study,name),'build_tenants/main/studies/one-world-play/'+name)
 await symlink(join(tenant,'node_modules'),join(main,'node_modules'),'dir')
 const result=spawnSync(process.execPath,['studies/one-world-play/build.mjs'],{cwd:main,encoding:'utf8'})
 if(result.status!==0)throw Error(result.stdout+result.stderr)
 const bytes=await readFile(join(main,'dist/multiverse-lab/one-world/index.html')),expected=await readFile(join(tenant,'dist/multiverse-lab/one-world/index.html'))
 if(!bytes.equals(expected))throw Error('Portable build differs from current build')
 const tests=spawnSync(process.execPath,['studies/one-world-play/check.mjs'],{cwd:main,encoding:'utf8'})
 if(tests.status!==0)throw Error(tests.stdout+tests.stderr)
 const evidence={started,finished:new Date().toISOString(),command:'node studies/one-world-play/portable.mjs',buildExit:result.status,testsExit:tests.status,sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,copied:[...new Set(copied)].sort(),dependencies:'Existing node_modules symlink, read-only',testSummary:tests.stdout,scope:'Only the two named studies, explicitly selected controlled baseline files and installed modules. No session tree, local control file or other study.'}
 await writeEvidence(join(study,'evidence/portable.json'),JSON.stringify(evidence,null,2)+'\n');console.log('Portable build byte-identical; replay tests pass')
}finally{await rm(root,{recursive:true,force:true})}
