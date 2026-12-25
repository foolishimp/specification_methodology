// Build the session's own source under a disposable root. Resolve the same
// installed packages as the private copy without editing either tree.
import {cpSync,mkdtempSync,rmSync,symlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'

const tenant=fileURLToPath(new URL('../',import.meta.url))
const modules=fileURLToPath(new URL('../../',import.meta.resolve('esbuild')))
const temp=mkdtempSync(join(tmpdir(),'multiverse-platform-'))
try{
  const cwd=join(temp,'build_tenants/main')
  for(const file of ['code','tests','package.json','package-lock.json','tsconfig.json']){
    cpSync(join(tenant,file),join(cwd,file),{recursive:true})
  }
  cpSync(resolve(tenant,'../../examples'),join(temp,'examples'),{recursive:true})
  symlinkSync(modules,join(cwd,'node_modules'),'dir')
  const env={...process.env}
  for(const key of Object.keys(env)){
    if(key==='STDO_G7_SANDBOX'||key.startsWith('MV_')&&key!=='MV_SIDECAR_WEBKIT')delete env[key]
  }
  const run=(...args)=>execFileSync(process.execPath,args,{env,cwd,stdio:'inherit'})
  run('code/preview.mjs')
  run('--test','tests/private-interchange.mjs')
}finally{
  rmSync(temp,{recursive:true,force:true})
}
