import { useEffect, useMemo, useRef, useState } from 'react'
import { NAV, SITE } from '../data/site'
import { WORKS } from '../data/works'
import { isSoundOn, setSound } from '../lib/sound'
import { lockScroll } from '../lib/scroll'
import { useGo } from './Transition'

type Item = { id: string; group: string; label: string; hint?: string; run: () => void }

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const go = useGo()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)

  const items = useMemo<Item[]>(
    () => [
      ...NAV.map((n) => ({
        id: `nav-${n.label}`,
        group: 'Go to',
        label: n.label,
        hint: n.target,
        run: () => go(`/${n.target}`),
      })),
      ...WORKS.map((w) => ({
        id: `work-${w.slug}`,
        group: 'Works',
        label: w.title,
        hint: w.category,
        run: () => go(`/works/${w.slug}`),
      })),
      {
        id: 'sound',
        group: 'Actions',
        label: isSoundOn() ? 'Turn sound off' : 'Turn sound on',
        run: () => setSound(!isSoundOn()),
      },
      {
        id: 'email',
        group: 'Actions',
        label: `Copy email — ${SITE.email}`,
        run: () => void navigator.clipboard?.writeText(SITE.email),
      },
      {
        id: 'resume',
        group: 'Actions',
        label: 'Open resume (PDF)',
        hint: '↓',
        run: () => void window.open(SITE.resume, '_blank', 'noopener'),
      },
      {
        id: 'replay',
        group: 'Actions',
        label: 'Replay intro',
        run: () => {
          sessionStorage.removeItem('intro-seen')
          window.location.assign('/')
        },
      },
      ...SITE.socials.map((s) => ({
        id: `s-${s.label}`,
        group: 'Links',
        label: s.label,
        hint: '↗',
        run: () => void window.open(s.href, '_blank', 'noopener'),
      })),
    ],
    // `open` re-evaluates the sound label each time the palette is shown
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [go, open],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? items.filter((i) => `${i.label} ${i.group}`.toLowerCase().includes(q)) : items
  }, [items, query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    lockScroll(true)
    requestAnimationFrame(() => input.current?.focus())
    return () => {
      if (document.body.dataset.intro !== 'playing') lockScroll(false)
    }
  }, [open])

  useEffect(() => setActive(0), [query])

  if (!open) return null

  const choose = (item?: Item) => {
    if (!item) return
    // unlock synchronously so same-page scrollToTarget inside item.run() isn't ignored by stopped Lenis
    if (document.body.dataset.intro !== 'playing') lockScroll(false)
    onClose()
    item.run()
  }

  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div
        className="palette"
        role="dialog"
        aria-label="Command palette"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose()
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActive((a) => Math.min(a + 1, filtered.length - 1))
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActive((a) => Math.max(a - 1, 0))
          }
          if (e.key === 'Enter') choose(filtered[active])
        }}
      >
        <input
          ref={input}
          className="palette-input"
          placeholder="Type a command or search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search commands"
        />
        <ul className="palette-list" data-lenis-prevent>
          {filtered.length === 0 && <li className="palette-empty">No results</li>}
          {filtered.map((item, i) => (
            <li
              key={item.id}
              className={i === active ? 'is-active' : undefined}
              onMouseMove={() => setActive(i)}
              onClick={() => choose(item)}
            >
              <span className="palette-group">{item.group}</span>
              <span className="palette-label">{item.label}</span>
              {item.hint && <span className="palette-hint">{item.hint}</span>}
            </li>
          ))}
        </ul>
        <div className="palette-foot">
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  )
}
