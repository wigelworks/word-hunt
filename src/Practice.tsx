import { useEffect, useRef, useState } from 'react'
import { Icon, Scout } from './art'
import { letterName, letters } from './lib/letters'
import { buzz, sounds } from './lib/sound'
import { say, shuffle, type Word } from './lib/words'
import { Trace } from './Trace'

export type Mode = 'build' | 'trace'
type Props = { word: Word; mode: Mode; onDone: (mistakes: number) => void }

/**
 * The writing step: tap letters in order, or draw them one by one. The word stays in view.
 * No picture here: that is the reward.
 */
export function Practice({ word, mode, onDone }: Props) {
  const [parts] = useState(() => letters(word.he))
  const [tiles] = useState(() => {
    const order = parts.map((_, i) => i)
    let mixed = shuffle(order)
    // A word already in order would be no puzzle.
    if (order.length > 1) while (mixed.every((v, i) => v === i)) mixed = shuffle(order)
    return mixed
  })
  const [step, setStep] = useState(0)
  const [used, setUsed] = useState<number[]>([])
  const [shaking, setShaking] = useState<number | null>(null)
  const mistakes = useRef(0)
  const timer = useRef<number | undefined>(undefined)
  const complete = step === parts.length

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const advance = () => {
    const next = step + 1
    setStep(next)
    say(letterName(parts[step].base))
    buzz(25)
    // A moment to see the finished word before the celebration.
    if (next === parts.length) timer.current = window.setTimeout(() => onDone(mistakes.current), 900)
  }
  const miss = () => {
    mistakes.current += 1
    sounds.oops()
  }
  const pick = (tile: number) => {
    // Two of the same letter are interchangeable.
    if (parts[tile].base !== parts[step].base) {
      miss()
      setShaking(tile)
      return
    }
    setUsed([...used, tile])
    advance()
  }

  return (
    <div className="practice">
      <header>
        <Scout happy={complete} />
        <h2 className="ribbon">{mode === 'build' ? 'בּוֹנִים אֶת הַמִּלָּה' : 'כּוֹתְבִים בָּאֶצְבַּע'}</h2>
      </header>
      <button className="word" onClick={() => say(word.he)}>
        {word.he}
        <Icon name="sound" />
      </button>
      <div className="slots">
        {parts.map((part, i) => (
          <button key={i} className={`slot${i < step ? ' filled' : ''}${i === step ? ' next' : ''}`} aria-label={letterName(part.base)} onClick={() => say(letterName(part.base))}>
            {i < step ? part.shown : ''}
          </button>
        ))}
      </div>
      {mode === 'build' ? (
        <div className="tiles">
          {tiles.map((tile) => (
            <button key={tile} className={`tile${shaking === tile ? ' shake' : ''}`} disabled={used.includes(tile)} onClick={() => pick(tile)} onAnimationEnd={() => setShaking(null)}>
              {parts[tile].base}
            </button>
          ))}
        </div>
      ) : (
        !complete && <Trace key={step} letter={parts[step].base} onDone={() => { timer.current = window.setTimeout(advance, 500) }} onMiss={miss} />
      )}
      <div className="parent ww-card ww-card--tray">
        <span>לַהוֹרִים</span>
        <button className="ww-btn" onClick={() => onDone(mistakes.current)}>דִּלּוּג עַל הַכְּתִיבָה</button>
      </div>
    </div>
  )
}
