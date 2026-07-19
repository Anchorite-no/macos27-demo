import type { FsNode } from './os-types'

export const FS: FsNode = {
  name: 'Macintosh HD', type: 'folder', kind: 'disk',
  children: [
    { name: 'Applications', type: 'folder', children: [
      { name: 'Finder', type: 'file', kind: 'app' },
      { name: 'Safari', type: 'file', kind: 'app' },
      { name: 'Notes', type: 'file', kind: 'app' },
      { name: 'Calculator', type: 'file', kind: 'app' },
      { name: 'Calendar', type: 'file', kind: 'app' },
      { name: 'Music', type: 'file', kind: 'app' },
      { name: 'Photos', type: 'file', kind: 'app' },
      { name: 'Terminal', type: 'file', kind: 'app' },
      { name: 'Messages', type: 'file', kind: 'app' },
      { name: 'System Settings', type: 'file', kind: 'app' },
    ]},
    { name: 'Desktop', type: 'folder', children: [
      { name: 'Welcome.txt', type: 'file', kind: 'doc', content: 'Welcome to macOS 27 — Liquid Glass, recreated entirely in the browser.\n\nDouble-click folders in Finder, press Ctrl+Space for Spotlight, and try the Terminal (type `neofetch`).' },
      { name: 'Design Notes.txt', type: 'file', kind: 'doc', content: 'Liquid Glass principles:\n\n1. Translucency reveals context.\n2. Specular highlights define edges.\n3. Depth comes from blur, not shadow alone.\n4. Motion should feel like physics, not robotics.' },
    ]},
    { name: 'Documents', type: 'folder', children: [
      { name: 'Projects', type: 'folder', children: [
        { name: 'Aurora UI.sketch', type: 'file', kind: 'doc', content: 'Aurora UI — an exploration of refractive surfaces and chromatic bloom.' },
        { name: 'Roadmap 2027.txt', type: 'file', kind: 'doc', content: 'Q1: Ship Liquid Glass.\nQ2: Ambient intelligence.\nQ3: Holographic Dock (maybe).\nQ4: Rest.' },
      ]},
      { name: 'Recipes.txt', type: 'file', kind: 'doc', content: 'Perfect espresso:\n18g in, 36g out, 27 seconds.\n\nSourdough:\n500g flour, 375g water, 100g starter, 10g salt.' },
      { name: 'Travel Plans.txt', type: 'file', kind: 'doc', content: 'Kyoto in autumn. Yosemite in spring. Reykjavik whenever the aurora forecast is good.' },
    ]},
    { name: 'Downloads', type: 'folder', children: [
      { name: 'liquid-glass-paper.pdf', type: 'file', kind: 'doc', content: 'On the Optical Qualities of Interface Materials — a treatise on blur, saturation, and specular rims.' },
      { name: 'wallpaper-pack.zip', type: 'file', kind: 'doc', content: 'Six gradient wallpapers. You already have them.' },
    ]},
    { name: 'Pictures', type: 'folder', children: [
      { name: 'gradient-01.png', type: 'file', kind: 'image' },
      { name: 'gradient-02.png', type: 'file', kind: 'image' },
      { name: 'aurora-capture.png', type: 'file', kind: 'image' },
    ]},
    { name: 'Music', type: 'folder', children: [] },
    { name: 'Library', type: 'folder', children: [
      { name: 'Preferences', type: 'folder', children: [] },
      { name: 'Caches', type: 'folder', children: [] },
    ]},
  ],
}

export function resolvePath(path: string[]): FsNode | null {
  let node: FsNode = FS
  for (const seg of path) {
    if (seg === '/' || seg === '') continue
    const next = node.children?.find(c => c.name === seg)
    if (!next) return null
    node = next
  }
  return node
}

export function allFiles(node: FsNode = FS, prefix = ''): { path: string; node: FsNode }[] {
  const out: { path: string; node: FsNode }[] = []
  for (const c of node.children ?? []) {
    const p = prefix ? `${prefix}/${c.name}` : c.name
    out.push({ path: p, node: c })
    if (c.type === 'folder') out.push(...allFiles(c, p))
  }
  return out
}
