import { Icon } from './art'
import { Mark } from './Marked'
import { MIX, PAIRS, PAIRS_NAME, STAGES, currentStage, found, goalOf, openStage } from './lib/niqqud'
import { collection } from './lib/words'

/** The road through the vowels, then the two-word names, on the home screen. */
export function Path({ onStage, onChange }: { onStage: (stage: number) => void; onChange: () => void }) {
  const have = collection()
  const current = currentStage(have)
  const choose = (stage: number) => {
    if (stage <= current) return onStage(stage)
    if (window.confirm('לַהוֹרִים: לִפְתֹּחַ אֶת הַשָּׁלָב הַזֶּה?')) {
      openStage(stage)
      onChange()
    }
  }
  return (
    <nav className="path">
      {STAGES.map((stage, i) => (
        <button key={stage.vowel} className={i < current ? 'done' : i === current ? 'now' : 'locked'} onClick={() => choose(i)} aria-label={stage.name}>
          <span className="mark"><Mark on={stage.marks[0]} /></span>
          <small>{i < current ? <Icon name="star" /> : i === current ? `${Math.min(found(i, have), goalOf(i))}/${goalOf(i)}` : <Icon name="lock" />}</small>
        </button>
      ))}
      <button className={PAIRS < current ? 'done' : PAIRS === current ? 'now' : 'locked'} onClick={() => choose(PAIRS)} aria-label={PAIRS_NAME}>
        <span className="mark pair" aria-hidden="true"><i /><i /></span>
        <small>{PAIRS < current ? <Icon name="star" /> : PAIRS === current ? `${Math.min(found(PAIRS, have), goalOf(PAIRS))}/${goalOf(PAIRS)}` : <Icon name="lock" />}</small>
      </button>
      <span className={`mix${current === MIX ? ' now' : ''}`} aria-label="מְעֹרָב"><Icon name="mix" /></span>
    </nav>
  )
}
