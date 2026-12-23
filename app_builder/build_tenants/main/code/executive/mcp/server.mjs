import {readFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js'
import {checkKit} from '../files.mjs'
import {sample,selected} from './session.mjs'
import {reviewServer} from './tools.mjs'
import {sidecarServer} from '../sidecar/server.mjs'

const root=dirname(fileURLToPath(import.meta.url))
const frozen=typeof MULTIVERSE_SEED!=='undefined'&&MULTIVERSE_SEED
try{
  const {values,tokens}=parseArgs({tokens:true,options:{sidecar:{type:'boolean'},port:{type:'string'},sample:{type:'boolean'},packet:{type:'string'},
    project:{type:'string'},'expect-project':{type:'string'},app:{type:'string'},
    history:{type:'string'},'expect-history':{type:'string'},expect:{type:'string'},receipt:{type:'string'},ticket:{type:'string'}}})
  if(tokens.length!==Object.keys(values).length||values.sample&&tokens.length!==1||
    Object.values(values).some(value=>!value))throw Error('Ambiguous launch selection.')
  if(frozen)checkKit(root)
  const page=name=>readFileSync(join(root,frozen?'':'../../../dist',name+'.html'),'utf8')
  if(values.sidecar){
    if(Object.keys(values).some(k=>!['sidecar','expect-project','port'].includes(k)))throw Error('Choose one mode.')
    const port=Number(values.port??0)
    if(values.port&&(!/^[1-9]\d{0,4}$/.test(values.port)||port<1024||port>65535))throw Error('Invalid port.')
    const server=await sidecarServer(page('sidecar'),values['expect-project'],port)
    await server.connect(new StdioServerTransport())
  }else{
    if(values.port)throw Error('Port requires sidecar.')
    const session=values.sample?await sample(join(root,frozen?'embedding':'../../../../../examples/embedding')):
      await selected(values)
    await reviewServer(session,()=>page('review')).connect(new StdioServerTransport())
  }
}catch{
  console.error('Cannot verify the selected review, evidence or kit. Use --sidecar [--port 1024..65535] [--expect-project SHA256] alone, --sample, --packet FILE, --history FILE [--expect-history SHA256] or --project FILE [--expect-project SHA256] [--app ID]. Optional --expect ID and --receipt FILE --ticket FILE.')
  process.exitCode=1
}
