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
  6:['grid.mjs','selected.flatMap(c=>c.slots.map(n=>table[n]))',
    'table.filter(p=>p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h).sort((a,b)=>a.y-b.y||a.x-b.x)'],
  7:['grid.mjs',"return {kind:'detail',items}","return {kind:'detail',items,total:table.length}"],
  8:['grid.mjs',"return {kind:'summary',crowded:true,items}",
    `const groups=new Map()
     for(const row of table)groups.set(row.group,(groups.get(row.group)??0)+1)
     return {kind:'summary',crowded:true,items:[...groups].map(([group,count])=>({group,count}))}`],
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
