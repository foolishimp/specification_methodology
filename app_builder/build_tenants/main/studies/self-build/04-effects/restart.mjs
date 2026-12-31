// A fresh Node process receives only a private JSON checkpoint and operator inputs.
import {readFileSync} from 'node:fs'
import {protect} from './powers.ts'
const args=JSON.parse(readFileSync(0,'utf8'))
process.stdout.write(JSON.stringify(protect(...args)))
