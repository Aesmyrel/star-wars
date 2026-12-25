import test from 'node:test'
import assert from 'node:assert/strict'
import { archives, categories, initial, keyFor, locked, parts, restore } from '../src/game.js'
import { makeHilt, dispose } from '../src/model.js'

test('All designs have a chapter and a working unlock path', () => {
  const state = initial()
  const keys = new Set()
  assert.equal(categories.length, 5)
  parts.forEach((items, c) => {
    assert.equal(items.length, 6)
    items.forEach(([, text, story], i) => {
      assert.ok(text && archives[story])
      if (locked(state, c, i)) keys.add(keyFor(c, i))
    })
    assert.equal(locked(state, c, state.build[c]), false)
  })
  assert.equal(keys.size, 6)
  archives.forEach(({ reward, answers, right }, k) => {
    assert.ok(answers[right])
    assert.equal(locked(state, ...reward), true)
    state.unlocked.push(k)
    assert.equal(locked(state, ...reward), false)
  })
})

test('Saved creations survive reload and bad data cannot grant parts', () => {
  const state = initial()
  state.unlocked = [4, 5]
  state.collection.push({ name: 'Test', build: [4, 0, 1, 1, 0] })
  state.build = [5, 0, 0, 1, 0]
  assert.deepEqual(restore(JSON.parse(JSON.stringify(state))), state)
  assert.deepEqual(restore({ ...state, unlocked: [56, '4', null] }), initial())
  assert.deepEqual(
    restore({ collection: [null, [], { name: 'bad', build: [0, 0, 0, -1, 0] }] }),
    initial()
  )
})

test('All 3D variants produce finite triangle meshes', () => {
  for (let i = 0; i < 6; i++) {
    const g = makeHilt(categories.map(() => i))
    assert.ok(g.children.length)
    for (const m of g.children) {
      m.geometry.computeBoundingSphere()
      assert.ok(Number.isFinite(m.geometry.boundingSphere.radius))
      assert.equal(m.geometry.attributes.position.count % 3, 0)
    }
    dispose(g)
  }
})
