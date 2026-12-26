import { clusters, type Vowel } from './lib/niqqud'

/** A word with the letters that carry the vowel being learned lit up. */
export function Marked({ word, vowel }: { word: string; vowel?: Vowel }) {
  return (
    <span className="marked">
      {clusters(word).map((c, i) => (
        <span key={i} className={vowel && c.vowel === vowel ? 'lit' : undefined}>
          {c.text}
        </span>
      ))}
    </span>
  )
}

/** A letter with its mark, where only the mark is coloured: the bare letter is painted over the pair. */
export function Mark({ on }: { on: string }) {
  return (
    <span className="niqqud">
      {on}
      <span aria-hidden="true">{on[0]}</span>
    </span>
  )
}
