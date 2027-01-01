// Example authoring only. Supply ordinary canvas files to the chooser.
import {examples} from '../../code/world.ts'
import {empty,blueprint,encode,instantiate,wire,revise,rename,modelFrom} from './candidate/machine.ts'

const required=['energy','manufacturing','settlement','oil']
export function harbour() {
  const project={library:required.map(blueprint),runs:[]}
  const [energy,factory,gas,oil]=project.library
  let a=instantiate(empty('terminal','Energy terminal'),energy,'wind',0,-125)
  a=revise(a,'wind','power','value','10')
  a=instantiate(a,oil,'port',236,0)
  a=wire(a,{source:'wind',output:'energy',target:'port',node:'charge',port:0})
  let b=instantiate(empty('industrial','Industrial park'),gas,'tank',-236,0)
  b=instantiate(b,factory,'works',0,130)
  return {...project,name:'Harbour Works',apps:[a,b]}
}
export function nestedHarbour(){
  const project=harbour()
  const terminal=modelFrom(project.apps[0],'terminal-model','Energy terminal')
  let pair=empty('pair','Harbour pair')
  for(const [id,name,x] of [['east','East terminal',-150],['west','West terminal',150]])
    pair=rename(instantiate(pair,terminal,id,x,0),name,id)
  return {...project,name:'Paired terminals',apps:[pair],library:[...project.library,terminal]}
}

export function projects(){
  if(!required.every(id=>examples.some(e=>e.id===id)))return []
  return [
    {hash:'#harbour',project:harbour(),skins:['energy','oil'],description:'Explore two apps and four models'},
    {hash:'#nested',project:nestedHarbour(),description:'Zoom into a saved model'}
  ].map(({project,...entry})=>({...entry,name:project.name,file:encode(project)}))
}
