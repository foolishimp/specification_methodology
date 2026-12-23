// T-009 · Change the input data without changing the message or effect contract.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {test} from 'node:test'
import {initial,transition,type Host,type Message} from '../code/projects/host.ts'
import {Model,findItem,key,linkKey,pin,stamp,type Ref} from '../code/projects/model.ts'
import {Project,connections,gaps,search} from '../code/projects/state.ts'
import {exportJSON,importJSON,load,save,type Store} from '../code/projects/storage.ts'

function fixture(folder:string){
  const read=(name:string)=>JSON.parse(readFileSync(new URL('../../../examples/'+folder+'/'+name+'.json',import.meta.url),'utf8'))
  return {models:Model.array().parse(read('models')),project:Project.parse(read('project'))}
}
const at=(model:string,item:string,revision='1'):Ref=>({model,revision,item})
const cases=[
  {...fixture('build-chain'),target:at('multiverse','answer','2'),role:'storage-check',independent:at('multiverse','projection','2')},
  {...fixture('oil-app'),target:at('oil-results','contribution'),role:'valuation',independent:at('oil-production','stock')},
  {...fixture('oil-power'),target:at('oil-meter','energy'),role:'interval',independent:at('oil-deal','timing')}
]

test('Featured subject names and identities stay in example data, outside Projects controls and execution',()=>{
  const root=new URL('../code/projects/',import.meta.url)
  const names=cases.flatMap(({project,models})=>[project.id,project.name,...models.map(m=>m.id).filter(id=>id.includes('-'))])
  names.push('work-authority','stdo-method','Pump energy','The effect boundary','17:55','kWh')
  const files=readdirSync(root,{recursive:true}).filter(f=>/\.(css|tsx?|mjs)$/.test(f)&&f!=='examples.ts')
  assert.ok(files.includes('starters/Starters.tsx')&&files.includes('play/route.ts')&&files.includes('host.ts'))
  for(const file of [...files,'../preview.mjs']){
    const source=readFileSync(new URL(file,root),'utf8').toLowerCase()
    for(const literal of names)assert.equal(source.includes(literal.toLowerCase()),false,file+' embeds '+literal)
  }
})

test('One host journey keeps both constructions and the imported simulation separate',()=>{
  const records=new Map<string,string>(),writes:string[]=[]
  const store:Store={
    get length(){return records.size},key:i=>[...records.keys()][i]??null,getItem:id=>records.get(id)??null,
    setItem:(id,raw)=>{records.set(id,raw);writes.push(id)}
  }
  for(const {models,project} of cases){
    assert.equal(importJSON(exportJSON(project),[],store).status,'completed')
    assert.equal(importJSON(exportJSON(models.toReversed()),[],store).status,'completed')
  }
  for(const {project,target,role,models} of cases){
    const shelf=load([],store)
    const prior=new Map(records)
    writes.length=0
    const commands:string[]=[]
    let s:Host=initial
    function send(m:Message){
      s=transition(s,m)
      commands.push(...s.commands.map(c=>c.kind))
      return s
    }
    send({type:'loaded',shelf})
    send({type:'resume',project:shelf.projects.find(p=>p.id===project.id)!})
    assert.equal(search(s.project!,shelf.catalog,'').length,models.flatMap(m=>m.items).length)
    send({type:'navigate',msg:{type:'select',ref:target}})
    const edge=connections(s.project!,shelf.catalog,target).find(e=>e.link.input===role)!
    const origin='edge-'+key(edge.ref)+'-'+edge.direction+'-'+linkKey(edge.link)
    send({type:'navigate',msg:{type:'follow',link:edge.link},origin})
    assert.deepEqual(s.project!.view.selection,edge.ref)
    send({type:'focused',place:'evidence'})
    const request=send({type:'save'}).commands[0]
    assert.equal(request.kind,'save')
    assert.deepEqual(request.previous,project)
    assert.deepEqual(writes,[])
    const receipt=save(request.project,request.previous,store)
    assert.equal(receipt.status,'completed')
    send({type:'receipt',command:request,receipt})
    const restored=load([],store)
    const current=restored.projects.find(p=>p.id===project.id)!
    assert.equal(current.view.focus,'evidence')
    assert.deepEqual(current.kept,project.kept)
    assert.deepEqual(current.members,project.members)
    send({type:'loaded',shelf:restored})
    send({type:'resume',project:current})
    send({type:'navigate',msg:{type:'back'}})
    assert.deepEqual(s.project!.view.selection,target)
    assert.equal(s.project!.view.focus,origin)
    assert.deepEqual(commands,['focus','focus','focus','focus','save','load','focus','focus'])
    assert.deepEqual(writes,['multiverse.v1.project.'+project.id])
    for(const [id,raw] of prior)if(id!==writes[0])assert.equal(records.get(id),raw)
  }
})

for(const {models,project,target,role,independent} of cases){
  test(project.name+' needs an explicit mapping even if another input has exactly the same label',()=>{
    const source=models.find(m=>m.id===target.model)!
    const claim=findItem(models,target)!
    const links=source.links.map(l=>l.from===target.item&&l.kind==='input'?{...l,label:'from'}:l)
    const selected=links.find(l=>l.from===target.item&&l.input===role)!
    const other=links.find(l=>l.from===target.item&&l.kind==='input'&&l.input!==role)!
    assert.notDeepEqual(selected.to,other.to)
    for(const remove of [false,true]){
      const changed=Model.parse({...source,links:links.filter(l=>!remove||l!==selected).reverse()})
      const catalog=models.map(m=>m===source?changed:m)
      const copy=Project.parse({...project,members:project.members.map(m=>
        key(m)===key(pin(source))?{...m,stamp:stamp(changed)}:m)})
      assert.equal(gaps(copy,catalog,target).some(s=>s.includes('lacks required input '+role)),remove)
      assert.equal(search(copy,catalog,claim.summary).some(hit=>key(hit.ref)===key(target)),!remove)
      assert.deepEqual(gaps(copy,catalog,independent),[])
      const known=connections(copy,catalog,target).find(e=>e.link.input===other.input)
      assert.deepEqual(known?.ref,other.to)
    }
  })
}
