import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { bundle } from '../navigation-calculus-5/build.mjs'

const here = fileURLToPath(new URL('.', import.meta.url))
const tenant = resolve(here, '../..')
const lab = join(tenant, 'dist/multiverse-lab')
const expected = '3e11d404ecaeda4a3d09c479997eceaef50c286116c51e32abbc4fdefad39422'
const digest = bytes => createHash('sha256').update(bytes).digest('hex')

async function catalogue() {
  let source = join(lab, 'self-build/world/dataset.json')
  let bytes
  try {
    bytes = await readFile(source)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    const archive = join(tenant, 'studies/self-build/05-offline/Multiverse.zip')
    const member = 'Multiverse/world/dataset.json'
    source = archive + '/' + member
    try {
      bytes = execFileSync('unzip', ['-p', archive, member], { maxBuffer: 2 ** 21 })
    } catch (cause) {
      throw new Error(`Missing T-039 dataset. Check unzip and restore the retained archive at ${archive}`, { cause })
    }
  }
  const actual = digest(bytes)
  if (actual !== expected) throw new Error(`${source} SHA-256 mismatch. Expected ${expected}, got ${actual}`)
  const data = JSON.parse(bytes)
  const nodes = Object.values(data.nodes)
  const worlds = data.nodes[data.root].children.length
  const links = nodes.reduce((count, node) => count + node.links.length, 0)
  console.log(`${source}\nSHA-256 ${actual} · ${worlds} worlds · ${nodes.length} nodes · ${links} links`)
  if (worlds !== 7 || nodes.length !== 800 || links !== 1190) throw new Error('Unexpected T-039 catalogue counts')
  return data
}

if (process.argv.length > 3) throw new Error('Usage: node studies/viewport-history/build.mjs [output-directory]')
const target = resolve(process.argv[2] ?? join(lab, 'viewport-history'))
const result = await bundle(await catalogue(), join(here, 'app.jsx'), 'browser')
const inputs = Object.entries(Object.values(result.metafile.outputs)[0].inputs)
if (result.outputFiles.length !== 1 || !inputs.some(([name, info]) => name === 'Map.jsx' && info.bytesInOutput > 0)) {
  throw new Error('Expected one browser bundle containing navigation-calculus-5/Map.jsx')
}

const modules = join(tenant, 'node_modules')
const font = await readFile(join(modules, '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'), 'base64')
const packages = ['@fontsource-variable/geist', 'lucide-react', 'react', 'react-dom', 'scheduler', 'zod']
const notices = await Promise.all(packages.map(async name =>
  name + '\n' + await readFile(join(modules, name, 'LICENSE'), 'utf8')))
const styles = await Promise.all(['../navigation-calculus-5/style.css', 'shell.css', 'pane.css']
  .map(name => readFile(join(here, name), 'utf8')))
const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; base-uri 'none'"
const script = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Multiverse · Viewport history</title>
<style>
@font-face{font-family:Geist;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${font})}
${styles.join('\n')}
</style>
</head><body><div id="app"></div><script>${script}</script>
<!--${notices.join('\n').replaceAll('--', '—')}-->
</body></html>`

await mkdir(target, { recursive: true })
const page = join(target, 'index.html')
await writeFile(page, html, { flag: 'wx' })
console.log(`${page}\nSHA-256 ${digest(html)}`)
