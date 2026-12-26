import { useEffect, useRef, useState } from 'react'
import { Camera } from './Camera'
import { RecordControls } from './RecordControls'
import { addNewWord, addView, homeItems, homeOnly, newWords, photoFinds, removeHome, removeNewWord, sendNewWords, setHomeOnly, type Find, type HomeItem, type NewWord } from './lib/home'
import { GOAL, PAIRS, PAIRS_NAME, STAGES, levelOf } from './lib/niqqud'
import { buzz, sounds } from './lib/sound'
import type { Part } from './lib/worker'
import { WORDS, byId } from './lib/words'

const bare = (text: string) => text.normalize('NFD').replace(/\p{Mn}/gu, '')

/**
 * For parents: take photos around the home, approve what the game found in each, and record the word in your own
 * voice if you like. The game then asks for the things that are really here, and knows our own copy of each one.
 * Photos are shown here only and never kept: what is stored is what the model saw, as numbers.
 */
export function HomeScan() {
  const [items, setItems] = useState<HomeItem[]>(homeItems)
  const [photo, setPhoto] = useState<string | null>(null)
  const [finds, setFinds] = useState<Find[] | null>(null)
  const [approved, setApproved] = useState<string[]>([])
  const [only, setOnly] = useState(() => localStorage.getItem('home-only') === 'yes')
  const [query, setQuery] = useState('')
  const [waiting, setWaiting] = useState<NewWord[]>(newWords)
  const [typed, setTyped] = useState('')
  const send = () => sendNewWords().then(() => setWaiting(newWords())).catch(() => {})
  useEffect(() => void send(), [])
  const addTyped = () => {
    const text = typed.trim()
    if (!text || !whole.current) return
    addNewWord(text, whole.current)
    setWaiting(newWords())
    setTyped('')
    sounds.spot()
    document.getElementById('pick-word')?.hidePopover()
    void send()
  }
  const shoot = useRef<(() => string | null) | null>(null)
  const whole = useRef<number[] | null>(null)

  const take = () => {
    const shown = shoot.current?.()
    if (!shown) return
    sounds.tap()
    setPhoto(shown)
    setFinds(null)
    setApproved([])
  }
  const onPhoto = (parts: Part[]) => {
    whole.current = parts[0]?.embedding ?? null
    setFinds(photoFinds(parts))
  }
  const again = () => {
    setPhoto(null)
    setFinds(null)
    setApproved([])
  }
  const approve = (id: string, embedding: number[] | null) => {
    if (!embedding || approved.includes(id)) return
    addView(id, embedding)
    setItems(homeItems())
    setApproved([...approved, id])
    sounds.spot()
    buzz(40)
  }
  const pick = (id: string) => {
    approve(id, whole.current)
    if (!finds?.some((f) => f.id === id)) setFinds([...(finds ?? []), { id, score: 0, embedding: whole.current ?? [] }])
    document.getElementById('pick-word')?.hidePopover()
    setQuery('')
  }
  const remove = (id: string) => {
    removeHome(id)
    setItems(homeItems())
    setApproved(approved.filter((a) => a !== id))
  }
  const have = new Set(items.map((item) => item.id))
  const matches = WORDS.filter((w) => !query || [w.he, ...w.accept, w.en].some((name) => bare(name).includes(bare(query.trim()))))
    .sort((a, b) => a.he.localeCompare(b.he, 'he'))

  return (
    <div className="page home-scan">
      <h2 className="ribbon">הַבַּיִת שֶׁלָּנוּ</h2>
      <p className="ww-banner ww-banner--info">
        מְצַלְּמִים פִּנָּה בַּבַּיִת, מְאַשְּׁרִים מָה שֶׁנִּמְצָא, וְאִם רוֹצִים מַקְלִיטִים אֶת הַמִּלָּה. הַתְּמוּנוֹת לֹא נִשְׁמָרוֹת.
      </p>
      <div className="stage">
        <div className="shot">
          {/* The camera stays loaded under the photo, so the next one is quick. */}
          <div hidden={!!photo}>
            <Camera live={false} shoot={shoot} onPhoto={onPhoto} paused={!!photo} />
          </div>
          {photo && <img className="camera still" src={photo} alt="הַתְּמוּנָה שֶׁצִּלַּמְנוּ" />}
          <button type="button" className="ww-btn ww-btn--primary primary" onClick={photo ? again : take}>
            {photo ? 'עוֹד תְּמוּנָה' : 'צַלֵּם'}
          </button>
        </div>
        <section className="panel">
          <div className="ww-card finds">
            <h3>מָה מָצָאנוּ?</h3>
            {!photo && <p className="ww-caption">מְכַוְּנִים אֶל כַּמָּה חֲפָצִים וּמְצַלְּמִים.</p>}
            {photo && !finds && <p className="ww-caption" role="status">מְחַפְּשִׂים בַּתְּמוּנָה…</p>}
            {finds?.map((find) => {
              const on = approved.includes(find.id)
              return (
                <div key={find.id} className={`find${on ? ' on' : ''}`}>
                  <button type="button" className="ww-btn find-word" aria-pressed={on} onClick={() => approve(find.id, find.embedding)}>
                    <span>{byId(find.id).he}</span>
                    <small>{on ? '✓ נוֹסַף' : have.has(find.id) ? 'כְּבָר בַּבַּיִת · +' : '+'}</small>
                  </button>
                  {on && <RecordControls text={byId(find.id).he} />}
                </div>
              )
            })}
            {finds && (
              <button type="button" className="ww-btn ww-btn--quiet" popoverTarget="pick-word">
                חָסֵר מַשֶּׁהוּ? בּוֹחֲרִים שֵׁם…
              </button>
            )}
          </div>
        </section>
      </div>

      <section className="ww-card home-list">
        <h3>בַּבַּיִת ({items.length})</h3>
        <div className="ww-seg" role="group" aria-label="מְשַׂחֲקִים עִם">
          <button type="button" aria-pressed={!only} onClick={() => { setHomeOnly(false); setOnly(false) }}>כָּל הַמִּלִּים</button>
          <button type="button" aria-pressed={only} onClick={() => { setHomeOnly(true); setOnly(true) }}>רַק מַה שֶּׁבַּבַּיִת</button>
        </div>
        {only && !homeOnly() && <p className="ww-caption">עוֹד אֵין מִלִּים מֵהַבַּיִת: מְשַׂחֲקִים עִם כֻּלָּן.</p>}
        <div className="ww-chips coverage" aria-label="לְכָל נִקּוּד">
          {[...STAGES.map((stage) => stage.name), PAIRS_NAME].map((name, i) => {
            const count = items.filter((item) => levelOf(byId(item.id).he) === i).length
            return (
              <span key={name} className={`ww-chip${count < GOAL ? ' short' : ''}`}>
                {name}: {count}
              </span>
            )
          })}
        </div>
        {items.length === 0 && <p className="ww-caption">עוֹד לֹא נוֹסַף כְּלוּם.</p>}
        {waiting.length > 0 && (
          <div className="waiting">
            <h4>מְחַכּוֹת לְנִקּוּד ({waiting.length})</h4>
            {waiting.map((w) => (
              <p key={w.id}>
                <b>{w.text}</b>
                <span className="ww-caption">{w.sent ? 'נִשְׁלְחָה לַמַּחְשֵׁב ✓' : 'תִּשָּׁלַח כְּשֶׁהַמַּחְשֵׁב בַּבַּיִת'}</span>
                <button type="button" className="ww-btn ww-btn--quiet" onClick={() => { removeNewWord(w.id); setWaiting(newWords()) }}>הֲסָרָה</button>
              </p>
            ))}
          </div>
        )}
        <ul>
          {[...items].sort((a, b) => levelOf(byId(a.id).he) - levelOf(byId(b.id).he)).map((item) => (
            <li key={item.id}>
              <b>{byId(item.id).he}</b>
              <RecordControls text={byId(item.id).he} />
              <button type="button" className="ww-btn ww-btn--quiet" aria-label={`הֲסָרָה: ${byId(item.id).he}`} onClick={() => remove(item.id)}>
                הֲסָרָה
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="ww-sheet" id="pick-word" popover="auto">
        <div className="ww-sheet__head">
          <h2>אֵיזֶה שֵׁם?</h2>
          <button type="button" className="ww-btn ww-btn--quiet ww-btn--icon" popoverTarget="pick-word" popoverTargetAction="hide" aria-label="סְגִירָה">✕</button>
        </div>
        <input className="ww-input" type="search" placeholder="חִפּוּשׂ" value={query} onChange={(e) => { setQuery(e.target.value); setTyped(e.target.value) }} />
        <form className="new-word" onSubmit={(e) => { e.preventDefault(); addTyped() }}>
          <label className="ww-label" htmlFor="new-word">אֵין בָּרְשִׁימָה? כּוֹתְבִים אֶת הַמִּלָּה, גַּם בְּלִי נִקּוּד:</label>
          <input id="new-word" className="ww-input" value={typed} maxLength={40} onChange={(e) => setTyped(e.target.value)} placeholder="לְמָשָׁל: פסנתר" />
          <button type="submit" className="ww-btn ww-btn--primary" disabled={!typed.trim()}>הוֹסָפָה</button>
          <p className="ww-caption">הַנִּקּוּד, הַקּוֹל וְהַתְּמוּנָה יִתּוֹסְפוּ בַּמַּחְשֵׁב, וְהַמִּלָּה תַּגִּיעַ לַמִּשְׂחָק בָּעִדְכּוּן הַבָּא.</p>
        </form>
        <div className="ww-chips picker">
          {matches.map((w) => (
            <button key={w.id} type="button" className="ww-chip" aria-pressed={have.has(w.id)} onClick={() => pick(w.id)}>
              {w.he}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
