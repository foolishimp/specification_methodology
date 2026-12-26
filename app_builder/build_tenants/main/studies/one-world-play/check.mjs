import {writeEvidence} from './evidence-output.mjs'
import {spawn} from 'node:child_process'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {stage,study} from './stage.mjs'
const negative=process.argv.includes('--negative')
await mkdir(join(study,'evidence'),{recursive:true})
async function run(target,args){
 const started=new Date().toISOString(),start=performance.now();let output=''
 const code=await new Promise((resolve,reject)=>{const c=spawn(process.execPath,args,{cwd:target,env:{...process.env,NO_COLOR:'1'},stdio:['ignore','pipe','pipe']});c.stdout.on('data',b=>output+=b);c.stderr.on('data',b=>output+=b);c.on('error',reject);c.on('close',resolve)})
 return {started,seconds:(performance.now()-start)/1000,command:['node',...args].join(' '),code,output:output.replaceAll(target,'<staged-tenant>')}
}
const results=[]
if(!negative){
 const staged=await stage()
 try{results.push(await run(staged.tenant,['--test','tests/continuous-interaction.test.ts','tests/continuous-visualisation.test.ts','studies/one-world-play/play.test.mjs','studies/one-world-play/static.test.mjs','studies/one-world-play/process.test.mjs','studies/one-world-play/system-layout.test.mjs']))}finally{await staged.close()}
}else{
 const mutations=[
  {name:'split-focus-scope',file:'studies/one-world-play/model.mjs',before:"focus:action.id+'-heading'",after:"focus:layout.panes.find(p=>p.id===action.pane).place.focus",test:'studies/one-world-play/play.test.mjs'},
  {name:'pin-bypass',file:'code/simulation/continuous/interaction/visits.ts',before:"peer[`${coordinate}Mode`]!=='linked'",after:"false",test:'studies/one-world-play/play.test.mjs'},
  {name:'crossed-projection',file:'studies/one-world-play/projection.mjs',before:'return !!pane.answer&&token===projectionToken(pane,freshness,session)&&',after:'return true||token===projectionToken(pane,freshness,session)&&',test:'studies/one-world-play/process.test.mjs'},
  {name:'returned-static-refusal',file:'code/simulation/continuous/interaction/visits.ts',repair:true,test:'studies/one-world-play/static.test.mjs'}
 ]
 for(const mutation of mutations){const staged=await stage();try{
  const path=join(staged.tenant,mutation.file);let text=await readFile(path,'utf8')
  if(mutation.repair){for(const e of JSON.parse(await readFile(join(study,'repairs.json'),'utf8'))[0].edits.toReversed()){if(text.split(e.after).length!==2)throw Error('Ambiguous repair');text=text.replace(e.after,e.before)}}
  else {if(text.split(mutation.before).length!==2)throw Error('Ambiguous mutation');text=text.replace(mutation.before,mutation.after)}
  await writeFile(path,text);const result=await run(staged.tenant,['--test',mutation.test]);results.push({...result,mutation:mutation.name});if(result.code===0)throw Error('Negative control survived: '+mutation.name)
 }finally{await staged.close()}}
}
for(const [i,r] of results.entries()){await writeEvidence(join(study,`evidence/${negative?'negative':'checks'}-${i}.log`),r.output.replaceAll(study,'studies/one-world-play/'));console.log(r.command,'exit',r.code,r.seconds.toFixed(3)+'s');console.log(r.output.split('\n').filter(x=>/^ℹ|^# (tests|pass|fail)/.test(x)).join('\n'))}
await writeEvidence(join(study,`evidence/${negative?'negative':'checks'}.json`),JSON.stringify(results.map(({output,...r})=>r),null,2)+'\n')
if(!negative&&results.some(r=>r.code!==0))process.exitCode=1
