import type {Model} from '../world-core.ts'
import {numeric,calculation} from './measures.ts'

export const energy:Model={id:'energy',revision:'1',category:'Electrical energy',owner:'Metering team',operations:{
  power:numeric('Power','Constant power over an interval.','kW'),
  duration:numeric('Interval','Elapsed hours for the meter record.','h','elapsed'),
  reading:numeric('Energy reading','Energy already measured over an interval.','kWh'),
  energy:{...calculation('Electrical energy','Power × interval','kWh',
    [['Power','energy@1/power'],['Interval','energy@1/duration']],(p,h)=>p*h),output:'energy@1/reading'}
}}
export const manufacturing:Model={id:'manufacturing',revision:'1',category:'Manufacturing',owner:'Production team',operations:{
  accepted:numeric('Accepted pieces','Count of accepted pieces.','pieces','count'),
  duration:numeric('Operating time','Hours spent operating the line.','h','positive'),
  throughput:calculation('Throughput','Accepted pieces ÷ operating time','pieces/h',
    [['Accepted pieces','manufacturing@1/accepted'],['Operating time','manufacturing@1/duration']],(count,h)=>count/h,true)
}}
