import {projectView} from './projection.mjs'
self.onmessage=({data})=>{
 const {token,input,place,freshness,delay=0}=data
 setTimeout(()=>{try{self.postMessage({token,result:projectView(input,place,freshness)})}catch(error){self.postMessage({token,error:error.message})}},delay)
}
