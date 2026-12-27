import {serve} from './server.mjs'
import {owner} from './owner.mjs'
import {catalogue,staticSource} from './catalogue.mjs'
import {prepare,execute} from '../viewport/builder.mjs'

const builder=process.argv.includes('--builder')
const project=builder?null:owner()
const source=builder?staticSource(catalogue(execute(await prepare(),'original'))):project.source
if(project)await project.tick()
const service=await serve(source)
if(project){
  let remaining=5
  const timer=setInterval(async ()=>{
    await project.tick()
    if(--remaining===0)clearInterval(timer)
  },4000)
}
console.log(builder?'STDO & Builder · static reading lists':'Harbour Works · six commands, final position retained')
console.log('Private loopback preview · 12 hours\n'+service.url)
setTimeout(()=>service.close(),12*60*60*1000).unref()
