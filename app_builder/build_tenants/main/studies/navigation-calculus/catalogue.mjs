import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { machines } from './machine.mjs'
import { cases } from './cases.mjs'
import { operations } from './navigation.mjs'

const base = new URL('../../../../', import.meta.url)
const study = 'build_tenants/main/studies/navigation-calculus/'
export const sha = bytes => createHash('sha256').update(bytes).digest('hex')
export const modelKey = (scope, id, rev) => scope + '/' + id + '@' + rev
export const itemKey = (scope, pin) => modelKey(scope, pin.model, pin.revision) + '/' + pin.item

// Preserve independent projects (including different revisions with matching titles).
export function catalogue() {
  const sources = {}, nodes = {}, reviews = [], projects = []
  function text(path) {
    const body = readFileSync(new URL(path, base), 'utf8')
    sources[path] = sha(body)
    return body
  }
  const json = path => JSON.parse(text(path))
  function node(id, title, summary, props = {}) {
    if (Object.hasOwn(nodes, id) || !title || !summary) throw Error('Invalid subject ' + id)
    return nodes[id] = { id, title, summary, kind:'Surface', basis:'Study', owner:'Multiverse',
      revision:'1', source:study + 'cases.mjs', children:[], links:[], evidence:[], ...props }
  }
  function place(surface, ref, title, key = ref) {
    const children = nodes[surface].children
    if (children.some(p => p.id === key)) throw Error('Duplicate placement in ' + surface + ' / ' + key)
    children.push({id:key, ref, ...(title ? {title} : {})})
  }
  function link(id, to, label, kind='relation', pin) {
    const links = nodes[id].links
    links.push({id:id+'#'+links.length, to, label, kind, ...(pin ? {pin} : {})})
  }
  function group(parent, id, title, summary, extra = {}) {
    node(id, title, summary, extra)
    place(parent, id)
  }
  const api = {node, group, place, link, text, nodes}
  cases(api)
  const runs=machines(api)
  for (const path of ['machine.mjs','cases.mjs','navigation.mjs','catalogue.mjs','app.jsx','Map.jsx','style.css','build.mjs'])
    text(study + path)

  function models(scope, records, path, host) {
    for (const m of records) {
      const id = modelKey(scope, m.id, m.revision)
      const prop = {project:scope, owner:m.owner, source:path, revision:m.revision, basis:'Source model'}
      node(id, m.title, m.summary, {...prop, kind:'Model', model:m.id})
      place(host, id)
      for (const item of m.items) {
        const key = id + '/' + item.id
        group(id, key, item.title, item.summary, {...prop, kind:item.kind, basis:item.basis, evidence:item.evidence,
          original:{model:m.id, revision:m.revision, item:item.id}})
      }
      for (const l of m.links) {
        const from = id + '/' + l.from
        let to = itemKey(scope, l.to)
        // These exact dependencies are absent in the five-app export. Resolve only
        // the named external models against the retained revision, never "latest".
        if (scope === 'history' && ['builder-computation','stdo-computation'].includes(l.to.model)
            && !records.some(x=>x.id===l.to.model && x.revision===l.to.revision)) {
          to = itemKey('build-chain/rev-1', l.to)
        }
        link(from, to, l.label, l.kind, l.to)
      }
    }
  }
  const starters = json('examples/starters.json')
  for (const s of [...starters, {key:'oil-power',folder:'oil-power',question:'What happened to Shipment 42, from the well to the ledger?'}]) {
    const folder = s.folder || s.key
    const spec = s.project || json('examples/'+folder+'/project.json')
    const root = folder === 'oil-power' || folder === 'oil-app' ? 'oil'
      : ['build-chain','stdo'].includes(folder) ? 'method' : 'mv'
    const project = 'project/' + folder
    const path = 'examples/'+folder+'/models.json'
    const list = json(path)
    for (const member of spec.members) {
      if (!list.some(m=>m.id===member.model && m.revision===member.revision)) throw Error('Missing member ' + member.model)
    }
    group(root, project, spec.name, s.question, {source:s.project?'examples/starters.json':'examples/'+folder+'/project.json',
      kind:'Project', owner:spec.name, basis:'Saved example', project:spec.id, pins:spec.members})
    projects.push({folder, project, name:spec.name, id:spec.id, question:s.question})
    models(folder, list, path, project)
    for (const old of (s.retained || (s.key==='stdo'?['rev-1']:[]))) {
      const scope = folder + '/' + old
      group(project, 'retained/'+scope, 'Earlier models · '+old, 'Explore the pins retained with the earlier case.',
        {source:'examples/'+scope+'/models.json', basis:'Retained', kind:'Archive',project:scope})
      models(scope, json('examples/'+scope+'/models.json'), 'examples/'+scope+'/models.json', 'retained/'+scope)
    }
  }

  link('project/oil-app','project/oil-power','Try the scenario')
  const page=nodes['harbour-replay'].source
  for (const [i,run] of json(page).checks['1'].passed.runs.entries()) {
    group('harbour-replay','run'+i,['Original terminal','Revised terminal','East terminal'][i],
      run.wind+' · '+run.charge+' power charge · '+run.pnl+' net P&L.',
      {source:page,kind:'Run',basis:'Retained',owner:run.app,revision:String(run.revision),amount:run.charge})
  }

  const saved = 'examples/self-evolution/challenge-project.json'
  const bundle = json(saved)
  const byKey = new Map()
  for (const m of [...bundle.models, ...bundle.applications.flatMap(a=>a.reviews.flatMap(r=>r.models))]) {
    const k = modelKey('history', m.id, m.revision)
    if (byKey.has(k) && JSON.stringify(byKey.get(k)) !== JSON.stringify(m)) throw Error('Conflicting pin ' + k)
    byKey.set(k,m)
  }
  const provenance = {source:saved, project:bundle.id, basis:'Saved proposal'}
  group('mv','history',bundle.name,'Five application histories. Compare a decision, a proposed successor and what would count as evidence.', {...provenance,kind:'Project'})
  group('history','history/models','Pinned sources','Models selected in the recorded reviews. Earlier revisions stay distinct.',provenance)
  for (const [id,m] of byKey) {
    if (!m.id.startsWith('proposal/')) models('history',[m],saved,'history/models')
  }
  for (const h of bundle.applications) {
    const current = h.reviews.find(r=>r.id===h.current)
    const app = 'history/app/' + current.brief.id
    group('history',app,current.brief.title,current.brief.interpretation || current.brief.request,
      {...provenance,kind:'Application',revision:current.brief.revision})
    for (const r of [...h.reviews].reverse()) {
      const b=r.brief, key=modelKey('history','proposal/'+b.id,b.revision)
      const m=byKey.get(key)
      models('history',[m],saved,app)
      const entry=nodes[key]
      entry.title='Revision '+b.revision+' · '+b.title
      entry.review=r.id
      entry.evidence.push({title:'Original request',source:r.id,detail:b.request})
      reviews.push({app, key, id:r.id, previous:r.previous, current:r.id===h.current})
      if (r.id===h.current) link(app,key,'Selected revision')
      if (r.previous) {
        const prev=h.reviews.find(x=>x.id===r.previous)
        link(key,modelKey('history','proposal/'+b.id,prev.brief.revision),'Developed from')
      }
    }
  }
  group('mv','briefs','Construction briefs','Build a successor, resume a conversation and compare a revised request.',{kind:'Collection'})
  for (const name of ['briefs/multiverse','briefs/multiverse-revised','briefs/oil','continuation/brief']) {
    const path = 'examples/'+name+'.json'
    const b=json(path), id='brief/'+name
    const prop={source:path,revision:b.revision,basis:'Recorded brief',kind:'Brief'}
    group('briefs',id,b.title+' · '+b.revision,b.interpretation || b.request,{...prop,evidence:[{title:'Request',source:path,detail:b.request}]})
    for (const step of b.steps) {
      const key=id+'/'+step.id
      group(id,key,step.title,step.action,{...prop,kind:step.kind,owner:step.owner})
      for(const pin of step.sources) {
        const scopes=['oil-app','build-chain','build-chain/rev-1','workstreams','project-recovery','stdo','stdo/rev-1']
        const dest=scopes.map(s=>itemKey(s,pin)).find(t=>Object.hasOwn(nodes,t))
        if(dest)link(key,dest,'Brief source','relation',pin)
        else nodes[key].evidence.push({title:'Unresolved source',detail:JSON.stringify(pin),source:path})
      }
    }
  }

  link('project/roadmap','project/workstreams','Compare work streams')
  link('project/project-recovery','project/sidecar-calculus','Compare resume behaviour')
  link('history','project/project-recovery','Study recovery')
  link('briefs','history','Inspect retained reviews')
  // The same registry is used by the actual navigation reducer.
  for(const [key, op] of Object.entries(operations)) {
    group('verbs','verb/'+key,op.name,op.rule,{source:study+'navigation.mjs',owner:'Navigation',kind:'Operation',
      basis:'Implemented',evidence:[{title:'Registered action',detail:key+' · '+op.rule,source:'operations.'+key}]})
    link('verb/'+key, 'transition', 'Handled by')
  }
  for(const [name, path] of Object.entries({transition:'navigation.mjs', renderer:'Map.jsx', materials:'catalogue.mjs',host:'app.jsx',lens:'navigation.mjs'})) {
    const n=nodes[name], file=study+path
    n.source=file
    n.evidence.push({title:'Local implementation', detail:file, source:'SHA-256 '+sources[file]})
  }
  for (const n of Object.values(nodes)) {
    if (!sources[n.source]) text(n.source)
    for (const child of n.children) if (!Object.hasOwn(nodes,child.ref)) throw Error('Bad placement '+child.ref)
    for (const edge of n.links) if (!Object.hasOwn(nodes,edge.to)) throw Error('Bad link '+n.id+' → '+edge.to)
  }
  const data = {format:'study/navigation-1',root:'atlas',nodes,projects,reviews,runs,sources}
  return {...data, revision:sha(JSON.stringify(data))}
}
