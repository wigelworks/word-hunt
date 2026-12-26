import list from '../words.json'
import { undress } from './progress'
import { playClip } from './sound'
import { clipUrl, recording } from './voice'

export type Word = (typeof list)[number]
export const WORDS: Word[] = list
export const byId = (id: string) => WORDS.find((w) => w.id === id)!

const KEY = 'collection'

export function collection(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return saved.filter((id: string) => WORDS.some((w) => w.id === id))
  } catch {
    return []
  }
}

/** Starts the game over: forgets the collected words, and with them the stars and level. */
export function reset() {
  localStorage.removeItem(KEY)
  // Lessons start over too. Recordings are the family's work, so they stay.
  localStorage.removeItem('stage-opened')
  localStorage.removeItem('lessons-seen')
  undress()
}

/** Adds a word, and says whether it is a new one. */
export function collect(id: string): boolean {
  const have = collection()
  if (have.includes(id)) return false
  localStorage.setItem(KEY, JSON.stringify([...have, id]))
  return true
}

/** The family's recording if there is one, then the made clip, then the device's Hebrew voice. */
export function say(text: string) {
  const clip = recording(text)
  if (clip) {
    window.speechSynthesis?.cancel()
    void playClip(clip).catch((error) => console.warn("Recording not played:", error))
    return
  }
  const url = clipUrl(text)
  if (url) {
    window.speechSynthesis?.cancel()
    void fetch(url).then((response) => response.blob()).then(playClip)
    return
  }
  if (!('speechSynthesis' in window)) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'he-IL'
  speechSynthesis.cancel()
  speechSynthesis.speak(utterance)
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
