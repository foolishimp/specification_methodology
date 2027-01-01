// Build-time only. Obtain the display inputs through the same SDK as a host.
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {InMemoryTransport} from '@modelcontextprotocol/sdk/inMemory.js'
import {RESOURCE_MIME_TYPE} from '@modelcontextprotocol/ext-apps/server'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
import {readJson} from '../files.mjs'
import {makeReview} from '../review.ts'
import {starters} from '../../projects/starters/catalogue.ts'
import {hasExample} from '../../projects/starters/files.mjs'
import {sample,session} from './session.mjs'
import {reviewServer,uri} from './tools.mjs'

async function result(data){
  const [a,b]=InMemoryTransport.createLinkedPair()
  const server=reviewServer(data,()=>readFileSync(new URL('../../../dist/review.html',import.meta.url),'utf8'))
  const client=new Client({name:'local-review',version:'1.0.0'},
    {capabilities:{extensions:{'io.modelcontextprotocol/ui':{mimeTypes:[RESOURCE_MIME_TYPE]}}}})
  try{
    await server.connect(a)
    await client.connect(b)
    const {tools}=await client.listTools()
    const tool=tools.find(t=>t.name==='multiverse_review')
    if(tool?._meta?.ui?.resourceUri!==uri)throw Error('Review view was not negotiated.')
    const result=await client.callTool({name:tool.name,arguments:{}})
    if(result.isError)throw Error('Review was refused.')
    return result
  }finally{
    await client.close()
    await server.close()
  }
}

export async function examples(){
  const root=new URL('../../../../../examples/',import.meta.url)
  const index=readJson(new URL('briefs/index.json',root))
  const entry=index.find(e=>!e.previous)
  const design=entry&&starters.find(s=>s.key===entry.starter)?.data
  if(!design)return
  const {file}=entry
  if(!/^[a-z0-9-]+$/.test(file))throw Error('Expected a registered brief.')
  if(!hasExample('briefs/'+file+'.json'))return
  const original=await sample(fileURLToPath(new URL('embedding/',root)))
  async function proposal(path,models){
    const review=await makeReview(readJson(new URL(path,root)),models)
    return result(await session({review,previous:null}))
  }
  // The recorded continuation predates the current publication.
  return Promise.all([result(original),
    proposal('briefs/'+file+'.json',design.models),
    proposal('continuation/brief.json',readJson(new URL('build-chain/rev-1/models.json',root)))])
}
