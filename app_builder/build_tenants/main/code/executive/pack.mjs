// Development-only packaging. The resulting commands use only Node built-ins.
import {build} from 'esbuild'
import {lstatSync,mkdirSync,readFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import catalogue from '../projects/starters/files.mjs'
import {checkKit,hash,json,projectTemplate,readJson,template,writeNew} from './files.mjs'

const main=fileURLToPath(new URL('../../',import.meta.url))
const briefs=join(main,'../../examples/briefs')
const registry={name:'catalogue',setup(bundler){
  bundler.onLoad({filter:/[\\/]projects[\\/]starters[\\/]files\.mjs$/},
    ()=>({loader:'json',contents:JSON.stringify(catalogue)}))
}}

// Keep the separately invoked adapter as its own entry. The tool server imports
// its read-only verifier. Its CLI must never run during a tool connection.
const adapter={name:'intake-verifier',setup(bundler){
  bundler.onResolve({filter:/^\.\.\/builder\.mjs$/},()=>({path:'./builder.mjs',external:true}))
}}

export async function pack(out){
  const {html,build:buildId}=template(join(main,'dist/index.html'))
  const kit={'index.html':html,'review.html':readFileSync(join(main,'dist/review.html')),
    'sidecar.html':readFileSync(join(main,'dist/sidecar.html')),
    'embed.html':projectTemplate(join(main,'dist/embed.html')).html}
  for(const name of ['review.json','receipt.json','ticket.md']){
    kit['embedding/'+name]=readFileSync(join(main,'../../examples/embedding',name))
  }
  const server=await build({absWorkingDir:main,entryPoints:['code/executive/mcp/server.mjs'],write:false,
    platform:'node',format:'esm',target:'node22.18',bundle:true,minify:true,legalComments:'inline',
    banner:{js:"import {createRequire} from 'node:module';const require=createRequire(import.meta.url);"},
    define:{MULTIVERSE_SEED:'true'},plugins:[adapter]})
  kit['mcp.mjs']=server.outputFiles[0].contents
  for(const name of ['proxy.mjs','builder.mjs']){
    const result=await build({absWorkingDir:main,entryPoints:['code/executive/'+name],write:false,
      platform:'node',format:'esm',target:'node22.18',bundle:true,minify:true,legalComments:'inline',
      define:{MULTIVERSE_SEED:'true'},plugins:[registry],external:['./pack.mjs']})
    kit[name]=result.outputFiles[0].contents
  }
  for(const name of ['SKILL.md','README.md'])kit[name]=readFileSync(join(main,'code/executive',name))
  const examples=readJson(join(briefs,'index.json'))
  const names=new Set(['index',...examples.flatMap(e=>e.previous?[e.file,e.previous]:[e.file])])
  for(const name of names){
    if(typeof name!=='string'||!/^[a-z0-9-]+$/.test(name))throw Error('Unexpected example name.')
    const path=join(briefs,name+'.json')
    if(!lstatSync(path).isFile())throw Error('Expected a regular example brief.')
    kit['briefs/'+name+'.json']=readFileSync(path)
  }
  const files=Object.fromEntries(Object.entries(kit).map(([file,data])=>[file,hash(data)]))
  const manifest=json({format:'multiverse.seed/1',build:buildId,files})
  mkdirSync(dirname(resolve(out)),{recursive:true,mode:0o700})
  const directory=writeNew(out,{...kit,'manifest.json':manifest})
  checkKit(directory)
  return {directory,build:buildId,manifest:hash(manifest)}
}
