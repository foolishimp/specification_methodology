import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {all} from './builder/dist/src/kit/three_valued.js'
import {firstByName} from './builder/dist/src/kit/order_by_name.js'
import {firstMatch} from './builder/dist/src/kit/first_match.js'
import {progress} from './builder/dist/src/algorithms/progress.js'
import {take_up, ONLY_SIMPLEST} from './builder/dist/src/algorithms/take_up.js'

import {next} from './builder/dist/src/algorithms/next.js'
import {done} from './builder/dist/src/algorithms/done.js'
function flow(_,i) {
  const mode=Math.floor(i/27)
  const byDefault=(mode&2)?["b","a"]:["a","b"]
  const graph={
    graph:{term:"workflow",nodes:["a","b"].map(name=>({name,checks:[{name}]})),
      vectors:["first","a","b"].map(name=>({name,first:name==="first",function:{term:"sequence",terms:[]}}))},
    registry:{entries:[]}, byDefault,
    placed:new Map(["a","b"].map(n=>[n,{writes:[n],rests:[]}]))
  }
  const checks=new Map(["a","b"].map((name,k)=>[name,{result:tri(Math.floor(i/(3**(k+1)))%3)}]))
  const snapshot={ticket:(mode&1)?"simplest":{term:byDefault}, identities:new Map([["a","x"],["b","y"]]),
    vectors:new Map([["first",{composes:{result:tri(i%3)}}]]),checks}
  return (next(graph,snapshot)?.name??"none")+(done(graph,snapshot).done==="yes"?"/done":"/open")
}
const results = JSON.parse(readFileSync(0,'utf8'))
const words = (base,n) => n === 0 ? [[]] : Array.from({length:base},(_,i)=>i)
  .flatMap(i=>words(base,n-1).map(t=>[i,...t]))
const through = base => Array.from({length:7},(_,n)=>words(base,n)).flat()
const triads=through(3), binary=through(2)
const tri = i => ["yes","no","cannot"][i]
const names = [...triads.map(xs=>xs.map(String)),["\uE000","😀"],["β","β","δ"],["z","a","a"]]
function selected(i) {
  const bit = n => Boolean(i & (1 << n))
  const ticket = (name,simplest=false) => ({name,simplest})
  const choice = take_up({
    board:{active:bit(0)?[ticket("b"),ticket("a",bit(1))]:[],
           backlog:bit(2)?[ticket("d"),ticket("c",bit(3))]:[],done:[ticket("e",bit(6))]},
    held:bit(4)?["a","e"]:[],owed:bit(5)?"e":undefined,named:bit(7)?"b":undefined,
    limit:bit(8)?3:1, mainDone:bit(9),
    graph:{graph:{term:"workflow",nodes:[],vectors:[{name:"first",first:bit(10),function:{term:"sequence",terms:[]}}]},registry:{entries:[]}}
  })
  if (choice.take === "ticket") return choice.lane+"/"+choice.name
  if (choice.take === "simplest") return choice.take
  if (choice.note) assert.equal(choice.note,ONLY_SIMPLEST)
  return choice.why+(choice.note?"/note":"")
}
const expected = {
  all:triads.map(xs=>all(xs.map(tri))),
  match:binary.map(xs=>firstMatch(xs.map((n,i)=>({holds:()=>n===1,gives:()=>i})),null,()=>xs.length)),
  first:names.map(xs=>firstByName(xs.map((name,i)=>({name,i})),x=>x.name)?.i??xs.length),
  progress:triads.map(xs=>{const a=xs.map(n=>({result:tri(n)}));return progress(a.slice(0,2),a.slice(2))}),
  flow:Array.from({length:108},flow),
  ticket:Array.from({length:2048},(_,i)=>selected(i))
}
assert.deepEqual(Object.keys(results).sort(),Object.keys(expected).sort())
for(const [name, rows] of Object.entries(expected)){
  assert.equal(results[name].length,rows.length)
  rows.forEach((row,i)=>assert.deepEqual(results[name][i],row,name+" "+i))
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(expected).map(([k,v])=>[k,v.length]))))
