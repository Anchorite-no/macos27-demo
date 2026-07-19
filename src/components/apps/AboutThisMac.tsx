import AppleLogo from '@/components/icons/AppleLogo'
import type { AppProps } from '@/lib/apps'

export default function AboutThisMac(_props: AppProps) {
  return (
    <div className="h-full flex flex-col items-center pt-6 text-os select-none">
      <div className="w-24 h-24 rounded-[26px] glass-strong flex items-center justify-center mb-3">
        <AppleLogo size={52} className="text-os" />
      </div>
      <div className="text-[21px] font-bold">macOS 27</div>
      <div className="text-[11px] text-os-dim">Version 27.0 (Build 26A100)</div>
      <div className="w-full px-6 mt-4 space-y-1 text-[12px]">
        {[
          ['Chip', 'Apple M5 Ultra (virtual)'],
          ['Memory', '128 GB'],
          ['Startup disk', 'Macintosh HD'],
          ['Serial', 'K1M1W0RK2027'],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between border-b border-black/5 dark:border-white/8 pb-1">
            <span className="text-os-dim">{k}</span><span>{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto pb-4 text-[11px] text-os-dim text-center px-4 leading-relaxed">
        Recreated in the browser by Kimi K3<br />
        <span className="opacity-60">Reg. US Pat. Off. · Made with blur() and love</span>
      </div>
    </div>
  )
}
