// Reviewer probe module: a deliberately different domain (manufacturing
// throughput, no price, currency, calendar, risk or approval). Control keys
// deliberately collide with Harbour ("time", "scenario") and G7 ("scenario").
const study='../studies/navigation-calculus-2/'
const {answer,missing}=await import(study+'observation.mjs?third')
const {harbour}=await import(study+'harbour.mjs?third')
const {settlement}=await import(study+'settlement.mjs?third')
const rates={line:[40,8],slow:[25,8],short:[40,5]}
export const third={
  key:'throughput@1',revision:'1',
  subjects:globalThis.__thirdSubjects,
  controls:[
    {key:'time',label:'Shift hour',initial:8,options:[0,4,8].map(h=>[h,h+' h'])},
    {key:'scenario',label:'Line case',initial:'line',branch:true,options:[['line','Line'],['slow','Slow line'],['short','Short shift']]}
  ],
  inputs(){return {rates}},
  available(d){return globalThis.__thirdMode!=='down'&&!!d.inputs?.[this.key]?.rates},
  read(d,v,n){
    if(globalThis.__thirdMode==='throw')throw Error('third domain fault')
    const [rate,hours]=d.inputs[this.key].rates[v.scenario]
    const done=Math.min(v.time,hours)
    const trial=v.scenario!=='line'
    const basis={kind:trial?'simulated':'derived',label:trial?'Hypothetical · '+v.scenario:'Derived · line',scenario:v.scenario,time:v.time}
    const out=v.time===0?missing('No output yet','reviewer',basis,'Shift not started'):answer(rate*done+' units',basis,'reviewer')
    return {answers:{Evidence:out,Throughput:answer(rate+' units/h',basis,'reviewer')},
      context:{...basis,source:'reviewer',summary:'Line · '+v.scenario+' · '+v.time+' h',rows:[['Line',v.scenario]]},
      panel:{id:'line',title:'Line',primary:out,related:[],notes:[],foot:'probe'}}
  }
}
export const domains=[harbour,settlement,third]
