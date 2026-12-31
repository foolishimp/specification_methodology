import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogue,sha} from './catalogue.mjs'
import {importedGraph} from './prior.mjs'
import {initial,transition,projection,subject,save,restore,questions} from './navigation.mjs'
import {machineView} from './runtime.mjs'
import {calculate,inputs,settlement} from './settlement.mjs'

const d=catalogue()
const act=(s,type,patch={})=>transition(d,s,{type,...patch})
const find=(s,id)=>act(s,'find',{id})
const at=id=>find(initial(d),id)
const follow=(s,to)=>act(s,'follow',{id:subject(d,s.visit).links.find(l=>l.to===to).id})
const reopen=s=>restore(d,save(d,s))
const read=(s,id='payable',overlay='Evidence')=>projection(d,{...s.visit,overlay},d.nodes[id])
const scenario=(name,asOf=970)=>act(act(at('payable'),'seek',{asOf}),'branch',{scenario:name})

test('G7: event visibility and decision eligibility are independent, inclusive UTC boundaries',()=>{
  const data=inputs()
  for(const [asOf,count,oldPrice,newPrice] of [
    [954,0,null,null],[955,1,340,340],[960,1,340,340],[964,1,340,340],[965,2,340,360],[970,2,340,360]
  ]){
    for(const [scenario,expected] of [['original',oldPrice],['later',newPrice]]){
      const r=calculate(data,{asOf,scenario})
      assert.equal(r.publications.length,count)
      assert.equal(r.price?.cents??null,expected)
      assert.equal(r.amount,expected===null?null:1250*expected)
      assert.equal(r.due,'2026-03-10')
      assert.equal(Boolean(r.blocked),asOf<r.cutoff)
    }
  }
  assert.deepEqual(data,inputs())
  assert.deepEqual(calculate(data,{asOf:960,scenario:'latest'}).publications,[])
  data.fixings.events[1].published=960
  assert.equal(calculate(data,{asOf:970,scenario:'original'}).amount,450000)
  data.fixings.events[1].published=961
  assert.equal(calculate(data,{asOf:970,scenario:'original'}).amount,425000)
})

test('G7: observed inputs are never invented, disturbed pins fail closed, values are recomputed',()=>{
  const copy=structuredClone(d), data=copy.inputs[settlement.key]
  const ask=()=>projection(copy,{...initial(copy).visit,overlay:'Evidence'},copy.nodes.payable)
  data.confirmation.quantity=2
  data.fixings.events[0].cents=325
  data.fixings.events.reverse()
  assert.match(ask().value,/USD 6\.50/)
  const early=data.fixings.events[1]
  for(const field of ['hub','day','unit','basis','currency']){
    const old=early[field]
    early[field]='unrelated'
    assert.equal(ask().kind,'missing',field)
    early[field]=old
  }
  data.fixings.events.push({...early,cents:99})
  assert.match(ask().gap,/Ambiguous/)
  data.fixings.events=[]
  assert.equal(ask().kind,'missing')
  assert.match(projection(copy,{...initial(copy).visit,overlay:'Evidence'},copy.nodes.terms4).value,/Tuesday/)
  for(const [record,key] of [[data.confirmation,'buyer'],[data.obligations,'delivery'],[data.fixings,'revision'],[data.calendar,'revision'],[copy.nodes.payable,'revision']]){
    const old=record[key]
    record[key]='other'
    assert.equal(ask().value,'Machine unavailable')
    record[key]=old
  }
})

test('G7: publication gaps stop the amount, missing days stop only the date, migration stays local',()=>{
  for(const [branch,gap] of [['latest',/history missing/],['absent',/No matching/],['unit',/Incompatible/]]){
    const s=scenario(branch)
    assert.equal(read(s).kind,'missing')
    assert.match(read(s).standing,/Hypothetical/)
    assert.match(read(s).gap,gap)
    assert.equal(read(s,'terms2').kind,'missing')
    assert.equal(read(s,'payable','Cost').kind,'missing')
    assert.match(read(s,'terms4').value,/Tuesday 10 March/)
    assert.deepEqual(act(reopen(s),'back'),at('payable'))
  }
  const gap=scenario('gap')
  assert.match(read(gap).gap,/Coverage missing/)
  assert.equal(read(gap,'terms4').kind,'missing')
  assert.equal(read(gap,'payable','Cost').value,'USD 4,250.00')
  const migrated=scenario('migrate')
  assert.match(read(migrated).value,/Monday 9 March/)
  assert.match(read(migrated).standing,/Hypothetical · Calendar B/)
  assert.match(read(act(reopen(migrated),'back')).value,/Tuesday 10 March/)
  assert.deepEqual(d.inputs[settlement.key],inputs())
})

test('same primitives: exact origin, evidence paths, time, branch, keep, nested inspect and return across machines',()=>{
  const start=act(at('terminal'),'branch',{scenario:'fast'})
  const pinned=act(find(start,'payable'),'overlay',{value:'Evidence'})
  const later=act(pinned,'branch',{scenario:'later'})
  assert.match(read(pinned).value,/4,250\.00/)
  assert.match(read(later).value,/4,500\.00/)
  assert.match(read(later).standing,/Hypothetical/)
  assert.equal(read(later,'harbour','Cost').value,'$6.00 eligible')
  const amount=follow(later,'terms3'), date=follow(later,'terms4')
  assert.equal(read(amount,'terms3').value,read(later,'payable','Cost').value)
  for(const path of [amount,date]){
    const confirmation=follow(path,'terms1')
    assert.equal(subject(d,confirmation.visit).id,'terms1')
    assert.deepEqual(act(act(reopen(confirmation),'back'),'back'),later)
  }
  const fixing=follow(later,'terms2')
  const capture=act(act(fixing,'inspect'),'inspect')
  const frame=reopen(capture).visit.mirror.prior[0]
  assert.equal(frame.via.edge,'payable#1')
  assert.equal(frame.context.cutoff,970)
  assert.equal(frame.context.asOf,970)
  assert.match(frame.context.source,/TRADE/)
  assert.deepEqual(act(act(reopen(capture),'back'),'back'),fixing)
  const away=act(find(act(later,'keep'),'terminal'),'branch',{scenario:'queue'})
  assert.deepEqual(read(away),read(later))
  const returned=act(reopen(away),'find',{kept:0})
  assert.deepEqual(returned.visit,later.visit)
  assert.deepEqual(act(returned,'back'),away)
  assert.deepEqual(act(reopen(later),'back'),pinned)
  const raw=JSON.parse(save(d,capture))
  raw.visit.mirror.prior[0].context.cutoff=960
  assert.throws(()=>restore(d,JSON.stringify(raw)))
})

test('declared controls only: invalid values, wrong intent, foreign state and unsupported cases refuse',()=>{
  for(const [id,type,fields] of [
    ['payable','seek',{time:300}],['payable','seek',{asOf:966}],['payable','seek',{asOf:970,role:'Reviewer'}],
    ['payable','seek',{scenario:'later'}],['payable','branch',{asOf:970}],['payable','branch',{scenario:'fast'}],
    ['terminal','seek',{asOf:970}],['terminal','branch',{scenario:'later'}],['g7-close','seek',{asOf:970}],
    ['g7-close','branch',{scenario:'original'}],['run0','seek',{time:300}]
  ]){
    const s=at(id)
    assert.throws(()=>act(s,type,fields))
    assert.deepEqual(s,at(id))
  }
  for(const change of [c=>c.other={},c=>c[settlement.key].asOf='970',c=>c[settlement.key].scenario='fast',c=>delete c[settlement.key].asOf]){
    const raw=JSON.parse(save(d,scenario('later')))
    change(raw.visit.cases)
    assert.throws(()=>restore(d,JSON.stringify(raw)))
  }
})

test('unknown machine with familiar labels and IDs can navigate without any other study installed',()=>{
  const node=id=>({id,title:id,kind:'Part',children:[],links:[],revision:'1',source:'test'})
  const x={root:'shelf',revision:'foreign',machines:['other@1'],nodes:Object.fromEntries(
    ['shelf','inner','payable','r7'].map(id=>[id,node(id)]))}
  x.nodes.shelf.children=[{id:'inner',ref:'inner'},{id:'r7',ref:'r7'}]
  x.nodes.inner.children=[{id:'payable',ref:'payable'}]
  x.nodes.payable.links=[{id:'to-other',label:'peer',to:'r7'}]
  Object.assign(x.nodes.payable,{machine:'other@1',amount:'do not borrow',result:'no'})
  x.nodes.r7.machine='handover@1'
  const step=(s,type,extra)=>transition(x,s,{type,...extra})
  const start=step(initial(x),'enter',{pick:'inner'})
  const here=step(start,'select',{pick:'payable'})
  const away=step(here,'follow',{id:'to-other'})
  for(const s of [here,away]){
    const n=subject(x,s.visit)
    assert.equal(machineView(x,s.visit,n),null)
    for(const overlay of questions){
      const r=projection(x,{...s.visit,overlay},n)
      if(overlay!=='Structure')assert.equal(r.kind,'missing')
    }
    for(const type of ['seek','branch','inspect'])assert.throws(()=>step(s,type,{scenario:'fast'}))
  }
  assert.deepEqual(step(restore(x,save(x,away)),'back'),here)
  assert.equal(step(here,'up').visit.surface,'shelf')
  assert.equal(subject(x,step(here,'find',{id:'r7'}).visit).id,'r7')
})

test('all settlement states: view invariance, no hidden correction, no action on read or resume',()=>{
  const before=JSON.stringify(d)
  for(const [asOf] of settlement.controls[0].options)for(const [choice] of settlement.controls[1].options){
    const state=scenario(choice,asOf)
    const replay=reopen(state)
    for(const id of settlement.subjects){
      const n=d.nodes[id], view=machineView(d,state.visit,n)
      if(asOf<965)assert.doesNotMatch(JSON.stringify(view.panel),/3\.60|4,500|Correction/)
      for(const overlay of questions){
        const a=read(state,id,overlay)
        const b=projection(d,{...replay.visit,pick:null,overlay,z:1.3,x:44,view:'list'},n)
        assert.deepEqual(a,b)
        assert.notEqual(a.kind,'observed')
        if(choice!=='original'&&a.value!==read(scenario('original',asOf),id,overlay).value)
          assert.match(a.standing,/Hypothetical/)
      }
    }
  }
  assert.equal(JSON.stringify(d),before)
})

test('Stage 1b placement identities and 931 original links keep their exact addresses',()=>{
  const additions={payable:1,terms3:2,terms4:1}
  const graph=importedGraph(d).map(n=>[n.id,n.children.map(({position,...p})=>p),
    n.links.filter(l=>l.kind!=='identity').slice(0,n.links.length-(additions[n.id]??0))])
  assert.equal(sha(JSON.stringify(graph)),'b08cabceec4a200a8adfbfd6d6038c706c7f998eeddb2f66a9f4ecdf63023710')
})
