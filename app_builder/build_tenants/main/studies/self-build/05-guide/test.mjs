import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const root = mkdtempSync(join(tmpdir(),'guide-'))
const cli = fileURLToPath(new URL('render.mjs',import.meta.url))
const targets = ('review/index.html next/index.html world/index.html try-seed.html try-successor.html seed/index.html#projects successor/index.html#projects ' +
  'models.json project.json application.json next.json specification.txt proposal.txt next-proposal.txt comparison.json builds.json'
    .split(' ').map(name=>'files/'+name).join(' ')).split(' ').sort()
let browser
try {
  for (const [width,height] of [[1440,900],[390,844],[320,640],[1024,768]]) {
    browser = await chromium.launch({args:['--single-process','--no-zygote','--disable-gpu'],executablePath:process.env.CHROMIUM_PATH})
    console.log('Chromium',browser.version())
    const dir = join(root,String(width))
    for (const name of ['seed','successor','packet']) mkdirSync(join(dir,name),{recursive:true})
    const out = join(dir,'index.html')
    const put = (name,data) => writeFileSync(join(dir,name),typeof data==='string'?data:JSON.stringify(data))
    const run = dest => spawnSync(process.execPath,[cli,'--pair',dir,'--next',dir,'--out',dest],{encoding:'utf8'})
    const id = 'c'.repeat(64)
    const title = '<script>layoutOnly()</script>'
    const brief = {id:'layout',revision:'1',title}
    put('packet/review.json',{review:{format:'multiverse.review/1',id,brief}})
    put('seed/manifest.json',{build:'a'.repeat(12)})
    put('successor/manifest.json',{build:'<script>'})
    put('packet/proposal.txt','mismatch')
    assert.match(run(out).stderr,/header differs/)
    put('packet/proposal.txt',['Proposal · '+title,'Revision 1 · layout','Review '+id].join('\n'))
    assert.match(run(out).stderr,/Invalid build/)
    put('successor/manifest.json',{build:'b'.repeat(12)})
    assert.match(run('index.html').stderr,/absolute --out/)
    const result = run(out)
    assert.equal(result.status,0,result.stderr)
    assert.match(run(out).stderr,/EEXIST/)
    const html = readFileSync(out,'utf8')
    assert.doesNotMatch(html,/layoutOnly|{{/)
    for (const letter of 'abc') assert.ok(html.includes(letter.repeat(12)))
    const page = await browser.newPage({viewport:{width,height},offline:true})
    const requests = []
    page.on('request',r=>requests.push(r.url()))
    const url = pathToFileURL(out).href
    await page.goto(url)
    assert.deepEqual(requests,[url])
    const links = await page.locator('a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))
    assert.deepEqual([...new Set(links)].sort(),targets)
    assert.equal(links.length,18)
    for (const [name,href] of [['Open the first review','review/index.html'],['Open both proposals','next/index.html']]) {
      const link = page.getByRole('link',{name,exact:true})
      assert.equal(await link.getAttribute('href'),href)
      assert.equal(await link.getAttribute('download'),null)
      assert.equal(await link.evaluate(a=>a.closest('.files > div').querySelector('a')===a),true)
    }
    assert.doesNotMatch(await page.locator('main').innerText(),/04-spec|05-next|should do nothing/i)
    assert.equal(await page.locator('a[download]').count(),4)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    const actions = await page.locator('.actions').boundingBox()
    assert.ok(actions.y+actions.height<=height)
    if (process.env.SHOTS) await page.screenshot({path:join(process.env.SHOTS,width+'-top.png')})
    for (const href of links) {
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),href)
    }
    if (process.env.SHOTS) await page.screenshot({path:join(process.env.SHOTS,width+'.png'),fullPage:true})
    assert.deepEqual(requests,[url])
    console.log(width,height,'actions bottom',actions.y+actions.height,'links',links.length)
    await browser.close()
  }
} finally {
  await browser?.close()
  rmSync(root,{recursive:true,force:true})
}
