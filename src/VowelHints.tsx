import { Mark } from './Marked'
import { letters } from './lib/letters'
import { STAGES, clusters } from './lib/niqqud'
import { say } from './lib/words'

/**
 * Help with reading without giving the word away: for each vowel sound in the word, a few practice syllables
 * to tap and hear, on letters that are not in the word.
 */
export function VowelHints({ word }: { word: string }) {
  const inWord = new Set(letters(word).map((l) => l.base))
  const vowels = new Set(clusters(word).map((c) => c.vowel).filter(Boolean))
  const stages = STAGES.filter((stage) => vowels.has(stage.vowel))
  if (stages.length === 0) return null
  return (
    <aside className="hints ww-card ww-card--tray" aria-label="אֵיךְ נִשְׁמָע הַנִּקּוּד">
      <h3>אֵיךְ זֶה נִשְׁמָע?</h3>
      {stages.map((stage) => {
        const other = stage.syllables.filter((s) => !inWord.has(letters(s)[0]?.base))
        return (
          <div key={stage.vowel} className="hint-row">
            <span className="hint-mark" aria-hidden="true"><Mark on={stage.marks[0]} /></span>
            {(other.length ? other : stage.syllables).slice(0, 3).map((syllable) => (
              <button key={syllable} type="button" className="ww-btn hint-syllable" onClick={() => say(syllable)}>
                {syllable}
              </button>
            ))}
          </div>
        )
      })}
    </aside>
  )
}
