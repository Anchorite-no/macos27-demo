import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Grid3x3, HardDrive, List, Search, Share, Tag } from 'lucide-react'
import { FS, resolvePath } from '@/lib/fs'
import { useOS } from '@/lib/os-context'
import { APP_META } from '@/lib/app-meta'
import AppIcon, { MacFolderIcon, DocIcon } from '@/components/icons/AppIcon'
import type { FsNode } from '@/lib/os-types'
import type { AppProps } from '@/lib/apps'

const FAVORITES = ['AirDrop', 'Recents', 'Applications', 'Desktop', 'Documents', 'Downloads']

export default function Finder({ winId }: AppProps) {
  const os = useOS()
  const [path, setPath] = useState<string[]>([])
  const [history, setHistory] = useState<string[][]>([[]])
  const [hi, setHi] = useState(0)
  const [view, setView] = useState<'icons' | 'list'>('icons')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(null)

  const node = resolvePath(path) ?? FS
  let items = node.children ?? []
  if (query.trim()) items = items.filter(i => i.name.toLowerCase().includes(query.toLowerCase()))

  const nav = (p: string[]) => {
    const nh = history.slice(0, hi + 1); nh.push(p)
    setHistory(nh); setHi(nh.length - 1); setPath(p); setSelected(null)
  }
  const back = () => { if (hi > 0) { setHi(hi - 1); setPath(history[hi - 1]); setSelected(null) } }
  const fwd = () => { if (hi < history.length - 1) { setHi(hi + 1); setPath(history[hi + 1]); setSelected(null) } }

  const openItem = (item: FsNode) => {
    if (item.type === 'folder') nav([...path, item.name])
    else if (item.kind === 'app') {
      const map: Record<string, Parameters<typeof os.openApp>[0]> = {
        Finder: 'finder', Safari: 'safari', Notes: 'notes', Calculator: 'calculator', Calendar: 'calendar',
        Music: 'music', Photos: 'photos', Terminal: 'terminal', Messages: 'messages', 'System Settings': 'settings',
      }
      const app = map[item.name]
      if (app) os.openApp(app)
    } else {
      os.openApp('notes', { fileName: item.name, fileContent: item.content ?? '' })
    }
  }

  const goFavorite = (f: string) => {
    if (f === 'Applications' || f === 'Desktop' || f === 'Documents' || f === 'Downloads') nav([f])
    else nav([])
  }

  const title = path.length ? path[path.length - 1] : 'Macintosh HD'
  useEffect(() => { os.setTitle(winId, title) }, [title, winId]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="h-full flex text-os text-[13px]">
      {/* sidebar */}
      <div className="w-48 flex-none border-r border-black/10 dark:border-white/10 py-3 px-2 overflow-y-auto os-scroll"
        style={{ background: 'rgba(255,255,255,.06)' }}>
        <div className="px-2 text-[11px] font-semibold text-os-dim mb-1">Favorites</div>
        {FAVORITES.map(f => (
          <button key={f} onClick={() => goFavorite(f)}
            className={`w-full flex items-center gap-2 px-2 py-1 rounded-md text-left ${path[0] === f || (!path.length && f === 'Recents') ? 'bg-black/10 dark:bg-white/15' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}>
            {f === 'AirDrop' ? <Share size={14} className="text-[#0a84ff]" /> :
             f === 'Recents' ? <Tag size={14} className="text-[#0a84ff]" /> :
             f === 'Downloads' ? <Download size={14} className="text-[#0a84ff]" /> :
             <MacFolderIcon size={15} />}
            {f}
          </button>
        ))}
        <div className="px-2 text-[11px] font-semibold text-os-dim mt-4 mb-1">Locations</div>
        <button onClick={() => nav([])}
          className={`w-full flex items-center gap-2 px-2 py-1 rounded-md text-left ${!path.length ? 'bg-black/10 dark:bg-white/15' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}>
          <HardDrive size={14} className="text-os-dim" /> Macintosh HD
        </button>
        <button className="w-full flex items-center gap-2 px-2 py-1 rounded-md text-left hover:bg-black/5 dark:hover:bg-white/10 text-os-dim">
          <span className="text-[13px]">☁️</span> iCloud Drive
        </button>
      </div>

      {/* main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* toolbar */}
        <div className="h-12 flex-none flex items-center gap-3 px-3 border-b border-black/10 dark:border-white/10">
          <div className="flex gap-1">
            <button onClick={back} disabled={hi === 0} className="p-1 rounded disabled:opacity-30 hover:bg-black/10 dark:hover:bg-white/10"><ChevronLeft size={17} /></button>
            <button onClick={fwd} disabled={hi >= history.length - 1} className="p-1 rounded disabled:opacity-30 hover:bg-black/10 dark:hover:bg-white/10"><ChevronRight size={17} /></button>
          </div>
          <div className="font-semibold text-[14px] truncate">{title}</div>
          <div className="flex-1" />
          <div className="flex glass-chip rounded-lg overflow-hidden">
            <button onClick={() => setView('icons')} className={`p-1.5 ${view === 'icons' ? 'bg-black/15 dark:bg-white/20' : ''}`}><Grid3x3 size={14} /></button>
            <button onClick={() => setView('list')} className={`p-1.5 ${view === 'list' ? 'bg-black/15 dark:bg-white/20' : ''}`}><List size={14} /></button>
          </div>
          <div className="relative">
            <Search size={13} className="absolute left-2 top-1/2 -translate-y-1/2 text-os-dim" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search"
              className="glass-chip rounded-md pl-7 pr-2 py-1 w-36 outline-none bg-transparent text-[12px] placeholder:text-os-dim" />
          </div>
        </div>

        {/* breadcrumb */}
        <div className="h-7 flex-none flex items-center gap-1 px-3 text-[11px] text-os-dim border-b border-black/5 dark:border-white/5">
          <button className="hover:underline" onClick={() => nav([])}>Macintosh HD</button>
          {path.map((seg, i) => (
            <span key={i} className="flex items-center gap-1">
              <ChevronRight size={10} />
              <button className="hover:underline" onClick={() => nav(path.slice(0, i + 1))}>{seg}</button>
            </span>
          ))}
        </div>

        {/* items */}
        <div className="flex-1 overflow-y-auto os-scroll p-3" onClick={() => setSelected(null)}>
          {view === 'icons' ? (
            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))' }}>
              {items.map(item => (
                <button key={item.name}
                  onClick={e => { e.stopPropagation(); setSelected(item.name) }}
                  onDoubleClick={() => openItem(item)}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-lg ${selected === item.name ? 'bg-black/10 dark:bg-white/15' : 'hover:bg-black/5 dark:hover:bg-white/8'}`}>
                  <FsIcon item={item} big />
                  <span className={`text-[11px] text-center leading-tight break-words w-full ${selected === item.name ? 'bg-[#0a84ff] text-white rounded px-1' : ''}`}
                    style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="text-[11px] text-os-dim border-b border-black/10 dark:border-white/10">
                  <th className="font-medium py-1 pl-2">Name</th>
                  <th className="font-medium w-24">Kind</th>
                  <th className="font-medium w-20 text-right pr-2">Size</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.name}
                    onClick={e => { e.stopPropagation(); setSelected(item.name) }}
                    onDoubleClick={() => openItem(item)}
                    className={`cursor-default ${selected === item.name ? 'bg-[#0a84ff]/70 text-white' : 'hover:bg-black/5 dark:hover:bg-white/8'}`}>
                    <td className="py-1.5 pl-2 flex items-center gap-2"><FsIcon item={item} /> {item.name}</td>
                    <td className="opacity-70">{item.type === 'folder' ? 'Folder' : item.kind === 'app' ? 'Application' : 'Document'}</td>
                    <td className="text-right pr-2 opacity-70">{item.type === 'folder' ? '--' : `${(item.name.length * 137) % 900 + 12} KB`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {items.length === 0 && <div className="text-center text-os-dim mt-10">This folder is empty</div>}
        </div>

        {/* status bar */}
        <div className="h-6 flex-none flex items-center justify-center text-[11px] text-os-dim border-t border-black/10 dark:border-white/10">
          {items.length} item{items.length === 1 ? '' : 's'}, 512.4 GB available
        </div>
      </div>
    </div>
  )
}

function FsIcon({ item, big }: { item: FsNode; big?: boolean }) {
  const s = big ? 44 : 17
  if (item.type === 'folder') return <MacFolderIcon size={s} className="flex-none" />
  if (item.kind === 'app') {
    const meta = APP_META.find(a => a.name === item.name)
    if (meta) return <AppIcon app={meta.id} size={s} className="flex-none" />
    return <AppIcon app="finder" size={s} className="flex-none" />
  }
  if (item.kind === 'image') return <AppIcon app="photos" size={s} className="flex-none" />
  return <DocIcon size={s} className="flex-none" />
}
