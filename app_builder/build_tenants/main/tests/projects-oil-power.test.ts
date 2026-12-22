// T-009 · Check the worked example against its raw records outside the Projects engine.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {compare} from '../code/projects/compare/compare.ts'
import {Model,findItem,key,linkKey,stamp,type Ref} from '../code/projects/model.ts'
import {begin,choices,current,readVisits,step} from '../code/projects/play/route.ts'
import {Project,connections,gaps,search,update} from '../code/projects/state.ts'

const read=(name:string)=>JSON.parse(readFileSync(new URL('../../../examples/oil-power/'+name+'.json',import.meta.url),'utf8'))
const models=Model.array().parse(read('models'))
const project=Project.parse(read('project'))
const at=(name:string,item:string):Ref=>({model:'oil-'+name,revision:'1',item})
const route=[
  at('terminal','finish'),at('terminal','reviewer'),at('log','entry'),at('deal','timing'),
  at('terminal','transfer'),at('meter','power'),at('clock','interval'),at('meter','energy'),
  at('controls','observation'),at('supply','shipped'),at('supply','lot'),at('book','sale'),
  at('book','hedge'),at('risk','exposure'),at('profit','forecast'),at('fulfilment','delivered'),
  at('fulfilment','credit'),at('profit','final'),at('ledger','net'),at('ledger','batch')
]
const [finish,reviewer,entry,timing,transfer,power,interval,energy,
  observation,supplied,lot,sale,,,forecast,delivered,credit,final]=route
const item=(r:Ref)=>findItem(models,r)!
const record=(r:Ref)=>item(r).evidence[0].detail
function inputs(r:Ref){
  const links=connections(project,models,r).filter(e=>e.direction==='out'&&e.link.kind==='input')
  const bindings=Object.fromEntries(links.map(e=>[e.link.input,e.ref]))
  assert.deepEqual(Object.keys(bindings).sort(),item(r).requires?.toSorted())
  return bindings
}

test('Shipment 42 ties both investigations to one pump and every step to a real control',()=>{
  assert.equal(project.id,'oil-power')
  assert.equal(project.name,'Shipment 42')
  assert.equal(project.members.length,12)
  assert.deepEqual(project.kept,[timing,transfer,final])
  assert.deepEqual([...project.trail,project.view].map(v=>v.selection),route)
  for(const id of [transfer,power,interval])assert.match(record(id),/P3.*Shipment 42/)
  const seen=new Set<string>(), pending=[transfer]
  while(pending.length){
    const target=pending.pop()!
    if(seen.has(key(target)))continue
    seen.add(key(target))
    assert.ok(item(target).evidence.length)
    if(item(target).basis!=='unknown')assert.deepEqual(gaps(project,models,target),[])
    for(const edge of connections(project,models,target)){
      assert.equal(edge.problem,null)
      pending.push(edge.ref)
    }
  }
  assert.equal(seen.size,models.flatMap(m=>m.items).length)
  const reversed=models.map(m=>({...m,items:m.items.toReversed(),links:m.links.toReversed()})).reverse()
  for(const catalog of [models,reversed]){
    let p=project
    for(let i=route.length-1;i>0;i--){
      const before=update(p,catalog,{type:'back'}).project
      const edge=connections(before,catalog,route[i-1]).find(e=>key(e.ref)===key(route[i]))!
      assert.equal(before.view.focus,'edge-'+key(edge.ref)+'-'+edge.direction+'-'+linkKey(edge.link))
      const r=step(begin(project),{type:'seek',index:i-1},catalog)
      const recorded=choices(r,catalog).filter(c=>c.recorded)
      assert.equal(recorded.length,1)
      assert.equal(recorded[0].problem,null)
      assert.equal(recorded[0].title,item(route[i]).title)
      p=before
    }
    assert.deepEqual(p.view.selection,finish)
  }
})

function times(r:Ref){
  return [...record(r).matchAll(/(\d\d):(\d\d)/g)].map(([,h,m])=>Number(h)*60+Number(m))
}

test('The reviewer cannot use later evidence at the cutoff. The chosen event changes the result',()=>{
  const cutoff=at('deal','cutoff'),accepted=at('log','accepted'),early=at('log','early')
  const limit=times(cutoff)[0]
  assert.equal(limit,18*60)
  assert.match(item(finish).summary,/operator/i)
  assert.match(item(reviewer).summary,/cannot confirm/i)
  for(const r of [finish,reviewer])assert.doesNotMatch(JSON.stringify(item(r)),/18:07|18:15|17:57/)
  assert.ok(times(finish)[0]<=limit&&limit<times(entry)[0]&&times(entry)[0]<times(accepted)[0])
  for(const [result,role,event,offset] of [
    [timing,'entry',entry,7],[at('deal','physical'),'finish',finish,-5],
    [at('deal','acceptance'),'decision',accepted,15],[at('deal','earlier'),'entry',early,-3]
  ] as const){
    assert.deepEqual(inputs(result),{cutoff,[role]:event})
    assert.equal(times(event)[0]-limit,offset)
    assert.ok(item(result).summary.includes(Math.abs(offset)+' minutes '+(offset<0?'early':'late')))
  }
  const review=at('log','review')
  assert.equal(item(review).basis,'unknown')
  assert.ok(gaps(project,models,review).length)
  assert.doesNotMatch(JSON.stringify(item(review)),/18:15/)
})

test('The interval and constant power independently reproduce both energy examples',()=>{
  const [start,end]=times(interval)
  assert.equal(end,times(finish)[0])
  const hours=(end-start)/60
  assert.equal(hours,3)
  for(const [result,reading,expected] of [[energy,power,15],[at('meter','revised'),at('meter','lower'),12]] as const){
    assert.deepEqual(inputs(result),{power:reading,interval})
    const kW=Number(record(reading).match(/(\d+) kW\b/)![1])
    assert.equal(kW*hours,expected)
    assert.ok(item(result).summary.includes(expected+' kWh'))
  }
  const electricity=at('supply','electricity'),tariff=at('supply','tariff')
  assert.deepEqual(inputs(electricity),{energy,tariff})
  const rate=Number(record(tariff).match(/\$(\d+\.\d+) per kWh/)![1])
  const usage=Number(item(energy).summary.match(/(\d+) kWh/)![1])
  assert.equal(rate*usage,3)
  assert.match(item(electricity).summary,/\$3 of electricity/)
})

const barrels=(r:Ref)=>Number(record(r).match(/([\d,]+) bbl/)![1].replaceAll(',',''))
const stock=at('supply','stock'),discharge=at('supply','discharge')
test('The reservation leaves stock in place. Only the measured oil on board leaves the tank',()=>{
  const gross=at('supply','field'),separated=at('supply','separated'),assay=at('supply','assay')
  const reservation=at('supply','reservation'),order=at('supply','order'),loading=at('supply','loading')
  assert.deepEqual(inputs(lot),{gross,separated,assay})
  assert.equal(barrels(gross)-barrels(separated),barrels(lot))
  assert.deepEqual(inputs(reservation),{lot,order})
  assert.deepEqual(inputs(supplied),{reservation,loading})
  assert.equal(barrels(loading),barrels(supplied))
  assert.equal(barrels(order),barrels(loading))
  assert.deepEqual(inputs(stock),{lot,shipped:supplied})
  assert.equal(barrels(lot)-barrels(supplied),20)
  assert.match(item(stock).summary,/20 bbl/)
  assert.deepEqual(inputs(discharge),{load:supplied,voyage:at('supply','custody'),finish})
})

test('Stock, the customer balance and the service credit answer separate questions',()=>{
  const quantity=at('fulfilment','quantity'),quality=at('fulfilment','quality')
  const allocation=at('fulfilment','allocation'),agreement=at('fulfilment','agreement')
  assert.deepEqual(inputs(allocation),{sale,shipped:supplied,discharge})
  assert.equal(barrels(supplied),barrels(quantity))
  assert.deepEqual(inputs(delivered),{allocation,quantity,quality,decision:at('log','accepted')})
  assert.match(item(delivered).summary,/\b0 bbl outstanding/)
  assert.deepEqual(inputs(credit),{delivery:delivered,recording:timing,agreement})
  assert.match(record(agreement),/\$500.*recording/)
  assert.ok(times(agreement)[0]>times(at('log','accepted'))[0])
  const withoutLog=models.filter(m=>m.id!=='oil-log')
  for(const r of [delivered,credit,final])assert.ok(gaps(project,withoutLog,r).length)
  for(const r of [stock,forecast,energy])assert.deepEqual(gaps(project,withoutLog,r),[])
})

test('Tidewater observes a reporting exception. The receipt supplies no clearance',()=>{
  const rule=at('controls','rule'),monitor=at('controls','monitor')
  assert.deepEqual(inputs(observation),{rule,shipment:supplied,monitor,finish,entry})
  const [end,cutoff,seen]=times(monitor)
  assert.equal(end,times(finish)[0])
  assert.equal(seen,times(entry)[0])
  const limit=Number(record(rule).match(/(\d+) minutes/)![1])
  assert.equal(cutoff-end,limit)
  assert.ok(seen-end>limit)
  assert.equal(seen-end,12)
  assert.ok(gaps(project,models,at('controls','clearance')).length)
  assert.deepEqual(gaps(project,models.filter(m=>m.id!=='oil-clock'),observation),[])
  const withoutPort=models.filter(m=>m.id!=='oil-controls')
  for(const r of [energy,delivered,credit,final,at('ledger','batch')])assert.deepEqual(gaps(project,withoutPort,r),[])
})

test('Try a different rule or power at different visits. Both routes keep the original intact',()=>{
  const original=JSON.stringify(project)
  for(const [start,targets] of [
    [3,[at('deal','acceptance')]],[3,[at('deal','physical')]],
    [3,[at('deal','earlier'),at('log','review')]],[5,[at('meter','lower'),at('meter','revised')]]
  ] as const){
    let replay=step(begin(project),{type:'seek',index:start},models)
    for(const target of targets){
      const choice=choices(replay,models).find(c=>c.title===item(target).title)!
      assert.equal(choice.recorded,false)
      replay=step(replay,{type:'choose',key:choice.key},models)
      assert.deepEqual(current(replay).view.selection,target)
    }
    const difference=compare(project,replay.branch!,models)
    assert.equal(difference.kind,'different')
    assert.equal(difference.index,start+1)
    assert.equal(JSON.stringify(project),original)
  }
})

test('A missing revision or deleted input withholds only the affected finding in search and Play',()=>{
  for(const [claim,role,supplier,other] of [[timing,'entry',entry,energy],[energy,'interval',interval,timing]] as const){
    const source=models.find(m=>m.id===claim.model)!
    const edited=Model.parse({...source,links:source.links.filter(l=>l.from!==claim.item||l.input!==role)})
    const copy=Project.parse({...project,members:project.members.map(m=>m.model===edited.id?{...m,stamp:stamp(edited)}:m)})
    for(const [subject,catalog,reason] of [
      [project,models.map(m=>m.id===supplier.model?{...m,revision:'2'}:m),/Rev 1 is unavailable/],
      [copy,models.map(m=>m.id===edited.id?edited:m),new RegExp('lacks required input '+role)]
    ] as const){
      const visits=readVisits(subject,catalog)
      const affected=visits[route.indexOf(claim)]
      assert.match(affected.problem!,reason)
      assert.equal(affected.item,undefined)
      assert.equal(search(subject,catalog,item(claim).summary).length,0)
      assert.equal(visits[route.indexOf(other)].item?.summary,item(other).summary)
      assert.equal(search(subject,catalog,item(other).summary).length,1)
      assert.equal(visits[route.indexOf(power)].item?.summary,item(power).summary)
      assert.equal(visits[route.indexOf(forecast)].item?.summary,item(forecast).summary)
      assert.equal(visits[route.indexOf(final)].item,undefined)
      assert.equal(visits.at(-1)!.item,undefined)
      if(claim===energy)assert.ok(gaps(subject,catalog,at('profit','cost')).length)
    }
  }
})
