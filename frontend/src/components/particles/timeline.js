// Pieces land, the laser does a lap, then the element pops white and settles as the real thing.
export const BUILD_SECONDS = 1.5
export const LASER_SECONDS = 0.5
export const POP_SECONDS = 0.45
export const END = BUILD_SECONDS + LASER_SECONDS + POP_SECONDS

const FLIGHT_SECONDS = 0.9
const EDGE_INSET = 0.15
const POP_PEAK = 0.3

const clamp01 = (n) => Math.min(1, Math.max(0, n))

// Fully visible, or at least reaching past the strip along the top and bottom edges.
export const isInView = ({ top, bottom }, screenHeight) =>
  (top >= 0 && bottom <= screenHeight) ||
  (top < screenHeight * (1 - EDGE_INSET) && bottom > screenHeight * EDGE_INSET)

// Runs forward on screen. Off screen it goes straight back to loose pieces and scatters them faster.
export const advance = (time, delta, inView) =>
  inView ? Math.min(END, time + delta) : Math.max(0, Math.min(time, BUILD_SECONDS) - delta * 1.6)

// stagger is 0..1: 0 leaves first, 1 lands exactly at BUILD_SECONDS.
export const flight = (time, stagger) => {
  const t = clamp01((time - stagger * (BUILD_SECONDS - FLIGHT_SECONDS)) / FLIGHT_SECONDS)
  return 1 - (1 - t) ** 3
}

export const laserLap = (time) => clamp01((time - BUILD_SECONDS) / LASER_SECONDS)

// strength rises to 1 at the white peak, where the real element takes over, then eases back to 0.
export const pop = (time) => {
  const t = time >= END ? 1 : clamp01((time - BUILD_SECONDS - LASER_SECONDS) / POP_SECONDS)
  const solid = t >= POP_PEAK
  return { solid, strength: solid ? ((1 - t) / (1 - POP_PEAK)) ** 2 : t / POP_PEAK }
}
