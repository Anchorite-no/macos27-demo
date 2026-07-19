import { useRef, useState } from 'react'
import { useOS } from '@/lib/os-context'
import { APP_META } from '@/lib/app-meta'
import AppIcon from './icons/AppIcon'

export default function Dock() {
  const os = useOS()
  const [mouseX, setMouseX] = useState<number | null>(null)
  const [tip, setTip] = useState<string | null>(null)
  const dockRef = useRef<HTMLDivElement>(null)

  const base = os.prefs.dockSize
  const mag = os.prefs.dockMag

  const runningApps = new Set(os.windows.map(w => w.appId))
  const minimized = os.windows.filter(w => w.minimized)

  const scaleFor = (el: HTMLElement | null): number => {
    if (!mag || mouseX === null || !el) return 1
    const rect = el.getBoundingClientRect()
    const center = rect.left + rect.width / 2
    const dist = Math.abs(mouseX - center)
    const range = base * 3.2
    if (dist > range) return 1
    const influence = Math.cos((dist / range) * Math.PI / 2)
    return 1 + 0.65 * influence
  }

  const docked = APP_META.filter(a => a.docked)

  return (
    <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-[90] select-none">
      <div
        ref={dockRef}
        className="glass rounded-[26px] px-2.5 py-2 flex items-end gap-1.5"
        style={{ borderRadius: Math.max(18, base * 0.42) }}
        onMouseMove={e => setMouseX(e.clientX)}
        onMouseLeave={() => { setMouseX(null); setTip(null) }}
      >
        {docked.map(app => (
          <DockIcon
            key={app.id}
            label={app.name}
            running={runningApps.has(app.id)}
            bouncing={os.launching.has(app.id)}
            base={base}
            scaleRef={scaleFor}
            onHover={setTip}
            tooltip={tip === app.name}
            onClick={() => {
              const existing = os.windows.filter(w => w.appId === app.id)
              const min = existing.find(w => w.minimized)
              if (min) os.restoreWindow(min.id)
              else if (existing.length > 0 && app.id !== 'finder' && app.id !== 'safari' && app.id !== 'terminal') {
                os.focusWindow(existing.sort((a, b) => b.z - a.z)[0].id)
              } else os.openApp(app.id)
            }}
          >
            <AppIcon app={app.id} size="100%" />
          </DockIcon>
        ))}

        <div className="self-stretch w-px mx-1 my-1 bg-black/15 dark:bg-white/20" />

        {minimized.map(w => (
          <DockIcon
            key={w.id}
            label={w.title}
            running={false}
            bouncing={false}
            base={base * 0.82}
            scaleRef={scaleFor}
            onHover={setTip}
            tooltip={tip === w.title}
            onClick={() => os.restoreWindow(w.id)}
          >
            <span className="w-full h-full rounded-md glass-chip flex items-center justify-center overflow-hidden p-[3px]">
              <span className="w-full h-full block" style={{ filter: 'saturate(.85)' }}>
                <AppIcon app={w.appId} size="100%" />
              </span>
            </span>
          </DockIcon>
        ))}

        <DockIcon
          label="Trash"
          running={false}
          bouncing={false}
          base={base}
          scaleRef={scaleFor}
          onHover={setTip}
          tooltip={tip === 'Trash'}
          onClick={() => {}}
        >
          <span className="w-full h-full block">
            <AppIcon app="trash" size="100%" />
          </span>
        </DockIcon>
      </div>
    </div>
  )
}

function DockIcon({ children, label, running, bouncing, base, scaleRef, tooltip, onHover, onClick }: {
  children: React.ReactNode
  label: string
  running: boolean
  bouncing: boolean
  base: number
  scaleRef: (el: HTMLElement | null) => number
  tooltip: boolean
  onHover: (s: string | null) => void
  onClick: () => void
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const scale = scaleRef(ref.current)
  const size = Math.round(base * scale)
  return (
    <div className="relative flex flex-col items-center" style={{ width: size, height: size, transition: 'width .08s, height .08s' }}>
      {tooltip && (
        <div className="dock-tip glass-menu rounded-lg px-2.5 py-1 text-[12px] text-os z-50">{label}</div>
      )}
      <button
        ref={ref}
        className={`w-full h-full ${bouncing ? 'anim-dock-bounce' : ''}`}
        style={{ transition: 'transform .1s' }}
        onMouseEnter={() => onHover(label)}
        onMouseLeave={() => onHover(null)}
        onClick={onClick}
      >
        {children}
      </button>
      <div className={`absolute -bottom-1 w-1 h-1 rounded-full bg-black/50 dark:bg-white/70 transition-opacity ${running ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  )
}
