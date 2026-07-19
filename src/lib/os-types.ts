export type AppId =
  | 'finder' | 'safari' | 'notes' | 'calculator' | 'calendar'
  | 'music' | 'photos' | 'terminal' | 'messages' | 'settings' | 'about'

export interface Bounds { x: number; y: number; w: number; h: number }

export interface WindowState extends Bounds {
  id: string
  appId: AppId
  title: string
  z: number
  minimized: boolean
  maximized: boolean
  prev?: Bounds
  payload?: unknown
}

export type ThemeMode = 'light' | 'dark' | 'auto'

export interface Prefs {
  theme: ThemeMode
  wallpaper: string
  dockSize: number
  dockMag: boolean
}

export interface FsNode {
  name: string
  type: 'folder' | 'file'
  kind?: 'app' | 'doc' | 'image' | 'folder' | 'disk'
  children?: FsNode[]
  content?: string
}
