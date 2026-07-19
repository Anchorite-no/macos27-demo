import { useEffect, useRef, useState } from 'react'
import { Forward, Heart, ListMusic, Pause, Play, Rewind, Search, Shuffle, User, Disc3, Volume2 } from 'lucide-react'
import { useOS } from '@/lib/os-context'
import type { AppProps } from '@/lib/apps'

interface Song { id: number; title: string; artist: string; album: string; dur: number; grad: string; emoji: string }

const LIBRARY: Song[] = [
  { id: 1, title: 'Prism Dawn', artist: 'Aurora Fields', album: 'Refractions', dur: 214, grad: 'linear-gradient(135deg,#667eea,#764ba2)', emoji: '🌅' },
  { id: 2, title: 'Glasshouse', artist: 'Specular', album: 'Rim Light', dur: 187, grad: 'linear-gradient(135deg,#0ea5b7,#1e3a8a)', emoji: '🪟' },
  { id: 3, title: 'Neon Tides', artist: 'Cyan Dreams', album: 'Refractions', dur: 243, grad: 'linear-gradient(135deg,#06b6d4,#8b5cf6)', emoji: '🌊' },
  { id: 4, title: 'Violet Hour', artist: 'Aurora Fields', album: 'Dusk Studies', dur: 201, grad: 'linear-gradient(135deg,#a855f7,#ec4899)', emoji: '🌆' },
  { id: 5, title: 'Saturation 180', artist: 'The Backdrops', album: 'Blur Theory', dur: 176, grad: 'linear-gradient(135deg,#f59e0b,#ef4444)', emoji: '🎛️' },
  { id: 6, title: 'Translucency', artist: 'Specular', album: 'Rim Light', dur: 229, grad: 'linear-gradient(135deg,#64748b,#0f172a)', emoji: '💎' },
  { id: 7, title: 'Solar Dunes', artist: 'Desert Bloom', album: 'Golden Hour', dur: 198, grad: 'linear-gradient(135deg,#fb923c,#f43f5e)', emoji: '🏜️' },
  { id: 8, title: 'Midnight Render', artist: 'Cyan Dreams', album: 'Night Shift', dur: 265, grad: 'linear-gradient(135deg,#1e293b,#6366f1)', emoji: '🌌' },
  { id: 9, title: 'Soft Shadows', artist: 'The Backdrops', album: 'Blur Theory', dur: 183, grad: 'linear-gradient(135deg,#94a3b8,#334155)', emoji: '☁️' },
  { id: 10, title: 'Corner Radius', artist: 'Bezier', album: 'Continuous Curves', dur: 221, grad: 'linear-gradient(135deg,#34d399,#0d9488)', emoji: '📐' },
  { id: 11, title: 'Specular Rim', artist: 'Bezier', album: 'Continuous Curves', dur: 194, grad: 'linear-gradient(135deg,#f472b6,#a21caf)', emoji: '✨' },
  { id: 12, title: 'Aurora Drift', artist: 'Aurora Fields', album: 'Dusk Studies', dur: 252, grad: 'linear-gradient(135deg,#2dd4bf,#7c3aed)', emoji: '🌠' },
]

function fmt(s: number): string {
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

export default function Music(_props: AppProps) {
  const os = useOS()
  const [section, setSection] = useState<'recent' | 'artists' | 'albums' | 'songs'>('songs')
  const [current, setCurrent] = useState<Song | null>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [liked, setLiked] = useState<Set<number>>(new Set())
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (playing && current) {
      timer.current = setInterval(() => {
        setProgress(p => {
          if (p + 1 >= current.dur) { next(); return 0 }
          return p + 1
        })
      }, 1000)
    }
    return () => { if (timer.current) clearInterval(timer.current) }
  }, [playing, current]) // eslint-disable-line react-hooks/exhaustive-deps

  const playSong = (s: Song) => { setCurrent(s); setProgress(0); setPlaying(true) }
  const next = () => {
    if (!current) return
    const i = LIBRARY.findIndex(s => s.id === current.id)
    playSong(LIBRARY[(i + 1) % LIBRARY.length])
  }
  const prev = () => {
    if (!current) return
    const i = LIBRARY.findIndex(s => s.id === current.id)
    playSong(LIBRARY[(i - 1 + LIBRARY.length) % LIBRARY.length])
  }
  const toggleLike = (id: number) => setLiked(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  const artists = [...new Set(LIBRARY.map(s => s.artist))]
  const albums = [...new Set(LIBRARY.map(s => s.album))]
  const shownSongs = LIBRARY

  return (
    <div className="h-full flex flex-col text-os">
      <div className="flex-1 flex min-h-0">
        {/* sidebar */}
        <div className="w-48 flex-none border-r border-black/10 dark:border-white/10 py-3 px-2" style={{ background: 'rgba(255,255,255,.05)' }}>
          <div className="px-2 mb-2 relative">
            <Search size={12} className="absolute left-4 top-1/2 -translate-y-1/2 text-os-dim" />
            <input placeholder="Search" className="w-full glass-chip rounded-md pl-7 pr-2 py-1 text-[12px] bg-transparent outline-none placeholder:text-os-dim" />
          </div>
          <div className="px-2 text-[11px] font-semibold text-os-dim mb-1">Library</div>
          {([
            ['recent', 'Recently Added', ListMusic],
            ['artists', 'Artists', User],
            ['albums', 'Albums', Disc3],
            ['songs', 'Songs', ListMusic],
          ] as const).map(([id, label, Icon]) => (
            <button key={id} onClick={() => setSection(id)}
              className={`w-full flex items-center gap-2 px-2 py-1 rounded-md text-[13px] ${section === id ? 'bg-[#e0245e]/20 text-[#e0245e]' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}>
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        {/* content */}
        <div className="flex-1 min-w-0 overflow-y-auto os-scroll p-4">
          <div className="text-[22px] font-bold mb-3 capitalize">{section === 'recent' ? 'Recently Added' : section}</div>
          {section === 'artists' ? (
            <div className="grid grid-cols-3 gap-4">
              {artists.map(a => (
                <div key={a} className="flex flex-col items-center gap-2">
                  <div className="w-24 h-24 rounded-full flex items-center justify-center text-3xl"
                    style={{ background: LIBRARY.find(s => s.artist === a)!.grad }}>{LIBRARY.find(s => s.artist === a)!.emoji}</div>
                  <div className="text-[13px] font-medium">{a}</div>
                </div>
              ))}
            </div>
          ) : section === 'albums' ? (
            <div className="grid grid-cols-4 gap-4">
              {albums.map(al => {
                const s = LIBRARY.find(x => x.album === al)!
                return (
                  <button key={al} onClick={() => playSong(s)} className="text-left group">
                    <div className="aspect-square rounded-xl flex items-center justify-center text-4xl shadow-lg group-hover:scale-[1.03] transition-transform"
                      style={{ background: s.grad }}>{s.emoji}</div>
                    <div className="text-[13px] font-medium mt-1.5 truncate">{al}</div>
                    <div className="text-[11px] text-os-dim truncate">{s.artist}</div>
                  </button>
                )
              })}
            </div>
          ) : (
            <div>
              {shownSongs.map((s, i) => (
                <div key={s.id}
                  onDoubleClick={() => playSong(s)}
                  className={`flex items-center gap-3 px-2 py-1.5 rounded-lg cursor-default group
                    ${current?.id === s.id ? 'bg-[#e0245e]/15' : 'hover:bg-black/5 dark:hover:bg-white/8'}`}>
                  <span className="w-5 text-[12px] text-os-dim text-right">{i + 1}</span>
                  <button onClick={() => current?.id === s.id ? setPlaying(!playing) : playSong(s)}
                    className="w-9 h-9 rounded-md flex items-center justify-center text-lg flex-none relative"
                    style={{ background: s.grad }}>
                    <span className={current?.id === s.id && playing ? 'opacity-0' : 'group-hover:opacity-0'}>{s.emoji}</span>
                    <span className={`absolute inset-0 flex items-center justify-center text-white bg-black/30 rounded-md ${current?.id === s.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                      {current?.id === s.id && playing ? <Pause size={14} /> : <Play size={14} />}
                    </span>
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium truncate">{s.title}</div>
                    <div className="text-[11px] text-os-dim truncate">{s.artist} — {s.album}</div>
                  </div>
                  {current?.id === s.id && playing && <Equalizer />}
                  <button onClick={() => toggleLike(s.id)} className={`p-1 ${liked.has(s.id) ? 'text-[#e0245e]' : 'text-os-dim opacity-0 group-hover:opacity-100'}`}>
                    <Heart size={14} fill={liked.has(s.id) ? 'currentColor' : 'none'} />
                  </button>
                  <span className="text-[12px] text-os-dim w-10 text-right">{fmt(s.dur)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* player bar */}
      <div className="h-16 flex-none border-t border-black/10 dark:border-white/10 flex items-center gap-4 px-4 glass-chip" style={{ borderRadius: 0 }}>
        <div className="flex items-center gap-2 w-44">
          {current && <div className="w-10 h-10 rounded-md flex items-center justify-center text-lg flex-none" style={{ background: current.grad }}>{current.emoji}</div>}
          <div className="min-w-0">
            <div className="text-[12px] font-medium truncate">{current?.title ?? 'Not Playing'}</div>
            <div className="text-[11px] text-os-dim truncate">{current?.artist ?? '—'}</div>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center gap-1 max-w-md mx-auto">
          <div className="flex items-center gap-4">
            <button className="text-os-dim hover:text-os"><Shuffle size={13} /></button>
            <button onClick={prev} className="hover:text-os text-os-dim"><Rewind size={17} fill="currentColor" /></button>
            <button onClick={() => current ? setPlaying(!playing) : playSong(LIBRARY[0])}
              className="w-8 h-8 rounded-full glass-chip flex items-center justify-center">
              {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="ml-0.5" />}
            </button>
            <button onClick={next} className="hover:text-os text-os-dim"><Forward size={17} fill="currentColor" /></button>
          </div>
          <div className="w-full flex items-center gap-2 text-[10px] text-os-dim">
            <span className="w-8 text-right">{fmt(progress)}</span>
            <div className="flex-1 h-1 rounded-full bg-black/15 dark:bg-white/15 cursor-pointer"
              onClick={e => {
                if (!current) return
                const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
                setProgress(Math.floor(((e.clientX - r.left) / r.width) * current.dur))
              }}>
              <div className="h-full rounded-full bg-black/40 dark:bg-white/50" style={{ width: current ? `${(progress / current.dur) * 100}%` : '0%' }} />
            </div>
            <span className="w-8">{current ? fmt(current.dur) : '0:00'}</span>
          </div>
        </div>
        <div className="w-44 flex items-center gap-2 justify-end">
          <Volume2 size={14} className="text-os-dim" />
          <input type="range" min={0} max={100} value={os.volume} onChange={e => os.setVolume(Number(e.target.value))}
            className="os-slider w-24" style={{ ['--fill' as string]: `${os.volume}%` }} />
        </div>
      </div>
    </div>
  )
}

function Equalizer() {
  return (
    <div className="flex items-end gap-[2px] h-3.5 w-4">
      <span className="w-[3px] bg-[#e0245e] rounded-sm" style={{ animation: 'eq1 .7s ease-in-out infinite' }} />
      <span className="w-[3px] bg-[#e0245e] rounded-sm" style={{ animation: 'eq2 .9s ease-in-out infinite' }} />
      <span className="w-[3px] bg-[#e0245e] rounded-sm" style={{ animation: 'eq3 .8s ease-in-out infinite' }} />
    </div>
  )
}
