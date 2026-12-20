import { Children, useEffect, useLayoutEffect, useRef, useState } from "react"
import Chevron from "../chevron/Chevron"
import ScrollChevron from "../chevron/ScrollChevron"
import { PERSPECTIVE, ringPose, toTransform } from "./pose"
import "./carousel.css"

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

function arrange(cards, position) {
  const radius = cards[0].offsetWidth * 1.2
  cards.forEach((card, i) => {
    const pose = ringPose(((i - position) / cards.length) * Math.PI * 2, radius)
    card.pose = pose // the particle builder reads this to place its pieces in 3D
    card.style.transform = toTransform(pose)
    card.style.zIndex = Math.round(pose.front * 100)
    card.style.setProperty("--shade", pose.shade)
  })
}

function Card({ children, active, label }) {
  const scroller = useRef(null)
  return (
    <div
      className="carouselCard"
      data-build="panel"
      inert={!active}
      role="group"
      aria-roledescription="slide"
      aria-label={label}
    >
      <div className="cardScroll" ref={scroller}>{children}</div>
      <ScrollChevron targetRef={scroller} />
    </div>
  )
}

export default function Carousel({ label, children }) {
  const slides = Children.toArray(children)
  const stage = useRef(null)
  const position = useRef(0)
  const touchX = useRef(null)
  const [target, setTarget] = useState(0) // counts up and down freely, so the ring never spins backwards to wrap
  const [auto, setAuto] = useState(() => !reducedMotion())
  const active = ((target % slides.length) + slides.length) % slides.length
  const turn = (by) => setTarget((value) => value + by)

  useLayoutEffect(() => {
    const cards = [...stage.current.children].filter((el) => el.matches(".carouselCard"))
    let frame
    let last = performance.now()
    const spin = (now) => {
      position.current += (target - position.current) * (1 - Math.exp((last - now) / 150))
      last = now
      if (reducedMotion() || Math.abs(target - position.current) < 0.001) position.current = target
      arrange(cards, position.current)
      if (position.current !== target) frame = requestAnimationFrame(spin)
    }
    const onResize = () => arrange(cards, position.current)
    spin(last)
    addEventListener("resize", onResize)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener("resize", onResize)
    }
  }, [target])

  useEffect(() => {
    if (!auto) return
    const timer = setInterval(() => {
      const carousel = stage.current.parentElement
      const building = stage.current.querySelector(".carouselCard").style.opacity === "0"
      if (!document.hidden && !building && !carousel.matches(":hover, :has(:focus-visible)")) setTarget((value) => value + 1)
    }, 4500)
    return () => clearInterval(timer)
  }, [auto])

  return (
    <section
      className="carousel"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") turn(-1)
        if (e.key === "ArrowRight") turn(1)
      }}
    >
      <div
        className="carouselStage"
        ref={stage}
        style={{ perspective: PERSPECTIVE }}
        onClick={(e) => {
          // Cards at the sides are inert, so a click on one lands here.
          if (!e.target.closest(".carouselCard, .chevron")) turn(e.clientX > innerWidth / 2 ? 1 : -1)
        }}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
        onTouchEnd={(e) => {
          const moved = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(moved) > 50) turn(moved < 0 ? 1 : -1)
        }}
      >
        {slides.map((slide, i) => (
          <Card key={slide.key} active={i === active} label={`${i + 1} of ${slides.length}`}>{slide}</Card>
        ))}
        <Chevron direction="left" label="Previous" onClick={() => turn(-1)} />
        <Chevron direction="right" label="Next" onClick={() => turn(1)} />
      </div>
      <div className="carouselControls">
        <span aria-live={auto ? "off" : "polite"}>{active + 1} / {slides.length}</span>
        <button type="button" onClick={() => setAuto((value) => !value)}>{auto ? "Pause" : "Rotate"}</button>
      </div>
    </section>
  )
}
