export const BUILD_SECONDS = 1.5
export const FADE_SECONDS = 0.5

const FLIGHT_SECONDS = 0.9
const EDGE_INSET = 0.15

const clamp01 = (n) => Math.min(1, Math.max(0, n))

export const isInView = ({ top, bottom }, screenHeight) =>
  top < screenHeight * (1 - EDGE_INSET) && bottom > screenHeight * EDGE_INSET

// Runs forward while the element is on screen, and backward (faster) once it leaves.
export const advance = (time, delta, inView) =>
  Math.min(BUILD_SECONDS + FADE_SECONDS, Math.max(0, time + delta * (inView ? 1 : -1.6)))

// stagger is 0..1: 0 leaves first, 1 lands exactly at BUILD_SECONDS.
export const flight = (time, stagger) => {
  const t = clamp01((time - stagger * (BUILD_SECONDS - FLIGHT_SECONDS)) / FLIGHT_SECONDS)
  return 1 - (1 - t) ** 3
}

export const reveal = (time) => clamp01((time - BUILD_SECONDS) / FADE_SECONDS)
