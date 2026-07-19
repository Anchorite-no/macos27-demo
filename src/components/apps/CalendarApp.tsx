import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import type { AppProps } from '@/lib/apps'

interface CalEvent { id: string; date: string; title: string; color: string }

const EVENTS_KEY = 'macos27-events'
const COLORS = ['#0a84ff', '#ff453a', '#30d158', '#ff9f0a', '#bf5af2']

function loadEvents(): CalEvent[] {
  try {
    const raw = localStorage.getItem(EVENTS_KEY)
    if (raw) return JSON.parse(raw) as CalEvent[]
  } catch { /* ignore */ }
  const today = new Date()
  const iso = (d: Date) => d.toISOString().slice(0, 10)
  return [
    { id: 'e1', date: iso(today), title: 'Design review', color: '#0a84ff' },
    { id: 'e2', date: iso(new Date(today.getTime() + 86400000 * 2)), title: 'Keynote rehearsal', color: '#ff453a' },
  ]
}

export default function CalendarApp(_props: AppProps) {
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d })
  const [events, setEvents] = useState<CalEvent[]>(loadEvents)
  const [selected, setSelected] = useState<string>(() => new Date().toISOString().slice(0, 10))
  const [draft, setDraft] = useState('')

  useEffect(() => { try { localStorage.setItem(EVENTS_KEY, JSON.stringify(events)) } catch { /* ignore */ } }, [events])

  const year = cursor.getFullYear(), month = cursor.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDow = new Date(year, month, 1).getDay()
  const todayIso = new Date().toISOString().slice(0, 10)

  const monthName = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const prevMonth = () => setCursor(new Date(year, month - 1, 1))
  const nextMonth = () => setCursor(new Date(year, month + 1, 1))
  const goToday = () => { const d = new Date(); d.setDate(1); setCursor(d); setSelected(todayIso) }

  const dayIso = (day: number) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const eventsFor = (iso: string) => events.filter(e => e.date === iso)
  const selectedEvents = useMemo(() => eventsFor(selected), [events, selected])

  const addEvent = () => {
    if (!draft.trim()) return
    setEvents(ev => [...ev, { id: `e${Date.now()}`, date: selected, title: draft.trim(), color: COLORS[ev.length % COLORS.length] }])
    setDraft('')
  }

  // mini sidebar month
  const mini = (() => {
    const dim = new Date(year, month + 1, 0).getDate()
    const fd = new Date(year, month, 1).getDay()
    return { dim, fd }
  })()

  return (
    <div className="h-full flex text-os">
      {/* sidebar */}
      <div className="w-52 flex-none border-r border-black/10 dark:border-white/10 p-3 overflow-y-auto os-scroll" style={{ background: 'rgba(255,255,255,.05)' }}>
        <div className="glass-chip rounded-xl p-3">
          <div className="text-[12px] font-semibold text-[#ff453a] mb-1.5">{monthName}</div>
          <div className="grid grid-cols-7 gap-0 text-center text-[9px] text-os-dim mb-0.5">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-0 text-center text-[10px]">
            {Array.from({ length: mini.fd }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: mini.dim }).map((_, i) => {
              const iso = dayIso(i + 1)
              return (
                <button key={i} onClick={() => setSelected(iso)}
                  className={`py-[3px] rounded-full ${iso === todayIso ? 'bg-[#ff453a] text-white font-bold' : iso === selected ? 'bg-black/15 dark:bg-white/20' : ''}`}>
                  {i + 1}
                </button>
              )
            })}
          </div>
        </div>
        <div className="mt-3 text-[12px] font-semibold text-os-dim px-1">Selected day</div>
        <div className="mt-1 space-y-1.5 px-1">
          {selectedEvents.length === 0 && <div className="text-[12px] text-os-dim">No events</div>}
          {selectedEvents.map(e => (
            <div key={e.id} className="flex items-center gap-1.5 text-[12px] group">
              <span className="w-2 h-2 rounded-full flex-none" style={{ background: e.color }} />
              <span className="flex-1 truncate">{e.title}</span>
              <button onClick={() => setEvents(ev => ev.filter(x => x.id !== e.id))}
                className="opacity-0 group-hover:opacity-100 text-os-dim hover:text-os"><X size={11} /></button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-1 px-1">
          <input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && addEvent()}
            placeholder="New event…" className="flex-1 min-w-0 glass-chip rounded-md px-2 py-1 text-[12px] bg-transparent outline-none placeholder:text-os-dim" />
          <button onClick={addEvent} className="p-1.5 rounded-md bg-[#0a84ff] text-white"><Plus size={13} /></button>
        </div>
      </div>

      {/* main month view */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center px-4 py-2.5 flex-none">
          <div className="text-[22px] font-bold">
            <span className="text-[#ff453a]">{cursor.toLocaleDateString('en-US', { month: 'long' })}</span>
            <span className="ml-2 text-os-dim font-normal">{year}</span>
          </div>
          <div className="flex-1" />
          <button onClick={goToday} className="px-2.5 py-1 text-[12px] rounded-md glass-chip mr-2">Today</button>
          <button onClick={prevMonth} className="p-1.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10"><ChevronLeft size={16} /></button>
          <button onClick={nextMonth} className="p-1.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10"><ChevronRight size={16} /></button>
        </div>
        <div className="grid grid-cols-7 flex-none border-y border-black/10 dark:border-white/10">
          {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(d => (
            <div key={d} className="text-[11px] font-semibold text-os-dim text-right pr-2 py-1">{d}</div>
          ))}
        </div>
        <div className="flex-1 grid grid-cols-7 min-h-0" style={{ gridTemplateRows: `repeat(${Math.ceil((firstDow + daysInMonth) / 7)}, 1fr)` }}>
          {Array.from({ length: Math.ceil((firstDow + daysInMonth) / 7) * 7 }).map((_, i) => {
            const day = i - firstDow + 1
            const valid = day >= 1 && day <= daysInMonth
            const iso = valid ? dayIso(day) : ''
            const isToday = iso === todayIso
            const dayEvents = valid ? eventsFor(iso) : []
            return (
              <button key={i}
                onClick={() => valid && setSelected(iso)}
                disabled={!valid}
                className={`border-b border-r border-black/8 dark:border-white/8 p-1.5 text-right align-top flex flex-col gap-0.5 overflow-hidden
                  ${iso === selected ? 'bg-[#0a84ff]/10' : 'hover:bg-black/[.03] dark:hover:bg-white/[.04]'}
                  ${(i + 1) % 7 === 0 ? 'border-r-0' : ''}`}>
                {valid && (
                  <>
                    <span className={`text-[13px] self-end w-6 h-6 flex items-center justify-center rounded-full
                      ${isToday ? 'bg-[#ff453a] text-white font-bold' : ''}`}>{day}</span>
                    {dayEvents.slice(0, 3).map(e => (
                      <span key={e.id} className="text-[10px] text-left truncate rounded px-1 py-px text-white"
                        style={{ background: e.color }}>{e.title}</span>
                    ))}
                  </>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
