// Presentation only: the supplied node order and edges remain unchanged.
export function systemLayout(nodes,available=600,isometric=false){
 const width=Math.max(260,Math.floor(available)),pad=22,face=isometric?26:0
 const columns=Math.max(1,Math.min(3,Math.floor((width-pad*2)/245)))
 const cell=(width-pad*2)/columns,block=Math.min(220,cell-face-18)
 const placed=nodes.map((n,i)=>({id:n.id,index:i+1,x:pad+(i%columns)*cell,y:34+Math.floor(i/columns)*122+(isometric?(i%columns)*20:0),width:block,height:62,face}))
 return {width,height:placed.length?Math.max(...placed.map(n=>n.y+n.height))+18:100,nodes:placed}
}
