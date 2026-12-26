/** Runs the model away from the screen, so the camera picture stays smooth. */
import { AutoProcessor, RawImage, SiglipVisionModel, env } from '@huggingface/transformers'
import vectors from '../embeddings.json'
import { normalize, rank } from './match'

export type Dtype = 'q4f16' | 'fp16' | 'q8'
export type Request =
  | { type: 'load'; dtype?: Dtype }
  | { type: 'frame'; pixels: Uint8ClampedArray; size: number }
  /** A parent's photo: the whole of it and five overlapping parts, so that several objects can be found. */
  | { type: 'photo'; pixels: Uint8ClampedArray; size: number }

/** The best words of one part of a photo, with what the model saw there. */
export type Part = { ranked: { id: string; score: number }[]; embedding: number[] }

/** Whole photo, four corners and the middle, each part 60% of the side. */
function parts(size: number): [number, number, number, number][] {
  const side = Math.round(size * 0.6)
  const far = size - side
  const mid = Math.round(far / 2)
  return [[0, 0, size - 1, size - 1], ...[[0, 0], [far, 0], [0, far], [far, far], [mid, mid]].map(([x, y]) => [x, y, x + side - 1, y + side - 1] as [number, number, number, number])]
}

env.allowRemoteModels = false
env.allowLocalModels = true
// The service worker stores the files. A second copy would double the space used.
env.useBrowserCache = false
env.localModelPath = '/models/'
env.backends.onnx.wasm!.wasmPaths = '/ort/'

let model: Awaited<ReturnType<typeof SiglipVisionModel.from_pretrained>>
let processor: Awaited<ReturnType<typeof AutoProcessor.from_pretrained>>

async function hasWebGpu(): Promise<boolean> {
  const adapter = await (navigator as any).gpu?.requestAdapter()
  return !!adapter?.features.has('shader-f16')
}

async function handle(request: Request) {
  if (request.type === 'load') {
    const gpu = await hasWebGpu()
    const dtype = request.dtype ?? (gpu ? 'q4f16' : 'q8')
    const device = gpu && dtype !== 'q8' ? 'webgpu' : 'wasm'
    processor = await AutoProcessor.from_pretrained('siglip')
    let used = `${dtype} on ${device}`
    try {
      model = await SiglipVisionModel.from_pretrained('siglip', { dtype, device })
    } catch (error) {
      // Some Android graphics chips claim more than they can do. Run on the processor instead.
      if (request.dtype || device === 'wasm') throw error
      console.warn('No GPU after all:', error)
      model = await SiglipVisionModel.from_pretrained('siglip', { dtype: 'q8', device: 'wasm' })
      used = 'q8 on wasm'
      // Keep this copy too, or the next start with no network would have no model.
      await caches?.open('models-v1').then((cache) => cache.add('/models/siglip/onnx/vision_model_quantized.onnx')).catch(() => {})
    }
    postMessage({ type: 'ready', info: used })
  } else if (request.type === 'photo') {
    const photo = new RawImage(request.pixels, request.size, request.size, 4).rgb()
    const found: Part[] = []
    for (const box of parts(request.size)) {
      const { pooler_output } = await model(await processor(await photo.crop(box)))
      const data = pooler_output.data as Float32Array
      found.push({ ranked: rank(data, vectors).slice(0, 5), embedding: normalize(data) })
    }
    postMessage({ type: 'photo', parts: found })
  } else {
    const start = performance.now()
    const image = new RawImage(request.pixels, request.size, request.size, 4).rgb()
    const { pooler_output } = await model(await processor(image))
    const ranked = rank(pooler_output.data as Float32Array, vectors)
    // What the model saw, as numbers: our home's objects are matched against it. No picture leaves this function.
    const embedding = normalize(pooler_output.data as Float32Array)
    postMessage({ type: 'result', ranked, embedding, ms: performance.now() - start })
  }
}

onmessage = ({ data }: MessageEvent<Request>) => {
  handle(data).catch((error) => postMessage({ type: 'error', message: String(error?.message ?? error) }))
}
