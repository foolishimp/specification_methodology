// Pin the exact rule sources, independently of views, packaging or machine paths.
import {identity,queueSources} from './identity.mjs'
import pins from './pins.json' with {type:'json'}

export {identity} from './identity.mjs'
export const identities=['queue@1','queue@2'].map(id=>identity(id,queueSources(id)))
export function checkPins(actual=identities){
  if(JSON.stringify(pins)!==JSON.stringify(actual))
    throw Error('Changed queue implementation. Preserve earlier pins and register a new revision before building.')
}
