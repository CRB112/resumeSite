import { useEffect, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { PERSPECTIVE, project } from "../carousel/pose"
import { PARTICLE_SIZE, addDebris, countVisible, isOnScreen, randomColor, takeAmbient } from "./ambient"
import { BUILD_SECONDS, END, advance, flight, isInView, laserLap, pop } from "./timeline"

const OFFSCREEN = 12
const DRIFT_SECONDS = 0.7 // loose particles are seen on their own before a page pulls them in
const FLAT = { x: 0, y: 0, z: 0, yaw: 0, shade: 0 }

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

function randomEdge() {
  const along = Math.random()
  const far = Math.random() < 0.5
  return Math.random() < 0.5
    ? { startX: far ? innerWidth + OFFSCREEN : -OFFSCREEN, startY: along * innerHeight }
    : { startX: along * innerWidth, startY: far ? innerHeight + OFFSCREEN : -OFFSCREEN }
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
    pieces.push({
      x: ((p % canvas.width) + 0.5) * cell,
      y: (Math.floor(p / canvas.width) - pad + 0.5) * cell,
      ...randomEdge(),
      startColor: randomColor(),
      stagger: 0.3 + Math.random() * 0.7,
    })
    const shade = (alpha * (0.75 + Math.random() * 0.25)) / 255
    const color = new THREE.Color().setRGB(data[i] * shade, data[i + 1] * shade, data[i + 2] * shade, THREE.SRGBColorSpace)
    colors.push(color.r, color.g, color.b)
  }
  return { pieces, colors }
}

function resample(points, rect) {
  const build = points.userData
  const { offsetWidth: width, offsetHeight: height } = build.el // unlike rect, not distorted by 3D or the pop
  const { pieces, colors } = samplePieces(build.el, { left: rect.left, top: rect.top, width, height }, build.cell)
  build.pieces = pieces
  build.colors = colors
  build.width = width
  build.height = height
  points.geometry.dispose()
  points.geometry = new THREE.BufferGeometry()
    .setAttribute("position", new THREE.BufferAttribute(new Float32Array(pieces.length * 3), 3))
    .setAttribute("color", new THREE.BufferAttribute(new Float32Array(colors), 3))
}

function createLaser(el) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  const line = document.createElementNS("http://www.w3.org/2000/svg", "rect")
  svg.classList.add("laser")
  svg.setAttribute("aria-hidden", "true")
  line.setAttribute("width", "100%")
  line.setAttribute("height", "100%")
  line.setAttribute("rx", parseFloat(getComputedStyle(el).borderRadius) || 8)
  line.setAttribute("pathLength", 1)
  svg.append(line)
  // On a card it sits beside the card, so it can share its 3D position.
  const parent = el.pose ? el.parentElement : document.body
  parent.append(svg)
  return svg
}

function drawLaser({ el, laser, time }) {
  const lap = laserLap(time)
  laser.style.display = lap > 0 && time < END ? "block" : "none"
  if (laser.style.display === "none") return

  const { solid, strength } = pop(time)
  laser.style.opacity = solid ? strength : 1
  laser.style.strokeDashoffset = 1 - lap
  if (el.pose) {
    const { transform, scale, zIndex } = el.style
    Object.assign(laser.style, {
      left: `${el.offsetLeft}px`,
      top: `${el.offsetTop}px`,
      width: `${el.offsetWidth}px`,
      height: `${el.offsetHeight}px`,
      transform,
      scale,
      zIndex,
    })
    return
  }

  const isText = el.dataset.build === "text"
  const gap = isText ? 6 : 0
  let rect = el.getBoundingClientRect()
  if (isText) {
    // Measure the letters, which can be taller than their line box.
    const range = document.createRange()
    range.selectNodeContents(el.closest(".hero") ?? el)
    rect = range.getBoundingClientRect()
  }
  Object.assign(laser.style, {
    left: `${rect.left + scrollX - gap}px`,
    top: `${rect.top + scrollY - gap}px`,
    width: `${rect.width + gap * 2}px`,
    height: `${rect.height + gap * 2}px`,
  })
}

// Moves the clock on, and returns true on the frame a build starts.
function tick(build, size, delta) {
  const { el } = build
  const rect = el.getBoundingClientRect()
  if (!rect.width) return false // the page was left, but the canvas can still draw one more frame
  el.style.animation = "none" // cancels the CSS fallback that shows the element if WebGL never starts
  // Anything inside a panel waits for that panel to finish.
  build.inView = build.host
    ? build.host.inView && build.host.time === END
    : isInView(rect, size.height) || el.contains(document.activeElement)
  // A slow frame must not skip the animation.
  const before = build.time
  build.time = advance(before, Math.min(delta, 0.05), build.inView)
  // A finished element breaks up and leaves by the edges.
  if (before >= BUILD_SECONDS && build.time < BUILD_SECONDS) build.pieces.forEach((piece) => Object.assign(piece, randomEdge()))
  return before === 0 && build.time > 0
}

// Swaps in particles already drifting around the scene. They move first; the rest follow from the edges.
function recruit(build, taken, size, scale) {
  taken.forEach(({ x, y, color }, i) => {
    const piece = build.pieces[Math.floor((i * build.pieces.length) / taken.length)]
    piece.startX = x / scale + size.width / 2
    piece.startY = size.height / 2 - y / scale
    piece.startColor = color
    piece.stagger = Math.random() * 0.4
  })
}

// Returns a function giving the screen position where a piece belongs.
function placer({ el, center, width, height }, grow) {
  const pose = el.pose ?? FLAT
  return (piece) => {
    const [x, y] = project(pose, piece.x - width / 2, piece.y - height / 2)
    return [center.x + x * grow, center.y + y * grow]
  }
}

// Breaks whatever is on screen into debris flying away from its centre.
function explode(build, { ambient, size, scale, viewport }) {
  if (!build.time || !build.center) return
  const place = placer(build, 1)
  const every = Math.ceil(build.pieces.length / 2000)
  for (let i = 0; i < build.pieces.length; i += every) {
    const piece = build.pieces[i]
    const k = flight(build.time, piece.stagger)
    const [endX, endY] = place(piece)
    const x = (piece.startX + (endX - piece.startX) * k - size.width / 2) * scale
    const y = (size.height / 2 - piece.startY - (endY - piece.startY) * k) * scale
    if (!isOnScreen(x, y, viewport)) continue
    const away = Math.atan2(build.height / 2 - piece.y, piece.x - build.width / 2) + (Math.random() - 0.5) * 1.5
    const speed = 0.03 + Math.random() * 0.17
    addDebris(ambient, x, y, Math.cos(away) * speed, Math.sin(away) * speed, build.colors.slice(i * 3, i * 3 + 3))
  }
}

function draw(points, size, scale, cameraZ) {
  const build = points.userData
  const { el } = build
  const rect = el.getBoundingClientRect()
  if (!rect.width) return

  // Cards share the centre of their stage; their pose moves them from there.
  const box = el.pose ? el.parentElement.getBoundingClientRect() : rect
  build.center = { x: box.left + box.width / 2, y: box.top + box.height / 2 }

  const { solid, strength } = pop(build.time)
  const grow = 1 + strength * 0.05
  el.style.opacity = solid ? 1 : 0
  el.style.scale = strength ? grow : ""
  el.style.filter = strength ? `brightness(${1 + strength * 8})` : ""
  if (build.laser) drawLaser(build)

  points.visible = build.time > 0 && !solid
  if (!points.visible) return

  if (el.offsetWidth !== build.width || el.offsetHeight !== build.height) resample(points, rect)
  const { z, shade } = el.pose ?? FLAT
  points.material.color.setScalar((1 + strength * 20) * (1 - shade))

  // Pieces fly at the size of a background particle and reach brick size as they land.
  const flying = (PARTICLE_SIZE * size.height) / 2 / cameraZ
  points.material.size = flying + (build.brick * (PERSPECTIVE / (PERSPECTIVE - z)) - flying) * Math.min(1, build.time / BUILD_SECONDS) ** 4

  const place = placer(build, grow)
  const { position, color } = points.geometry.attributes
  build.pieces.forEach((piece, i) => {
    const k = flight(build.time, piece.stagger)
    const [endX, endY] = place(piece)
    const x = piece.startX + (endX - piece.startX) * k
    const y = piece.startY + (endY - piece.startY) * k
    position.setXYZ(i, (x - size.width / 2) * scale, (size.height / 2 - y) * scale, 0)
    const [r, g, b] = piece.startColor.map((from, c) => from + (build.colors[i * 3 + c] - from) * k ** 4)
    color.setXYZ(i, r, g, b)
  })
  position.needsUpdate = true
  color.needsUpdate = true
}

// Assembles every [data-build] element out of particles, then hands over to the real element.
export default function BuildParticles({ ambientRef, page }) {
  const group = useRef()
  const view = useRef(null)
  const drift = useRef(0)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const parent = group.current
    drift.current = DRIFT_SECONDS

    for (const el of document.querySelectorAll("[data-build]")) {
      const cell = el.dataset.build === "text" ? Math.max(2, Math.round(parseFloat(getComputedStyle(el).fontSize) / 18)) : 12
      const points = new THREE.Points(
        new THREE.BufferGeometry(),
        new THREE.PointsMaterial({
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
      const hostEl = el.parentElement.closest("[data-build]")
      const host = parent.children.find((other) => other.userData.el === hostEl)?.userData
      // The title's laser goes around both hero lines.
      const laser = el.matches(".heroSubtitle") ? null : createLaser(el)
      points.userData = { el, host, laser, cell, brick: cell - (cell > 3 ? 1 : 0.5), time: 0, pieces: [], width: 0, height: 0 }
    }

    return () => {
      for (const points of [...parent.children]) {
        const { el, laser } = points.userData
        if (view.current) explode(points.userData, view.current)
        laser?.remove()
        parent.remove(points)
        points.geometry.dispose()
        points.material.dispose()
        el.style.animation = el.style.opacity = el.style.scale = el.style.filter = ""
      }
    }
  }, [ambientRef, page])

  useFrame(({ size, viewport, camera }, delta) => {
    const ambient = ambientRef.current
    if (!ambient) return
    const all = group.current.children
    const scale = viewport.width / size.width
    view.current = { ambient, size, scale, viewport }
    drift.current -= Math.min(delta, 0.05)
    if (drift.current > 0) return

    const starting = all.filter((points) => tick(points.userData, size, delta))
    // Elements that start together share the particles on screen.
    const share = starting.length && Math.ceil(countVisible(ambient, viewport) / starting.length)
    starting.forEach((points) => {
      const build = points.userData
      resample(points, build.el.getBoundingClientRect())
      recruit(build, takeAmbient(ambient, Math.min(share, build.pieces.length), viewport), size, scale)
    })
    all.forEach((points) => draw(points, size, scale, camera.position.z))
  })

  return <group ref={group} />
}
