// Read-only observations for BUILDER_CALCULUS.md. Run with Node 24 and Builder's existing dependencies.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

assert.equal(process.argv.length, 2, 'This inspection takes no arguments')
const root = new URL('../../', import.meta.url)
const tenant = 'builder/build_tenants/typescript'
const git = (...args) => execFileSync('git', ['--no-optional-locks', ...args], { cwd: root, encoding: 'utf8' }).trim()
const builderTree = git('rev-parse', 'HEAD:builder')
const sourceTree = git('rev-parse', 'HEAD:' + tenant)
console.log({ builderTree, sourceTree })
assert.equal(builderTree, 'd06c0b7c0ef1339550bb7c2e2b0c40bab8b0ae66', 'Review the changed Builder source before importing it')
assert.equal(sourceTree, 'bcff72dde511e641189af6f246a837516039bc5e')
git('diff', '--quiet', '--no-ext-diff', '--no-textconv', 'HEAD', '--', tenant)
const file = path => new URL(tenant + '/' + path, root)
const source = path => readFileSync(file(path), 'utf8')
const files = git('ls-tree', '-r', '--name-only', sourceTree, 'src').split('\n').filter(p => p.endsWith('.ts'))
const modules = files.map(path => {
  const text = source(path)
  const tag = name => text.match(new RegExp('^ \\* @' + name + ' (.+)$', 'm'))?.[1]
  return { path, text, carries: tag('carries'), uses: new Set(tag('uses')?.split(/\s+/)) }
})
const rows = design => source('design/' + design + '.md').split('\n')
  .filter(line => /^\| [CHK]\d+ \|/.test(line)).map(line => line.split('|').map(cell => cell.trim()))
const entries = rows('COMPUTATIONAL_ALGORITHMS')
const combinators = rows('CALCULUS')
const users = modules.filter(m => m.uses.size)
console.log({ modules: files.length, entries: entries.length, combinators: combinators.length,
  declaringUses: users.length, useDeclarations: users.reduce((sum, m) => sum + m.uses.size, 0) })
console.log('ID | design name | @carries declarations | @uses declarations')
for (const [, id, name] of entries) {
  const paths = list => list.map(m => m.path).join(', ')
  console.log([id, name, paths(modules.filter(m => m.carries === id)), paths(users.filter(m => m.uses.has(id)))].join(' | '))
}
for (const [, id, , , builtFrom] of combinators) console.log(id, 'declared basis', builtFrom)

// Compare only these observed source fragments, ignoring indentation.
for (const pattern of [/const folderOf = .+/, /const clean = \{[^}]+\}/, /const parts = \(output: string\).+/,
  /const names = \(vector: string\)[^}]+\}/, /const pathsAt = \(n: string\)[^}]+\}/]) {
  const groups = Map.groupBy(modules.filter(m => pattern.test(m.text)),
    m => m.text.match(pattern)[0].replace(/^ +/gm, ''))
  for (const [body, matches] of groups) {
    if (matches.length > 1) console.log('Repeated', body.split(' =')[0], matches.map(m => m.path).join(', '))
  }
}

// Import only the five pure source modules after checking the observed tree.
const { all } = await import(file('src/kit/three_valued.ts'))
const { firstMatch } = await import(file('src/kit/first_match.ts'))
const { firstByName } = await import(file('src/kit/order_by_name.ts'))
const { ordered } = await import(file('src/kit/dependency_order.ts'))
const { read, write, record, names, text, list } = await import(file('src/kit/lossless_encoding.ts'))

// One candidate traversal. Stopping and finishing are distinct even if a match returns undefined.
function fold(items, state, step, finish = x => x) {
  for (const item of items) {
    const change = step(state, item)
    if ('stop' in change) return change.stop
    state = change.next
  }
  return finish(state)
}
function* words(alphabet, prefix = []) {
  yield prefix
  if (prefix.length < 6) for (const item of alphabet) yield* words(alphabet, [...prefix, item])
}
function* observe(items, log) {
  for (const item of items) {
    log.push(item)
    yield item
  }
}
let conjunctions = 0, priorities = 0, minima = 0
for (const results of words(['yes', 'no', 'cannot'])) {
  const visited = [], expected = []
  const candidate = fold(observe(results, visited), 'yes', (state, value) =>
    value === 'cannot' ? { stop: value } : { next: value === 'no' ? value : state })
  assert.equal(candidate, all(observe(results, expected)))
  assert.deepEqual(visited, expected)
  conjunctions++
}
for (const matches of words([false, true])) {
  const run = choose => {
    const calls = []
    const rules = matches.map((match, i) => ({
      holds() { calls.push(['holds', i]); return match },
      gives() { calls.push(['gives', i]); return i }
    }))
    const result = choose(rules, null, () => calls.push('fallback'))
    return { result, calls }
  }
  const candidate = (rules, input, fallback) => fold(rules, input, (x, rule) =>
    rule.holds(x) ? { stop: rule.gives(x) } : { next: x }, fallback)
  assert.deepEqual(run(candidate), run(firstMatch))
  priorities++
}
for (const labels of words(['a', 'b', 'c'])) {
  const items = labels.map(name => ({ name }))
  const candidate = fold(items, undefined, (best, item) =>
    ({ next: best === undefined || item.name < best.name ? item : best }))
  assert.equal(candidate, firstByName(items, item => item.name))
  minima++
}
console.log('Fold comparisons matched', { conjunctions, priorities, minima })

for (const n of [32, 64, 200]) {
  const ascending = Array.from({ length: n }, (_, i) => i)
  let needs = 0, produces = 0
  const result = ordered(ascending.toReversed(), {
    needs(i) { needs++; return i ? [String(i - 1)] : [] },
    produces(i) { produces++; return [String(i)] }
  })
  assert.deepEqual(result, { order: ascending, left: [] })
  console.log('C7 reverse chain', { n, needs, produces })
}
const needs = { B: ['A'], X: ['Y'], Y: ['X'], Z: ['Y'] }
const mixed = ordered(['B', 'A', 'X', 'Y', 'Z', 'C'], { needs: i => needs[i] ?? [], produces: i => [i] })
assert.deepEqual(mixed, { order: ['A', 'B', 'C'], left: ['X', 'Y', 'Z'] })
console.log('C7 ties, cycle and dependent', mixed)

function compare(label, shape, values) {
  const flipped = Object.fromEntries(Object.entries(values).reverse())
  const a = write(shape, values), b = write(shape, flipped)
  const x = read(shape, a), y = read(shape, b)
  assert.deepEqual(x, { value: values })
  assert.deepEqual(y, { value: flipped })
  console.log('C14', label, { equalDecoded: isDeepStrictEqual(x, y), equalBytes: a === b })
}
compare('record', record({ a: text, b: text }), { a: 'x', b: 'y' })
compare('names', names(text), { a: 'x', b: 'y' })
compare('agents field', names(list(text)), { a: ['x'], b: ['y'] })
