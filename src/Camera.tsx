import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { useAwake } from './lib/device'
import type { Score } from './lib/match'
import type { Dtype, Part, Request } from './lib/worker'

const SIZE = 224
/** A parent's photo is searched in parts, so it is taken larger than a frame. */
const PHOTO = 448

type Props = {
  onResult?: (ranked: Score[], ms: number, embedding: number[]) => void
  /** false: no stream of frames to the model, only photos taken with `shoot`. */
  live?: boolean
  /** Set by the camera: takes a photo, returns it to show (never stored) and sends it to the model. */
  shoot?: MutableRefObject<(() => string | null) | null>
  onPhoto?: (parts: Part[]) => void
  paused?: boolean
  dtype?: Dtype
  onReady?: (info: string) => void
  /** Lights the frame when the object is found. */
  success?: boolean
}

/** Live camera square. Frames go to the model on this device and are then thrown away. */
export function Camera({ onResult, paused = false, dtype, onReady, success = false, live = true, shoot, onPhoto }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | string>('loading')
  const latest = useRef({ onResult, onReady, paused, onPhoto, live })
  latest.current = { onResult, onReady, paused, onPhoto, live }
  const [attempt, setAttempt] = useState(0)
  useAwake()

  // Phones take the camera away when the child switches apps. Start it again on return.
  useEffect(() => {
    const back = () => {
      const track = (video.current?.srcObject as MediaStream | null)?.getVideoTracks()[0]
      if (document.visibilityState !== 'visible') return
      if (track?.readyState === 'ended') setAttempt((n) => n + 1)
      else if (!latest.current.paused) video.current?.play().catch(() => {})
    }
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [])

  useEffect(() => {
    if (paused) video.current?.pause()
    else video.current?.play().catch(() => {})
  }, [paused])

  useEffect(() => {
    let stopped = false
    let stream: MediaStream | undefined
    let timer: number | undefined
    setStatus('loading')
    const worker = new Worker(new URL('./lib/worker.ts', import.meta.url), { type: 'module' })
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = SIZE
    const context = canvas.getContext('2d', { willReadFrequently: true })!

    const still = document.createElement('canvas')
    still.width = still.height = PHOTO
    const stillContext = still.getContext('2d', { willReadFrequently: true })!
    let ready = false
    if (shoot) shoot.current = () => {
      const v = video.current
      if (!ready || !v || v.readyState < 2) return null
      const side = Math.min(v.videoWidth, v.videoHeight)
      stillContext.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, PHOTO, PHOTO)
      const shown = still.toDataURL('image/jpeg', 0.8)
      const pixels = stillContext.getImageData(0, 0, PHOTO, PHOTO).data
      worker.postMessage({ type: 'photo', pixels, size: PHOTO } satisfies Request, [pixels.buffer])
      return shown
    }

    const send = () => {
      const v = video.current
      if (stopped || !latest.current.live) return
      if (!v || latest.current.paused || v.readyState < 2) {
        timer = window.setTimeout(send, 200)
        return
      }
      const side = Math.min(v.videoWidth, v.videoHeight)
      context.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, SIZE, SIZE)
      const pixels = context.getImageData(0, 0, SIZE, SIZE).data
      worker.postMessage({ type: 'frame', pixels, size: SIZE } satisfies Request, [pixels.buffer])
    }

    worker.onmessage = ({ data }) => {
      if (stopped) return
      if (data.type === 'ready') {
        ready = true
        setStatus('ready')
        latest.current.onReady?.(data.info)
        send()
      } else if (data.type === 'result') {
        // A frame sent before a pause must not change what is on screen.
        if (!latest.current.paused) latest.current.onResult?.(data.ranked, data.ms, data.embedding)
        timer = window.setTimeout(send, 100)
      } else if (data.type === 'photo') {
        latest.current.onPhoto?.(data.parts)
      } else setStatus(data.message)
    }
    worker.onerror = (event) => setStatus(event.message || 'The model could not start')

    ;(async () => {
      try {
        if (!navigator.mediaDevices) throw new Error('The camera needs an https:// address')
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        if (stopped) return stream.getTracks().forEach((t) => t.stop())
        video.current!.srcObject = stream
        // play() rejects if a parent accepted before the camera started. That is fine.
        await video.current!.play().catch(() => {})
        worker.postMessage({ type: 'load', dtype } satisfies Request)
      } catch (error) {
        setStatus(String((error as Error).message))
      }
    })()

    return () => {
      stopped = true
      if (shoot) shoot.current = null
      window.clearTimeout(timer)
      worker.terminate()
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [dtype, attempt])

  const failed = status !== 'loading' && status !== 'ready'
  return (
    <div className={`camera${success ? ' success' : ''}${status === 'ready' && !paused ? ' live' : ''}`}>
      <video ref={video} playsInline muted />
      <span className="corners" />
      {status === 'loading' && (
        <div className="overlay">
          <span>מִתְכּוֹנְנִים…</span>
        </div>
      )}
      {failed && (
        <div className="overlay">
          <span>הַמַּצְלֵמָה לֹא עוֹבֶדֶת</span>
          <small dir="ltr">{status}</small>
          <button className="ww-btn ww-btn--primary" onClick={() => setAttempt((n) => n + 1)}>שׁוּב</button>
        </div>
      )}
    </div>
  )
}
