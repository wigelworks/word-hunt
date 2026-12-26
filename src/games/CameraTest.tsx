import { useState } from 'react'
import { Camera } from '../Camera'
import { found, recognize, type Score } from '../lib/match'
import { WORDS } from '../lib/words'
import type { Dtype } from '../lib/worker'

type Entry = { model: string; expected: string; top: string; score: number; nameIt: boolean; hunt: boolean; ms: number }

/** For parents: what the model sees, how fast, and a tally per model size. */
export function CameraTest() {
  const [dtype, setDtype] = useState<Dtype | undefined>()
  const [info, setInfo] = useState('')
  const [now, setNow] = useState<{ ranked: Score[]; ms: number }>({ ranked: [], ms: 0 })
  const [expected, setExpected] = useState(WORDS[0].id)
  const [log, setLog] = useState<Entry[]>([])

  const record = () => {
    const [top] = now.ranked
    setLog([{ model: info, expected, top: top.id, score: top.score, nameIt: recognize(now.ranked) === expected, hunt: found(now.ranked, expected), ms: Math.round(now.ms) }, ...log])
  }
  const tally = [...new Set(log.map((e) => e.model))].map((model) => {
    const rows = log.filter((e) => e.model === model)
    return `${model}: best match ${rows.filter((e) => e.nameIt).length}/${rows.length}, hunt ${rows.filter((e) => e.hunt).length}/${rows.length}`
  })

  return (
    <div className="test ww-card" dir="ltr">
      <label>
        Model{' '}
        <select className="ww-select" value={dtype ?? ''} onChange={(e) => { setInfo(''); setNow({ ranked: [], ms: 0 }); setDtype((e.target.value || undefined) as Dtype | undefined) }}>
          <option value="">automatic</option>
          <option value="q4f16">small (54 MB, q4f16)</option>
          <option value="fp16">large (186 MB, fp16)</option>
          <option value="q8">no GPU (99 MB, q8)</option>
        </select>
      </label>
      <Camera dtype={dtype} onReady={setInfo} onResult={(ranked, ms) => setNow({ ranked, ms })} />
      <p>{info} {now.ms > 0 && `· ${Math.round(now.ms)} ms per frame`}</p>
      <ol>
        {now.ranked.slice(0, 5).map((s) => <li key={s.id}>{s.id} {s.score.toFixed(4)}</li>)}
      </ol>
      <label>
        I am showing{' '}
        <select className="ww-select" value={expected} onChange={(e) => setExpected(e.target.value)}>
          {WORDS.map((w) => <option key={w.id} value={w.id}>{w.id}</option>)}
        </select>
      </label>{' '}
      <button className="ww-btn" disabled={!info || now.ranked.length === 0} onClick={record}>Record</button>
      {tally.map((line) => <p key={line}><b>{line}</b></p>)}
      <ul>
        {log.map((e, i) => <li key={log.length - i}>{e.expected}: saw {e.top} {e.score.toFixed(4)}, {e.nameIt ? 'right' : 'wrong'}, {e.ms} ms ({e.model})</li>)}
      </ul>
    </div>
  )
}
