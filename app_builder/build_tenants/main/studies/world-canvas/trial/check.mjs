import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {prepare,execute} from '../viewport/builder.mjs'

const cwd=fileURLToPath(new URL('.',import.meta.url))
const file=name=>new URL(name,import.meta.url)
const sources=()=>Object.fromEntries([
  ...readdirSync(cwd).filter(name=>/\.(mjs|jsx|css)$/.test(name)).sort(),
  '../board.jsx','../app.jsx','../desk.jsx','../places.mjs','../instruments.jsx','../inspector.jsx',
  '../panes.jsx','../layout.mjs','../build.mjs','../../../tests/observers.mjs',
  '../Tuning.jsx','../tuning.mjs','../../../tests/canvas-tuning.test.ts','../comparison-drill.json','../comparison-tuning.json',
  '../arrangement.mjs','../comparison-arrange.json','../comparison-position.json','../comparison-detail.json','../comparison-shift.json',
  '../comparison-zones.json','../comparison-recursive.json','../world-frame.jsx',
  '../visits.mjs','../../../code/map-input.mjs','../../../code/map-input.d.mts',
  '../../../code/projects/Map.tsx','../../../code/world-board.tsx','../../../code/canvas-view.tsx',
  '../../../../../examples/canvas-controls/models.json','../../../../../examples/canvas-controls/project.json',
  '../../../design/editor/Controls.lean','../../../design/editor/Selection.lean','../../../design/editor/Window.lean',
  '../../../design/editor/controls.mjs','../../../design/editor/controls.json',
  '../navigation.mjs','../operations.jsx','../../navigation-calculus-5/input.mjs','../../navigation-calculus-5/geometry.mjs',
  '../style.css','../art.jsx','../viewport/builder.mjs','../comparison-editor.json',
  '../comparison-zoom.json','../comparison-independent.json','../comparison-living.json','../../../tests/independent-canvas.mjs',
  '../compare.mjs','../workspace.test.mjs','../../../tests/canvas-navigation.test.ts',
  '../../one-world/stage.mjs','../../one-world/inputs.json','../../../package-lock.json',
  ...Object.keys(JSON.parse(readFileSync(file('../comparison-recursive.json'))).sources).map(name=>'../'+name)
].map(name=>[name,createHash('sha256').update(readFileSync(file(name))).digest('hex')]))
const initial=sources()
const data=execute(await prepare(),'original')
const record='evidence-recursive-'+data.pins.uri.split('/').at(-2)+'.json'
const source=JSON.stringify(data)
function exercise(control) {
  const args=control?['--import','./mutate.mjs','exercise.mjs']:['exercise.mjs']
  const {stdout,stderr,status,error}=spawnSync(process.execPath,args,{
    cwd,input:source,timeout:240000,encoding:'utf8',env:{...process.env,TRIAL_CONTROL:String(control)}})
  if(error)throw error
  if(!stdout||!([0,1].includes(status)))throw Error('Infrastructure failure '+stderr)
  const reply=JSON.parse(stdout)
  if(!control){
    assert.equal(status,0,'Unmodified study failed '+stdout)
    return reply.results
  }
  assert.equal(status,1,'Control '+control+' escaped detection: '+stdout)
  assert.equal(reply.rejected,control,'Unexpected failure in control '+control+': '+stdout+stderr)
  return reply.observed
}
const passed=exercise(0)
const evidence={}
for(const n of [6,7,1,2,3,4,5,8,9]){
  assert.ok(passed[n])
  const red=exercise(n)
  evidence[n]={passed:passed[n],rejected:red}
  console.log('Check '+n+' passed and rejected its control',JSON.stringify(evidence[n]))
}
assert.deepEqual(sources(),initial,'Source changed during the trial')
const report={node:process.version,inputs:initial,builder:data.pins,observation:data.digest,checks:evidence}
if(process.argv.includes('--record')){
  writeFileSync(file(record),JSON.stringify(report,null,2)+'\n',{flag:'wx'})
  console.log('Recorded '+record)
}
if(process.argv.includes('--verify')){
  const archived=JSON.parse(readFileSync(file(record)))
  // Scheduling changes how many replies arrive, including at the initial cut.
  // All replies must pass; the bad run must actually mix two positions.
  for(const r of [archived,report]){
    const pair=r.checks[5]
    assert.equal(pair.passed.firstMismatch,null)
    assert.ok(pair.rejected.firstMismatch>0)
    for(const item of [pair.passed,pair.rejected]){
      assert.ok(item.checked>0 && item.positions.length>=4 && item.positions.includes(6))
    }
    delete r.checks[5]
  }
  assert.deepEqual(report,archived)
  console.log('Recorded sources and outcomes match, allowing for poll timing')
}
