import { useRef, useMemo } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { COUNT, DEBRIS, GONE, PARTICLE_SIZE, randomColor } from "./ambient"

function randomEdgePosition(viewport) {
  const hw = viewport.width * 0.5
  const hh = viewport.height * 0.5

  switch (Math.floor(Math.random() * 4)) {
    case 0:
      return [(Math.random() - 0.5) * viewport.width, hh, 0]
    case 1:
      return [(Math.random() - 0.5) * viewport.width, -hh, 0]
    case 2:
      return [-hw, (Math.random() - 0.5) * viewport.height, 0]
    case 3:
      return [hw, (Math.random() - 0.5) * viewport.height, 0]
  }
}

export default function Particles({ ambientRef }) {
  const count = COUNT + DEBRIS
  const points = useRef()
  const { mouse, viewport } = useThree()

  const positions = useMemo(() => new Float32Array(count * 3), [count])
  const colors = useMemo(() => new Float32Array(count * 3), [count])

  const velocities = useRef(new Float32Array(count * 3))
  const lifetimes = useRef(new Float32Array(count).fill(1))

  const seeded = useRef(false)

  useFrame(() => {
    if (!points.current) return

    const geo = points.current.geometry
    const posAttr = geo.attributes.position
    const colAttr = geo.attributes.color

    const pos = posAttr.array
    const col = colAttr.array
    const vel = velocities.current
    const life = lifetimes.current

    const mx = mouse.x * viewport.width * 0.5
    const my = mouse.y * viewport.height * 0.5
    
    if (!seeded.current && viewport.width > 0) {
      for (let i = 0; i < count; i++) {
        const i3 = i * 3
        if (i >= COUNT) {
          pos[i3] = GONE
          continue
        }
        // Already spread over the whole screen, so the title has something to pull in.
        const [x, y, z] = [(Math.random() - 0.5) * viewport.width, (Math.random() - 0.5) * viewport.height, 0]
      
        pos[i3] = x
        pos[i3 + 1] = y
        pos[i3 + 2] = z

        col.set(randomColor(), i3)

        vel[i3] = (Math.random() - 0.5) * 0.02
        vel[i3 + 1] = (Math.random() - 0.5) * 0.02
        vel[i3 + 2] = 0

        life[i] = Math.random()
      }

      posAttr.needsUpdate = true
      colAttr.needsUpdate = true
      seeded.current = true
      ambientRef.current = { positions: pos, colors: col, velocities: vel, lifetimes: life, nextDebris: 0 }
      return
    }
    for (let i = 0; i < count; i++) {
      const i3 = i * 3

      life[i] += 0.002
      if (life[i] >= 1) {
        if (i >= COUNT) {
          pos[i3] = GONE
          continue
        }
        life[i] = 0

        const [x, y, z] = randomEdgePosition(viewport)

        pos[i3] = x
        pos[i3 + 1] = y
        pos[i3 + 2] = z

        col.set(randomColor(), i3)

        vel[i3] = (Math.random() - 0.5) * 0.04
        vel[i3 + 1] = (Math.random() - 0.5) * 0.04
        vel[i3 + 2] = 0
      }
      const dx = pos[i3] - mx
      const dy = pos[i3 + 1] - my

      const dist = Math.sqrt(dx * dx + dy * dy)

      const radius = 3
      let force = 1 - dist / radius * 2
      force = Math.max(0, force)
      force *= force

      vel[i3] += dx * force * 0.01
      vel[i3 + 1] += dy * force * 0.01

      pos[i3] += vel[i3]
      pos[i3 + 1] += vel[i3 + 1]

      // Fast pieces from an explosion slow down quickly, then drift like the rest.
      const drag = Math.hypot(vel[i3], vel[i3 + 1]) > 0.03 ? 0.94 : 0.995
      vel[i3] *= drag
      vel[i3 + 1] *= drag

      const baseR = col[i3]
      const baseG = col[i3 + 1]
      const baseB = col[i3 + 2]
      
      const boost = force * 0.6
      
      col[i3]     = baseR + boost
      col[i3 + 1] = baseG + boost
      col[i3 + 2] = baseB + boost
  
      col[i3]     = Math.min(1, col[i3])
      col[i3 + 1] = Math.min(1, col[i3 + 1])
      col[i3 + 2] = Math.min(1, col[i3 + 2])
    }

    posAttr.needsUpdate = true
    colAttr.needsUpdate = true
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={count}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          array={colors}
          count={count}
          itemSize={3}
        />
      </bufferGeometry>

      <pointsMaterial
        vertexColors
        size={PARTICLE_SIZE}
        sizeAttenuation
        transparent
      />
    </points>
  )
}