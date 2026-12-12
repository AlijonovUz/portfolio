import { STACK } from '../data/site'

export default function Stack() {
  const items = [...STACK, ...STACK]
  return (
    <section className="stack" aria-label="Tech stack">
      <div className="marquee">
        <div className="marquee-track">
          {items.map((s, i) => (
            <span key={`${s}-${i}`} aria-hidden={i >= STACK.length}>
              {s}
              <i />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
