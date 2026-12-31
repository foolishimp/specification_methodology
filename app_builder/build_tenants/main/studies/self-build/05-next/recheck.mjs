// Offline replay. Only the two pinned reports select the comparison and executable kits.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync} from 'node:fs'
import {isAbsolute, join, resolve} from 'node:path'
import {parseArgs} from 'node:util'

const {values:{pair,browser}} = parseArgs({options:{pair:{type:'string'},browser:{type:'string'}}})
assert.ok(pair && browser && isAbsolute(pair) && isAbsolute(browser),
  'Use --pair /absolute/pair --browser /absolute/report.json')
process.umask(0o077)
const here = import.meta.dirname, study = resolve(here,'..')
const scratch = mkdtempSync('/private/tmp/t039-return.')
const log = (...args) => console.log(new Date().toISOString(),...args)
log('Scratch',scratch,process.version)
const sha = data => createHash('sha256').update(data).digest('hex')
const hash = path => sha(readFileSync(path))
const read = path => readFileSync(path,'utf8')
const json = path => JSON.parse(read(path))
const save = (name,value) => {
  const file = join(scratch,name+'.json')
  writeFileSync(file,JSON.stringify(value,null,2)+'\n',{flag:'wx'})
  return file
}
function check(path,digest) {
  assert.ok(lstatSync(path).isFile(),path)
  assert.equal(hash(path),digest,path)
}
const assemblyPin = '1062bc5fa72a9dc02b98905ec69c41661c85bad64eb9acfe8e99faf9d2af37c6'
const browserPin = '46ec2b2188a911785d73816a2d704c76f909feea3aad78b02e5531e73e02eae7'
const report = join(pair,'report.json')
check(report,assemblyPin)
check(browser,browserPin)
const p = json(report), b = json(browser)
assert.equal(p.status,'compared')
assert.deepEqual(p.before,p.after)
assert.deepEqual(p.runs.map(r=>r.revision),['1','2','2','1'])
assert.deepEqual(p.runs[0].output,p.runs[3].output)
assert.deepEqual(p.runs[1].output,p.runs[2].output)
assert.ok(p.runs.every(r=>r.before===p.runs[0].before && r.trace.review===p.subject.id &&
  r.trace.packet===p.before.app['packet/review.json'] && r.trace.source.revision===r.revision))
assert.equal(p.inputs.receipt,p.before.proof['receipt.json'])
assert.equal(p.subject.proposal,p.before.proof['ticket.md'])
assert.equal(p.subject.proposal,p.before.app['packet/proposal.txt'])
for (const [root,files] of [['04s-assembly',p.before.inputs],['04s-assembly',p.before.assembly],
  ['04-spec',p.before.app],['05-intake/proof',p.before.proof],['04r-browser',b.inputs]]) {
  for (const [name,pin] of Object.entries(files)) check(resolve(study,root,name),pin)
}
const kits = ['seed','successor']
for (const [i,kit] of kits.entries()) {
  const {output:o} = p.runs[i], root = join(pair,kit), manifest = join(root,'manifest.json')
  check(manifest,o.manifest)
  const m = json(manifest)
  assert.equal(m.format,'multiverse.seed/1')
  assert.equal(m.build,o.build)
  assert.equal(m.files['index.html'],o.page)
  assert.deepEqual(b.builds['AB'[i]],{tag:o.build,sha256:o.page})
  for (const [name,pin] of Object.entries(m.files)) check(join(root,name),pin)
  log(kit,o.build,o.manifest,Object.keys(m.files).length,'verified')
}

assert.equal(b.mode,'comparison')
assert.equal(b.result,'satisfied')
assert.deepEqual(b.failures,[])
assert.equal(b.sessions.length,30)
assert.equal(b.sessions.flatMap(s=>s.cases).length,166)
for (const s of b.sessions) {
  assert.equal(s.htmlSHA256,b.builds[s.id].sha256)
  assert.equal(s.chromium,'145.0.7632.6')
  assert.deepEqual(s.faults,[])
}
const session = i => b.sessions[i]
const sample = i => session(i).cases[0]
const screen = i => sample(i).after.screen
// Compare the state and effects separately from the viewport. A's chord is a control.
for (const [first,width,variant] of [[18,390,'exact'],[22,390,'camera'],[6,1344,'exact']]) {
  const baseline = session(first)
  for (let j=0;j<4;j++) {
    const s = session(first+j), c = sample(first+j)
    assert.deepEqual([s.id,s.width,s.phase],['AABB'[j],width,variant+(j%2?'-key':'-button')])
    assert.deepEqual([s.reopened,s.initialStorage,s.finalStorage,s.writes],
      [baseline.reopened,baseline.initialStorage,baseline.initialStorage,0])
    assert.equal(c.before.state,s.reopened.state)
    if (j===1) {
      assert.deepEqual([c.messages,c.commands,c.after.trail,c.after.state],[[],[],9,c.before.state])
      continue
    }
    if (j%2===0) assert.deepEqual(s.stops,['Projects','Feedback','Files','Save','Dark mode','Back'])
    assert.deepEqual(c.keys.map(k=>k.key),j%2?['Alt','Shift','ArrowLeft']:['Enter'])
    assert.deepEqual([c.before.trail,c.after.trail,c.focusCalls,c.after.visible,c.after.ring],[9,8,1,true,true])
    assert.deepEqual(c.after.camera,variant==='camera'?[41,-7,1.25,0]:[0,0,1,0])
    assert.deepEqual(c.messages,['navigate/back'])
    assert.deepEqual(c.commands,[{kind:'focus',place:c.after.focus,scrollY:0}])
    const {screen:viewport,...rest} = c.after
    assert.deepEqual({...rest,screen:screen(first)},sample(first).after)
    if (j===2) assert.deepEqual(viewport,screen(first))
  }
  const button = first+2, key = first+3
  if (width===390) {
    assert.deepEqual([sample(button).before.screen.window,sample(key).before.screen.window],[0,815])
    assert.deepEqual(screen(button),{window:810,inspector:0,top:726.40625,bottom:815.59375})
    assert.deepEqual(screen(key),{window:815,inspector:0,top:721.40625,bottom:810.59375})
  } else {
    assert.deepEqual(screen(button),screen(key))
    assert.deepEqual(screen(key),{window:0,inspector:349,top:715.046875,bottom:804.234375})
  }
  log(variant,width,'successor window Y',screen(button).window,screen(key).window)
}

function run(kit,args) {
  return spawnSync(process.execPath,[join(pair,kit,'proxy.mjs'),...args],
    {cwd:scratch,encoding:'utf8',maxBuffer:8*1024*1024})
}
function proxy(kit,...args) {
  const result = run(kit,args)
  assert.equal(result.status,0,result.stderr || String(result.error))
  return JSON.parse(result.stdout)
}
const successor = (...args) => proxy('successor',...args)
const project = (file,digest) => ['--project',file,'--expect-project',digest]
const base = join(scratch,'original.json')
copyFileSync(join(study,'04-spec/project.json'),base)
const old = project(base,p.before.app['project.json'])
const original = json(base), [first] = original.applications
const prior = first.reviews[0]
assert.equal(prior.id,p.subject.id)
assert.deepEqual(json(join(study,'04-spec/packet/history.json')),first)
assert.deepEqual(json(join(study,'04-spec/packet/review.json')),{review:prior,previous:null})
const models = [...json(join(study,'02-model/models.json')),json(join(study,'03-evidence/current.json'))]
for (const model of models) assert.deepEqual(prior.models.find(m=>m.id===model.id),model)
const sources = [...models,...prior.models.filter(m=>m.id==='project-keys')]
const oldSources = save('sources',sources)
function reopen(kit,review,source,...target) {
  const args = [...target,'--expect',review.id]
  assert.equal(proxy(kit,'verify',...args,'--models',source).status,'verified')
  const opened = proxy(kit,'resume',...args)
  assert.equal(opened.status,'proposal')
  assert.equal(opened.id,review.id)
  assert.equal(opened.previous,null)
  for (const [k,v] of Object.entries(review.brief)) assert.deepEqual(opened[k==='id'?'proposalId':k],v)
}
const oldApp = ['--app',prior.brief.id]
reopen('successor',prior,oldSources,...old,...oldApp)
reopen('successor',prior,oldSources,'--packet',join(study,'04-spec/packet/review.json'))
const inspect = (args,m,r,i) => successor('inspect',...args,'--model',m,'--revision',r,'--item',i)
assert.deepEqual(inspect(old,'return-observation','1','forward').item,models.at(-1).items[0])
log('Successor reopened original and inspected forward',prior.id)

const ref = (model,item,revision='study-1') => ({model,revision,item})
const id = 'back-screen'
const point = item => ref(id,item,'1')
const forward = ref('return-observation','forward','1')
const evidence = (title,source,detail) => ({title,source,detail})
const browserSource = 'finalBrowser/report.json'
function reading(i) {
  const s = session(i), c = sample(i), v = c.after, r = v.screen
  return evidence(s.id+' · '+s.width+' · '+s.phase,browserSource+'#/sessions/'+i,
    s.started+' to '+s.finished+' · '+s.chromium+' · '+b.builds[s.id].tag+
    '. Window Y on reopen, before activation and after in CSS pixels: '+
    [s.reopened.screen.window,c.before.screen.window,r.window].join(' → ')+
    '. After: inspector '+r.inspector+', focus top '+r.top+', bottom '+r.bottom+
    ', centre visible '+v.visible+', focus ring '+v.ring+'. Trail '+c.before.trail+' → '+v.trail+
    '. Camera and list offset ['+v.camera+']. Messages ['+c.messages+'], focus calls '+c.focusCalls+
    ', observed writes '+s.writes+'. State '+v.state+'. Focus '+v.focus+'.')
}
const observed = (id,title,summary,...evidence) =>
  ({id,title,kind:'Scripted observation',summary,basis:'observed',evidence})
const witness = {
  format:'multiverse.model/1',id,revision:'1',title:'Where Back left the screen',
  owner:'Multiverse study Writer',summary:'One paired Chromium run. Does a matching visit imply a matching screen position?',
  items:[
    observed('pair','Which builds ran?', 'Final comparison after the layout revision. The original proposal stays separate.',
      evidence('Assembly','finalPair/report.json#/runs','SHA-256 '+assemblyPin+'. Original review '+prior.id+
        '. Original project SHA-256 '+p.before.app['project.json']+'. Revisions 1, 2, 2, 1.'),
      ...kits.map((kit,i)=>{
        const o = p.runs[i].output
        return evidence(kit,'finalPair/report.json#/runs/'+i+'/output',
          o.build+' · source '+o.source+' · manifest '+o.manifest+' · index.html '+o.page)
      }),
      evidence('Chromium via Playwright '+b.playwright,browserSource+'#/builds',
        'SHA-256 '+browserPin+' · '+b.started+' to '+b.finished+' · A seed and B successor. Zero-based session numbers.')),
    observed('narrow','Same focus, different window scroll',
      'At 390 CSS pixels the successor stopped five pixels apart. The seed button matched the successor button. The seed chord left the visit unchanged.',
      ...[18,19,20,21].map(reading)),
    observed('camera','Change the camera',
      'The 390 px successor difference was also present with a translated map at 125% zoom.',reading(24),reading(25)),
    observed('wide','Wider window',
      'At 1344 CSS pixels both successor routes ended with the same window and inspector offsets and focus rectangle.',
      reading(8),reading(9)),
    {id:'need',title:'Does it matter to a reader?',kind:'Open question',basis:'unknown',
      summary:'No human trial here. Cause, preference and effort remain open.',evidence:[]}
  ],
  links:[
    ...['narrow','wide','camera'].map(from=>({from,kind:'evidence',label:'Measured in',to:point('pair')})),
    {from:'narrow',kind:'relation',label:'Compare the earlier button journey',to:forward},
    {from:'narrow',kind:'relation',label:'Return operation',to:ref('apps','return')},
    {from:'narrow',kind:'relation',label:'Leaves open',to:point('need')}
  ]
}
const step = (id,title,kind,owner,action,...sources) => ({id,title,kind,owner,action,sources})
const brief = {
  id:'show-return-place',revision:'1',title:'What did Back restore?',
  request:'the goal is to formalise our current tool set as foundational building blocks',
  interpretation:'My reading as the study Writer is that a reusable Back action should tell us which parts of a visit it can recover. Jim has made no choice about this idea.',
  outcome:'A modeller can check whether the same link came back into focus and whether it appeared in the same place.',
  proposal:'Try a “What came back?” option in Projects. On request, show the previous link, whether it has focus and how far it moved on screen. If the earlier position is missing, say “Earlier position unknown”. Leave the page where it is.',
  assumptions:[
    'This is a proposal for a private trial. A small shift might make no difference to a reader.',
    'The saved list offset cannot tell us how far the window or inspector scrolled. The paired run compares two returns. It lacks a matching measurement just before the original link was followed.'
  ],
  constraints:[
    'Keep the comparison in memory for this visit only. Clear it on leaving the project. Never add it to a save, export or shared view.',
    'Keep Back usable by button and keyboard. Reporting must never repeat Back, scroll the page, move focus automatically or start work.',
    'A changed layout, missing target or different incoming link makes the old position unreliable. Explain the gap and keep the original reference.'
  ],
  steps:[
    step('read','Read the paired result','mixed','Study Writer',
      'In the successor at 390 pixels wide, the window ended 810 pixels from the top with Back (six Tabs and Enter) and 815 with Alt+Shift+Left. Both focused the same link and took the trail from nine visits to eight. See finalBrowser/report.json, sessions 20 and 21, counted from zero.',
      point('pair'),point('narrow'),forward),
    step('compare','Check the other cases','human','Independent reviewer',
      'At 1344 pixels wide both routes ended at zero with the inspector at 349. At 390 the five-pixel difference persisted after a camera change. Just before activation at 390, window scroll was already different (0 versus 815). The cause is open.',
      point('wide'),point('camera'),ref('representation','camera')),
    step('remember','Mark the starting place','program','Projects',
      'Just before Follow, remember the visit, revision, link, window and inspector scroll, and the top of the link relative to the screen. Keep separate visits to the same item distinct.',
      ref('navigation','visit'),ref('workspace','private')),
    step('report','Measure after focus settles','program','Projects',
      'After one Back, check the focused link against that visit. Compare its top edge only at the same layout. Show the direction and distance in pixels, or explain what could not be checked.',
      ref('apps','return'),ref('software','focus'),ref('representation','list')),
    step('decide','Return the limits to Jim','human','Study Writer',
      'A visible focus ring cannot tell us whether anyone lost their place. Keep the question open for a separately authorised trial. This proposal gives no permission to build or share.',
      ref('agency','owner'),ref('agency','hold'))
  ],
  checks:[
    'Repeat both routes from the same save at both widths. Hold the starting scroll fixed, then vary it alone. Compare the reported shift with a separate measurement of the link before Follow and after Back.',
    'Scroll the same layout by five pixels. Expect a five-pixel change even with the same focus. With no movement expect zero. Remove the earlier reading and expect unknown.',
    'Remove the browser evidence and withhold the measured claim. Reject a changed source at the same revision. Neither a verified file nor a key count establishes human need.',
    'Try two links to the same item, resize the window and reopen an old save. Reject a borrowed position. With an empty trail expect no return report.',
    'Compare with the option absent. Reject any extra visit, changed selection, lost focus, storage write or disclosure. Check keyboard access and screen reader output separately.'
  ],
  questions:[
    'Would seeing the difference help anyone find their place, or add noise?',
    'Which part of the shift comes from reaching the button, browser scrolling or layout?',
    'What happens with real operating system shortcuts, magnification and assistive technology?'
  ]
}

const library = save('library',[...sources,witness])
const added = successor('compose',...old,'--models',save('observations',witness),'--out',join(scratch,'added'))
const input = project(added.project,added.projectSha256)
const draft = successor('create',...input,'--brief',save('brief',brief),'--out',join(scratch,'draft'))
const selected = ['--app',brief.id]
const full = join(scratch,'full')
const rendered = successor('render',...project(draft.project,draft.projectSha256),...selected,'--out',full)
assert.equal(rendered.build,b.builds.B.tag)
const {review,previous} = json(rendered.packet)
assert.equal(review.id,'84d4c45aea440c1e37f36e9b09f7f8d5598c134c63ae4334e34c429bc01dcb8c')
assert.equal(review.brief.request,prior.brief.request)
assert.deepEqual(review.brief,brief)
assert.equal(previous,null)
assert.equal(review.previous,null)
assert.equal(review.brief.feedback,undefined)
assert.deepEqual(review.models.find(m=>m.id===id),witness)
log('Created',review.id,rendered.historySha256)
const composed = successor('compose',...old,'--history',rendered.history,'--active',brief.id,'--out',join(scratch,'final'))
assert.equal(composed.projectSha256,'b0aff4c1aa90e5753d4311e187c4e2f346ca820795fb21ca8eabcc2c3a69163d')
const final = project(composed.project,composed.projectSha256)
assert.deepEqual(json(composed.project),{...original,active:brief.id,applications:[first,json(rendered.history)]})
assert.deepEqual(json(rendered.history),{format:'multiverse.history/1',reviews:[review],current:review.id,step:null,pending:null})
assert.deepEqual(inspect(final,id,'1','narrow').item,witness.items[1])
log('Composed',composed.projectSha256)

const words = join(full,'proposal.txt')
assert.deepEqual(read(words).split('\n').slice(0,3),
  ['Proposal · '+brief.title,'Revision 1 · '+brief.id,'Review '+review.id])
const bundle = join(scratch,'final/packet')
mkdirSync(bundle)
for (const name of ['history.json','review.json','proposal.txt']) copyFileSync(join(full,name),join(bundle,name))
writeFileSync(join(bundle,'proposal.sha256'),hash(words)+'  proposal.txt\n')

function refuse(kit,reason,...args) {
  const r = run(kit,args)
  assert.equal(r.status,1)
  const err = JSON.parse(r.stderr)
  assert.equal(err.status,'refused')
  assert.match(err.reason,reason)
  log(kit,args[0],'refused',err.reason)
}
const changed = structuredClone(witness)
changed.items[1].evidence.at(-1).detail = 'Substitute reading at the same pin'
const substitute = save('substitute',[...sources,changed])
const claim = structuredClone(brief)
claim.steps[0].sources.push(point('need'))
refuse('successor',/Unsupported source .*need.*unknown/,'create',...input,
  '--brief',save('claim',claim),'--out',join(scratch,'overclaim'))
for (const kit of kits) {
  for (const [r,lib,dir,digest] of [[prior,oldSources,join(study,'04-spec/packet'),p.before.app['packet/history.json']],
    [review,library,bundle,rendered.historySha256]]) {
    reopen(kit,r,lib,'--packet',join(dir,'review.json'))
    reopen(kit,r,lib,'--history',join(dir,'history.json'),'--expect-history',digest)
    reopen(kit,r,lib,...final,'--app',r.brief.id)
    const copy = join(scratch,kit+'-'+r.brief.id)
    const view = proxy(kit,'render',...final,'--app',r.brief.id,'--expect',r.id,'--out',copy)
    assert.equal(view.build,json(join(pair,kit,'manifest.json')).build)
    for (const f of ['review.json','history.json','proposal.txt']) assert.equal(hash(join(dir,f)),hash(join(copy,f)))
    assert.equal(read(join(dir,'proposal.sha256')),hash(join(copy,'proposal.txt'))+'  proposal.txt\n')
    log(kit,r.brief.id,'verified, resumed and rendered')
  }
  for (const bad of [oldSources,substitute]) {
    log(kit,bad===oldSources?'missing witness':'same pin with substituted evidence')
    refuse(kit,/Missing or changed source .*back-screen/,'verify','--packet',rendered.packet,
      '--expect',review.id,'--models',bad)
  }
  reopen(kit,prior,oldSources,...old,...oldApp)
}
check(join(study,'04-spec/project.json'),p.before.app['project.json'])
reopen('seed',prior,oldSources,...project(join(study,'04-spec/project.json'),p.before.app['project.json']),...oldApp)
log('Seed reopened untouched original')
const page = successor('present',...final,'--out',join(scratch,'standalone'))
// present uses the embedded host, whose tag differs from the Projects page.
const template = read(join(pair,'successor/embed.html'))
assert.equal(page.build,template.match(/<meta name="multiverse-build" content="([a-f0-9]+)">/)[1])
const tag = '<script id="mv-project" type="application/octet-stream">'
const payload = Buffer.from(JSON.stringify(json(composed.project))).toString('base64')
assert.equal(page.htmlSha256,sha(template.replace(tag+'</script>',tag+payload+'</script>')))
assert.equal(page.projectSha256,composed.projectSha256)
check(join(page.directory,'index.html'),page.htmlSha256)
log('Presented',page.build,page.htmlSha256)
for (const name of ['project.json','packet/review.json','packet/history.json','packet/proposal.txt','packet/proposal.sha256']) {
  const digest = hash(join(scratch,'final',name))
  log(name,digest)
  check(join(here,name),digest)
}
log('All five retained files matched')
