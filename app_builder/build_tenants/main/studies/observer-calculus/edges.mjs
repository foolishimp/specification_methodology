// Additional checks after the read-only T-041 recheck. Keep all seven reviewed
// files unchanged and test the distinction between a decision and a field.
import assert from 'node:assert/strict'
import {catalogue} from './inputs.mjs'
import {owner, reader, instances} from './harbour.mjs'
import {openHUD} from './hud.mjs'

const data = catalogue(), m = owner(data)
m.start('original')
m.advance('original',300)
const r = reader(data.revision,m.prefix)
r.time(300)
r.grant('Ada',{share:false})
r.grant('Ben')
const q = {subject:'terminal',role:'Receiver',time:300,revision:data.revision,
           instanceId:instances.original,branch:'original'}
const denied = {status:'withheld'}
assert.deepEqual(r.deliver('Ben',r.request('Ada',q,'Ben'),q),denied)
const positive = r.request('Ada',q)
m.advance('original',360)
r.time(360)
const delayed = r.deliver('Ada',positive,q)
assert.equal(delayed.decision,'held')
assert.equal(delayed.time,300)
assert.equal(delayed.regionalKWh,null)
const hud = openHUD(data)
hud.nav('B',{type:'seek',time:360})
hud.nav('B',{type:'select',pick:'gate'})
const answer = hud.paint('B','Ada',r)
assert.equal(answer.subject,'substation')
assert.deepEqual([answer.status,answer.decision],['supported','held'])
assert.equal(answer.focus.readingKWh,null)
assert.equal(answer.regionalKWh,30)
hud.close()
const valid = m.prefix('original',300)
for (const invalid of [null, {...valid, revision:'other'}, {...valid, branch:'fast'},
                       {...valid, instanceId:'other'}, {...valid, through:420}]) {
  const broken = reader(data.revision,() => invalid)
  broken.grant('Ben')
  broken.time(300)
  assert.deepEqual(broken.deliver('Ben',broken.request('Ben',q),q),denied)
}
console.log('Share refusal, delayed positive, decision vs. focus and five invalid histories passed')
