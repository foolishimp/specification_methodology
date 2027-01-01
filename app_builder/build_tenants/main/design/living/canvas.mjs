// Three independent trials of the same definition, for World, Systems and Timeline.
import {blueprint,empty,instantiate,rename,revise,run,encode,decode} from '../../studies/world-canvas/candidate/machine.ts'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

export function canvas(){
  const model=blueprint('living-cycle')
  function trial(id,name,x,edit){
    const unit='ember-'+id
    const app=rename(instantiate(empty(id,name),model,unit,x,0),name,unit)
    return edit?revise(app,unit,...edit):app
  }
  const apps=[
    trial('reserve','Reserve first',-320),
    trial('work','Work first',0,['values','workPriority','3']),
    trial('upkeep','Upkeep only',320,['environment','supply','1'])
  ]
  const project={name:'The living application',library:[model],apps,runs:apps.map(run)}
  const json=encode(project)
  const restored=decode(json)
  for(const [i,record] of restored.runs.entries()){
    assert.equal(record.trace.ok,true)
    assert.deepEqual(run(restored.apps[i]).trace,record.trace)
  }
  return json
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  writeFileSync(process.argv[2],canvas()+'\n',{flag:'wx'})
}
