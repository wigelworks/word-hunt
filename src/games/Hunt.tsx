import { useMemo, useRef, useState } from 'react'
import { Scout } from '../art'
import { Marked } from '../Marked'
import { VowelHints } from '../VowelHints'
import { RecordControls } from '../RecordControls'
import { Practice } from '../Practice'
import { MIX, STAGES, currentStage, stageWords } from '../lib/niqqud'
import { Reward } from '../Reward'
import { Camera } from '../Camera'
import { found, type Score } from '../lib/match'
import { buzz, sounds } from '../lib/sound'
import { WORDS, collect, collection, shuffle } from '../lib/words'
import { homeItems, homeMatch, homeOnly } from '../lib/home'

/** Frames in a row that must show the object, so a passing glimpse does not count. */
const FRAMES = 2

export function Hunt({ onStageDone }: { onStageDone: () => void }) {
  // The words of the vowel being learned, then the two-word names, and a mix once all are done.
  // Words not yet collected come first, so each round counts toward the next chest.
  const [stage] = useState(() => currentStage(collection()))
  const [queue] = useState(() => {
    const have = new Set(collection())
    const home = new Map(homeItems().map((item) => [item.id, item]))
    let pool = stage < MIX ? stageWords(stage) : WORDS.filter((w) => w.hunt || home.has(w.id))
    // Playing only with our home's words: those of this vowel, if the home has any.
    const mine = pool.filter((w) => home.has(w.id))
    if (homeOnly() && mine.length > 0) pool = mine
    // Within each group, objects in our home come first, then those easy to find.
    return shuffle(pool).sort((a, b) =>
      Number(have.has(a.id)) - Number(have.has(b.id)) || Number(home.has(b.id)) - Number(home.has(a.id)) || Number(b.hunt) - Number(a.hunt))
  })
  const [fresh, setFresh] = useState(false)
  const [turn, setTurn] = useState(0)
  // Looking for the object, then writing its name, then the celebration.
  const [step, setStep] = useState<'find' | 'write' | 'done'>('find')
  const [stars, setStars] = useState(3)
  const hits = useRef(0)
  const word = queue[turn % queue.length]

  const accept = () => {
    sounds.spot()
    buzz(60)
    setStep('write')
  }
  // The word counts once it has been written, not just found.
  const written = (mistakes: number) => {
    setStars(Math.max(1, 3 - mistakes))
    setFresh(collect(word.id))
    setStep('done')
  }
  const stageDone = step === 'done' && currentStage(collection()) !== stage
  const next = () => {
    if (stageDone) return onStageDone()
    hits.current = 0
    setStep('find')
    setTurn(turn + 1)
  }
  const homeViews = useMemo(homeItems, [])
  const onResult = (ranked: Score[], _ms: number, embedding: number[]) => {
    if (step !== 'find') return
    // By name, or as our own copy of the object, which a parent showed the camera.
    const seen = found(ranked, word.id) || (!!embedding && homeMatch(embedding, word.id, homeViews))
    hits.current = seen ? hits.current + 1 : 0
    if (hits.current === FRAMES) accept()
  }

  return (
    <>
    {step === 'write' && <Practice key={turn} word={word} mode={turn % 2 ? 'trace' : 'build'} onDone={written} />}
    {/* The camera stays mounted while writing, so the model is not loaded again. */}
    <div className="stage" hidden={step === 'write'}>
      <section className="panel">
        <div className="quest" key={turn}>
          <Scout />
          <div className="board ww-card">
            <h2 className="ribbon">מוֹצְאִים:</h2>
            {/* Not a button: hearing the word would do the reading for the child. */}
            <p className="word" lang="he">
              <Marked word={word.he} vowel={STAGES[stage]?.vowel} />
            </p>
          </div>
        </div>
        <VowelHints word={word.he} />
        <div className="parent ww-card ww-card--tray">
          <span>לַהוֹרִים</span>
          <button className="ww-btn" onClick={accept}>אִשּׁוּר הוֹרֶה</button>
          <button className="ww-btn" onClick={next}>דִּלּוּג</button>
          <RecordControls key={word.id} text={word.he} />
        </div>
      </section>
      <Camera onResult={onResult} paused={step !== 'find'} success={step !== 'find'} />
      {step === 'done' && (
        <Reward word={word} stars={stars} fresh={fresh}>
          <button className="ww-btn ww-btn--primary primary" onClick={next}>{stageDone ? 'לַנִּקּוּד הַבָּא!' : 'עוֹד אֶחָד'}</button>
        </Reward>
      )}
    </div>
    </>
  )
}
