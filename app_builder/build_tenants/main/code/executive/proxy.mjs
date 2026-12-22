// T-012. A command adapter for an existing assistant. It cannot run Builder.
import {parseArgs} from 'node:util'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {starters} from '../projects/starters/catalogue.ts'
import {examples} from '../world.ts'
import {compareReviews,makeReview} from './review.ts'
import {checkSources,experiment,inspect,library,lookup,resume} from './assistant.ts'
import {correct,currentPacket,selectReview,startHistory,verifyHistory} from './history.ts'
import {checkKit,knownHistory,readHistory,readJson,readPacket,render} from './files.mjs'

const frozen=typeof MULTIVERSE_SEED!=='undefined'&&MULTIVERSE_SEED
const root=dirname(fileURLToPath(import.meta.url))
const page=join(root,frozen?'index.html':'../../dist/index.html')
const source=['starter','models']
const history=['history','expect-history','select','expect']
const subject=['packet',...history]
const commands={
  catalog:source,search:[...source,'query'],inspect:[...source,'model','revision','item'],
  create:[...source,'brief','out'],revise:[...source,'brief','out','from','expect'],
  correct:[...history,'correction','out'],verify:[...source,...subject],resume:subject,compare:['from','packet'],
  render:[...subject,'out'],fields:['starter','sample'],trial:['starter','sample','set'],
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
      if(['starter','models','sample','select'].includes(name))continue
      if(command!=='correct'&&['history','packet','expect-history'].includes(name)&&commands[command].includes('history'))continue
      if(name==='expect'&&!['revise','correct'].includes(command))continue
      throw Error('Expected --'+name)
    }
    if(name!=='set'&&(list.length!==1||!list[0].trim()))throw Error('Expected one --'+name)
    result[name]=name==='set'?list:list[0]
  }
  if([result.starter,result.models,result.sample].filter(Boolean).length>1)throw Error('Select one source.')
  if(commands[command].includes('history')){
    if(Boolean(result.packet)===Boolean(result.history))throw Error('Choose either --packet or --history.')
    if(!result.history&&(result.select||result['expect-history']))throw Error('Use --history for a selected revision or file digest.')
  }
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
    const prior=from&&await knownHistory(o.from,from)
    if(prior?.pending)throw Error('Use correct --history to answer the pending note first.')
    const known=prior?.reviews??(from?.previous?[from.previous]:[])
    const review=await makeReview(readJson(o.brief),selected??parent?.models.slice(1),parent,known)
    const packet={review,previous:parent??null}
    let h
    if(!from)h=await startHistory(packet)
    else if(prior)h=await verifyHistory({...prior,reviews:[...prior.reviews,review],current:review.id,step:null})
    return render(packet,o.out,page,h)
  }
  const file=o.history&&await readHistory(o.history,o['expect-history'])
  const h=o.select?selectReview(file.history,o.select):file?.history
  const packet=h?currentPacket(h):await readPacket(o.packet)
  const {review}=packet
  if(o.expect&&o.expect!==review.id)throw Error('Expected review ID does not match. Reopen the intended revision.')
  if(command==='correct'){
    const updated=await correct(h,readJson(o.correction))
    return render(currentPacket(updated),o.out,page,updated)
  }
  const context=h?{historySha256:file.historySha256,step:h.step,pending:h.pending,
    revisions:h.reviews.map(r=>({id:r.id,revision:r.brief.revision,previous:r.previous,feedback:r.brief.feedback}))}:
    {limitation:packet.previous?.previous?'Earlier ancestors missing. Open the full history to continue.':
      'Review packet only. Use --history for alternatives, selection and pending feedback.'}
  if(command==='resume')return {...resume(packet),...context}
  if(command==='render')return render(packet,o.out,page,h??await knownHistory(o.packet,packet))
  if(command==='compare')return {id:review.id,changes:compareReviews((await readPacket(o.from)).review,review)}
  if(selected)checkSources(review,selected)
  return {id:review.id,revision:review.brief.revision,status:'verified',previous:review.previous,...context}
}

try{
  console.log(JSON.stringify(await main(process.argv.slice(2)),null,2))
}catch(error){
  console.error(JSON.stringify({status:'refused',reason:error.message}))
  process.exitCode=1
}
