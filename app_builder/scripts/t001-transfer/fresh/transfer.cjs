// Run from build_tenants/main with local Playwright and Chromium. Redirect stdout to retain the JSON.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd()]}));
const file=path.resolve('dist/index.html'),url=require('node:url').pathToFileURL(file).href+'#projects';
const hash=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex');
const subject='a545e504b6e3621cc6dd1d221bd6f76379e2636331daa22828ac6a92ae044e99';
const verify=()=>assert.equal(hash(fs.readFileSync(file)),subject);
const results={subject,node:process.version,cases:[]};
// Independent expectations. Same interaction path, two sets of labels and identities.
const bells={
  file:'bells',project:'Belfry',policy:['charter','r3','Bell charter'],model:['peals','r8','Peal timings'],
  ids:['rule','review','captain','timer'],checks:['Charter clause 6','Programme check','Human decision','Timing report'],
  path:['Requires','Decided by','Consults'],obligation:'Leave time to finish',branch:'Nominated score',other:'Also measured',
  title:'Finish margin',link:'Measured from',unit:'Seconds',role:'duration-seconds',shared:['slot-seconds','slot','Running sheet r4','90 seconds'],
  left:['minuet','fast','tape-a','+17 seconds','73 seconds','Field book A r7','Minuet tape'],
  right:['rondeau','slow','tape-b','-11 seconds','101 seconds','Field book B r2','Rondeau tape']
};
const weaving={
  file:'weaving',project:'Patterns',policy:['handbook','C4','Loom rules'],model:['loom','P18','Weave layouts'],
  ids:['border','order','maker','draft'],checks:['Guideline G4','Weaving order','Human decision','Layout program'],
  path:['Applies to','Chosen by','Checks'],obligation:'Leave cloth at both edges',branch:'Selected border',other:'Compare border',
  title:'Selvage allowance',link:'Sample card',unit:'Span',role:'pattern-width',shared:['bolt-width','bolt','Inventory J9','52 cm'],
  left:['iris','narrow','card-x','+5 cm','47 cm','Iris book I2','Iris sample'],
  right:['rose','broad','card-y','-8 cm','60 cm','Rose book R6','Rose sample']
};
function payload(d,name){
  const models=JSON.parse(fs.readFileSync(path.join(__dirname,d.file+'.json'),'utf8'));
  if(name!=='original')for(const m of models){m.items.reverse();m.links.reverse()}
  const model=models.find(m=>m.id===d.model[0]);
  const link=model.links.find(l=>l.label===d.branch);
  assert.equal(link.to.item,d.left[0]);
  if(name==='redirected'||name==='missing')link.to.item=d.right[0];
  if(name==='missing'){
    const n=model.links.length;
    model.links=model.links.filter(l=>!(l.from===d.left[0]&&l.input===d.role));
    assert.equal(model.links.length,n-1);
    assert.ok(model.items.find(i=>i.id===d.left[0]).requires.includes(d.role));
  }
  return Buffer.from(JSON.stringify(models,null,2)+'\n');
}
async function run(d,name){
  const input=payload(d,name),profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'transfer-'));
  const row={domain:d.file,name,sha256:hash(input),visits:[],backs:[],external:[],errors:[]};
  const gap=name==='missing',[result,source,proof,margin,value,card]=gap||name==='redirected'?d.right:d.left;
  const [policy,r1,guide]=d.policy,[model,r2,book]=d.model,[roleId,common,tag,size]=d.shared;
  let ctx,page;
  async function start(){
    verify();
    ctx=await chromium.launchPersistentContext(profile,{headless:true,serviceWorkers:'block',timeout:120000});
    results.browser=ctx.browser().version();
    page=ctx.pages()[0];page.setDefaultTimeout(30000);
    page.on('pageerror',e=>row.errors.push(e.message));
    await ctx.route('**/*',r=>{
      const u=r.request().url();
      if(u.split('#')[0]===url.split('#')[0])return r.continue();
      row.external.push(u);return r.abort();
    });
    await page.goto(url);
  }
  const role=(r,name)=>page.getByRole(r,{name,exact:typeof name==='string'});
  const hit=name=>role('button',name).press('Enter');
  const region=name=>role('region',name);
  const panel=()=>region('Inspector');
  const snapshot=()=>panel().ariaSnapshot();
  const focus=()=>page.evaluate(()=>document.activeElement.getAttribute('data-place'));
  const record=()=>page.evaluate(()=>JSON.parse(Object.values(localStorage).find(v=>JSON.parse(v).format==='multiverse.project/1')));
  const save=async()=>{await page.keyboard.press('Control+s');await page.getByText('Saved',{exact:true}).waitFor();return record()};
  const text=async (id,expected)=>{
    const s=await snapshot(),[m,rev]=d.ids.slice(0,3).includes(id)?d.policy:d.model;
    assert.ok(s.includes(' · '+id+'\n')&&s.includes(expected)&&s.includes('Model '+m+' · Rev '+rev),s);
    return s;
  };
  const visit=async (button,id,expected)=>{
    await hit(button);await text(id,expected);row.visits.push(id);
  };
  const search=async ([id,,,summary])=>{
    await role('searchbox','Search project').fill(d.title);
    const choices=await region('Search results').ariaSnapshot();
    for(const [end] of [d.left,d.right])assert.match(choices,new RegExp('button "Computation .*'+d.title+' .*'+model+' · Rev '+r2+' · '+end+'"'));
    if(gap){assert.ok(!choices.includes(d.left[3]));assert.match(choices,/Conclusion withheld/)}
    await hit(new RegExp('^Computation .* · '+id+'$'));
    await text(id,gap&&id===d.left[0]?'lacks required input '+d.role:summary);
  };
  const reopen=new RegExp('^Open '+d.project+' ·');
  try{
    await start();
    const chooser=page.waitForEvent('filechooser');await hit('Import JSON');
    await (await chooser).setFiles({name:d.file+'.json',mimeType:'application/json',buffer:input});
    await page.getByText(guide,{exact:true}).first().waitFor();
    await role('textbox','Project name').fill(d.project);await hit('Create project');
    const blank=await save();assert.deepEqual(blank.members,[]);
    await hit('Projects');await hit(reopen);
    for(const [,rev,title] of [d.policy,d.model])await role('checkbox',new RegExp('^'+title+' .*Rev '+rev)).press('Space');
    await hit('Add 2 models');
    assert.deepEqual((await save()).members.map(m=>[m.model,m.revision]).sort(),[[policy,r1],[model,r2]].sort());
    await hit('List');await region('Project list').getByRole('button',{name:new RegExp(guide)}).press('Enter');
    await visit(/^Obligation/,d.ids[0],d.checks[0]);await hit('Keep');
    for(const [i,label] of d.path.entries())await visit(new RegExp('to '+label),d.ids[i+1],d.checks[i+1]);
    const program=await snapshot();
    assert.match(program,new RegExp(d.other+' .* · '+d.right[0]));
    assert.match(program,new RegExp(d.branch+' .* · '+result));
    await visit(new RegExp('to '+d.branch),result,margin);
    const current=await snapshot();
    await visit(new RegExp('^Input '+d.role+' from'),source,value);
    await visit(new RegExp('^Evidence · to '+d.link),proof,card);
    await hit('Evidence · 1');const evidence=await snapshot();assert.equal(await focus(),'evidence');
    const saved=await save();assert.equal(saved.id,blank.id);
    assert.deepEqual(saved.view.selection,{model,revision:r2,item:proof});
    assert.equal(saved.view.focus,'evidence');assert.equal(saved.view.layer,'list');
    assert.deepEqual(saved.kept,[{model:policy,revision:r1,item:d.ids[0]}]);
    assert.deepEqual(saved.trail.slice(2).map(v=>v.selection.item),row.visits.slice(0,-1));
    await ctx.close();await start();await hit(reopen);
    assert.equal(await snapshot(),evidence);assert.equal(await focus(),'evidence');assert.deepEqual(await record(),saved);
    assert.ok(await role('button',new RegExp(d.obligation+' .* · '+d.ids[0]+'$')).isVisible());
    row.restored={selection:saved.view.selection,focus:await focus(),kept:saved.kept,trail:saved.trail.length,card};
    for(const id of [...row.visits].reverse().slice(1)){
      await hit('Back');await text(id,'Owner');row.backs.push(id);
      if(id===result)assert.equal(await snapshot(),current);
    }
    await hit('Back');assert.match(await snapshot(),/Items 3/);row.backs.push(policy);
    await hit('Back');assert.match(await snapshot(),/Project overview/);assert.ok(await role('button','Back').isDisabled());
    row.backs.push('overview');assert.deepEqual(await record(),saved);
    row.direct={};
    for(const side of [d.left,d.right]){
      const [id,from]=side,missing=gap&&side===d.left;
      await search(side);const insp=await snapshot();if(id===result)assert.equal(insp,current);
      if(missing){assert.ok(!insp.includes(d.left[3])&&!insp.includes('from '+from));assert.match(insp,/Conclusion withheld/)}
      else assert.ok(insp.includes('Input '+d.role+' from '+from));
      assert.ok(insp.includes('Input '+roleId+' from '+common));
      await hit('Map');const map=region('Project map'),ax=await map.ariaSnapshot(),visible=await map.innerText();
      for(const [key,to] of [[roleId,common],...missing?[]:[[d.role,from]]]){
        assert.ok(ax.includes('Input '+key+' · '+id+' '+d.unit+' '+model+' · Rev '+r2+' · '+to),ax);
        assert.ok(visible.includes(key),visible);
      }
      await hit('List');await hit(new RegExp('^Input '+roleId));const shared=await text(common,tag);
      assert.ok(shared.includes(size));
      await hit('Back');assert.equal(await snapshot(),insp);
      row.direct[id]={inspector:insp,map:ax};
    }
    if(gap){
      await role('searchbox','Search project').fill(d.left[6]);
      await hit(new RegExp('^Evidence .* · '+d.left[2]+'$'));await text(d.left[2],d.left[5]);
    }
    assert.deepEqual(await record(),saved);
    assert.deepEqual(row.external,[]);assert.deepEqual(row.errors,[]);
    results.cases.push(row);
  }catch(e){console.error(d.file,name,await page?.locator('body').ariaSnapshot().catch(()=>''));throw e}
  finally{await ctx?.close();fs.rmSync(profile,{recursive:true,force:true})}
}
(async()=>{
  for(const d of [bells,weaving])for(const n of ['original','permuted','redirected','missing']){
    await run(d,n);console.error('Passed',d.file,n)
  }
  verify();console.log(JSON.stringify(results,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
