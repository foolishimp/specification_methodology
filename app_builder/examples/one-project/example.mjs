// Build input only. Recreate the example from the same checked proposal and model records.
import {readFileSync} from 'node:fs'
import {makeReview} from '../../build_tenants/main/code/executive/review.ts'
import {correct,selectReview,startHistory} from '../../build_tenants/main/code/executive/history.ts'
import {addApplication,addModels,createWorkspace,selectApp,verifyWorkspace} from '../../build_tenants/main/code/executive/project.ts'

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'))

export async function exampleProject(){
  const proposal=await makeReview(read('./brief.json'),read('../build-chain/rev-1/models.json'))
  const oil=await makeReview(read('../briefs/oil.json'),read('../oil-app/models.json'))
  let choices=await startHistory({review:oil,previous:null})
  for(const change of read('./alternatives.json')){
    choices=await correct(selectReview(choices,oil.id),change)
  }
  let project=createWorkspace('multiverse-and-oil','Multiverse and oil')
  project=await addApplication(project,await startHistory({review:proposal,previous:null}))
  project=await addApplication(project,await startHistory(read('../embedding/review.json')))
  project=await addApplication(project,choices)
  project=await addModels(project,read('../workstreams/models.json'))
  return verifyWorkspace(selectApp(project,proposal.brief.id))
}
