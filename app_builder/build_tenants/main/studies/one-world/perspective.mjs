// A downstream perspective over authorised legacy publications. Labels are
// descriptive only: no computation, authority or compliance is inferred.
export function connections(answer,subject=answer.question.subject){
 const slash=subject.indexOf('/'),identity=subject.slice(0,slash),item=subject.slice(slash+1)
 const publication=answer.publications?.find(p=>p.id+'@'+p.revision===identity)
 const node=publication?.items.find(n=>n.id===item)
 if(!node)return {subject,gap:{owner:publication?.owner??'project',subject},evidence:[],outgoing:[],incoming:[]}
 const resolve=ref=>{
  const p=answer.publications.find(p=>p.id===ref.model&&p.revision===ref.revision)
  const n=p?.items.find(n=>n.id===ref.item)
  return {subject:ref.model+'@'+ref.revision+'/'+ref.item,owner:p?.owner??'project',available:!!n,basis:n?.basis??null}
 }
 return {subject,owner:publication.owner,basis:node.basis,evidence:structuredClone(node.evidence),
  outgoing:publication.links.filter(l=>l.from===item).map(l=>({kind:l.kind,label:l.label,target:resolve(l.to)})),
  incoming:answer.publications.flatMap(p=>p.links.filter(l=>l.to.model===publication.id&&l.to.revision===publication.revision&&l.to.item===item).map(l=>({kind:l.kind,label:l.label,source:p.id+'@'+p.revision+'/'+l.from}))) }
}
