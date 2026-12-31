// The study authors the content. Projects owns the formats, focus keys and visits.
import assert from 'node:assert/strict'
import {read} from './io.mjs'
import {Model, key, pin, ref} from '../../../code/projects/model.ts'
import {Project, createProject, update, connectionPlace} from '../../../code/projects/state.ts'
import {exportJSON} from '../../../code/projects/storage.ts'

const p='build_tenants/main/code/projects/', e='build_tenants/main/code/executive/'
const req='specification/requirements/', product='specification/PRODUCT.md'
const rule=req+'COMPUTATIONAL_PATTERNS.md', plan='specification/ROADMAP.md'
export const record='scripts/t001-transfer/README.md'
const drafts=[], notes=[]
let model
function world(id,title,summary,challenge){
  model={format:'multiverse.model/1',id,revision:'study-1',title,summary,
    owner:'Multiverse study',items:[],links:[]}
  drafts.push({model,challenge})
}
function item(id,title,kind,basis,summary,path,anchor,detail){
  const lines=read(path).toString().split('\n')
  const hits=lines.flatMap((line,i)=>line.includes(anchor)?[i+1]:[])
  assert.equal(hits.length,1,path+' · '+anchor+' · '+hits)
  const line=hits[0]
  notes.push({subject:ref(pin(model),id),path,line,anchor})
  model.items.push({id,title,kind,basis,summary,evidence:[{
    title:kind+' · '+path.split('/').at(-1),source:path+'#L'+line,detail}]})
}
function link(from,label,destination,role){
  const [modelId,itemId]=destination.split('/')
  const to={model:modelId,revision:'study-1',item:itemId}
  const kind=role==='evidence'?'evidence':role?'input':'relation'
  const edge={from,kind,label,to}
  if(kind==='input'){
    const source=model.items.find(i=>i.id===from)
    source.requires??=[]
    source.requires.push(role)
    edge.input=role
  }
  model.links.push(edge)
}

world('multiverse','Multiverse','How can this version help build its successor?',
  'If a view alone can commission a build, the boundary fails.')
item('whole','From a question to a build','Product aim','interpreted',
  'Model a world, assemble an app and try a change in Play. A build needs a separate decision.',
  product,'**App Builder** extends','World Builder also works without an app.')
item('back','What should Back restore?','Investigation','interpreted',
  'Start at reopened evidence. Trace the button into code, or ask why a shortcut was proposed.',
  req+'UX.md','**Resume** restores','Compare selection, camera, trail and focus. Watch for extra work.')
item('build','Build the next Multiverse','Intended transition','interpreted',
  'Freeze the seed. Review one change, build separately if authorised, then reopen this project in both.',
  'specification/GOALS.md','**Help build the successor.**','A proposal alone cannot show that the model changed the build.')
link('whole','investigate','multiverse/back')
link('whole','model','modelling/pin')
link('whole','try','runtime/replay')
link('whole','evolve','multiverse/build')
link('back','trace the button','apps/return')
link('back','read the count','observation/count')
link('back','challenge','evolution/shortcut')
link('back','check the return','navigation/visit')
link('build','vary one rule','evolution/compare')
link('build','reserve approval','agency/owner')
link('build','inspect the review','apps/review')

world('apps','Applications','Which operation fulfils a return request?',
  'A click with no trail must never consume a visit.')
item('return','Return in Projects','Application operation','observed',
  'A reader chooses Back. The button sends one navigation message when the trail has a visit.',
  p+'Projects.tsx','aria-label="Back"','An empty trail disables the button.')
item('review','Review a correction','Authoring tool','observed',
  'A review binds the brief, its models and a project. A correction names the previous review.',
  e+'review.ts','function checkRevision','A mismatched predecessor fails the revision check.')
item('history','Keep the application history','Separate format','observed',
  'A version 2 application project carries histories. Projects opens the version 1 investigation here.',
  e+'project.ts',"format:z.literal('multiverse.project/2')",'This lens omits review bodies and pending feedback.')
link('return','compute','computation/pop','update')
link('return','must respect','navigation/visit')
item('feedback','Challenge before implementation','Recorded feedback','observed',
  'Revision 5 asks for a challenge before implementation. Open its parent to see the earlier interaction proposal.',
  'examples/self-evolution/challenge-project.json','"feedback": "i want to discuss this scope, and red team challenge it before implementing','The application history preserves the request. This is no delivery decision.')
link('history','example','apps/feedback')
link('review','kept in','apps/history')
link('review','changes','evolution/compare')

world('computation','Computation','Which values and effects should one message produce?',
  'A second pop, a mutated input or a save on Back defeats this reading.')
item('pop','Pop one visit','Return · Update','derived',
  'Given a project and Back, restore the last view and shorten the trail by one. Refuse if empty.',
  rule,'**Return.**','Undo edits a draft. Rewind moves playback time. Neither is Back.')
item('resolve','Resolve a destination','Choice','observed',
  'Check membership, matching revision and item. A missing model and a conflicting copy need different remedies.',
  p+'state.ts','function classify','A present member with a missing item leaves a mapping gap.')
item('sequence','Restore after lookup','Sequence','interpreted',
  'Read the project, resolve the selected item, then focus the saved place or explain the gap.',
  p+'host.ts','function resume','A fallback must leave the original target recoverable.')
link('pop','realised by','software/update','implementation')
link('pop','requests focus via','software/host')
link('resolve','uses','modelling/pin','target')
link('sequence','checks','computation/resolve','lookup')
link('sequence','sends','software/focus')

world('software','Software realisation','Where does a message become a browser effect?',
  'A navigation command that writes storage contradicts this separation.')
item('update','Run the visit update','Pure function','observed',
  'Projects validates the message. Back and Retrace share a branch with different step counts.',
  p+'state.ts','export function update(','The result holds a project and an optional error.')
item('host','Schedule focus','Host transition','observed',
  'The host passes navigation to update and resumes the returned project. Save has its own command.',
  p+'host.ts','const result=update(before','The command order matters when restoring a place.')
item('focus','Focus a mounted target','Browser effect','observed',
  'Find the requested data-place, fall back to location, restore list scroll and focus the element.',
  p+'runtime.tsx','target?.focus({preventScroll:true})','Scrolling a focused element into view can change what is visible.')
item('save','Check the write','Storage boundary','observed',
  'Compare the prior record, write and read back. An uncertain receipt calls for inspection before retry.',
  p+'storage.ts','function write(store','A changed record blocks the proposed save.')
link('update','read source','implementation/slice','evidence')
link('host','interpreted by','software/focus')
link('host','separate effect','software/save')
link('save','preserves','workspace/private')

world('implementation','Code and checks','What would show a wrong return?',
  'Change the slice endpoint and compare every saved view in order.')
item('slice','The line that restores the view','Source evidence','observed',
  'state.ts takes trail[at] as the view and keeps trail.slice(0, at). The previous visit leaves the stack.',
  p+'state.ts','return change({view:trail[at]','For Back, at is the trail length minus one. A negative index returns an error first.')
item('test','Compare each prior view','Test definition','observed',
  'A replay checks the restored view and the remaining trail after each step.',
  'build_tenants/main/tests/projects.test.ts','assert.deepEqual(restored.view,project.trail[i])','A test definition alone supplies no browser result.')
link('slice','challenged by','implementation/test')

world('navigation','Navigation','Is the previous visit the same thing as the parent?',
  'Revisit an item along another edge. Returning by hierarchy loses the incoming path.')
item('visit','The incoming path','Visit rule','interpreted',
  'Follow pushes the origin, including focus. Back should restore that visit even when the same item appears twice.',
  'build_tenants/main/design/DESIGN.md','**Keep context.**','Keeping an item changes the retained set without adding a visit.')
item('follow','Follow a connection','Interaction','observed',
  'Only a link from the current selection in its actual model can be followed.',
  p+'state.ts','This connection does not belong','A stale or invented link leaves the visit unchanged.')
link('visit','arrive by','navigation/follow')
link('visit','restore','representation/camera')
link('visit','remember','workspace/private')
link('follow','resolve','computation/resolve','destination')

world('modelling','Modelling','Which copy owns the item I see?',
  'A newer revision or an equal title cannot repair a missing pin.')
item('pin','Match the exact revision','Identity','observed',
  'The model and revision identify the source. An item ID locates a record inside it. A saved stamp detects drift.',
  p+'model.ts','export function findModel','The stamp does not authenticate an author.')
item('collision','Same pin, changed story','Conflict','observed',
  'Import refuses a different copy under the same identity. Keep the original and inspect the other in a clean profile.',
  p+'storage.ts','if(current||conflicts.has(id))','A successor needs a distinct revision and an explicit mapping.')
item('gap','No evidence in this profile','Recovery case','interpreted',
  'A project alone can point to an absent model. Import the matching file to restore support.',
  'examples/project-recovery/models.json','"title": "Missing evidence"','Try Project recovery separately. A missing observation proves no absence of behaviour.')
link('pin','challenge','modelling/collision')
link('pin','remove the source','modelling/gap')
link('gap','recover through','computation/sequence')

world('observation','Observation','What did the keyboard script measure?',
  'Check the first forward cell against the report. Do not substitute a total or the reverse route.')
item('count','Five Tabs to reach Back','Recorded count','derived',
  'On ca07ef92 the first forward route took five Tab presses to focus Back. Enter came next.',
  record,'| Tab only |','This is a scripted observation on one build.')
item('route','The reopened journey','Recorded event','observed',
  'Chromium reopened storage at Evidence. The script counted nine visits at each of two widths.',
  record,'Replace the Chromium process','Light theme, reduced motion, keyboard only. The widths were 390 and 1344 pixels.')
item('reverse','The other direction','Counterexample','observed',
  'The first reverse route took 19 Shift+Tab presses. Five cannot describe every way back.',
  record,'| Shift+Tab only |','Direction changes the count even on the same build.')
item('effort','Was it hard for a person?','Open question','unknown',
  'The shortest path and human effort are unknown. Observe an unaided reader with permission.',
  record,'The shortest path and the effort','A script cannot settle whether the shortcut helps.')
link('count','measured on','observation/route','journey')
link('count','compare','observation/reverse')
link('count','leaves open','observation/effort')

world('representation','Representation','What changes when the same item moves on screen?',
  'Changing zoom or layer must not select a new revision.')
item('camera','Move the camera','Movement','observed',
  'Pan shifts the map. Zoom is bounded from half to twice the base setting. The selected reference stays fixed.',
  p+'Map.tsx','const change=(step:number)','The fitted scene scale also affects the rendered size.')
item('space','Place an appearance','Spatial layout','observed',
  'The map lays out cards and connections. Positions are display choices.',
  p+'Map.tsx','function layout(','The same item can be read in List.')
item('list','Read the same claim','Projection','observed',
  'List and Inspector withhold a derived conclusion if its support has gaps.',
  p+'Inspector.tsx','function claim(','The visible evidence text cannot enforce the source revision or permission.')
link('camera','moves','representation/space')
link('space','compare','representation/list')
link('list','checks','modelling/pin')

world('workspace','Personal workspace','What leaves my browser when I export?',
  'A private trail in a named view would disclose more than the selection.')
item('private','My saved place','Private state','observed',
  'The project holds kept items, a view and a trail. This sample contains a constructed journey.',
  p+'state.ts','export const Project=','Keep a real private copy under the reader’s control.')
item('shared','A named view','Portable projection','observed',
  'A named view keeps a selection, layer and camera. The portable project omits personal history.',
  p+'views.ts','export const NamedView=','A portable import starts at overview.')
item('hud','Arrange a personal HUD','Separate experiment','interpreted',
  'The fifth navigation study lets a reader change layouts and keep a trial in view.',
  'build_tenants/main/studies/navigation-calculus-5/README.md','Save a second layout','The study is separate from this Projects inspector.')
link('private','compare','workspace/shared')
link('private','try elsewhere','workspace/hud')
link('private','disclosure limit','agency/hold')
link('shared','uses','representation/camera')

world('runtime','Runtime and Play','Can a trial change the real world?',
  'An invented sample must not select an installed calculation.')
item('replay','Replay the trail','Play operation','observed',
  'Play steps through visits. A tick from an earlier generation cannot advance a restarted replay.',
  p+'play/route.ts',"case 'tick':return",'Branch choices use the available connections and keep the original.')
link('replay','reads','navigation/visit')
link('replay','separate calculation','runtime/trial')
item('trial','Try a different input','Scenario runner','observed',
  'An installed example can take temporary decimal edits. A blank input becomes unknown.',
  p+'play/scenario-run.ts','export function scenario(','An unlisted sample returns null. This project does not install a scenario.')
item('boundary','Where Play stops','Product constraint','interpreted',
  'A trial can test a choice. It cannot authorise an effect on a live system.',
  product,'Play has no authority','A simulation result stays separate from a delivery receipt.')
link('trial','bounded by','runtime/boundary')
link('boundary','ask who decides','agency/owner')

world('agency','Agency','Who can decide and who can challenge?',
  'Two permissions for separate actions cannot authorise a combined disclosure.')
item('owner','Who decides?','Decision rights','interpreted',
  'Source owners control meaning. The app author maps inputs. Jim retains the decision on the proposed change.',
  product,'Source owners retain authority','A reviewer or a successful check cannot commission delivery.')
item('hold','Hold private disclosure','Unmet duty','interpreted',
  'Sharing a trail may reveal someone else’s activity. Independent examination, remedy and a deadline are missing.',
  req+'STDO_4.md','Sharing a saved visit history','Preserve challenges from omitted people. The adopting owner owes a safe route.')
link('owner','retain recourse','agency/hold')

world('evolution','Evolution','What would count as a change built from this model?',
  'A hard-coded shortcut that survives reversal of the rule defeats the construction claim.')
item('shortcut','A shortcut for Back','Hypothesis','assumed',
  'Try a direct key from Evidence. It might reduce effort. It must restore one visit and start no work.',
  plan,'### 1. Try direct Back','No key binding or authorisation follows from this proposal.')
item('compare','Change only the rule','Proposed experiment','interpreted',
  'Reopen the same project. Compare the button in both builds and the shortcut only in the candidate. Revert and repeat.',
  plan,'### 2. Build one change','Preserve the seed, mappings, failures and manual steps.')
link('shortcut','motivation','observation/count')
link('shortcut','needs a trial','observation/effort')
link('shortcut','would reuse','apps/return')
link('shortcut','test with','evolution/compare')
link('compare','decision stays with','agency/owner')

export const worlds=drafts, citations=notes
export const models=drafts.map(({model})=>Model.parse(model))
export const target=(id,item)=>ref(pin(models.find(m=>m.id===id)),item)
const lens=models[0]
let state=createProject('mv-self-study-1','How Multiverse works')
function apply(msg){
  const next=update(state,models,msg)
  assert.ifError(next.error)
  state=next.project
}
for(const m of models)apply({type:'add',pin:pin(m)})
for(const [id,item] of [['multiverse','whole'],['observation','count'],['evolution','shortcut'],['multiverse','build']])
  apply({type:'keep',ref:target(id,item)})
apply({type:'open',pin:pin(lens),fromFocus:'node-'+key(pin(lens))})
const whole=target(lens.id,'whole')
apply({type:'select',ref:whole,fromFocus:'node-'+key(whole)})
const edge=lens.links.find(l=>l.to.item==='back')
apply({type:'follow',link:edge,fromFocus:connectionPlace(edge.to,'out',edge)})
export const project=Project.parse(state)
export const nativeFiles={'models.json':exportJSON(models),'project.json':exportJSON(project)}
