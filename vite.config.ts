import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { Connect } from 'vite'
import { defineConfig, type Plugin } from 'vite'

// The iPad's camera needs HTTPS. The two headers let the model use several cores.
const headers = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

// Playing on this computer needs no certificate: browsers allow the camera on http://localhost.
const local = process.env.WORD_HUNT_LOCAL === 'yes'

// Made by scripts/make-certificate.sh. The iPad can be told to trust this one.
const certificate = !local && existsSync('.cache/certs/server.pem')
  ? { key: readFileSync('.cache/certs/server.key'), cert: readFileSync('.cache/certs/server.pem') }
  : undefined

/** Writes the service worker with the list of files that make up the app. */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    generateBundle(_, bundle) {
      // The bundled copy of the runtime is unused: the app loads the one in /ort.
      const built = Object.keys(bundle).filter((f) => !f.endsWith('.wasm') && f !== 'index.html')
      const files = ['/', '/manifest.webmanifest', '/icons/icon-180.png', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable.png', ...built.map((f) => `/${f}`)]
      const source = readFileSync('src/sw.js', 'utf8')
      const version = createHash('sha256').update(source + files.join() + readFileSync('index.html', 'utf8')).digest('hex').slice(0, 10)
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: source.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files)) })
    },
  }
}

/**
 * The iPad sends words a parent typed (no niqqud yet) to POST /api/new-words. They are kept in inbox/new-words.json
 * on this laptop, where the niqqud is added and they go into src/words.json with `from` naming their id.
 */
function inbox(): Plugin {
  const file = 'inbox/new-words.json'
  const take: Connect.NextHandleFunction = (request, response, next) => {
    if (request.url !== '/api/new-words' || request.method !== 'POST') return next()
    let body = ''
    request.on('data', (chunk) => {
      body += chunk
      if (body.length > 2_000_000) request.destroy()
    })
    request.on('end', () => {
      try {
        const words = JSON.parse(body) as { id: string; text: string; views: number[][] }[]
        const kept: Record<string, unknown> = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
        for (const w of words) {
          if (typeof w.id !== 'string' || !/^new-\d+$/.test(w.id) || typeof w.text !== 'string' || w.text.length > 40) continue
          kept[w.id] = { text: w.text, views: w.views, received: new Date().toISOString() }
        }
        mkdirSync('inbox', { recursive: true })
        writeFileSync(file, JSON.stringify(kept, null, 1) + '\n')
        response.statusCode = 200
        response.end('kept')
      } catch {
        response.statusCode = 400
        response.end('not understood')
      }
    })
  }
  return {
    name: 'inbox',
    configureServer: (server) => void server.middlewares.use(take),
    configurePreviewServer: (server) => void server.middlewares.use(take),
  }
}

export default defineConfig({
  plugins: [react(), offline(), inbox(), ...(local || certificate ? [] : [basicSsl()])],
  server: { headers, https: certificate },
  preview: { headers, https: certificate },
  worker: { format: 'es' },
})
