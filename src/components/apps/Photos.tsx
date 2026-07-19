import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react'
import type { AppProps } from '@/lib/apps'

interface Photo { id: number; title: string; date: string; bg: string; emoji: string }

const GRADS = [
  ['linear-gradient(160deg,#667eea,#764ba2)', '🏔️', 'Twilight Peaks'],
  ['linear-gradient(160deg,#0ea5b7,#1e3a8a)', '🌊', 'Deep Current'],
  ['linear-gradient(160deg,#f59e0b,#ef4444)', '🌅', 'Ember Sky'],
  ['linear-gradient(160deg,#34d399,#065f46)', '🌲', 'Evergreen'],
  ['linear-gradient(160deg,#a855f7,#ec4899)', '🌸', 'Neon Bloom'],
  ['linear-gradient(160deg,#fbbf24,#b45309)', '🏜️', 'Dune Light'],
  ['linear-gradient(160deg,#38bdf8,#6366f1)', '🧊', 'Glacier'],
  ['linear-gradient(160deg,#fb7185,#7c3aed)', '🎆', 'Afterglow'],
  ['linear-gradient(160deg,#4ade80,#0ea5b7)', '🏞️', 'Valley Mist'],
  ['linear-gradient(160deg,#1e293b,#64748b)', '🌃', 'City Sleep'],
  ['linear-gradient(160deg,#f472b6,#fbbf24)', '🍑', 'Peach Horizon'],
  ['linear-gradient(160deg,#22d3ee,#a3e635)', '🌿', 'Lagoon'],
]

const PHOTOS: Photo[] = Array.from({ length: 24 }).map((_, i) => {
  const [bg, emoji, title] = GRADS[i % GRADS.length]
  const d = new Date(Date.now() - i * 86400000 * 9)
  return { id: i, title: `${title} ${Math.floor(i / GRADS.length) + 1}`, date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), bg, emoji }
})

const FAV_KEY = 'macos27-fav-photos'

export default function Photos(_props: AppProps) {
  const [seg, setSeg] = useState<'Years' | 'Months' | 'Days' | 'All'>('All')
  const [open, setOpen] = useState<number | null>(null)
  const [favs, setFavs] = useState<Set<number>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) ?? '[]') as number[]) } catch { return new Set() }
  })

  useEffect(() => { try { localStorage.setItem(FAV_KEY, JSON.stringify([...favs])) } catch { /* ignore */ } }, [favs])

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen(o => o === null ? null : (o + 1) % PHOTOS.length)
      if (e.key === 'ArrowLeft') setOpen(o => o === null ? null : (o - 1 + PHOTOS.length) % PHOTOS.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const toggleFav = (id: number) => setFavs(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const current = open !== null ? PHOTOS[open] : null

  return (
    <div className="h-full flex flex-col text-os relative">
      <div className="flex items-center justify-center gap-1 py-2 flex-none">
        {(['Years', 'Months', 'Days', 'All'] as const).map(s => (
          <button key={s} onClick={() => setSeg(s)}
            className={`px-3 py-1 rounded-md text-[12px] ${seg === s ? 'bg-black/15 dark:bg-white/20 font-semibold' : 'text-os-dim hover:bg-black/5 dark:hover:bg-white/8'}`}>
            {s}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto os-scroll px-3 pb-3">
        {seg !== 'All' && (
          <div className="text-[13px] text-os-dim py-6 text-center">
            {seg} view groups photos automatically — showing all 24 items below.
          </div>
        )}
        <div className="grid gap-[3px]" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))' }}>
          {PHOTOS.map((p, i) => (
            <button key={p.id} onClick={() => setOpen(i)} className="photo-tile aspect-square rounded-md relative overflow-hidden"
              style={{ background: p.bg }}>
              <span className="absolute inset-0 flex items-center justify-center text-3xl" style={{ textShadow: '0 2px 10px rgba(0,0,0,.3)' }}>{p.emoji}</span>
              {favs.has(p.id) && <Heart size={12} className="absolute bottom-1.5 left-1.5 text-white" fill="white" />}
              <span className="absolute inset-x-0 bottom-0 h-6" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,.25))' }} />
            </button>
          ))}
        </div>
      </div>

      {/* full view */}
      {current && (
        <div className="absolute inset-0 z-30 flex flex-col anim-fade-in"
          style={{ backdropFilter: 'blur(40px) saturate(160%)', WebkitBackdropFilter: 'blur(40px) saturate(160%)', background: 'rgba(10,10,16,.55)' }}>
          <div className="flex items-center justify-between px-4 py-3 text-white/90">
            <div>
              <div className="text-[14px] font-semibold">{current.title}</div>
              <div className="text-[11px] text-white/60">{current.date}</div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggleFav(current.id)}
                className={`p-2 rounded-full glass-chip ${favs.has(current.id) ? 'text-[#ff453a]' : 'text-white/80'}`}>
                <Heart size={16} fill={favs.has(current.id) ? 'currentColor' : 'none'} />
              </button>
              <button onClick={() => setOpen(null)} className="p-2 rounded-full glass-chip text-white/80"><X size={16} /></button>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center gap-4 px-4 pb-6 min-h-0">
            <button onClick={() => setOpen(o => o === null ? o : (o - 1 + PHOTOS.length) % PHOTOS.length)} className="p-2 rounded-full glass-chip text-white/80 flex-none"><ChevronLeft size={18} /></button>
            <div className="h-full max-h-full aspect-square rounded-2xl flex items-center justify-center shadow-2xl"
              style={{ background: current.bg, maxWidth: '70%', boxShadow: '0 30px 80px rgba(0,0,0,.5)' }}>
              <span className="text-[120px]" style={{ textShadow: '0 4px 30px rgba(0,0,0,.35)' }}>{current.emoji}</span>
            </div>
            <button onClick={() => setOpen(o => o === null ? o : (o + 1) % PHOTOS.length)} className="p-2 rounded-full glass-chip text-white/80 flex-none"><ChevronRight size={18} /></button>
          </div>
        </div>
      )}
    </div>
  )
}
