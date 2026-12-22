import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js'
import {getUiCapability,registerAppResource,registerAppTool,RESOURCE_MIME_TYPE} from '@modelcontextprotocol/ext-apps/server'
import {z} from 'zod'
import {Brief} from '../review.ts'

export const uri='ui://multiverse/review.html'
const id=z.string().regex(/^[0-9a-f]{64}$/)
const text=z.string().regex(/\S/)
const intake=z.strictObject({status:z.enum(['observed','unavailable']),review:id,revision:text,
  ticket:z.strictObject({path:text,sha256:id,lane:z.literal('backlog')}).optional()})
const output=z.strictObject({id,packet:z.object({review:z.looseObject({id}),previous:z.looseObject({id}).nullable()}),intake})
const detail=z.strictObject({id,revision:text,step:Brief.shape.steps.element,sourceDetails:z.array(z.object({
  ref:z.object({model:text,revision:text,item:text}),owner:text,title:text,summary:text,basis:text,
  evidence:z.array(z.object({title:text,source:text,detail:text}))
}))})
const readOnly={readOnlyHint:true,destructiveHint:false,openWorldHint:false}
const draft={...readOnly,readOnlyHint:false}
const message=(structuredContent,text)=>({structuredContent,content:[{type:'text',text}]})

function status(observation){
  return observation.ticket?'Observed in the backlog · '+observation.ticket.path+
    '\nTicket SHA-256 '+observation.ticket.sha256+'\nThis observation establishes intake only.':
    'No verified Builder record for this revision.'
}
function describe(data){
  const b=data.packet.review.brief
  return message(data,[b.title+' · Revision '+b.revision,'Review '+data.id,
    'Request · '+b.request,'Interpretation · '+b.interpretation,'Intended outcome · '+b.outcome,
    ...b.feedback?['Feedback · '+b.feedback]:[],'Proposed change · '+b.proposal,
    ...(b.assumptions??[]).map(a=>'Assumption · '+a),
    ...b.constraints.map(c=>'Constraint · '+c),
    ...b.steps.map(s=>s.id+' · '+s.title+' · '+s.kind+' · '+s.owner),
    ...b.checks.map(c=>'Proposed check · '+c),
    ...b.questions.map(q=>'Open question · '+q),status(data.intake),
    'Keep the returned packet to reopen this exact review. Nothing was submitted.'].join('\n'))
}

export function reviewServer(session,html){
  const server=new McpServer({name:'multiverse',version:'1.0.0'})
  server.registerTool('multiverse_step',{
    description:'Read one proposed step by ID and inspect the exact evidence it cites.',
    inputSchema:z.strictObject({expected:id,step:text}),outputSchema:detail,annotations:readOnly
  },args=>{
    const data=session.step(args)
    return message(data,[data.step.title+' · '+data.step.owner,data.step.action,
      ...data.sourceDetails.flatMap(s=>[s.title+' · '+JSON.stringify(s.ref),s.summary,
        ...s.evidence.map(e=>e.title+' · '+e.source+' · '+e.detail)])].join('\n'))
  })
  server.registerTool('multiverse_builder_status',{
    description:'Check the retained backlog observation for this exact review. Does not contact Builder.',
    inputSchema:z.strictObject({expected:id}),outputSchema:intake,annotations:readOnly
  },({expected})=>{
    const observation=session.read(expected).intake
    return message(observation,status(observation))
  })
  const meta={ui:{csp:{connectDomains:[],resourceDomains:[]}}}
  const resource=registerAppResource(server,'Multiverse review',uri,{_meta:meta},async()=>({
    contents:[{uri,mimeType:RESOURCE_MIME_TYPE,text:html(),_meta:meta}]
  }))
  resource.disable()
  server.server.oninitialized=()=>{
    const apps=getUiCapability(server.server.getClientCapabilities())?.mimeTypes?.includes(RESOURCE_MIME_TYPE)
    if(apps)resource.enable()
    function view(name,description,inputSchema,action,annotations=draft){
      const config={description,inputSchema,outputSchema:output,annotations}
      const handler=async args=>describe(await action(args))
      if(apps)registerAppTool(server,name,{...config,_meta:{ui:{resourceUri:uri}}},handler)
      else server.registerTool(name,config,handler)
    }
    view('multiverse_review','Read the selected proposal. Supply a full review ID to reopen a proposal in this session.',
      z.strictObject({expected:id.optional()}),({expected})=>session.read(expected),readOnly)
    view('multiverse_propose','Propose a new revision with one corrected action. Retain the returned packet before disconnecting.',
      z.strictObject({expected:id,step:text,revision:text,feedback:text,action:text}),session.propose)
    view('multiverse_create','Prepare a new proposal in memory. Empty steps are allowed. Only sources from the selected review are available.',
      z.strictObject({brief:Brief}),session.create)
  }
  return server
}
