import assert from 'node:assert/strict'

// Called after the inherited journeys on a fresh page at both host widths.
export async function drawingJourney(page,width,{click,find,field,check,settled}){
  const sky=page.locator('.sky')
  const active=()=>sky.getAttribute('data-camera')
  const selected=()=>sky.locator('button.selected').getAttribute('data-pick')
  const group=page.getByRole('group',{name:'Canvas renderer'})
  const draw=async name=>{
    const before=await active()
    const button=group.getByRole('button',{name,exact:true})
    await button.click()
    assert.equal(await button.getAttribute('aria-pressed'),'true')
    assert.equal(await page.locator('.board').getAttribute('data-renderer'),name)
    assert.equal(await active(),before)
    assert.equal(await sky.locator('animateMotion').count(),0)
  }
  const save=async()=>{
    await click('Save place')
    return page.evaluate(()=>JSON.parse(localStorage.getItem('multiverse.navigation.study5.canvas.private')))
  }
  await page.reload()
  await settled()
  await field('Camera motion','Instant')
  await draw('Process')
  assert.equal(await sky.locator('.binding').count(),8)
  await check('process overview')
  await draw('Operations')
  assert.match(await sky.locator('button[data-pick="harbour"]').getAttribute('aria-description'),/Simulated.*Held at close/)
  assert.match(await sky.locator('button[data-pick="trade"]').getAttribute('aria-description'),/Derived.*4,250/)
  await check('operations overview')
  if(width===390){
    const clipped=()=>sky.locator('.instrumentReading > *').evaluateAll(items=>
      items.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.textContent))
    assert.deepEqual(await clipped(),[])
    await sky.locator('button[data-pick="harbour"]').press('Enter')
    await settled()
    assert.equal(await sky.locator('[data-region="harbour"] > span').count(),0)
    assert.deepEqual(await clipped(),[])
    await click('Back')
  }
  await field('Detail','Maximum')
  await field('Detail','Hold')
  for(const name of ['Terrain','Process','Operations']){
    await draw(name)
    assert.equal(await sky.locator('.weave').getAttribute('data-expanded'),'151')
    assert.equal(await page.getByLabel('Detail',{exact:true}).inputValue(),'Hold')
  }
  await field('Detail','Automatic')
  await draw('Process')
  await sky.locator('button[data-pick="harbour"]').press('Enter')
  assert.equal(await sky.getAttribute('data-moving'),'no')
  assert.equal(await sky.getAttribute('data-surface'),'harbour')
  await click('Back')
  assert.equal(await selected(),'mv')
  await find('terminal')
  await click('Faster')
  await field('Overlay','Evidence')
  await find('regional')
  const site=id=>sky.locator('button[data-pick="'+id+'"]')
  await site('audit-copy').click()
  await field('Standpoint','Supplier')
  await field('Knowledge time','420')
  await click('Keep subject')
  await click('Arrange places')
  await site('audit-copy').press('ArrowRight')
  await click('Arrange places')
  const before=await save()
  assert.ok(Object.keys(before.positions).length)
  for(const name of ['Operations','Terrain','Process']){
    await draw(name)
    assert.equal(await selected(),'audit-copy')
    assert.equal(await page.getByLabel('Standpoint').inputValue(),'Supplier')
    assert.equal(await page.getByLabel('Knowledge time').inputValue(),'420')
    assert.match(await site('audit-copy').getAttribute('aria-description'),/Hypothetical · Faster.*30 kWh/)
    assert.deepEqual(await save(),before)
  }
  await click('List')
  await click('Map')
  assert.equal(await selected(),'audit-copy')
  await click('Back')
  assert.equal(await sky.getAttribute('data-surface'),before.back.at(-1).surface)
  await find('payable')
  await field('Settlement case','later')
  await draw('Operations')
  assert.match(await site('payable').getAttribute('aria-description'),/Hypothetical.*4,500/)
  await check('operations correction')
  await page.reload()
  await settled()
  assert.equal(await page.getByLabel('Camera motion').inputValue(),'Instant')
  assert.equal(await page.locator('.board').getAttribute('data-renderer'),'Operations')
  await click('Run project recovery')
  await field('Model library','missing')
  assert.match(await site('replay/update').getAttribute('aria-description'),/Hypothetical.*refused/)
  await draw('Process')
  await check('process recovery')
  await draw('Terrain')
  if(width===1440){
    for(const mode of ['Maximum','Hold']){
      await page.reload()
      await settled()
      await site('harbour').press('Enter')
      await settled()
      await field('Detail','Maximum')
      if(mode==='Hold')await field('Detail','Hold')
      await sky.locator('button[data-frame="audit"][data-pick="source"]').click()
      await click('Zoom out')
      assert.ok(Math.abs(Number((await active()).split(',')[2])-2.3620803159973667)<1e-9)
      let baseline
      for(const name of ['Terrain','Operations','Process']){
        await draw(name)
        const controls=await sky.locator('button.site,button.districtLabel').evaluateAll(nodes=>
          nodes.map(n=>[n.dataset.frame,n.dataset.pick,n.tabIndex,n.getAttribute('aria-label'),n.classList.contains('districtLabel')]))
        const tabs=controls.filter(([f,p,t])=>p&&t===0)
        assert.equal(tabs.length,10)
        assert.ok(tabs.some(([f,p])=>f==='regional'&&p==='r9'))
        baseline??=controls
        assert.deepEqual(controls,baseline)
      }
      await draw('Terrain')
    }
  }
  await field('Camera motion','Smooth')
  console.log('Renderer and camera continuity, trial, alias, layout, recovery and preference replay at '+width)
}
