import {fork} from 'node:child_process'
import {realpathSync,cpSync,existsSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {once} from 'node:events'
import {randomInt} from 'node:crypto'
import {fixture} from './owner.mjs'
import {verify} from './check.mjs'

const here=fileURLToPath(new URL('../../',import.meta.url))
const failure=message=>Object.assign(new Error(message),{checkerFailure:true})
const relative=name=>'code/simulation/continuous/'+name

// This tests independence of the module graph. It is not a sandbox for untrusted code.
export async function isolated(names,lanes,exercise,root=here){
  const missing=names.filter(n=>!existsSync(join(root,relative(n),'index.ts')))
  if(missing.length)throw Error('Missing real adapters: '+missing.join(', ')+'. No substitutes.')
  const temp=realpathSync(mkdtempSync(join(tmpdir(),'mv-g7-')))
  const workers=[]
  try{
    const adapters={}
    for(const name of names){
      const cwd=join(temp,name)
      cpSync(join(root,relative(name)),join(cwd,relative(name)),{recursive:true})
      cpSync(join(here,'code/simulation/time.ts'),join(cwd,'code/simulation/time.ts'))
      cpSync(new URL('./worker.mjs',import.meta.url),join(cwd,'worker.mjs'))
      writeFileSync(join(cwd,'package.json'),'{"type":"module"}')
      const worker=fork(join(cwd,'worker.mjs'),[name,lanes[name].operation],{
        cwd,env:{},execArgv:['--permission','--allow-fs-read='+cwd]
      })
      workers.push(worker)
      const controller=new AbortController()
      worker.once('exit',()=>controller.abort())
      const receive=async()=>{
        const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(10000)])
        const [message]=await once(worker,'message',{signal}).catch(()=>{
          throw failure(name+' worker unavailable or timed out')
        })
        return message
      }
      if(!(await receive()).ready)throw Error(name+' failed to load')
      adapters[name]=async input=>{
        const response=receive()
        worker.send(input)
        const result=await response
        if(result.failure)throw failure(name+' '+result.failure)
        if(result.rejection)throw new RangeError(result.rejection)
        return result.output
      }
    }
    return await exercise(adapters)
  }finally{
    for(const worker of workers)worker.kill()
    rmSync(temp,{recursive:true,force:true})
  }
}

export async function runReal(names,lanes){
  const seed=Number(process.env.MV_G7_SEED??randomInt(1,1000000))
  if(!Number.isSafeInteger(seed)||seed<1)throw Error('Expected a positive MV_G7_SEED')
  const challenge={...fixture.trials[0],trial:'probe',run:'run-'+seed+'-probe',compute:2+seed%11,deliver:1+seed%15}
  console.log('Adapter check with MV_G7_SEED='+seed)
  const count=await isolated(names,lanes,adapters=>verify(adapters,challenge))
  console.log(names.join(', ')+' passed '+count+' v3 trial/rule pairs and rejection checks.')
}
