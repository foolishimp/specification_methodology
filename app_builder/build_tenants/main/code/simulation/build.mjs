import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'

export async function playPage(font){
  const result=await build({entryPoints:['code/simulation/ui/entry.tsx'],bundle:true,minify:true,write:false,
    jsx:'automatic',target:'es2022',legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}})
  const css=await readFile(new URL('./ui/play.css',import.meta.url),'utf8')
  const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<title>Multiverse Play</title><link rel="icon" href="data:,">
<style>@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900}
body{margin:0;background:#0a131e}${css}</style></head>
<body><main id="root"></main><script>${script}</script></body></html>`
}
