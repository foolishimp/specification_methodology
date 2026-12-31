import {readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {isAbsolute} from 'node:path'
import {parseArgs} from 'node:util'

const {values:{app,out,label}} = parseArgs({options:{
  app:{type:'string'}, out:{type:'string'}, label:{type:'string'}
}})
if (!isAbsolute(app || '') || !isAbsolute(out || '') || !['seed','successor'].includes(label))
  throw Error('Use --app ABS_PATH_INDEX_HTML --out ABS_NEW_HTML --label seed|successor')

const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const page = readFileSync(app)
const hash = digest(page)
if (label === 'seed' && hash !== '9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3')
  throw Error('Unexpected seed')
function fixture(width, pin) {
  const bytes = readFileSync(new URL('../01-observation/results/'+width+'-storage.json', import.meta.url))
  if (digest(bytes) !== pin) throw Error('Changed fixture '+width)
  return JSON.parse(bytes).origins[0].localStorage.map(({name,value})=>[name,value])
}
const records = {
  1344:fixture(1344,'d17dd66e79151a215a196ea35ba6b7174939a85242bdfa4f33bcaeab329d3215'),
  390:fixture(390,'8fc959e52017d921d04d9a142836c1c067c34ff6e238d452d91cd9cd342b56d3')
}

// Runs inside an opaque origin. Only parse the app after installing the store.
function start(payload, entries) {
  try {
    const data = new Map(entries)
    const memory = Object.freeze({
      get length(){ return data.size },
      key(i){ return [...data.keys()][i] ?? null },
      getItem(k){ return data.get(String(k)) ?? null },
      setItem(k,v){ data.set(String(k),String(v)) },
      removeItem(k){ data.delete(String(k)) },
      clear(){ data.clear() }
    })
    Object.defineProperty(window,'localStorage',{value:memory,configurable:false,writable:false})
    if (window.localStorage !== memory) throw Error()
    const source = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
      .decode(Uint8Array.from(atob(payload),c=>c.charCodeAt(0)))
    document.open()
    if (window.localStorage !== memory) throw Error()
    location.hash = '#projects'
    document.write(source)
    document.close()
    const timer = setInterval(()=>{
      const open = [...document.querySelectorAll('button')].find(b=>/^Open T039 · /.test(b.ariaLabel))
      if (open && !open.disabled) {
        clearInterval(timer)
        open.click()
      }
    },40)
    setTimeout(()=>clearInterval(timer),10000)
  } catch {
    document.body.textContent = 'Cannot start this isolated demo.'
  }
}

const name = label === 'seed' ? 'Seed' : 'Successor'
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-src 'self' about:; img-src data:; font-src data:">
<meta name="app-sha256" content="${hash}">
<title>T039 · ${name} demo</title>
<style>
body{margin:0;height:100vh;height:100dvh;display:flex;flex-direction:column;font:14px/1.4 system-ui;color:#163f42}
header{background:#eef6f4;border-bottom:1px solid #b8d0cb;padding:5px 14px;display:flex;align-items:center;gap:4px 16px;flex-wrap:wrap}
span{flex:1 1 auto}a,button{color:#075f60;font:inherit;font-weight:600;padding:7px}
button{border:1px solid #759c98;background:white;border-radius:6px;cursor:pointer}
:focus-visible{outline:3px solid #ad4400;outline-offset:1px}
iframe{border:0;width:100%;flex:1;min-height:0}
@media(max-width:760px){span{order:1;flex-basis:100%;font-size:13px}strong{margin-right:auto}}
</style></head><body>
<header><strong>${name} · T039</strong>
<span>Disposable demo · Successor shortcut under test · Alt (Option) + Shift + ←</span>
<a href="./index.html">Study</a><button>Restart</button></header>
<script id="original" type="application/octet-stream">${page.toString('base64')}</script>
<script>
${start.toString()}
const records = ${JSON.stringify(records).replaceAll('<','\\u003c')}
function restart(){
  document.querySelector('iframe')?.remove()
  const frame = document.createElement('iframe')
  frame.title = 'Projects · T039 rehearsal'
  frame.sandbox = 'allow-scripts'
  const entries = records[innerWidth <= 760 ? 390 : 1344]
  const payload = document.getElementById('original').textContent
  frame.srcdoc = '<!doctype html><body><script>' + start.toString() + ' onload=()=>start("' + payload + '",' +
    JSON.stringify(entries).replaceAll('<','\\\\u003c') + ')<\\/script>'
  document.body.append(frame)
}
document.querySelector('button').onclick = restart
restart()
</script></body></html>`
writeFileSync(out,html,{flag:'wx'})
console.log(name,hash,out)
