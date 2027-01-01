import {build} from 'esbuild'
import {join} from 'node:path'
import {readFile} from 'node:fs/promises'
import {assembled} from '../../studies/project-play/stage.mjs'
import {inputs,resolve,sha} from '../../design/observe/project.mjs'

// Only the public citation and the actual simulation engine enter the offline
// page. Never bundle private visits, the workspace or a host connection.
export async function receiptProgram(){
  const files=inputs()
  const link=JSON.parse(files.relation)
  const supported=resolve(files,link.selection)
  if(supported.status!=='supported')throw Error('Receipt witness unavailable')
  const receipt=JSON.parse(files.receipt)
  const members=JSON.parse(files.shared).members
  const code=await readFile(new URL('./play.mjs',import.meta.url),'utf8')
  return assembled([],async (dir,tenant)=>{
    const {runTrade}=await import(join(dir,'session.mjs'))
    const run=runTrade('record',link.question.position)
    if(!run.select('a',link.event)||sha(JSON.stringify(run.pane('a').answer))!==receipt.projection)
      throw Error('The original projection changed')
    const result=await build({stdin:{contents:code,resolveDir:tenant,sourcefile:'receipt-play.mjs'},
      bundle:true,write:false,minify:true,format:'iife',globalName:'MultiverseReceipt',target:'es2022',
      define:{__CITATION__:JSON.stringify({members,link,receipt})}})
    return result.outputFiles[0].text
  })
}
