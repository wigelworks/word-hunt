/**
 * The words of our own home: a parent walks around with the camera and picks what is really there.
 * For each object we keep what the model saw (its image embedding, a list of numbers), never a photo,
 * so the hunt also recognises that very object. Everything stays on this device.
 */
import { MIN_SCORE, normalize } from './match'
import type { Part } from './worker'

export type HomeItem = {
  id: string
  /** Image embeddings of this object, unit length, one per time a parent added it. */
  views: number[][]
}

const KEY = 'home-words'
const ONLY = 'home-only'
/** A few angles are enough; more only fill the storage. */
export const MAX_VIEWS = 4

// Starting values for matching the camera against the stored views. Tune them in a real home (owner test).
/** Cosine similarity a frame needs with one of the object's own views. */
export const HOME_MIN = 0.8
/** ...and by how much it must beat every other object of the home. */
export const HOME_MARGIN = 0.03

export function homeItems(): HomeItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

function save(items: HomeItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items))
}

export const homeIds = () => new Set(homeItems().map((item) => item.id))

/** Adds an object, or one more view of it. Four decimals keep the storage small and lose nothing that matters. */
export function addView(id: string, embedding: ArrayLike<number>) {
  const items = homeItems()
  const view = normalize(embedding).map((x) => Math.round(x * 1e4) / 1e4)
  const item = items.find((i) => i.id === id)
  if (item) item.views = [...item.views, view].slice(-MAX_VIEWS)
  else items.push({ id, views: [view] })
  save(items)
}

export function removeHome(id: string) {
  save(homeItems().filter((item) => item.id !== id))
}

/** Play only with the words of our home (when there are any). */
export const homeOnly = () => localStorage.getItem(ONLY) === 'yes' && homeItems().length > 0
export const setHomeOnly = (on: boolean) => localStorage.setItem(ONLY, on ? 'yes' : 'no')

export type Find = { id: string; score: number; embedding: number[] }

/**
 * What a photo shows: each word once, with the part of the photo where it scored best (that part's embedding is
 * the best view of the object). Sure finds first; at least `least` even when none is sure, so there is a choice.
 */
export function photoFinds(parts: Part[], most = 6, least = 3): Find[] {
  const best = new Map<string, Find>()
  for (const part of parts) {
    for (const { id, score } of part.ranked) {
      if ((best.get(id)?.score ?? -1) < score) best.set(id, { id, score, embedding: part.embedding })
    }
  }
  const all = [...best.values()].sort((a, b) => b.score - a.score)
  const sure = all.filter((f) => f.score >= MIN_SCORE)
  return (sure.length >= least ? sure : all.slice(0, least)).slice(0, most)
}

const cosine = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i], 0)

/** Is this camera frame our own copy of the target object? */
export function homeMatch(embedding: ArrayLike<number>, target: string, items = homeItems()): boolean {
  const own = items.find((item) => item.id === target)
  if (!own) return false
  const unit = normalize(embedding)
  const best = (item: HomeItem) => Math.max(...item.views.map((view) => cosine(unit, view)))
  const mine = best(own)
  const others = Math.max(-1, ...items.filter((item) => item !== own).map(best))
  return mine >= HOME_MIN && mine >= others + HOME_MARGIN
}

/**
 * Words a parent typed for an object the game does not know yet, without niqqud. They wait on this device and are
 * sent to the laptop (when it can be reached), where the niqqud, the voice and a picture are added; the next update
 * brings the word back with `from` naming this id, and `adopt` moves its views over.
 */
export type NewWord = { id: string; text: string; views: number[][]; sent?: boolean }
const NEW = 'new-words'

export function newWords(): NewWord[] {
  try {
    return JSON.parse(localStorage.getItem(NEW) ?? '[]')
  } catch {
    return []
  }
}
const saveNew = (words: NewWord[]) => localStorage.setItem(NEW, JSON.stringify(words))

export function addNewWord(text: string, embedding: ArrayLike<number>): NewWord {
  const word: NewWord = { id: `new-${Date.now()}`, text: text.trim(), views: [normalize(embedding).map((x) => Math.round(x * 1e4) / 1e4)] }
  saveNew([...newWords(), word])
  return word
}

export const removeNewWord = (id: string) => saveNew(newWords().filter((w) => w.id !== id))

/** Sends the words not sent yet to the laptop. Fine to fail: the iPad may be away from home. */
export async function sendNewWords() {
  const waiting = newWords().filter((w) => !w.sent)
  if (waiting.length === 0) return
  const response = await fetch('/api/new-words', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(waiting) })
  if (!response.ok) throw new Error(`laptop said ${response.status}`)
  const sent = new Set(waiting.map((w) => w.id))
  saveNew(newWords().map((w) => (sent.has(w.id) ? { ...w, sent: true } : w)))
}

/** Words that came back with niqqud (`from` in words.json) become ordinary home words, keeping their views. */
export function adopt(words: { id: string; from?: string }[]) {
  const waiting = newWords()
  const back = words.filter((w) => w.from && waiting.some((n) => n.id === w.from))
  if (back.length === 0) return
  const items = homeItems()
  for (const word of back) {
    const views = waiting.find((n) => n.id === word.from)!.views
    const item = items.find((i) => i.id === word.id)
    if (item) item.views = [...item.views, ...views].slice(-MAX_VIEWS)
    else items.push({ id: word.id, views })
  }
  save(items)
  saveNew(waiting.filter((n) => !back.some((w) => w.from === n.id)))
}
