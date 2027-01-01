import {checkEvidence} from './simulation/inspection/check.mjs'
import {checkHandover} from './simulation/handover/check.mjs'
import {checkStacks} from './simulation/stacks/check.mjs'
import {checkDelivery} from './simulation/delivery/check.mjs'
import {checkPins} from './simulation/check-pins.mjs'
import {build} from 'esbuild'
import starters,{hasExample,tradeAvailable} from './projects/starters/files.mjs'
import {examplesPlugin} from './projects/starters/bundle.mjs'
import {pageTitle,productName} from './brand.ts'
import {mkdir, lstat, readFile, writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
// Include only registered data. The native file reader never runs in the page.
async function example(name){
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name))throw Error('Invalid example name')
  const path='../../examples/briefs/'+name+'.json'
  if(!(await lstat(path)).isFile())throw Error('A review example must be a regular file.')
  return JSON.parse(await readFile(path,'utf8'))
}
const index=hasExample('briefs/index.json')?await example('index'):[]
const briefs=await Promise.all(index.filter(({starter,file,previous})=>
  starters.some(s=>s.key===starter)&&hasExample('briefs/'+file+'.json')&&
    (!previous||hasExample('briefs/'+previous+'.json'))).map(async({starter,file,previous})=>({
  starter,brief:await example(file),previous:previous&&await example(previous)
})))
const examples=examplesPlugin()
checkPins()
checkDelivery()
checkHandover()
checkStacks()
checkEvidence()
const trial=process.argv.find(a=>a.startsWith('--compare='))?.slice(10)
if(trial&&process.argv.includes('--serve'))throw Error('Comparisons are offline only')
const candidate=trial?await (await import('./observation/successor.mjs')).successor(trial):null
const files=await build({plugins:candidate?[examples,candidate.plugin]:[examples],entryPoints:['code/browser.tsx'],bundle:true,minify:true,write:false,jsx:'automatic',target:'es2022',legalComments:'inline',define:{__REVIEW_EXAMPLES__:JSON.stringify(briefs),'process.env.NODE_ENV':'"production"'}})
const font=await readFile('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2','base64')
const css=(await Promise.all(['code/style.css','code/stack.css','code/explorer.css','code/canvas.css','code/timeline.css',
  'code/world.css','code/world-host.css','code/projects/projects.css','code/projects/starters/style.css',
  'code/projects/trail/style.css','code/projects/feedback/style.css','code/projects/play/style.css',
  'code/projects/play/scenario-run.css','code/projects/compare/style.css','code/executive/ui/style.css','code/executive/map/style.css','code/executive/trace/style.css','code/executive/sidecar/style.css','code/simulation/ui/play.css'].map(path=>readFile(path,'utf8')))).join('\n')+(candidate?.css??'')
const buildId=createHash('sha256').update(files.outputFiles[0].contents).update(css).update(font,'base64').digest('hex').slice(0,12)
const html=`<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="multiverse-build" content="${buildId}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<title>${pageTitle('World Builder')}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%23644ae2'/%3E%3Cpath d='M5 12 16 6 27 12 16 18ZM5 17 16 23 27 17M5 22 16 28 27 22' stroke='white' fill='none' stroke-width='2'/%3E%3C/svg%3E">
<style>@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900;font-display:swap}${css}</style>
</head><body><div id="root"></div><script id="mv-review" type="application/octet-stream"></script><script>${files.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`
const serve=process.argv.includes('--serve')
const sandbox=serve&&process.env.STDO_G7_SANDBOX
let embed,play,canvas,trade,offline=html
if(candidate){
  await mkdir('dist',{recursive:true})
  await writeFile('dist/'+trial+'.html',html)
  console.log('Local comparison',trial,buildId)
}else if(!sandbox){
  await mkdir('dist',{recursive:true})
  const {buildPage}=await import('../studies/world-canvas/build.mjs')
  if(tradeAvailable){
    const projectPlay=await import('../studies/project-play/build.mjs')
    trade=await readFile(await projectPlay.buildPage(),'utf8')
  }
  canvas=await readFile(await buildPage(),'utf8')
  const restricted=serve&&process.argv.includes('--withhold-comparison')
  const program=restricted||!tradeAvailable?'':await (await import('./observation/build.mjs')).receiptProgram()
  offline=html.replace('<head>','<head><meta name="mv-canvas" content="available">')
    .replace('<body>',()=>'<body><script>'+program.replace(/<\/script/gi,'<\\/script')+'</script>')
  if(restricted){
    const hold=body=>body.replace('<head>','<head><meta name="mv-withhold-comparison" content="true">')
    offline=hold(offline)
    canvas=hold(canvas)
  }
  const {playPage}=await import('./simulation/build.mjs')
  play=await playPage(font)
  await writeFile('dist/play.html',play)
  // One application bundle. The launch profile adds the public example and
  // permits same-origin session messages only on the private loopback page.
  const sample=hasExample('self-evolution/challenge-project.json')?
    await readFile('../../examples/self-evolution/challenge-project.json','base64'):null
  const workspace=html.replace('<head>','<head><meta name="mv-surface" content="browser">')
    .replace("form-action 'none'", "form-action 'none'; connect-src 'self';")
    .replace('<div id="root"></div>',sample?'<div id="root"></div><script id="mv-challenge" type="application/octet-stream">'+sample+'</script>':'<div id="root"></div>')
  await writeFile('dist/sidecar.html',workspace)
  const {embeddedReview}=await import('./executive/embed/build.mjs')
  embed=await embeddedReview(font)
  if(embed)offline=offline.replace('<head>','<head><meta name="mv-assistant" content="available">')
  if(!restricted)await writeFile('dist/index.html',offline)
  console.log('Built offline application in dist/index.html and simulation in dist/play.html')
}
if(serve){
  const port=Number(process.env.PORT||4184)
  const handoff=sandbox&&(await import('./bridge.mjs')).openSandbox(process.env.STDO_PREFIX,sandbox)
  const page=handoff?html.replace('<head>','<head><meta name="stdo-handoff" content="sandbox">')
    .replace("default-src 'none';","default-src 'none'; connect-src 'self';"):offline
  const server=createServer({requestTimeout:8000,headersTimeout:8000},async(req,res)=>{
    const host='127.0.0.1:'+server.address().port
    const origin='http://'+host
    const reject=status=>res.writeHead(status,{Connection:'close'}).end()
    const post=req.method==='POST'
    if(req.headersDistinct.host?.length!==1||req.headers.host!==host||
      ((post||req.headers.origin!==undefined)&&req.headers.origin!==origin)) return reject(403)
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('X-Content-Type-Options','nosniff')
    if(req.method==='GET'&&(req.url==='/'||req.url==='/index.html')){
      return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page)
    }
    if(trade&&req.method==='GET'&&req.url==='/play')
      return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(trade)
    if(canvas&&req.method==='GET'&&req.url==='/canvas.html')
      return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(canvas)
    if(play&&req.method==='GET'&&req.url==='/play.html'){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
      return res.end(play)
    }
    if(embed&&req.method==='GET'&&req.url==='/embed.html'){
      return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(embed)
    }
    if(!handoff||req.url!=='/api/handoff') return reject(404)
    if(!post) return reject(405)
    if(req.headersDistinct['content-type']?.length!==1||!/^application\/json(?:; *charset=utf-8)?$/i.test(req.headers['content-type'])||
       req.headers['content-encoding']) return reject(415)
    const size=Number(req.headers['content-length'])
    if(!Number.isInteger(size)||size<1||size>16384) return reject(413)
    let data
    try{
      const chunks=[]
      for await(const chunk of req) chunks.push(chunk)
      data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))
    }catch{return reject(400)}
    try{
      const receipt=handoff(data)
      res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'}).end(JSON.stringify(receipt))
    }catch{return reject(500)}
  })
  server.listen(port,'127.0.0.1',()=>console.log(productName+' at http://127.0.0.1:'+server.address().port+'/'))
}
