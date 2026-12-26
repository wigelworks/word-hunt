import { describe, expect, it } from 'vitest'
import words from '../words.json'
import speech from '../speech.json'
import { letterName, letters } from './letters'
import { between, judge } from './trace'
import { found, rank, recognize } from './match'
import { PER_CHEST, PRIZES, ROOMS, chestPrize, unlocked } from './progress'
import { GOAL, PAIRS, STAGES, clusters, isPair, levelOf, stageOf, stageWords } from './niqqud'

describe('word list', () => {
  it('has unique ids', () => expect(new Set(words.map((w) => w.id)).size).toBe(words.length))
})

describe('matching', () => {
  const vectors = { a: [1, 0], b: [0, 1] }
  it('ranks the closest word first', () => expect(rank([2, 0.1], vectors)[0].id).toBe('a'))
  it('is not sure when nothing matches', () => {
    expect(recognize(rank([-1, -1], vectors))).toBeNull()
    expect(found(rank([-1, -1], vectors), 'a')).toBe(false)
  })
  it('accepts a close third but not a distant one', () => {
    const ranked = [{ id: 'a', score: 0.5 }, { id: 'b', score: 0.4 }, { id: 'c', score: 0.3 }]
    expect(found(ranked, 'c')).toBe(true)
    expect(found([ranked[0], { id: 'b', score: 0.01 }], 'b')).toBe(false)
  })
})

describe('vowel stages', () => {
  it('teaches a word only after all of its vowels', () => {
    expect(stageOf('סַל')).toBe(0)
    expect(stageOf('מִטָּה')).toBe(1)
    expect(stageOf('כּוֹבַע')).toBe(2)
    expect(stageOf('סֵפֶר')).toBe(3)
    expect(stageOf('דֻּבִּי')).toBe(4)
  })
  it('tells shuruk from a dagesh in vav', () => {
    expect(clusters('כַּדּוּר').map((c) => c.vowel)).toEqual(['a', undefined, 'u', undefined])
    expect(stageOf('תַּפּוּז')).toBe(4)
  })
  it('has enough words in every level to reach the goal, each word in one level', () => {
    const levels = [...STAGES.keys(), PAIRS]
    levels.forEach((i) => expect(stageWords(i).length).toBeGreaterThanOrEqual(GOAL))
    expect(levels.flatMap((i) => stageWords(i))).toHaveLength(words.length)
  })
  it('keeps two-word names out of the vowel levels, for their own level after them', () => {
    expect(STAGES.flatMap((_, i) => stageWords(i)).some((w) => isPair(w.he))).toBe(false)
    expect(stageWords(PAIRS).every((w) => isPair(w.he))).toBe(true)
    expect(levelOf('מִבְרֶשֶׁת שִׁנַּיִם')).toBe(PAIRS)
    expect(PAIRS).toBe(STAGES.length)
  })
  it('lights only the syllable being learned in each lesson', () => {
    STAGES.forEach((s) => s.syllables.forEach((syllable) => expect(clusters(syllable).some((c) => c.vowel === s.vowel)).toBe(true)))
  })
})

describe('progress', () => {
  it('puts every word in exactly one room', () => {
    expect(ROOMS.flatMap((r) => r.words).sort()).toEqual(words.map((w) => w.id).sort())
  })
  it('gives a prize at each full chest, in order', () => {
    expect(chestPrize(0)).toBeUndefined()
    expect(chestPrize(2)).toBeUndefined()
    expect(chestPrize(PER_CHEST)).toBe(PRIZES[0])
    expect(chestPrize(PER_CHEST * 2)).toBe(PRIZES[1])
    expect(chestPrize(PER_CHEST * (PRIZES.length + 1))).toBeUndefined()
    expect(unlocked(PER_CHEST * 2 + 1)).toHaveLength(2)
  })
})

describe('letters', () => {
  it('keeps niqqud with its letter', () => {
    const parts = letters('כִּסֵּא')
    expect(parts.map((p) => p.base)).toEqual(['כ', 'ס', 'א'])
    expect(parts[0].shown.length).toBeGreaterThan(1)
  })
  it('can name every letter of every word', () => {
    for (const word of words) for (const { base } of letters(word.he)) expect(letterName(base)).not.toBe(base)
  })
})

describe('tracing', () => {
  const line = Array.from({ length: 20 }, (_, i) => ({ x: i * 10, y: 0 }))
  it('passes a traced shape', () => expect(judge(line, line, 15).passed).toBe(true))
  it('fails a half-traced shape', () => expect(judge(line, line.slice(0, 8), 15).passed).toBe(false))
  it('fails scribbling over everything', () => {
    const scribble = Array.from({ length: 400 }, (_, i) => ({ x: (i % 20) * 10, y: Math.floor(i / 20) * 20 }))
    expect(judge(line, scribble, 15).passed).toBe(false)
  })
  it('fills the gaps of a fast stroke', () => expect(between({ x: 0, y: 0 }, { x: 100, y: 0 }, 10)).toHaveLength(10))
})

describe('voice', () => {
  const spoken = new Set(Object.keys(speech).map((k) => k.normalize('NFC')))
  it('can say every word, lesson and letter name', () => {
    const texts = [...words.map((w) => w.he), ...STAGES.flatMap((s) => [s.name, ...s.syllables]), ...words.flatMap((w) => letters(w.he).map((l) => letterName(l.base)))]
    expect(texts.filter((t) => !spoken.has(t.normalize('NFC')))).toEqual([])
  })
})
