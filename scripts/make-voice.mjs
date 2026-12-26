// Speaks every entry of src/speech.json into public/voice/. Run again after editing it.
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { InferenceSession, Tensor } from 'onnxruntime-node'

const speech = JSON.parse(await readFile('src/speech.json', 'utf8'))
const config = JSON.parse(await readFile('.cache/models/voice/model.config.json', 'utf8'))
const session = await InferenceSession.create('.cache/models/voice/michael.onnx')
const ids = config.phoneme_id_map
const rate = config.audio.sample_rate
// Less randomness than the model's default, for clear single words.
const NOISE = 0.35
const TAKES = 7
const SETTINGS = `v2 ${NOISE} ${TAKES}`

/** Piper's framing: start, every sound followed by a pad, end. */
function encode(ipa) {
  const out = [...ids['^'], ...ids._]
  for (const sound of ipa) {
    if (!ids[sound]) throw new Error(`The voice has no sound "${sound}" (in ${ipa})`)
    out.push(...ids[sound], ...ids._)
  }
  return [...out, ...ids.$]
}

function wav(samples) {
  const peak = Math.max(...samples.map(Math.abs)) || 1
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + samples.length * 2, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20) // plain samples
  header.writeUInt16LE(1, 22) // one channel
  header.writeUInt32LE(rate, 24)
  header.writeUInt32LE(rate * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(samples.length * 2, 40)
  const body = Buffer.alloc(samples.length * 2)
  samples.forEach((s, i) => body.writeInt16LE(Math.round((s / peak) * 30000), i * 2))
  return Buffer.concat([header, body])
}

await mkdir('public/voice', { recursive: true })
const index = {}
let made = 0
for (const [text, ipa] of Object.entries(speech)) {
  // The name carries the pronunciation and settings, so a change makes a new file.
  const file = `${createHash('sha256').update(`${SETTINGS} ${ipa}`).digest('hex').slice(0, 12)}.wav`
  index[text] = file
  if (await stat(`public/voice/${file}`).catch(() => null)) continue
  const phonemes = encode(`${ipa}.`)
  // Single syllables are spoken more slowly, so they can be heard.
  const slow = ipa.length <= 3 ? 1.4 : 1.15
  // The voice varies from take to take and sometimes rambles on. Keep the middle of several takes.
  const takes = []
  for (let i = 0; i < TAKES; i++) {
    const { output } = await session.run({
      input: new Tensor('int64', BigInt64Array.from(phonemes, BigInt), [1, phonemes.length]),
      input_lengths: new Tensor('int64', BigInt64Array.from([BigInt(phonemes.length)]), [1]),
      scales: new Tensor('float32', Float32Array.from([NOISE, slow, NOISE]), [3]),
    })
    takes.push(Array.from(output.data))
  }
  takes.sort((a, b) => a.length - b.length)
  await writeFile(`public/voice/${file}`, wav(takes[Math.floor(TAKES / 2)]))
  made++
}
await writeFile('public/voice/index.json', JSON.stringify(index) + '\n')
// Clips no longer listed are leftovers from earlier settings.
const wanted = new Set(Object.values(index))
for (const file of await readdir('public/voice')) if (file.endsWith('.wav') && !wanted.has(file)) await rm(`public/voice/${file}`)
console.log(`voice: ${made} clips made, ${Object.keys(index).length} in all`)
