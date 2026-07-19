import { useEffect, useState } from 'react'
import { useOS } from '@/lib/os-context'
import Wallpaper from './Wallpaper'
import MenuBar from './MenuBar'
import Dock from './Dock'
import WindowFrame from './WindowFrame'
import Spotlight from './Spotlight'
import ControlCenter from './ControlCenter'
import NotificationCenter from './NotificationCenter'
import { DriveIcon, DocIcon } from './icons/AppIcon'

interface CtxMenu { x: number; y: number }

export default function Desktop() {
  const os = useOS()
  const [ctx, setCtx] = useState<CtxMenu | null>(null)

  // global shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.code === 'Space') {
        e.preventDefault()
        os.setSpotlight(v => !v)
      } else if (e.key === 'Escape' && !os.spotlight) {
        os.setCcOpen(false); os.setNcOpen(false)
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'q') {
        // allow default; nothing
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [os])

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      onContextMenu={e => { e.preventDefault(); setCtx({ x: e.clientX, y: e.clientY }) }}
      onClick={() => setCtx(null)}
    >
      <Wallpaper id={os.prefs.wallpaper} />

      {/* desktop icons (right side) */}
      <div className="absolute top-10 right-4 z-10 flex flex-col gap-5 items-end">
        <DesktopIcon label="Macintosh HD" onOpen={() => os.openApp('finder')}>
          <DriveIcon size={50} />
        </DesktopIcon>
        <DesktopIcon label="Welcome.txt" onOpen={() => os.openApp('notes', { fileName: 'Welcome.txt', fileContent: 'Welcome to macOS 27 — Liquid Glass, recreated entirely in the browser.\n\nTips:\n• Press Ctrl+Space for Spotlight\n• Right-click the desktop for options\n• Open Terminal and type `neofetch`\n• Hover the Dock for magnification\n• Drag window edges to resize' })}>
          <DocIcon size={46} />
        </DesktopIcon>
        <DesktopIcon label="Design Notes.txt" onOpen={() => os.openApp('notes', { fileName: 'Design Notes.txt', fileContent: 'Liquid Glass principles:\n\n1. Translucency reveals context.\n2. Specular highlights define edges.\n3. Depth comes from blur, not shadow alone.\n4. Motion should feel like physics, not robotics.' })}>
          <DocIcon size={46} />
        </DesktopIcon>
      </div>

      {/* windows */}
      {os.windows.map(w => <WindowFrame key={w.id} win={w} />)}

      {/* shell chrome */}
      <MenuBar />
      <ControlCenter />
      <NotificationCenter />
      <Spotlight />
      <Dock />

      {/* desktop context menu */}
      {ctx && (
        <div className="fixed z-[140] min-w-[220px] glass-menu rounded-xl p-1.5 anim-pop-in text-[13px]"
          style={{ left: Math.min(ctx.x, window.innerWidth - 240), top: Math.min(ctx.y, window.innerHeight - 260) }}
          onClick={e => e.stopPropagation()}>
          {[
            { label: 'New Folder', disabled: true },
            { label: 'Get Info', action: () => os.openApp('about') },
            { sep: true },
            { label: 'Change Wallpaper…', action: () => os.openApp('settings') },
            { label: os.dark ? 'Switch to Light Mode' : 'Switch to Dark Mode', action: () => os.setPrefs({ theme: os.dark ? 'light' : 'dark' }) },
            { sep: true },
            { label: 'Use Stacks', disabled: true },
            { label: 'Sort By', disabled: true },
            { sep: true },
            { label: 'About This Mac', action: () => os.openApp('about') },
          ].map((it, i) => 'sep' in it && it.sep ? (
            <div key={i} className="my-1 mx-2 h-px bg-black/10 dark:bg-white/15" />
          ) : (
            <button key={i} disabled={it.disabled}
              onClick={() => { it.action?.(); setCtx(null) }}
              className={`w-full px-2.5 py-1 rounded-md text-left ${it.disabled ? 'text-os-dim opacity-60' : 'text-os hover:bg-[#0a84ff] hover:text-white'}`}>
              {it.label}
            </button>
          ))}
        </div>
      )}

      {/* brightness dimmer */}
      {os.brightness < 100 && (
        <div className="absolute inset-0 z-[85] pointer-events-none bg-black transition-opacity duration-200"
          style={{ opacity: (100 - os.brightness) / 130 }} />
      )}
    </div>
  )
}

function DesktopIcon({ children, label, onOpen }: { children: React.ReactNode; label: string; onOpen: () => void }) {
  const [sel, setSel] = useState(false)
  return (
    <button
      onClick={e => { e.stopPropagation(); setSel(true) }}
      onDoubleClick={onOpen}
      onBlur={() => setSel(false)}
      className="flex flex-col items-center gap-1 w-24 group"
    >
      <span className={`p-1 rounded-lg ${sel ? 'bg-white/20' : ''}`}>{children}</span>
      <span className={`text-[11px] text-white text-center leading-tight px-1.5 py-0.5 rounded ${sel ? 'bg-[#0a84ff]' : ''}`}
        style={{ textShadow: sel ? 'none' : '0 1px 4px rgba(0,0,0,.7)' }}>
        {label}
      </span>
    </button>
  )
}
