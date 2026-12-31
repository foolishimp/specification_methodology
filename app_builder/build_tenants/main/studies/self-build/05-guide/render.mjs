import {readFileSync, writeFileSync} from 'node:fs'
import {isAbsolute, join} from 'node:path'
import {parseArgs} from 'node:util'

const {values} = parseArgs({options: Object.fromEntries(
  ['pair','next','out'].map(name => [name,{type:'string',multiple:true}])
)})
function absolute(name) {
  const args = values[name]
  if (args?.length !== 1 || !isAbsolute(args[0])) throw Error('Expected one absolute --' + name)
  return args[0]
}
const pair = absolute('pair')
const packet = join(absolute('next'),'packet')
const out = absolute('out')
const read = path => readFileSync(path,'utf8')
function build(name) {
  const {build} = JSON.parse(read(join(pair,name,'manifest.json')))
  if (typeof build !== 'string' || !/^[a-f0-9]{12}$/.test(build)) throw Error('Invalid build for ' + name)
  return build
}
const {review} = JSON.parse(read(join(packet,'review.json')))
const brief = review?.brief
if (review?.format !== 'multiverse.review/1' || typeof review.id !== 'string' ||
    !/^[a-f0-9]{64}$/.test(review.id) || typeof brief?.id !== 'string' ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(brief.id) ||
    ![brief.title, brief.revision].every(s => typeof s === 'string' && s.trim() && !/[\r\n]/.test(s))) {
  throw Error('Invalid next review identity')
}
const header = ['Proposal · '+brief.title,'Revision '+brief.revision+' · '+brief.id,'Review '+review.id]
const lines = read(join(packet,'proposal.txt')).split(/\r?\n/,3)
if (!header.every((line,i) => line === lines[i])) throw Error('Next proposal header differs from review')

// Only fixed-width hexadecimal labels cross into the static document.
const labels = {seed:build('seed'), successor:build('successor'), review:review.id.slice(0,12)}
const html = read(new URL('index.html',import.meta.url)).replace(/{{(seed|successor|review)}}/g, (_,key) => labels[key])
writeFileSync(out,html,{flag:'wx'})
