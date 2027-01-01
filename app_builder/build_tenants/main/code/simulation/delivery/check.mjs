import {existsSync,readFileSync} from 'node:fs'
import {identity} from '../identity.mjs'
import {extract} from './case.ts'
import pin from './pin.json' with {type:'json'}

export function checkDelivery(){
  const observed=identity('shipment@1',['delivery/case.ts','delivery/run.ts'])
  if(pin.id!==observed.id||pin.digest!==observed.digest)throw Error('Check the exact rule revision for Shipment 42.')
  const example=new URL('../../../../../examples/oil-power/models.json',import.meta.url)
  if(existsSync(example))extract(JSON.parse(readFileSync(example,'utf8')))
}
