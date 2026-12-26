import {FORMAT,authorize,canonical,clone,keys,requireThat,same,type Data} from './index.ts'

const integer=(v:any)=>Number.isSafeInteger(v)
const scope=(q:Data)=>canonical([q.subject,q.trial,q.branch,q.role])
const hasText=(v:any)=>typeof v==='string'&&v.length>0
/** Validate transport data without raw history. The owner remains trusted to
 * attest facts; this rejects miscorrelation, future fields and undeclared data. */
export function validateReply(output:Data,pending:Data,grant:Data,minimum:number|null=null):Data {
  authorize(pending.question,pending.request,grant)
  keys(output,['format','reply']);requireThat(output.format===FORMAT)
  const {reply}=output;keys(reply,['request','answer'])
  requireThat(same(reply.request,pending.request))
  const a=reply.answer,q=pending.question
  requireThat(a&&same(a.question,q))
  if(q.trial===null){
    keys(a,['question','confirmed','publications','gap'])
    requireThat(a.confirmed===null&&Array.isArray(a.publications)&&q.branch===null&&q.position===null&&q.known===null&&q.effective===null)
    if(a.gap){keys(a.gap,['subject','owner']);requireThat(a.gap.subject===q.subject&&hasText(a.gap.owner)&&a.publications.length===0)}
    return clone(a)
  }
  const record=q.role==='record'
  keys(a,record?['question','confirmed','facts','calendar','relations','path','inputs']:['question','confirmed','facts','calendar','relations'])
  keys(a.confirmed,['through','complete'])
  const through=a.confirmed.through
  requireThat(integer(through)&&typeof a.confirmed.complete==='boolean'&&integer(q.known)&&integer(q.effective)&&q.known<=through)
  if(q.position==='latest')requireThat(minimum===null||through>=minimum)
  else requireThat(through===q.position)
  requireThat(Array.isArray(a.facts))
  // A record inspector may retain a cause reference outside its effective-time
  // selection. Only the owner can validate that history; missing projected
  // facts cannot prove a downstream outcome. Participants get no such IDs.
  const seen=new Set<string>()
  if(record){
    requireThat(Array.isArray(a.inputs))
    for(const x of a.inputs){
      keys(x,['id','at','actor','source','type','target'])
      requireThat(hasText(x.id)&&!seen.has(x.id)&&integer(x.at)&&x.at<=through&&x.at<=q.known);seen.add(x.id)
    }
  }
  let at=-Infinity,order=0
  for(const f of a.facts){
    const fields=['id','kind','at','effective','source','actor','clock','known','causes','role','roles','state','inputs','rule','target']
    keys(f,record?[...fields,'subject','branch','order','visible','call','scope']:fields)
    requireThat(['id','kind','source','actor','clock'].every(k=>hasText(f[k])))
    requireThat(!seen.has(f.id)&&integer(f.at)&&integer(f.effective)&&f.at>=at&&f.at<=through&&f.effective<=q.effective)
    requireThat(Array.isArray(f.causes)&&new Set(f.causes).size===f.causes.length&&f.causes.every((id:string)=>hasText(id)&&(record||seen.has(id))))
    if(record){
      requireThat(f.subject===q.subject&&f.branch===q.branch&&integer(f.order)&&f.order>order&&f.at<=q.known)
      requireThat(Array.isArray(f.visible));order=f.order
    }else requireThat(integer(f.known)&&f.known>=f.at&&f.known<=q.known)
    for(const k of ['role','rule','state'])if(f[k]!==undefined)requireThat(hasText(f[k]))
    if(f.roles!==undefined)requireThat(Array.isArray(f.roles)&&f.roles.every(hasText)&&new Set(f.roles).size===f.roles.length)
    if(f.inputs){
      requireThat(f.inputs&&typeof f.inputs==='object'&&!Array.isArray(f.inputs))
      for(const state of Object.values(f.inputs) as Data[]){keys(state,['required','available','admitted','consumed']);requireThat(Object.keys(state).length===4&&Object.values(state).every(v=>typeof v==='boolean'))}
    }
    if(f.target!==undefined)requireThat(hasText(f.target)&&(record||seen.has(f.target)))
    seen.add(f.id);at=f.at
  }
  if(a.calendar){
    keys(a.calendar,['id','day','zone','deadline','readerZone']);requireThat(Object.values(a.calendar).every(hasText))
  }
  if(a.relations){
    requireThat(Array.isArray(a.relations))
    const ids=new Set(a.facts.map((f:Data)=>f.id))
    for(const r of a.relations){
      keys(r,['event','from','type','to','actor']);requireThat(ids.has(r.event)&&hasText(r.from)&&hasText(r.to))
      requireThat((record?['owner','part','producer']:['owner']).includes(r.type))
      if(r.type==='owner')requireThat(r.actor===a.facts.find((f:Data)=>f.id===r.event).actor)
    }
  }
  if(a.path)requireThat(record&&Array.isArray(a.path)&&a.path.every(hasText))
  return clone(a)
}

/** A private reader state machine. Save contains a question only: no grant,
 * answer, focus, camera, pending request or shared authority survives restart. */
export function createReader({leaseMs=1000,saved=null}:{leaseMs?:number,saved?:Data|null}={}) {
  requireThat(Number.isFinite(leaseMs)&&leaseMs>0)
  if(saved){keys(saved,['format','question']);requireThat(saved.format==='multiverse.reader-place/1')}
  let grant:Data|null=null,pending:Data|null=null,answer:Data|null=null
  let question:Data|null=saved?clone(saved.question):null
  let deadline=-Infinity,clock=-Infinity,paused=true,uncertain=true
  const used=new Set<string>(),watermarks=new Map<string,number>()
  function tick(now:number){requireThat(Number.isFinite(now)&&now>=clock);clock=now}
  return {
    setGrant(current:Data|null){
      if(!same(current,grant)){
        grant=current?clone(current):null;pending=null;answer=null;uncertain=true;paused=true
      }
    },
    begin(q:Data,request:Data,now:number){
      tick(now);requireThat(grant);authorize(q,request,grant)
      requireThat(!used.has(request.id));used.add(request.id)
      // A new scope must not momentarily display the previous scope's answer.
      if(answer&&scope(answer.question)!==scope(q))answer=null
      question=clone(q);pending={question:clone(q),request:clone(request)}
      uncertain=true;paused=false
      return clone(pending)
    },
    accept(output:Data,now:number){
      tick(now)
      if(!pending||!grant)return false
      try{
        const a=validateReply(output,pending,grant,watermarks.get(scope(pending.question))??null)
        answer=a;question=clone(a.question);pending=null;uncertain=false;deadline=now+leaseMs
        if(a.confirmed)watermarks.set(scope(a.question),Math.max(watermarks.get(scope(a.question))??-Infinity,a.confirmed.through))
        return true
      }catch{return false}
    },
    fail(request:Data){if(pending&&same(request,pending.request)){pending=null;uncertain=true}},
    uncertain(){uncertain=true},
    pause(){pending=null;uncertain=true;paused=true},
    view(now:number){
      tick(now)
      const live=answer?.question.position==='latest'
      const freshness=!answer?'unavailable':uncertain?'unknown':live?(now<deadline?'confirmed':'unknown'):'pinned'
      return {answer:clone(answer),question:clone(question),freshness,paused}
    },
    save(){return {format:'multiverse.reader-place/1',question:clone(question)}}
  }
}
