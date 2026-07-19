import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { useOS } from '@/lib/os-context'
import type { WindowState } from '@/lib/os-types'
import { APP_COMPONENTS } from '@/lib/apps'

type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

function WindowFrameInner({ win }: { win: WindowState }) {
  const os = useOS()
  const active = os.activeId === win.id
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [minimizing, setMinimizing] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)

  const x = drag?.x ?? win.x
  const y = drag?.y ?? win.y
  const w = size?.w ?? win.w
  const h = size?.h ?? win.h

  const startDrag = (e: React.PointerEvent) => {
    if (win.maximized) return
    if ((e.target as HTMLElement).closest('.tl-group')) return
    os.focusWindow(win.id)
    const startX = e.clientX, startY = e.clientY
    const origX = win.x, origY = win.y
    const onMove = (ev: PointerEvent) => {
      setDrag({ x: Math.max(-w + 120, Math.min(window.innerWidth - 80, origX + ev.clientX - startX)), y: Math.max(30, Math.min(window.innerHeight - 60, origY + ev.clientY - startY)) })
    }
    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      const nx = Math.max(-w + 120, Math.min(window.innerWidth - 80, origX + ev.clientX - startX))
      const ny = Math.max(30, Math.min(window.innerHeight - 60, origY + ev.clientY - startY))
      setDrag(null)
      os.setBounds(win.id, { x: nx, y: ny, w: win.w, h: win.h })
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const startResize = (dir: ResizeDir) => (e: React.PointerEvent) => {
    if (win.maximized) return
    e.stopPropagation()
    os.focusWindow(win.id)
    const startX = e.clientX, startY = e.clientY
    const o = { x: win.x, y: win.y, w: win.w, h: win.h }
    const minW = 280, minH = 180
    const compute = (ev: PointerEvent) => {
      const dx = ev.clientX - startX, dy = ev.clientY - startY
      let { x: nx, y: ny, w: nw, h: nh } = o
      if (dir.includes('e')) nw = Math.max(minW, o.w + dx)
      if (dir.includes('s')) nh = Math.max(minH, o.h + dy)
      if (dir.includes('w')) { nw = Math.max(minW, o.w - dx); nx = o.x + (o.w - nw) }
      if (dir.includes('n')) { nh = Math.max(minH, o.h - dy); ny = Math.max(30, o.y + (o.h - nh)) }
      return { x: nx, y: ny, w: nw, h: nh }
    }
    const onMove = (ev: PointerEvent) => {
      const b = compute(ev)
      setDrag({ x: b.x, y: b.y })
      setSize({ w: b.w, h: b.h })
    }
    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      const b = compute(ev)
      setDrag(null); setSize(null)
      os.setBounds(win.id, b)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const doMinimize = () => {
    setMinimizing(true)
    setTimeout(() => { setMinimizing(false); os.minimizeWindow(win.id) }, 380)
  }

  // memoize app content so dragging doesn't re-render the app
  const content = useMemo(() => {
    const Comp = APP_COMPONENTS[win.appId]
    return <Comp winId={win.id} payload={win.payload} />
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.appId, win.id])

  if (win.minimized && !minimizing) return null

  const resizing = size !== null
  const transitioning = !drag && !resizing

  return (
    <div
      ref={frameRef}
      className={`absolute glass-window rounded-2xl overflow-hidden flex flex-col ${minimizing ? 'anim-minimizing' : 'anim-win-open'}`}
      style={{
        left: x, top: y, width: w, height: h, zIndex: win.z,
        transitionProperty: transitioning ? 'left,top,width,height' : 'none',
        transitionDuration: '.25s',
        transitionTimingFunction: 'cubic-bezier(.2,.9,.3,1)',
        filter: active ? 'none' : 'saturate(.92) brightness(.985)',
      }}
      onMouseDown={() => { if (!active) os.focusWindow(win.id) }}
    >
      {/* title bar */}
      <div
        className="relative h-11 flex-none flex items-center px-3.5 select-none cursor-default"
        onPointerDown={startDrag}
        onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest('.tl-group')) os.toggleMaximize(win.id) }}
      >
        <div className="tl-group group/tl flex items-center gap-2 z-10">
          <button className={`tl ${active ? 'tl-red' : 'tl-dim'}`} onClick={() => os.closeWindow(win.id)} title="Close">
            <X size={9} strokeWidth={3} />
          </button>
          <button className={`tl ${active ? 'tl-yellow' : 'tl-dim'}`} onClick={doMinimize} title="Minimize">
            <Minus size={9} strokeWidth={3} />
          </button>
          <button className={`tl ${active ? 'tl-green' : 'tl-dim'}`} onClick={() => os.toggleMaximize(win.id)} title="Zoom">
            <Plus size={9} strokeWidth={3} />
          </button>
        </div>
        <div className="absolute inset-x-0 text-center text-[13px] font-semibold text-os pointer-events-none truncate px-24">
          {win.title}
        </div>
      </div>
      {/* content */}
      <div className="flex-1 min-h-0 relative" onPointerDown={e => e.stopPropagation()}>
        {content}
      </div>

      {/* resize handles */}
      {!win.maximized && (
        <>
          {(['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as ResizeDir[]).map(dir => (
            <div key={dir} onPointerDown={startResize(dir)}
              className="absolute z-20"
              style={{
                ...(dir.includes('n') ? { top: -3, height: 7 } : {}),
                ...(dir.includes('s') ? { bottom: -3, height: 7 } : {}),
                ...(dir.includes('e') ? { right: -3, width: 7 } : {}),
                ...(dir.includes('w') ? { left: -3, width: 7 } : {}),
                ...(dir === 'n' || dir === 's' ? { left: 12, right: 12, cursor: 'ns-resize' } : {}),
                ...(dir === 'e' || dir === 'w' ? { top: 12, bottom: 12, cursor: 'ew-resize' } : {}),
                ...(dir === 'ne' ? { cursor: 'nesw-resize', width: 12, height: 12 } : {}),
                ...(dir === 'sw' ? { cursor: 'nesw-resize', width: 12, height: 12 } : {}),
                ...(dir === 'nw' ? { cursor: 'nwse-resize', width: 12, height: 12 } : {}),
                ...(dir === 'se' ? { cursor: 'nwse-resize', width: 12, height: 12 } : {}),
              }} />
          ))}
        </>
      )}
    </div>
  )
}

const WindowFrame = memo(WindowFrameInner)
export default WindowFrame

export function useEscapeToClose(winId: string) {
  const os = useOS()
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.metaKey && e.key === 'w') { os.closeWindow(winId) }
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [os, winId])
}
