import {parentPort} from 'node:worker_threads'
import {projectView} from './projection.mjs'
parentPort.on('message',({token,input,place,delay=0})=>setTimeout(()=>parentPort.postMessage({token,result:projectView(input,place)}),delay))
