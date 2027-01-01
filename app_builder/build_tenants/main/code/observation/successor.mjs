import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {verifyPacket,proposalText} from '../executive/review.ts'
import {selectMapping} from '../../studies/self-build/04r-recipe/mapping.mjs'
import {compile} from '../../studies/self-build/04r-recipe/compile.mjs'

const packets=[
  ['04-spec','2e116fe954e271ce2e24d0c5265eb9a265dc3840b6072f436986036470f49218'],
  ['05-next','188b4037b461cdc9138a9451525a8daffbb30511fb86e79dfda6fcbd5a346b21']
]
export async function verified(folder,digest){
  const root='studies/self-build/'+folder+'/packet/'
  const bytes=await readFile(root+'review.json')
  if(createHash('sha256').update(bytes).digest('hex')!==digest)throw Error('Changed proposal')
  const {review}=await verifyPacket(JSON.parse(bytes))
  if(proposalText(review)!==await readFile(root+'proposal.txt','utf8'))throw Error('Stale proposal')
  return review
}

const change=(text,key,next)=>{
  const parts=text.split(key)
  if(parts.length!==2)throw Error('Changed Projects source')
  return parts.join(next)
}

// Reuse the reviewed keyboard grammar. The extra F08 capability is a fixed
// hand-written implementation selected by the exact verified proposal.
// Neither proposal text nor imported model content is executed.
export async function successor(trial){
  if(!['return','shortcut'].includes(trial))throw Error('Unknown comparison')
  const mapping=await verified(...packets[0])
  const {bindings}=selectMapping(mapping,'2')
  const projects=await readFile('code/projects/Projects.tsx','utf8')
  const original=await readFile('code/projects/projects.css','utf8')
  const files=compile(bindings,projects,original)
  let code=files['Projects.tsx'],css=files['projects.css'].slice(original.length)
  if(trial==='return'){
    const next=await verified(...packets[1])
    if(next.brief.id!=='show-return-place')throw Error('Wrong subject')
    code="import {useReturnPlace} from '../observation/ReturnPlace.tsx'\n"+code
    code=change(code,'function Workspace({s,send,standalone}', 'function Workspace({s,send:dispatch,standalone}')
    code=change(code,'  if(!project.members.length)return', '  const {send,report}=useReturnPlace(project,dispatch)\n  if(!project.members.length)return')
    code=change(code,'      <Inspector s={s} send={send}/>','      <Inspector s={s} send={send}/>{standalone&&report}')
    css+='\n.return-reading{position:fixed;z-index:10;right:12px;bottom:12px;max-width:min(340px,90vw);background:var(--paper,#fff);box-shadow:0 4px 16px #10142b25;border-radius:10px}.return-reading section{padding:12px;overflow-wrap:anywhere}'
  }
  const dir=resolve('code/projects')
  const plugin={name:'local-successor',setup(b){
    b.onLoad({filter:/[\\/]projects[\\/]Projects\.tsx$/},()=>({contents:code,loader:'tsx',resolveDir:dir}))
    b.onResolve({filter:/^\.\/keys\.ts$/},args=>args.resolveDir===dir?{path:'keys.ts',namespace:'keyboard'}:undefined)
    b.onLoad({filter:/.*/,namespace:'keyboard'},()=>({contents:files['keys.ts'],loader:'ts',resolveDir:dir}))
  }}
  return {plugin,css}
}
