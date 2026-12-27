import test from 'node:test'
import assert from 'node:assert/strict'
import {offer, resolve} from './candidate/selection.ts'

const link = (from, to, label = 'tested by') => ({from, to, type:'descriptive', label})
const a = link('X', 'Y'), b = link('X', 'Z'), other = link('W', 'Y')

test('only the selected origin participates, irrespective of order', () => {
  for (const links of [[other, a], [a, other]]) {
    const one = offer('read', 'X', links)
    assert.equal(one.kind, 'one')
    assert.deepEqual(resolve(one, one.options[0].key), a)
    assert.equal(offer('read', 'Y', links).kind, 'none')
  }
})

test('zero never moves, one needs a click, many require a named choice', () => {
  assert.equal(resolve(offer('r', 'X', [other]), ''), null)
  assert.equal(resolve(offer('r', 'X', [a]), undefined), null)
  for (const links of [[a,b,a],[b,a,b]]) {
    const menu = offer('r','X', links)
    assert.equal(menu.kind, 'many')
    assert.equal(menu.options.length, 2)
    assert.deepEqual(menu.options.map(x => x.link), links.slice(0,2))
    assert.equal(resolve(menu, undefined), null)
    assert.deepEqual(resolve(menu, menu.options.find(x=>x.link.to==='Z').key), b)
  }
})

test('distinct paths to one target survive, and old keys cannot grant access', () => {
  const menu = offer('read', 'X', [a, link('X','Y','requires')])
  assert.equal(menu.kind,'many')
  const key = menu.options[0].key
  for (const changed of [offer('new','X',[a]),offer('read','X',[b]),offer('read','W',[other]),
                          offer(null,'X',[a]),offer('read','X',[{...a,type:'owner'}])]) {
    assert.equal(resolve(changed,key), null)
  }
})

test('the typed expression expands to the same ordered choices on finite inputs', () => {
  const alphabet = [a,b,other,link('X','Y','requires')]
  let checked = 0
  function check(rows) {
    const expected = [...new Set(rows.filter(row=>row.from==='X'))]
    const menu = offer('r','X',rows)
    assert.deepEqual(menu.options.map(o=>resolve(menu,o.key)),expected)
    assert.equal(menu.kind, ['none','one'][expected.length]??'many')
    checked++
    if (rows.length<4) for (const item of alphabet) check([...rows,item])
  }
  check([])
  assert.equal(checked,341)
})
