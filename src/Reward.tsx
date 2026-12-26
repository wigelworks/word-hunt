import { useEffect, type ReactNode } from 'react'
import { Confetti, Icon, Scout } from './art'
import { ChestArt, ChestMeter } from './Chest'
import { chestPrize, wear } from './lib/progress'
import { picture } from './lib/pictures'
import { sounds } from './lib/sound'
import { collection, say, type Word } from './lib/words'

type Props = { word: Word; stars: number; fresh: boolean; children: ReactNode }

/** The celebration: the found word as a new collectible card. */
export function Reward({ word, stars, fresh, children }: Props) {
  const words = collection().length
  const prize = fresh ? chestPrize(words) : undefined

  useEffect(() => {
    if (prize) wear(prize)
    sounds.win()
    const spoken = window.setTimeout(() => say(word.he), 1100)
    return () => window.clearTimeout(spoken)
  }, [word])

  return (
    <div className="reward">
      <Confetti />
      <div className="stars" aria-label={`${stars} כּוֹכָבִים`}>
        {[1, 2, 3].map((n) => (
          <span key={n} className={n <= stars ? 'won' : ''}>
            <Icon name="star" />
          </span>
        ))}
      </div>
      <h2 className="ribbon">כָּל הַכָּבוֹד!</h2>
      <div className="trophy ww-card">
        <span className="picture">{picture(word.id)}</span>
        <button className="word" onClick={() => say(word.he)}>
          {word.he}
          <Icon name="sound" />
        </button>
      </div>
      {prize ? (
        <div className="prize">
          <ChestArt open />
          <Scout happy wear={{ [prize.slot]: prize.id }} />
          <b>אוֹצָר! {prize.name}</b>
        </div>
      ) : (
        <ChestMeter words={words} />
      )}
      {children}
      <Scout happy className="cheer" />
    </div>
  )
}
