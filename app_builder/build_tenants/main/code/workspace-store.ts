// An opaque MCP Apps sandbox has no browser store. Use one private store for
// this document across all three routes. Never mask a browser storage failure
// after opening a persistent library by silently switching to an empty store.
type Store=Pick<Storage,'length'|'key'|'getItem'|'setItem'>
function panelStore():Store|undefined{
  if(typeof document==='undefined'||!document.querySelector('meta[name="mv-surface"][content="app"]'))return
  try{if(window.localStorage)return}catch{/* opaque origin */}
  const data=new Map<string,string>()
  return {get length(){return data.size},key:i=>[...data.keys()][i]??null,
    getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,v)}}
}
const panel=panelStore()
export const temporary=!!panel
export const lifetime=temporary?'this panel until you close it':'this browser'
export const workspaceStore=()=>panel??window.localStorage
