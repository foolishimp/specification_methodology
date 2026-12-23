// T-009 · Constructions, a record and an unregistered subject enter through ordinary files.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {chromium} from 'playwright'
import {findItem,key,pin,ref} from '../code/projects/model.ts'
import {createProject,update} from '../code/projects/state.ts'

const file=new URL('../dist/index.html',import.meta.url).href
const enter=(root,name)=>root.getByRole('button',{name,exact:typeof name==='string'}).press('Enter')
const at=(model,item,revision='1')=>({model,revision,item})
function example(folder,claim,role,independent,fork,alternate){
  const read=name=>JSON.parse(readFileSync(new URL('../../../examples/'+folder+'/'+name+'.json',import.meta.url)))
  return {models:read('models'),project:read('project'),claim,role,independent,fork,alternate}
}

// A third subject without registration. The same local item ID occurs in different revisions.
function exhibition(wing){
  const museum={model:'gallery/'+wing,revision:'B.4'},registry={model:'trust:'+wing,revision:'édition 7'}
  const id='card '+wing
  const claim=ref(museum,id),fork=ref(museum,'check'),alternate=ref(museum,'reserve')
  const role='custody/record-'+wing,loan=ref(registry,id)
  const entry=(id,title,summary)=>({id,title,summary,basis:'observed',kind:'Catalogue note',
    evidence:[{title:'Curator’s report',source:'Cabinet III · Drawer 9',detail:'Exhibition study copy'}]})
  const model=(p,title,items,links=[])=>({format:'multiverse.model/1',id:p.model,revision:p.revision,
    title,owner:'Exhibit team',summary:'Museum trial',items,links})
  const models=[
    model(museum,'Display cases',[entry('check','Choose a location','Where can this vase go?'),
      {...entry(id,'Public display','Exhibit the vase in Cabinet III.'),basis:'derived',requires:[role]},
      entry('reserve','Study room','The study room is open to staff.')],[
      {from:'check',to:claim,kind:'relation',label:'put on display'},
      {from:'check',to:alternate,kind:'relation',label:'hold in reserve'},
      {from:id,to:loan,kind:'input',input:role,label:'requires'}]),
    model(registry,'Loan files',[entry(id,'Lending terms','The lender permits public display.')])
  ]
  let project=createProject('cabinet-III-'+wing,'Museum archive')
  for(const model of models)project=update(project,models,{type:'add',pin:pin(model)}).project
  for(const to of [fork,claim])project=update(project,models,{type:'select',ref:to}).project
  return {models,project,claim,role,independent:alternate,fork,alternate}
}
const pairs=[
  example('build-chain',at('multiverse','answer','2'),'storage-check',at('multiverse','projection','2'),
    at('multiverse','obligation','2'),at('multiverse','save','2')),
  example('oil-app',at('oil-results','contribution'),'valuation',at('oil-production','stock'),
    at('oil-deals','sale'),at('oil-valuation','exposure')),
  example('oil-power',at('oil-meter','energy'),'interval',at('oil-deal','timing'),
    at('oil-meter','power'),at('oil-meter','lower'))
]

async function upload(p,data,root=p){
  const picker=p.waitForEvent('filechooser')
  await enter(root,'Import JSON')
  await (await picker).setFiles({name:'records.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
}
const inspector=p=>p.getByRole('region',{name:'Inspector'})
async function select(p,item){
  await p.getByRole('searchbox',{name:'Search project'}).fill(item.title)
  const results=p.getByRole('region',{name:'Search results'})
  await results.getByRole('button').filter({has:p.getByText(item.title,{exact:true})}).press('Enter')
  await inspector(p).getByRole('heading',{name:item.title,exact:true}).waitFor()
}
const stored=p=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))

async function journey(p,{models,project,claim,role,independent,fork,alternate}){
  const get=id=>findItem(models,id)
  const item=get(claim)
  const link=models.find(m=>m.id===claim.model).links.find(l=>l.from===claim.item&&l.input===role)
  const missing=models.find(m=>m.id===link.to.model)
  const later={...missing,revision:missing.revision+'-new',items:missing.items.map(i=>({...i,summary:'Unexpected substitute'}))}
  const prior=await stored(p)
  await upload(p,[later,...models.filter(m=>m!==missing)].reverse())
  await p.getByText('Model revisions imported.',{exact:true}).waitFor()
  await upload(p,project)
  const open='Open '+project.name+' · '+project.id
  await enter(p,open)
  assert.equal(await p.getByRole('button',{name:'Scenario',exact:true}).count(),0)
  const before=await stored(p)
  await p.evaluate(()=>window.writes=[])
  await select(p,item)
  const pane=inspector(p)
  assert.match(await pane.innerText(),/Conclusion withheld/)
  assert.ok((await pane.innerText()).includes(missing.id+' · Rev '+missing.revision+' is unavailable'))
  assert.ok(!(await pane.innerText()).includes(item.summary))
  await select(p,get(independent))
  assert.ok((await pane.innerText()).includes(get(independent).summary))
  await enter(p,'Back')
  assert.deepEqual(await p.evaluate(()=>window.writes),[])
  await enter(p,'Files')
  await upload(p,missing,p.getByRole('dialog',{name:'Project files'}))
  await pane.getByText(item.summary,{exact:true}).waitFor()
  assert.deepEqual(await p.evaluate(()=>window.writes),['setItem'])
  assert.equal((await stored(p))['multiverse.v1.project.'+project.id],before['multiverse.v1.project.'+project.id])

  await enter(p,'Play')
  const d=p.getByRole('dialog',{name:'Play and replay'})
  const step=project.trail.findIndex(v=>v.selection&&key(v.selection)===key(fork))
  assert.ok(step>=0)
  await d.getByRole('list',{name:'Route steps'}).getByRole('button').nth(step).press('Enter')
  await d.locator('summary').press('Enter')
  assert.ok((await d.locator('details').innerText()).includes(get(fork).evidence[0].source))
  const choices=d.getByRole('region',{name:'Route choices'})
  await choices.getByRole('button').filter({has:p.getByText(get(alternate).title,{exact:true})}).press('Enter')
  await d.getByText('First difference at step '+(step+2),{exact:true}).waitFor()
  await enter(d,'Close')
  await pane.getByText(item.summary,{exact:true}).waitFor()
  const follow=pane.getByRole('button').filter({hasText:'Input '+role+' from '+link.to.item})
  await follow.press('Enter')
  await pane.getByText(get(link.to).summary,{exact:true}).waitFor()
  await enter(pane,'Evidence · '+get(link.to).evidence.length)
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.place),'evidence')
  assert.deepEqual(await p.evaluate(()=>window.writes),['setItem'])
  await enter(p,'Save')
  await p.getByText('Saved',{exact:true}).waitFor()
  assert.deepEqual(await p.evaluate(()=>window.writes),['setItem','setItem'])
  const saved=await stored(p)
  for(const [k,v] of Object.entries(prior))assert.equal(saved[k],v)
  await p.reload()
  await enter(p,open)
  await pane.getByText(get(link.to).summary,{exact:true}).waitFor()
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.place),'evidence')
  await enter(p,'Back')
  assert.ok(await follow.evaluate(el=>el===document.activeElement))
  await pane.getByText(item.summary,{exact:true}).waitFor()
  assert.deepEqual(await stored(p),saved)
  assert.deepEqual(await p.evaluate(()=>window.writes),[])
  await p.reload()
}

for(const width of [1280,390]){
  test('Two constructions, one simulation record and an unfamiliar import at '+width+'px',async t=>{
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
    const p=await browser.newPage({offline:true,serviceWorkers:'block',reducedMotion:'reduce',
      colorScheme:width<500?'dark':'light',viewport:{width,height:820}})
    const errors=[]
    p.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==file)errors.push(r.url())})
    p.on('pageerror',e=>errors.push(e.message))
    t.after(async()=>{await browser.close();assert.deepEqual(errors,[])})
    p.setDefaultTimeout(4500)
    await p.addInitScript(()=>{
      window.writes=[]
      for(const op of ['setItem','removeItem','clear']){
        const method=Storage.prototype[op]
        Storage.prototype[op]=function(...args){window.writes.push(op);return method.apply(this,args)}
      }
    })
    await p.goto(file+'#projects')
    assert.equal(await p.getByRole('button',{name:'Start Museum archive'}).count(),0)
    for(const pair of [...pairs,exhibition(width<500?'west':'east')]){
      await journey(p,pair)
      t.diagnostic(pair.project.name+' passed')
    }
  })
}
