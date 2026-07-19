import { useCallback, useEffect, useState } from 'react'
import { useOS } from '@/lib/os-context'
import type { AppProps } from '@/lib/apps'

type Op = '+' | '−' | '×' | '÷'

function compute(a: number, b: number, op: Op): number {
  switch (op) {
    case '+': return a + b
    case '−': return a - b
    case '×': return a * b
    case '÷': return b === 0 ? NaN : a / b
  }
}

function fmt(n: number): string {
  if (Number.isNaN(n)) return 'Error'
  if (!Number.isFinite(n)) return 'Error'
  const s = Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-9 && n !== 0) ? n.toExponential(5) : String(Math.round(n * 1e10) / 1e10)
  return s
}

export default function Calculator({ winId }: AppProps) {
  const os = useOS()
  const [display, setDisplay] = useState('0')
  const [acc, setAcc] = useState<number | null>(null)
  const [op, setOp] = useState<Op | null>(null)
  const [fresh, setFresh] = useState(true)

  const isActive = os.windows.find(w => w.id === winId) && os.activeId === winId

  const inputDigit = useCallback((d: string) => {
    setDisplay(cur => {
      if (fresh) { setFresh(false); return d === '.' ? '0.' : d }
      if (d === '.' && cur.includes('.')) return cur
      if (cur.replace(/[-.]/g, '').length >= 12) return cur
      return cur === '0' && d !== '.' ? d : cur + d
    })
  }, [fresh])

  const applyOp = useCallback((next: Op) => {
    const val = parseFloat(display)
    if (acc !== null && op && !fresh) {
      const r = compute(acc, val, op)
      setAcc(r); setDisplay(fmt(r))
    } else if (acc === null) {
      setAcc(val)
    }
    setOp(next); setFresh(true)
  }, [display, acc, op, fresh])

  const equals = useCallback(() => {
    if (acc === null || !op) return
    const r = compute(acc, parseFloat(display), op)
    setDisplay(fmt(r)); setAcc(null); setOp(null); setFresh(true)
  }, [acc, op, display])

  const clear = useCallback(() => { setDisplay('0'); setAcc(null); setOp(null); setFresh(true) }, [])
  const negate = useCallback(() => setDisplay(d => d.startsWith('-') ? d.slice(1) : d === '0' ? d : '-' + d), [])
  const percent = useCallback(() => setDisplay(d => fmt(parseFloat(d) / 100)), [])

  useEffect(() => {
    if (!isActive) return
    const onKey = (e: KeyboardEvent) => {
      const k = e.key
      if (/^[0-9.]$/.test(k)) inputDigit(k)
      else if (k === '+') applyOp('+')
      else if (k === '-') applyOp('−')
      else if (k === '*') applyOp('×')
      else if (k === '/') { e.preventDefault(); applyOp('÷') }
      else if (k === 'Enter' || k === '=') equals()
      else if (k === 'Escape') clear()
      else if (k === 'Backspace') setDisplay(d => d.length > 1 ? d.slice(0, -1) : '0')
      else if (k === '%') percent()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isActive, inputDigit, applyOp, equals, clear, percent])

  const fontSize = display.length > 9 ? 34 : display.length > 6 ? 44 : 56

  const Btn = ({ label, onClick, variant = 'num', wide }: { label: string; onClick: () => void; variant?: 'num' | 'op' | 'fn'; wide?: boolean }) => (
    <button
      onClick={onClick}
      className={`h-[52px] text-[19px] font-medium transition-all active:brightness-125 flex items-center justify-center
        ${wide ? 'col-span-2 justify-start pl-[26px]' : ''}
        ${variant === 'num' ? 'bg-[#333]/90 text-white hover:bg-[#444]' : ''}
        ${variant === 'fn' ? 'bg-[#a5a5a5]/90 text-black hover:bg-[#b8b8b8]' : ''}
        ${variant === 'op' ? 'bg-[#ff9f0a] text-white hover:bg-[#ffb340]' : ''}`}
      style={{ borderRadius: 999, backdropFilter: 'blur(8px)', ...(wide ? { borderRadius: 999 } : {}) }}
    >
      {label}
    </button>
  )

  return (
    <div className="h-full flex flex-col bg-black/60 dark:bg-black/50" style={{ backdropFilter: 'blur(20px)' }}>
      <div className="flex-1 flex items-end justify-end px-4 pb-1 overflow-hidden">
        <div className="text-white font-light truncate" style={{ fontSize, fontVariantNumeric: 'tabular-nums' }}>{display}</div>
      </div>
      <div className="grid grid-cols-4 gap-[1px] p-[6px] pt-0" style={{ gap: 6 }}>
        <Btn label={display === '0' && acc === null ? 'AC' : 'C'} onClick={clear} variant="fn" />
        <Btn label="±" onClick={negate} variant="fn" />
        <Btn label="%" onClick={percent} variant="fn" />
        <Btn label="÷" onClick={() => applyOp('÷')} variant="op" />
        <Btn label="7" onClick={() => inputDigit('7')} />
        <Btn label="8" onClick={() => inputDigit('8')} />
        <Btn label="9" onClick={() => inputDigit('9')} />
        <Btn label="×" onClick={() => applyOp('×')} variant="op" />
        <Btn label="4" onClick={() => inputDigit('4')} />
        <Btn label="5" onClick={() => inputDigit('5')} />
        <Btn label="6" onClick={() => inputDigit('6')} />
        <Btn label="−" onClick={() => applyOp('−')} variant="op" />
        <Btn label="1" onClick={() => inputDigit('1')} />
        <Btn label="2" onClick={() => inputDigit('2')} />
        <Btn label="3" onClick={() => inputDigit('3')} />
        <Btn label="+" onClick={() => applyOp('+')} variant="op" />
        <Btn label="0" onClick={() => inputDigit('0')} wide />
        <Btn label="." onClick={() => inputDigit('.')} />
        <Btn label="=" onClick={equals} variant="op" />
      </div>
    </div>
  )
}
