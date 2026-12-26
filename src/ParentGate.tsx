/**
 * A 4-digit code the parents choose the first time (kept on this device; it keeps the children out, it is not a
 * password). Forgot it: answer a times-table question and choose a new one.
 */
import { useState } from 'react'

const CODE_KEY = 'wordhunt.parent.code'

type Mode = 'enter' | 'new' | 'repeat' | 'forgot'

function question() {
  const a = 6 + Math.floor(Math.random() * 4)
  const b = 6 + Math.floor(Math.random() * 4)
  return { a, b, answer: String(a * b) }
}

export function ParentGate({ change = false, onOpen }: { change?: boolean; onOpen: () => void }) {
  const [mode, setMode] = useState<Mode>(change || !localStorage.getItem(CODE_KEY) ? 'new' : 'enter')
  const [typed, setTyped] = useState('')
  const [first, setFirst] = useState('')
  const [note, setNote] = useState('')
  const [shake, setShake] = useState(false)
  const [q, setQ] = useState(question)

  const length = mode === 'forgot' ? q.answer.length : 4
  const miss = (text: string) => {
    setNote(text)
    setShake(true)
    setTimeout(() => setShake(false), 400)
  }

  const done = (code: string) => {
    setTyped('')
    if (mode === 'enter') {
      if (code === localStorage.getItem(CODE_KEY)) onOpen()
      else miss('הַקּוֹד לֹא נָכוֹן. נַסּוּ שׁוּב.')
    } else if (mode === 'new') {
      setFirst(code)
      setMode('repeat')
      setNote('')
    } else if (mode === 'repeat') {
      if (code === first) {
        localStorage.setItem(CODE_KEY, code)
        onOpen()
      } else {
        setMode('new')
        miss('הַקּוֹדִים לֹא תָּאֲמוּ. בַּחֲרוּ קוֹד מֵהַהַתְחָלָה.')
      }
    } else if (code === q.answer) {
      setMode('new')
      setNote('')
    } else {
      setQ(question())
      miss('לֹא נָכוֹן. הִנֵּה שְׁאֵלָה אַחֶרֶת.')
    }
  }

  const press = (d: string) => {
    const next = (typed + d).slice(0, length)
    setTyped(next)
    if (next.length === length) setTimeout(() => done(next), 150)
  }

  const title = {
    enter: 'כְּנִיסָה לַהוֹרִים',
    new: 'בַּחֲרוּ קוֹד שֶׁל 4 סְפָרוֹת',
    repeat: 'הַקִּישׁוּ אֶת הַקּוֹד שׁוּב',
    forgot: `כַּמָּה זֶה ${q.a} × ${q.b}?`,
  }[mode]

  return (
    <div className="gate">
      <h2 className="ribbon">{title}</h2>
      {mode === 'enter' && <p className="gate__hint">הַקִּישׁוּ אֶת קוֹד הַהוֹרִים.</p>}
      {mode === 'new' && <p className="gate__hint">הַקּוֹד שׁוֹמֵר שֶׁהַיְּלָדִים לֹא יִכָּנְסוּ לְמָסְכֵי הַהוֹרִים. הוּא נִשְׁמָר רַק בַּמַּכְשִׁיר הַזֶּה.</p>}
      <div className={`gate__dots${shake ? ' gate__dots--shake' : ''}`} aria-live="polite" aria-label={`${typed.length} מִתּוֹךְ ${length}`}>
        {Array.from({ length }, (_, i) => (
          <span key={i} className={`gate__dot${i < typed.length ? ' gate__dot--on' : ''}`} />
        ))}
      </div>
      <p className="gate__note" role="status">{note}</p>
      <div className="keypad" dir="ltr">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" className="ww-btn keypad__key" onClick={() => press(d)}>{d}</button>
        ))}
        <button type="button" className="ww-btn ww-btn--quiet keypad__key" aria-label="מְחִיקָה" onClick={() => setTyped(typed.slice(0, -1))}>⌫</button>
        <button type="button" className="ww-btn keypad__key" onClick={() => press('0')}>0</button>
      </div>
      {mode === 'enter' && (
        <button type="button" className="ww-link gate__forgot" onClick={() => { setQ(question()); setMode('forgot'); setTyped(''); setNote('') }}>
          שָׁכַחְתִּי אֶת הַקּוֹד
        </button>
      )}
    </div>
  )
}
