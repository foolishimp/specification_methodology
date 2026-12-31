// Sole synthetic subject. Regenerate the packet in memory for offline recheck.
import {makeReview} from '../../../code/executive/review.ts'
import {pathToFileURL} from 'node:url'
export async function synthetic(){
  const review = await makeReview({
    id:'synthetic-swatch', revision:'fixture-1', title:'SYNTHETIC colour swatch',
    request:'SYNTHETIC only. Show an imaginary blue square.',
    interpretation:'A private offline test of backlog text.',
    outcome:'One unchanged UTF-8 record.',
    constraints:['No implementation or dispatch.'], questions:[], steps:[],
    checks:['Preserve spaces, the final newline and the snowman ☃.'],
    proposal:'SYNTHETIC  blue square. Do nothing.'
  })
  return {review,previous:null}
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(JSON.stringify(await synthetic(),null,2))
