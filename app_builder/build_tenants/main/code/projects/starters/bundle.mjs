import files,{publications,worlds,tradeAvailable} from './files.mjs'
import {providers} from '../../world-models/installed.mjs'

// The browser and native tools get the same data and the same selected
// implementations. Canvas needs no Projects publications or investigations.
export function examplesPlugin({canvas=false}={}){
  return {name:'examples',setup(b){
    b.onLoad({filter:/projects[\\/]starters[\\/]files\.mjs$/},()=>({
      loader:'json',contents:JSON.stringify({files:canvas?[]:files,publications:canvas?{}:publications,worlds,tradeAvailable})
    }))
    b.onLoad({filter:/world-models[\\/]installed\.mjs$/},()=>({
      contents:providers.map(([name,file])=>"import {"+name+"} from './"+file+".ts'").join('\n')+
        '\nexport const models=['+providers.map(([name])=>name).join(',')+']'
    }))
  }}
}
