// A read-only client of the same live observation process as the browser.
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js'
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js'
import {request} from './reader.mjs'

const base=process.env.MULTIVERSE_WINDOW_URL
if(!/^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}\/[a-f0-9]{40}\/$/.test(base))
  throw Error('Provide this trial’s private loopback URL via MULTIVERSE_WINDOW_URL')
const server=new McpServer({name:'multiverse-window-study',version:'0.1.0'})
server.registerTool('read_view',{
  description:'Read an STDO / Builder observation. Choose original or omission and world, links, trace or find. Pages start at zero. World uses centre x,y and width w, height h.',
  inputSchema:request,
  annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}
},async question=>{
  try{
    const response=await fetch(base+'read?'+encodeURIComponent(JSON.stringify(question)),{redirect:'error',signal:AbortSignal.timeout(3000)})
    if(!response.ok)throw Error()
    return {content:[{type:'text',text:await response.text()}]}
  }catch{return {isError:true,content:[{type:'text',text:'Observation unavailable'}]}}
})
await server.connect(new StdioServerTransport())
