import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const options={cwd:fileURLToPath(new URL('.',import.meta.url)),stdio:'inherit'}
execFileSync('../../node_modules/.bin/tsc',['--noEmit','--strict','--skipLibCheck','--module','esnext','--target','es2022',
  '--moduleResolution','bundler','--allowImportingTsExtensions','--noUnusedLocals','--noUnusedParameters',
  'candidate/camera.ts','candidate/expand.ts','candidate/machine.ts'],options)
for (const args of [['--test','machine.test.mjs','workspace.test.mjs'],['compare.mjs'],['browser.mjs']])
  execFileSync(process.execPath,args,options)
