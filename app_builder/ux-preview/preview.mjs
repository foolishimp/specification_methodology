import {build} from 'esbuild'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const files=await build({entryPoints:['src/browser.tsx'],bundle:true,minify:true,write:false,jsx:'automatic',target:'es2022',legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}})
const font=await readFile('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2','base64')
const css=await readFile('src/style.css','utf8')
const html=`<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<title>World Model Manager · STDO</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%23644ae2'/%3E%3Cpath d='M5 12 16 6 27 12 16 18ZM5 17 16 23 27 17M5 22 16 28 27 22' stroke='white' fill='none' stroke-width='2'/%3E%3C/svg%3E">
<style>@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900;font-display:swap}${css}</style>
</head><body><div id="root"></div><script>${files.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html',html)
console.log('Built offline preview in dist/index.html')
if(process.argv.includes('--serve')){
  const port=Number(process.env.PORT||4176)
  createServer((req,res)=>{
    if(req.url!=='/'&&req.url!=='/index.html'){res.writeHead(404).end();return}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY'})
    res.end(html)
  }).listen(port,'127.0.0.1',()=>console.log('STDO preview at http://127.0.0.1:'+port+'/'))
}
