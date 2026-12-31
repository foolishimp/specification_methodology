// Follow-up observations on the frozen mv.return.2 comparison. The supplied
// output directory is temporary. The original review files are read only.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join,resolve} from 'node:path'
import {chromium} from 'playwright'
import {assembled} from '../../studies/project-play/stage.mjs'
const root=new URL('../../../../specification/proposals/formal-induction/',import.meta.url)
const out=resolve(process.argv[2])
const read=file=>JSON.parse(readFileSync(new URL(file,root)))
const write=(file,data)=>writeFileSync(join(out,file),JSON.stringify(data,null,2)+'\n')
const project=read('project/project.json'),models=read('project/models.json')
const inputs={
  missing:models.map(m=>m.id==='mv.record'?{...m,revision:'mv.return.3'}:m),
  conflict:models.map(m=>m.id==='mv.record'?{...m,summary:'Changed at the same revision'}:m)
}
const errors=[],reports={}
const browser=await chromium.launch()
try{
  for(const [kind,items] of Object.entries(inputs)){
    const path=kind+'.json'
    write(path,items)
    const p=await browser.newPage({offline:true,viewport:{width:1280,height:850}})
    p.setDefaultTimeout(4000)
    p.on('pageerror',e=>errors.push(e.message))
    const button=name=>p.getByRole('button',{name,exact:true})
    await p.goto(new URL('../../dist/index.html#projects',import.meta.url).href)
    async function upload(file){
      const chooser=p.waitForEvent('filechooser')
      await button('Import JSON').press('Enter')
      await (await chooser).setFiles(file)
    }
    await upload(join(out,path))
    await p.getByText('Model revisions imported.',{exact:true}).waitFor()
    await upload({name:'project.json',mimeType:'application/json',buffer:readFileSync(new URL('project/project.json',root))})
    await button('Open '+project.name+' · '+project.id).press('Enter')
    const pane=p.getByRole('region',{name:'Inspector',exact:true})
    for(const label of ['Requires','Formalised locally by']){
      await pane.getByRole('button').filter({hasText:label}).press('Enter')
    }
    await pane.getByText(/Conclusion withheld/).first().waitFor()
    const text=await pane.innerText()
    assert.match(text,kind==='conflict'?/conflict/i:/mv\.record · Rev mv\.return\.2 is unavailable/)
    assert.ok(!text.includes(models[0].items.find(r=>r.id==='law').summary))
    reports[kind]={path,text}
    await p.close()
  }
}finally{await browser.close()}
assert.deepEqual(errors,[])
write('inspector.json',reports)
// Hash the actual post-assembly files. A path in the tenant may be overlaid
// with the source from the study during assembly.
await assembled([],async (_,tenant)=>{
  const folder='code/simulation/continuous/interaction'
  const files=['parallel/g7-v3.json',...readdirSync(join(tenant,folder),{recursive:true})
    .filter(p=>p.endsWith('.ts')).map(f=>join(folder,f)).sort()]
  assert.ok(files.includes(folder+'/visits.ts'))
  const pins=files.map(file=>createHash('sha256').update(readFileSync(join(tenant,file))).digest('hex')+'  '+file)
  writeFileSync(join(out,'assembled.sha256'),pins.join('\n')+'\n')
})
// Two model-only controls, each varying one premise of the same positive case.
const q=read('evidence/requests.json')[2]
assert.equal(q.choice,'R@3')
assert.equal(q.place.selected,'start')
assert.deepEqual(q.current,q.offered)
assert.deepEqual(q.current.scope,q.disclosed)
assert.equal(q.available,true)
write('premises.json',[q,{...q,available:false},{...q,disclosed:{...q.disclosed,branch:'other'}}])
