import type {Review} from '../review.ts'

// The host gets the exact note preview and the minimum information needed to
// associate a correction with a review. No other draft or host state is included.
export type Correction={review:string,revision:string,step:string|null,feedback:string}
export type Intake={path:string,sha256:string,lane:'backlog'}
// The local host requests selection only on download or when leaving a review.
export const cursorRequest='multiverse/history-cursor'
export const cursorKey='multiverse/selection'
export type Embedding={ticket?:Intake,step?:string|null,compare?:boolean,select?:(step:string|null)=>void,
  share?:(context:Correction,text:string)=>Promise<void>}

export function handback(review:Review,index:number,feedback:string){
  const {brief:b}=review
  const step=b.steps[index]
  const context:Correction={review:review.id,revision:b.revision,step:step?.id??null,feedback}
  const scope=step?'Step '+(index+1)+' · '+step.title+' ('+step.id+')':'Whole proposal'
  const note=['Feedback on '+b.title+' · Revision '+b.revision+' ('+b.id+')',scope,'Review '+review.id,'',feedback].join('\n')
  return {scope,note,context}
}
