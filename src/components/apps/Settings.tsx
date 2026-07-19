import { useState } from 'react'
import { Dock, Info, Palette, Search, Volume2 } from 'lucide-react'
import { useOS, WALLPAPERS, themeLabel } from '@/lib/os-context'
import AppleLogo from '@/components/icons/AppleLogo'
import type { AppProps } from '@/lib/apps'

type Pane = 'appearance' | 'wallpaper' | 'dock' | 'sound' | 'about'

const NAV: { id: Pane; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'appearance', label: 'Appearance', icon: <Palette size={15} />, color: '#5e5ce6' },
  { id: 'wallpaper', label: 'Wallpaper', icon: <AppleLogo size={13} />, color: '#30d158' },
  { id: 'dock', label: 'Desktop & Dock', icon: <Dock size={15} />, color: '#0a84ff' },
  { id: 'sound', label: 'Sound', icon: <Volume2 size={15} />, color: '#ff453a' },
  { id: 'about', label: 'About', icon: <Info size={15} />, color: '#8e8e96' },
]

export default function Settings(_props: AppProps) {
  const os = useOS()
  const [pane, setPane] = useState<Pane>('appearance')

  return (
    <div className="h-full flex text-os text-[13px]">
      {/* sidebar */}
      <div className="w-52 flex-none border-r border-black/10 dark:border-white/10 py-3 px-2" style={{ background: 'rgba(255,255,255,.05)' }}>
        <div className="px-2 mb-2 relative">
          <Search size={12} className="absolute left-4 top-1/2 -translate-y-1/2 text-os-dim" />
          <input placeholder="Search" className="w-full glass-chip rounded-md pl-7 pr-2 py-1 text-[12px] bg-transparent outline-none placeholder:text-os-dim" />
        </div>
        <div className="flex items-center gap-2.5 px-2 py-2 mb-2">
          <span className="w-9 h-9 rounded-full glass-strong flex items-center justify-center text-lg">🪐</span>
          <div>
            <div className="font-semibold text-[13px]">Kimi</div>
            <div className="text-[11px] text-os-dim">Apple Account</div>
          </div>
        </div>
        {NAV.map(n => (
          <button key={n.id} onClick={() => setPane(n.id)}
            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left ${pane === n.id ? 'bg-black/10 dark:bg-white/15 font-medium' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}>
            <span className="w-6 h-6 rounded-md flex items-center justify-center text-white flex-none" style={{ background: n.color }}>{n.icon}</span>
            {n.label}
          </button>
        ))}
      </div>

      {/* pane */}
      <div className="flex-1 min-w-0 overflow-y-auto os-scroll p-6">
        {pane === 'appearance' && (
          <div>
            <div className="text-[19px] font-bold mb-4">Appearance</div>
            <div className="flex gap-4">
              {(['light', 'dark', 'auto'] as const).map(mode => (
                <button key={mode} onClick={() => os.setPrefs({ theme: mode })} className="flex flex-col items-center gap-1.5">
                  <span className={`w-28 h-[72px] rounded-xl border-2 overflow-hidden transition-all ${os.prefs.theme === mode ? 'border-[#0a84ff] shadow-lg' : 'border-black/15 dark:border-white/15'}`}
                    style={{
                      background: mode === 'light'
                        ? 'linear-gradient(160deg,#f5f5f8 60%,#7dd3fc 60%)'
                        : mode === 'dark'
                          ? 'linear-gradient(160deg,#1c1c24 60%,#2d1b69 60%)'
                          : 'linear-gradient(105deg,#f5f5f8 50%,#1c1c24 50%)',
                    }}>
                    <span className="block w-full h-4" style={{ background: mode === 'dark' ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.7)', backdropFilter: 'blur(4px)' }} />
                  </span>
                  <span className="text-[12px]">{themeLabel(mode)}</span>
                </button>
              ))}
            </div>
            <div className="mt-6 glass-chip rounded-xl p-4 text-os-dim text-[12px]">
              Auto switches between Light and Dark based on your system's color scheme preference.
            </div>
          </div>
        )}

        {pane === 'wallpaper' && (
          <div>
            <div className="text-[19px] font-bold mb-4">Wallpaper</div>
            <div className="grid grid-cols-3 gap-3">
              {WALLPAPERS.map(w => (
                <button key={w.id} onClick={() => os.setPrefs({ wallpaper: w.id })} className="flex flex-col items-center gap-1.5 group">
                  <span className={`w-full aspect-video rounded-xl border-2 overflow-hidden relative transition-all ${os.prefs.wallpaper === w.id ? 'border-[#0a84ff] shadow-lg scale-[1.02]' : 'border-black/15 dark:border-white/15 group-hover:scale-[1.02]'}`}>
                    <span className={`absolute inset-0 ${w.cls}`} style={{ position: 'absolute' }}>
                      {Array.from({ length: w.blobs }).map((_, i) => <span key={i} className={`wp-blob b${i + 1}`} />)}
                    </span>
                  </span>
                  <span className="text-[12px]">{w.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {pane === 'dock' && (
          <div>
            <div className="text-[19px] font-bold mb-4">Desktop & Dock</div>
            <div className="space-y-4 max-w-sm">
              <div>
                <div className="flex justify-between mb-1.5"><span>Size</span><span className="text-os-dim">{os.prefs.dockSize}px</span></div>
                <input type="range" min={40} max={76} value={os.prefs.dockSize}
                  onChange={e => os.setPrefs({ dockSize: Number(e.target.value) })}
                  className="os-slider w-full" style={{ ['--fill' as string]: `${((os.prefs.dockSize - 40) / 36) * 100}%` }} />
                <div className="flex justify-between text-[11px] text-os-dim mt-1"><span>Small</span><span>Large</span></div>
              </div>
              <div className="flex items-center justify-between glass-chip rounded-xl p-3">
                <span>Magnification</span>
                <button className={`os-switch ${os.prefs.dockMag ? 'on' : ''}`} onClick={() => os.setPrefs({ dockMag: !os.prefs.dockMag })} />
              </div>
              <div className="glass-chip rounded-xl p-3 text-[12px] text-os-dim">
                Hover the Dock to preview magnification. The scale follows your cursor, just like the real thing.
              </div>
            </div>
          </div>
        )}

        {pane === 'sound' && (
          <div>
            <div className="text-[19px] font-bold mb-4">Sound</div>
            <div className="max-w-sm">
              <div className="flex justify-between mb-1.5"><span>Output volume</span><span className="text-os-dim">{os.volume}%</span></div>
              <input type="range" min={0} max={100} value={os.volume}
                onChange={e => os.setVolume(Number(e.target.value))}
                className="os-slider w-full" style={{ ['--fill' as string]: `${os.volume}%` }} />
              <div className="mt-4 glass-chip rounded-xl p-3 text-[12px] text-os-dim">
                This Mac simulates audio. The volume setting syncs with Control Center and Music.
              </div>
            </div>
          </div>
        )}

        {pane === 'about' && (
          <div>
            <div className="text-[19px] font-bold mb-4">About</div>
            <div className="flex items-center gap-4 glass-chip rounded-2xl p-4 max-w-sm">
              <span className="text-5xl">🖥️</span>
              <div>
                <div className="text-[16px] font-bold">macOS 27</div>
                <div className="text-[12px] text-os-dim">Version 27.0 (Build 26A100)</div>
                <div className="text-[12px] text-os-dim mt-1">Chip: Apple M5 Ultra (virtual)</div>
                <div className="text-[12px] text-os-dim">Memory: 128 GB</div>
              </div>
            </div>
            <div className="mt-3 text-[12px] text-os-dim max-w-sm">
              Recreated in the browser by Kimi K3 — React, TypeScript, Tailwind and a lot of blur().
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
