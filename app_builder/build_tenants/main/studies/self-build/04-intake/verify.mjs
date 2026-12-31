// Offline reader. No adapter import, Git call, board access or Builder process.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync, lstatSync, realpathSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {previewIntake} from '../../../code/executive/builder.mjs'
import {makeReview} from '../../../code/executive/review.ts'
import {synthetic} from './synthetic.mjs'

const here = fileURLToPath(new URL('.',import.meta.url))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const json = x => Buffer.from(JSON.stringify(x,null,2)+'\n')
const parse = b => JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(b))
function read(path) {
  const s = lstatSync(path)
  assert(s.isFile() && s.nlink===1 && realpathSync(path)===resolve(path))
  return readFileSync(path)
}

async function verify(raw, expected, receiptPin, files) {
  const p = await previewIntake(parse(raw))
  assert.equal(p.sha256,expected)
  assert(json(p).equals(files['preview.json']))
  const ticket = files['ticket.md']
  assert(Buffer.from(p.words).equals(ticket))
  assert.equal(sha(ticket),expected)
  assert.equal(files['ticket.sha256'].toString(),expected+'  ticket.md\n')
  assert.equal(sha(files['receipt.json']),receiptPin)
  const r = parse(files['receipt.json'])
  const a = r.attempt
  assert.equal(a.format,'multiverse.private-backlog/1')
  assert.equal(a.packet,sha(raw))
  assert.equal(a.proposal,expected)
  assert.match(a.grant,/^[0-9a-f]{64}$/)
  assert.match(a.origin.head,/^[0-9a-f]{40}$/)
  for (const key of ['checkout','git']) assert.match(a.origin[key],/^[0-9a-f]{64}$/)
  const baseline = read(join(here,'../01-baseline/manifest.json'))
  assert.equal(sha(baseline),'c41f1b69563a95fa7e8306886c084a831fffbb9a1049034acab812ea199cb3ae')
  const inventory = parse(baseline).files
  const entries = ['stdo_app_builder.json','specification/REFERENCE_FRAME_BASIS.md',
    ...['settings.json','registry.json','graph.json','.gitignore'].map(n=>'.stdo-builder/'+n)]
  assert.deepEqual(a.basis,{
    baseline:sha(baseline),method:'stdo://releases/v3.3.6/',
    methodManifest:'1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba',
    builder:'3.3.3-dev.w52b.g771c83dda8',
    builderManifest:'333db4807d375d2ab4615b263b70997cbe9fa647d115679baef8599721b512b5',
    binding:Object.fromEntries(entries.map(n=>[n,inventory['app_builder/'+n].sha256]))
  })
  assert.equal(a.before,'No ticket is on the board.\nThe event log was not found.\n')
  assert.equal(sha(a.registry),'49376bcca4b56b72222e57c91b6e9395782aac0aeae398aef2eb08f9e8454f15')
  assert(Number.isSafeInteger(a.reserved) && Number.isSafeInteger(r.observed) && a.reserved<=r.observed)
  assert.equal(r.status,'historical-backlog-observation')
  const blob = createHash('sha1').update('blob '+ticket.length+'\0').update(ticket).digest('hex')
  assert.equal(r.written,blob+'\n')
  const id = /^\.ai-workspace\/tickets\/backlog\/(\d{6}-\d{6}-[0-9a-f]{4}-[a-z0-9-]+)\.md$/.exec(r.path)[1]
  assert.equal(id.slice(14),blob.slice(0,4)+'-'+p.words.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).slice(0,4).join('-'))
  assert.equal(r.after,'The tickets:\n- '+id+': backlog\nThe event log is at .stdo-builder/local/events.log.\n')
  assert.equal(r.replyState,r.reply===null?'unknown':'acknowledged')
  if(r.reply!==null) assert.equal(r.reply,'The ticket '+id+' is written in the backlog, at '+r.path+'.\nNext: start a run, stdo-builder run ..\n')
  return id
}

async function main(args) {
  const demo = args.length===0
  assert(demo || args.length===4)
  const [file,expected,folder,pin] = demo ? [null,
    '5f01399d6d22dcd4b63fc4c3da7b066a6533bee07ad37e002846c451f04dd539',join(here,'proof'),
    'ea328864b4076ce70497bfe42af9e1ecd4abff5eb99ad8be3791180b0716f0e0'] : args
  const raw = demo ? json(await synthetic()) : read(file)
  const files = Object.fromEntries(['receipt.json','preview.json','ticket.md','ticket.sha256']
    .map(n=>[n,read(join(folder,n))]))
  const id = await verify(raw,expected,pin,files)
  console.log('Historical match only',id,expected)
  if(!demo) return
  for(const key of Object.keys(files)) {
    const missing = {...files}
    delete missing[key]
    await assert.rejects(verify(raw,expected,pin,missing))
    const changed = Buffer.concat([files[key],Buffer.from(' ')])
    await assert.rejects(verify(raw,expected,pin,{...files,[key]:changed}))
  }
  const previous = parse(raw).review
  const review = await makeReview({...previous.brief,revision:'fixture-2',feedback:'Synthetic correction'},[],previous)
  await assert.rejects(verify(json({review,previous}),expected,pin,files))
  const receipt = parse(files['receipt.json'])
  receipt.after = receipt.after.replace(': backlog',': active')
  const altered = json(receipt)
  await assert.rejects(verify(raw,expected,sha(altered),{...files,'receipt.json':altered}))
  console.log('Rejected four omissions, four byte changes, successor review and inconsistent lane.')
}
main(process.argv.slice(2)).catch(()=>{console.error('Historical match unconfirmed.');process.exitCode=2})
