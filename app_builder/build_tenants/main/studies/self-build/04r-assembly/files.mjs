// Byte comparisons shared with the disconnected seed preflight.
import {createHash} from 'node:crypto'
import {isDeepStrictEqual} from 'node:util'
import {cpSync,lstatSync,readFileSync,readdirSync,readlinkSync,realpathSync} from 'node:fs'
import {isAbsolute,join,resolve} from 'node:path'

export const study = resolve(import.meta.dirname,'..')
export const local = resolve(study,'../..')
export const tenant = 'app_builder/build_tenants/main'
export const seedPage = '9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3'
export const seedKit = 'dc80ed0cf7c789c27c72a11319e8dc391cc8bc1b9d1369bcf29dc887d49787ab'
export const sha = bytes => createHash('sha256').update(bytes).digest('hex')
export const fingerprint = value => sha(JSON.stringify(value))
export const read = file => readFileSync(file)
export const json = file => JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(read(file)))
export function check(condition, reason) {
  if (!condition) throw Error(reason)
}
export function same(actual,expected,label) {
  check(isDeepStrictEqual(actual,expected),label+' mismatch')
}
export function hash(file) {
  check(lstatSync(file).isFile() && realpathSync(file)===file,'Expected physical file '+file)
  return sha(read(file))
}
export function hashes(dir,names) {
  return Object.fromEntries(names.map(n=>[n,hash(join(dir,n))]))
}

export function baseline() {
  const base = join(study,'01-baseline')
  const entries = hashes(base,readdirSync(base).sort())
  const seal = sha(Object.entries(entries).map(([n,d])=>d+'  '+n+'\n').join(''))
  same(seal,'0444e2ed7e55ce6c5d19f4b8f81972f143746ab961d3b5f6f7d01475b9823c9f','T-039 seed')
  return json(join(base,'manifest.json')).files
}

// Sort by path, preserving relative link text and executable status across copies.
function tree(dir,skip=[],dependencies=false) {
  check(lstatSync(dir).isDirectory() && realpathSync(dir)===dir,'Expected physical directory '+dir)
  const rows = Object.create(null)
  function visit(prefix) {
    for (const entry of readdirSync(join(dir,prefix)).sort()) {
      const name = join(prefix,entry)
      if (skip.includes(name)) continue
      const path = join(dir,name)
      const stat = lstatSync(path)
      if (stat.isDirectory()) visit(name)
      else if (dependencies && stat.isSymbolicLink()) {
        const target = readlinkSync(path)
        check(!isAbsolute(target) && realpathSync(path).startsWith(dir+'/'),'External link '+name)
        rows[name] = ['link',target]
      } else {
        check(stat.isFile() && (dependencies || stat.nlink===1),'Unexpected entry '+name)
        const mode = dependencies ? Number(Boolean(stat.mode & 0o111)) : stat.mode & 0o7777
        rows[name] = [mode,sha(read(path))]
      }
    }
  }
  visit('')
  return Object.fromEntries(Object.entries(rows).sort(([a],[b])=>a<b?-1:a>b?1:0))
}

export function localCode(files) {
  const code = tree(join(local,'code'))
  const prefix = tenant+'/code/'
  same(Object.keys(code).length,Object.keys(files).filter(n=>n.startsWith(prefix)).length,'Native file count')
  for (const [name,[,digest]] of Object.entries(code))
    same(digest,files[prefix+name]?.sha256,name)
  return fingerprint(code)
}

export function dependencies(main,files) {
  const modules = join(main,'node_modules')
  for (const file of ['package.json','package-lock.json'])
    same(hash(join(main,file)),files[tenant+'/'+file].sha256,file)
  const inventory = tree(modules,[],true)
  const lock = json(join(main,'package-lock.json')).packages
  const installed = json(join(modules,'.package-lock.json')).packages
  let present = 0
  for (const [name,record] of Object.entries(lock)) {
    if (!name) continue
    for (const key of ['version','resolved','integrity'])
      same(installed[name]?.[key],record[key],name+' lock '+key)
    if (!inventory[name.slice('node_modules/'.length)+'/package.json'] && record.optional) continue
    same(json(join(main,name,'package.json')).version,record.version,name)
    present++
  }
  return {lock:files[tenant+'/package-lock.json'].sha256,installed:present,entries:Object.keys(inventory).length,
    digest:fingerprint(inventory)}
}

export function copyDependencies(main,files,expected) {
  cpSync(join(local,'node_modules'),join(main,'node_modules'),
    {recursive:true,verbatimSymlinks:true,force:false,errorOnExist:true})
  same(dependencies(main,files),expected,'Copied dependencies')
}

export function source(root,files,changes=[]) {
  const actual = tree(root,[tenant+'/node_modules',tenant+'/dist'])
  const expected = Object.fromEntries(Object.entries(files)
    .filter(([name])=>!name.startsWith(tenant+'/dist/'))
    .map(([name,f])=>[name,[Number(f.mode),f.sha256]]))
  for (const {file,before,after} of changes) {
    const name = tenant+'/'+file
    same(expected[name]?.[1]??null,before,'Before '+file)
    check(after!==before,'Empty change '+file)
    expected[name] = [0o600,after]
  }
  same(actual,expected,'Restored sources and declared delta')
  return fingerprint(actual)
}

export function pages(main) {
  const dist = tree(join(main,'dist'))
  same(Object.keys(dist),['embed.html','index.html','play.html','review.html','sidecar.html'],'Fresh pages')
  return Object.fromEntries(Object.entries(dist).map(([name,[,digest]])=>[name,digest]))
}

export function kit(dir,page) {
  const {format,build,files} = json(join(dir,'manifest.json'))
  const manifest = hash(join(dir,'manifest.json'))
  same(format,'multiverse.seed/1','Kit format')
  const actual = Object.fromEntries(Object.entries(tree(dir)).map(([name,[,digest]])=>[name,digest]))
  same(actual,{...files,'manifest.json':manifest},'Kit membership and bytes')
  same(files['index.html'],page,'Packed page')
  return {build,manifest}
}
