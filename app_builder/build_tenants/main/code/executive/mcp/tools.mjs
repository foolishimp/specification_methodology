import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js'
import {getUiCapability,registerAppResource,registerAppTool,RESOURCE_MIME_TYPE} from '@modelcontextprotocol/ext-apps/server'
import {z} from 'zod'
import {Brief} from '../review.ts'
import {Ref,Item} from '../../projects/model.ts'
import {Correction} from '../history.ts'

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
function describe(data,partial){
  const b=data.packet.review.brief
  return message(data,[b.title+' · Revision '+b.revision,'Review '+data.id,
    'Request · '+b.request,'Interpretation · '+b.interpretation,'Intended outcome · '+b.outcome,
    ...b.feedback?['Feedback · '+b.feedback]:[],'Proposed change · '+b.proposal,
    ...(b.assumptions??[]).map(a=>'Assumption · '+a),
    ...b.constraints.map(c=>'Constraint · '+c),
    ...b.steps.map(s=>s.id+' · '+s.title+' · '+s.kind+' · '+s.owner),
    ...b.checks.map(c=>'Proposed check · '+c),
    ...b.questions.map(q=>'Open question · '+q),status(data.intake),
    partial?'Earlier ancestors missing. This review is readable. Open the full history to continue.':
      'Retain multiverse_history for this review to resume with all alternatives. Nothing was submitted.'].join('\n'))
}

export function reviewServer(session,html){
  const server=new McpServer({name:'multiverse',version:'1.0.0'})
  const reviewSelection=z.strictObject({expected:id.optional(),...session.project?{app:text.optional()}:{}})
  const cursor=reviewSelection.extend({step:text.nullable().optional()})
  if(session.project){
    server.registerTool('multiverse_project',{
      description:'List the project applications and exact source revisions with their consumers. Use the application ID to read one proposal.',
      inputSchema:z.strictObject({}),annotations:readOnly,
      outputSchema:z.strictObject({id:text,name:text,active:text.nullable(),
        applications:z.array(z.strictObject({id:text,title:text,revision:text,current:id})),
        sources:z.array(z.strictObject({id:text,revision:text,title:text,owner:text,explicit:z.boolean(),
          items:z.array(z.strictObject({id:text,title:text})),consumers:z.array(z.strictObject({app:text,id,revision:text}))}))})
    },()=>{
      const data=session.project()
      return message(data,[data.name+' · '+(data.active??'No active application'),
        ...data.applications.map(a=>a.title+' · '+a.id+' · '+a.revision+' · '+a.current),
        ...data.sources.map(m=>m.title+' · '+m.id+' · '+m.revision+' · '+m.consumers.length+' uses')].join('\n'))
    })
    const key=text.max(4096)
    const choice=z.strictObject({key,origin:Ref.nullable(),ref:Ref,title:text,label:text,
      problem:text.nullable(),direction:z.enum(['in','out','step']),
      kind:z.enum(['relation','input','evidence','step']),input:text.optional()})
    server.registerTool('multiverse_trace',{
      description:'Inspect one exact review without changing it. Start from a step ID or omit it for the application. '+
        'To continue, supply the same app, review, opening step and returned place. Optionally take one queue action or go back, '+
        'follow route keys in order, then preview sibling inspections with queue keys. Use the exact keys from choices.',
      annotations:readOnly,
      inputSchema:z.strictObject({app:text,expected:id,step:text.nullable().optional(),place:text.max(262144).optional(),
        action:z.enum(['next','cancel','back']).optional(),route:z.array(key).max(16).optional(),queue:z.array(key).max(8).optional()}),
      outputSchema:z.strictObject({id,app:text,revision:text,step:text.nullable(),selection:Ref.nullable(),item:Item.nullable(),
        choices:z.array(choice),queue:z.array(choice),place:text})
    },args=>{
      const data=session.trace(args)
      return message(data,[data.app+' · Revision '+data.revision+' · '+data.id,
        ...data.item?[data.item.title+' · '+JSON.stringify(data.selection),data.item.summary,
          ...data.item.evidence.map(e=>e.title+' · '+e.source+' · '+e.detail)]:['Application overview'],
        ...data.choices.map(c=>c.direction+' · '+c.label+' · '+c.title+' · '+JSON.stringify(c.ref)+
          (c.problem?' · '+c.problem:' · Key '+c.key)),
        'Queued inspections · '+data.queue.length+'. No work was submitted.'].join('\n'))
    })
    server.registerTool('multiverse_export',{
      description:'Return the entire project including all applications, branches, sources and pending notes. Optionally select a reopening point. No files are written.',
      inputSchema:cursor,annotations:readOnly,
      outputSchema:z.strictObject({format:z.literal('multiverse.project/2'),id:text,name:text,active:text.nullable(),
        applications:z.array(z.looseObject({current:id})),models:z.array(z.looseObject({id:text,revision:text}))})
    },args=>{
      const project=session.exportProject(args)
      return message(project,'Save all structured content for '+project.name+' to keep the whole project. No file was written.')
    })
  }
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
  server.registerTool('multiverse_history',{
    description:'Return a portable history for one proposal. Select an optional review ID and step. Keep structuredContent to resume after disconnect.',
    inputSchema:cursor,
    outputSchema:z.strictObject({format:z.literal('multiverse.history/1'),reviews:z.array(z.looseObject({id})),
      current:id,step:text.nullable(),pending:Correction.nullable()}),annotations:readOnly
  },args=>{
    const h=session.history(args)
    return message(h,['Selected '+h.current+' · '+(h.step??'whole proposal'),
      ...h.reviews.map(r=>r.brief.revision+' · '+r.id+(r.previous?' from '+r.previous:'')),
      ...h.pending?['Pending on '+h.pending.expected+' · '+(h.pending.step??'whole proposal'),h.pending.feedback]:[],
      'Save this history to continue in another session. It contains no Builder receipt.'].join('\n'))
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
      const handler=async args=>{
        const data=await action(args)
        return describe(data,data.packet.previous?.previous&&!session.complete(data.id))
      }
      if(apps)registerAppTool(server,name,{...config,_meta:{ui:{resourceUri:uri}}},handler)
      else server.registerTool(name,config,handler)
    }
    view('multiverse_review','Read the selected proposal. Supply a full review ID to reopen a proposal in this session.',
      reviewSelection,({expected,app})=>session.read(expected,app),readOnly)
    view('multiverse_propose','Propose one corrected step action or use step null to replace the whole proposal text. Keep multiverse_history before disconnecting.',
      z.strictObject({expected:id,step:text.nullable(),revision:text,feedback:text,action:text}),session.propose)
    if(session.project)view('multiverse_revise','Develop the current application into a flow or revise it. Give the current review digest and full proposed brief including feedback. Keep the original request and open questions.',
      z.strictObject({expected:id,brief:Brief}),session.revise)
    view('multiverse_create','Prepare a new proposal in memory. Empty steps are allowed. Cite only sources from the selected project or review.',
      z.strictObject({brief:Brief}),session.create)
  }
  return server
}
