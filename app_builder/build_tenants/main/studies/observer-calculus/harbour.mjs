// One synthetic owner. Only advance() runs the Harbour case. A reader may fold visible values.
// The knowledge delay for R7 is an explicit extra premise of this experiment.
import {observe, readings} from '../navigation-calculus-5/harbour.mjs'
import {status} from './policy.mjs'

const clocks = [300, 360, 420]
export const instances = Object.freeze({original:'run-1', fast:'alternative-1'})
const withheld = Object.freeze({status:'withheld'})
const simulated = branch => Object.hasOwn(instances, branch)
const row = (label, observed, known) => ({label, observed, known, recorded:known})

export function owner(data, {coverageAt = 300, fastKnownAt = 120} = {}) {
  const runs = new Map()
  function start(branch) {
    if (!simulated(branch) || runs.has(branch)) throw Error('Invalid or repeated start')
    runs.set(branch, {app:'handover@1', revision:data.revision, instanceId:instances[branch],
      branch, through:0, events:[], work:0, charges:[]})
  }
  function advance(branch, time) {
    const run = runs.get(branch)
    if (!run || clocks[run.work] !== time) throw Error('Unexpected owner step')
    const result = observe(data, {scenario:branch, complete:true, role:'Receiver', time})
    run.work++
    run.through = time
    if (time === 300) {
      run.events.push({id:'close', at:time, held:result.held})
      run.charges.push({at:time, cents:Math.round(100 * (result.amount ?? 0))})
    }
    if (coverageAt === time) {
      run.events.push({id:'coverage', path:[row('coverage',300,time),row('scan',300,time)]})
    }
    if (result.receipt !== null && !run.events.some(e => e.id === 'r7')) {
      const known = branch === 'original' ? 420 : fastKnownAt
      run.events.push({id:'r7', path:[row('receipt',result.receipt,known)], kWh:result.value})
    }
    const r9 = data.nodes.r9.reading
    if (time === r9.receipt) run.events.push({id:'r9', path:[row('schedule',time,time)], kWh:r9.kWh})
  }
  const snapshot = branch => structuredClone(runs.get(branch))
  // Suppress future observations at source, even if they are already in the ledger.
  function prefix(branch, time) {
    const run = snapshot(branch)
    if (!run || !clocks.includes(time) || time > run.through) return null
    const event = id => run.events.find(e => e.id === id &&
      (e.at ?? e.path[0].recorded) <= time)
    return {revision:run.revision, instanceId:run.instanceId, branch, through:time,
      placements:data.nodes.regional.children.map(({ref}) => ({ref})),
      close:event('close'), coverage:event('coverage'), r7:event('r7'), r9:event('r9')}
  }
  return {start, advance, snapshot, prefix, starts:() => runs.size}
}

// The decision and subsequent receipt are distinct claims. An alternative needs
// positive evidence of receipt. A hold needs evidence of coverage at the close.
function project(revision, prefix, grant, question, decide) {
  const {branch, time, retrospective = false} = question
  const history = prefix(branch,time)
  if (!history || history.revision !== revision || history.instanceId !== instances[branch] ||
      history.branch !== branch || history.through !== time) return withheld
  const scope = {principal:grant.actor, role:grant.role, instanceId:history.instanceId,
                 branch, subject:question.subject, revision:history.revision}
  const allows = (need, path, cut) => decide({scope, current:true, cut, need,
    rows:(path ?? []).map(r => ({...r, scope}))}) === 'supported'
  const at = retrospective ? time : history.close.at
  const received = allows(['receipt'], history.r7?.path, time)
  const schedule = allows(['schedule'], history.r9?.path, time)
  const supported = history.close.held
    ? allows(['coverage','scan'], grant.coverage ? history.coverage?.path : undefined, at)
    : allows(['receipt'], history.r7?.path, at)
  const permitted = new Set([...(received ? ['r7'] : []), ...(schedule ? ['r9'] : [])])
  // Filter before grouping. The existing aggregation deduplicates the two R7 placements.
  const placements = history.placements.filter(p => permitted.has(p.ref))
  const nodes = Object.fromEntries([...permitted].map(id => [id, {reading:{
    eligible:true, kWh:history[id].kWh, receipt:history[id].path[0].observed
  }}]))
  const regional = readings({nodes}, placements, true, time)
  const decision = supported ? history.close.held ? 'held' : 'eligible' : 'unknown'
  const kWh = received ? history.r7.kWh : null
  const focus = question.subject === 'substation' ? {readingKWh:kWh} :
    question.subject === 'cost' ? {chargeEligible:supported ? !history.close.held : null} :
    {decision}
  return {status:supported ? 'supported' : 'unknown',
    decision, subject:question.subject, focus, kind:retrospective ? 'retrospective' : 'original',
    aboutClose:history.close.at, assessedAt:at, time, branch, instanceId:history.instanceId,
    receipt:received ? history.r7.path[0].observed : null, kWh,
    regionalKWh:regional.kWh, distinct:regional.distinct}
}

// One grant epoch per principal in this local host. Request tickets are opaque,
// single use and bound to both parties for Show. Renewals cannot revive a ticket.
export function reader(revision, prefix, decide = status) {
  const grants = new Map(), waiting = new WeakMap()
  const issues = []
  let clock = 0
  function grant(actor, {branches = ['original'], coverage = true, share = false, until = 900} = {}) {
    grants.set(actor, {actor, branches:[...branches], coverage, share, until, role:'Receiver'})
  }
  function can(g, q) {
    return g && grants.get(g.actor) === g && clock < g.until && q.role === g.role &&
      simulated(q.branch) && g.branches.includes(q.branch) && q.revision === revision &&
      ['terminal','substation','cost'].includes(q.subject) &&
      q.instanceId === instances[q.branch] && clocks.includes(q.time) && q.time <= clock &&
      (q.retrospective === undefined || typeof q.retrospective === 'boolean')
  }
  function request(actor, question, recipient = actor) {
    const q = structuredClone(question), sender = grants.get(actor), receiver = grants.get(recipient)
    const token = Object.freeze({})
    if (can(sender,q) && can(receiver,q) && (actor === recipient || sender.share)) {
      waiting.set(token, {sender,receiver,q})
    }
    return token
  }
  function deliver(actor, token, currentQuestion) {
    const pending = waiting.get(token)
    if (!pending || actor !== pending.receiver.actor) return withheld
    waiting.delete(token)
    const {sender,receiver,q} = pending
    const current = can(sender,q) && can(receiver,q) &&
        ['revision','instanceId','branch','time','role','subject','retrospective'].every(k => q[k] === currentQuestion[k])
    if (!current) {
      const scope = {principal:actor,role:receiver.role,instanceId:q.instanceId,
                     branch:q.branch,subject:q.subject,revision:q.revision}
      if (decide({scope,current:false,cut:q.time,need:[],rows:[]}) !== 'withheld')
        throw Error('Policy failed to stop a revoked or stale request')
      return withheld
    }
    // A Show carries a reference. The recipient receives its own projection.
    return project(revision,prefix,receiver,q,decide)
  }
  function time(t) {
    if (!Number.isSafeInteger(t) || t < clock) throw Error('Clock reversal')
    clock = t
  }
  function revoke(actor) {
    if (grants.delete(actor)) issues.push({actor, due:clock+10, opened:clock, receipt:null})
  }
  function withdraw(by, actor) {
    const duty = issues.find(x => x.actor === actor && x.receipt === null)
    if (by !== 'custodian' || !duty) return false
    duty.receipt = clock
    return true
  }
  function duties() {
    return issues.map(d => ({...d, missed:(d.receipt ?? clock) > d.due}))
  }
  return {grant, request, deliver, time, revoke, withdraw, duties}
}
