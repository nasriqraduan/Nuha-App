import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Inject the real, hash-named build output into the service worker's
 * precache list.
 *
 * Without this the worker only caches the HTML shell. The first visit
 * fetches the JS and CSS *before* the worker is controlling the page,
 * so those requests never reach its fetch handler and never get
 * cached — and the next offline launch renders a blank screen. The
 * asset names contain content hashes, so a static sw.js cannot know
 * them; they have to be stamped in at build time.
 */
function precacheServiceWorker(): Plugin {
  let emitted: string[] = []
  return {
    name: 'precache-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      emitted = Object.keys(bundle)
    },
    closeBundle() {
      const outDir = path.resolve(process.cwd(), 'dist')
      const swPath = path.join(outDir, 'sw.js')
      if (!fs.existsSync(swPath)) return

      // static files copied from public/ that must also work offline
      const staticFiles = [
        'manifest.webmanifest',
        'icon.svg',
        'icon-192.png',
        'icon-512.png',
        'icon-maskable-512.png',
      ].filter(f => fs.existsSync(path.join(outDir, f)))

      const list = [...new Set([...emitted, ...staticFiles])].filter(f => f !== 'sw.js')

      const src = fs
        .readFileSync(swPath, 'utf8')
        .replace('/*__PRECACHE__*/[]', JSON.stringify(list))
        // a fresh cache name per build, so a redeploy replaces the old one
        .replace('__BUILD__', Date.now().toString(36))

      fs.writeFileSync(swPath, src)
      // eslint-disable-next-line no-console
      console.log(`  precached ${list.length} files into sw.js`)
    },
  }
}

/**
 * GitHub Pages serves a project site from a sub-path
 * (https://<user>.github.io/Nuha-App/), so the build needs a base
 * to match. Everything else in the app derives its paths from
 * `import.meta.env.BASE_URL`, which keeps a root deploy working too.
 *
 * The deploy workflow sets BASE_PATH=/Nuha-App/.
 */
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), precacheServiceWorker()],
})
