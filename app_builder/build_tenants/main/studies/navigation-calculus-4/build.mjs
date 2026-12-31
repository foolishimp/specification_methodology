import { build } from 'esbuild'
import { mkdir,readFile,writeFile } from 'node:fs/promises'
import { fileURLToPath,pathToFileURL } from 'node:url'
import { join,resolve } from 'node:path'
import { catalogue,sha } from './catalogue.mjs'

const dir=fileURLToPath(new URL('.',import.meta.url))
export const destination=resolve(dir,'../../dist/multiverse-lab/navigation-calculus-4')
export async function buildPage(target=destination) {
  const data=catalogue()
  const files=resolve(dir,'../../node_modules')
  const font=await readFile(join(files,'@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'),'base64')
  const licenses=await Promise.all(['zod','react','react-dom','scheduler','lucide-react','@fontsource-variable/geist'].map(async p=>p+'\n'+await readFile(join(files,p,'LICENSE'),'utf8')))
  const css=await readFile(join(dir,'style.css'),'utf8')
  const result=await bundle(data,'app.jsx','browser')
  const included=Object.values(result.metafile.outputs).flatMap(x=>Object.entries(x.inputs))
  for(const file of ['model.ts','state.ts']){
    if(!included.some(([path,meta])=>path.endsWith('code/projects/'+file)&&meta.bytesInOutput>0))
      throw Error('Missing Product implementation '+file)
  }
  const js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
  const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; base-uri 'none'">
<title>Multiverse · Navigation lab</title>
<style>@font-face{font-family:Geist;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${font})}${css}</style>
</head><body><div id="app"></div><script>${js}</script></body></html>
<!--${licenses.join('\n').replaceAll('--','—')}-->`
  const page=join(target,'index.html')
  await mkdir(target,{recursive:true})
  await writeFile(page,html)
  await writeFile(join(target,'dataset.json'),JSON.stringify(data,null,2))
  console.log('Page',sha(html),'\nDataset',data.revision,'\n'+page)
  return page
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await buildPage()

export function bundle(data,entry,platform) {
  return build({absWorkingDir:dir,tsconfig:resolve(dir,'../../tsconfig.json'),entryPoints:[entry],platform,bundle:true,write:false,metafile:true,
    jsx:'automatic',minify:true,target:'es2022',legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'},
    plugins:[{name:'static-study',setup(b){
      b.onResolve({filter:/^study:catalogue$/},()=>({path:'catalogue',namespace:'data'}))
      b.onLoad({filter:/.*/,namespace:'data'},()=>({loader:'json',contents:JSON.stringify(data)}))
    }}]})
}
