import {createHash} from 'node:crypto'
import {existsSync,lstatSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {proposalText,verifyPacket} from './review.ts'
import {startHistory,verifyHistory} from './history.ts'
import {projectIndex,verifyWorkspace} from './project.ts'

export const json=value=>JSON.stringify(value,null,2)+'\n'
export const hash=value=>createHash('sha256').update(value).digest('hex')
export const readJson=path=>JSON.parse(readFileSync(path,'utf8'))
const marker='<script id="mv-review" type="application/octet-stream"></script>'

const projectMarker='<script id="mv-project" type="application/octet-stream"></script>'
export function template(path,slot=marker){
  const html=readFileSync(path,'utf8')
  const build=html.match(/<meta name="multiverse-build" content="([0-9a-f]{12})">/)?.[1]
  if(!build||html.split(slot).length!==2||html.includes('<meta name="stdo-handoff"')||!html.includes("default-src 'none'"))
    throw Error('Expected a disconnected Multiverse template with one empty marker.')
  return {html,build}
}

export function projectTemplate(path){
  const page=template(path,projectMarker)
  if(page.html.split('id="mv-project"').length!==2)throw Error('Ambiguous project payload.')
  return page
}

// Exclusivity applies even when repeating a command after a lost response.
// Recovery uses the retained packet and a fresh destination.
export function writeNew(out,files){
  const dir=resolve(out)
  mkdirSync(dir,{mode:0o700})
  try{
    for(const [name,value] of Object.entries(files)){
      const path=join(dir,name)
      if(name.includes('/'))mkdirSync(dirname(path),{recursive:true,mode:0o700})
      writeFileSync(path,value,{flag:'wx',mode:0o600})
      if(!readFileSync(path).equals(Buffer.from(value)))throw Error('Readback mismatch at '+name)
    }
  }catch(e){
    throw Error('Incomplete output. Inspect '+dir+' and use a fresh destination. '+e.message)
  }
  return dir
}

const encode=packet=>Buffer.from(JSON.stringify(packet)).toString('base64')
export function present({workspace,projectSha256},out,source){
  const {html,build}=projectTemplate(source)
  const payload=projectMarker.replace('</script>',encode(workspace)+'</script>')
  const page=html.replace(projectMarker,()=>payload)
  const directory=writeNew(out,{'index.html':page})
  return {directory,page:pathToFileURL(join(directory,'index.html')).href,build,projectSha256,htmlSha256:hash(page)}
}
function records(packet){
  const {review}=packet
  return {'review.json':json(packet),'brief.json':json(review.brief),'models.json':json(review.models),
    'project.json':json(review.project),'proposal.txt':proposalText(review)}
}
export function render(packet,out,source,history){
  const {html,build}=template(source)
  const page=html.replace(marker,()=>marker.replace('</script>',encode(packet)+'</script>'))
  const body=history&&json(history)
  const dir=writeNew(out,{...records(packet),'index.html':page,...body?{'history.json':body}:{}})
  return {id:packet.review.id,revision:packet.review.brief.revision,build,directory:dir,
    ...body?{history:join(dir,'history.json'),historySha256:hash(body)}:{limitation:'Earlier ancestors missing. Keep the original history.'},
    packet:join(dir,'review.json'),page:pathToFileURL(join(dir,'index.html')).href}
}

// The raw digest covers draft, cursor and siblings too. Check the same bytes we parse.
function checkedFile(path,name,expected){
  const body=readFileSync(lstatSync(path).isDirectory()?join(path,name):path)
  const digest=hash(body)
  if(expected!==undefined&&expected!==digest)throw Error('The file changed. Reopen it before correcting.')
  return {digest,value:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(body))}
}
export async function readHistory(path,expected){
  const {digest,value}=checkedFile(path,'history.json',expected)
  return {history:await verifyHistory(value),historySha256:digest}
}
export async function readApplication(path){
  const {value}=checkedFile(path,'history.json')
  return value?.format==='multiverse.history/1'?verifyHistory(value):startHistory(value)
}
export async function readProject(path,expected){
  const {digest,value}=checkedFile(path,'project.json',expected)
  return {workspace:await verifyWorkspace(value),projectSha256:digest}
}
export async function writeProject(out,workspace){
  const verified=await verifyWorkspace(workspace)
  const body=json(verified)
  const dir=writeNew(out,{'project.json':body})
  return {project:join(dir,'project.json'),projectSha256:hash(body),workspace:projectIndex(verified)}
}

// Only a supplied directory opts in to its history. An explicitly named
// packet never lets us discover other reviews in neighbouring files.
export async function knownHistory(path,packet){
  if(lstatSync(path).isDirectory()&&existsSync(join(path,'history.json'))){
    const {history}=await readHistory(path)
    if(history.current!==packet.review.id)throw Error('The history and packet name different reviews.')
    return history
  }
  return packet.previous?.previous?undefined:startHistory(packet)
}

export async function readPacket(path,expected){
  const dir=lstatSync(path).isDirectory()
  const packet=await verifyPacket(readJson(dir?join(path,'review.json'):path))
  if(expected!==undefined&&packet.review.id!==expected)throw Error('Expected review ID does not match. Reopen the intended revision.')
  if(dir){
    for(const [name,value] of Object.entries(records(packet))){
      if(readFileSync(join(path,name),'utf8')!==value)throw Error('Changed review output '+name)
    }
    const page=readFileSync(join(path,'index.html'),'utf8')
    if(!page.includes(marker.replace('</script>',encode(packet)+'</script>')))throw Error('Changed review payload in index.html.')
  }
  return packet
}

export function checkKit(root){
  const manifest=readJson(join(root,'manifest.json'))
  if(manifest.format!=='multiverse.seed/1'||!['proxy.mjs','index.html','builder.mjs','SKILL.md','mcp.mjs','review.html','sidecar.html','embed.html','embedding/review.json','embedding/receipt.json','embedding/ticket.md'].every(f=>manifest.files?.[f]))
    throw Error('Incomplete seed manifest.')
  for(const [file,digest] of Object.entries(manifest.files)){
    const path=join(root,file)
    if(!/^(?:(?:briefs|embedding)\/)?[a-zA-Z0-9_-]+\.[a-z]+$/.test(file)||!lstatSync(path).isFile()||hash(readFileSync(path))!==digest)
      throw Error('Seed content changed at '+file)
  }
  if(template(join(root,'index.html')).build!==manifest.build)throw Error('Changed seed identity.')
  return manifest
}
