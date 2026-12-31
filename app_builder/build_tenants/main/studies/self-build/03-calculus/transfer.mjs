import assert from 'node:assert/strict'
import {sha} from '../../navigation-calculus-5/catalogue.mjs'
import {addresses,save} from '../../navigation-calculus-5/navigation.mjs'
import {atlas} from '../../navigation-calculus-5/geometry.mjs'
import {storeWorkspace,readWorkspace,resolvePin} from '../../navigation-calculus-5/workspace.mjs'
import {investigate} from '../../navigation-calculus-5/recovery.mjs'
import {observe} from '../../navigation-calculus-5/harbour.mjs'
import {calculate} from '../../navigation-calculus-5/settlement.mjs'
import {bind,comparisons,inspect,audit} from './recipes.ts'
import {execute,replay} from './calculus.ts'
import {raw} from './witnesses.mjs'

const readings=t=>t.steps.flatMap(s=>s.view?.observation??[])
const values=t=>readings(t).map(o=>o.answer.value)
const seek=changes=>({op:'seek',changes})
const branch=changes=>({op:'branch',changes})
const read={op:'read'},back={op:'back'}
const privateGrant={rights:['view','private']}

function derive(data,edit){
  const copy=structuredClone(data)
  delete copy.revision
  edit(copy)
  return {...copy,revision:sha(JSON.stringify(copy))}
}

export function transfer(data,run){
  const input={receiver:'lab',data}
  const trial=(label,sequence,expected,authority)=>run(label,input,sequence,authority,expected)
  const recovery=trial('recovery',comparisons.recovery)
  const harbour=trial('handover',comparisons.handover)
  const trade=trial('settlement',comparisons.settlement)
  for(const trace of [recovery,harbour,trade]){
    const [before,copy,restored]=readings(trace)
    assert.deepEqual(before,restored)
    assert.notDeepEqual(copy.controls,before.controls)
    assert.equal(copy.answer.kind,'simulated')
    assert.deepEqual(trace.steps[2].state,trace.final)
    assert.deepEqual(trace.effects,[])
  }

  // Source-level oracles keep domain meaning out of the interpreter.
  assert.deepEqual(values(recovery),['Trail 7 → 8 · transfer@1/place',
    'Trail 7 → 7 · recovery@1/match','Trail 7 → 8 · transfer@1/place'])
  for(const [i,o] of readings(recovery).entries()){
    const result=investigate(data.inputs['project-recovery@1'],o.controls)
    assert.equal(result.status,i===1?'import':null)
    assert.equal(result.after.view.selection.item,i===1?'match':'place')
    assert.equal(o.answer.kind,i===1?'simulated':'observed')
    if(i===1)assert.deepEqual(result.after,result.steps.at(-1).before)
  }
  const follow={op:'follow',id:'replay/result',revision:'1',edge:'replay/decision#0'}
  const link=trial('guarded edge',[inspect('replay/decision'),follow,read])
  assert.equal(readings(link)[1].visit.via.edge,follow.edge)
  trial('crossed edge',[inspect('replay/decision'),{...follow,id:'replay/support'},read],'invalid mapping')
  trial('stale target',[inspect('terminal','2')],'stale target')

  assert.deepEqual(values(harbour),['Held at close','Eligible · $6.00','Held at close'])
  const timed=trial('inbox',[inspect('terminal'),seek({complete:false}),read,
    seek({complete:true,time:420}),read,seek({role:'Supplier'}),read,
    seek({role:'Receiver'}),branch({scenario:'queue'}),read])
  assert.deepEqual(values(timed),['Held at close','Decision unknown','Held at close','Decision unknown','Held at close'])
  const receipts=readings(timed).map(o=>observe(data,o.controls))
  assert.deepEqual(receipts.map(r=>[r.receipt,r.held,r.value]),
    [[null,true,null],[null,null,null],[360,true,30],[null,null,30],[360,true,30]])
  assert.equal(receipts[4].wait,240)
  assert.equal(observe(data,readings(harbour)[1].controls).amount,6)

  const terms=data.inputs['settlement@1']
  assert.deepEqual(readings(trade).map(o=>calculate(terms,o.controls).amount),[425000,450000,425000])
  assert.deepEqual(values(trade),[4250,4500,4250].map(n=>'USD '+n.toLocaleString('en-US')+'.00 · due Tuesday 10 March 2026'))
  const prices=trial('knowledge time',[inspect('payable','A'),seek({asOf:954}),read,
    seek({asOf:960}),read,branch({scenario:'latest'}),read,branch({scenario:'absent'}),read,
    branch({scenario:'unit'}),read])
  const gaps=[null,'No publication visible yet',null,'Publication history missing',
    'No matching publication by cutoff','Incompatible unit']
  assert.deepEqual(readings(prices).map(o=>calculate(terms,o.controls).priceGap),gaps)
  assert.deepEqual(readings(prices).map(o=>o.answer.gap),gaps.map(g=>g??''))
  trial('wrong clock',[inspect('payable','A'),seek({time:300})],'Unsupported machine action')
  trial('wrong branch',[inspect('terminal'),seek({scenario:'fast'})],'Unsupported machine action')
  trial('unsupported fact',[inspect('terminal'),{op:'read',require:'observed'},back],'unsupported claim')
  trial('revoked mid inspect',[inspect('terminal'),back],'revoked',{revokedAt:2})
  trial('expired',[inspect('terminal')],'outside grant interval',{until:1})
  trial('different actor',[inspect('terminal')],'wrong grant',{actor:'proxy'})
  trial('no view',[inspect('terminal')],'no access',{rights:[]})

  const region={op:'find',id:'regional',revision:'1'}
  const choice={op:'choose',ref:'r7'}
  for(const [label,action] of [['choose one',choice],['cancelled',{...choice,pick:null}]]){
    const t=trial(label,[region,action,read],label)
    assert.deepEqual(t.steps[1].view.hits.map(p=>p.id),['terminal-copy','audit-copy'])
    assert.deepEqual(t.final,t.steps[0].state)
  }
  const moved=trial('private move',[region,{...choice,pick:'audit-copy'},{op:'move',x:-9,y:16},
    {...choice,pick:'terminal-copy'},read],undefined,privateGrant)
  const [first,second]=moved.steps[3].view.hits
  assert.deepEqual([second.u,second.v],[-9,16])
  assert.deepEqual(first,moved.steps[1].view.hits[0])
  assert.deepEqual(moved.final.lab.nav.positions,{'["regional","audit-copy"]':{x:-9,y:16}})
  trial('no private write',[region,{...choice,pick:'audit-copy'},{op:'pin'}],'private access required')
  const pinned=trial('pin and return',audit,undefined,privateGrant)
  assert.deepEqual(values(pinned),['Value unknown','30 kWh',values(trade)[0],'Value unknown',values(trade)[0]])
  const {nav,hud}=pinned.final.lab,world=atlas(data)
  let stored=null
  const memory={localStorage:{setItem:(_,text)=>stored=text,getItem:()=>stored}}
  assert.equal(storeWorkspace(data,hud,memory),'')
  const restored=readWorkspace(data,world,memory)
  assert.deepEqual(restored,hud)
  assert.equal(resolvePin(data,world,restored.pins[0]).result.value,'30 kWh')
  assert.equal(readings(pinned)[3].controls.time,300)
  assert(!('pins' in JSON.parse(save(data,nav))))
  assert(!('back' in JSON.parse(stored)))
  assert(!('grant' in JSON.parse(stored)))

  const camera=trial('drawings',[inspect('terminal'),{op:'pan',x:5,y:4},{op:'zoom',z:2},
    {op:'pivot',view:'list'},read,{op:'pivot',view:'map'},
    {op:'draw',drawing:'Process'},read,{op:'draw',drawing:'Operations'},read,
    {op:'overlay',value:'Structure'},read])
  const views=readings(camera)
  for(const o of views.slice(1,4)){
    assert.deepEqual(o.answer,views[0].answer)
    assert.deepEqual(o.controls,views[0].controls)
    assert.deepEqual([o.visit.x,o.visit.y,o.visit.z],[5,4,2])
  }
  assert.equal(views[4].answer.kind,'formal')
  assert.equal(views[4].mark.kind,'simulated')
  assert.deepEqual(views[4].mark,views[0].answer)

  const shallow=[
    ['method','build-chain/stdo-ux@2/effects','2','2 sources'],
    ['oil','oil-app/oil-process@1/application','1','1 source'],
    ['compute','cloud','1','No attached evidence'],
    ['chain','stage1','1','1 source']
  ]
  for(const [w,id,rev,value] of shallow){
    const t=trial(w,[inspect(id,rev),back])
    assert.deepEqual(values(t),[value])
    assert.equal(readings(t)[0].visit.path[0].pick,w)
    assert.deepEqual(t.final,t.initial)
  }

  // Delete Cloud & compute and its incoming links. No lookup of the old root.
  const removed=new Set([...addresses(data)].filter(([id,path])=>id==='compute'||path[0]?.pick==='compute').map(([id])=>id))
  const reduced=derive(data,d=>{
    for(const id of removed)delete d.nodes[id]
    for(const n of Object.values(d.nodes)){
      n.children=n.children.filter(p=>!removed.has(p.ref))
      n.links=n.links.filter(l=>!removed.has(l.to))
    }
    d.suggestions=d.suggestions.filter(k=>!removed.has(k))
  })
  assert.equal(addresses(reduced).size,Object.keys(data.nodes).length-removed.size)
  const other={receiver:'lab',data:reduced}
  run('removed',other,[inspect('cloud')],{},'unknown target')
  for(const [name,original] of [['recovery',recovery],['handover',harbour],['settlement',trade]]){
    const t=run('without compute '+name,other,comparisons[name])
    assert.deepEqual(values(t),values(original))
  }
  for(const [w,id,rev,value] of shallow.filter(([w])=>w!=='compute')){
    assert.deepEqual(values(run('without compute '+w,other,[inspect(id,rev),back])),[value])
  }

  const unfamiliar=derive(data,d=>{
    const id='orchard/lot-17'
    d.nodes[id]={id,title:'Lot 17',revision:'Q',owner:'Co-op',kind:'Lot',source:'transfer.mjs',
      children:[],links:[],evidence:[],result:'17 crates',provenance:{kind:'assumed',label:'Synthetic lot'}}
    d.nodes.atlas.children.unshift({id,ref:id})
    d.nodes.regional.children.reverse()
    d.inputs['settlement@1'].fixings.events.reverse()
    d.inputs['settlement@1'].confirmation.quantity=17
  })
  const altered={receiver:'lab',data:unfamiliar}
  assert.deepEqual(values(run('orchard',altered,[inspect('orchard/lot-17','Q'),back])),['17 crates'])
  const reordered=run('reordered',altered,audit,privateGrant)
  assert.equal(reordered.steps[1].state.lab.nav.visit.pick,'audit-copy')
  const smaller='USD 57.80 · due Tuesday 10 March 2026'
  assert.deepEqual(values(reordered),['Value unknown','30 kWh',smaller,'Value unknown',smaller])
  const absent=derive(data,d=>{d.machines=d.machines.filter(k=>k!=='settlement@1')})
  const unsupported=run('missing adapter',{receiver:'lab',data:absent},
    [inspect('payable','A'),branch({scenario:'later'})],{},'Unsupported machine action')
  assert.deepEqual(values(unsupported),['Machine unavailable'])

  // The first read in these trials sees different history even with equal final state.
  const anchor=inspect('terminal')
  const earlier=trial('read then seek',[anchor,read,seek({complete:false})])
  const later=trial('seek then read',[anchor,seek({complete:false}),read])
  assert.deepEqual(earlier.final,later.final)
  assert.notDeepEqual(values(earlier),values(later))
  for(const op of ['undo','compensate'])trial(op,[anchor,{op}],'no domain authority')
  const reset=trial('branch and rewind',[anchor,branch({scenario:'fast'}),seek({time:420}),back,read])
  assert.deepEqual(readings(reset)[0],readings(reset)[1])
  assert.equal(reset.steps[4].state.lab.nav.back.length,2)

  const tampered=structuredClone(camera)
  const log=tampered.steps
  ;[log[3].messages,log[4].messages]=[log[4].messages,log[3].messages]
  assert.throws(()=>raw(input,tampered))
  assert.throws(()=>replay(input,tampered),/mismatch/)
  assert.throws(()=>replay(altered,camera),/stale receiver/)
  const {recipe,grant}=bind(input,[read])
  const reject=sequence=>execute(input,{...recipe,sequence},grant)
  assert.throws(()=>reject([{op:'queue'}]))
  assert.throws(()=>reject([{op:'pan',x:Infinity,y:0}]))
  assert.throws(()=>reject([{op:'branch',changes:{type:'save'}}]))
  assert.throws(()=>reject([{op:'read',consent:true}]))
  assert.throws(()=>reject(Array(33).fill(read)))
  assert.throws(()=>reject(Array(17).fill(inspect('terminal'))),/expansion bound/)
  assert.throws(()=>reject([{op:'read',value:'a'.repeat(65536)}]),/input bound/)
  assert.throws(()=>execute(input,{...recipe,version:2},grant))
  assert.throws(()=>execute({receiver:'lab',data:{...data,start:'trade'}},recipe,grant),/stale dataset/)
}
