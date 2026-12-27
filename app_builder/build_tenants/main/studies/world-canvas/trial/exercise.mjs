import {growth,crowded,identity} from './spatial.test.mjs'
import {Falsified,results} from './verdict.mjs'
import {scheduleChecks} from './live.test.mjs'

const only=Number(process.env.TRIAL_CONTROL)||0
try {
  let input=''
  for await(const chunk of process.stdin)input+=chunk
  const run=JSON.parse(input)
  if(!only||only===6||only===7)await growth(run)
  if(!only||only<=5)await scheduleChecks(only)
  if(!only||only===8)await crowded(run)
  if(!only||only===9)await identity(run)
  console.log(JSON.stringify({results}))
}catch(error){
  if(!(error instanceof Falsified))throw error
  console.log(JSON.stringify({rejected:error.n,observed:error.observed}))
  process.exitCode=1
}
