import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {assembled} from './stage.mjs'

const tests=['selection.test.mjs','journey.test.mjs']
await assembled(tests, (cwd,tenant)=>{
  const options={cwd,stdio:'inherit'}
  execFileSync(join(tenant,'node_modules/.bin/tsc'),['--strict','--noEmit','--skipLibCheck',
    '--target','es2022','--module','esnext','--moduleResolution','bundler','candidate/selection.ts'],options)
  execFileSync(process.execPath,['--test',...tests],options)
})
