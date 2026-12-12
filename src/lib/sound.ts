import { useSyncExternalStore } from 'react'

type Sfx = 'key' | 'key2' | 'pop' | 'tick' | 'toggle' | 'whoosh' | 'swell'

const STORAGE_KEY = 'fx-sound'

let enabled = false
try {
  enabled = localStorage.getItem(STORAGE_KEY) === '1'
} catch {
  /* storage unavailable */
}

const listeners = new Set<() => void>()
const cache = new Map<Sfx, HTMLAudioElement>()

function base(name: Sfx) {
  let a = cache.get(name)
  if (!a) {
    a = new Audio(`/audio/${name}.mp3`)
    a.preload = 'auto'
    cache.set(name, a)
  }
  return a
}

export function play(name: Sfx, volume = 0.6) {
  if (!enabled) return
  const a = base(name).cloneNode() as HTMLAudioElement
  a.volume = volume
  void a.play().catch(() => {
    /* autoplay blocked until the first user gesture */
  })
}

export function setSound(value: boolean) {
  enabled = value
  try {
    localStorage.setItem(STORAGE_KEY, value ? '1' : '0')
  } catch {
    /* ignore */
  }
  if (value) (['key', 'key2', 'pop', 'tick', 'toggle', 'whoosh', 'swell'] as Sfx[]).forEach(base)
  listeners.forEach((l) => l())
  if (value) play('pop', 0.5)
}

export const isSoundOn = () => enabled

export function useSound() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => enabled,
  )
}
