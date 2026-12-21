import {block,ok,type Field,type Model,type Operation,type WorldNode} from '../world-core.ts'

const numberField:Field={key:'value',type:'decimal',label:'Value',maxLength:32}
const label=(n:WorldNode)=>n.params.unit.trim()
const valueOf=(n:WorldNode)=>Number(n.params.value)
export function numeric(title:string,meaning:string,unit='',range:'signed'|'count'|'elapsed'|'positive'='signed'):Operation{
  const whole=range==='count'
  const decimals=whole?'a nonnegative whole number':(range==='signed'?'a number':range==='positive'?'a positive number':'a nonnegative number')+' with up to six decimal places'
  const validate=(n:WorldNode)=>{
    const v=n.params.value
    if(unit&&label(n)!==unit)return 'Unit mismatch. '+title+' requires '+unit+', received '+(label(n)||'no unit')+'.'
    if(!v&&n.basis!=='unknown')return 'Enter a value.'
    if((range==='elapsed'&&valueOf(n)<0)||(range==='positive'&&v&&valueOf(n)<=0))return 'Use '+decimals+'.'
    if(v&&!((whole?/^\d+$/:/^-?\d+(\.\d{1,6})?$/).test(v)&&Math.abs(valueOf(n))<=Number.MAX_SAFE_INTEGER))
      return 'Use '+decimals+' in the supported range.'
  }
  return {label:title,icon:'measure',meaning,unit:unit||'user unit',constraints:'Supply '+decimals+' and '+(unit||'a unit')+'.',
    fields:[numberField,{key:'unit',type:'text',label:'Unit',initial:unit,maxLength:40}],
    unitOf:label,fixedUnit:!!unit,validate,
    caption:n=>[n.params.value,label(n)].filter(Boolean).join(' ')||title,
    run:n=>!n.params.value||!label(n)?block('Enter a value and unit.'):ok(n.params.value+' '+label(n),meaning,valueOf(n))}
}
export function calculation(label:string,meaning:string,unit:string,inputs:[string,string][],f:(a:number,b:number)=>number,division=false):Operation{
  const dynamic=unit==='bound unit'
  return {label,meaning,icon:'operation',unit,
    constraints:(dynamic||unit==='1'?'Both inputs must use the same unit. ':'')+
      (division?'Divisor must be nonzero. ':'')+'Round once to six decimal places.',
    ports:inputs.map(([label,kind])=>({label,kind})),
    ...(dynamic?{output:'measure@1/measure'}:{}),
    run:(_n,[a,b])=>{
      if((dynamic||unit==='1')&&a.unit!==b.unit)return block('Unit mismatch between '+a.unit+' and '+b.unit+'.')
      if(typeof a.raw!=='number'||typeof b.raw!=='number')return block('Use the declared numeric inputs.')
      const value=f(a.raw,b.raw)
      if(!Number.isFinite(value))return block('Cannot divide by zero.')
      if(Math.abs(value)>Number.MAX_SAFE_INTEGER)return block('Result outside supported range.')
      const rounded=Number(value.toFixed(6)),scale=dynamic?a.unit:unit
      return ok(String(rounded)+(scale==='1'?'':' '+scale),meaning+' · '+a.step.value+' and '+b.step.value+'.',rounded,scale)
    }}
}
const pair:[string,string][]=[['First measure','measure@1/measure'],['Second measure','measure@1/measure']]
export const measures:Model={id:'measure',revision:'1',category:'Your measures',owner:'World author',operations:{
  record:{label:'Record',icon:'record',meaning:'A named subject with supporting text.',unit:'text',
    constraints:'Supply nonempty text.',fields:[{key:'text',type:'textarea',label:'Record text',maxLength:1200}],
    caption:n=>n.params.text||'Record',run:n=>n.params.text.trim()?ok(n.params.text,'Text record.'):block('Enter the record text.')},
  measure:numeric('Measure','A value in a unit you define.'),
  add:calculation('Add','First + second','bound unit',pair,(a,b)=>a+b),
  subtract:calculation('Subtract','First − second','bound unit',pair,(a,b)=>a-b),
  ratio:calculation('Ratio','First ÷ second','1',pair,(a,b)=>a/b,true)
}}
