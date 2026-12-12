import gsap from 'gsap'

/**
 * Dash length of a path in the units stroke-dasharray actually uses.
 * With vector-effect: non-scaling-stroke dashes are measured in screen pixels, not SVG user units,
 * so getTotalLength() alone under-counts whenever the SVG is scaled up (the line would stop part-way).
 */
export function dashLength(p: SVGGeometryElement) {
  const len = p.getTotalLength()
  if (getComputedStyle(p).vectorEffect !== 'non-scaling-stroke') return len
  const m = p.getScreenCTM()
  if (!m) return len
  const scale = Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d))
  return len * scale * 1.06 // small margin so round caps never peek out
}

/** Prepares SVG paths so they can be "hand drawn" with drawPaths(). */
export function hidePaths(paths: ArrayLike<SVGGeometryElement>) {
  Array.from(paths).forEach((p) => {
    const len = dashLength(p)
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
  })
}

/** Strokes the paths in one after another, like a pen. */
export function drawPaths(paths: ArrayLike<SVGGeometryElement>, duration = 0.6, stagger = 0.14, delay = 0) {
  const list = Array.from(paths)
  hidePaths(list)
  return gsap.to(list, { strokeDashoffset: 0, duration, stagger, delay, ease: 'power2.out' })
}

/** Types text into an element one character at a time with human-like jitter. */
export function typeInto(
  el: HTMLElement,
  text: string,
  { speed = 55, jitter = 0.6, onChar }: { speed?: number; jitter?: number; onChar?: (i: number) => void } = {},
) {
  const tl = gsap.timeline()
  el.textContent = ''
  let t = 0
  for (let i = 1; i <= text.length; i++) {
    const ch = text[i - 1]
    t += (speed / 1000) * (1 + (Math.random() - 0.5) * 2 * jitter) + (ch === ' ' ? 0.05 : 0)
    tl.call(
      () => {
        el.textContent = text.slice(0, i)
        onChar?.(i)
      },
      [],
      t,
    )
  }
  return tl
}
