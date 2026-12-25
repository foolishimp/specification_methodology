// Extract only the bound evidence from a separately verified workspace.
import {readFileSync} from 'node:fs'
import {verifyWorkspace} from '../../executive/project.ts'
import {sample} from '../builder.ts'
import {readEvidence} from './evidence.ts'

const workspace=await verifyWorkspace(JSON.parse(readFileSync(process.argv[2],'utf8')))
const selected=workspace.applications.find(h=>h.current===sample.review)
if(!selected)throw Error('Select the inducted Builder revision first.')
console.log(JSON.stringify(readEvidence(selected.reviews.find(r=>r.id===sample.review)),null,2))
