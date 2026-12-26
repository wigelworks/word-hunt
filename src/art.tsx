/** Original drawings for the app. */
import type { ReactNode } from 'react'
import { wearing, type Wearing } from './lib/progress'

// WigelWorks kids' palette (the values in src/brand/kids/kids-tokens.css): flat colours only.
const INK = '#3A1078'
const TEAL = '#00C2B8'
const ORANGE = '#FF7A1A'
const MARIGOLD = '#FFD31A'
const OLIVE = '#8BDB2E'
const CREAM = '#FFFFFF'
// Mixes used below (mix(a, b, t) = a × (1 − t) + b × t, per sRGB channel): #DC672B orange + 18% ink, #9C4549 orange + 50% ink,
// #7BB23D olive (lime) + 20% ink, #FFBA84 orange + 50% paper, #00B4AB / #00A9A0 the kids edition's
// action-hover / action-pressed turquoise, #FFFBEF paper (cloud).
// See-through: #3A10781A ink at 10% (ground shadow), #FF7A1A55 orange at 33% (cheeks), #FFFFFFB3 white at 70% (lens).

/** Things the owl can win and wear, drawn over its body. */
const OUTFITS: Record<string, ReactNode> = {
  party: (
    <g>
      <path d="M78 58L108 -6l30 64q-30-10-60 0z" fill={ORANGE} />
      <path d="M90 34q18-6 36 0M99 15q9-3 18 0" fill="none" stroke={CREAM} />
      <circle cx="108" cy="-6" r="9" fill={TEAL} />
    </g>
  ),
  crown: (
    <g>
      <path d="M68 58l-6-46 26 22 20-32 20 32 26-22-6 46q-40-12-80 0z" fill={MARIGOLD} />
      <circle cx="108" cy="38" r="7" fill={ORANGE} />
    </g>
  ),
  wizard: (
    <g>
      <path d="M70 58q26-20 36-66l20 4-8 12q8 30 28 50-38-14-76 0z" fill={TEAL} />
      <path d="M44 66q64-26 128 0-64-10-128 0z" fill="#00A9A0" />
      <path d="M106 24l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill={MARIGOLD} strokeWidth="3" />
    </g>
  ),
  phones: (
    <g>
      <path d="M46 92Q38 8 108 8t62 84" fill="none" strokeWidth="18" />
      <path d="M46 92Q38 8 108 8t62 84" fill="none" stroke={TEAL} strokeWidth="8" />
      <rect x="28" y="78" width="28" height="48" rx="12" fill={ORANGE} />
      <rect x="160" y="78" width="28" height="48" rx="12" fill={ORANGE} />
    </g>
  ),
  shades: (
    <g>
      <path d="M48 88h56v16q-4 22-28 22t-28-22zM112 88h56v16q-4 22-28 22t-28-22z" fill={INK} />
      <path d="M104 94h8M60 98l12-4M124 98l12-4" stroke={CREAM} />
    </g>
  ),
  bowtie: (
    <g>
      <path d="M108 148l-34-16v34zM108 148l34-16v34z" fill={ORANGE} />
      <circle cx="108" cy="148" r="10" fill="#DC672B" />
    </g>
  ),
  scarf: (
    <g>
      <path d="M52 134q56 28 112 0l4 20q-58 30-120 0z" fill={OLIVE} />
      <path d="M132 154l8 44 22-4-8-46z" fill="#7BB23D" />
    </g>
  ),
  cape: <path d="M62 112Q18 150 14 210q30-12 46 4 20-24 48-6 28-18 48 6 16-16 46-4-4-60-48-98z" fill={ORANGE} />,
}

/** The mascot: an owl explorer with a magnifying glass. */
export function Scout({ happy = false, sleepy = false, className = '', wear = wearing() }: { happy?: boolean; sleepy?: boolean; className?: string; wear?: Wearing }) {
  return (
    <svg className={`scout ${happy ? 'happy ' : ''}${sleepy ? 'sleepy ' : ''}${className}`} viewBox="0 0 220 230" aria-hidden="true">
      <ellipse cx="108" cy="220" rx="68" ry="9" fill="#3A10781A" />
      <g className="body" stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M76 204v12M92 204v14M126 204v14M142 204v12" stroke={MARIGOLD} strokeWidth="10" fill="none" />
        {wear.back && OUTFITS[wear.back]}
        <path d="M46 70L36 34l36 20q36-12 72 0l36-20-10 36q22 30 18 74-6 66-74 66t-74-66q-4-44 16-74z" fill={ORANGE} />
        <ellipse cx="108" cy="156" rx="47" ry="46" fill={CREAM} stroke="none" />
        <path d="M92 148l8 8 8-8 8 8 8-8M84 168l8 8 8-8 8 8 8-8 8 8 8-8" fill="none" stroke="#FFBA84" strokeWidth="5" />
        <path className="wing" d="M38 122q-26 22-14 62 24-8 30-34z" fill="#DC672B" />
        <circle cx="78" cy="102" r="33" fill={CREAM} />
        <circle cx="138" cy="102" r="33" fill={CREAM} />
        {sleepy ? (
          <path d="M64 104q14 14 30 0M122 104q14 14 30 0" fill="none" strokeWidth="7" />
        ) : happy ? (
          <path d="M62 108q16-24 32 0M122 108q16-24 32 0" fill="none" strokeWidth="9" />
        ) : (
          <g className="eyes" stroke="none">
            <circle cx="82" cy="105" r="19" fill={INK} />
            <circle cx="134" cy="105" r="19" fill={INK} />
            <circle cx="89" cy="97" r="7" fill="#FFFBEF" />
            <circle cx="141" cy="97" r="7" fill="#FFFBEF" />
            <circle cx="76" cy="113" r="3.5" fill="#FFFBEF" />
            <circle cx="128" cy="113" r="3.5" fill="#FFFBEF" />
          </g>
        )}
        <path d="M96 122q12-8 24 0l-12 20z" fill={MARIGOLD} />
        <ellipse cx="55" cy="134" rx="10" ry="6" fill="#FF7A1A55" stroke="none" />
        <ellipse cx="161" cy="134" rx="10" ry="6" fill="#FF7A1A55" stroke="none" />
        {wear.face && OUTFITS[wear.face]}
        {wear.neck && OUTFITS[wear.neck]}
        {wear.hat ? (
          OUTFITS[wear.hat]
        ) : (
          <>
            <path d="M62 62q4-48 46-48t46 48z" fill={TEAL} />
            <path d="M42 66q66-22 132 0 2 9-8 10-58-14-116 0-10-1-8-10z" fill="#00B4AB" />
            <circle cx="108" cy="40" r="9" fill={MARIGOLD} />
          </>
        )}
        <g className="lens">
          <path d="M184 168l-18 36" strokeWidth="18" />
          <path d="M184 168l-18 36" stroke="#9C4549" strokeWidth="8" />
          <circle cx="190" cy="146" r="27" fill="#FFFFFFB3" />
          <circle cx="190" cy="146" r="27" fill="none" stroke={MARIGOLD} strokeWidth="7" />
          <path d="M176 138q5-9 14-10" stroke="#FFFBEF" fill="none" />
          <path d="M166 172q12-10 22 4" stroke="#DC672B" strokeWidth="14" fill="none" />
        </g>
      </g>
    </svg>
  )
}

export function HuntArt() {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true">
      <ellipse cx="80" cy="108" rx="62" ry="8" fill="#3A10781A" />
      <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
        <rect x="32" y="12" width="50" height="52" rx="18" fill={MARIGOLD} />
        <path d="M40 60v10M74 60v10" fill="none" />
        <rect x="29" y="76" width="12" height="30" rx="5" fill="#DC672B" />
        <rect x="73" y="76" width="12" height="30" rx="5" fill="#DC672B" />
        <rect x="22" y="66" width="70" height="17" rx="8" fill={ORANGE} />
        <path d="M126 68l22 26" strokeWidth="18" strokeLinecap="round" />
        <path d="M126 68l22 26" stroke={TEAL} strokeWidth="10" strokeLinecap="round" />
        <circle cx="108" cy="46" r="28" fill={CREAM} />
        <circle cx="108" cy="46" r="28" fill="none" stroke={TEAL} strokeWidth="8" />
      </g>
    </svg>
  )
}

export type IconName = 'back' | 'sound' | 'mute' | 'camera' | 'star' | 'lock' | 'album' | 'gift' | 'mic' | 'mix' | 'home' | 'clock'

export function Icon({ name }: { name: IconName }) {
  const paths = {
    back: 'M9 5l7 7-7 7', // points right, which is "back" when reading right to left
    sound: 'M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12',
    mute: 'M4 9h4l5-4v14l-5-4H4zM16 9l6 6M22 9l-6 6',
    camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
    star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6-4.5-4.2 6.1-.8z',
    lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
    album: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6',
    gift: 'M4 10h16v4H4zM6 14h12v6H6zM12 10v10M12 10c-2-4-6-4-6-1.5S9 10 12 10zM12 10c2-4 6-4 6-1.5S15 10 12 10z',
    mic: 'M9 4h6v9a3 3 0 0 1-6 0zM6 11a6 6 0 0 0 12 0M12 17v3M9 20h6',
    mix: 'M4 7h4l8 10h4M4 17h4l2.5-3M13.5 10L16 7h4M18 5l2 2-2 2M18 15l2 2-2 2',
    home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  }
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} fill={name === 'star' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const COLORS = [TEAL, ORANGE, MARIGOLD, OLIVE, CREAM, INK]

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 70 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 11) * 0.09}s`, animationDuration: `${2 + (i % 5) * 0.35}s` }} />
      ))}
    </div>
  )
}
