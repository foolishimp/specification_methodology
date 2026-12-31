// Render the same components without DOM events. This cannot measure layout or focus.
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import assert from 'node:assert/strict'
import d from 'study:catalogue'
import {App} from './app.jsx'
import {initial,transition,save,restore} from './navigation.mjs'

const act=(s,type,fields={})=>transition(d,s,{type,...fields})
const render=(s,dialog)=>renderToStaticMarkup(<App start={restore(d,save(d,s))} dialog={dialog}/>)
const find=(s,id)=>act(s,'find',{id})
const original=find(initial(d),'terminal')
const fast=act(original,'branch',{scenario:'fast'})
const queued=act(fast,'branch',{scenario:'queue'})
for(const [start,label,values] of [
  [original,'Simulated · synthetic timing',['No eligible charge','Held at close','Settlement held']],
  [fast,'Hypothetical · Faster',['$6.00 eligible','Eligible · $6.00','Approval open']],
  [queued,'Hypothetical · Queued',['No eligible charge','Held at close','Settlement held']]
]){
  for(const view of ['map','list'])for(const [i,value] of ['Cost','Evidence','Risk'].entries()){
    const s=act(act(find(start,'atlas'),'pivot',{view}),'overlay',{value})
    const html=render(s)
    const button=html.split('<button').find(part=>part.includes('data-focus="site:harbour"')).split('</button>')[0]
    assert.ok(button.includes('class="standing">'+label+'</span><span>'+values[i]+'</span>'),view+' '+label+' '+value)
    assert.ok(html.includes('Harbour R7 · '+label))
    assert.ok(render(act(s,'select',{pick:'harbour'})).split('<aside')[1].includes(label))
  }
}
let s=act(act(fast,'seek',{complete:false}),'overlay',{value:'Evidence'})
assert.match(render(find(s,'regional')),/Hypothetical · Faster · Incomplete inbox · Partial total.*30 kWh · 1 reading/)
s=act(find(s,'regional'),'select',{pick:'audit-copy'})
s=act(s,'seek',{role:'Supplier',time:420})
const mirror=act(s,'inspect')
for(const state of [mirror,act(mirror,'inspect')]){
  const card=render(state).split('class="reflection"')[1].split('</section>')[0]
  for(const text of ['regional / audit-copy','12:07:00','12:05:00','Supplier','Incomplete','Hypothetical · Faster','R7 simulated handover','Evidence','cases.mjs'])
    assert.ok(card.includes(text),text)
}
s=act(s,'keep')
assert.match(render(s),/Remove from kept/)
s=act(s,'select',{pick:'terminal-copy'})
assert.match(render(s),/Keep subject/)
const dialog=render(act(s,'keep'),'kept').split('<dialog')[1]
assert.match(dialog,/R7 · audit.*audit-copy.*Hypothetical · Faster.*R7 · terminal.*terminal-copy/)
console.log('Rendered 18 overview variants and their selections, partial total, nested origin and both kept aliases')

const evidence=act(original,'overlay',{value:'Evidence'})
const inspector=state=>render(state).split('<aside')[1].split('</aside>')[0]
const terminal=inspector(evidence)
assert.match(terminal,/data-kind="simulated".*Simulated · synthetic timing.*Held at close/)
assert.doesNotMatch(terminal,/observed|recorded/i)
const gap=inspector(act(evidence,'seek',{complete:false}))
assert.match(gap,/data-kind="missing".*Incomplete inbox.*Decision unknown/)
assert.doesNotMatch(gap,/data-kind="observed"/)
const kept=render(act(evidence,'keep'),'kept').split('<dialog')[1]
assert.match(kept,/Simulated · synthetic timing.*Held at close/)
assert.doesNotMatch(kept,/recorded fixture|data-kind="observed"/)
const capture=inspector(act(evidence,'inspect'))
assert.match(capture,/Observed · local reader snapshot.*Simulated · synthetic timing.*Held at close/)
assert.match(capture,/R7 simulated handover · assumed timing/)
for(const id of ['m2','r8','r9','capacity','substation']){
  const panel=inspector(find(evidence,id))
  assert.doesNotMatch(panel,/Held at close|No qualifying receipt|effect on charge|Formal rate|Observed ·/)
}
assert.match(inspector(find(evidence,'r7')),/data-kind="missing".*Value unknown.*Energy terminal · effect on charge/)
assert.match(inspector(find(evidence,'run0')),/Observed · retained run/)
const independent=inspector(act(find(fast,'r9'),'seek',{time:360}))
assert.match(independent,/Simulated · fixed R9 timing.*30 kWh/)
assert.doesNotMatch(independent,/Hypothetical · Faster|Eligible ·/)
console.log('F-1 rendered Original, incomplete decision, saved and captured standing, scoped meter, retained run and independent R9')

const proposal=find(act(fast,'overlay',{value:'Evidence'}),'payable')
const copy=act(proposal,'branch',{scenario:'later'})
const beforeCorrection=act(proposal,'seek',{asOf:964})
assert.doesNotMatch(render(beforeCorrection),/Correction · 16:05|3\.60|4,500/)
assert.match(inspector(proposal),/Derived · synthetic G7.*4,250\.00.*Correction · 16:05.*excluded/)
assert.match(inspector(copy),/Hypothetical · 16:10 copy.*4,500\.00.*16:05.*selected.*250\.00/)
for(const state of [proposal,copy]){
  const trial=state===copy
  const amount=trial?'USD 4,500.00':'USD 4,250.00'
  const standing=trial?'Hypothetical · 16:10 copy':'Derived · synthetic G7'
  for(const view of ['map','list']){
    const html=render(act(state,'pivot',{view}))
    const button=html.split('<button').find(p=>p.includes('data-focus="site:payable"')).split('</button>')[0]
    assert.ok(button.includes(standing)&&button.includes(amount))
    if(view==='map')assert.ok(button.includes('aria-description="'+standing+' · '+amount))
    assert.doesNotMatch(html,/Harbour R7|hypothetical · Faster|Receiver inbox/i)
  }
  const card=inspector(act(state,'inspect'))
  assert.ok(card.includes(amount)&&card.includes(standing)&&card.includes('TRADE.md'))
  assert.ok(card.includes('cutoff '+(trial?'16:10':'16:00')))
  const row=render(act(state,'keep'),'kept').split('<dialog')[1]
  assert.ok(row.includes(standing)&&row.includes(amount))
  const rollup=render(act(state,'up')).split('class="contextBar"')[1].split('</div>')[0]
  assert.ok(rollup.includes(standing)&&rollup.includes(amount))
}
const noHistory=inspector(act(proposal,'branch',{scenario:'latest'}))
assert.match(noHistory,/Publication history missing.*Payable blocked.*Amount blocked.*Tuesday 10 March/)
assert.doesNotMatch(noHistory,/4,250|4,500/)
const fixing=act(copy,'follow',{id:'payable#1'})
assert.match(inspector(fixing),/3\.60.*16:05.*selected/)
assert.equal(render(act(fixing,'back')),render(copy))
assert.match(inspector(find(copy,'terminal')),/Hypothetical · Faster.*Eligible/)
console.log('G7 markup: as-of, correction, blocked amount, date, branch, roll-up, map description, list, capture, kept and returned views')

const ledger='history/oil-accounts@1/batch', twin='oil-app/oil-accounts@1/batch'
const from=find(initial(d),'history/proposal/delivery-review@B/adjust')
const through=(s,id,to)=>act(s,'follow',{id:d.nodes[id].links.find(l=>l.to===to).id})
const first=through(from,from.visit.pick,ledger)
const second=act(through(first,ledger,twin),'keep')
for(const state of [first,act(second,'back'),act(second,'find',{kept:0})]){
  const html=render(state)
  const here=state.visit.pick
  assert.ok(html.includes('data-record="'+d.nodes[here].record+'"'))
  assert.ok(html.includes('data-peer="'+(here===ledger?twin:ledger)+'"'))
  assert.match(html,/No authority or replacement/)
  if(here===ledger)assert.match(html,/36f058bb01a06b98/)
}
const triple=render(find(initial(d),'history/calculus@1'))
assert.equal((triple.match(/data-peer=/g)??[]).length,2)
assert.doesNotMatch(triple,/data-peer="[^"]*calculus@2/)
console.log('Shared records: ledger route, project membership, twin, Keep, Back and three calculus records')

const routeStart=find(initial(d),d.nodes.mv.shortcut.to)
assert.match(inspector(initial(d)),/Run project recovery/)
assert.match(inspector(routeStart),/Observed · local execution.*Follow “reads” → transfer@1\/place/)
const trace=through(routeStart,'replay/decision','replay/result')
const changedLibrary=act(trace,'branch',{library:'changed'})
const absent=act(trace,'branch',{library:'missing'})
assert.match(inspector(changedLibrary),/Hypothetical · Edit transfer@1[\s\S]*Recovery · conflict/)
assert.match(inspector(absent),/Trail 7 → 7 · recovery@1\/match[\s\S]*1 support gap/)
assert.match(inspector(absent),/Runtime project · Follow decision → result/)
assert.doesNotMatch(inspector(absent),/Observed · local execution/)
assert.match(inspector(act(absent,'back')),/Trail 7 → 8 · transfer@1\/place/)
const transitionNode=through(absent,'replay/result','replay/update')
const sourceNode=through(transitionNode,'replay/update','replay/match')
for(const [state,fn] of [[transitionNode,'update'],[sourceNode,'findModel']]){
  const html=inspector(state)
  assert.ok(html.includes('export function '+fn))
  assert.ok(html.includes(d.sources[d.nodes[state.visit.pick].source]))
  assert.match(html,/Generated Model[\s\S]*Generated Project/)
}
const blocked=act(transitionNode,'overlay',{value:'Evidence'})
for(const view of ['list','map']){
  const html=render(act(blocked,'pivot',{view}))
  const button=html.split('<button').find(s=>s.includes('data-focus="site:replay/update"')).split('</button>')[0]
  assert.ok(button.includes('Hypothetical · Omit transfer')&&button.includes('refused'))
}
assert.match(inspector(act(act(blocked,'inspect'),'inspect')),/Prior visit · replay\/update[\s\S]*Follow result → update/)
console.log('Local Product replay, implementation excerpts, hypothetical refusal, map, list, nested inspection and return')

const mixed=render(act(initial(d),'zoom',{z:1.6}))
assert.ok(mixed.includes('data-region="harbour"')&&mixed.includes('data-pick="harbour"'))
assert.ok(/preview"[^>]*aria-hidden="true"/.test(mixed))
const seam=render(act(initial(d),'zoom',{z:1.87}))
for(const id of ['harbour','trade','mv']){
  assert.ok(seam.includes('data-region="'+id+'"'))
  assert.ok(seam.includes('data-frame="'+id+'"'))
}
assert.ok(seam.includes('data-pick="g7"')&&seam.includes('data-pick="cost-model"')&&!seam.includes('data-pick="terminal"'))
console.log('Shared atlas markup: mixed parent/child detail, live Harbour, Trading desk and Multiverse controls')

assert.ok(!mixed.includes('Energy terminal'))
assert.ok(!seam.includes('data-pick="harbour"'))
assert.ok(render(find(initial(d),'verbs')).includes('aria-label="Operation · Back"'))

import {MapView} from './Map.jsx'
import {defaults} from './detail.mjs'
const mapMarkup=(state,prefs)=>renderToStaticMarkup(<MapView d={d} state={state} preference="auto" prefs={{...defaults,...prefs}}/>)
const floorMarkup=mapMarkup(act(initial(d),'zoom',{z:.45}),{mode:'Maximum'})
assert.match(floorMarkup,/data-marks="761" data-expanded="151" data-links="482" data-cross="657"/)
assert.ok(!floorMarkup.includes('class="island"'))
assert.ok(floorMarkup.includes('Enter area Harbour Works'))
const limited=mapMarkup(original,{mode:'Hold',held:['[]'],mini:'open'})
assert.ok(limited.includes('Show in Automatic')&&limited.includes('data-scope="[&quot;harbour&quot;]"'))
const options=render(original,'areas')
assert.ok(options.includes('Detail for Harbour Works › Energy terminal › Supply entrance'))
assert.ok(options.includes('West meter · m1')&&options.includes('West meter · m2'))
assert.ok(render(original,'views').includes('View name'))
console.log('Maximum floor marks, collapsed recovery, enclosing minimap, area and view controls')

for(const prefs of [{mode:'Maximum'},{mode:'Hold',held:['[]','["chain"]']},{mode:'Custom',rules:{'["chain"]':'Maximum'}}]){
  const html=mapMarkup(act(initial(d),'overlay',{value:'Evidence'}),prefs)
  const controls=html.split('<button').map(part=>part.split('</button>')[0]).filter(part=>part.includes('data-frame="chain"'))
  assert.ok(controls.length>=7)
  for(const item of controls){
    assert.match(item,/site micro/)
    assert.match(item,/aria-label=".+?" aria-description=".+?" title=".+?"/)
    assert.doesNotMatch(item,/class="plate"|badge tagged/)
  }
}
console.log('Compact network symbols retain names and readings across Maximum, Hold and Custom')

import {drawings} from './presentation.mjs'
import {atlas} from './geometry.mjs'
const atlas5=atlas(d)
const paint=(state,drawing,prefs=defaults)=>renderToStaticMarkup(<MapView
  d={d} drawing={drawing} state={state} prefs={prefs} preference="auto"/>)
const cameraKey=html=>html.match(/data-camera="([^"]+)"/)[1]
for(const state of [initial(d),...atlas5.root.sites.map(p=>find(initial(d),p.ref))]){
  const saved=save(d,state)
  const pictures=drawings.map(drawing=>paint(state,drawing))
  assert.equal(new Set(pictures.map(cameraKey)).size,1)
  for(const html of pictures){
    assert.doesNotMatch(html,/animateMotion|indefinite/)
    for(const p of d.nodes[state.visit.surface].children)
      assert.ok(html.includes('data-focus="site:'+p.id+'"'),p.id+' missing on '+state.visit.surface)
  }
  assert.match(pictures[0],/class="art"/)
  assert.match(pictures[1],/instrumentTitle/)
  assert.match(pictures[2],/instrumentReading|class="totals"/)
  assert.doesNotMatch(pictures[1]+pictures[2],/class="island"/)
  assert.equal(save(d,state),saved)
}
const sheet=paint(initial(d),'Process')
assert.equal(sheet.split('class="binding"').length-1,atlas5.root.edges.length)
assert.match(sheet,/data-kind="relation" data-from="mv" data-to="harbour"/)
assert.doesNotMatch(paint(original,'Process'),/class="binding"/)
const modelWithInput=[...atlas5.frames.values()].find(f=>f.edges.some(e=>e.edge.kind==='input'))
assert.match(paint(find(initial(d),modelWithInput.id),'Process'),/class="binding" data-kind="input"/)
const readout=paint(initial(d),'Operations')
assert.match(readout,/Observed · local execution/)
assert.match(readout,/G7 settlement.*USD 4,250/)
assert.match(readout,/Simulated · synthetic timing.*Held at close/)
assert.match(paint(find(fast,'atlas'),'Operations'),/Hypothetical · Faster.*Eligible · \$6.00/)
for(const drawing of drawings){
  const full=paint(initial(d),drawing,{...defaults,mode:'Maximum'})
  assert.match(full,/data-marks="761" data-expanded="151" data-links="482" data-cross="657"/)
  const alias=act(find(fast,'regional'),'select',{pick:'audit-copy'})
  assert.match(paint(alias,drawing),/aria-pressed="true" aria-label="R7 · audit"/)
}
console.log('Three drawings at overview and all seven worlds, directed links, trial and alias continuity')

import {Instrument} from './renderers.jsx'
import {reading} from './presentation.mjs'
const card=(id,width,height)=>renderToStaticMarkup(<Instrument drawing="Operations"
  n={d.nodes[id]} title={d.nodes[id].title} result={reading(d,initial(d).visit,d.nodes[id],'Operations')}
  width={width} height={height} Glyph={()=>null}/>)
assert.match(card('trade',93,68),/>Derived</)
assert.doesNotMatch(card('trade',93,68),/USD|4,250/)
assert.match(card('trade',216,150),/>USD 4,250.00</)
assert.doesNotMatch(card('audit',76,61),/Value unknown/)
assert.match(card('chain',93,68),/>9 places</)
console.log('Compact instruments keep complete cues and full-size cards retain the amount')

import {Desk} from './HUD.jsx'
import {fresh,capturePin,resolvePin} from './workspace.mjs'
const hudOriginal=initial(d)
const hudMarkup=render(hudOriginal,'hud')
for(const control of ['Personal HUD','Pin observation','Configure Location','Configure Observations','Configure Minimap','Configure Activity','Configure Copilot','HUD layout name','Save layout','Reset HUD'])
  assert.ok(hudMarkup.includes(control),control)
assert.doesNotMatch(render(hudOriginal,null),/data-instrument=/)
const hudTrial=act(act(find(fast,'regional'),'select',{pick:'audit-copy'}),'seek',{time:420})
const frozen=capturePin(hudTrial.visit)
const personal=fresh()
personal.panes.pins.on=true
const readingPane=renderToStaticMarkup(<Desk h={{phone:{},current:personal,panes:personal.panes,pins:[frozen],
  resolved:[resolvePin(d,atlas5,frozen)]}} d={d} state={find(hudOriginal,'payable')}/>)
for(const term of ['Frozen','R7 · audit','Hypothetical · Faster','30 kWh','12:07:00 UTC','audit-copy','Visit place','Remove observation'])
  assert.ok(readingPane.includes(term),term)
console.log('Personal HUD settings and a frozen audit occurrence beside the G7 trial')

import {Canvas} from './Map.jsx'
import {camera,project,moveCamera} from './geometry.mjs'
function accessAt(frame,c,size,prefs,pick=null){
  const v={...initial(d).visit,path:frame.path,surface:frame.id,pick}
  const sets=drawings.map(drawing=>{
    const html=renderToStaticMarkup(<Canvas d={d} drawing={drawing} world={atlas5} current={frame}
      v={v} c={c} size={size} prefs={prefs}/>)
    return [...html.matchAll(/<button [^>]+>/g)].map(([tag])=>{
      const attr=name=>tag.match(new RegExp(name+'="([^"]*)"','i'))?.[1]
      return [attr('data-frame'),attr('data-pick'),attr('tabindex'),attr('aria-label'),tag.includes('districtLabel')]
    })
  })
  for(const set of sets.slice(1))assert.deepEqual(set,sets[0])
  return sets[0].filter(([f,p,tab])=>p&&tab==='0').map(([f,p])=>f+'/'+p)
}
{
  const size={w:1058,h:622},frame=atlas5.frames.get('["harbour"]')
  const audit=atlas5.frames.get('["harbour","audit"]')
  const start=camera(frame,{x:0,y:0,z:1},size)
  const anchor=project(start,audit.sites.find(p=>p.id==='source'))
  const step=moveCamera(atlas5,size,start,anchor,anchor,1/1.24)
  assert.equal(step.k,2.3620803159973667)
  for(const mode of ['Maximum','Hold']){
    const prefs={...defaults,mode,held:[...atlas5.frames.keys()]}
    const targets=accessAt(audit,step,size,prefs,'source')
    assert.equal(targets.length,10)
    assert.ok(targets.includes('regional/r9'))
    assert.equal(accessAt(audit,start,size,prefs,'source').length,13)
    assert.equal(accessAt(audit,moveCamera(atlas5,size,step,anchor,anchor,1/1.24),size,prefs,'source').length,0)
  }
  for(const site of atlas5.root.sites){
    const f=site.inside,fit=camera(f,{x:0,y:0,z:1},size)
    accessAt(f,{...fit,x:fit.x+180/fit.k,y:fit.y-90/fit.k},size,defaults)
    accessAt(f,{...fit,k:fit.k*.8},size,{...defaults,mode:'Maximum'})
  }
  const phone={w:390,h:245}
  accessAt(atlas5.root,camera(atlas5.root,{x:0,y:0,z:.64},phone),phone,{...defaults,mode:'Minimal'})
}
console.log('Identical map buttons, labels and tab stops including Harbour 13 / 10 / 0 and Automatic fringes')
