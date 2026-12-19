// Run with: node --test src/components/particles/timeline.test.js
import test from "node:test"
import assert from "node:assert/strict"
import { BUILD_SECONDS, FADE_SECONDS, advance, flight, isInView, reveal } from "./timeline.js"

test("every piece has landed before the real element fades in", () => {
  for (const stagger of [0, 0.5, 1]) {
    assert.equal(flight(0, stagger), 0)
    assert.ok(flight(BUILD_SECONDS, stagger) > 0.999)
  }
  assert.equal(reveal(BUILD_SECONDS), 0)
  assert.equal(reveal(BUILD_SECONDS + FADE_SECONDS), 1)
})

test("the timeline reverses off screen and stays in range", () => {
  assert.equal(advance(0, 99, true), BUILD_SECONDS + FADE_SECONDS)
  assert.ok(advance(1, 0.1, false) < 1)
  assert.equal(advance(0, 1, false), 0)
})

test("elements near the screen edge count as gone", () => {
  assert.equal(isInView({ top: 400, bottom: 500 }, 1000), true)
  assert.equal(isInView({ top: 900, bottom: 1300 }, 1000), false)
  assert.equal(isInView({ top: -400, bottom: 100 }, 1000), false)
})
