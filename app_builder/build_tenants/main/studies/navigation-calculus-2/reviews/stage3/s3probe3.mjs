// Reviewer probe (Stage 3). Diagnoses the two compound checks that failed in s3probe2. Frozen page only.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
const dist=new URL('../dist/multiverse-lab/navigation-calculus-2/',import.meta.url)
const d=JSON.parse(readFileSync(new URL('dataset.json',dist),'utf8'))
const KEY='multiverse.navigation.study2.machines.private'
const browser=await chromium.launch()
try{
  const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
  const p=await ctx.newPage()
  p.setDefaultTimeout(5000)
  const btn=name=>p.getByRole('button',{name,exact:true})
  const find=async id=>{
    await p.locator('button.search').click()
    await p.getByRole('searchbox').fill(id)
    await p.locator('.results button').filter({has:p.locator('small').filter({hasText:id+' ·'})}).first().click()
  }
  const saved=async()=>{await btn('Save place').click();return p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)}
  await p.goto(dist.href+'index.html')
  const a='oil-app/oil-accounts@1/batch', b='history/oil-accounts@1/batch'
  await find(a)
  await p.getByRole('combobox',{name:'Overlay'}).selectOption('Evidence')
  const S0=await saved()
  await p.locator('[data-peer="'+b+'"]').focus()
  await p.locator('[data-peer="'+b+'"]').press('Enter')
  await p.locator('.identity[data-record="history/oil-accounts@1"]').waitFor()
  const S1=await saved()
  console.log('overlay carried:',S1.visit.overlay)
  console.log('incoming edge:',S1.visit.via.edge,'label:',S1.visit.via.label)
  const o=S1.back.at(-1), diff=Object.keys(o).filter(k=>JSON.stringify(o[k])!==JSON.stringify(S0.visit[k]))
  console.log('fields differing between Back origin and the visit saved before following:',diff,diff.map(k=>[S0.visit[k],o[k]]))
  const single=d.pins.find(g=>g.records.length===1&&!g.model.startsWith('proposal/'))
  const sid=Object.values(d.nodes).find(n=>n.record===single.records[0]&&n.original).id
  await find(sid)
  await p.locator('.identity[data-record="'+single.records[0]+'"]').waitFor()
  console.log('single pin',JSON.stringify(single),'peer controls:',await p.locator('[data-peer]').count())
  console.log('identity text (innerText):',(await p.locator('.identity').innerText()).replace(/\s+/g,' '))
  console.log('identity text (textContent):',(await p.locator('.identity').textContent()).replace(/\s+/g,' '))
  // other revision of same model id present elsewhere?
  console.log('records with model id',single.model,':',d.pins.filter(g=>g.model===single.model).map(g=>g.revision+':'+g.records.join(',')))
}finally{await browser.close()}
