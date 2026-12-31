// Reviewer probe (Stage 3). Frozen page only, no rebuild. Offline Chromium.
// v2: first version left the search dialog open after reading rows (probe error, not a candidate fault).
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

const dist=new URL('../dist/multiverse-lab/navigation-calculus-2/',import.meta.url)
const html=readFileSync(new URL('index.html',dist))
const d=JSON.parse(readFileSync(new URL('dataset.json',dist),'utf8'))
const out=[],fail=[]
const check=(ok,what)=>{(ok?out:fail).push((ok?'PASS ':'FAIL ')+what)}
check(createHash('sha256').update(html).digest('hex')==='d47270bba25c4acfa437c2ec35df485b4cab7c3788a8142a05adcd7357574a1b','frozen page sha256 matches pin')
const srt=o=>Array.isArray(o)?o.map(srt):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,srt(o[k])])):o
let ev=0
for(const n of Object.values(d.nodes))for(const l of n.links.filter(l=>l.kind==='identity'))
  if(JSON.stringify(srt(n.evidence))!==JSON.stringify(srt(d.nodes[l.to].evidence)))ev++
check(ev===0,'identity peers carry equal evidence once object key order is ignored ('+ev+' differ)')

const KEY='multiverse.navigation.study2.machines.private'
const browser=await chromium.launch()
out.push('Chromium '+browser.version())
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const ctx=await browser.newContext({offline:true,viewport:{width,height}})
    const p=await ctx.newPage()
    p.setDefaultTimeout(5000)
    const issues=[]
    p.on('pageerror',e=>issues.push(e.message))
    p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))issues.push(r.url())})
    const W=s=>width+' '+s
    const btn=name=>p.getByRole('button',{name,exact:true})
    const norm=async l=>(await l.innerText()).replace(/\s+/g,' ')
    const inspector=()=>norm(p.locator('aside[aria-label="Inspector"]'))
    const find=async id=>{
      if(!await p.getByRole('searchbox').isVisible())await p.locator('button.search').click()
      await p.getByRole('searchbox').fill(id)
      await p.locator('.results button').filter({has:p.locator('small').filter({hasText:id+' ·'})}).first().click()
    }
    const saved=async()=>{await btn('Save place').click();return p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)}
    const peer=id=>p.locator('[data-peer="'+id+'"]')
    const peersNow=async()=>(await p.locator('[data-peer]').evaluateAll(e=>e.map(x=>x.dataset.peer))).sort()
    await p.goto(dist.href+'index.html')
    await p.evaluate(()=>document.fonts.ready)

    // 1. Same-name matches are distinguishable by address and collection
    await p.locator('button.search').click()
    await p.getByRole('searchbox').fill('Shared computational patterns')
    const rows=await p.locator('.results button small').allInnerTexts()
    const calc=rows.map(t=>t.replace(/\s+/g,' ')).filter(t=>/calculus@[12] ·/.test(t))
    if(width>700)out.push(W('search rows for the calculus title: ')+JSON.stringify(calc))
    check(calc.length===5&&new Set(calc).size===5,W('five calculus records listed with five distinct address/collection captions'))

    // 2. Opposite direction to the Writer journey: Oil and power -> history, with altered question
    const a='oil-app/oil-accounts@1/batch', b='history/oil-accounts@1/batch'
    await find(a)
    await p.getByRole('combobox',{name:'Overlay'}).selectOption('Evidence')
    const T0=await inspector(), S0=await saved()
    check(T0.includes(d.nodes[d.nodes[a].record].collection)&&T0.includes(a)&&T0.includes('examples/oil-app/models.json'),W('origin shows its own collection, address and source file'))
    check(await p.locator('.identity').getAttribute('data-record')==='oil-app/oil-accounts@1',W('origin record is the Oil and power record'))
    check(JSON.stringify(await peersNow())===JSON.stringify([b]),W('exactly one peer offered for the ledger item'))
    await peer(b).focus()
    await peer(b).press('Enter')
    await p.locator('.identity[data-record="history/oil-accounts@1"]').waitFor()
    const T1=await inspector(), S1=await saved()
    check(T1.includes(b)&&T1.includes('examples/self-evolution/challenge-project.json')&&!T1.includes('examples/oil-app/models.json'),W('destination shows its own address and source, not the origin source'))
    check(/Arrived from .*Same item in history\/oil-accounts@1/.test(T1),W('destination names the incoming identity edge'))
    check(S1.visit.overlay==='Evidence'&&S1.visit.via.edge.startsWith(a+'#')&&JSON.stringify(S1.back.at(-1))===JSON.stringify(S0.visit),W('question carried, incoming edge kept, Back holds the exact origin visit'))
    await p.locator('.identity summary').click()
    const apps=await norm(p.locator('.identity details'))
    const rec=d.nodes['history/oil-accounts@1']
    check(apps.includes('Source appearances · '+rec.appearances.length)&&rec.appearances.every(x=>apps.includes(x.project)&&(!x.review||apps.includes('Review '+x.review))),W('all '+rec.appearances.length+' source appearances listed with project and review identity'))
    check(/No authority or replacement follows/.test(T1),W('authority/replacement limit stated'))
    await p.locator('.identity summary').click()
    // 3. persist at the destination, reload, resume, Back -> exact origin text, state and focus
    await btn('Save place').click()
    await p.reload()
    await btn('Places and dataset').click()
    await btn('Resume saved place').click()
    await p.locator('.identity[data-record="history/oil-accounts@1"]').waitFor()
    out.push(W('resume reopened the history record'))
    await btn('Back').click()
    await p.locator('.identity[data-record="oil-app/oil-accounts@1"]').waitFor()
    const focusAfter=await p.evaluate(()=>document.activeElement?.dataset.focus)
    const T2=await inspector(), S2=await saved()
    check(T2===T0,W('inspector text after resume + Back equals the origin text'))
    const strip=v=>{const {focus,scroll,listScroll,...r}=v;return JSON.stringify(r)}
    check(strip(S2.visit)===strip(S0.visit),W('origin visit (path, pick, via, camera, view, question, cases) restored exactly'))
    check(focusAfter==='link:'+S1.visit.via.edge,W('keyboard focus returns to the peer control that was followed: '+focusAfter))

    // 4. Revision boundary
    await find('sidecar-calculus/calculus@2/update')
    const p2=await peersNow()
    check(JSON.stringify(p2)===JSON.stringify(['build-chain/calculus@2/update']),W('calculus@2 item offers only the other @2 record '+JSON.stringify(p2)))
    const T3=await inspector()
    out.push(W('calculus@2 inspector mentions calculus@1 or any other revision of this model: ')+/calculus@1|rev-1/.test(T3))
    await find('sidecar-calculus/rev-1/calculus@1/update')
    check(JSON.stringify(await peersNow())===JSON.stringify(['build-chain/rev-1/calculus@1/update','history/calculus@1/update']),W('calculus@1 item offers exactly the two other @1 records'))
    // 5. Single record shows no peers
    const single=d.pins.find(g=>g.records.length===1&&!g.model.startsWith('proposal/'))
    const sid=Object.values(d.nodes).find(n=>n.record===single.records[0]&&n.original).id
    await find(sid)
    await p.locator('.identity[data-record="'+single.records[0]+'"]').waitFor()
    check(await p.locator('[data-peer]').count()===0&&/Single record/.test(await norm(p.locator('.identity'))),W('single-record item '+sid+' shows Single record and no peer'))
    // 6. three-hop ring then three Backs
    await find('history/calculus@1/update')
    const R0=await saved()
    await peer('sidecar-calculus/rev-1/calculus@1/update').click()
    await peer('build-chain/rev-1/calculus@1/update').click()
    await peer('history/calculus@1/update').click()
    await p.locator('.identity[data-record="history/calculus@1"]').waitFor()
    const R1=await saved()
    check(R1.back.length===R0.back.length+3&&strip(R1.visit)!==strip(R0.visit),W('ring revisit is a new visit with its own arrival (not collapsed into the first)'))
    for(let i=0;i<3;i++)await btn('Back').click()
    const R2=await saved()
    check(strip(R2.visit)===strip(R0.visit)&&R2.back.length===R0.back.length&&JSON.stringify(R2.kept)===JSON.stringify(R0.kept)&&JSON.stringify(R2.positions)===JSON.stringify(R0.positions),W('three Backs restore the first visit; kept and private layout untouched'))
    check(issues.length===0,W('no page errors or non-local requests ')+JSON.stringify(issues))
    await ctx.close()
  }
}catch(e){fail.push('ERROR '+e.message.split('\n').slice(0,6).join(' | '))}
finally{await browser.close()}
console.log(out.join('\n'))
console.log('\nFAILURES '+fail.length)
console.log(fail.join('\n'))
