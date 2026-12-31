// Local control for the reconciliation. Neither reviewer received this test.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Project,update,problem,recovery,connectionPlace} from '../../../build_tenants/main/code/projects/state.ts'
import {Model,key,pin,stamp} from '../../../build_tenants/main/code/projects/model.ts'
import {preview,publication,Portable,overview,visit} from '../../../build_tenants/main/code/projects/views.ts'
const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)))
const project=Project.parse(read('../T-051/results/before.json'))
const shared=Portable.parse(read('../T-051/results/shared.json'))
const models=read('../../../specification/proposals/formal-induction/project/models.json').map(m=>Model.parse(m))
function move(p,action){
  const result=update(p,models,action)
  assert.ok(!result.error,result.error)
  return Project.parse(result.project)
}
const back=p=>move(p,{type:'back'})
const earlier=back(back(project))
assert.deepEqual(earlier.view.selection,project.view.selection)
assert.notEqual(earlier.view.layer,project.view.layer)
assert.notEqual(earlier.view.zoom,project.view.zoom)
const publish=p=>publication(p,[preview(p,shared.views[0].name)])
assert.deepEqual(publish(project),shared)
assert.notDeepEqual(publish(earlier),shared)
// Change only framing. Both histories are from the retained test.
const aligned=Project.parse({...earlier,view:{...earlier.view,layer:project.view.layer,x:project.view.x,y:project.view.y,zoom:project.view.zoom}})
assert.deepEqual(publish(aligned),shared)
const first=back(aligned).view,second=back(project).view
assert.notEqual(first.selection.item,second.selection.item)
assert.notEqual(first.focus,second.focus)
const recipient=overview(shared)
const visitant=visit(recipient,shared.views[0],recipient.view.focus)
assert.deepEqual(back(visitant),recipient)
const extension={...shared,views:[{...shared.views[0],run:'example',branch:'main',event:'P.in'}]}
assert.equal(Portable.safeParse(extension).success,false)
// A second, synthetic owner under the same local model ID is a separate negative control.
const ref=project.view.selection
const author=models.find(m=>m.id===ref.model)
const other=Model.parse({...author,owner:'Second synthetic publisher'})
assert.equal(key(pin(author)),key(pin(other)))
assert.notEqual(stamp(author),stamp(other))
assert.ok(!problem(project,models,ref))
const issue=problem(project,models.map(m=>m===author?other:m),ref)
assert.ok(issue)
// The incoming link includes a label. Test replay and source validity separately.
const origin=models.find(m=>m.id===second.selection.model)
const edge=origin.links.find(l=>l.from===second.selection.item && key(l.to)===key(ref))
assert.equal(second.focus,connectionPlace(edge.to,'out',edge))
const renamed={...edge,label:'A different presentation'}
assert.notEqual(second.focus,connectionPlace(renamed.to,'out',renamed))
const changed=Model.parse({...origin,links:origin.links.map(l=>l===edge?renamed:l)})
const revised=models.map(m=>m===origin?changed:m)
const replay=update(project,revised,{type:'back'})
assert.ok(!replay.error)
assert.deepEqual(replay.project.view,second)
assert.equal(recovery(replay.project,revised,second.selection),'conflict')
console.log(JSON.stringify({
  selected:ref,asRecorded:'different presentations',
  afterMatchingFraming:'same portable publication',
  privateBackDestinations:[first.selection.item,second.selection.item],
  recipientBack:'own overview',extraRunBranchEventFields:'rejected by the existing portable schema',
  syntheticLabelChange:{changedFocusKey:true,privateBackRestored:true,sourceStatus:'conflict'},
  syntheticOwnerChange:{sameLocalKey:true,distinctLocalStamp:true,readerResult:issue}
},null,2))
