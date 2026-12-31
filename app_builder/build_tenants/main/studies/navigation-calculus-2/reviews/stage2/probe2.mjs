// Reviewer probe 2 (Stage 2). Drives the frozen offline page as pinned. No rebuild.
import {chromium} from 'playwright'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const url=new URL('../dist/multiverse-lab/navigation-calculus-2/index.html',import.meta.url)
console.log('page sha256',createHash('sha256').update(readFileSync(fileURLToPath(url))).digest('hex'))
const rec=(k,v)=>console.log(k+':',typeof v==='string'?v:JSON.stringify(v))
const browser=await chromium.launch()
console.log('Chromium',browser.version())
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const ctx=await browser.newContext({offline:true,viewport:{width,height}})
    const p=await ctx.newPage(); p.setDefaultTimeout(4000)
    const issues=[]
    p.on('pageerror',e=>issues.push('pageerror '+e.message))
    p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))issues.push('request '+r.url())})
    const norm=async l=>(await l.innerText()).replace(/\s+/g,' ').trim()
    const find=async id=>{
      await p.locator('button.search').click()
      await p.getByRole('searchbox').fill(id)
      await p.locator('.results button').filter({has:p.locator('small').filter({hasText:id+' ·'})}).first().click()
    }
    const field=(name,value)=>p.getByRole('combobox',{name}).selectOption(value)
    const h1=()=>p.locator('h1').innerText()
    const panel=p.locator('section.machinePanel')
    const skeleton=()=>panel.evaluate(e=>[...new Set([...e.querySelectorAll('*')].map(x=>x.tagName+'.'+(x.getAttribute('class')||'')))].sort())
    await p.goto(url.href)
    rec(width+' start',await h1())

    // 1. G7 through the generic panel. What does the whole page say before publication?
    await find('payable'); await field('Overlay','Evidence')
    const g7Skeleton=await skeleton()
    rec(width+' G7 testid',await panel.getAttribute('data-testid'))
    for(const t of ['954','964','965']){
      await field('As of UTC',t)
      const body=await norm(p.locator('body'))
      rec(width+' whole page at '+t+' mentions correction/3.60/4,500',[/Correction/.test(body),/3\.60/.test(body),/4,500/.test(body)])
      rec(width+' panel primary at '+t,await norm(panel.locator('.reading')))
    }
    // every G7 bound subject at 15:54: nothing from the future anywhere on the page
    await field('As of UTC','954')
    const leaks=[]
    for(const id of ['g7','g7-terms','terms1','terms2','terms3','terms4','terms5']){
      await find(id)
      const body=await norm(p.locator('body'))
      if(/3\.40|3\.60|4,250|4,500|15:55|16:05/.test(body))leaks.push(id+' → '+body.match(/.{0,60}(3\.40|3\.60|4,250|4,500|15:55|16:05).{0,40}/)[0])
    }
    rec(width+' page text carrying a not-yet-visible publication at 15:54',leaks.length?leaks:'none')

    // 2. Isolated alternative, visible away from its inspector, and its return.
    await find('payable'); await field('As of UTC','970')
    const original=await norm(panel.locator('.reading'))
    await field('Settlement case','later')
    rec(width+' copy',await norm(panel.locator('.reading')))
    await find('g7')
    rec(width+' context bar in copy',await norm(p.locator('.contextBar')))
    await p.getByRole('button',{name:'List',exact:true}).click()
    rec(width+' list row payable in copy',await norm(p.locator('[data-focus="site:payable"] .result')))
    await p.getByRole('button',{name:'Map',exact:true}).click()
    await find('trade')
    rec(width+' Trading desk roll-up bar in copy',await norm(p.locator('.contextBar')))
    await p.getByRole('button',{name:'Return to overview',exact:true}).click()
    rec(width+' All worlds bar in copy (Harbour roll-up)',await norm(p.locator('.contextBar')))
    const tile=p.locator('.sky [data-pick="trade"]')
    rec(width+' All worlds Trading desk tile in G7 copy',await tile.getAttribute('title'))
    for(let i=0;i<4;i++)await p.getByRole('button',{name:'Back',exact:true}).click()
    rec(width+' after 4 Back',[await h1(),await p.getByLabel('Settlement case').inputValue(),await norm(panel.locator('.reading'))])
    await p.getByRole('button',{name:'Back',exact:true}).click()
    rec(width+' one more Back restores original',[await p.getByLabel('Settlement case').inputValue(),await norm(panel.locator('.reading'))===original])

    // 3. Harbour through the same panel component.
    await find('terminal')
    rec(width+' Harbour testid',await panel.getAttribute('data-testid'))
    const hSkeleton=await skeleton()
    const only=(a,b)=>a.filter(x=>!b.includes(x))
    rec(width+' panel element kinds only in G7',only(g7Skeleton,hSkeleton))
    rec(width+' panel element kinds only in Harbour',only(hSkeleton,g7Skeleton))
    rec(width+' Harbour unaffected by G7 history',await norm(panel.locator('.reading')))

    // 4. Unsupported: documentary subjects offer no case controls.
    for(const id of ['g7-close','vary1','run0','corrected']){
      await find(id)
      rec(width+' '+id+' case panel / selects in inspector',[await panel.count(),await p.locator('aside select').count()])
    }
    // 5. A tampered place asking the G7 machine for a Harbour alternative is refused visibly.
    await find('payable')
    await p.getByRole('button',{name:'Save place',exact:true}).click()
    await p.evaluate(()=>{
      const k='multiverse.navigation.study2.machines.private', s=JSON.parse(localStorage.getItem(k))
      s.visit.cases['settlement@1']={asOf:970,scenario:'fast'}
      localStorage.setItem(k,JSON.stringify(s))
    })
    await p.getByRole('button',{name:'Places and dataset',exact:true}).click()
    await p.getByRole('button',{name:'Resume saved place',exact:true}).click()
    rec(width+' foreign setting on resume',await norm(p.locator('dialog [role=status]')))
    rec(width+' issues',issues)
    await ctx.close()
  }
}finally{await browser.close()}
