# kimi-web-demo — macOS 27 in the browser

A complete macOS 27 desktop simulation that runs entirely in the browser, featuring Apple's 2025 "Liquid Glass" design language — translucent blurred chrome, specular rim highlights, animated gradient wallpapers — plus a full window manager and 10 functional native apps (Finder, Safari, Notes, Calculator, Calendar, Music, Photos, Terminal, Messages, System Settings). Built with React 19 + TypeScript + Vite + Tailwind CSS, all client-side with no backend. Recreated in the browser by Kimi K3.

## Run locally

```bash
npm install
npm run dev
```

Then open the printed localhost URL. Press `Ctrl+Space` for Spotlight, hover the Dock for magnification, and try `neofetch` in Terminal.

## Deployment

The live site is served from the `gh-pages` branch via GitHub Pages (production build of `dist/`, with `.nojekyll`). To refresh it: `npm run build`, then push the contents of `dist/` to the root of `gh-pages`.
