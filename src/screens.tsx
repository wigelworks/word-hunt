import { useState } from 'react'
import { Icon, Scout } from './art'
import { ChestMeter } from './Chest'
import { picture } from './lib/pictures'
import { PER_CHEST, PRIZES, ROOMS, unlocked, wear, wearing } from './lib/progress'
import { byId, collection, say } from './lib/words'

/** Every word there is to find, room by room. Missing ones show only a shadow. */
export function Album() {
  const have = new Set(collection())
  return (
    <div className="page">
      <h2 className="ribbon">הָאַלְבּוֹם שֶׁלִּי</h2>
      {ROOMS.map((room) => {
        const found = room.words.filter((id) => have.has(id)).length
        return (
          <section key={room.name} className={`shelf ww-card${found === room.words.length ? ' complete' : ''}`}>
            <h3>
              {found === room.words.length && '🏆 '}
              {room.name}
              <small>{found}/{room.words.length}</small>
            </h3>
            <div className="collection">
              {room.words.map((id) =>
                have.has(id) ? (
                  <button key={id} className="sticker" onClick={() => say(byId(id).he)}>
                    <span>{picture(id)}</span>
                    {byId(id).he}
                  </button>
                ) : (
                  <span key={id} className="sticker empty">
                    <span>{picture(id)}</span>?
                  </span>
                ),
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

/** Dress the owl with what the chests have given. */
export function Wardrobe() {
  const [, setChanges] = useState(0)
  const count = collection().length
  const won = new Set(unlocked(count).map((p) => p.id))
  const on = wearing()
  return (
    <div className="page">
      <h2 className="ribbon">הַיַּנְשׁוּף שֶׁלִּי</h2>
      <Scout className="big" />
      <ChestMeter words={count} />
      <div className="collection wardrobe">
        {PRIZES.map((prize, i) =>
          won.has(prize.id) ? (
            <button key={prize.id} className={`sticker${on[prize.slot] === prize.id ? ' on' : ''}`} aria-pressed={on[prize.slot] === prize.id} onClick={() => { wear(prize, on[prize.slot] !== prize.id); setChanges((n) => n + 1) }}>
              <Scout wear={{ [prize.slot]: prize.id }} />
              {prize.name}
            </button>
          ) : (
            <span key={prize.id} className="sticker empty">
              <Icon name="lock" />
              {(i + 1) * PER_CHEST} מִלִּים
            </span>
          ),
        )}
      </div>
    </div>
  )
}
