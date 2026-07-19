import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { AppId, Bounds, Prefs, ThemeMode, WindowState } from './os-types'

export const WALLPAPERS = [
  { id: 'aurora', name: 'Aurora', cls: 'wp-aurora', blobs: 4 },
  { id: 'sunset', name: 'Solar Dunes', cls: 'wp-sunset', blobs: 3 },
  { id: 'forest', name: 'Redwood', cls: 'wp-forest', blobs: 3 },
  { id: 'mono', name: 'Graphite', cls: 'wp-mono', blobs: 2 },
  { id: 'bloom', name: 'Bloom', cls: 'wp-bloom', blobs: 3 },
  { id: 'daylight', name: 'Daylight', cls: 'wp-daylight', blobs: 3 },
] as const

export const APP_DEFAULTS: Record<AppId, { w: number; h: number; title: string }> = {
  finder: { w: 880, h: 540, title: 'Finder' },
  safari: { w: 980, h: 620, title: 'Safari' },
  notes: { w: 860, h: 540, title: 'Notes' },
  calculator: { w: 270, h: 420, title: 'Calculator' },
  calendar: { w: 900, h: 580, title: 'Calendar' },
  music: { w: 920, h: 580, title: 'Music' },
  photos: { w: 940, h: 600, title: 'Photos' },
  terminal: { w: 640, h: 440, title: 'Terminal' },
  messages: { w: 780, h: 540, title: 'Messages' },
  settings: { w: 720, h: 520, title: 'System Settings' },
  about: { w: 300, h: 380, title: 'About This Mac' },
}

interface OSCtx {
  booted: boolean
  locked: boolean
  unlocking: boolean
  unlock: () => void
  lock: () => void
  finishBoot: () => void

  windows: WindowState[]
  activeId: string | null
  activeApp: AppId | null
  openApp: (app: AppId, payload?: unknown) => void
  closeWindow: (id: string) => void
  minimizeWindow: (id: string) => void
  restoreWindow: (id: string) => void
  toggleMaximize: (id: string) => void
  focusWindow: (id: string) => void
  setBounds: (id: string, b: Bounds) => void
  setTitle: (id: string, t: string) => void
  launching: Set<AppId>

  prefs: Prefs
  setPrefs: (p: Partial<Prefs>) => void
  dark: boolean

  spotlight: boolean
  setSpotlight: (v: boolean | ((s: boolean) => boolean)) => void
  ccOpen: boolean
  setCcOpen: (v: boolean | ((s: boolean) => boolean)) => void
  ncOpen: boolean
  setNcOpen: (v: boolean | ((s: boolean) => boolean)) => void

  brightness: number
  setBrightness: (v: number) => void
  volume: number
  setVolume: (v: number) => void
  wifi: boolean; bt: boolean; airdrop: boolean; focus: boolean
  setWifi: (v: boolean) => void; setBt: (v: boolean) => void; setAirdrop: (v: boolean) => void; setFocus: (v: boolean) => void
}

const Ctx = createContext<OSCtx | null>(null)

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem('macos27-prefs')
    if (raw) return { theme: 'dark', wallpaper: 'aurora', dockSize: 54, dockMag: true, ...JSON.parse(raw) }
  } catch { /* ignore */ }
  return { theme: 'dark', wallpaper: 'aurora', dockSize: 54, dockMag: true }
}

let zCounter = 10
let winCounter = 0

export function OSProvider({ children }: { children: ReactNode }) {
  const [booted, setBooted] = useState(false)
  const [locked, setLocked] = useState(true)
  const [unlocking, setUnlocking] = useState(false)
  const [windows, setWindows] = useState<WindowState[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [prefs, setPrefsState] = useState<Prefs>(loadPrefs)
  const [spotlight, setSpotlight] = useState(false)
  const [ccOpen, setCcOpen] = useState(false)
  const [ncOpen, setNcOpen] = useState(false)
  const [brightness, setBrightness] = useState(100)
  const [volume, setVolume] = useState(60)
  const [wifi, setWifi] = useState(true)
  const [bt, setBt] = useState(true)
  const [airdrop, setAirdrop] = useState(false)
  const [focus, setFocus] = useState(false)
  const [launching, setLaunching] = useState<Set<AppId>>(new Set())
  const cascade = useRef(0)

  // resolve theme
  const [sysDark, setSysDark] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const fn = (e: MediaQueryListEvent) => setSysDark(e.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])
  const dark = prefs.theme === 'dark' || (prefs.theme === 'auto' && sysDark)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  const setPrefs = useCallback((p: Partial<Prefs>) => {
    setPrefsState(prev => {
      const next = { ...prev, ...p }
      try { localStorage.setItem('macos27-prefs', JSON.stringify(next)) } catch { /* ignore */ }
      return next
    })
  }, [])

  const openApp = useCallback((app: AppId, payload?: unknown) => {
    setLaunching(s => new Set(s).add(app))
    setTimeout(() => setLaunching(s => { const n = new Set(s); n.delete(app); return n }), 1400)
    setWindows(prev => {
      // single-instance apps: focus existing
      const existing = prev.find(w => w.appId === app && app !== 'finder' && app !== 'safari' && app !== 'terminal' && app !== 'notes')
      if (existing) {
        setActiveId(existing.id)
        return prev.map(w => w.id === existing.id ? { ...w, minimized: false, z: ++zCounter } : w)
      }
      const d = APP_DEFAULTS[app]
      const off = (cascade.current++ % 6) * 28
      const vw = window.innerWidth, vh = window.innerHeight
      const w = Math.min(d.w, vw - 40), h = Math.min(d.h, vh - 90)
      const win: WindowState = {
        id: `w${++winCounter}`, appId: app, title: d.title,
        x: Math.max(12, (vw - w) / 2 + off - 60), y: Math.max(34, (vh - h) / 2.4 + off - 20),
        w, h, z: ++zCounter, minimized: false, maximized: false, payload,
      }
      setActiveId(win.id)
      return [...prev, win]
    })
  }, [])

  const windowsRef = useRef<WindowState[]>([])
  windowsRef.current = windows

  const closeWindow = useCallback((id: string) => {
    const next = windowsRef.current.filter(w => w.id !== id)
    setWindows(next)
    setActiveId(cur => {
      if (cur !== id) return cur
      const top = next.filter(w => !w.minimized).sort((a, b) => b.z - a.z)[0]
      return top ? top.id : null
    })
  }, [])

  const minimizeWindow = useCallback((id: string) => {
    const next = windowsRef.current.map(w => w.id === id ? { ...w, minimized: true } : w)
    setWindows(next)
    setActiveId(cur => {
      if (cur !== id) return cur
      const top = next.filter(w => !w.minimized && w.id !== id).sort((a, b) => b.z - a.z)[0]
      return top ? top.id : null
    })
  }, [])

  const restoreWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, minimized: false, z: ++zCounter } : w))
    setActiveId(id)
  }, [])

  const toggleMaximize = useCallback((id: string) => {
    setWindows(prev => prev.map(w => {
      if (w.id !== id) return w
      if (w.maximized) {
        return { ...w, maximized: false, ...(w.prev ?? { x: 80, y: 60, w: 880, h: 540 }) }
      }
      return { ...w, maximized: true, prev: { x: w.x, y: w.y, w: w.w, h: w.h }, x: 8, y: 34, w: window.innerWidth - 16, h: window.innerHeight - 34 - 96 }
    }))
  }, [])

  const focusWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, z: ++zCounter } : w))
    setActiveId(id)
  }, [])

  const setBounds = useCallback((id: string, b: Bounds) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, ...b } : w))
  }, [])

  const setTitle = useCallback((id: string, t: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, title: t } : w))
  }, [])

  const unlock = useCallback(() => {
    if (unlocking) return
    setUnlocking(true)
    setTimeout(() => { setLocked(false); setUnlocking(false) }, 560)
  }, [unlocking])

  const lock = useCallback(() => { setCcOpen(false); setNcOpen(false); setSpotlight(false); setLocked(true) }, [])
  const finishBoot = useCallback(() => setBooted(true), [])

  const activeApp = useMemo(() => {
    const w = windows.find(w => w.id === activeId)
    return w ? w.appId : null
  }, [windows, activeId])

  const value: OSCtx = {
    booted, locked, unlocking, unlock, lock, finishBoot,
    windows, activeId, activeApp, openApp, closeWindow, minimizeWindow, restoreWindow,
    toggleMaximize, focusWindow, setBounds, setTitle, launching,
    prefs, setPrefs, dark,
    spotlight, setSpotlight, ccOpen, setCcOpen, ncOpen, setNcOpen,
    brightness, setBrightness, volume, setVolume,
    wifi, bt, airdrop, focus, setWifi, setBt, setAirdrop, setFocus,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useOS(): OSCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useOS outside provider')
  return c
}

export function wallpaperCls(id: string): string {
  return WALLPAPERS.find(w => w.id === id)?.cls ?? 'wp-aurora'
}

export function themeLabel(t: ThemeMode): string {
  return t === 'light' ? 'Light' : t === 'dark' ? 'Dark' : 'Auto'
}
