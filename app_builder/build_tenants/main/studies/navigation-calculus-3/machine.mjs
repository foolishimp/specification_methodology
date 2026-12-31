// Build-only adapter. Import the actual study machine, retaining its assembled
// addresses, including inputs replaced by an explicit wire. No browser dependency.
import {harbour} from '../world-canvas/workspace.mjs'
import {run} from '../world-canvas/candidate/machine.ts'

export function machines({group,link,text}) {
  const tenant='build_tenants/main/'
  const source=tenant+'studies/world-canvas/workspace.mjs'
  for (const path of ['studies/world-canvas/candidate/machine.ts','code/projects/starters/files.mjs','code/world.ts','code/world-core.ts',
    ...['index','legacy','measures','oil','production','settlement'].map(name=>'code/world-models/'+name+'.ts')])text(tenant+path)
  const props={source,owner:'World canvas',basis:'Local calculation',project:'Harbour Works'}
  group('harbour','machines','Working applications','Open the original Harbour Works plan and inspect its calculated results. The late-receipt experiment is a separate model.',{...props,kind:'Project'})
  const runs=[]
  for (const app of harbour().apps) {
    const {graph,trace}=run(app)
    if(!trace.ok)throw Error('Failed local run '+app.id)
    const id='machine/'+app.id
    const rev={...props,revision:String(app.revision)}
    const lookup=new Map()
    runs.push({id,revision:app.revision,order:trace.steps.map(x=>x.id),outputs:graph.world.outputs})
    group('machines',id,app.name,app.units.length+' instances · '+app.wires.length+' connections · '+trace.steps.length+' steps. Results computed when this dataset was built.',{...rev,kind:'Application'})
    for(const unit of app.units){
      const key=id+'/'+unit.id
      group(id,key,unit.name,unit.model.world.purpose,{...rev,kind:'Instance',evidence:[
        {title:'Blueprint',source:unit.model.id+'@'+unit.model.revision,detail:'Original coordinates ('+unit.x+', '+unit.y+'). Local changes · '+JSON.stringify(unit.changes)}
      ]})
      for(const [name,address] of Object.entries(graph.address[unit.id]))lookup.set(address,{key:key+'/'+name,parent:key})
    }
    for(const n of graph.world.nodes) {
      const {parent,key}=lookup.get(n.id)
      const position=trace.steps.findIndex(s=>s.id===n.id), step=trace.steps[position]
      const summary=step?'Step '+(position+1)+' · '+step.value+'. '+step.detail:'Outside the evaluated path. '+n.claim
      group(parent,key,n.name,summary,{...rev,kind:step?'Computation':'Unused input',result:step?.value,
        amount:step?.kind==='oil@1/charge'?step.value:undefined,basis:step?'Calculated':'Definition',
        evidence:[{title:n.kind,source:n.source,detail:n.claim+' · '+n.basis+' · '+n.id}]})
      for (const [i,input] of n.inputs.entries())link(key,lookup.get(input).key,'Input '+(i+1),'input')
      if(graph.world.outputs.includes(n.id))link(parent,key,'Exposes')
    }
    for(const l of graph.world.links)link(lookup.get(l.from).key,lookup.get(l.to).key,l.verb)
    for(const w of app.wires)link(id+'/'+w.target,id+'/'+w.source,'Supplied by','input')
  }
  link('harbour','machines','Open the original applications')
  link('cost','machine/terminal/port/charge','Compare the original calculation')
  link('machine/terminal/port/charge','cost','Investigate the receipt assumption')
  link('machine/industrial/tank/review','g7','Review the terms')
  link('machines','harbour-replay','Compare retained runs')
  link('renderer','machines','Inspect a rendered machine')
  return runs
}
