// Bundled beside the staged study, using its real default App and visit reducer.
import assert from 'node:assert/strict'
import {renderToStaticMarkup} from 'react-dom/server'
import d from 'study:catalogue'
import {App} from './app.jsx'
import {initial,transition,save,restore,subject} from './navigation.mjs'

export default function check(landing){
  const html=renderToStaticMarkup(<App/>)
  for(const text of [landing,'Project overview','All worlds','My views','Personal HUD','Source fingerprint','Zoom in'])
    assert(html.includes(text),text)
  const find=id=>transition(d,initial(d),{type:'find',id})
  const overview=find('project/self-build')
  const drill=transition(d,overview,{type:'enter',pick:d.nodes[landing].record})
  assert.equal(transition(d,drill,{type:'select',pick:landing}).visit.pick,landing)
  let count=0
  for(const n of Object.values(d.nodes).filter(n=>n.project==='self-build'&&n.original)){
    const start=find(n.id)
    const panel=renderToStaticMarkup(<App start={start}/>).split('<aside')[1]
    assert(panel.includes(n.source)&&panel.includes(n.provenance.label),n.id)
    for(const edge of n.links.filter(l=>l.pin)){
      assert(panel.includes('data-focus="link:'+edge.id+'"'),edge.id)
      const next=transition(d,start,{type:'follow',id:edge.id})
      const zoom=transition(d,next,{type:'zoom',z:next.visit.z*1.24})
      const reopened=restore(d,save(d,zoom))
      assert.equal(subject(d,reopened.visit).id,edge.to)
      assert.deepEqual(transition(d,reopened,{type:'back'}).visit,start.visit)
      count++
    }
  }
  assert(count>0)
  console.log('React rendered, follow / zoom / reopen / Back passed',count)
}
