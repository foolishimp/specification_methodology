// Copied into a fresh module root by isolate.mjs. One adapter, no peer or oracle.
import {isDeepStrictEqual} from 'node:util'
const [lane,operation]=process.argv.slice(2)
const mod=await import('./code/simulation/continuous/'+lane+'/index.ts')
const adapter=mod[operation]
if(typeof adapter!=='function')throw Error('Missing export '+operation)

process.on('message',async input=>{
  const before=structuredClone(input)
  let result
  try{
    result={output:await adapter(input)}
  }catch(error){
    result={rejection:String(error)}
  }
  if(!isDeepStrictEqual(input,before))result={failure:'mutated input'}
  if(!isDeepStrictEqual(JSON.parse(JSON.stringify(result)),result))result={failure:'non-JSON result'}
  process.send(result)
})
process.send({ready:true})
