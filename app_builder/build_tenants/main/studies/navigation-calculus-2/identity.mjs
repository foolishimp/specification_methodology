// Build only. Project paths locate records. Product keys and content decide equality.
import {Model,content,key,pin,stamp} from '../../code/projects/model.ts'

export function registry(){
  const groups=new Map(), records=new Map()
  function add(scope,models,project,source,review,proposalRevision){
    const local=new Map()
    for(const raw of models){
      const model=Model.parse(raw), p=pin(model), k=key(p)
      const id=scope+'/'+model.id+'@'+model.revision
      if(local.has(k))throw Error('Duplicate record '+id)
      local.set(k,model)
      const value=content(model)
      if(!groups.has(k))groups.set(k,{...p,value,records:[]})
      const g=groups.get(k)
      if(g.value!==value)throw Error('Conflicting content for '+k+' in '+g.records[0]+' and '+id+' '+(review??source))
      if(!records.has(id)){
        records.set(id,{id,scope,k,model,source,appearances:[]})
        g.records.push(id)
      }
      const r=records.get(id)
      if(r.scope!==scope||r.k!==k||r.source!==source)throw Error('Ambiguous record '+id)
      const member=project.members?.find(x=>key(x)===k)
      if(member?.stamp!==undefined&&member.stamp!==stamp(model))throw Error('Member stamp drift '+id)
      r.appearances.push({project:project.id,name:project.name,member:!!member,review,proposalRevision})
    }
    for(const p of project.members??[])if(!local.has(key(p)))throw Error('Missing member '+key(p)+' in '+project.id)
  }
  function connect(nodes,link){
    for(const r of records.values()){
      const n=nodes[r.id]
      if(!n||n.model!==r.model.id||n.revision!==r.model.revision)throw Error('Missing record '+r.id)
      n.appearances=r.appearances
      for(const item of [null,...r.model.items]){
        const suffix=item?'/'+item.id:'', here=nodes[r.id+suffix]
        if(item&&(!here?.original||key(here.original)!==key({...pin(r.model),item:item.id})))throw Error('Missing item '+r.id+suffix)
        here.record=r.id
        for(const other of groups.get(r.k).records){
          if(other===r.id)continue
          const to=other+suffix
          link(here.id,to,(item?'Same item in ':'Same revision in ')+other,'identity')
        }
      }
    }
    return [...groups.values()].map(({value,...group})=>group)
  }
  return {add,records,connect}
}
