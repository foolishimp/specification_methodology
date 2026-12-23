// The generic resource has no selected packet. Only the reference host carries data.
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {exampleProject} from '../../../../../examples/one-project/example.mjs'
import {verifyWorkspace} from '../project.ts'
import {examples} from '../mcp/demo.mjs'

async function bundle(entry,styles,font,example){
  const sidecar=entry==='sidecar'
  const result=await build({entryPoints:[sidecar?'code/executive/sidecar/view.tsx':'code/executive/embed/'+entry+'.tsx'],
    bundle:true,minify:true,write:false,jsx:'automatic',target:'es2022',legalComments:'inline',
    define:{'process.env.NODE_ENV':'"production"'}})
  const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
  const css=(await Promise.all(['style',...styles,sidecar?'executive/sidecar/style':'executive/embed/'+entry]
    .map(path=>readFile('code/'+path+'.css','utf8')))).join('\n')
  // Ship only the public example. Preserve its exact file bytes for pinned pairing.
  const sample=sidecar?await readFile('../../examples/self-evolution/challenge-project.json','base64'):''
  const id=createHash('sha256').update(script).update(css).update(font,'base64').update(sample).digest('hex').slice(0,12)
  const data=example?'<script id="mv-demo" type="application/octet-stream">'+
    Buffer.from(JSON.stringify(example)).toString('base64')+'</script><script id="mv-project" type="application/octet-stream"></script>':
    sidecar?'<script id="mv-challenge" type="application/octet-stream">'+sample+'</script>':''
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="multiverse-build" content="${id}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none';${example?" frame-src 'self' about:;":sidecar?" connect-src 'self';":''}">
<title>${example?'Local assistant host':sidecar?'Sidecar':'Review'} · Multiverse</title><link rel="icon" href="data:,">
<style>@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900;font-display:swap}${css}</style>
</head><body><div id="root"></div>${data}<script>${script}</script></body></html>`
}

export async function embeddedReview(font){
  const styles=['projects/projects','projects/play/style',
    'projects/feedback/style','projects/compare/style','executive/ui/style','executive/map/style','executive/trace/style']
  const resource=await bundle('app',styles,font)
  await writeFile('dist/sidecar.html',await bundle('sidecar',styles,font))
  await writeFile('dist/review.html',resource)
  const html=await bundle('host',['executive/embed/projects'],font,{resource,results:await examples(),example:await verifyWorkspace(await exampleProject())})
  await writeFile('dist/embed.html',html)
  return html
}
