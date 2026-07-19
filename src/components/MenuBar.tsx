import { useEffect, useRef, useState } from 'react'
import { Battery, ChevronRight, Search, SlidersHorizontal, Wifi, WifiOff } from 'lucide-react'
import { useOS } from '@/lib/os-context'
import type { AppId } from '@/lib/os-types'
import AppleLogo from './icons/AppleLogo'

interface MenuItem {
  label?: string
  shortcut?: string
  disabled?: boolean
  checked?: boolean
  submenu?: MenuItem[]
  action?: () => void
  sep?: boolean
}

function useClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 5000)
    return () => clearInterval(t)
  }, [])
  return now
}

export default function MenuBar() {
  const os = useOS()
  const now = useClock()
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!openMenu) return
    const close = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpenMenu(null)
    }
    window.addEventListener('mousedown', close)
    return () => window.removeEventListener('mousedown', close)
  }, [openMenu])

  const appName = os.activeApp ? appLabel(os.activeApp) : 'Finder'
  const activeWin = os.windows.find(w => w.id === os.activeId)

  const appleMenu: MenuItem[] = [
    { label: 'About This Mac', action: () => os.openApp('about') },
    { sep: true },
    { label: 'System Settings…', action: () => os.openApp('settings') },
    { label: 'App Store…', disabled: true },
    { sep: true },
    { label: 'Recent Items', disabled: true },
    { sep: true },
    { label: 'Force Quit…', shortcut: '⌥⌘⎋', disabled: true },
    { sep: true },
    { label: 'Sleep', action: () => os.lock() },
    { label: 'Restart…', action: () => window.location.reload() },
    { label: 'Shut Down…', action: () => window.location.reload() },
    { sep: true },
    { label: 'Lock Screen', shortcut: '⌃⌘Q', action: () => os.lock() },
  ]

  const appMenus: Record<string, MenuItem[]> = {
    [appName]: [
      { label: `About ${appName}`, action: () => os.openApp('about') },
      { sep: true },
      { label: 'Settings…', shortcut: '⌘,', action: () => os.openApp('settings') },
      { sep: true },
      { label: `Hide ${appName}`, shortcut: '⌘H', disabled: true },
      { label: 'Hide Others', shortcut: '⌥⌘H', disabled: true },
      { sep: true },
      { label: `Quit ${appName}`, shortcut: '⌘Q', action: () => activeWin && os.closeWindow(activeWin.id), disabled: !activeWin },
    ],
    File: [
      { label: 'New Window', shortcut: '⌘N', action: () => os.openApp(os.activeApp ?? 'finder') },
      { label: 'New Tab', shortcut: '⌘T', disabled: true },
      { sep: true },
      { label: 'Open…', shortcut: '⌘O', disabled: true },
      { sep: true },
      { label: 'Close Window', shortcut: '⌘W', action: () => activeWin && os.closeWindow(activeWin.id), disabled: !activeWin },
      { label: 'Get Info', shortcut: '⌘I', action: () => os.openApp('about') },
    ],
    Edit: [
      { label: 'Undo', shortcut: '⌘Z', disabled: true },
      { label: 'Redo', shortcut: '⇧⌘Z', disabled: true },
      { sep: true },
      { label: 'Cut', shortcut: '⌘X', disabled: true },
      { label: 'Copy', shortcut: '⌘C', disabled: true },
      { label: 'Paste', shortcut: '⌘V', disabled: true },
      { label: 'Select All', shortcut: '⌘A', disabled: true },
      { sep: true },
      { label: 'Emoji & Symbols', shortcut: '⌃⌘Space', disabled: true },
    ],
    View: [
      { label: 'as Icons', shortcut: '⌘1', disabled: true },
      { label: 'as List', shortcut: '⌘2', disabled: true },
      { sep: true },
      { label: 'Show Toolbar', disabled: true },
      { label: 'Customize Toolbar…', disabled: true },
      { sep: true },
      { label: activeWin?.maximized ? 'Exit Full Size' : 'Enter Full Size', shortcut: '⌃⌘F', action: () => activeWin && os.toggleMaximize(activeWin.id), disabled: !activeWin },
    ],
    Window: [
      { label: 'Minimize', shortcut: '⌘M', action: () => activeWin && os.minimizeWindow(activeWin.id), disabled: !activeWin },
      { label: 'Zoom', action: () => activeWin && os.toggleMaximize(activeWin.id), disabled: !activeWin },
      { sep: true },
      ...os.windows.filter(w => !w.minimized).map(w => ({
        label: w.title, checked: w.id === os.activeId,
        action: () => os.focusWindow(w.id),
      })),
      ...(os.windows.some(w => w.minimized) ? [{ sep: true } as MenuItem] : []),
      ...os.windows.filter(w => w.minimized).map(w => ({
        label: w.title, action: () => os.restoreWindow(w.id),
      })),
    ],
    Help: [
      { label: `${appName} Help`, disabled: true },
      { sep: true },
      { label: 'About macOS 27', action: () => os.openApp('about') },
    ],
  }

  const toggle = (name: string) => setOpenMenu(m => (m === name ? null : name))
  const hover = (name: string) => { if (openMenu && openMenu !== name) setOpenMenu(name) }

  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

  return (
    <div ref={barRef} className="absolute top-0 left-0 right-0 h-8 z-[100] glass-menu flex items-center px-3 gap-1 text-[13px] text-os select-none"
      style={{ borderLeft: 'none', borderRight: 'none', borderTop: 'none' }}>
      <MenuButton name="apple" open={openMenu} onToggle={toggle} onHover={hover}
        label={<AppleLogo size={15} className="-mt-0.5" />} items={appleMenu} bold />
      {Object.entries(appMenus).map(([name, items]) => (
        <MenuButton key={name} name={name} open={openMenu} onToggle={toggle} onHover={hover}
          label={<span className={name === appName ? 'font-bold' : ''}>{name}</span>} items={items} />
      ))}

      <div className="flex-1" />

      <button className="px-2 py-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors" title="Battery">
        <Battery size={17} strokeWidth={1.5} />
      </button>
      <button className="px-2 py-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors" title={os.wifi ? 'Wi‑Fi: Connected' : 'Wi‑Fi: Off'}
        onClick={() => os.setWifi(!os.wifi)}>
        {os.wifi ? <Wifi size={15} strokeWidth={1.5} /> : <WifiOff size={15} strokeWidth={1.5} />}
      </button>
      <button className={`px-2 py-0.5 rounded transition-colors ${os.ccOpen ? 'bg-black/15 dark:bg-white/20' : 'hover:bg-black/10 dark:hover:bg-white/10'}`}
        title="Control Center" onClick={() => { os.setCcOpen(v => !v); os.setNcOpen(false) }}>
        <SlidersHorizontal size={14} strokeWidth={1.5} />
      </button>
      <button className="px-2 py-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors" title="Spotlight (Ctrl+Space)"
        onClick={() => os.setSpotlight(v => !v)}>
        <Search size={14} strokeWidth={1.5} />
      </button>
      <button className={`pl-2 pr-1 py-0.5 rounded transition-colors ${os.ncOpen ? 'bg-black/15 dark:bg-white/20' : 'hover:bg-black/10 dark:hover:bg-white/10'}`}
        style={{ fontVariantNumeric: 'tabular-nums' }}
        onClick={() => { os.setNcOpen(v => !v); os.setCcOpen(false) }}>
        {dateStr} {timeStr}
      </button>
    </div>
  )
}

function MenuButton({ name, label, items, open, onToggle, onHover, bold }: {
  name: string
  label: React.ReactNode
  items: MenuItem[]
  open: string | null
  onToggle: (n: string) => void
  onHover: (n: string) => void
  bold?: boolean
}) {
  const isOpen = open === name
  return (
    <div className="relative">
      <button
        className={`px-2.5 py-0.5 rounded transition-colors ${isOpen ? 'bg-black/15 dark:bg-white/20' : 'hover:bg-black/10 dark:hover:bg-white/10'} ${bold ? 'font-semibold' : ''}`}
        onClick={() => onToggle(name)}
        onMouseEnter={() => onHover(name)}
      >
        {label}
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 min-w-[230px] glass-menu rounded-xl p-1.5 anim-pop-in origin-top-left"
          onMouseLeave={() => { /* keep open until click elsewhere */ }}>
          {items.map((it, i) => it.sep ? (
            <div key={i} className="my-1 mx-2 h-px bg-black/10 dark:bg-white/15" />
          ) : (
            <button key={i}
              disabled={it.disabled}
              onClick={() => { if (!it.disabled && it.action) { it.action(); onToggle(name) } }}
              className={`w-full flex items-center px-2.5 py-1 rounded-md text-left text-[13px]
                ${it.disabled ? 'text-os-dim opacity-60 cursor-default' : 'text-os hover:bg-[#0a84ff] hover:text-white'}`}>
              <span className="w-4 text-xs">{it.checked ? '✓' : ''}</span>
              <span className="flex-1">{it.label}</span>
              {it.submenu && <ChevronRight size={13} />}
              {it.shortcut && <span className="text-xs opacity-60 ml-4 tracking-wide">{it.shortcut}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function appLabel(app: AppId): string {
  const map: Record<AppId, string> = {
    finder: 'Finder', safari: 'Safari', notes: 'Notes', calculator: 'Calculator',
    calendar: 'Calendar', music: 'Music', photos: 'Photos', terminal: 'Terminal',
    messages: 'Messages', settings: 'System Settings', about: 'About This Mac',
  }
  return map[app]
}
