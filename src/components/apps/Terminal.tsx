import { useEffect, useRef, useState } from 'react'
import { useOS } from '@/lib/os-context'
import { resolvePath } from '@/lib/fs'
import type { AppId } from '@/lib/os-types'
import type { AppProps } from '@/lib/apps'

const APPLE_LOGO = [
  "                    'c.",
  "                 ,xNMM.",
  "               .OMMMMo",
  "               OMMM0,",
  "     .;loddo:' loolloddol;.",
  "   cKMMMMMMMMMMNWMMMMMMMMMM0:",
  " .KMMMMMMMMMMMMMMMMMMMMMMMWd.",
  " XMMMMMMMMMMMMMMMMMMMMMMMX.",
  ";MMMMMMMMMMMMMMMMMMMMMMMM:",
  ":MMMMMMMMMMMMMMMMMMMMMMMM:",
  ".MMMMMMMMMMMMMMMMMMMMMMMMX.",
  " kMMMMMMMMMMMMMMMMMMMMMMMMWd.",
  " .XMMMMMMMMMMMMMMMMMMMMMMMMMMk",
  "  .XMMMMMMMMMMMMMMMMMMMMMMMMK.",
  "    kMMMMMMMMMMMMMMMMMMMMMMd",
  "     ;KMMMMMMMWXXWMMMMMMMk.",
  "       .cooc,.    .,coo:.",
]

const OPENABLE: Record<string, AppId> = {
  finder: 'finder', safari: 'safari', notes: 'notes', calculator: 'calculator', calc: 'calculator',
  calendar: 'calendar', music: 'music', photos: 'photos', terminal: 'terminal', messages: 'messages',
  settings: 'settings', about: 'about',
}

interface Line { text: string; cls?: string }

export default function Terminal(_props: AppProps) {
  const os = useOS()
  const [cwd, setCwd] = useState<string[]>([])
  const [lines, setLines] = useState<Line[]>([
    { text: 'Last login: ' + new Date().toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' on ttys000' },
    { text: 'Welcome to macOS 27. Type `help` to get started.', cls: 'text-white/50' },
  ])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [hIdx, setHIdx] = useState(-1)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [lines])

  const print = (text: string, cls?: string) => setLines(l => [...l, { text, cls }])
  const printMany = (arr: string[], cls?: string) => setLines(l => [...l, ...arr.map(text => ({ text, cls }))])

  const prompt = `kimi@macos27 ${cwd.length ? cwd[cwd.length - 1] : '~'} % `

  const run = (raw: string) => {
    const cmdline = raw.trim()
    print(prompt + cmdline, 'text-white/90')
    setHistory(h => (cmdline ? [...h, cmdline] : h))
    setHIdx(-1)
    if (!cmdline) return
    const [cmd, ...args] = cmdline.split(/\s+/)
    const arg = args.join(' ')

    switch (cmd) {
      case 'help':
        printMany([
          'Available commands:',
          '  help          show this help',
          '  ls [dir]      list files',
          '  cd <dir>      change directory (.., ~, / supported)',
          '  pwd           print working directory',
          '  open <app>    open an application (safari, notes, music…)',
          '  echo <text>   print text',
          '  date          show current date and time',
          '  whoami        print current user',
          '  neofetch      show system information',
          '  clear         clear the terminal',
        ], 'text-white/80')
        break
      case 'ls': {
        const target = arg ? resolvePath([...cwd, arg]) : resolvePath(cwd)
        if (!target || target.type !== 'folder') { print(`ls: ${arg}: No such file or directory`, 'text-red-400'); break }
        const kids = target.children ?? []
        if (kids.length === 0) { print('(empty)', 'text-white/40'); break }
        print(kids.map(k => k.type === 'folder' ? `${k.name}/` : k.name).join('   '), 'text-cyan-300')
        break
      }
      case 'cd': {
        if (!arg || arg === '~' || arg === '/') { setCwd([]); break }
        if (arg === '..') { setCwd(c => c.slice(0, -1)); break }
        const parts = arg.split('/').filter(Boolean)
        let trial = [...cwd]
        let ok = true
        for (const p of parts) {
          if (p === '..') { trial = trial.slice(0, -1); continue }
          const node = resolvePath([...trial, p])
          if (node && node.type === 'folder') trial.push(p)
          else { ok = false; break }
        }
        if (ok) setCwd(trial)
        else print(`cd: no such file or directory: ${arg}`, 'text-red-400')
        break
      }
      case 'pwd':
        print('/' + (cwd.length ? cwd.join('/') + '/' : ''), 'text-white/80')
        break
      case 'clear':
        setLines([])
        break
      case 'date':
        print(new Date().toString(), 'text-white/80')
        break
      case 'whoami':
        print('kimi', 'text-white/80')
        break
      case 'echo':
        print(arg, 'text-white/80')
        break
      case 'open': {
        const app = OPENABLE[arg.toLowerCase()]
        if (app) { print(`Opening ${arg}…`, 'text-green-400'); os.openApp(app) }
        else print(`open: unknown application: ${arg}`, 'text-red-400')
        break
      }
      case 'neofetch': {
        const info = [
          'kimi@macos27',
          '-------------',
          'OS: macOS 27.0 (Liquid Glass)',
          'Host: Browser (React 19 + Vite)',
          'Kernel: web-26.4.0',
          'Uptime: ' + Math.max(1, Math.round(performance.now() / 60000)) + ' mins',
          'Shell: kimi-sh 3.0',
          'Resolution: ' + window.innerWidth + 'x' + window.innerHeight,
          'DE: Aqua (Glass)',
          'WM: Quartz Compositor (simulated)',
          'Terminal: Terminal.app',
          'CPU: Apple M5 Ultra (virtual)',
          'GPU: Apple M5 Ultra 76-core (virtual)',
          'Memory: localStorage / 10MB',
        ]
        const maxLogo = Math.max(...APPLE_LOGO.map(l => l.length))
        const rows = Math.max(APPLE_LOGO.length, info.length)
        const out: string[] = []
        for (let i = 0; i < rows; i++) {
          const logo = (APPLE_LOGO[i] ?? '').padEnd(maxLogo)
          out.push(`${logo}  ${info[i] ?? ''}`)
        }
        printMany(out, 'text-green-300')
        break
      }
      case 'sudo':
        print('kimi is not in the sudoers file. This incident will be reported. (Just kidding — nice try.)', 'text-yellow-300')
        break
      default:
        print(`zsh: command not found: ${cmd}`, 'text-red-400')
    }
  }

  return (
    <div className="h-full flex flex-col bg-black/75 text-[13px] leading-[1.35]"
      style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', backdropFilter: 'blur(24px)' }}
      onClick={() => inputRef.current?.focus()}>
      <div className="flex-1 overflow-y-auto os-scroll px-3 py-2">
        {lines.map((l, i) => (
          <div key={i} className={`whitespace-pre-wrap break-words ${l.cls ?? 'text-white/85'}`}>{l.text}</div>
        ))}
        <div className="flex">
          <span className="text-white/90 whitespace-pre">{prompt}</span>
          <div className="relative flex-1">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') { run(input); setInput('') }
                else if (e.key === 'ArrowUp') {
                  e.preventDefault()
                  if (history.length) { const ni = hIdx < 0 ? history.length - 1 : Math.max(0, hIdx - 1); setHIdx(ni); setInput(history[ni]) }
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  if (hIdx >= 0) { const ni = hIdx + 1; if (ni >= history.length) { setHIdx(-1); setInput('') } else { setHIdx(ni); setInput(history[ni]) } }
                } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLines([]) }
              }}
              className="w-full bg-transparent outline-none text-transparent caret-transparent"
              autoFocus
              spellCheck={false}
            />
            {/* custom block cursor */}
            <span className="absolute top-0 left-0 pointer-events-none text-white/90 whitespace-pre">
              {input}
              <span className="cursor-blink inline-block w-[8px] h-[15px] bg-white/70 align-text-bottom" style={{ marginLeft: 1 }} />
            </span>
          </div>
        </div>
        <div ref={endRef} />
      </div>
    </div>
  )
}
