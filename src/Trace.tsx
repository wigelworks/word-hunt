import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { between, judge, type Point } from './lib/trace'

const SIZE = 600
const BRUSH = 46
const REACH = 40
const GRID = 14

type Props = { letter: string; onDone: () => void; onMiss: () => void }

/** One big faint letter to draw over with a finger. */
export function Trace({ letter, onDone, onMiss }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const shape = useRef<Point[]>([])
  const drawn = useRef<Point[]>([])
  const last = useRef<Point | null>(null)
  const pointer = useRef<number | null>(null)
  const [passed, setPassed] = useState(false)

  const glyph = (context: CanvasRenderingContext2D, colour: string) => {
    context.clearRect(0, 0, SIZE, SIZE)
    context.direction = 'rtl'
    context.textAlign = 'center'
    context.textBaseline = 'alphabetic'
    context.font = `700 420px 'Rubik Variable', 'Arial Hebrew', sans-serif`
    const box = context.measureText(letter)
    context.fillStyle = colour
    // Centred by its inked box, so tall and hanging letters both fit.
    context.fillText(letter, SIZE / 2, SIZE / 2 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2)
  }

  const clear = () => {
    drawn.current = []
    last.current = null
    pointer.current = null
    const context = canvas.current?.getContext('2d', { willReadFrequently: true })
    if (context) glyph(context, '#937AAE') // kids edition line-control: the guide letter
  }

  useEffect(() => {
    let stale = false
    // The letter must be measured in the same font it is drawn in.
    void document.fonts.load(`700 420px 'Rubik Variable'`, letter).finally(() => {
      const context = canvas.current?.getContext('2d', { willReadFrequently: true })
      if (stale || !context) return
      glyph(context, '#000')
      const { data } = context.getImageData(0, 0, SIZE, SIZE)
      const points: Point[] = []
      for (let y = 0; y < SIZE; y += GRID)
        for (let x = 0; x < SIZE; x += GRID) if (data[(y * SIZE + x) * 4 + 3] > 128) points.push({ x, y })
      shape.current = points
      clear()
    })
    return () => {
      stale = true
    }
  }, [letter])

  const at = (event: PointerEvent): Point => {
    const box = canvas.current!.getBoundingClientRect()
    return { x: ((event.clientX - box.left) / box.width) * SIZE, y: ((event.clientY - box.top) / box.height) * SIZE }
  }
  const paint = (from: Point, to: Point) => {
    const context = canvas.current!.getContext('2d')!
    context.strokeStyle = '#00C2B8' // kids edition turquoise: the child's own stroke
    context.lineWidth = BRUSH
    context.lineCap = 'round'
    context.beginPath()
    context.moveTo(from.x, from.y)
    context.lineTo(to.x, to.y)
    context.stroke()
    drawn.current.push(...between(from, to, GRID))
  }
  const down = (event: PointerEvent) => {
    // A second finger or a resting palm is ignored.
    if (passed || pointer.current !== null) return
    pointer.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    last.current = at(event)
    paint(last.current, last.current)
  }
  const move = (event: PointerEvent) => {
    if (event.pointerId !== pointer.current || !last.current) return
    const next = at(event)
    paint(last.current, next)
    last.current = next
  }
  const up = (event: PointerEvent) => {
    if (event.pointerId !== pointer.current) return
    pointer.current = null
    last.current = null
    const result = judge(shape.current, drawn.current, REACH)
    if (result.passed) {
      setPassed(true)
      onDone()
    } else if (result.stray > 0.5 && drawn.current.length > 20) {
      onMiss()
      clear()
    }
  }

  return (
    <div className={`trace${passed ? ' passed' : ''}`}>
      <canvas ref={canvas} width={SIZE} height={SIZE} aria-label={letter} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <button className="ww-btn secondary" onClick={clear} disabled={passed}>לִמְחֹק</button>
    </div>
  )
}
