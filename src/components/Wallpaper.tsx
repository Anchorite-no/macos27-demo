import { WALLPAPERS } from '@/lib/os-context'

export default function Wallpaper({ id, dimmed }: { id: string; dimmed?: boolean }) {
  const wp = WALLPAPERS.find(w => w.id === id) ?? WALLPAPERS[0]
  return (
    <div className={`wallpaper ${wp.cls}`}>
      {Array.from({ length: wp.blobs }).map((_, i) => (
        <div key={i} className={`wp-blob b${i + 1}`} />
      ))}
      {/* soft light refraction sheen */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(120% 90% at 20% 0%, rgba(255,255,255,.10), transparent 50%), radial-gradient(100% 80% at 85% 100%, rgba(255,255,255,.06), transparent 55%)' }} />
      {dimmed && <div className="absolute inset-0 bg-black/25" />}
    </div>
  )
}
