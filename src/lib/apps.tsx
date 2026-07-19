import { memo } from 'react'
import type { ComponentType } from 'react'
import type { AppId } from './os-types'
import Finder from '@/components/apps/Finder'
import Safari from '@/components/apps/Safari'
import Notes from '@/components/apps/Notes'
import Calculator from '@/components/apps/Calculator'
import CalendarApp from '@/components/apps/CalendarApp'
import Music from '@/components/apps/Music'
import Photos from '@/components/apps/Photos'
import Terminal from '@/components/apps/Terminal'
import Messages from '@/components/apps/Messages'
import Settings from '@/components/apps/Settings'
import AboutThisMac from '@/components/apps/AboutThisMac'

export interface AppProps { winId: string; payload?: unknown }

export const APP_COMPONENTS: Record<AppId, ComponentType<AppProps>> = {
  finder: memo(Finder),
  safari: memo(Safari),
  notes: memo(Notes),
  calculator: memo(Calculator),
  calendar: memo(CalendarApp),
  music: memo(Music),
  photos: memo(Photos),
  terminal: memo(Terminal),
  messages: memo(Messages),
  settings: memo(Settings),
  about: memo(AboutThisMac),
}
