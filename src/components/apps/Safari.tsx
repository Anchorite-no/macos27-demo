import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Globe, Plus, RotateCw, Search, Shield, X } from 'lucide-react'
import type { AppProps } from '@/lib/apps'

interface Tab { id: number; url: string; title: string; loading: number }

const SITES: Record<string, { title: string; render: () => React.ReactNode }> = {
  'apple.com': {
    title: 'Apple',
    render: () => (
      <div className="min-h-full bg-white text-black">
        <div className="flex items-center justify-center gap-8 py-3 text-[12px] text-neutral-700 border-b border-neutral-200">
          <span className="text-[15px]"></span><span>Store</span><span>Mac</span><span>iPad</span><span>iPhone</span><span>Watch</span><span>Vision</span><span>AirPods</span><span>Support</span>
        </div>
        <div className="text-center pt-14 pb-10 px-6">
          <div className="text-5xl font-bold tracking-tight">MacBook Pro</div>
          <div className="text-xl mt-2 text-neutral-600">Mind-blowing. Head-turning.</div>
          <div className="mt-4 flex justify-center gap-5 text-[#0066cc] text-[15px]">
            <span className="cursor-pointer hover:underline">Learn more &gt;</span>
            <span className="cursor-pointer hover:underline">Buy &gt;</span>
          </div>
          <div className="mx-auto mt-8 w-[520px] max-w-full h-[300px] rounded-3xl"
            style={{ background: 'linear-gradient(135deg,#1a1b4b,#7c3aed 40%,#0ea5b7 80%)', boxShadow: '0 30px 80px rgba(80,40,180,.35)' }} />
        </div>
        <div className="grid grid-cols-2 gap-3 max-w-3xl mx-auto pb-12 px-4">
          {['iPhone 18 Pro', 'Apple Watch Ultra', 'Vision Pro 2', 'AirPods Max'].map(p => (
            <div key={p} className="rounded-2xl bg-neutral-100 h-44 flex items-center justify-center text-neutral-500 font-medium">{p}</div>
          ))}
        </div>
      </div>
    ),
  },
  'wikipedia.org': {
    title: 'Liquid Glass — Wikipedia',
    render: () => (
      <div className="min-h-full bg-white text-black p-8 max-w-2xl">
        <div className="text-[28px] font-serif border-b border-neutral-300 pb-1">Liquid Glass</div>
        <div className="text-[12px] text-neutral-500 mt-1">From Wikipedia, the free encyclopedia</div>
        <p className="mt-4 text-[14px] leading-6">
          <b>Liquid Glass</b> is a design language introduced by Apple in 2025. It replaces opaque interface
          chrome with a translucent material that behaves like physical glass: it blurs and refracts content
          behind it, picks up ambient color, and shows specular highlights along its edges.
        </p>
        <div className="text-[18px] font-serif mt-6 border-b border-neutral-300">Characteristics</div>
        <ul className="list-disc pl-6 mt-2 text-[14px] leading-7">
          <li>Real-time background blur with high saturation</li>
          <li>Thin bright rim highlights that respond to light</li>
          <li>Large continuous corner radii</li>
          <li>Depth conveyed by material, not by heavy shadows</li>
        </ul>
        <div className="text-[18px] font-serif mt-6 border-b border-neutral-300">Reception</div>
        <p className="mt-2 text-[14px] leading-6">
          Critics praised the coherence of the material while debating legibility in bright environments.
          Independent recreations appeared on the web within weeks — including one built entirely in a
          browser by an AI assistant.
        </p>
      </div>
    ),
  },
  'news.com': {
    title: 'The Glass Times',
    render: () => (
      <div className="min-h-full bg-[#faf9f7] text-black p-8 max-w-2xl">
        <div className="text-[11px] tracking-[.25em] text-neutral-500">THE GLASS TIMES</div>
        <div className="text-3xl font-bold mt-1">Morning Edition</div>
        <div className="border-y border-neutral-300 py-1 mt-3 text-[12px] text-neutral-600 flex justify-between">
          <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span><span>☀ 26° Cupertino</span>
        </div>
        <div className="mt-6 space-y-6">
          {[
            ['Liquid Glass ships to millions', 'The translucent redesign reaches every device this morning. Early adopters report spending minutes just watching light refract through the Dock.'],
            ['Dock magnification declared "still delightful"', 'A decades-old interaction remains the most-loved detail of the desktop, according to a new usability study.'],
            ['Terminal neofetch output now 12% more beautiful', 'ASCII art enthusiasts celebrate as system profilers adopt gradient accent colors.'],
          ].map(([h, b]) => (
            <div key={h}>
              <div className="text-xl font-bold leading-snug">{h}</div>
              <p className="text-[14px] leading-6 text-neutral-700 mt-1">{b}</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
}

function resolveSite(input: string): string | null {
  const q = input.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
  for (const key of Object.keys(SITES)) if (q === key || q.includes(key.split('.')[0])) return key
  if (q.includes('liquid') || q.includes('glass') || q.includes('wiki')) return 'wikipedia.org'
  if (q.includes('news')) return 'news.com'
  return null
}

function CantFind({ url }: { url: string }) {
  return (
    <div className="min-h-full flex flex-col items-center justify-center text-center text-os gap-3 p-8">
      <Globe size={44} className="text-os-dim" />
      <div className="text-xl font-semibold">Safari Can't Find the Server</div>
      <div className="text-[13px] text-os-dim max-w-sm">
        Safari can't open the page “{url}” because the server can't be found.
        Try “apple.com”, “wikipedia.org”, or “news.com”.
      </div>
    </div>
  )
}

export default function Safari(_props: AppProps) {
  const [tabs, setTabs] = useState<Tab[]>([{ id: 1, url: 'apple.com', title: 'Apple', loading: 0 }])
  const [active, setActive] = useState(1)
  const [addr, setAddr] = useState('apple.com')
  const nextId = useRef(2)
  const tab = tabs.find(t => t.id === active) ?? tabs[0]

  useEffect(() => { setAddr(tab.url) }, [tab.url, active])

  const navigate = (input: string) => {
    const site = resolveSite(input)
    const url = site ?? input.trim()
    const title = site ? SITES[site].title : url
    setTabs(ts => ts.map(t => t.id === active ? { ...t, url, title, loading: 1 } : t))
    // fake loading progress
    let p = 0
    const tick = () => {
      p += 18 + Math.random() * 30
      setTabs(ts => ts.map(t => t.id === active ? { ...t, loading: p >= 100 ? 0 : p } : t))
      if (p < 100) setTimeout(tick, 120)
    }
    setTimeout(tick, 120)
  }

  const newTab = () => {
    const id = nextId.current++
    setTabs(ts => [...ts, { id, url: 'apple.com', title: 'Apple', loading: 0 }])
    setActive(id)
  }
  const closeTab = (id: number) => {
    setTabs(ts => {
      const next = ts.filter(t => t.id !== id)
      if (next.length === 0) return ts // keep at least one
      if (id === active) setActive(next[next.length - 1].id)
      return next
    })
  }

  const site = SITES[tab.url]
  const content = useMemo(() => (site ? site.render() : <CantFind url={tab.url} />), [tab.url]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="h-full flex flex-col text-os">
      {/* tab bar */}
      <div className="flex items-end gap-1 px-3 pt-1.5 h-9 flex-none">
        <div className="flex-1 flex items-end gap-1 overflow-x-auto os-scroll">
          {tabs.map(t => (
            <div key={t.id}
              onClick={() => setActive(t.id)}
              className={`group flex items-center gap-1.5 px-3 h-7 rounded-t-lg min-w-[120px] max-w-[180px] cursor-default text-[12px]
                ${t.id === active ? 'glass-chip' : 'hover:bg-black/5 dark:hover:bg-white/8 text-os-dim'}`}>
              <span className="flex-1 truncate">{t.title}</span>
              {tabs.length > 1 && (
                <button onClick={e => { e.stopPropagation(); closeTab(t.id) }}
                  className="opacity-0 group-hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/15 rounded p-0.5">
                  <X size={11} />
                </button>
              )}
            </div>
          ))}
        </div>
        <button onClick={newTab} className="p-1 mb-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10"><Plus size={14} /></button>
      </div>

      {/* toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 flex-none border-b border-black/10 dark:border-white/10">
        <div className="flex gap-0.5">
          <button className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-os-dim"><ChevronLeft size={16} /></button>
          <button className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-os-dim"><ChevronRight size={16} /></button>
        </div>
        <button className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-os-dim" title="Privacy Report"><Shield size={14} /></button>
        <div className="flex-1 relative max-w-xl mx-auto">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-os-dim" />
          <input
            value={addr}
            onChange={e => setAddr(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') navigate(addr) }}
            onFocus={e => e.target.select()}
            className="w-full glass-chip rounded-lg pl-8 pr-8 py-1.5 text-center text-[13px] outline-none bg-transparent"
          />
          <button onClick={() => navigate(tab.url)} className="absolute right-2 top-1/2 -translate-y-1/2 text-os-dim hover:text-os">
            <RotateCw size={12} />
          </button>
          {tab.loading > 0 && (
            <div className="absolute bottom-0 left-2 right-2 h-[2px] rounded overflow-hidden">
              <div className="h-full bg-[#0a84ff] transition-all duration-150" style={{ width: `${tab.loading}%` }} />
            </div>
          )}
        </div>
        <div className="w-16" />
      </div>

      {/* page */}
      <div className="flex-1 overflow-y-auto os-scroll bg-white dark:bg-[#1b1b22]">
        {content}
      </div>
    </div>
  )
}
