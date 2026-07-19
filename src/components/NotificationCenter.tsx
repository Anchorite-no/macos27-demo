import { useEffect, useMemo, useRef } from 'react'
import { CalendarDays, CloudSun } from 'lucide-react'
import { useOS } from '@/lib/os-context'

export default function NotificationCenter() {
  const os = useOS()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!os.ncOpen) return
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) os.setNcOpen(false)
    }
    window.addEventListener('mousedown', close)
    return () => window.removeEventListener('mousedown', close)
  }, [os])

  const now = useMemo(() => new Date(), [os.ncOpen])
  if (!os.ncOpen) return null

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const firstDow = new Date(now.getFullYear(), now.getMonth(), 1).getDay()

  return (
    <div ref={ref} className="absolute top-8 right-0 bottom-0 z-[95] w-[330px] p-3 anim-nc-in overflow-y-auto os-scroll">
      <div className="text-white/90 dark:text-os text-2xl font-bold px-1 pt-1" style={{ textShadow: '0 1px 12px rgba(0,0,0,.4)' }}>
        {now.toLocaleDateString('en-US', { weekday: 'long' })}
      </div>
      <div className="text-white/70 dark:text-os-dim text-sm px-1 mb-3" style={{ textShadow: '0 1px 8px rgba(0,0,0,.4)' }}>
        {now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
      </div>

      <div className="glass-strong rounded-2xl p-3.5 mb-3">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-os-dim uppercase tracking-wide mb-2">
          <CalendarDays size={13} /> {now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </div>
        <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] text-os-dim mb-1">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-0.5 text-center text-[12px]">
          {Array.from({ length: firstDow }).map((_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const isToday = day === now.getDate()
            return (
              <div key={day} className={`py-0.5 rounded-full ${isToday ? 'bg-[#ff453a] text-white font-bold' : 'text-os'}`}>{day}</div>
            )
          })}
        </div>
      </div>

      <div className="glass-strong rounded-2xl p-3.5 mb-3 flex items-center gap-3">
        <CloudSun size={34} className="text-yellow-300 flex-none" />
        <div>
          <div className="text-[13px] font-medium text-os">Cupertino</div>
          <div className="text-[11px] text-os-dim">Partly Cloudy · H:28° L:19°</div>
        </div>
        <div className="ml-auto text-3xl font-light text-os">26°</div>
      </div>

      <div className="glass-strong rounded-2xl p-3.5">
        <div className="text-[12px] font-semibold text-os-dim uppercase tracking-wide mb-2">Notifications</div>
        {os.focus ? (
          <div className="text-[12px] text-os-dim">Do Not Disturb is on — notifications are silenced.</div>
        ) : (
          <>
            <div className="glass-chip rounded-xl p-2.5 mb-2">
              <div className="text-[12px] font-semibold text-os">Messages</div>
              <div className="text-[12px] text-os-dim">Ada: Did you see the new Liquid Glass build? It's gorgeous ✨</div>
            </div>
            <div className="glass-chip rounded-xl p-2.5">
              <div className="text-[12px] font-semibold text-os">Calendar</div>
              <div className="text-[12px] text-os-dim">Design review at 3:00 PM today.</div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
