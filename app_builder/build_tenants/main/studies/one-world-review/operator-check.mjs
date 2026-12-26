// Portable reproduction of the coordinator's two post-correction matrices.
// This is comparison evidence against the public kit, separate from QA.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {stage} from '../one-world/stage.mjs'
import {supplements,operations} from '../../parallel/v3/check.mjs'

const workspace = await stage()
try {
  const load = lane => import(pathToFileURL(join(workspace.tenant,
    'code/simulation/continuous', lane, 'index.ts')).href)
  const {compile} = await load('models'), {simulate} = await load('simulation')
  const {read} = await load('platform'), {diagnose} = await load('analysis')
  const x = supplements('optional')[3]
  const {format, publications, commands} = x
  const matrices = {
    grid: [1311,1320,1328,1352].map(t => [t,t]),
    windows: [[0,0],[1280,1328],[1310,1310],[1320,1311],[1320,1320],
      [1352,1311],[1352,1320],[1352,1328],[1352,1352],[1361,1361]]
  }
  for (const [matrix, windows] of Object.entries(matrices)) {
    let count = 0, compared = 0
    for (const rule of ['hard','wait','partial'])
      for (const start of [1280,1288,1311,1320])
        for (const [compute,record,deliver] of [[1,7,22],[1,7,23],[1,7,24],
          [1,7,31],[1,7,32],[1,7,33],[1,7,null],[25,7,0],[1,7,0]]) {
          const input = {format,publications,application:{...x.application,rule},
            inputs:{...x.inputs,start,compute,record,deliver,through:1361}}
          const plan = await compile(input)
          assert.deepEqual(plan, operations.models(input))
          const s = {format,plan:plan.plan,commands}
          const {history} = await simulate(s)
          assert.deepEqual(history, operations.simulation(s).history)
          count++
          for (const role of ['controller','desk','record'])
            for (const [known,effective] of windows) {
              const {subject,trial,branch} = history
              const question = {subject,trial,branch,role,position:known,known,effective}
              const r = {format,history,question,
                grant:{...x.grant,subject,trial,branch,role},
                request:{...x.request,id:'operator-'+(compared+1)}}
              const answer = await read(r)
              assert.deepEqual(answer, operations.platform(r))
              const a = {format,answer:answer.reply.answer}
              assert.deepEqual(await diagnose(a), operations.analysis(a))
              compared++
            }
        }
    console.log(JSON.stringify({matrix,count,compared,errors:0}))
  }
} finally {
  await workspace.close()
}
