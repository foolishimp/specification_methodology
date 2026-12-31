// From app_builder. See README.md for the contract and negative control.
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {basename,dirname,isAbsolute,join,resolve,sep} from 'node:path'
import {isDeepStrictEqual,parseArgs} from 'node:util'
import {chromium} from 'playwright'
import {observe} from './probe.mjs'
import {exercise} from './journey.mjs'

const now = () => new Date().toISOString()
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const digest = value => sha(JSON.stringify(value) ?? 'undefined')
const here = import.meta.dirname
const origin = 'http://127.0.0.1:4184'
const url = origin+'/'
const args = ['--single-process','--no-zygote','--disable-gpu','--disable-background-networking']
const type = 'string'
const {values:{seed,candidate,out}} = parseArgs({options:{seed:{type},candidate:{type},out:{type}}})
if (!seed || candidate==='' || !out || !isAbsolute(out) || ['.','..'].includes(basename(out)))
  throw Error('Required: --seed HTML [--candidate HTML] --out NEW_ABSOLUTE_TEMP_DIR')
const parent = realpathSync(dirname(resolve(out)))
if (![tmpdir(),'/tmp'].map(p=>realpathSync(p)).some(p=>parent===p || parent.startsWith(p+sep)))
  throw Error('Choose a new directory under the system temporary directory')
const dir = join(parent,basename(out))
mkdirSync(dir,{mode:0o700})
const report = {started:now(),mode:candidate?'comparison':'seed-only',node:process.version,
  platform:process.platform,arch:process.arch,args,url,inputs:{},builds:{},sessions:[],failures:[]}
const pins = {
  '01-observation/results/1344-storage.json':'d17dd66e79151a215a196ea35ba6b7174939a85242bdfa4f33bcaeab329d3215',
  '01-observation/results/390-storage.json':'8fc959e52017d921d04d9a142836c1c067c34ff6e238d452d91cd9cd342b56d3',
  '02-model/models.json':'fd279feb994e2ca81f3c71565d31bd3c848666fa80939a7cd071a89ee928ce2a',
  '02-model/project.json':'d23c6e3f7ce55363202657ba018f99e64aa74213c1ec9dae17ef16f1a6136317'
}
class Mismatch extends Error {}
let step = 'input'
function check(actual,expected,label) {
  if (!isDeepStrictEqual(actual,expected)) {
    report.failures.push({step,label,actualSHA256:digest(actual),expectedSHA256:digest(expected)})
    throw new Mismatch(label)
  }
}
function read(file) {
  const data = readFileSync(join(here,file))
  report.inputs[file] = sha(data)
  return data
}
function input(file) {
  const data = read('../'+file)
  check(sha(data),pins[file],'fixture digest '+file)
  return data
}
function build(id,path) {
  const body = readFileSync(path)
  const tag = body.toString().match(/name="multiverse-build" content="([a-f0-9]{12})"/)?.[1]
  report.builds[id] = {sha256:sha(body),tag}
  return {id,body}
}
// Each restart receives only an in-memory storage snapshot and one intercepted GET.
// Sort entries solely for comparison. Chromium may enumerate imported keys differently.
function sorted(state) {
  const copy = structuredClone(state)
  for (const o of copy.origins) {
    o.indexedDB ??= []
    o.localStorage.sort((a,b)=>a.name.localeCompare(b.name))
  }
  return copy
}
async function session({id,body},width,phase,storageState,run) {
  const sample = {id,width,phase,started:now(),requests:0,faults:[],mutations:[],cases:[]}
  report.sessions.push(sample)
  const mark = name => { step = [id,width,phase,name].join('/') }
  mark('launch')
  const browser = await chromium.launch({headless:true,args,executablePath:process.env.CHROMIUM_PATH})
  sample.chromium = browser.version()
  const fault = kind => sample.faults.push(kind)
  try {
    mark('offline setup')
    const context = await browser.newContext({offline:true,serviceWorkers:'block',acceptDownloads:false,
      storageState,viewport:{width,height:826},reducedMotion:'reduce',colorScheme:'light'})
    context.setDefaultTimeout(5000)
    context.on('weberror',()=>fault('page error'))
    context.on('console',m=>{if(m.type()==='error') fault('console error')})
    context.on('request',()=>sample.requests++)
    await context.routeWebSocket('**/*',ws=>{fault('socket'); return ws.close()})
    let served = false
    await context.route('**/*',route=>{
      const r = route.request()
      if (!served && r.url()===url && r.method()==='GET' && r.resourceType()==='document') {
        served = true
        return route.fulfill({body,contentType:'text/html;charset=utf-8'})
      }
      fault('unexpected request')
      return route.abort()
    })
    await context.addInitScript(observe)
    const p = await context.newPage()
    context.on('page',()=>fault('extra page'))
    for (const event of ['crash','download','worker','websocket','pageerror']) p.on(event,()=>fault(event))
    p.on('dialog',d=>{fault('browser dialog');return d.dismiss()})
    p.on('filechooser',()=>{sample.choosers++})
    sample.choosers = 0
    const cdp = await context.newCDPSession(p)
    await cdp.send('DOMStorage.enable')
    for (const kind of ['ItemAdded','ItemRemoved','ItemUpdated','ItemsCleared'])
      cdp.on('DOMStorage.domStorage'+kind,()=>sample.mutations.push(kind))
    mark('exact document and storage')
    const response = await p.goto(url)
    sample.htmlSHA256 = sha(await response.body())
    check(sample.htmlSHA256,report.builds[id].sha256,'response bytes')
    await p.evaluate(()=>document.fonts.ready)
    const state = async () => sorted(await context.storageState({indexedDB:true}))
    const initial = await state()
    sample.initialStorage = digest(initial)
    check(initial,sorted(storageState),'storage before opening')
    try {
      await run({p,cdp,mark,check,digest,sample})
    } catch (error) {
      // Continue independent shortcut trials after an observed mismatch. Setup,
      // isolation and control failures always stop dependent work.
      if (!(error instanceof Mismatch && id==='B' && phase.endsWith('-key') && step.endsWith('/key'))) throw error
      sample.failed = true
    } finally {
      const writes = await p.evaluate(()=>window.probe.writes)
      sample.writes = writes.length
      sample.writeTrace = digest(writes)
      const final = await state()
      sample.finalStorage = digest(final)
      check(sample.choosers,phase==='import'?2:0,'file selections')
      if (phase!=='import') {
        check(writes,[],'storage calls')
        check(sample.mutations,[],'DOMStorage events')
        check(final,initial,'unchanged storage')
      }
      check(sample.requests,1,'only document GET')
      check(sample.faults,[],'browser faults')
    }
  } finally {
    await browser.close()
    sample.finished = now()
  }
  check(sample.faults,[],'through browser close')
}
try {
  report.playwright = JSON.parse(read('../../../node_modules/playwright/package.json')).version
  for (const name of ['compare.mjs','probe.mjs','journey.mjs','../../../code/projects/host.ts',
    '../../../code/projects/state.ts','../../../code/projects/runtime.tsx','../../../code/projects/Projects.tsx']) read(name)
  const A = build('A',seed)
  check(report.builds.A.sha256,'9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3','seed digest')
  const builds = candidate ? [A,build('B',candidate)] : [A]
  const files = {models:input('02-model/models.json'),project:input('02-model/project.json')}
  const states = [1344,390].map(width=>[width,JSON.parse(input('01-observation/results/'+width+'-storage.json'))])
  await exercise({builds,files,states,session,check,origin})
  step = 'build identity'
  if (candidate) check(report.builds.A.sha256===report.builds.B.sha256,false,'distinct subjects')
  if (report.failures.length) throw new Mismatch()
  report.result = 'satisfied'
} catch (error) {
  report.result = report.failures.length?'falsified':'indeterminate'
  if (!(error instanceof Mismatch)) report.failures.push({step,
    error:error.name==='TimeoutError'?'timeout':/Operation not permitted/.test(error.message)?'permission denied':'execution failed',
    source:error.stack?.match(/(?:compare|probe|journey)\.mjs:\d+:\d+/)?.[0]})
  process.exitCode = 1
} finally {
  report.finished = now()
  const bytes = JSON.stringify(report,null,2)+'\n'
  writeFileSync(join(dir,'report.json'),bytes,{flag:'wx',mode:0o600})
  console.log(report.mode,report.result,report.failures.map(f=>[f.step,f.label??f.error,f.source]),sha(bytes))
}
