// Reviewer fixture (stage5b): same fictional seed-library machine as seedprobe.mjs,
// as an importable module so the unchanged reader can be bundled with it in memory.
import {answer,missing} from '../studies/navigation-calculus-2/observation.mjs'

const src='build_tenants/main/reviewer/seedlot.mjs'
const KEY='seedlot@1', REV='K17-a'
const plans={original:'Original',retest:'Retest 200',strict:'Strict 90%'}
export const seedlot={
  key:KEY,revision:REV,
  subjects:['seed','seed/tray','seed/rate','seed/lend'],
  controls:[
    {key:'day',label:'Log read through day',initial:7,options:[[3,'Day 3'],[5,'Day 5'],[7,'Day 7']]},
    {key:'sealed',label:'Day 7 page present',initial:true,toggle:true},
    {key:'plan',label:'Lot plan',initial:'original',branch:true,options:Object.entries(plans)}
  ],
  inputs(){return {lot:'K-17',tested:50,sprouted:{3:12,5:37,7:43},threshold:80,retest:{tested:200,sprouted:150}}},
  prepare(nodes){
    const make=(parent,id,title,summary,props={})=>{
      if(Object.hasOwn(nodes,id))throw Error('probe clash '+id)
      nodes[id]={id,title,summary,kind:'Surface',basis:'Study',owner:'Seed library volunteers',revision:'1',source:src,
        children:[],links:[],evidence:[],...props}
      nodes[parent].children.push({id,ref:id})
    }
    const link=(from,to,label,kind='relation',guarded=false)=>{
      const links=nodes[from].links
      links.push({id:from+'#'+links.length,to,label,kind,...(guarded?{guarded:true}:{})})
    }
    const m={revision:REV,basis:'Implemented'}
    make('mv','seed','Seed library · lot K-17','May the Tarbais bean lot be lent this season?',{...m,kind:'Investigation'})
    make('seed','seed/rule','Lending rule','Lend only lots with at least 80% germination.',{kind:'Rule',basis:'Definition',
      evidence:[{title:'Library handbook',source:'handbook §4 (fictional)',detail:'Germination ≥ 80% of seeds tested.'}]})
    make('seed','seed/tray','Tray count','Sprouted seeds counted from the tray log.',{...m,kind:'Observation'})
    make('seed','seed/moisture','Storage moisture','Never recorded for this lot.',{kind:'Measure',basis:'unknown',owner:undefined,
      evidence:[{title:'Storage sheet',source:'sheet K (fictional)',detail:'No moisture column.'}]})
    make('seed','seed/shelf','Shelf life','Assumed three years for beans.',{kind:'Measure',basis:'assumed'})
    make('seed','seed/rate','Germination rate','Sprouted ÷ tested.',{...m,kind:'Computation'})
    make('seed','seed/lend','Lending decision','Lend, hold or blocked.',{...m,kind:'Decision'})
    link('seed/rate','seed/tray','Input 1','input')
    link('seed/rate','seed/rule','Checked against')
    link('seed/lend','seed/rate','Trace the rate','relation',true)
    link('seed/lend','seed/tray','Open final count','relation',true)
    link('seed/lend','seed/moisture','Missing input')
    link('seed/lend','payable','Compare a cutoff rule')
  },
  available(d){const i=d.inputs?.[this.key];return i?.lot==='K-17'&&Number.isInteger(i.tested)&&i.tested>0},
  read(d,v,n,via){
    const i=d.inputs[KEY], trial=v.plan!=='original', retest=v.plan==='retest'
    const hyp={kind:'simulated',origin:'simulation',label:'Hypothetical · '+plans[v.plan],plan:v.plan}
    const obs=retest?hyp:{kind:'observed',origin:'source-report',label:'Reported · tray log K-17'}
    const der=trial?hyp:{kind:'derived',origin:'tray-log',label:'Derived · tray log K-17'}
    const tested=retest?i.retest.tested:i.tested
    const pageGap=v.day===7&&!v.sealed?'Day 7 page missing':null
    const count=pageGap?null:retest?(v.day===7?i.retest.sprouted:null):i.sprouted[v.day]
    const countGap=pageGap??(count===null?'Retest not finished':null)
    const rateGap=countGap??(v.day<7?'Count not final':null)
    const threshold=v.plan==='strict'?90:i.threshold
    const pct=count===null?null:Math.round(count*1000/tested)/10
    const tray=count===null?missing('Count unknown',src,obs,countGap):answer(count+' of '+tested+' sprouted · day '+v.day,obs,src)
    const rate=count===null?missing('Rate unknown',src,der,countGap):answer(pct.toFixed(1)+'%'+(rateGap?' provisional':''),der,src,rateGap??undefined)
    const lend=rateGap?missing('Decision blocked',src,der,rateGap):answer(pct>=threshold?'Lend':'Hold',der,src)
    const primary=({'seed/tray':tray,'seed/rate':rate})[n.id]??lend
    const answers={Evidence:primary}
    if(n.id==='seed'||n.id==='seed/lend')answers.Risk=rateGap?missing('Unassessed',src,der,rateGap):answer(pct>=threshold?'Low':'Viability risk',der,src)
    const edge=via?.edge&&d.nodes[via.from]?.links.find(l=>l.guarded&&l.id===via.edge&&l.to===n.id)
    const ok=edge&&(n.id!=='seed/tray'||(v.day===7&&v.sealed))
    const summary='Lot K-17 · '+der.label+' · day '+v.day+(v.sealed?'':' · page missing')
    return {arrival:ok?edge.id:undefined,answers,
      context:{...der,source:src,summary,rows:[['Plan',plans[v.plan]],['Day',String(v.day)],['Threshold',threshold+'%']]},
      panel:{id:'seedlot',title:'Lot K-17',primary,related:[['Tray',tray],['Rate',rate]],
        notes:[trial?'Copy only. Original rule 80% and the 50-seed log stay as recorded.':'Tray log as reported.'],
        trace:count===null?'No count · '+countGap:'sprouted '+count+' ÷ tested '+tested+' = '+pct.toFixed(1)+'% · threshold '+threshold+'% → '+lend.value,
        foot:'Fictional lot · no lending occurs.'}}
  }
}
