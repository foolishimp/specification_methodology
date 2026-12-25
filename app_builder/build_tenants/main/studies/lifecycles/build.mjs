import {build} from 'esbuild'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dest=resolve('../../dist/multiverse-lab/lifecycles')
const dependencies=['@fontsource-variable/geist','react','react-dom','scheduler','lucide-react','zod']
const licenses=await Promise.all(dependencies.map(async name=>name+'\n'+await readFile('../../node_modules/'+name+'/LICENSE','utf8')))
const {outputFiles}=await build({entryPoints:['viewer.jsx'],bundle:true,write:false,minify:true,
  legalComments:'inline',format:'iife',jsx:'automatic',target:'es2022',define:{'process.env.NODE_ENV':'"production"'}})
const font=await readFile('../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')
const css=await readFile('style.css','utf8')
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; script-src &#39;unsafe-inline&#39;; font-src data:; img-src data:">'+
  '<title>Trade lifecycle · Multiverse</title><style>@font-face{font-family:Geist;font-weight:100 900;src:url(data:font/woff2;base64,'+font.toString('base64')+')}'+css+'</style>'+
  '<body><div id="app"></div><script>'+outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script></body></html>'
await mkdir(dest,{recursive:true})
await writeFile(dest+'/index.html',html)
await writeFile(dest+'/LICENSES.txt',licenses.join('\n\n'))
console.log(dest+'/index.html',html.length)
