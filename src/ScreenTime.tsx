/** For parents (the app asks for their code first): how many minutes a day the children may play, and waking the owl. */
import { useEffect, useState } from 'react'
import { ParentGate } from './ParentGate'
import { CHOICES, asleep, limit, minutesLeft, setLimit, used, wake } from './lib/playtime'

export function ScreenTime() {
  const [changing, setChanging] = useState(false)
  if (changing) {
    return (
      <div className="page">
        <ParentGate change onOpen={() => setChanging(false)} />
      </div>
    )
  }
  return <Settings onChangeCode={() => setChanging(true)} />
}

function Settings({ onChangeCode }: { onChangeCode: () => void }) {
  const [, setTick] = useState(0)
  const refresh = () => setTick((n) => n + 1)
  useEffect(() => {
    const timer = setInterval(refresh, 5000)
    return () => clearInterval(timer)
  }, [])
  const minutes = limit()
  const sleeping = asleep()
  const status =
    minutes === 0 ? 'אֵין הַגְבָּלָה.' : sleeping ? 'הַזְּמַן נִגְמַר: הַיַּנְשׁוּף יָשֵׁן.' : `נִשְׁאֲרוּ ${minutesLeft()} דַּקּוֹת מִתּוֹךְ ${minutes}.`
  return (
    <div className="page screen-time">
      <h2 className="ribbon">זְמַן מָסָךְ</h2>
      <p className="note ww-banner ww-banner--info">
        הַזְּמַן לְכָל יוֹם. הַשָּׁעוֹן רָץ רַק כְּשֶׁהַמִּשְׂחָק עַל הַמָּסָךְ. כְּשֶׁהַזְּמַן נִגְמַר הַיַּנְשׁוּף הוֹלֵךְ לִישֹׁן עַד מָחָר, אוֹ עַד שֶׁהוֹרֶה מֵעִיר אוֹתוֹ כָּאן.
      </p>
      <div className="ww-card time-card">
        <div className="ww-chips" role="group" aria-label="כַּמָּה דַּקּוֹת">
          {CHOICES.map((m) => (
            <button key={m} type="button" className="ww-chip" aria-pressed={m === minutes} onClick={() => { setLimit(m); refresh() }}>
              {m === 0 ? 'בְּלִי הַגְבָּלָה' : `${m} דַּקּוֹת`}
            </button>
          ))}
        </div>
        <p className="time-status" role="status">{status}</p>
        {sleeping ? (
          <button type="button" className="ww-btn ww-btn--primary" onClick={() => { wake(); refresh() }}>לְהָעִיר אֶת הַיַּנְשׁוּף</button>
        ) : (
          <button type="button" className="ww-btn" disabled={minutes === 0 || used() === 0} onClick={() => { wake(); refresh() }}>
            לְהַתְחִיל אֶת הַזְּמַן מֵחָדָשׁ
          </button>
        )}
      </div>
      <button type="button" className="ww-link" onClick={onChangeCode}>הַחְלָפַת קוֹד הַהוֹרִים</button>
    </div>
  )
}
