/** Saves the game and the model on the device, so it runs with no network at all. */
import { useSyncExternalStore } from 'react'

const MODELS = 'models-v1'

// '' while unknown or unsupported, 'ready', or a message about progress.
let status = ''
const listeners = new Set<() => void>()
function set(next: string) {
  status = next
  listeners.forEach((listener) => listener())
}

export function useOffline(): string {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => status,
  )
}

async function modelFiles(): Promise<string[]> {
  const adapter = await (navigator as any).gpu?.requestAdapter()
  // The same choice the worker makes.
  const file = adapter?.features.has('shader-f16') ? 'vision_model_q4f16' : 'vision_model_quantized'
  const voice: Record<string, string> = await fetch('/voice/index.json').then((r) => r.json()).catch(() => ({}))
  return [
    ...(Object.keys(voice).length ? ['/voice/index.json', ...Object.values(voice).map((f) => `/voice/${f}`)] : []),
    '/models/siglip/config.json',
    '/models/siglip/preprocessor_config.json',
    `/models/siglip/onnx/${file}.onnx`,
    '/ort/ort-wasm-simd-threaded.asyncify.mjs',
    '/ort/ort-wasm-simd-threaded.asyncify.wasm',
  ]
}

export async function keepOffline() {
  // Needs a certificate the device trusts. Without one the game still works while connected.
  // On this computer the server is always at hand, and a saved copy would only serve old versions.
  if (!('serviceWorker' in navigator) || import.meta.env.DEV || location.hostname === 'localhost') return
  try {
    await navigator.serviceWorker.register('/sw.js')
    await navigator.serviceWorker.ready
    await navigator.storage?.persist?.()
    const cache = await caches.open(MODELS)
    const files = await modelFiles()
    for (const [i, file] of files.entries()) {
      if (await cache.match(file)) continue
      set(`Saving for offline ${i + 1}/${files.length}… keep this open`)
      await cache.add(file)
    }
    set('ready')
  } catch (error) {
    // A certificate that is not trusted lands here: say nothing rather than alarm a child.
    console.warn('Offline copy not made:', error)
    if (status) set('Offline save failed. Reopen while connected')
  }
}
