import { useEffect, useRef, useState } from 'react'
import { Search, Send } from 'lucide-react'
import type { AppProps } from '@/lib/apps'

interface Msg { id: number; from: 'me' | 'them'; text: string; ts: number }
interface Convo { id: string; name: string; avatar: string; grad: string; msgs: Msg[] }

const REPLIES = [
  "That's so cool! ✨",
  "Wait, this whole desktop runs in a browser??",
  "The Liquid Glass blur is unreal.",
  "lol yes 😂",
  "Did you try the Terminal neofetch yet?",
  "I heard the Dock magnification is buttery smooth.",
  "On my way! 🏃",
  "Interesting… tell me more.",
]

const INITIAL: Convo[] = [
  { id: 'ada', name: 'Ada Lovelace', avatar: '👩‍💻', grad: 'linear-gradient(135deg,#667eea,#764ba2)', msgs: [
    { id: 1, from: 'them', text: 'Did you see the new Liquid Glass build? It\'s gorgeous ✨', ts: Date.now() - 3600000 },
    { id: 2, from: 'me', text: 'Yes! The specular rims are a nice touch.', ts: Date.now() - 3500000 },
    { id: 3, from: 'them', text: 'The blur saturation is what sells it for me.', ts: Date.now() - 3400000 },
  ]},
  { id: 'alan', name: 'Alan Turing', avatar: '🧠', grad: 'linear-gradient(135deg,#0ea5b7,#1e3a8a)', msgs: [
    { id: 1, from: 'them', text: 'Can this machine think?', ts: Date.now() - 86400000 },
    { id: 2, from: 'me', text: 'It can at least simulate a pretty good desktop.', ts: Date.now() - 86000000 },
  ]},
  { id: 'grace', name: 'Grace Hopper', avatar: '⚓', grad: 'linear-gradient(135deg,#f59e0b,#ef4444)', msgs: [
    { id: 1, from: 'them', text: 'Found a bug in the compiler. An actual moth again.', ts: Date.now() - 172800000 },
  ]},
  { id: 'katherine', name: 'Katherine Johnson', avatar: '🚀', grad: 'linear-gradient(135deg,#34d399,#065f46)', msgs: [
    { id: 1, from: 'them', text: 'Trajectory looks good for launch. Go for windowed mode. 🪟', ts: Date.now() - 259200000 },
  ]},
]

function fmtTs(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default function Messages(_props: AppProps) {
  const [convos, setConvos] = useState<Convo[]>(INITIAL)
  const [active, setActive] = useState('ada')
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const convo = convos.find(c => c.id === active)!

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [convo.msgs.length, typing, active])

  const send = () => {
    const text = draft.trim()
    if (!text) return
    setDraft('')
    const mine: Msg = { id: Date.now(), from: 'me', text, ts: Date.now() }
    setConvos(cs => cs.map(c => c.id === active ? { ...c, msgs: [...c.msgs, mine] } : c))
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      const reply: Msg = { id: Date.now() + 1, from: 'them', text: REPLIES[Math.floor(Math.random() * REPLIES.length)], ts: Date.now() }
      setConvos(cs => cs.map(c => c.id === active ? { ...c, msgs: [...c.msgs, reply] } : c))
    }, 1200 + Math.random() * 600)
  }

  return (
    <div className="h-full flex text-os">
      {/* conversation list */}
      <div className="w-60 flex-none border-r border-black/10 dark:border-white/10 flex flex-col" style={{ background: 'rgba(255,255,255,.05)' }}>
        <div className="p-2 border-b border-black/10 dark:border-white/10">
          <div className="relative">
            <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-os-dim" />
            <input placeholder="Search" className="w-full glass-chip rounded-md pl-7 pr-2 py-1 text-[12px] bg-transparent outline-none placeholder:text-os-dim" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto os-scroll">
          {convos.map(c => (
            <button key={c.id} onClick={() => setActive(c.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left ${active === c.id ? 'bg-[#0a84ff]/80 text-white' : 'hover:bg-black/5 dark:hover:bg-white/8'}`}>
              <span className="w-9 h-9 rounded-full flex items-center justify-center text-lg flex-none" style={{ background: c.grad }}>{c.avatar}</span>
              <span className="min-w-0 flex-1">
                <div className="flex justify-between items-baseline">
                  <span className="text-[13px] font-semibold truncate">{c.name}</span>
                  <span className={`text-[10px] ${active === c.id ? 'text-white/70' : 'text-os-dim'}`}>{fmtTs(c.msgs[c.msgs.length - 1].ts)}</span>
                </div>
                <div className={`text-[12px] truncate ${active === c.id ? 'text-white/80' : 'text-os-dim'}`}>{c.msgs[c.msgs.length - 1].text}</div>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* chat */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="h-11 flex-none border-b border-black/10 dark:border-white/10 flex items-center justify-center text-[13px] font-semibold">
          {convo.name}
        </div>
        <div className="flex-1 overflow-y-auto os-scroll px-4 py-3">
          {convo.msgs.map((m, i) => {
            const prev = convo.msgs[i - 1]
            const showTs = !prev || m.ts - prev.ts > 300000
            return (
              <div key={m.id}>
                {showTs && <div className="text-center text-[10px] text-os-dim my-2">{fmtTs(m.ts)}</div>}
                <div className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'} mb-1`}>
                  <div className={`max-w-[70%] px-3.5 py-1.5 text-[14px] leading-snug shadow-sm
                    ${m.from === 'me'
                      ? 'bg-[#0a84ff] text-white rounded-[18px] rounded-br-[4px]'
                      : 'bg-black/10 dark:bg-white/15 text-os rounded-[18px] rounded-bl-[4px]'}`}>
                    {m.text}
                  </div>
                </div>
              </div>
            )
          })}
          {typing && (
            <div className="flex justify-start mb-1">
              <div className="bg-black/10 dark:bg-white/15 rounded-[18px] rounded-bl-[4px] px-4 py-2.5 flex gap-1">
                {[0, 1, 2].map(i => (
                  <span key={i} className="w-2 h-2 rounded-full bg-black/30 dark:bg-white/40"
                    style={{ animation: `typing-dot 1.2s ease-in-out ${i * 0.18}s infinite` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div className="flex-none p-3 flex items-center gap-2">
          <input
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="iMessage"
            className="flex-1 glass-chip rounded-full px-4 py-1.5 text-[14px] bg-transparent outline-none placeholder:text-os-dim"
          />
          <button onClick={send} disabled={!draft.trim()}
            className="w-7 h-7 rounded-full bg-[#0a84ff] text-white flex items-center justify-center disabled:opacity-40 transition-opacity">
            <Send size={13} className="ml-[-1px]" />
          </button>
        </div>
      </div>
    </div>
  )
}
