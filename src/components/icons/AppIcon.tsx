import { useId } from 'react'
import type { ReactNode } from 'react'
import type { AppId } from '@/lib/os-types'

export type IconId = AppId | 'trash'

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif'

/** Shared chrome: specular top highlight + soft inner bottom shadow, clipped to the squircle. */
function Chrome({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`spec${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".5" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`shade${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity=".18" />
        </linearGradient>
        <clipPath id={`clip${uid}`}>
          <rect x="2" y="2" width="60" height="60" rx="14" />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip${uid})`}>
        <rect x="2" y="2" width="60" height="26" fill={`url(#spec${uid})`} opacity=".55" />
        <rect x="2" y="40" width="60" height="22" fill={`url(#shade${uid})`} />
      </g>
    </>
  )
}

function TileBase({ uid, from, to, children }: { uid: string; from: string; to: string; children: ReactNode }) {
  return (
    <>
      <defs>
        <linearGradient id={`tile${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill={`url(#tile${uid})`} />
      {children}
      <Chrome uid={uid} />
    </>
  )
}

function FinderIcon({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`fl${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8ec9fb" /><stop offset="1" stopColor="#5aa9f2" />
        </linearGradient>
        <linearGradient id={`fr${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f95ee" /><stop offset="1" stopColor="#0f6fd6" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill={`url(#fl${uid})`} />
      <path d="M33 2 H48 A14 14 0 0 1 62 16 V48 A14 14 0 0 1 48 62 H33 Q30 32 33 2 Z" fill={`url(#fr${uid})`} />
      {/* eyes */}
      <rect x="19.5" y="19" width="3.8" height="10" rx="1.9" fill="#0d3a75" />
      <rect x="40.5" y="19" width="3.8" height="10" rx="1.9" fill="#0d3a75" />
      {/* smile */}
      <path d="M17 40 Q32 52 47 40" stroke="#0d3a75" strokeWidth="3.6" fill="none" strokeLinecap="round" />
      <Chrome uid={uid} />
    </>
  )
}

function SafariIcon({ uid }: { uid: string }) {
  const ticks = Array.from({ length: 12 }).map((_, i) => {
    const a = (i * 30 * Math.PI) / 180
    const x1 = 32 + Math.sin(a) * 17.5, y1 = 32 - Math.cos(a) * 17.5
    const x2 = 32 + Math.sin(a) * 20.5, y2 = 32 - Math.cos(a) * 20.5
    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8aa7bd" strokeWidth="1.6" strokeLinecap="round" />
  })
  return (
    <TileBase uid={uid} from="#eaf6ff" to="#a8d4f7">
      <circle cx="32" cy="32" r="23" fill="#ffffff" />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#b9d9f0" strokeWidth="1.4" />
      {ticks}
      <g transform="rotate(45 32 32)">
        <path d="M32 12 L36.5 32 L27.5 32 Z" fill="#ff3b30" />
        <path d="M32 52 L36.5 32 L27.5 32 Z" fill="#dcdce2" />
      </g>
      <circle cx="32" cy="32" r="2.6" fill="#5a6672" />
    </TileBase>
  )
}

function NotesIcon({ uid }: { uid: string }) {
  return (
    <TileBase uid={uid} from="#ffffff" to="#f0f0f4">
      <defs>
        <linearGradient id={`ny${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe884" /><stop offset="1" stopColor="#ffd60a" />
        </linearGradient>
        <clipPath id={`nclip${uid}`}><rect x="2" y="2" width="60" height="60" rx="14" /></clipPath>
      </defs>
      <g clipPath={`url(#nclip${uid})`}>
        <rect x="2" y="2" width="60" height="17" fill={`url(#ny${uid})`} />
      </g>
      {[26, 33.5, 41, 48.5].map((y, i) => (
        <rect key={i} x="11" y={y} width={i === 3 ? 26 : 42} height="2.8" rx="1.4" fill="#cfcfd6" />
      ))}
    </TileBase>
  )
}

function CalculatorIcon({ uid }: { uid: string }) {
  const cells: { x: number; y: number; orange?: boolean }[] = []
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push({ x: 13 + c * 13.5, y: 13 + r * 13.5, orange: r === 2 && c === 2 })
  return (
    <TileBase uid={uid} from="#4a4a4e" to="#141416">
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width="11" height="11" rx="3" fill={c.orange ? '#ff9f0a' : '#6a6a70'} />
      ))}
    </TileBase>
  )
}

function CalendarIcon({ uid }: { uid: string }) {
  const now = new Date()
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()
  const day = now.getDate()
  return (
    <TileBase uid={uid} from="#ffffff" to="#f0f0f4">
      <text x="32" y="18.5" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#ff3b30" letterSpacing="1.2" fontFamily={FONT}>{weekday}</text>
      <text x="32" y="48.5" textAnchor="middle" fontSize="30" fontWeight="400" fill="#1c1c1e" fontFamily={FONT}>{day}</text>
    </TileBase>
  )
}

function MusicIcon({ uid }: { uid: string }) {
  return (
    <TileBase uid={uid} from="#ffffff" to="#f0f0f4">
      <defs>
        <linearGradient id={`mn${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6482" /><stop offset="1" stopColor="#fa2d55" />
        </linearGradient>
      </defs>
      {/* eighth note */}
      <g fill={`url(#mn${uid})`}>
        <ellipse cx="24.5" cy="44.5" rx="7" ry="5.4" transform="rotate(-18 24.5 44.5)" />
        <rect x="29.8" y="14" width="3" height="29" rx="1" />
        <path d="M32.8 14 Q45 17.5 42.5 30 Q41 22.5 32.8 20.5 Z" />
      </g>
    </TileBase>
  )
}

const PHOTO_COLORS = ['#ffd60a', '#ff9f0a', '#ff453a', '#ff375f', '#bf5af2', '#0a84ff', '#30b0c7', '#30d158']

function PhotosIcon({ uid }: { uid: string }) {
  return (
    <TileBase uid={uid} from="#ffffff" to="#f0f0f4">
      {PHOTO_COLORS.map((c, i) => (
        <ellipse key={i} cx="32" cy="20.5" rx="7" ry="13" fill={c} opacity=".82"
          transform={`rotate(${i * 45} 32 32)`} />
      ))}
    </TileBase>
  )
}

function TerminalIcon({ uid }: { uid: string }) {
  return (
    <TileBase uid={uid} from="#3c3c42" to="#0b0b0e">
      <rect x="6" y="8" width="52" height="48" rx="8" fill="#000000" opacity=".72" />
      <path d="M14 20 L22 26 L14 32" stroke="#f2f2f7" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="25" y="30" width="11" height="3.2" rx="1.6" fill="#f2f2f7" />
    </TileBase>
  )
}

function MessagesIcon({ uid }: { uid: string }) {
  return (
    <TileBase uid={uid} from="#7bf29b" to="#1fb838">
      <ellipse cx="32" cy="28" rx="17.5" ry="13" fill="#ffffff" />
      <path d="M21 38.5 Q18 46 12 49.5 Q20 48.5 25.5 41.5 Z" fill="#ffffff" />
    </TileBase>
  )
}

function SettingsIcon({ uid }: { uid: string }) {
  return (
    <TileBase uid={uid} from="#f4f4f6" to="#b9b9c0">
      <circle cx="32" cy="32" r="15" fill="none" stroke="#545459" strokeWidth="7.5" strokeDasharray="7.4 4.4" />
      <circle cx="32" cy="32" r="8.6" fill="#545459" />
      <circle cx="32" cy="32" r="3.8" fill="#d4d4da" />
    </TileBase>
  )
}

function TrashIcon({ uid }: { uid: string }) {
  return (
    <TileBase uid={uid} from="#f2f2f5" to="#b6b6be">
      <rect x="26.5" y="8.5" width="11" height="4.4" rx="2.2" fill="#c9c9d0" />
      <rect x="16" y="12" width="32" height="4.6" rx="2.3" fill="#d9d9df" />
      <path d="M19 17 H45 L42.6 52 A4.5 4.5 0 0 1 38.1 56 H25.9 A4.5 4.5 0 0 1 21.4 52 Z" fill="#e3e3e8" />
      {[26.5, 32, 37.5].map(x => (
        <line key={x} x1={x} y1="22" x2={x} y2="50" stroke="#a9a9b2" strokeWidth="2.1" strokeLinecap="round" />
      ))}
    </TileBase>
  )
}

function AboutIcon({ uid }: { uid: string }) {
  return (
    <TileBase uid={uid} from="#7d7aff" to="#3634a3">
      <circle cx="32" cy="23" r="4.5" fill="#ffffff" />
      <rect x="29.5" y="30" width="5" height="16" rx="2.5" fill="#ffffff" />
    </TileBase>
  )
}

const RENDERERS: Record<IconId, (p: { uid: string }) => ReactNode> = {
  finder: FinderIcon,
  safari: SafariIcon,
  notes: NotesIcon,
  calculator: CalculatorIcon,
  calendar: CalendarIcon,
  music: MusicIcon,
  photos: PhotosIcon,
  terminal: TerminalIcon,
  messages: MessagesIcon,
  settings: SettingsIcon,
  about: AboutIcon,
  trash: TrashIcon,
}

export default function AppIcon({ app, size = 48, className = '' }: { app: IconId; size?: number | string; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const render = RENDERERS[app] ?? FinderIcon
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.28))', display: 'block' }}
    >
      {render({ uid })}
    </svg>
  )
}

/** Classic macOS blue folder. */
export function MacFolderIcon({ size = 40, className = '' }: { size?: number; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className}
      style={{ filter: 'drop-shadow(0 1.5px 3px rgba(0,0,0,.25))', display: 'block' }}>
      <defs>
        <linearGradient id={`fb${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b9def" /><stop offset="1" stopColor="#1f7fd6" />
        </linearGradient>
        <linearGradient id={`ff${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9ed0ff" /><stop offset="1" stopColor="#58aef5" />
        </linearGradient>
      </defs>
      <path d="M4 15 A4 4 0 0 1 8 11 H22 L27 17 H56 A4 4 0 0 1 60 21 V48 H4 Z" fill={`url(#fb${uid})`} />
      <rect x="4" y="22" width="56" height="27" rx="4.5" fill={`url(#ff${uid})`} />
      <rect x="4" y="22" width="56" height="3" fill="#ffffff" opacity=".35" />
    </svg>
  )
}

/** Macintosh HD style drive icon. */
export function DriveIcon({ size = 48, className = '' }: { size?: number; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className}
      style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.3))', display: 'block' }}>
      <defs>
        <linearGradient id={`dr${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ececf0" /><stop offset="1" stopColor="#a4a4ae" />
        </linearGradient>
      </defs>
      <rect x="7" y="16" width="50" height="32" rx="7" fill={`url(#dr${uid})`} />
      <rect x="7" y="16" width="50" height="10" rx="7" fill="#f7f7fa" />
      <rect x="12" y="42" width="24" height="2.6" rx="1.3" fill="#8e8e98" />
      <circle cx="52" cy="43" r="2.2" fill="#30d158" />
    </svg>
  )
}

/** White document icon with folded corner. */
export function DocIcon({ size = 42, className = '' }: { size?: number; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className}
      style={{ filter: 'drop-shadow(0 1.5px 3px rgba(0,0,0,.3))', display: 'block' }}>
      <defs>
        <linearGradient id={`dc${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e8e8ee" />
        </linearGradient>
      </defs>
      <path d="M15 5 H38 L49 16 V55 A4 4 0 0 1 45 59 H15 A4 4 0 0 1 11 55 V9 A4 4 0 0 1 15 5 Z" fill={`url(#dc${uid})`} />
      <path d="M38 5 L49 16 H40 A2 2 0 0 1 38 14 Z" fill="#c6c6cd" />
      {[24, 31, 38, 45].map((y, i) => (
        <rect key={i} x="18" y={y} width={i === 3 ? 16 : 28} height="2.4" rx="1.2" fill="#c9c9d1" />
      ))}
    </svg>
  )
}
