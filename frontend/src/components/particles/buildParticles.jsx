import { useEffect, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { advance, flight, isInView, reveal } from "./timeline"

const OFFSCREEN = 12

// Draws word by word at the browser's own positions, so wrapped lines match.
function drawText(ctx, el, rect) {
  const style = getComputedStyle(el)
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  ctx.fillStyle = style.color
  const node = el.firstChild
  const range = document.createRange()
  for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
    range.setStart(node, index)
    range.setEnd(node, index + word.length)
    const { left, top } = range.getBoundingClientRect()
    ctx.fillText(word, left - rect.left, top - rect.top + ctx.measureText(word).fontBoundingBoxAscent)
  }
}

function drawBox(ctx, el, rect, cell) {
  const [radius, fill, stroke] = el.dataset.build === "button" ? [10, "#5b45b8", "#a78bfa"] : [20, "#2b2740", "#8b5cf6"]
  ctx.beginPath()
  ctx.roundRect(cell / 2, cell / 2, rect.width - cell, rect.height - cell, radius)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = stroke
  ctx.lineWidth = cell
  ctx.stroke()
}

// Draws the element at one pixel per piece, then turns each filled pixel into a piece.
function samplePieces(el, rect, cell) {
  // Letters can be taller than their line box, so sample past its top and bottom.
  const pad = el.dataset.build === "text" ? Math.ceil(rect.height / 2 / cell) : 0
  const canvas = document.createElement("canvas")
  canvas.width = Math.ceil(rect.width / cell)
  canvas.height = Math.ceil(rect.height / cell) + pad * 2
  const ctx = canvas.getContext("2d")
  ctx.translate(0, pad)
  ctx.scale(1 / cell, 1 / cell)
  if (el.dataset.build === "text") drawText(ctx, el, rect)
  else drawBox(ctx, el, rect, cell)

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const pieces = []
  const colors = []
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3] / 255
    if (alpha < 0.25) continue
    const p = i / 4
    const fromSide = Math.random() < 0.5
    const along = Math.random()
    const far = Math.random() < 0.5
    pieces.push({
      x: ((p % canvas.width) + 0.5) * cell,
      y: (Math.floor(p / canvas.width) - pad + 0.5) * cell,
      startX: fromSide ? (far ? innerWidth + OFFSCREEN : -OFFSCREEN) : along * innerWidth,
      startY: fromSide ? along * innerHeight : far ? innerHeight + OFFSCREEN : -OFFSCREEN,
      stagger: Math.random(),
    })
    const shade = (alpha * (0.75 + Math.random() * 0.25)) / 255
    const color = new THREE.Color().setRGB(data[i] * shade, data[i + 1] * shade, data[i + 2] * shade, THREE.SRGBColorSpace)
    colors.push(color.r, color.g, color.b)
  }
  return { pieces, colors }
}

function resample(points, rect) {
  const build = points.userData
  const { pieces, colors } = samplePieces(build.el, rect, build.cell)
  build.pieces = pieces
  build.width = rect.width
  build.height = rect.height
  points.geometry.dispose()
  points.geometry = new THREE.BufferGeometry()
    .setAttribute("position", new THREE.BufferAttribute(new Float32Array(pieces.length * 3), 3))
    .setAttribute("color", new THREE.BufferAttribute(new Float32Array(colors), 3))
}

// Traces a glowing line around a freshly revealed element, then removes itself.
function fireLaser(el) {
  if (el.matches(".heroSubtitle")) return // the title's laser goes around both lines
  const isText = el.dataset.build === "text"
  const gap = isText ? 6 : 0
  let rect = el.getBoundingClientRect()
  if (isText) {
    // Measure the letters, which can be taller than their line box.
    const range = document.createRange()
    range.selectNodeContents(el.closest(".hero") ?? el)
    rect = range.getBoundingClientRect()
  }
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  const line = document.createElementNS("http://www.w3.org/2000/svg", "rect")
  svg.classList.add("laser")
  svg.setAttribute("aria-hidden", "true")
  Object.assign(svg.style, {
    left: `${rect.left + scrollX - gap}px`,
    top: `${rect.top + scrollY - gap}px`,
    width: `${rect.width + gap * 2}px`,
    height: `${rect.height + gap * 2}px`,
  })
  line.setAttribute("width", "100%")
  line.setAttribute("height", "100%")
  line.setAttribute("rx", parseFloat(getComputedStyle(el).borderRadius) || 8)
  line.setAttribute("pathLength", 1)
  line.addEventListener("animationend", () => svg.remove())
  svg.append(line)
  document.body.append(svg)
}

function step(points, size, scale, delta) {
  const build = points.userData
  const { el } = build
  const rect = el.getBoundingClientRect()
  if (!rect.width) return // the page was left, but the canvas can still draw one more frame
  // Anything inside a panel waits for that panel to finish.
  build.inView = build.host
    ? build.host.inView && reveal(build.host.time) === 1
    : isInView(rect, size.height) || el.contains(document.activeElement)
  const wasShown = reveal(build.time) === 1
  // A slow frame must not skip the animation.
  build.time = advance(build.time, Math.min(delta, 0.05), build.inView)

  const shown = reveal(build.time)
  if (shown === 1 && !wasShown) fireLaser(el)
  const swipe = el.dataset.build !== "text"
  if (swipe) {
    el.style.opacity = shown > 0 ? 1 : 0
    // Negative insets keep the shadow from being cut off.
    el.style.clipPath = shown < 1 ? `inset(-60px ${(1 - shown) * 100}% -60px -60px)` : ""
    el.style.setProperty("--swipe", shown)
  } else {
    el.style.opacity = shown
  }
  points.visible = build.time > 0 && shown < 1
  if (!points.visible) return

  if (rect.width !== build.width || rect.height !== build.height) resample(points, rect)
  if (!swipe) points.material.opacity = 1 - shown

  const position = points.geometry.attributes.position
  build.pieces.forEach((piece, i) => {
    // The swipe has passed this piece, so the real element replaces it.
    if (swipe && piece.x < shown * rect.width) return position.setXYZ(i, 1e5, 0, 0)
    const k = flight(build.time, piece.stagger)
    const x = piece.startX + (rect.left + piece.x - piece.startX) * k
    const y = piece.startY + (rect.top + piece.y - piece.startY) * k
    position.setXYZ(i, (x - size.width / 2) * scale, (size.height / 2 - y) * scale, 0)
  })
  position.needsUpdate = true
}

// Assembles every [data-build] element out of particles, then hands over to the real element.
export default function BuildParticles() {
  const group = useRef()

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const parent = group.current

    for (const el of document.querySelectorAll("[data-build]")) {
      const cell = el.dataset.build === "text" ? Math.max(2, Math.round(parseFloat(getComputedStyle(el).fontSize) / 18)) : 8
      const points = new THREE.Points(
        new THREE.BufferGeometry(),
        new THREE.PointsMaterial({
          size: cell - (cell > 3 ? 1 : 0.5),
          sizeAttenuation: false,
          vertexColors: true,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          toneMapped: false,
        }),
      )
      points.frustumCulled = false
      parent.add(points)
      el.style.animation = "none" // cancels the CSS fallback that shows the element if WebGL never starts
      const hostEl = el.parentElement.closest("[data-build]")
      const host = parent.children.find((other) => other.userData.el === hostEl)?.userData
      points.userData = { el, host, cell, time: 0, pieces: [], width: 0, height: 0 }
    }

    return () => {
      document.querySelectorAll(".laser").forEach((laser) => laser.remove())
      for (const points of [...parent.children]) {
        const { el } = points.userData
        parent.remove(points)
        points.geometry.dispose()
        points.material.dispose()
        el.style.animation = el.style.opacity = el.style.clipPath = ""
        el.style.removeProperty("--swipe")
      }
    }
  }, [])

  useFrame(({ size, viewport }, delta) => {
    group.current.children.forEach((points) => step(points, size, viewport.width / size.width, delta))
  })

  return <group ref={group} />
}
