// Stage 5 reviewer fixture. NOT part of the subject. An unfamiliar organisation
// (a clinic cold chain) expressed as one extra trusted machine for the study's
// documented `domains` seam. All data is synthetic and authored by the Reviewer.
// Times are minutes from midnight. Temperatures are integer tenths of a degree C.
import {answer,missing} from '../studies/navigation-calculus-2/observation.mjs'

export const SRC='build_tenants/main/reviewer/s5case.mjs'
export const KEY='coldchain@1'
export const IDS=['clinic','cc-batch','cc-log','cc-calc','cc-rule','cc-register']
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
const alts={original:'Original',alarm:'Door alarm',rule30:'30-min rule',nolog:'No log'}
const lenses={formal:'Procedure',observed:'Register'}
export const seen=[]          // every read the runtime asked for (probe spy)
export const flags={sloppy:false}

function inputs(){
  const times=[360,375,390,405,420,435,450,465,480,495,510,525]
  return {
    revision:'C1',batch:{id:'V-17',doses:40,pence:950},limitTenths:80,intervalMin:15,thresholdMin:60,
    downloads:[{at:420,through:405},{at:530,through:525}],
    readings:times.map((t,i)=>[t,[51,54,86,92,90,83,71,59,52,50,51,50][i]]),
    alarm:times.map((t,i)=>[t,[51,54,86,74,61,55,52,51,50,50,51,50][i]]),
    register:{at:545,doses:4,by:'Session nurse',release:null}
  }
}

// The computation under inspection. Quarantine can be established from partial
// evidence. Release needs a complete download through the last reading.
export function excursion(input,v){
  const temps=v.alt==='nolog'?[]:v.alt==='alarm'?input.alarm:input.readings
  const through=Math.max(-1,...input.downloads.filter(x=>x.at<=v.asOf).map(x=>x.through))
  const known=temps.filter(([t])=>t<=through)
  const above=known.filter(([,c])=>c>input.limitTenths)
  const minutes=above.length*input.intervalMin
  const threshold=v.alt==='rule30'?30:input.thresholdMin
  const covered=v.complete&&through>=input.readings.at(-1)[0]
  const state=v.alt==='nolog'?'unknown':minutes>=threshold?'quarantine':covered?'release':'undetermined'
  return {through,known,above,minutes,threshold,covered,state}
}

function read(d,v,n,via){
  seen.push({node:n.id,keys:Object.keys(v).sort().join(),args:arguments.length,via:via?.edge??null})
  const input=d.inputs[KEY], r=excursion(input,v), trial=v.alt!=='original'
  const sim={kind:'simulated',origin:'simulation',label:'Hypothetical · '+alts[v.alt],alt:v.alt,asOf:v.asOf}
  const formal=trial?sim:{kind:'formal',origin:'procedure',label:'Formal · cold-chain procedure C1',alt:v.alt,asOf:v.asOf}
  const derived=trial?sim:{kind:'derived',origin:'logger',label:'Derived · logger readings',alt:v.alt,asOf:v.asOf}
  const observed={kind:'observed',origin:'source-report',label:'Observed · session register'}
  const gap=r.state==='unknown'?'Log unavailable':r.covered?'':'Incomplete log'
  const F=r.state==='quarantine'?answer('Quarantine · pharmacist decides',formal,SRC):
    r.state==='release'?answer('Release permitted · note '+r.minutes+' min',formal,SRC):
    r.state==='undetermined'?missing('Undetermined · hold',SRC,formal,'Incomplete log'):
    missing('Decision unknown',SRC,formal,'Log unavailable')
  const O=trial?missing('Not carried into this copy',SRC,sim,'Original record only'):
    v.asOf<input.register.at?missing('No register entry yet',SRC,observed):
    answer(input.register.doses+' doses given '+clock(input.register.at)+' · no release recorded',observed,SRC)
  const calc=r.state==='unknown'?missing('No excursion figure',SRC,derived,'Log unavailable'):
    answer(r.minutes+' min above 8.0 °C',derived,SRC,gap)
  const log=r.known.length?answer(r.known.length+' readings through '+clock(r.through),derived,SRC,gap):
    missing('No readings',SRC,derived,gap||'Not downloaded')
  const rule=answer('≥ '+r.threshold+' min above 8.0 °C → quarantine',v.alt==='rule30'?sim:formal,SRC)
  const pounds=p=>'£'+Math.floor(p/100)+'.'+String(p%100).padStart(2,'0')
  const cost=r.state==='quarantine'?answer(pounds(input.batch.doses*input.batch.pence)+' at stake · '+input.batch.doses+' doses',formal,SRC):
    r.state==='release'?answer('No write-off',formal,SRC):missing('Loss unknown',SRC,formal,gap)
  const diverged=!trial&&v.asOf>=input.register.at&&r.state==='quarantine'
  const risk=diverged?answer('Doses given against quarantine',{kind:'interpreted',label:'Compared · procedure vs register'},SRC):
    r.state==='quarantine'?answer('Potency at risk · batch held',formal,SRC):
    r.state==='release'?answer('Within tolerance',formal,SRC):missing('Risk unassessed',SRC,formal,gap)
  const decision=n.id==='cc-batch'||n.id==='clinic'
  let primary=decision?(v.lens==='formal'?F:O):({'cc-log':log,'cc-calc':calc,'cc-rule':rule,'cc-register':O})[n.id]
  // Deliberate author error, only when the probe asks for it: a trial result labelled as a record.
  if(flags.sloppy&&trial&&decision)primary={...primary,kind:'observed',label:observed.label,standing:observed.label}
  const answers={Evidence:primary}
  if(decision){answers.Cost=cost;answers.Risk=risk
    answers.Authority=answer('Duty pharmacist only',formal,SRC)}   // a sixth question the reader has no route to
  const summary=['Clinic V-17',formal.label,'as of '+clock(v.asOf),'read as '+lenses[v.lens],v.complete?'':'Incomplete download'].filter(Boolean).join(' · ')
  const rows=[['Case','V-17 · '+alts[v.alt]],['As of',clock(v.asOf)],['Reading as',lenses[v.lens]],
    ['Download',v.complete?'Complete':'Incomplete'],['Threshold',r.threshold+' min'],['Case source',SRC]]
  const related=decision?[['Procedure says',F],['Register shows',O],['Excursion',calc]]:n.id==='cc-calc'?[['Readings used',log],['Rule applied',rule]]:[]
  const notes=['Known through '+(r.through<0?'nothing':clock(r.through))+' at '+clock(v.asOf)+'. Threshold '+r.threshold+' min inclusive.']
  if(n.id==='cc-calc'||n.id==='cc-log')notes.push(...r.known.map(([t,c])=>clock(t)+' · '+(c/10).toFixed(1)+' °C'+(c>input.limitTenths?' · above limit':'')))
  if(trial)notes.push('Copy only. The original log, rule and register stay pinned. Any release needs a fresh decision.')
  const details=n.id==='cc-calc'?[['Implementation · s5case.mjs',SRC+'\nSHA-256 '+d.sources[SRC]+'\n\n'+excursion.toString()]]:undefined
  const edge=via?.edge&&d.nodes[via.from]?.links.find(l=>l.guarded&&l.id===via.edge&&l.to===n.id)
  return {arrival:edge&&r.state!=='unknown'?edge.id:undefined,answers,
    context:{...formal,source:SRC,summary,rows},
    panel:{id:'coldchain',title:'Clinic fridge · batch V-17',primary,related,notes,details,
      foot:'Reviewer probe fixture · no clinical action.'}}
}

export const coldchain={
  key:KEY,revision:'C1',subjects:IDS,
  controls:[
    {key:'asOf',label:'Viewed at',initial:510,options:[510,535,550].map(t=>[t,clock(t)])},
    {key:'lens',label:'Read as',initial:'formal',options:Object.entries(lenses)},
    {key:'complete',label:'Logger download complete',initial:true,toggle:true},
    {key:'alt',label:'Compare cold-chain cases',initial:'original',branch:true,buttons:true,options:Object.entries(alts)}
  ],
  inputs,
  // The module contract documents prepare() for subject inputs. The study has no
  // public case-registration call, so this fixture also creates its own subjects here.
  prepare(nodes){
    const mk=(id,title,summary,kind,owner,extra={})=>{
      if(nodes[id])throw Error('Probe id clash '+id)
      nodes[id]={id,title,summary,kind,basis:'Synthetic',owner,revision:'C1',source:SRC,children:[],links:[],evidence:[],
        standing:{kind:'assumed',label:'Assumed · reviewer probe fixture'},...extra}
    }
    mk('clinic','Riverside clinic','A vaccine fridge ran warm overnight. May batch V-17 be given at the 09:00 session?','World','Riverside clinic',{skin:'farm',colour:'#f2c14e',rollup:'cc-batch'})
    mk('cc-batch','Give batch V-17 at 09:00?','Release, quarantine or hold. Compare what the procedure requires with what the register shows.','Decision','Duty pharmacist')
    mk('cc-log','Fridge logger','Twelve readings at 15-minute intervals. Only downloaded readings are knowable.','Log','Fridge logger')
    mk('cc-calc','Excursion minutes','Count known readings above 8.0 °C. Each stands for the following 15 minutes.','Calculation','Clinical governance')
    mk('cc-rule','Cold-chain procedure','Quarantine at the threshold. Only the duty pharmacist may release or discard.','Policy','Clinical governance')
    mk('cc-register','Session register','What the 09:00 session recorded.','Record','Session nurse')
    nodes.atlas.children.push({id:'clinic',ref:'clinic',position:[0,448]})
    for(const id of IDS.slice(1))nodes.clinic.children.push({id,ref:id})
    const link=(from,to,label,kind='relation',guarded=false)=>{
      const l=nodes[from].links
      l.push({id:from+'#'+l.length,to,label,kind,...(guarded?{guarded:true}:{})})
    }
    link('cc-batch','cc-log','Reads','input')
    link('cc-batch','cc-rule','Applies')
    link('cc-batch','cc-register','Compare with what happened')
    link('cc-batch','cc-calc','Trace the excursion','relation',true)
    link('cc-calc','cc-log','Counts readings','input')
    link('cc-calc','lens','Inspect the reader implementation')
    link('cc-calc','payable','Compare a cutoff decision')
    link('clinic','cc-batch','Investigate the decision')
  },
  available:d=>Array.isArray(d.inputs?.[KEY]?.readings)&&d.inputs[KEY].revision==='C1',
  read
}
