// Scores each model size on photos named <word id>.jpg (or <word id>-2.jpg).
// Usage: npm run check-accuracy -- path/to/photos
import { readFile, readdir } from 'node:fs/promises'
import { AutoProcessor, RawImage, SiglipVisionModel, env } from '@huggingface/transformers'
import { found, rank, recognize } from '../src/lib/match.ts'

const dir = process.argv[2] ?? '.cache/test-images'
env.allowRemoteModels = false
env.localModelPath = 'public/models/'

const vectors = JSON.parse(await readFile('src/embeddings.json', 'utf8'))
const files = (await readdir(dir)).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort()
const processor = await AutoProcessor.from_pretrained('siglip')

for (const dtype of ['fp16', 'q4f16', 'q8']) {
  try {
    const model = await SiglipVisionModel.from_pretrained('siglip', { dtype })
    let top1 = 0
    let hunt = 0
    let time = 0
    const misses = []
    for (const file of files) {
      const id = file.replace(/(-\d+)?\.\w+$/, '')
      const inputs = await processor(await RawImage.read(`${dir}/${file}`))
      const start = performance.now()
      const { pooler_output } = await model(inputs)
      time += performance.now() - start
      const ranked = rank(pooler_output.data, vectors)
      if (recognize(ranked) === id) top1++
      else misses.push(`${id}→${ranked[0].id} ${ranked[0].score.toFixed(3)}`)
      if (found(ranked, id)) hunt++
    }
    console.log(`${dtype}: name it ${top1}/${files.length}, hunt ${hunt}/${files.length}, ${Math.round(time / files.length)} ms each here`)
    console.log('  misses:', misses.join(', ') || 'none')
  } catch (error) {
    console.log(`${dtype}: did not run (${error.message.slice(0, 200)})`)
  }
}
