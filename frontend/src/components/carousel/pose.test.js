// Run with: node --test src/components/carousel/pose.test.js
import test from "node:test"
import assert from "node:assert/strict"
import { project, ringPose } from "./pose.js"

test("the front card is flat and unmoved", () => {
  assert.deepEqual(project(ringPose(0, 500), 30, -40), [30, -40])
})

test("other cards sit to the side, and the back one is smaller and higher", () => {
  assert.ok(project(ringPose(Math.PI / 4, 500), 0, 0)[0] > 200)
  const back = ringPose(Math.PI, 500)
  const [, top] = project(back, 0, -100)
  const [, bottom] = project(back, 0, 100)
  assert.ok(bottom - top < 150)
  assert.ok((top + bottom) / 2 < -100)
})
