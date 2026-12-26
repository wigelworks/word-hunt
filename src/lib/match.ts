/** Turns an image embedding into word scores. Used by the app and by the accuracy script. */

// From the weights of google/siglip-base-patch16-224.
const SCALE = Math.exp(4.765)
const BIAS = -12.932

// Starting values. Tune them with the camera test on real objects.
export const MIN_SCORE = 0.005
export const HUNT_TOP = 3
export const HUNT_SHARE = 0.4

export type Score = { id: string; score: number }

export function normalize(v: ArrayLike<number>): number[] {
  const length = Math.hypot(...Array.from(v)) || 1
  return Array.from(v, (x) => x / length)
}

export function rank(image: ArrayLike<number>, words: Record<string, number[]>): Score[] {
  const unit = normalize(image)
  return Object.entries(words)
    .map(([id, vector]) => {
      const cosine = vector.reduce((sum, x, i) => sum + x * unit[i], 0)
      return { id, score: 1 / (1 + Math.exp(-(SCALE * cosine + BIAS))) }
    })
    .sort((a, b) => b.score - a.score)
}

/** The best match of all words, or null when not sure. For the camera test. */
export function recognize(ranked: Score[]): string | null {
  return ranked.length > 0 && ranked[0].score >= MIN_SCORE ? ranked[0].id : null
}

/** Hunt: is the requested object in view? A close second or third also counts. */
export function found(ranked: Score[], target: string): boolean {
  const hit = ranked.slice(0, HUNT_TOP).find((s) => s.id === target)
  return !!hit && hit.score >= MIN_SCORE && hit.score >= ranked[0].score * HUNT_SHARE
}
