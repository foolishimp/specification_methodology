// Reviewer probe 3: keyboard focus on Back after a HUD-originated visit.
import {chromium} from 'playwright'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
const here=dirname(fileURLToPath(import.meta.url))
const url=pathToFileURL(resolve(here,'../dist/multiverse-lab/navigation-calculus-5/index.html')).href
const browser=await chromium.launch()
try{
  const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
  const p=await ctx.newPage()
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const settled=()=>p.waitForFunction(()=>!document.querySelector('.sky[data-moving="yes"]'))
  const active=()=>p.evaluate(()=>{const e=document.activeElement;return {tag:e.tagName,focus:e.dataset.focus??null,label:e.getAttribute('aria-label'),text:(e.textContent||'').trim().slice(0,28),inHud:!!e.closest('.hPane')}})
  await p.goto(url)
  await p.getByRole('combobox',{name:'Camera motion'}).selectOption('Instant')
  await p.locator('button.search').click()
  await p.getByRole('searchbox').fill('regional')
  await p.locator('.results button').filter({has:p.locator('small').filter({hasText:'regional ·'})}).first().click();await settled()
  await p.locator('.sky').getByRole('button',{name:'R7 · audit',exact:true}).click();await settled()
  await p.getByRole('button',{name:'Pin observation',exact:true}).click()
  // travel elsewhere by keyboard-reachable controls, last touching an inspector control that carries data-focus
  await p.getByRole('button',{name:'Return to overview',exact:true}).click();await settled()
  await p.locator('.sky').getByRole('button',{name:'Trading desk',exact:true}).focus()
  await p.keyboard.press('Space');await settled()
  console.log('before visit h1',await p.locator('h1').innerText(),JSON.stringify(await active()))
  const visit=p.locator('[data-instrument=pins] .hReading').first().getByRole('button',{name:/Visit place/})
  await visit.focus()
  console.log('focused in HUD',JSON.stringify(await active()))
  await p.keyboard.press('Enter');await settled()
  console.log('after visit h1',await p.locator('h1').innerText(),JSON.stringify(await active()))
  await p.keyboard.press('Alt+ArrowLeft');await settled()
  console.log('after back h1',await p.locator('h1').innerText(),JSON.stringify(await active()))
  console.log('status text',JSON.stringify(await p.locator('[role=status]').allInnerTexts()))
  console.log('pageErrors',JSON.stringify(errors))
  await ctx.close()
}finally{await browser.close()}
