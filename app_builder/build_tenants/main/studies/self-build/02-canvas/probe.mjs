import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

export async function probe(file,nodes,landing,prefix){
  const browser=await chromium.launch()
  console.log('Chromium',browser.version())
  try{
    for(const [width,height] of [[1440,900],[390,844]]){
      const p=await browser.newPage({offline:true,viewport:{width,height}})
      p.setDefaultTimeout(3500)
      const issues=[]
      p.on('pageerror',e=>issues.push(e.message))
      p.on('request',r=>{if(!/^(file|data):/.test(r.url()))issues.push(r.url())})
      p.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
      await p.addInitScript(prefix=>{
        for(const op of ['getItem','setItem','removeItem','clear','key']){
          const original=Storage.prototype[op]
          Storage.prototype[op]=function(...args){
            if(!String(args[0]).startsWith(prefix))console.error('Outside storage '+op+' '+args[0])
            return original.apply(this,args)
          }
        }
      },prefix)
      const settle=async()=>{
        await p.locator('h1').waitFor()
        await p.waitForFunction(()=>!document.querySelector('.sky[data-moving="yes"]'))
      }
      const click=async name=>{
        await p.getByRole('button',{name,exact:true}).first().click()
        await settle()
      }
      const subject=async id=>{
        assert.equal(await p.locator('h1').textContent(),nodes[id].title)
        assert.equal(await p.locator('aside .source code').first().textContent(),id)
        assert.equal(await p.evaluate(()=>document.body.scrollWidth>innerWidth),false)
      }
      await p.goto(pathToFileURL(file).href)
      await settle()
      await subject(landing)
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+width+'.png'})
      const edge=nodes[landing].links.find(l=>l.pin)
      const link=p.locator('aside .relation').filter({hasText:edge.label}).filter({hasText:nodes[edge.to].title}).first()
      await link.click()
      await settle()
      await subject(edge.to)
      const sky=p.locator('.sky')
      const before=await sky.getAttribute('data-camera')
      await click('Zoom in')
      const zoomed=await sky.getAttribute('data-camera')
      assert.notEqual(before,zoomed)
      await p.getByRole('group',{name:'Canvas renderer'}).getByRole('button',{name:'Process',exact:true}).click()
      await settle()
      assert.equal(await p.locator('.board').getAttribute('data-renderer'),'Process')
      assert.equal(await sky.getAttribute('data-camera'),zoomed)
      await subject(edge.to)
      await p.locator('nav [aria-label="Back"]').click()
      await settle()
      await subject(landing)
      assert(await link.evaluate(el=>el===document.activeElement))
      await p.locator('aside .source summary').click()
      assert((await p.locator('aside .source details').innerText()).includes('SHA-256'))
      await click('My views')
      await p.getByLabel('View name').fill('Investigation')
      await click('Save view')
      await click('Close')
      await click('Personal HUD')
      await p.getByLabel('HUD layout name').fill('Workspace')
      await click('Save layout')
      await click('Done')
      if(!await p.locator('.miniPlot').isVisible())await click('Minimap')
      await p.locator('.miniPlot').waitFor()
      await click('Save place')
      await click('Project overview')
      await subject('project/self-build')
      await click('Open '+nodes[nodes[landing].record].title)
      await subject(nodes[landing].record)
      await click('Return to overview')
      await subject('atlas')
      await p.reload()
      await settle()
      await click('Places and dataset')
      await click('Resume saved place')
      await subject(landing)
      assert.deepEqual(issues,[])
      console.log(width,'passed',edge.id,'→',edge.to)
      await p.close()
    }
  }finally{await browser.close()}
}
