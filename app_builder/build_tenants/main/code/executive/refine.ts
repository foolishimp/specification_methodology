// T-017. Supply a complete proposed flow against one exact project member.
// A structural revision cannot consume a pending correction or answer a question.
import {Brief,makeReview} from './review.ts'
import {currentPacket,type History} from './history.ts'
import {activeHistory,sources,type Workspace} from './project.ts'

export async function refine(w:Workspace,expected:string,value:unknown):Promise<History>{
  const h=activeHistory(w)
  if(!h||h.current!==expected)throw Error('Stale parent. Read the current application before revising.')
  if(h.pending)throw Error('Answer or discard the pending correction first.')
  const {review:parent}=currentPacket(h)
  const brief=Brief.parse(value)
  if(h.reviews.some(r=>r.brief.revision===brief.revision))throw Error('Choose a fresh revision.')
  const questions=[...brief.questions]
  for(const prior of parent.brief.questions){
    const index=questions.indexOf(prior)
    if(index<0)throw Error('Retain each unanswered question in the revised brief.')
    questions.splice(index,1)
  }
  const review=await makeReview(brief,sources(w).map(s=>s.model),parent,h.reviews)
  return {...h,reviews:[...h.reviews,review],current:review.id,step:null}
}
