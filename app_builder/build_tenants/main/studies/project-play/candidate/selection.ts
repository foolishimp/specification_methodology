/** Selection over references already disclosed by one authorised read. */
export type Link = Readonly<{from:string; to:string; type:string; label:string}>
export type Option = Readonly<{key:string; link:Link}>
export type Offer = Readonly<{kind:'none'|'one'|'many'; options:readonly Option[]}>

/** Equality includes the labelled path, never just its destination. */
export function offer(read:string|null, selected:string, links:readonly Link[]): Offer {
  if (!read || !selected) return {kind:'none',options:[]}
  const distinct = new Map<string, Option>()
  for (const {from,to,type,label} of links) {
    if (from !== selected || !to || !type || !label) continue
    const key = JSON.stringify([read,from,to,type,label])
    if (!distinct.has(key)) distinct.set(key,{key,link:{from,to,type,label}})
  }
  const options = Array.from(distinct.values())
  return {kind:options.length===0 ? 'none' : options.length===1 ? 'one' : 'many', options}
}

/** Resolve against the current offer. A key alone conveys no permission. */
export function resolve(current:Offer, requested:string|undefined): Link|null {
  return current.options.find(option=>option.key===requested)?.link ?? null
}
