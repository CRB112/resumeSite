import { useRef } from "react"
import { Canvas } from "@react-three/fiber"
import Particles from "./particles"
import BuildParticles from "./buildParticles"

const fullScreen = { position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh" }

export default function ParticleBackground({ page }) {
  // The background particles, shared so the builder can pick them up.
  const ambientRef = useRef(null)

  return (
    <>
      <Canvas camera={{ position: [0, 0, 5] }} style={{ ...fullScreen, backgroundColor: "black", zIndex: 0 }}>
        <Particles ambientRef={ambientRef} />
      </Canvas>
      {/* Above the page, so pieces stay visible while they build things inside a finished panel. */}
      <Canvas camera={{ position: [0, 0, 5] }} style={{ ...fullScreen, pointerEvents: "none", zIndex: 2 }} aria-hidden="true">
        <BuildParticles ambientRef={ambientRef} page={page} />
      </Canvas>
    </>
  )
}