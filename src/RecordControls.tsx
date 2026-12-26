import { useEffect, useRef, useState } from 'react'
import { recording, removeRecording, saveRecording } from './lib/voice'
import { say } from './lib/words'

/** Play, record or delete the family's voice for one sound, word or name. Stays on this device. */
export function RecordControls({ text }: { text: string }) {
  const [active, setActive] = useState(false)
  const [problem, setProblem] = useState('')
  const [, setChanges] = useState(0)
  const media = useRef<MediaRecorder | null>(null)

  // Moving on releases the microphone without saving half a word.
  useEffect(() => () => {
    const recorder = media.current
    if (!recorder || recorder.state === 'inactive') return
    recorder.onstop = null
    recorder.stream.getTracks().forEach((t) => t.stop())
  }, [])

  const toggle = async () => {
    if (active) return media.current?.stop()
    setProblem('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      // Safari records MP4 (AAC); naming it keeps the type on the saved clip even where mimeType comes back empty.
      const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported?.(t))
      const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined)
      const parts: Blob[] = []
      recorder.ondataavailable = (event) => parts.push(event.data)
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        setActive(false)
        try {
          await saveRecording(text, new Blob(parts, { type: recorder.mimeType || type || 'audio/mp4' }))
          setProblem('')
          setChanges((n) => n + 1)
          say(text)
        } catch (error) {
          setProblem(`הַהַקְלָטָה לֹא נִשְׁמְרָה (${(error as Error).message || error})`)
        }
      }
      media.current = recorder
      recorder.start()
      setActive(true)
    } catch (error) {
      setProblem(`אֵין גִּישָׁה לַמִּיקְרוֹפוֹן (${(error as Error).message})`)
    }
  }

  const saved = !!recording(text)
  return (
    <span className="record-controls">
      <button type="button" className={'ww-btn' + (active ? ' recording' : '')} onClick={toggle}>
        {active ? '■ עֲצִירָה' : saved ? '● שׁוּב' : '● הַקְלָטָה'}
      </button>
      <button type="button" className="ww-btn ww-btn--icon" disabled={active} onClick={() => say(text)} aria-label="הַשְׁמָעָה">▶</button>
      <button type="button" className="ww-btn ww-btn--icon" disabled={!saved || active} onClick={async () => { await removeRecording(text); setChanges((n) => n + 1) }} aria-label="מְחִיקַת הַקְלָטָה">✕</button>
      {problem && <small role="alert">{problem}</small>}
    </span>
  )
}
