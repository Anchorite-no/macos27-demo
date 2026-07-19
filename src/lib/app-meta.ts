import type { AppId } from './os-types'

export interface AppMeta {
  id: AppId
  name: string
  keywords: string
  docked: boolean
}

export const APP_META: AppMeta[] = [
  { id: 'finder', name: 'Finder', keywords: 'files folders browse finder', docked: true },
  { id: 'safari', name: 'Safari', keywords: 'browser web internet safari', docked: true },
  { id: 'notes', name: 'Notes', keywords: 'notes write text memo', docked: true },
  { id: 'calendar', name: 'Calendar', keywords: 'calendar events schedule dates', docked: true },
  { id: 'music', name: 'Music', keywords: 'music songs play audio', docked: true },
  { id: 'photos', name: 'Photos', keywords: 'photos pictures images gallery', docked: true },
  { id: 'messages', name: 'Messages', keywords: 'messages chat imessage text', docked: true },
  { id: 'terminal', name: 'Terminal', keywords: 'terminal shell command cli console', docked: true },
  { id: 'calculator', name: 'Calculator', keywords: 'calculator math arithmetic', docked: true },
  { id: 'settings', name: 'System Settings', keywords: 'settings preferences system appearance wallpaper dock', docked: true },
  { id: 'about', name: 'About This Mac', keywords: 'about mac info system version', docked: false },
]
