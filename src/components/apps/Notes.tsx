import { useEffect, useMemo, useRef, useState } from 'react'
import { FileText, Folder as FolderIcon, Pencil, Search, Trash2 } from 'lucide-react'
import type { AppProps } from '@/lib/apps'

export interface Note {
  id: string
  folder: string
  title: string
  body: string
  updated: number
}

const SEED: Note[] = [
  { id: 'n1', folder: 'Notes', title: 'Welcome to Notes', body: 'Welcome to Notes on macOS 27.\n\nEverything is saved to localStorage automatically as you type. Try creating a new note with the compose button.\n\n— The Liquid Glass team', updated: Date.now() - 86400000 * 2 },
  { id: 'n2', folder: 'Notes', title: 'Liquid Glass checklist', body: '☐ Translucent chrome everywhere\n☐ Specular rim highlights\n☐ Deep soft shadows\n☐ Wallpaper shows through sidebars\n☐ Large corner radii', updated: Date.now() - 86400000 },
  { id: 'n3', folder: 'Ideas', title: 'App ideas', body: '1. A dock that magnifies icons based on cursor distance\n2. A calculator you can type into\n3. A terminal that runs in the browser and fakes neofetch', updated: Date.now() - 3600000 * 5 },
  { id: 'n4', folder: 'Personal', title: 'Books to read', body: 'The Design of Everyday Things\nThinking, Fast and Slow\nThe Creative Act', updated: Date.now() - 3600000 },
]

const NOTES_KEY = 'macos27-notes'

export function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY)
    if (raw) return JSON.parse(raw) as Note[]
  } catch { /* ignore */ }
  return SEED
}

function saveNotes(notes: Note[]) {
  try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)) } catch { /* ignore */ }
}

function fmtTime(ts: number): string {
  const d = new Date(ts), now = new Date()
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' })
}

export default function Notes({ payload }: AppProps) {
  const filePayload = payload as { fileName?: string; fileContent?: string; noteId?: string } | undefined
  const [notes, setNotes] = useState<Note[]>(loadNotes)
  const [folders] = useState(['Notes', 'Ideas', 'Personal'])
  const [folder, setFolder] = useState<string | null>(null)
  const [selId, setSelId] = useState<string | null>(filePayload?.noteId ?? null)
  const [query, setQuery] = useState('')
  const [paper, setPaper] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // file payload from Finder: wrap as an ephemeral note view
  const fileNote: Note | null = filePayload?.fileName
    ? { id: '__file', folder: 'Documents', title: filePayload.fileName, body: filePayload.fileContent ?? '', updated: Date.now() }
    : null

  useEffect(() => {
    if (fileNote) setSelId('__file')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const persist = (next: Note[]) => {
    setNotes(next)
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => saveNotes(next), 250)
  }

  const visible = useMemo(() => {
    let list = notes
    if (folder) list = list.filter(n => n.folder === folder)
    if (query.trim()) list = list.filter(n => `${n.title} ${n.body}`.toLowerCase().includes(query.toLowerCase()))
    return [...list].sort((a, b) => b.updated - a.updated)
  }, [notes, folder, query])

  const sel: Note | null = selId === '__file' ? fileNote : notes.find(n => n.id === selId) ?? null

  const createNote = () => {
    const n: Note = { id: `n${Date.now()}`, folder: folder ?? 'Notes', title: 'New Note', body: '', updated: Date.now() }
    persist([n, ...notes])
    setSelId(n.id)
  }

  const updateSel = (patch: Partial<Note>) => {
    if (!sel || sel.id === '__file') return
    persist(notes.map(n => n.id === sel.id ? { ...n, ...patch, updated: Date.now() } : n))
  }

  const deleteSel = () => {
    if (!sel || sel.id === '__file') return
    persist(notes.filter(n => n.id !== sel.id))
    setSelId(null)
  }

  return (
    <div className="h-full flex text-os text-[13px]">
      {/* folders */}
      <div className="w-40 flex-none border-r border-black/10 dark:border-white/10 py-3 px-2 overflow-y-auto os-scroll" style={{ background: 'rgba(255,255,255,.05)' }}>
        <div className="px-2 text-[11px] font-semibold text-os-dim mb-1">iCloud</div>
        <button onClick={() => setFolder(null)}
          className={`w-full flex items-center gap-2 px-2 py-1 rounded-md ${folder === null ? 'bg-black/10 dark:bg-white/15' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}>
          <FolderIcon size={14} className="text-[#0a84ff]" /> All Notes
        </button>
        {folders.map(f => (
          <button key={f} onClick={() => setFolder(f)}
            className={`w-full flex items-center gap-2 px-2 py-1 rounded-md ${folder === f ? 'bg-black/10 dark:bg-white/15' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}>
            <FolderIcon size={14} className="text-[#f5b70a]" /> {f}
          </button>
        ))}
        <div className="mt-4 px-2">
          <button onClick={() => setPaper(p => !p)} className="text-[11px] text-os-dim hover:text-os">
            Paper texture: {paper ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* note list */}
      <div className="w-60 flex-none border-r border-black/10 dark:border-white/10 flex flex-col">
        <div className="p-2 flex gap-1.5 items-center border-b border-black/10 dark:border-white/10">
          <div className="relative flex-1">
            <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-os-dim" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search all notes"
              className="w-full glass-chip rounded-md pl-7 pr-2 py-1 outline-none bg-transparent text-[12px] placeholder:text-os-dim" />
          </div>
          <button onClick={createNote} className="p-1.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10" title="New note"><Pencil size={15} /></button>
          <button onClick={deleteSel} disabled={!sel || sel.id === '__file'} className="p-1.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30" title="Delete note"><Trash2 size={15} /></button>
        </div>
        <div className="flex-1 overflow-y-auto os-scroll p-1.5">
          {fileNote && (
            <button onClick={() => setSelId('__file')}
              className={`w-full text-left p-2.5 rounded-lg mb-1 ${selId === '__file' ? 'bg-[#f5b70a]/25' : 'hover:bg-black/5 dark:hover:bg-white/8'}`}>
              <div className="font-semibold text-[13px] truncate flex items-center gap-1.5"><FileText size={12} /> {fileNote.title}</div>
              <div className="text-[11px] text-os-dim truncate mt-0.5">From Finder · {fileNote.body.slice(0, 40)}</div>
            </button>
          )}
          {visible.map(n => (
            <button key={n.id} onClick={() => setSelId(n.id)}
              className={`w-full text-left p-2.5 rounded-lg mb-1 ${selId === n.id ? 'bg-[#f5b70a]/25' : 'hover:bg-black/5 dark:hover:bg-white/8'}`}>
              <div className="font-semibold text-[13px] truncate">{n.title || 'New Note'}</div>
              <div className="text-[11px] text-os-dim truncate mt-0.5">
                <span className="mr-1.5">{fmtTime(n.updated)}</span>{n.body.split('\n')[0] || 'No additional text'}
              </div>
            </button>
          ))}
          {visible.length === 0 && !fileNote && <div className="text-center text-os-dim mt-8 text-[12px]">No notes</div>}
        </div>
      </div>

      {/* editor */}
      <div className={`flex-1 min-w-0 flex flex-col ${paper ? 'bg-[#f7efc8] dark:bg-[#3a3524]' : ''}`}
        style={paper ? { backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, rgba(120,90,20,.12) 28px)' } : {}}>
        {sel ? (
          <>
            <div className="px-5 pt-3 pb-1 text-center text-[11px] text-os-dim">{fmtTime(sel.updated)}</div>
            <input
              value={sel.title}
              onChange={e => updateSel({ title: e.target.value })}
              disabled={sel.id === '__file'}
              placeholder="Title"
              className="mx-5 bg-transparent outline-none text-[19px] font-bold placeholder:text-os-dim"
            />
            <textarea
              value={sel.body}
              onChange={e => updateSel({ body: e.target.value })}
              disabled={sel.id === '__file'}
              placeholder="Start writing…"
              className="flex-1 mx-5 my-3 bg-transparent outline-none resize-none text-[14px] leading-7 placeholder:text-os-dim os-scroll"
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-os-dim gap-2">
            <Pencil size={34} className="opacity-40" />
            <div className="text-[13px]">Select a note or create a new one</div>
          </div>
        )}
      </div>
    </div>
  )
}
