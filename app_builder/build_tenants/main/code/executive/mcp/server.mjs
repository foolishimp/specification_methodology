import {readFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js'
import {checkKit} from '../files.mjs'
import {sample,selected} from './session.mjs'
import {reviewServer} from './tools.mjs'

const root=dirname(fileURLToPath(import.meta.url))
const frozen=typeof MULTIVERSE_SEED!=='undefined'&&MULTIVERSE_SEED
try{
  const {values,tokens}=parseArgs({tokens:true,options:{sample:{type:'boolean'},packet:{type:'string'},
    project:{type:'string'},'expect-project':{type:'string'},app:{type:'string'},
    history:{type:'string'},'expect-history':{type:'string'},expect:{type:'string'},receipt:{type:'string'},ticket:{type:'string'}}})
  if(tokens.length!==Object.keys(values).length||values.sample&&tokens.length!==1||
    Object.values(values).some(value=>!value))throw Error('Ambiguous launch selection.')
  if(frozen)checkKit(root)
  const session=values.sample?await sample(join(root,frozen?'embedding':'../../../../../examples/embedding')):
    await selected(values)
  const html=join(root,frozen?'review.html':'../../../dist/review.html')
  await reviewServer(session,()=>readFileSync(html,'utf8')).connect(new StdioServerTransport())
}catch{
  console.error('Cannot verify the selected review, evidence or kit. Use --sample, --packet FILE, --history FILE [--expect-history SHA256] or --project FILE [--expect-project SHA256] [--app ID]. Optional --expect ID and --receipt FILE --ticket FILE.')
  process.exitCode=1
}
