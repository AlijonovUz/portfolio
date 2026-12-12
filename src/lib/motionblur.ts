import gsap from 'gsap'

const NS = 'http://www.w3.org/2000/svg'
let defs: SVGDefsElement | null = null
let counter = 0

function ensureDefs() {
  if (defs && defs.isConnected) return defs
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.setAttribute('aria-hidden', 'true')
  svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none'
  defs = document.createElementNS(NS, 'defs')
  svg.appendChild(defs)
  document.body.appendChild(svg)
  return defs
}

type Options = {
  /** Starting blur radius in px. */
  from: number
  /** 'x' = horizontal smear (default), 'y' = vertical, 'xy' = both. */
  axis?: 'x' | 'y' | 'xy'
  duration?: number
  ease?: string
  delay?: number
}

/**
 * Directional motion blur that relaxes to 0 — the "speed smear" used on every slide-in.
 * CSS blur() can't be directional, so an SVG feGaussianBlur filter is animated instead.
 */
export function motionBlur(el: Element, { from, axis = 'x', duration = 0.9, ease = 'expo.out', delay = 0 }: Options) {
  const id = `mb-${counter++}`
  const filter = document.createElementNS(NS, 'filter')
  filter.setAttribute('id', id)
  filter.setAttribute('x', '-40%')
  filter.setAttribute('y', '-60%')
  filter.setAttribute('width', '180%')
  filter.setAttribute('height', '220%')
  filter.setAttribute('color-interpolation-filters', 'sRGB')
  const blur = document.createElementNS(NS, 'feGaussianBlur')
  const fmt = (v: number) => (axis === 'x' ? `${v} 0` : axis === 'y' ? `0 ${v}` : `${v} ${v}`)
  blur.setAttribute('stdDeviation', fmt(from))
  filter.appendChild(blur)
  ensureDefs().appendChild(filter)

  const html = el as HTMLElement
  html.style.filter = `url(#${id})`
  const state = { v: from }
  const cleanup = () => {
    html.style.filter = ''
    filter.remove()
  }
  return gsap.to(state, {
    v: 0,
    duration,
    ease,
    delay,
    onUpdate: () => blur.setAttribute('stdDeviation', fmt(state.v)),
    onComplete: cleanup,
    onInterrupt: cleanup,
  })
}
