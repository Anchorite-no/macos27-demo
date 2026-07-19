import { useEffect, useMemo, useRef, useState } from 'react'
import { FileText, Search } from 'lucide-react'
import { useOS } from '@/lib/os-context'
import { APP_META } from '@/lib/app-meta'
import { allFiles } from '@/lib/fs'
import { loadNotes } from '@/components/apps/Notes'
import AppIcon from '@/components/icons/AppIcon'
import type { AppId } from '@/lib/os-types'

interface Hit {
  kind: 'app' | 'note' | 'file'
  label: string
  sub: string
  app?: AppId
  path?: string
  noteId?: string
}

function fuzzy(q: string, text: string): boolean {
  const t = text.toLowerCase()
  const needle = q.toLowerCase().trim()
  if (!needle) return false
  if (t.includes(needle)) return true
  let i = 0
  for (const ch of t) if (ch === needle[i]) i++
  return i >= needle.length
}

export default function Spotlight() {
  const os = useOS()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (os.spotlight) {
      setQ(''); setSel(0)
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [os.spotlight])

  const hits = useMemo<Hit[]>(() => {
    if (!q.trim()) return []
    const out: Hit[] = []
    for (const a of APP_META) {
      if (fuzzy(q, `${a.name} ${a.keywords}`)) out.push({ kind: 'app', label: a.name, sub: 'Application', app: a.id })
    }
    for (const n of loadNotes()) {
      if (fuzzy(q, `${n.title} ${n.body}`)) out.push({ kind: 'note', label: n.title || 'Untitled', sub: 'Note', noteId: n.id })
    }
    for (const f of allFiles()) {
      if (f.node.type === 'file' && fuzzy(q, f.node.name)) out.push({ kind: 'file', label: f.node.name, sub: `Document — ${f.path}`, path: f.path })
    }
    return out.slice(0, 8)
  }, [q])

  useEffect(() => { setSel(0) }, [hits.length])

  if (!os.spotlight) return null

  const run = (h: Hit) => {
    os.setSpotlight(false)
    if (h.kind === 'app' && h.app) os.openApp(h.app)
    else if (h.kind === 'note') os.openApp('notes', { noteId: h.noteId })
    else os.openApp('finder')
  }

  return (
    <div className="absolute inset-0 z-[130] flex justify-center pt-[22vh]" onMouseDown={() => os.setSpotlight(false)}>
      <div className="w-[600px] max-w-[92vw] h-fit glass-strong rounded-2xl overflow-hidden anim-pop-in"
        onMouseDown={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3.5">
          <Search size={20} className="text-os-dim flex-none" />
          <input
            ref={inputRef}
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape') os.setSpotlight(false)
              else if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(s + 1, hits.length - 1)) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(s - 1, 0)) }
              else if (e.key === 'Enter' && hits[sel]) run(hits[sel])
            }}
            placeholder="Spotlight Search"
            className="flex-1 bg-transparent outline-none text-[20px] font-light text-os placeholder:text-os-dim"
          />
        </div>
        {hits.length > 0 && (
          <div className="border-t border-black/10 dark:border-white/10 max-h-[320px] overflow-y-auto os-scroll py-1.5">
            {hits.map((h, i) => {
              const meta = h.kind === 'app' ? APP_META.find(a => a.id === h.app) : null
              return (
                <button key={`${h.kind}-${h.label}-${i}`}
                  onMouseEnter={() => setSel(i)}
                  onClick={() => run(h)}
                  className={`w-full flex items-center gap-3 px-4 py-2 text-left ${i === sel ? 'bg-[#0a84ff]/80 text-white' : 'text-os'}`}>
                  {meta ? (
                    <span className="w-7 h-7 flex-none">
                      <AppIcon app={meta.id} size={28} />
                    </span>
                  ) : (
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center flex-none ${i === sel ? 'bg-white/20' : 'glass-chip'}`}>
                      <FileText size={15} className={i === sel ? 'text-white' : 'text-os'} />
                    </span>
                  )}
                  <span className="flex-1 min-w-0">
                    <div className="text-[14px] truncate">{h.label}</div>
                  </span>
                  <span className={`text-[12px] ${i === sel ? 'text-white/80' : 'text-os-dim'}`}>{h.sub}</span>
                </button>
              )
            })}
          </div>
        )}
        {q.trim() && hits.length === 0 && (
          <div className="border-t border-black/10 dark:border-white/10 px-4 py-6 text-center text-os-dim text-sm">
            No results for “{q}”
          </div>
        )}
      </div>
    </div>
  )
}
