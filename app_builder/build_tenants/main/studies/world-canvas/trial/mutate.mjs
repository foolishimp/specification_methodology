// Test-only preloader, also inherited by the child owner. Every run changes
// exactly one named expression in memory. The checkout and serving CLI stay clean.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const changes={
  1:['owner.mjs','if(busy || scheduled===commands.length)return',
    'if(reads===0 || busy || scheduled===commands.length)return'],
  2:['owner.mjs','reads++',"if(reads++===0)commit({type:'run'})"],
  3:['owner.mjs','for(const box of subscribers)box.offer()','for(const box of subscribers)await box.offer()'],
  4:['read.mjs','answer.status=structuredClone(status)','answer.status=status'],
  5:['owner.mjs','return cuts[n]','return {...cuts[n],status:cuts[Math.max(0,n-1)].status}'],
  6:['grid.mjs','placements=>publish(placements,digest)',
    `placements=>{
      const index=publish(placements,digest)
      return {...index,query(w,b){
        const visible=placements.filter(p=>p.x>=w.x&&p.x<w.x+w.w&&p.y>=w.y&&p.y<w.y+w.h)
        const result=index.query(w,b)
        return {...result,items:visible.sort((a,b)=>a.y-b.y||a.x-b.x)}
      }}
    }`],
  7:['../../../code/observation/window.mjs',"return {kind:'detail',items}","return {kind:'detail',items,total:table.length}"],
  8:['../../../code/observation/window.mjs',"return summary(window,selected,budget.items)",
    "return {kind:'summary',crowded:true,items:[{x,y,w,h,count:table.length}]}"],
  9:['catalogue.mjs',"'section-'+digest([s.file,s.title])","'slot-'+i"]
}
const [file,from,to]=changes[process.env.TRIAL_CONTROL]
const target=new URL(file,import.meta.url).href
registerHooks({
  load(url,context,next) {
    const result=next(url,context)
    if(url!==target)return result
    const src=readFileSync(new URL(url),'utf8')
    assert.equal(src.split(from).length,2,'Fault no longer matches '+file)
    return {...result,source:src.replace(from,to)}
  }
})
