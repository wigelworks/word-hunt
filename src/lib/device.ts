/** What differs between phones and tablets: installing, voices and keeping the screen on. */
import { useEffect, useState, useSyncExternalStore } from 'react'

// Android offers its own install prompt. iPad and iPhone use Share → Add to Home Screen.
type InstallPrompt = Event & { prompt: () => Promise<unknown> }
let pending: InstallPrompt | null = null
const listeners = new Set<() => void>()
const change = (next: InstallPrompt | null) => {
  pending = next
  listeners.forEach((listener) => listener())
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    change(event as InstallPrompt)
  })
  window.addEventListener('appinstalled', () => change(null))
}

/** A function that installs the app, or null where the browser offers none. */
export function useInstall(): (() => void) | null {
  const prompt = useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => pending,
  )
  return prompt && (() => void prompt.prompt().finally(() => change(null)))
}

/** True once we know this device has no Hebrew voice, so the words would be silent. */
export function useNoHebrewVoice(): boolean {
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    const synth = window.speechSynthesis
    const check = () => {
      const voices = synth?.getVoices() ?? []
      // An empty list means "not loaded yet". Older Android calls Hebrew "iw".
      if (!synth || voices.length) setMissing(!voices.some((v) => /^(he|iw)/i.test(v.lang)))
    }
    let stopped = false
    // With the clips made on the computer, the device needs no voice of its own.
    fetch('/voice/index.json')
      .then((response) => response.json())
      .catch(() => {
        if (stopped) return
        check()
        synth?.addEventListener('voiceschanged', check)
      })
    return () => {
      stopped = true
      synth?.removeEventListener('voiceschanged', check)
    }
  }, [])
  return missing
}

/** Keeps the screen on while the child is aiming the camera. */
export function useAwake() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | undefined
    let stopped = false
    const take = async () => {
      try {
        const next = await (navigator as any).wakeLock?.request('screen')
        if (stopped) void next?.release()
        else lock = next
      } catch {
        // Refused on low battery. The game works either way.
      }
    }
    const back = () => document.visibilityState === 'visible' && void take()
    void take()
    document.addEventListener('visibilitychange', back)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', back)
      void lock?.release()
    }
  }, [])
}
