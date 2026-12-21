import {z} from 'zod'

// Files supply data only. The caller installs the available model revisions.
export const Kind=z.string().max(120).regex(/^[a-z][a-z0-9-]*@[1-9]\d*\/[a-z][a-z0-9-]*$/)
export type Kind=string
export const Basis=z.enum(['observed','assumed','unknown'])
export type Basis=z.infer<typeof Basis>
const label=z.string().max(120)
const id=label.refine(s=>s.length>0&&s.trim()===s)
const text=z.string().max(1200)
const references=z.array(label).max(8)
export const WorldNode=z.strictObject({
  id,kind:Kind,name:label,claim:text,source:text,basis:Basis,at:z.string().max(40),inputs:references,
  x:z.number(),y:z.number(),params:z.record(z.string().regex(/^[a-z][a-zA-Z0-9]*$/),z.string().max(16000))
})
export type WorldNode=z.infer<typeof WorldNode>
export const WorldShape=z.strictObject({
  format:z.literal('world/2'),id,name:label,purpose:text,nodes:z.array(WorldNode).max(64),
  links:z.array(z.strictObject({from:id,to:id,verb:label})).max(128),outputs:z.array(id).max(64)
})
export type World=z.infer<typeof WorldShape>
export const WorldStep=z.strictObject({
  id,name:label,kind:Kind,inputs:references,at:z.string().max(40),
  status:z.enum(['ok','blocked','waiting','unknown']),value:z.string().max(2400),detail:z.string().max(4096)
})
export type WorldStep=z.infer<typeof WorldStep>
export const TraceShape=z.strictObject({
  format:z.literal('trace/2'),steps:z.array(WorldStep).max(64),issues:z.array(z.string().max(4500)).max(132),ok:z.boolean()
})
export type WorldTrace=z.infer<typeof TraceShape>
export function emptyWorld(id='world'):World{
  return {format:'world/2',id,name:'Untitled world',purpose:'',nodes:[],links:[],outputs:[]}
}
export const validDay=(d:string)=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d

export type Field={key:string,label:string,type:'text'|'decimal'|'date'|'textarea'|'select',
  options?:{value:string,label:string}[],maxLength?:number,placeholder?:string,initial?:string}
export type Port={label:string,kind:Kind}
type Raw=number|bigint|string
type Result=Pick<WorldStep,'status'|'value'|'detail'>&{raw?:Raw,unit?:string}
export type Input={node:WorldNode,step:WorldStep,raw:Raw,unit:string}
export const ok=(value:string,detail:string,raw:Raw=value,unit?:string):Result=>({status:'ok',value,detail,raw,unit})
export const block=(detail:string,value='Blocked'):Result=>({status:'blocked',value,detail})
export type Operation={
  label:string,icon:'record'|'measure'|'clock'|'grid'|'person'|'operation'|'shield',
  meaning:string,constraints:string,unit:string,comparison?:string,help?:string,
  fields?:Field[],ports?:Port[],output?:Kind,phase?:number,
  fixedUnit?:boolean,unitOf?:(n:WorldNode)=>string,caption?:(n:WorldNode)=>string,
  mismatch?:(port:Port,source:WorldNode,output:Kind)=>string|undefined,
  validate?:(n:WorldNode)=>string|undefined,run:(n:WorldNode,inputs:Input[])=>Result
}
export type Model={id:string,revision:string,category:string,owner:string,operations:Record<string,Operation>}

function definition(m:Model,op:Operation,kind:string){
  return {...op,model:m.id,revision:m.revision,category:m.category,owner:m.owner,
    output:op.output??kind,fields:op.fields??[],ports:op.ports??[],help:op.help??op.meaning,
    comparison:op.comparison??'Same pinned output and unit only.',effects:'Local simulation only.'}
}
type Definition=ReturnType<typeof definition>
type Resolution={trace:WorldTrace,values:Map<string,Input>}
export function createRuntime(models:Model[]){
  const registry=new Map<string,Definition>()
  for(const m of models)for(const [key,op] of Object.entries(m.operations)){
    const kind=Kind.parse(m.id+'@'+m.revision+'/'+key)
    const d=definition(m,op,kind)
    if(registry.has(kind)||new Set(d.fields.map(f=>f.key)).size!==d.fields.length)throw Error('Duplicate declaration '+kind)
    registry.set(kind,d)
  }
  function describe(kind:Kind){
    const d=registry.get(kind)
    if(!d)throw Error('Unavailable model operation '+kind)
    return d
  }
  for(const d of registry.values()){
    for(const p of [...d.ports,{kind:d.output}])if(describe(p.kind).output!==p.kind)throw Error('Unresolved output '+p.kind)
    const result=describe(d.output)
    if((result.fixedUnit||!result.unitOf)&&d.unit!==result.unit)throw Error('Incompatible unit for '+d.output)
  }
  function parameters(n:WorldNode){
    const d=registry.get(n.kind)
    if(!d)return 'Unavailable model operation '+n.kind+'.'
    if(d.fields.length!==Object.keys(n.params).length||d.fields.some(f=>
      !Object.hasOwn(n.params,f.key)||n.params[f.key].length>(f.maxLength??1200)||
      (f.options&&!f.options.some(o=>o.value===n.params[f.key]))))return 'Check the declared fields of '+d.label+'.'
  }
  const structural=WorldShape.refine(w=>new Set(w.nodes.map(n=>n.id)).size===w.nodes.length,'Use a unique ID for each item.')
  const World=structural.superRefine((w,ctx)=>w.nodes.forEach((n,i)=>{
    const message=parameters(n)
    if(message)ctx.addIssue({code:'custom',message,path:['nodes',i]})
  }))
  const WorldTrace=TraceShape.refine(t=>t.steps.every(s=>registry.has(s.kind)),'Unavailable operation revision.')
  const kinds=()=>[...registry.keys()]
  const ports=(kind:Kind)=>describe(kind).ports
  const outputKind=(kind:Kind)=>describe(kind).output
  const nodeUnit=(n:WorldNode)=>describe(n.kind).unitOf?.(n)??describe(n.kind).unit
  const caption=(n:WorldNode)=>describe(n.kind).caption?.(n)??describe(n.kind).label
  const validateFields=(n:WorldNode)=>parameters(n)??describe(n.kind).validate?.(n)
  function makeNode(kind:Kind,id:string,name=''):WorldNode{
    const d=describe(kind),inputs=d.ports.map(()=>'')
    return {id,kind,name,claim:'',source:'',basis:inputs.length?'assumed':'unknown',at:'',inputs,x:500,y:300,
      params:Object.fromEntries(d.fields.map(f=>[f.key,f.initial??'']))}
  }
  function bindingIssue(n:WorldNode,index:number,source:WorldNode):string|undefined{
    const port=registry.get(n.kind)?.ports[index],supplier=registry.get(source.kind)
    if(!port||!supplier)return 'Unavailable input or operation '+source.kind+'.'
    const expected=describe(port.kind),unit=nodeUnit(source)
    const mismatch=describe(n.kind).mismatch
    if(mismatch&&supplier.output!==port.kind){
      const specific=mismatch(port,source,supplier.output)
      if(specific)return specific
    }
    if(supplier.output!==port.kind||((expected.fixedUnit||!expected.unitOf)&&expected.unit!==unit))
      return port.label+' needs '+expected.label+' ('+expected.unit+'). '+source.name+' supplies '+supplier.label+' ('+unit+').'
  }

  function resolve(n:WorldNode,nodes:Map<string,WorldNode>,steps:Map<string,WorldStep>,values:Map<string,Input>):Result{
    const issue=parameters(n)
    if(issue)return block(issue)
    if(!n.name.trim())return block('Name this item.')
    if(n.at&&!validDay(n.at))return block('Supply a valid evidence date or leave it undated.')
    if(n.basis==='unknown')return {status:'unknown',value:'Unknown',detail:'The evidence is unknown. Supply an observation or an assumption.'}
    if(!n.claim.trim()||!n.source.trim())return block('State the claim and its source.')
    const d=describe(n.kind),args:Input[]=[]
    if(n.inputs.length>d.ports.length)return block('Remove extra input bindings.')
    for(const [i,port] of d.ports.entries()){
      const key=n.inputs[i],source=nodes.get(key),step=steps.get(key)
      if(!source||!step)return block('Connect '+port.label+(key?' · missing item '+key:'')+'.')
      const mismatch=bindingIssue(n,i,source)
      if(mismatch)return block(mismatch)
      if(step.status==='waiting')return {status:'waiting',value:'Waiting',detail:'Waiting for '+source.name+'.'}
      const input=values.get(key)
      if(!input)return block(n.name+' requires '+(source.name||source.id)+' ('+step.status+'). Check that input.')
      args.push(input)
    }
    const late=n.at&&args.find(v=>v.step.at>n.at)
    if(late)return block(late.step.name+' becomes available on '+late.step.at+', after this rule’s date.')
    const invalid=d.validate?.(n)
    return invalid?block(invalid):d.run(n,args)
  }

  // Visit only selected dependency closures, with one shared value per stable ID.
  function evaluate(world:World,outputs?:string[]):Resolution{
    const values=new Map<string,Input>(),steps=new Map<string,WorldStep>()
    const finish=(issues:string[]):Resolution=>({values,trace:{format:'trace/2',steps:[...steps.values()],issues,ok:!issues.length}})
    const parsed=structural.safeParse(world)
    if(!parsed.success)return finish(['Invalid world. Check unique identities, field types and size limits.'])
    const w=parsed.data,selected=outputs??w.outputs
    const issues:string[]=[]
    if(!w.name.trim())issues.push('Name the world.')
    if(!w.purpose.trim())issues.push('Describe the purpose.')
    if(!selected.length)issues.push('Select at least one result.')
    if(!z.array(id).max(64).safeParse(selected).success)return finish(['Choose up to 64 result IDs.'])
    const nodes=new Map(w.nodes.map(n=>[n.id,n]))
    const pending=new Map<string,WorldNode>()
    function include(key:string){
      const n=nodes.get(key)
      if(!n||pending.has(key))return
      pending.set(key,n)
      n.inputs.forEach(include)
    }
    for(const key of new Set(selected)){
      if(!nodes.has(key))issues.push('Missing result '+key+'. Choose an available item.')
      else include(key)
    }
    function save(n:WorldNode,result:Result,at:string){
      const {id,name,kind,inputs}=n
      const evidence=n.basis==='unknown'?'':(' '+(n.basis==='assumed'?'Assumed':'Observed')+' · '+n.claim+' · '+n.source)
      const step={id,name,kind,inputs,at,status:result.status,value:result.value,detail:result.detail+evidence}
      steps.set(id,step)
      if(result.status!=='ok')issues.push((name.trim()||id)+' · '+result.detail)
      else if(result.raw!==undefined)values.set(id,{node:n,step,raw:result.raw,unit:result.unit??nodeUnit(n)})
      pending.delete(id)
    }
    while(pending.size){
      const ready=[...pending.values()].filter(n=>!n.inputs.some(k=>pending.has(k)))
      if(!ready.length){
        const path:string[]=[]
        let key=[...pending.keys()].sort()[0]
        while(!path.includes(key)){
          path.push(key)
          key=pending.get(key)!.inputs.find(k=>pending.has(k))!
        }
        for(const member of path.slice(path.indexOf(key))){
          const n=pending.get(member)!
          save(n,block('Dependency cycle. Check inputs to '+n.name+'.'),'')
        }
        continue
      }
      const work=ready.map(n=>{
        const known=n.inputs.map(k=>steps.get(k)?.at||'')
        // An undated dependency has no evidence time to carry forward.
        const d=registry.get(n.kind)
        const undated=known.some(day=>!day)||known.length!==d?.ports.length
        const at=undated?'':[validDay(n.at)?n.at:'',...known].sort().at(-1)!
        const phase=d?.phase??(n.inputs.length?1:0)
        return {n,at,order:(at||'~')+' '+phase+n.id}
      }).sort((a,b)=>a.order<b.order?-1:1)
      const {n,at}=work[0]
      save(n,resolve(n,nodes,steps,values),at)
    }
    return finish(issues)
  }
  function comparisonIssue(left:World,leftId:string,right:World,rightId:string){
    const a=evaluate(left,[leftId]),b=evaluate(right,[rightId])
    const x=a.values.get(leftId),y=b.values.get(rightId)
    if(!x||!y)return 'Unavailable result · '+(!x?leftId+' · '+a.trace.issues.join(' '):rightId+' · '+b.trace.issues.join(' '))
    const first=outputKind(x.node.kind),second=outputKind(y.node.kind)
    if(first!==second||x.unit!==y.unit)
      return 'Incompatible results · '+x.node.name+' ('+first+', '+x.unit+') and '+y.node.name+' ('+second+', '+y.unit+').'
  }
  return {World,WorldTrace,kinds,describe,ports,outputKind,nodeUnit,caption,validateFields,makeNode,bindingIssue,comparisonIssue,
    evaluateWorld:(world:World,outputs?:string[])=>evaluate(world,outputs).trace}
}
