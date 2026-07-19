import { OSProvider, useOS } from '@/lib/os-context'
import Desktop from '@/components/Desktop'
import { BootScreen, LockScreen } from '@/components/LockScreen'

function Shell() {
  const os = useOS()
  return (
    <div className="h-full w-full relative overflow-hidden bg-black">
      <Desktop />
      {os.locked && os.booted && <LockScreen />}
      {!os.booted && <BootScreen />}
    </div>
  )
}

export default function App() {
  return (
    <OSProvider>
      <Shell />
    </OSProvider>
  )
}
