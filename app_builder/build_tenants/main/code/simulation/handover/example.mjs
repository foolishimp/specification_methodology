// Emit one inspectable, offline example. Open it under G7 handover.
import {checkHandover} from './check.mjs'
import {normal} from './model.ts'
import {openRun,save,start,update,view} from './player.ts'

checkHandover()
const cases=new Map([
  ['reduced',{workers:3}],
  ['cycle',{retain:true}],
  ['away',{available:false}],
  ['lost',{lost:true}],
  ['restricted',{lost:true,record:'restricted'}],
  ['other',{lost:true,record:'wrong'}]
])
const name=process.argv[2]??'cycle'
if(!cases.has(name))throw Error('Choose one of '+[...cases.keys()].join(', '))
let session=start()
const step=()=>{session=update(session,{type:'step'})}
const advance=()=>{while(view(session).canStep)step()}
function decide(){
  if(view(session).status!=='decision')throw Error('Expected an independent review')
  session=update(session,{type:'act',choice:'approve'})
  advance()
}
advance()
decide()
session=update(session,{type:'fork',plan:{...normal,...cases.get(name)}})
advance()
if(view(session).status==='decision')decide()
console.log(save(openRun(save(session))))
