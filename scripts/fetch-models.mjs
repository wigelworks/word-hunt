// Downloads the model once. After this the app needs no internet and sends nothing out.
import { createWriteStream } from 'node:fs'
import { copyFile, mkdir, rename, stat } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net'

// Node's default of 250 ms per address is too short on some home networks.
setDefaultAutoSelectFamilyAttemptTimeout(3000)

const REPO = 'Xenova/siglip-base-patch16-224' // ONNX copy of google/siglip-base-patch16-224, Apache-2.0
const REVISION = '4649052661e53c7000355844105f8a1792088239'
const PROCESSOR = ['config.json', 'preprocessor_config.json']
const TOKENIZER = ['tokenizer.json', 'tokenizer_config.json', 'special_tokens_map.json', 'spiece.model']

const files = [
  // Served to the iPad: the part that reads pictures, in three sizes to compare.
  ...[...PROCESSOR, 'onnx/vision_model_fp16.onnx', 'onnx/vision_model_q4f16.onnx', 'onnx/vision_model_quantized.onnx'].map((f) => ['public/models/siglip', f]),
  // Stays on this computer: the part that reads words.
  ...[...PROCESSOR, ...TOKENIZER, 'onnx/text_model.onnx'].map((f) => ['.cache/models/siglip', f]),
]

for (const [dir, file] of files) {
  const target = `${dir}/${file}`
  if (await stat(target).catch(() => null)) continue
  console.log('downloading', target)
  await mkdir(target.slice(0, target.lastIndexOf('/')), { recursive: true })
  await retry(async () => {
    const response = await fetch(`https://huggingface.co/${REPO}/resolve/${REVISION}/${file}`)
    if (!response.ok) throw new Error(`${response.status} for ${file}`)
    await pipeline(Readable.fromWeb(response.body), createWriteStream(`${target}.part`))
    await rename(`${target}.part`, target)
  })
}

async function retry(task, attempts = 4) {
  for (let i = 1; ; i++) {
    try {
      return await task()
    } catch (error) {
      if (i === attempts) throw error
      console.log('retrying after', error.cause?.code ?? error.message)
    }
  }
}

// The runtime, served by the app itself instead of a public CDN.
await mkdir('public/ort', { recursive: true })
for (const name of ['ort-wasm-simd-threaded.asyncify.mjs', 'ort-wasm-simd-threaded.asyncify.wasm']) {
  await copyFile(`node_modules/onnxruntime-web/dist/${name}`, `public/ort/${name}`)
}
// A Hebrew voice that reads phonetic spelling. Non-commercial licence (CC-NC): fine at home, not for a product.
const VOICE = 'https://huggingface.co/Phonikud/phonikud-tts-checkpoints/resolve/ff64ba389a3833c49a85c58fc51a7060a6984b87'
await mkdir('.cache/models/voice', { recursive: true })
for (const file of ['michael.onnx', 'model.config.json']) {
  const target = `.cache/models/voice/${file}`
  if (await stat(target).catch(() => null)) continue
  console.log('downloading', target)
  await retry(async () => {
    const response = await fetch(`${VOICE}/${file}`)
    if (!response.ok) throw new Error(`${response.status} for ${file}`)
    await pipeline(Readable.fromWeb(response.body), createWriteStream(`${target}.part`))
    await rename(`${target}.part`, target)
  })
}

console.log('models ready')
