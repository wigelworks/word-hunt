/** Judges a finger tracing: was most of the letter covered, without wandering far from it? */
export type Point = { x: number; y: number }

// Generous on purpose: a six-year-old's finger, not a pen.
export const MIN_COVER = 0.72
export const MAX_STRAY = 0.3

const near = (p: Point, others: Point[], reach: number) => others.some((o) => (o.x - p.x) ** 2 + (o.y - p.y) ** 2 <= reach * reach)

export function judge(letter: Point[], drawn: Point[], reach: number): { cover: number; stray: number; passed: boolean } {
  if (letter.length === 0 || drawn.length === 0) return { cover: 0, stray: 0, passed: false }
  const cover = letter.filter((p) => near(p, drawn, reach)).length / letter.length
  const stray = drawn.filter((p) => !near(p, letter, reach)).length / drawn.length
  return { cover, stray, passed: cover >= MIN_COVER && stray <= MAX_STRAY }
}

/** Adds points along a line, so a fast stroke leaves no gaps. */
export function between(from: Point, to: Point, step: number): Point[] {
  const count = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / step))
  return Array.from({ length: count }, (_, i) => ({ x: from.x + ((to.x - from.x) * (i + 1)) / count, y: from.y + ((to.y - from.y) * (i + 1)) / count }))
}
