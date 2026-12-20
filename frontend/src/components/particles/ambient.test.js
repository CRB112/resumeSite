// Run with: node --test src/components/particles/ambient.test.js
import test from "node:test"
import assert from "node:assert/strict"
import { COUNT, DEBRIS, addDebris, countVisible, takeAmbient } from "./ambient.js"

test("takes each visible particle once, up to the limit", () => {
  const ambient = {
    positions: new Float32Array([1, 1, 0, 50, 0, 0, -2, 0, 0, 3, 3, 0]), // the second is off screen
    colors: new Float32Array(12).fill(0.5),
    velocities: new Float32Array(12).fill(1),
    lifetimes: new Float32Array(4),
  }
  const viewport = { width: 10, height: 10 }
  assert.deepEqual(takeAmbient(ambient, 2, viewport).map((p) => [p.x, p.y]), [[3, 3], [-2, 0]])
  assert.ok(ambient.lifetimes[3] >= 0.5)
  assert.deepEqual(takeAmbient(ambient, 9, viewport).map((p) => [p.x, p.y]), [[1, 1]])
  assert.deepEqual(takeAmbient(ambient, 9, viewport), [])
})

test("debris fills the spare slots without touching the background, and wraps", () => {
  const size = COUNT + DEBRIS
  const ambient = {
    positions: new Float32Array(size * 3).fill(1e5),
    colors: new Float32Array(size * 3),
    velocities: new Float32Array(size * 3),
    lifetimes: new Float32Array(size).fill(1),
    nextDebris: DEBRIS - 1,
  }
  addDebris(ambient, 1, 2, 0, 0, [1, 1, 1])
  addDebris(ambient, 3, 4, 0, 0, [1, 1, 1])
  assert.equal(ambient.positions[(size - 1) * 3], 1)
  assert.equal(ambient.positions[COUNT * 3], 3)
  assert.equal(countVisible(ambient, { width: 10, height: 10 }), 2)
})
