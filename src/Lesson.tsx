import { useEffect, useState } from 'react'
import { Icon, Scout } from './art'
import { Mark } from './Marked'
import { RecordControls } from './RecordControls'
import { STAGES, markSeen } from './lib/niqqud'
import { sounds } from './lib/sound'
import { say, shuffle } from './lib/words'

const ROUNDS = 3

/** Three syllables, one with the new vowel and two with others. */
function question(stage: number, round: number) {
  const right = STAGES[stage].syllables[round % STAGES[stage].syllables.length]
  const others = shuffle(STAGES.filter((_, i) => i !== stage)).slice(0, 2).map((s) => s.syllables[round])
  return { right, choices: shuffle([right, ...others]) }
}

/** A short animated lesson: meet the mark, hear it on letters, then find it. */
export function Lesson({ stage, onDone }: { stage: number; onDone: () => void }) {
  const { name, marks, syllables } = STAGES[stage]
  const [step, setStep] = useState(0) // 0 the mark, 1.. one per syllable, then the game
  const [round, setRound] = useState(0)
  const [quiz, setQuiz] = useState(() => question(stage, 0))
  const [wrong, setWrong] = useState<string | null>(null)
  const playing = step > syllables.length
  const finished = round === ROUNDS
  // What is being heard now, so a parent can replace it on the spot.
  const heard = step === 0 ? name : !playing ? syllables[step - 1] : finished ? '' : quiz.right

  useEffect(() => {
    const text = step === 0 ? name : !playing ? syllables[step - 1] : finished ? '' : quiz.right
    if (!text) return
    const timer = window.setTimeout(() => say(text), 600)
    return () => window.clearTimeout(timer)
  }, [step, quiz])

  const pick = (choice: string) => {
    if (choice !== quiz.right) {
      sounds.oops()
      setWrong(choice)
      return
    }
    sounds.spot()
    say(choice)
    setWrong(null)
    setRound(round + 1)
    if (round + 1 < ROUNDS) setQuiz(question(stage, round + 1))
    else {
      markSeen(stage)
      sounds.win()
    }
  }

  return (
    <div className="lesson">
      <Scout happy={finished} />
      <h2 className="ribbon">{name}</h2>
      {step === 0 && (
        <button className="card" onClick={() => say(name)}>
          {marks.map((mark) => <span key={mark} className="drop"><Mark on={mark} /></span>)}
        </button>
      )}
      {step > 0 && !playing && (
        <button key={step} className="card" onClick={() => say(syllables[step - 1])}>
          <span className="drop">{syllables[step - 1]}</span>
          <Icon name="sound" />
        </button>
      )}
      {playing && !finished && (
        <>
          <p className="hint">אֵיפֹה יֵשׁ {name}?</p>
          <button className="ww-btn ww-btn--icon round" aria-label="לִשְׁמֹעַ שׁוּב" onClick={() => say(quiz.right)}>
            <Icon name="sound" />
          </button>
          <div className="choices">
            {quiz.choices.map((choice) => (
              <button key={`${round}${choice}`} className={`card small${wrong === choice ? ' shake' : ''}`} onClick={() => pick(choice)}>
                {choice}
              </button>
            ))}
          </div>
        </>
      )}
      {!playing && (
        <button className="ww-btn ww-btn--primary primary" onClick={() => setStep(step + 1)}>
          הָלְאָה
        </button>
      )}
      {finished && (
        <button className="ww-btn ww-btn--primary primary pulse" onClick={onDone}>
          לַצַּיִד!
        </button>
      )}
      <div className="parent ww-card ww-card--tray">
        <span>לַהוֹרִים</span>
        <button className="ww-btn" onClick={() => { markSeen(stage); onDone() }}>דִּלּוּג עַל הַשִּׁעוּר</button>
        {heard && <RecordControls key={heard} text={heard} />}
      </div>
    </div>
  )
}
