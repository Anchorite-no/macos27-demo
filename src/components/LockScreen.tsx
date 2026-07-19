import { useEffect, useState } from 'react'
import { useOS } from '@/lib/os-context'
import Wallpaper from './Wallpaper'
import AppleLogo from './icons/AppleLogo'

export function BootScreen() {
  const { finishBoot } = useOS()
  useEffect(() => {
    const t = setTimeout(finishBoot, 2600)
    return () => clearTimeout(t)
  }, [finishBoot])
  return (
    <div className="absolute inset-0 z-[200] bg-black flex flex-col items-center justify-center anim-fade-in">
      <AppleLogo size={72} className="text-white mb-14" />
      <div className="w-44 h-1.5 rounded-full bg-white/20 overflow-hidden">
        <div className="h-full rounded-full bg-white/90" style={{ animation: 'boot-bar 2.3s ease-in-out forwards' }} />
      </div>
      <div className="absolute bottom-10 text-white/30 text-xs tracking-widest">macOS 27</div>
    </div>
  )
}

export function LockScreen() {
  const { unlock, unlocking, prefs } = useOS()
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    const onKey = () => unlock()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [unlock])

  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false })
  const date = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div
      className={`absolute inset-0 z-[150] cursor-pointer select-none ${unlocking ? 'anim-lock-out' : ''}`}
      onClick={unlock}
    >
      <Wallpaper id={prefs.wallpaper} />
      <div className="absolute inset-0" style={{ backdropFilter: 'blur(38px) saturate(160%)', WebkitBackdropFilter: 'blur(38px) saturate(160%)', background: 'rgba(10,10,20,.25)' }} />
      <div className="relative h-full flex flex-col items-center pt-[13vh] text-white" style={{ textShadow: '0 2px 24px rgba(0,0,0,.4)' }}>
        <div className="text-lg font-medium opacity-90">{date}</div>
        <div className="text-[92px] leading-none font-bold tracking-tight mt-1" style={{ fontVariantNumeric: 'tabular-nums' }}>{time}</div>
        <div className="flex-1" />
        <div className="flex flex-col items-center gap-3 mb-[16vh] anim-fade-in">
          <div className="w-16 h-16 rounded-full glass-strong flex items-center justify-center text-3xl" style={{ borderRadius: '50%' }}>🪐</div>
          <div className="text-sm font-medium">Kimi</div>
          <div className="text-xs text-white/70 mt-2">Click anywhere or press any key to log in</div>
        </div>
      </div>
    </div>
  )
}
