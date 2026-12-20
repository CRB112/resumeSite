import "./chevron.css"

export default function Chevron({ direction, label, onClick }) {
  return (
    <button type="button" className={`chevron chevron-${direction}`} aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8l8 8 8-8" /></svg>
    </button>
  )
}
