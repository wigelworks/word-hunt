import { beforeEach, describe, expect, it } from 'vitest'
import { MAX_VIEWS, addNewWord, addView, adopt, homeItems, homeMatch, homeOnly, newWords, photoFinds, removeHome, setHomeOnly } from './home'
import { GOAL, STAGES, currentStage, goalOf, stageWords } from './niqqud'

// Node has no localStorage: a small one in memory.
const store = new Map<string, string>()
globalThis.localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() { return store.size },
} as Storage

const unit = (...v: number[]) => v

describe('our home', () => {
  beforeEach(() => store.clear())

  it('adds objects, keeps a few views each, and forgets them', () => {
    for (let i = 0; i < MAX_VIEWS + 2; i++) addView('chair', unit(1, i / 10))
    addView('cup', unit(0, 1))
    expect(homeItems().map((i) => i.id)).toEqual(['chair', 'cup'])
    expect(homeItems()[0].views).toHaveLength(MAX_VIEWS)
    removeHome('chair')
    expect(homeItems().map((i) => i.id)).toEqual(['cup'])
  })

  it('knows our own object, and not one that looks more like another', () => {
    addView('chair', unit(1, 0, 0))
    addView('cup', unit(0, 1, 0))
    expect(homeMatch(unit(0.98, 0.1, 0.1), 'chair')).toBe(true)
    expect(homeMatch(unit(0.98, 0.1, 0.1), 'cup')).toBe(false)
    expect(homeMatch(unit(0.5, 0.5, 0.7), 'chair')).toBe(false) // not close enough to anything
    expect(homeMatch(unit(1, 0, 0), 'table')).toBe(false) // not in the home
  })

  it('asks for fewer words in a stage when the home has fewer', () => {
    expect(goalOf(0)).toBe(GOAL)
    const [first, second] = stageWords(0)
    addView(first.id, unit(1, 0))
    addView(second.id, unit(0, 1))
    expect(goalOf(0)).toBe(GOAL) // home-only is off
    setHomeOnly(true)
    expect(homeOnly()).toBe(true)
    expect(goalOf(0)).toBe(2)
    expect(goalOf(1)).toBe(GOAL) // no home words of this vowel: the usual goal
    expect(currentStage([first.id, second.id])).toBe(1)
    expect(STAGES.length).toBeGreaterThan(1)
  })
})

describe('finds in a photo', () => {
  const part = (embedding: number[], ...ranked: [string, number][]) => ({ embedding, ranked: ranked.map(([id, score]) => ({ id, score })) })

  it('lists each word once, with the part of the photo where it was clearest', () => {
    const finds = photoFinds([
      part([1, 0], ['chair', 0.02], ['cup', 0.01]),
      part([0, 1], ['cup', 0.3], ['spoon', 0.001]),
      part([0.6, 0.8], ['table', 0.05]),
    ])
    expect(finds.map((f) => f.id)).toEqual(['cup', 'table', 'chair'])
    expect(finds[0].embedding).toEqual([0, 1])
  })

  it('still offers a choice when nothing is sure', () => {
    const finds = photoFinds([part([1, 0], ['a', 0.001], ['b', 0.0005], ['c', 0.0001], ['d', 0.00001])])
    expect(finds.map((f) => f.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('words a parent typed', () => {
  beforeEach(() => store.clear())

  it('wait without niqqud, then join our home when they come back with it', () => {
    const typed = addNewWord(' פסנתר ', [3, 4])
    expect(newWords()).toEqual([{ id: typed.id, text: 'פסנתר', views: [[0.6, 0.8]] }])
    adopt([{ id: 'chair' }, { id: 'piano', from: 'new-0' }]) // not this one
    expect(homeItems()).toEqual([])
    adopt([{ id: 'piano', from: typed.id }])
    expect(homeItems()).toEqual([{ id: 'piano', views: [[0.6, 0.8]] }])
    expect(newWords()).toEqual([])
  })
})
