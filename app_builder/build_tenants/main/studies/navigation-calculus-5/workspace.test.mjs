import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogue} from './catalogue.mjs'
import {atlas,pathKey} from './geometry.mjs'
import {initial,transition,save} from './navigation.mjs'
import {capturePin,resolvePin,openPin,fresh,arrange,readWorkspace,storeWorkspace,workspaceKey,ids} from './workspace.mjs'

const d=catalogue(),world=atlas(d)
const act=(s,type,args={})=>transition(d,s,{type,...args})
const find=id=>act(initial(d),'find',{id})
const regional=find('regional')
const audit=act(regional,'select',{pick:'audit-copy'})
const select=act(act(audit,'overlay',{value:'Evidence'}),'seek',{time:420,role:'Supplier'})
const trial=act(select,'branch',{scenario:'fast'})
const pin=capturePin(trial.visit)

test('a pin replays the exact alias, question, clock, role and standing',()=>{
  const p=resolvePin(d,world,pin)
  assert.equal(p.title,'R7 · audit')
  assert.equal(p.result.value,'30 kWh')
  assert.match(p.context.summary,/Faster.*Supplier.*12:07:00/)
  assert.equal(p.pin.overlay,'Evidence')
  assert.equal(resolvePin(d,world,capturePin(audit.visit)).result.value,'Value unknown')
  const twin=resolvePin(d,world,capturePin(act(trial,'select',{pick:'terminal-copy'}).visit))
  assert.notEqual(twin.title,p.title)
  assert.equal(twin.result.value,p.result.value)
  const risk=act(trial,'overlay',{value:'Risk'})
  assert.match(resolvePin(d,world,capturePin(risk.visit)).result.value,/No risk mapping/)
})
test('visiting a pin preserves active cases, private layout, kept set and exact Back',()=>{
  const current=act(act(find('payable'),'branch',{scenario:'later'}),'keep')
  const before=save(d,current)
  const jumped=openPin(d,world,current,pin)
  assert.equal(pathKey(jumped.visit.path),pin.frame)
  assert.equal(jumped.visit.pick,pin.pick)
  assert.equal(jumped.visit.overlay,pin.overlay)
  assert.equal(jumped.visit.cases,current.visit.cases)
  assert.equal(jumped.visit.via,null)
  assert.equal(jumped.visit.mirror,null)
  assert.equal(jumped.positions,current.positions)
  assert.equal(jumped.kept,current.kept)
  assert.equal(save(d,act(jumped,'back')),before)
  assert.doesNotMatch(before,/hud|audit-copy/)
})
test('all placements have readable snapshots and trial alternatives remain separate',()=>{
  for(const f of world.frames.values())for(const site of f.sites){
    const v={...initial(d).visit,path:f.path,surface:f.id,pick:site.id}
    const p=resolvePin(d,world,capturePin(v))
    assert.ok(p.result.standing&&p.result.value!=null&&p.source,site.id)
  }
  const later=act(find('payable'),'branch',{scenario:'later'})
  assert.match(resolvePin(d,world,capturePin(later.visit)).result.value,/4,500/)
  const blocked=act(find('replay/decision'),'branch',{library:'missing'})
  assert.match(resolvePin(d,world,capturePin(blocked.visit)).context.summary,/refused/)
})
test('two local layouts round trip, facts are rederived and corrupt data has a safe fallback',()=>{
  let text=null
  const host={localStorage:{getItem:key=>{assert.equal(key,workspaceKey);return text},setItem:(key,v)=>{text=v}}}
  const current=fresh()
  current.panes.location.on=true
  const layouts=[{name:'Study',settings:current},{name:'Quiet',settings:fresh()}]
  const data={current,layouts,pins:[pin]}
  assert.equal(storeWorkspace(d,data,host),'')
  assert.deepEqual(readWorkspace(d,world,host),data)
  const base=JSON.parse(text)
  assert.doesNotMatch(text,/30 kWh|Supplier ·|positions|history|standing/)
  text=JSON.stringify({...base,pins:[{...pin,result:{value:'$999'},title:'Fake'}]})
  const stored=readWorkspace(d,world,host)
  assert.deepEqual(stored.pins,[pin])
  assert.equal(resolvePin(d,world,stored.pins[0]).result.value,'30 kWh')
  for(const diff of [{revision:'old'},{current:{...current,active:'ghost'}},{layouts:[...layouts,...layouts]},
    ...[{pick:'fake'},{frame:'[]'},{cases:{other:{}}},{z:1e8},{edge:'unknown'}].map(p=>({pins:[{...pin,...p}]}))]){
    text=JSON.stringify({...base,...diff})
    assert.match(readWorkspace(d,world,host).notice,/damaged/)
  }
  text='{'
  assert.equal(readWorkspace(d,world,host).pins.length,0)
  const blocked={get localStorage(){throw Error()}}
  assert.match(storeWorkspace(d,data,blocked),/session/)
  assert.deepEqual(readWorkspace(d,world,blocked).current,fresh())
})
test('docked, moved and folded instruments stay inside the board without intersections or use the tray',()=>{
  const {panes}=fresh()
  panes.location.fold=true
  panes.pins={...panes.pins,dock:'Float',x:5000,y:5000}
  for(const [w,h] of [[1160,710],[1440,700],[760,590]]){
    const boxes=arrange(panes,ids,w,h,'pins')
    assert.ok(boxes)
    assert.equal(boxes.pins.left,w-panes.pins.w)
    assert.equal(boxes.location.height,38)
    const used=[]
    for(const {left:x,top:y,width:a,height:b} of Object.values(boxes)){
      assert.ok(x>=0&&y>=0&&x+a<=w&&y+b<=h)
      for(const r of used)assert.ok(x+a<=r.left||x>=r.left+r.width||y+b<=r.top||y>=r.top+r.height)
      used.push({left:x,top:y,width:a,height:b})
    }
  }
  assert.equal(arrange(panes,ids,390,220),null)
})
