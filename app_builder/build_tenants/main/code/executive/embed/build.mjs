// The generic resource has no selected packet. Only the reference host carries data.
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {hasExample} from '../../projects/starters/files.mjs'
import {verifyWorkspace} from '../project.ts'
import {examples} from '../mcp/demo.mjs'

async function bundle(entry,styles,font,example){
  const result=await build({entryPoints:['code/executive/embed/'+entry+'.tsx'],
    bundle:true,minify:true,write:false,jsx:'automatic',target:'es2022',legalComments:'inline',
    define:{'process.env.NODE_ENV':'"production"'}})
  const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
  const css=(await Promise.all(['style',...styles,'executive/embed/'+entry]
    .map(path=>readFile('code/'+path+'.css','utf8')))).join('\n')
  const id=createHash('sha256').update(script).update(css).update(font,'base64').digest('hex').slice(0,12)
  const data=example?'<script id="mv-demo" type="application/octet-stream">'+
    Buffer.from(JSON.stringify(example)).toString('base64')+'</script><script id="mv-project" type="application/octet-stream"></script>':
    ''
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="multiverse-build" content="${id}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none';${example?" frame-src 'self' about:;":''}">
<title>${example?'Local assistant host':'Review'} · Multiverse</title><link rel="icon" href="data:,">
<style>@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900;font-display:swap}${css}</style>
</head><body><div id="root"></div>${data}<script>${script}</script></body></html>`
}

export async function embeddedReview(font){
  const styles=['projects/projects','projects/play/style',
    'projects/feedback/style','projects/compare/style','simulation/ui/play','executive/ui/style','executive/map/style','executive/trace/style']
  const resource=await bundle('app',styles,font)
  await writeFile('dist/review.html',resource)
  // The review resource is independent. The demonstration host needs its full case.
  if(!['one-project/example.mjs','one-project/brief.json','one-project/alternatives.json',
    'embedding/review.json','embedding/receipt.json','embedding/ticket.md','continuation/brief.json',
    'briefs/index.json','briefs/oil.json','build-chain/rev-1/models.json','oil-app/models.json',
    'oil-app/project.json','workstreams/models.json'].every(hasExample))return
  const results=await examples()
  if(!results)return
  const {exampleProject}=await import('../../../../../examples/one-project/example.mjs')
  const html=await bundle('host',['executive/embed/projects'],font,{resource,results,example:await verifyWorkspace(await exampleProject())})
  await writeFile('dist/embed.html',html)
  return html
}
