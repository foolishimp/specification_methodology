cd build_tenants/main
node --input-type=module <<'JS'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({headless:true})
try{
const p=await browser.newPage({viewport:{width:1470,height:940},offline:true,reducedMotion:'reduce'})
p.setDefaultTimeout(3200)
const open=async name=>p.goto(pathToFileURL('dist/multiverse-lab/'+name+'/index.html').href)
const button=(n,from=p)=>from.getByRole('button',{name:n,exact:true})
const click=async(n,from)=>button(n,from).click()
const store=async()=>p.evaluate(()=>Object.entries(localStorage).map(([k,v])=>[k,v.length,v.substring(0,110)]))
await open('self-build/world');await click('Personal HUD')
console.log('HUD',await p.getByRole('dialog').innerText())
await p.getByLabel('HUD layout name').fill('Local test');await click('Save layout');await click('Done')
await click('My views');await p.getByLabel('View name').fill('View 1');await click('Save view');await click('Close')
console.log('map and stores',await p.locator('.sky').count(),await store())
await p.reload();await click('Personal HUD'); console.log("recall HUD",await button('Recall layout Local test').count());await click('Done');await click('My views');console.log("my views", (await p.getByRole('dialog').innerText()).slice(0,270))
await open('one-world');await click('Skip prediction');await click('＋ Split view')
const panes=p.locator('.panes .pane'),a=panes.first(),b=panes.nth(1)
await click('Pin time + role/trial',a);await click('Inspect independently',b);await click('17:32');await b.getByLabel('Zoom',{exact:true}).selectOption('1.25')
const report=async()=>console.log("A/B", await panes.evaluateAll(els=>els.map(e=>[e.getBoundingClientRect().width,e.innerText.match(/History through [0-9:]+/)?.[0], [...e.querySelectorAll('select')].map(x=>x.value)])))
await report()
const bb=await a.boundingBox();await p.mouse.move(bb.x+bb.width+8,bb.y+98);await p.mouse.down();await p.mouse.move(bb.x+bb.width-110,bb.y+98,{steps:12});await p.mouse.up();console.log('After drag',await p.getByRole('separator').count());await report()
await p.getByText('Arrangement',{exact:true}).click();await click('Save arrangement');console.log('store',await store())
await p.reload();if(await button('Skip prediction').count())await click('Skip prediction')
await p.getByText('Arrangement',{exact:true}).click();await click('Reopen saved, paused');await click('Reopen local evidence');await report()
}finally{await browser.close()}
JS
