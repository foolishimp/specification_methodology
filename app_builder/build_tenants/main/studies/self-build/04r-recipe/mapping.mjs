// Only the validated key, modifier booleans and message flow into code.
const format = 'multiverse.keys/1'
const keys = new Set(['ArrowLeft', 'ArrowUp', 'ArrowRight'])
const messages = new Set([
  JSON.stringify({type:'navigate',msg:{type:'back'}}),
  JSON.stringify({type:'focus',place:'search'})
])

function decode(detail) {
  const invalid = () => { throw Error('Unsupported or noncanonical mapping') }
  let value
  try { value = JSON.parse(detail) } catch { invalid() }
  if (!Array.isArray(value?.bindings) || value.bindings.length > 1) invalid()
  const bindings = value.bindings.map(entry => {
    const {key,alt,shift,ctrl,meta,message} = entry ?? {}
    if (!keys.has(key) || alt !== true || shift !== true || ctrl !== false || meta !== false ||
        !messages.has(JSON.stringify(message))) invalid()
    return {key,alt,shift,ctrl,meta,message}
  })
  // Reject extra fields, alternate order, duplicate keys, escapes and whitespace.
  if (JSON.stringify({format,bindings}) !== detail) invalid()
  return bindings
}

function readMapping(review, revision) {
  const ref = {model:'project-keys', revision, item:'bindings'}
  const models = review.models.filter(m => m.id === ref.model && m.revision === revision)
  if (models.length !== 1) throw Error('Missing or ambiguous mapping revision')
  const item = models[0].items.find(i => i.id === ref.item)
  const citedBy = review.brief.steps.filter(step => step.sources.some(s =>
    s.model === ref.model && s.revision === revision && s.item === ref.item)).map(step => step.id)
  if (!citedBy.length) throw Error('Mapping item must be directly cited')
  if (item?.kind !== 'Keyboard mapping' || item.basis !== 'assumed' || item.evidence.length !== 1)
    throw Error('Expected one assumed mapping record')
  const [{title, source, detail}] = item.evidence
  if (title !== 'Mapping' || source !== format)
    throw Error('Unsupported or noncanonical mapping')
  return {ref, citedBy, detail, bindings:decode(detail)}
}

// Only call after verifyPacket. Resolve both pins even when selecting the empty one.
export function selectMapping(review, revision) {
  if (review.models.filter(m => m.id === 'project-keys').length !== 2)
    throw Error('Expected exactly two project-keys models')
  const pair = new Map(['1', '2'].map(pin => [pin, readMapping(review, pin)]))
  const selected = pair.get(revision)
  if (!selected) throw Error('Expected revision 1 or 2')
  return selected
}
