// T-012. A command adapter for an existing assistant. It cannot run Builder.
import {randomUUID} from 'node:crypto'
import {parseArgs} from 'node:util'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {starters} from '../projects/starters/catalogue.ts'
import {examples} from '../world.ts'
import {compareReviews,makeReview} from './review.ts'
import {checkSources,experiment,inspect,library,lookup,resume} from './assistant.ts'
import {correct,currentPacket,selectReview,startHistory,verifyHistory} from './history.ts'
import {refine} from './refine.ts'
import {activeHistory,addApplication,addModels,createWorkspace,projectIndex,renameWorkspace,
  replaceApplication,selectApp,sources} from './project.ts'
import {checkKit,knownHistory,present,readApplication,readHistory,readJson,readPacket,readProject,render,writeProject} from './files.mjs'

const frozen=typeof MULTIVERSE_SEED!=='undefined'&&MULTIVERSE_SEED
const root=dirname(fileURLToPath(import.meta.url))
const page=join(root,frozen?'index.html':'../../dist/index.html')
const source=['starter','models']
const project=['project','expect-project']
const selection=['history','expect-history',...project,'app','select','expect']
const subject=['packet',...selection]
const commands={
  catalog:[...source,...project],search:[...source,...project,'query'],inspect:[...source,...project,'model','revision','item'],
  create:[...source,...project,'brief','out'],revise:[...source,...project,'app','brief','out','from','expect'],
  present:[...project,'out'],compose:[...project,'id','name','active','history','models','out'],
  correct:[...selection,'correction','out'],verify:[...source,...subject],resume:subject,compare:['from','packet'],
  render:[...subject,'out'],fields:['starter','sample'],trial:['starter','sample','set'],
  ...frozen?{}:{pack:['out']}
}
function options(command,args){
  if(!Object.hasOwn(commands,command))throw Error('Unknown command. Try help.')
  const allowed=Object.fromEntries(commands[command].map(name=>[name,{type:'string',multiple:true}]))
  const {values}=parseArgs({args,options:allowed})
  const result={}
  for(const [name,list] of Object.entries(values)){
    const many=name==='set'||command==='compose'&&['history','models'].includes(name)
    if(list.some(value=>!value.trim())||!many&&list.length!==1)throw Error('Expected a value for --'+name)
    result[name]=many?list:list[0]
  }
  const required=commands[command].filter(name=>['query','model','revision','item','brief','out','correction','set'].includes(name))
  if(command==='present')required.push('project','expect-project')
  if(command==='compare')required.push('packet','from')
  if(command==='revise'&&Boolean(result.from)===Boolean(result.project))
    throw Error('Choose --from for a review packet or --project for a project.')
  if(command==='compose'){
    if(!result.project)required.push('name')
    if(result.project&&result.id)throw Error('Keep the existing project ID.')
  }else if([result.starter,result.models,result.sample,command!=='verify'&&result.project].filter(Boolean).length>1)
    throw Error('Select one source.')
  if(command==='revise'||command==='correct')required.push('expect')
  if(command==='correct')required.push(result.project?'expect-project':'expect-history')
  if(result.project&&['compose','create','revise'].includes(command))required.push('expect-project')
  for(const name of required)if(!result[name])throw Error('Expected --'+name)
  if(commands[command].includes('select')&&[result.packet,result.history,result.project].filter(Boolean).length!==1)
    throw Error('Choose one of --packet, --history or --project.')
  if((result.app||result['expect-project'])&&!result.project)throw Error('Choose a project first.')
  if(result['expect-history']&&!result.history||result.select&&!result.history&&!result.project)
    throw Error('Use an exact history or project for this operation.')
  return result
}

async function compose(o,existing){
  let w=existing??createWorkspace(o.id??randomUUID(),o.name)
  if(existing&&o.name)w=renameWorkspace(w,o.name)
  for(const path of o.models??[])w=await addModels(w,readJson(path))
  for(const path of o.history??[])w=await addApplication(w,await readApplication(path))
  return writeProject(o.out,o.active?selectApp(w,o.active):w)
}

async function main([command,...args]){
  if(frozen)checkKit(root)
  if(!command||command==='help'||command==='--help')return {commands,guide:'See SKILL.md for arguments and examples.'}
  const o=options(command,args)
  if(command==='pack'){
    const {pack}=await import('./pack.mjs')
    return pack(o.out)
  }
  const projectFile=o.project&&await readProject(o.project,o['expect-project'])
  if(command==='present')return present(projectFile,o.out,join(dirname(page),'embed.html'))
  if(command==='compose')return compose(o,projectFile?.workspace)
  const w=o.app?selectApp(projectFile.workspace,o.app):projectFile?.workspace
  const starter=o.starter&&starters.find(s=>s.key===o.starter)
  if(o.starter&&!starter?.data)throw Error('Starter unavailable. Read the catalogue first.')
  if(command==='fields'||command==='trial'){
    const sample=starter?.scenario?.sample??o.sample
    if(!sample)throw Error('Select a registered sample or a starter with a calculation.')
    return experiment(sample,o.set?.map(s=>JSON.parse(s)))
  }
  const external=o.models?library(readJson(o.models)):starter?.data.models
  const selected=w&&['catalog','inspect','search','create'].includes(command)?sources(w).map(s=>s.model):external
  if(command==='catalog'){
    if(!selected)return {starters:starters.map(({key,title,question,scenario})=>({key,title,question,sample:scenario?.sample})),samples:examples}
    return {models:selected.map(({id,revision,title,owner,items})=>({id,revision,title,owner,items:items.length}))}
  }
  if(command==='search'||command==='inspect'){
    if(!selected)throw Error('Choose --starter, --models or --project.')
    if(command==='search')return {matches:lookup(selected,o.query)}
    return inspect(selected,{model:o.model,revision:o.revision,item:o.item})
  }
  if(command==='revise'&&w){
    const next=await refine(w,o.expect,readJson(o.brief))
    return writeProject(o.out,await replaceApplication(w,next))
  }
  if(command==='create'||command==='revise'){
    const from=o.from?await readPacket(o.from,o.expect):undefined
    const parent=from?.review
    const prior=from&&await knownHistory(o.from,from)
    if(prior?.pending)throw Error('Use correct --history to answer the pending note first.')
    const known=prior?.reviews??(from?.previous?[from.previous]:[])
    const review=await makeReview(readJson(o.brief),selected??parent?.models.slice(1),parent,known)
    const packet={review,previous:parent??null}
    if(w)return writeProject(o.out,await addApplication(w,await startHistory(packet)))
    let h
    if(!from)h=await startHistory(packet)
    else if(prior)h=await verifyHistory({...prior,reviews:[...prior.reviews,review],current:review.id,step:null})
    return render(packet,o.out,page,h)
  }
  const file=o.history&&await readHistory(o.history,o['expect-history'])
  const application=w?activeHistory(w):file?.history
  const workspace=w?{workspace:projectIndex(w),projectSha256:projectFile.projectSha256}:{}
  if(w&&!application){
    if(o.select||o.expect||selected||!['resume','verify'].includes(command))throw Error('Select an application in this project first.')
    return {...workspace,status:command==='verify'?'verified':'project'}
  }
  const h=o.select?selectReview(application,o.select):application
  const packet=h?currentPacket(h):await readPacket(o.packet)
  const {review}=packet
  if(o.expect&&o.expect!==review.id)throw Error('Expected review ID does not match. Reopen the intended revision.')
  if(command==='correct'){
    const updated=await correct(h,readJson(o.correction))
    if(w)return writeProject(o.out,await replaceApplication(w,updated))
    return render(currentPacket(updated),o.out,page,updated)
  }
  const context=h?{...workspace,historySha256:file?.historySha256,step:h.step,pending:h.pending,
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
