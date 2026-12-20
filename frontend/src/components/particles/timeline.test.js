// Run with: node --test src/components/particles/timeline.test.js
import test from "node:test"
import assert from "node:assert/strict"
import { BUILD_SECONDS, END, LASER_SECONDS, advance, flight, isInView, laserLap, pop } from "./timeline.js"

test("pieces land, then the laser laps, then the element pops and turns solid", () => {
  for (const stagger of [0, 0.5, 1]) {
    assert.equal(flight(0, stagger), 0)
    assert.ok(flight(BUILD_SECONDS, stagger) > 0.999)
  }
  assert.equal(laserLap(BUILD_SECONDS), 0)
  const lapDone = BUILD_SECONDS + LASER_SECONDS
  assert.equal(laserLap(lapDone), 1)
  assert.deepEqual(pop(lapDone), { solid: false, strength: 0 })
  assert.ok(pop(lapDone + 0.13).strength > 0.9)
  assert.deepEqual(pop(END), { solid: true, strength: 0 })
})

test("the timeline ends exactly at END and scatters without replaying the pop", () => {
  assert.equal(advance(0, 99, true), END)
  assert.ok(advance(END, 0.01, false) < BUILD_SECONDS)
  assert.equal(advance(0, 1, false), 0)
})

test("elements leaving over the screen edge count as gone, but a header at the top does not", () => {
  assert.equal(isInView({ top: 24, bottom: 80 }, 1000), true)
  assert.equal(isInView({ top: 400, bottom: 500 }, 1000), true)
  assert.equal(isInView({ top: 900, bottom: 1300 }, 1000), false)
  assert.equal(isInView({ top: -400, bottom: 100 }, 1000), false)
})
