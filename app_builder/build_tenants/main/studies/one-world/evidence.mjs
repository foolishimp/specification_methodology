import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
export function record(name,value){if(process.env.MV_PROOF_EVIDENCE)writeFileSync(join(process.env.MV_PROOF_EVIDENCE,name+'.json'),JSON.stringify(value,null,2)+'\n')}
