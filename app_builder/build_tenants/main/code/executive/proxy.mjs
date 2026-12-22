// T-012. A command adapter for an existing assistant. It cannot run Builder.
import {parseArgs} from 'node:util'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {starters} from '../projects/starters/catalogue.ts'
import {examples} from '../world.ts'
import {compareReviews,makeReview} from './review.ts'
import {checkSources,experiment,inspect,library,lookup,resume} from './assistant.ts'
import {checkKit,readJson,readPacket,render} from './files.mjs'

const frozen=typeof MULTIVERSE_SEED!=='undefined'&&MULTIVERSE_SEED
const root=dirname(fileURLToPath(import.meta.url))
const page=join(root,frozen?'index.html':'../../dist/index.html')
const source=['starter','models']
const commands={
  catalog:source,search:[...source,'query'],inspect:[...source,'model','revision','item'],
  create:[...source,'brief','out'],revise:[...source,'brief','out','from','expect'],
  verify:[...source,'packet','expect'],resume:['packet','expect'],compare:['from','packet'],
  render:['packet','out','expect'],fields:['starter','sample'],trial:['starter','sample','set'],
  ...frozen?{}:{pack:['out']}
}
function options(command,args){
  if(!Object.hasOwn(commands,command))throw Error('Unknown command. Try help.')
  const allowed=Object.fromEntries(commands[command].map(name=>[name,{type:'string',multiple:true}]))
  const {values}=parseArgs({args,options:allowed})
  const result={}
  for(const name of commands[command]){
    const list=values[name]
    if(!list){
      if(['starter','models','sample'].includes(name)||name==='expect'&&command!=='revise')continue
      throw Error('Expected --'+name)
    }
    if(name!=='set'&&(list.length!==1||!list[0].trim()))throw Error('Expected one --'+name)
    result[name]=name==='set'?list:list[0]
  }
  if([result.starter,result.models,result.sample].filter(Boolean).length>1)throw Error('Select one source.')
  return result
}

async function main([command,...args]){
  if(frozen)checkKit(root)
  if(!command||command==='help'||command==='--help')return {commands,guide:'See SKILL.md for arguments and examples.'}
  const o=options(command,args)
  if(command==='pack'){
    const {pack}=await import('./pack.mjs')
    return pack(o.out)
  }
  const starter=o.starter&&starters.find(s=>s.key===o.starter)
  if(o.starter&&!starter?.data)throw Error('Starter unavailable. Read the catalogue first.')
  if(command==='fields'||command==='trial'){
    const sample=starter?.scenario?.sample??o.sample
    if(!sample)throw Error('Select a registered sample or a starter with a calculation.')
    return experiment(sample,o.set?.map(s=>JSON.parse(s)))
  }
  const selected=o.models?library(readJson(o.models)):starter?.data.models
  if(command==='catalog'){
    if(!selected)return {starters:starters.map(({key,title,question,scenario})=>({key,title,question,sample:scenario?.sample})),samples:examples}
    return {models:selected.map(({id,revision,title,owner,items})=>({id,revision,title,owner,items:items.length}))}
  }
  if(command==='search'||command==='inspect'){
    if(!selected)throw Error('Choose --starter or --models.')
    if(command==='search')return {matches:lookup(selected,o.query)}
    return inspect(selected,{model:o.model,revision:o.revision,item:o.item})
  }
  if(command==='create'||command==='revise'){
    const from=o.from?await readPacket(o.from,o.expect):undefined
    const parent=from?.review
    const review=await makeReview(readJson(o.brief),selected??parent?.models.slice(1),parent,from?.previous?[from.previous]:[])
    return render({review,previous:parent??null},o.out,page)
  }
  const packet=await readPacket(o.packet,o.expect)
  const {review}=packet
  if(command==='resume')return resume(packet)
  if(command==='render')return render(packet,o.out,page)
  if(command==='compare')return {id:review.id,changes:compareReviews((await readPacket(o.from)).review,review)}
  if(selected)checkSources(review,selected)
  return {id:review.id,revision:review.brief.revision,status:'verified',previous:review.previous}
}

try{
  console.log(JSON.stringify(await main(process.argv.slice(2)),null,2))
}catch(error){
  console.error(JSON.stringify({status:'refused',reason:error.message}))
  process.exitCode=1
}
