/** Short game sounds, made in the browser so there are no audio files. */
let context: AudioContext | undefined
let muted = localStorage.getItem('muted') === 'yes'

export const isMuted = () => muted
export function setMuted(value: boolean) {
  muted = value
  localStorage.setItem('muted', value ? 'yes' : 'no')
}

function note(frequency: number, start: number, length: number, type: OscillatorType = 'triangle', volume = 0.18, slide = frequency) {
  if (muted) return
  context ??= new AudioContext()
  void context.resume()
  const at = context.currentTime + start
  const tone = context.createOscillator()
  const gain = context.createGain()
  tone.type = type
  tone.frequency.setValueAtTime(frequency, at)
  tone.frequency.exponentialRampToValueAtTime(slide, at + length)
  gain.gain.setValueAtTime(0.001, at)
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.001, at + length)
  tone.connect(gain).connect(context.destination)
  tone.start(at)
  tone.stop(at + length + 0.02)
}

/** A short tap of vibration on phones that have it. iPads ignore this. */
export function buzz(pattern: number | number[]) {
  // Browsers refuse vibration before the first touch, and say so loudly.
  if (!muted && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(pattern)
}

/** Plays a recording through the same audio output, which iPads allow without a fresh tap. */
let playing: AudioBufferSourceNode | undefined
let element: HTMLAudioElement | undefined

export async function playClip(clip: Blob) {
  playing?.stop()
  element?.pause()
  context ??= new AudioContext()
  await context.resume()
  let buffer: AudioBuffer
  try {
    buffer = await context.decodeAudioData(await clip.arrayBuffer())
  } catch {
    // Some browsers cannot decode their own recordings this way (Safari's MP4 pieces): let an audio element play it.
    const url = URL.createObjectURL(clip)
    element = new Audio(url)
    element.onended = () => URL.revokeObjectURL(url)
    return element.play()
  }
  const source = context.createBufferSource()
  source.buffer = buffer
  source.connect(context.destination)
  // A new word cuts off the one before it.
  playing = source
  source.start()
}

export const sounds = {
  tap: () => note(420, 0, 0.09, 'sine', 0.2, 720),
  spot: () => [880, 1320].forEach((f, i) => note(f, i * 0.07, 0.14, 'sine', 0.12)),
  win: () => {
    ;[523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.28))
    ;[1047, 1319, 1568].forEach((f) => note(f, 0.48, 0.7, 'triangle', 0.09))
    ;[2093, 2637, 3136, 2637].forEach((f, i) => note(f, 0.6 + i * 0.08, 0.12, 'sine', 0.05))
  },
  oops: () => note(330, 0, 0.3, 'sine', 0.18, 180),
}
