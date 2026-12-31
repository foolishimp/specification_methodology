// A source's own basis remains on the node. This classifies how this offline
// reader knows a claim. No imported example establishes a real-world event.
const staticBasis = {
  Study:['formal','Formal · catalogue'],
  Implemented:['formal','Formal · reader design'],
  Proposed:['formal','Formal · proposed'],
  Definition:['formal','Formal · definition'],
  'Local calculation':['formal','Formal · plan'],
  Calculated:['formal','Formal · calculated'],
  'Source model':['formal','Formal · source model'],
  'Saved proposal':['formal','Formal · proposal'],
  'Recorded brief':['formal','Formal · brief'],
  'Saved example':['formal','Formal · example'],
  Example:['simulated','Hypothetical · example'],
  Synthetic:['simulated','Simulated · example'],
  Scenario:['simulated','Simulated · scenario'],
  'Timing fixture':['simulated','Simulated · timing'],
  Hypothetical:['simulated','Hypothetical · revision'],
  observed:['observed','Observed · source report'],
  interpreted:['interpreted','Source interpretation'],
  derived:['derived','Source derivation'],
  assumed:['assumed','Assumed · source'],
  unknown:['missing','Unknown · source']
}
export const readerVisit={kind:'observed',origin:'local-visit',label:'Observed · local reader snapshot'}
export function provenance(n) {
  if(n.standing)return n.standing
  if(n.basis==='Retained')return n.kind==='Archive'
    ?{kind:'formal',label:'Formal · archive'}
    :{kind:'observed',origin:'retained-run',label:'Observed · retained run'}
  const [kind,label]=staticBasis[n.basis]??['missing','Unknown basis']
  return {kind,label,...(kind==='observed'?{origin:'source-report'}:{}),...(n.incomplete?{gap:'Incomplete'}:{})}
}

// A gap qualifies the claim without destroying its origin. In particular,
// missing evidence in a trial cannot turn the claim into a recorded fact.
export function answer(value,basis,source,gap) {
  const gaps=[...new Set([basis.gap,gap].filter(Boolean))]
  return {...basis,value,source,gap:gaps.join(' · '),
    standing:[...new Set([basis.label,...gaps])].join(' · ')}
}

// An absent answer is a gap even when the subject has an observed source.
// Preserve simulation context for unknowns within a particular scenario.
export function missing(value,source,context,gap='Missing') {
  const basis=context??{label:'Missing',origin:'unavailable'}
  return answer(value,{...basis,kind:'missing'},source,gap)
}
