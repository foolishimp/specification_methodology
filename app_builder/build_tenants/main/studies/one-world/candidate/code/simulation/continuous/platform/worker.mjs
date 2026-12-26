import {createLocalHost} from './host.mjs'
let host=null
const send=m=>{if(process.connected)process.send(m)}
process.on('message',async m=>{
  try{
    let value
    if(m.op==='initialize'&&!host){
      host=createLocalHost(m.value)
      host.reader.onNotice(notice=>send({notice}))
      host.reader.onReply(reply=>send({reply}))
      value=true
    }else{
      if(!host)throw Error('Not initialized')
      switch(m.op){
        case 'read':value=await host.reader.read(m.value);break
        case 'grant':value=await host.owner.grant(m.value);break
        case 'history':value=await host.owner.history(m.value);break
        case 'snapshot':value=await host.owner.snapshot();break
        case 'fault':value=await host.owner.fault(m.value.id,m.value.value);break
        case 'notice':value=await host.owner.notice(m.value);break
        default:throw Error('Unsupported operation')
      }
    }
    send({id:m.id,ok:true,value:value??null})
  }catch{send({id:m.id,ok:false})}
})
process.on('disconnect',()=>process.exit(0))
