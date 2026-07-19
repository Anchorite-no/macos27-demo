import { useEffect, useRef } from 'react'
import { Bluetooth, Moon, Radio, Volume2, Wifi, Sun } from 'lucide-react'
import { useOS } from '@/lib/os-context'

function ToggleCard({ icon, label, state, sub, onClick }: {
  icon: React.ReactNode; label: string; state: boolean; sub: string; onClick: () => void
}) {
  return (
    <button onClick={onClick} className="glass-chip rounded-2xl p-2.5 flex items-center gap-2.5 text-left transition-transform active:scale-95 w-full">
      <span className={`w-8 h-8 rounded-full flex items-center justify-center flex-none transition-colors ${state ? 'bg-[#0a84ff] text-white' : 'bg-black/20 dark:bg-white/15 text-os'}`}>
        {icon}
      </span>
      <span className="min-w-0">
        <div className="text-[12px] font-medium text-os leading-tight">{label}</div>
        <div className="text-[11px] text-os-dim leading-tight truncate">{state ? sub : 'Off'}</div>
      </span>
    </button>
  )
}

export default function ControlCenter() {
  const os = useOS()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!os.ccOpen) return
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) os.setCcOpen(false)
    }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') os.setCcOpen(false) }
    window.addEventListener('mousedown', close)
    window.addEventListener('keydown', esc)
    return () => { window.removeEventListener('mousedown', close); window.removeEventListener('keydown', esc) }
  }, [os])

  if (!os.ccOpen) return null

  return (
    <div ref={ref} className="absolute top-9 right-2 z-[110] w-[320px] glass-strong rounded-3xl p-3 anim-pop-in origin-top-right select-none">
      <div className="grid grid-cols-2 gap-2.5">
        <div className="glass-chip rounded-2xl p-2.5 col-span-1 row-span-2 grid grid-rows-2 gap-2.5">
          <ToggleCard icon={<Wifi size={15} />} label="Wi‑Fi" state={os.wifi} sub="HomeNet-5G" onClick={() => os.setWifi(!os.wifi)} />
          <ToggleCard icon={<Bluetooth size={15} />} label="Bluetooth" state={os.bt} sub="On" onClick={() => os.setBt(!os.bt)} />
          <ToggleCard icon={<Radio size={15} />} label="AirDrop" state={os.airdrop} sub="Contacts Only" onClick={() => os.setAirdrop(!os.airdrop)} />
        </div>
        <ToggleCard icon={<Moon size={15} />} label="Focus" state={os.focus} sub="Do Not Disturb" onClick={() => os.setFocus(!os.focus)} />
        <button onClick={() => os.setPrefs({ theme: os.dark ? 'light' : 'dark' })}
          className="glass-chip rounded-2xl p-2.5 flex items-center gap-2.5 text-left transition-transform active:scale-95">
          <span className="w-8 h-8 rounded-full flex items-center justify-center flex-none bg-black/20 dark:bg-white/15 text-os">
            <Sun size={15} />
          </span>
          <span>
            <div className="text-[12px] font-medium text-os leading-tight">Appearance</div>
            <div className="text-[11px] text-os-dim leading-tight">{os.dark ? 'Dark' : 'Light'}</div>
          </span>
        </button>
      </div>

      <div className="glass-chip rounded-2xl p-3 mt-2.5">
        <div className="text-[12px] font-medium text-os mb-1.5">Display</div>
        <input type="range" min={30} max={100} value={os.brightness}
          onChange={e => os.setBrightness(Number(e.target.value))}
          className="os-slider w-full" style={{ ['--fill' as string]: `${((os.brightness - 30) / 70) * 100}%` }} />
      </div>
      <div className="glass-chip rounded-2xl p-3 mt-2.5">
        <div className="text-[12px] font-medium text-os mb-1.5 flex items-center gap-1.5"><Volume2 size={13} /> Sound</div>
        <input type="range" min={0} max={100} value={os.volume}
          onChange={e => os.setVolume(Number(e.target.value))}
          className="os-slider w-full" style={{ ['--fill' as string]: `${os.volume}%` }} />
      </div>
    </div>
  )
}
