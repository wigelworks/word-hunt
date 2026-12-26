/**
 * Learning to read one vowel sound at a time. Each stage adds a sound, and its words
 * use that sound plus earlier ones only. Marks that sound the same are taught together.
 */
import list from '../words.json'
import type { Word } from './words'
import { homeIds, homeOnly } from './home'

export type Vowel = 'a' | 'i' | 'o' | 'e' | 'u'

export type Stage = {
  vowel: Vowel
  name: string
  /** Each mark on a letter. The letter is faded out so that the mark stands out. */
  marks: string[]
  /** Practice syllables for the lesson. */
  syllables: string[]
}

/** In teaching order. */
export const STAGES: Stage[] = [
  { vowel: 'a', name: 'קָמָץ וּפַתָּח', marks: ['בָ', 'בַ'], syllables: ['בָּ', 'מַ', 'לָ', 'שַׁ'] },
  { vowel: 'i', name: 'חִירִיק', marks: ['בִ'], syllables: ['בִּ', 'מִ', 'לִ', 'שִׁ'] },
  { vowel: 'o', name: 'חוֹלָם', marks: ['בֹ', 'וֹ'], syllables: ['בּוֹ', 'מוֹ', 'לוֹ', 'שׁוֹ'] },
  { vowel: 'e', name: 'צֵירֵי וְסֶגּוֹל', marks: ['בֵ', 'בֶ'], syllables: ['בֵּ', 'מֶ', 'לֵ', 'שֶׁ'] },
  { vowel: 'u', name: 'שׁוּרוּק וְקֻבּוּץ', marks: ['וּ', 'בֻ'], syllables: ['בּוּ', 'מֻ', 'לוּ', 'שֻׁ'] },
]

const MARKS: Record<string, Vowel> = {
  'ַ': 'a', 'ָ': 'a', 'ֲ': 'a',
  'ִ': 'i',
  'ֹ': 'o', 'ֺ': 'o', 'ֳ': 'o',
  'ֵ': 'e', 'ֶ': 'e', 'ֱ': 'e',
  'ֻ': 'u',
}
const DAGESH = 'ּ'

export type Cluster = { text: string; vowel?: Vowel }

/** Splits a word into letters with their marks, and says which vowel each one carries. */
export function clusters(word: string): Cluster[] {
  const out: Cluster[] = []
  for (const char of word.normalize('NFD')) {
    if (/\p{Mn}/u.test(char) && out.length > 0) out[out.length - 1].text += char
    else out.push({ text: char })
  }
  for (const [i, cluster] of out.entries()) {
    cluster.vowel = [...cluster.text].map((c) => MARKS[c]).find(Boolean)
    // Shuruk: a vav with a dot, after a letter that has no vowel of its own.
    if (!cluster.vowel && cluster.text.startsWith('ו') && cluster.text.includes(DAGESH) && i > 0 && !out[i - 1].vowel) cluster.vowel = 'u'
  }
  return out
}

/** The stage a word belongs to: that of its latest-taught vowel. */
export function stageOf(word: string): number {
  return Math.max(0, ...clusters(word).map((c) => STAGES.findIndex((s) => s.vowel === c.vowel)))
}

/** A name of two words (מִבְרֶשֶׁת שִׁנַּיִם). These wait for their own level, after all the vowels. */
export const isPair = (word: string) => word.trim().includes(' ')

/** The level after the five vowels: names of two words. */
export const PAIRS = STAGES.length
export const PAIRS_NAME = 'שְׁתֵּי מִלִּים'
/** After the two-word level, all words are mixed. */
export const MIX = PAIRS + 1

/** The level a word belongs to: its latest-taught vowel, or the two-word level. */
export const levelOf = (word: string): number => (isPair(word) ? PAIRS : stageOf(word))

export const stageWords = (stage: number): Word[] => list.filter((w) => levelOf(w.he) === stage)

/** New words a child collects in a stage before the next one opens. */
export const GOAL = 4

/**
 * New words needed in a stage. Playing only with our home's words, a stage with fewer of them asks for fewer,
 * so the game never waits for objects the home does not have.
 */
export function goalOf(stage: number): number {
  if (!homeOnly()) return GOAL
  const home = homeIds()
  const mine = stageWords(stage).filter((w) => home.has(w.id)).length
  return mine > 0 ? Math.min(GOAL, mine) : GOAL
}

export const found = (stage: number, have: string[]) => stageWords(stage).filter((w) => have.includes(w.id)).length

const OPENED = 'stage-opened' // set by a parent
const SEEN = 'lessons-seen'

/** The level being learned: a vowel, then PAIRS (two-word names), then MIX (all words mixed). */
export function currentStage(have: string[]): number {
  let stage = 0
  while (stage < MIX && found(stage, have) >= goalOf(stage)) stage++
  return Math.max(stage, Number(localStorage.getItem(OPENED) ?? 0))
}

/** A parent can jump ahead for a child who already knows the earlier sounds. */
export const openStage = (stage: number) => localStorage.setItem(OPENED, String(stage))

export function lessonSeen(stage: number): boolean {
  return (localStorage.getItem(SEEN) ?? '').split(',').includes(String(stage))
}
export function markSeen(stage: number) {
  if (!lessonSeen(stage)) localStorage.setItem(SEEN, `${localStorage.getItem(SEEN) ?? ''},${stage}`)
}
