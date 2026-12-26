// Run after editing src/words.json: stores one vector per word, so the iPad only reads pictures.
import { readFile, writeFile } from 'node:fs/promises'
import { AutoTokenizer, SiglipTextModel, env } from '@huggingface/transformers'

env.allowRemoteModels = false
env.localModelPath = '.cache/models/'

const words = JSON.parse(await readFile('src/words.json', 'utf8'))
const tokenizer = await AutoTokenizer.from_pretrained('siglip')
const model = await SiglipTextModel.from_pretrained('siglip', { dtype: 'fp32' })

const vectors = {}
for (const word of words) {
  const inputs = tokenizer([`a photo of a ${word.en}.`], { padding: 'max_length', truncation: true })
  const { pooler_output } = await model(inputs)
  const v = Array.from(pooler_output.data)
  const length = Math.hypot(...v)
  vectors[word.id] = v.map((x) => Number((x / length).toFixed(5)))
}
await writeFile('src/embeddings.json', JSON.stringify(vectors) + '\n')
console.log(`embedded ${words.length} words`)
