// Run with: node --test src/components/particles/ambient.test.js
import test from "node:test"
import assert from "node:assert/strict"
import { takeAmbient } from "./ambient.js"

test("takes each visible particle once, up to the limit", () => {
  const ambient = {
    positions: new Float32Array([1, 1, 0, 50, 0, 0, -2, 0, 0, 3, 3, 0]), // the second is off screen
    colors: new Float32Array(12).fill(0.5),
    velocities: new Float32Array(12).fill(1),
    lifetimes: new Float32Array(4),
  }
  const viewport = { width: 10, height: 10 }
  assert.deepEqual(takeAmbient(ambient, 2, viewport).map((p) => [p.x, p.y]), [[1, 1], [-2, 0]])
  assert.ok(ambient.lifetimes[0] >= 0.5)
  assert.deepEqual(takeAmbient(ambient, 9, viewport).map((p) => [p.x, p.y]), [[3, 3]])
  assert.deepEqual(takeAmbient(ambient, 9, viewport), [])
})
