import { PER_CHEST, PRIZES } from './lib/progress'

export function ChestArt({ open = false }: { open?: boolean }) {
  return (
    <svg className={`chest${open ? ' open' : ''}`} viewBox="0 0 120 100" aria-hidden="true">
      <g stroke="#3A1078" strokeWidth="5" strokeLinejoin="round">
        {open && <ellipse className="glow" cx="60" cy="44" rx="42" ry="20" fill="#FFD31A" stroke="none" />}
        <path d="M14 48h92v40a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#DC672B" />
        <path className="lid" d="M14 48V34q0-22 46-22t46 22v14z" fill="#FF7A1A" />
        <path d="M32 48v46M88 48v46" fill="none" stroke="#FFD31A" />
        <rect x="50" y="42" width="20" height="22" rx="5" fill="#FFD31A" />
      </g>
    </svg>
  )
}

/** How close the next treasure is. */
export function ChestMeter({ words }: { words: number }) {
  const all = words >= PRIZES.length * PER_CHEST
  const filled = all ? PER_CHEST : words % PER_CHEST
  const left = PER_CHEST - filled
  return (
    <div className="meter">
      <ChestArt open={all} />
      <div>
        <b>{all ? 'כָּל הָאוֹצָרוֹת שֶׁלָּנוּ!' : left === 1 ? 'עוֹד מִלָּה אַחַת לָאוֹצָר!' : `עוֹד ${left} מִלִּים לָאוֹצָר`}</b>
        <span className="pips">
          {Array.from({ length: PER_CHEST }, (_, i) => (
            <i key={i} className={i < filled ? 'full' : ''} />
          ))}
        </span>
      </div>
    </div>
  )
}
