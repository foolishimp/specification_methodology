import {createHash} from 'node:crypto'
import {lstatSync, readdirSync, readFileSync, realpathSync, renameSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {compile} from './compile.mjs'
import {selectMapping} from './mapping.mjs'

const sha = data => createHash('sha256').update(data).digest('hex')
const manifestPin = 'c41f1b69563a95fa7e8306886c084a831fffbb9a1049034acab812ea199cb3ae'
const tenant = 'app_builder/build_tenants/main'
const local = resolve(import.meta.dirname, '../../..')

function options(args) {
  const params = {}
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i]
    if (!['--main','--review','--expected','--revision'].includes(flag) ||
        flag in params || !args[i+1]) throw Error('Invalid or repeated argument')
    params[flag] = args[i+1]
  }
  if (Object.keys(params).length !== 4 || !/^[a-f0-9]{64}$/.test(params['--expected']))
    throw Error('Need --main --review --expected (SHA-256) --revision')
  return params
}

function pinned(path, digest) {
  if (!lstatSync(path).isFile()) throw Error('Expected regular file')
  const data = readFileSync(path)
  if (sha(data) !== digest) throw Error('SHA-256 mismatch: ' + path)
  return data
}

// Never execute a verifier, dependency or script supplied by the target.
async function verify(bytes, files) {
  for (const file of ['executive/review.ts','projects/model.ts','projects/state.ts']) {
    pinned(join(local,'code',file), files[tenant + '/code/' + file].sha256)
  }
  const {verifyPacket} = await import(pathToFileURL(join(local,'code/executive/review.ts')))
  const packet = await verifyPacket(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)))
  // Exact native create serialization also rejects duplicate outer JSON keys.
  if (packet.previous || !bytes.equals(Buffer.from(JSON.stringify(packet,null,2) + '\n')))
    throw Error('Expected native create packet bytes')
  return packet.review
}

function restoreRoot(path) {
  const main = realpathSync(path)
  const root = resolve(main, '../../..')
  const stat = lstatSync(root)
  const physical = resolve(path).replace(/^\/(tmp|var)\//, '/private/$1/')
  const temporary = /^\/(?:private\/)?(?:tmp|var\/folders\/[^/]+\/[^/]+\/T)\//.test(root)
  if (main === realpathSync(local) || !temporary || main !== join(root,tenant) ||
      (physical !== main && resolve(path) !== main) ||
      stat.uid !== process.getuid() || (stat.mode & 0o077) !== 0)
    throw Error('Require a private temporary 01 restore')
  return root
}

// Compare the entire restored archive before any write. Stage 5 may have
// removed dist and copied its trusted dependency installation already.
function checkTree(root, files) {
  const pending = new Set(Object.keys(files))
  const dist = tenant + '/dist'
  function walk(dir) {
    for (const entry of readdirSync(join(root,dir), {withFileTypes:true})) {
      const name = join(dir,entry.name)
      const path = join(root,name)
      if (entry.isDirectory()) {
        if (name !== tenant + '/node_modules') walk(name)
        continue
      }
      if (!entry.isFile() || !pending.delete(name)) throw Error('Unexpected path: ' + name)
      const stat = lstatSync(path)
      if (stat.nlink !== 1 || stat.uid !== process.getuid() ||
          (stat.mode & 0o7777) !== Number(files[name].mode)) throw Error('Unsafe file: ' + name)
      pinned(path, files[name].sha256)
    }
  }
  walk('')
  for (const name of pending) if (!name.startsWith(dist + '/')) throw Error('Missing: ' + name)
}

async function main() {
  const args = options(process.argv.slice(2))
  const root = restoreRoot(args['--main'])
  const manifest = join(import.meta.dirname,'../01-baseline/manifest.json')
  const {files} = JSON.parse(pinned(manifest,manifestPin))
  const bytes = pinned(args['--review'],args['--expected'])
  const review = await verify(bytes,files)
  const selected = selectMapping(review,args['--revision'])
  checkTree(root,files)
  const dir = join(root,tenant,'code/projects')
  const read = name => readFileSync(join(dir,name),'utf8')
  const output = compile(selected.bindings,read('Projects.tsx'),read('projects.css'))
  const changes = []
  for (const [name,source] of Object.entries(output)) {
    const path = join(dir,name)
    const file = 'code/projects/' + name
    const before = files[tenant + '/' + file]?.sha256 ?? null
    writeFileSync(path + '.new',source,{flag:'wx',mode:0o600})
    renameSync(path + '.new',path)
    pinned(path,sha(source))
    changes.push({file,before,after:sha(source)})
  }
  console.log(JSON.stringify({manifest:manifestPin, packet:sha(bytes), review:review.id,
    source:selected.ref, citedBy:selected.citedBy, detail:sha(selected.detail),
    bindings:selected.bindings, changes},null,2))
}

main().catch(error => {
  console.error('Recipe refused:', error.message)
  process.exitCode = 1
})
