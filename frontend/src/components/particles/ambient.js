const GONE = 1e5

export const isOnScreen = (x, y, viewport) => Math.abs(x) <= viewport.width / 2 && Math.abs(y) <= viewport.height / 2

// Lifts up to `limit` visible particles out of the background and returns where they were.
// Their lifetimes are spread out, so replacements trickle back in from the sides.
export function takeAmbient({ positions, colors, velocities, lifetimes }, limit, viewport) {
  const taken = []
  for (let i = 0; i < lifetimes.length && taken.length < limit; i++) {
    const i3 = i * 3
    const x = positions[i3]
    const y = positions[i3 + 1]
    if (!isOnScreen(x, y, viewport)) continue
    taken.push({ x, y, color: Array.from(colors.subarray(i3, i3 + 3)) })
    positions[i3] = GONE
    velocities[i3] = velocities[i3 + 1] = 0
    lifetimes[i] = 0.5 + Math.random() * 0.5
  }
  return taken
}
