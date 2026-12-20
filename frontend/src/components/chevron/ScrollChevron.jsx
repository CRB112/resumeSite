import { useEffect, useState } from "react"
import Chevron from "./Chevron"

// Shows while there is more to scroll to, in the element given by targetRef or else the whole page.
export default function ScrollChevron({ targetRef }) {
  const [more, setMore] = useState(false)
  const getScroller = () => targetRef?.current ?? document.documentElement

  useEffect(() => {
    const scroller = targetRef?.current ?? document.documentElement
    const slack = targetRef ? 8 : 80 // a page that only just overflows needs no hint
    const update = () => setMore(scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop > slack)
    const observer = new ResizeObserver(update)
    observer.observe(targetRef ? scroller : document.body)
    const source = targetRef ? scroller : window
    source.addEventListener("scroll", update, { passive: true })
    addEventListener("resize", update)
    return () => {
      observer.disconnect()
      source.removeEventListener("scroll", update)
      removeEventListener("resize", update)
    }
  }, [targetRef])

  if (!more) return null
  return (
    <Chevron
      direction={targetRef ? "down" : "down chevron-page"}
      label="Scroll down"
      onClick={() => getScroller().scrollBy({
        top: getScroller().clientHeight * 0.8,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      })}
    />
  )
}
