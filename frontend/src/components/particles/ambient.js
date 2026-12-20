export const GONE = 1e5
export const COUNT = 1500
export const DEBRIS = 8000 // spare slots, filled when a page explodes

export const PARTICLE_SIZE = 0.05

export function randomColor() {
  if (Math.random() < 0.2) return [0.1, 0.1, 0.6]
  const gray = 0.05 + Math.random() * 0.05
  return [gray, gray, gray]
}

export const isOnScreen = (x, y, viewport) => Math.abs(x) <= viewport.width / 2 && Math.abs(y) <= viewport.height / 2

// Lifts up to `limit` visible particles out of the background and returns where they were.
// They are nearly expired, so replacements soon stream back in from the sides.
export function takeAmbient({ positions, colors, velocities, lifetimes }, limit, viewport) {
  const taken = []
  // Backwards, so debris from the last page is used before the background.
  for (let i = lifetimes.length - 1; i >= 0 && taken.length < limit; i--) {
    const i3 = i * 3
    const x = positions[i3]
    const y = positions[i3 + 1]
    if (!isOnScreen(x, y, viewport)) continue
    taken.push({ x, y, color: Array.from(colors.subarray(i3, i3 + 3)) })
    positions[i3] = GONE
    velocities[i3] = velocities[i3 + 1] = 0
    lifetimes[i] = 0.85 + Math.random() * 0.15
  }
  return taken
}

export function countVisible({ positions, lifetimes }, viewport) {
  let visible = 0
  for (let i = 0; i < lifetimes.length; i++) if (isOnScreen(positions[i * 3], positions[i * 3 + 1], viewport)) visible++
  return visible
}

// Adds a loose particle that drifts for a few seconds and then disappears.
export function addDebris(ambient, x, y, vx, vy, color) {
  const i = COUNT + ambient.nextDebris
  ambient.nextDebris = (ambient.nextDebris + 1) % DEBRIS
  ambient.positions.set([x, y, 0], i * 3)
  ambient.velocities.set([vx, vy, 0], i * 3)
  ambient.colors.set(color, i * 3)
  ambient.lifetimes[i] = 0.5 + Math.random() * 0.35
}
