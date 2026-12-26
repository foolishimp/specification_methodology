// Offline test/integration host. The reader and owner capabilities are separate.
// Owner control may hold private data. Never give that object to a participant.
import {fork} from 'node:child_process'
import {read,clone,keys,requireThat,same,FORMAT} from './index.ts'
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))

export function createLocalHost(initial){
  let history=clone(initial.history),grant=clone(initial.grant),closed=false
  const faults=new Map(),notices=new Set(),replies=new Set(),requests=new Set()
  let authorityEpoch=0,historyEpoch=0
  const reader=Object.freeze({
    async read(input){
      requireThat(!closed);keys(input,['format','question','request']);requireThat(input.format===FORMAT)
      const message=clone(input),id=message.request?.id
      requireThat(typeof id==='string'&&!requests.has(id));requests.add(id)
      const fault=faults.get(id)??{};faults.delete(id)
      const snapshot=clone(history),active=clone(grant),epoch=authorityEpoch,revision=historyEpoch
      // Validate before waiting, then repeat at the actual disclosure boundary.
      read({...message,history:snapshot,grant:active})
      if(fault.delayMs)await sleep(fault.delayMs)
      requireThat(!closed&&!fault.fail&&epoch===authorityEpoch&&same(active,grant))
      // A latest read must confirm the current owner horizon after the delay.
      const source=message.question.position==='latest'?history:snapshot
      if(revision!==historyEpoch)requireThat(source.subject===snapshot.subject&&source.trial===snapshot.trial&&source.branch===snapshot.branch)
      const output=read({...message,history:source,grant})
      for(const listener of replies)listener(clone(output))
      if(fault.duplicate)for(const listener of replies)listener(clone(output))
      return output
    },
    onNotice(listener){notices.add(listener);return ()=>notices.delete(listener)},
    onReply(listener){replies.add(listener);return ()=>replies.delete(listener)}
  })
  const owner=Object.freeze({
    async grant(current){requireThat(!closed);grant=clone(current);authorityEpoch++},
    async history(current){requireThat(!closed);history=clone(current);historyEpoch++},
    async snapshot(){requireThat(!closed);return clone(history)},
    async fault(id,value){
      keys(value,['delayMs','fail','duplicate'])
      requireThat(value.delayMs===undefined||Number.isSafeInteger(value.delayMs)&&value.delayMs>=0&&value.delayMs<=10000)
      requireThat(['fail','duplicate'].every(k=>value[k]===undefined||typeof value[k]==='boolean'))
      faults.set(id,clone(value))
    },
    // Explicit owner heartbeat/invalidation, never a global event counter.
    async notice({drop=false}={}){if(!drop)for(const listener of notices)listener({type:'uncertain'})}
  })
  return {reader,owner,async close(){closed=true;notices.clear();replies.clear()}}
}

export async function createProcessHost(initial,{timeoutMs=3000}={}){
  requireThat(Number.isFinite(timeoutMs)&&timeoutMs>0)
  const child=fork(new URL('./worker.mjs',import.meta.url),[],{
    stdio:['ignore','ignore','ignore','ipc'],serialization:'json',execArgv:[]
  })
  const pending=new Map(),notices=new Set(),replies=new Set()
  let sequence=0,closed=false
  function rejectAll(){for(const entry of pending.values()){clearTimeout(entry.timer);entry.reject(Error('Read host unavailable'))}pending.clear()}
  child.on('error',rejectAll);child.on('exit',()=>{closed=true;rejectAll()})
  child.on('message',m=>{
    if(m.notice){for(const f of notices)f(m.notice);return}
    if(m.reply){for(const f of replies)f(m.reply);return}
    const entry=pending.get(m.id);if(!entry)return
    pending.delete(m.id);clearTimeout(entry.timer)
    if(m.ok)entry.resolve(m.value);else entry.reject(Error('Read host refused request'))
  })
  const call=(op,value)=>new Promise((resolve,reject)=>{
    if(closed)return reject(Error('Read host unavailable'))
    const id=++sequence
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('Read host timeout'))},timeoutMs)
    pending.set(id,{resolve,reject,timer})
    child.send({id,op,value},error=>{if(error){const entry=pending.get(id);if(entry){clearTimeout(entry.timer);pending.delete(id);reject(error)}}})
  })
  const close=async()=>{
    if(closed)return
    closed=true;rejectAll();notices.clear();replies.clear()
    await new Promise(resolve=>{child.once('exit',resolve);child.kill()})
  }
  try{await call('initialize',clone(initial))}catch(error){await close();throw error}
  return {
    reader:Object.freeze({
      read:input=>call('read',input),
      onNotice(listener){notices.add(listener);return ()=>notices.delete(listener)},
      onReply(listener){replies.add(listener);return ()=>replies.delete(listener)}
    }),
    owner:Object.freeze({
      grant:current=>call('grant',current),history:current=>call('history',current),
      snapshot:()=>call('snapshot'),fault:(id,value)=>call('fault',{id,value}),
      notice:value=>call('notice',value)
    }),close
  }
}
