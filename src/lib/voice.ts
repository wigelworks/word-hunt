/** The family's own recordings, and the clips made on the computer for when there are none. */
const STORE = 'clips'
const clips = new Map<string, Blob>()
// Stored as bytes, not as a Blob: Safari, above all in apps added to the Home Screen, can fail to store Blobs.
type Stored = { type: string; data: ArrayBuffer }
const toClip = (value: Blob | Stored) => (value instanceof Blob ? value : new Blob([value.data], { type: value.type }))
const key = (text: string) => text.normalize('NFC')

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('voice', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function change(work: (store: IDBObjectStore) => void) {
  const db = await open()
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite')
    work(transaction.objectStore(STORE))
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error ?? new Error('not saved'))
  })
  db.close()
}

const made = new Map<string, string>()
export const clipUrl = (text: string) => made.get(key(text))

export async function loadVoice() {
  const index = await fetch('/voice/index.json')
    .then((response) => response.json() as Promise<Record<string, string>>)
    .catch(() => ({}))
  for (const [text, file] of Object.entries(index)) made.set(key(text), `/voice/${file}`)
  if (!('indexedDB' in globalThis)) return
  await change((store) => {
    store.openCursor().onsuccess = (event) => {
      const cursor = (event.target as IDBRequest<IDBCursorWithValue | null>).result
      if (!cursor) return
      clips.set(String(cursor.key), toClip(cursor.value))
      cursor.continue()
    }
  })
}

export const recording = (text: string) => clips.get(key(text))

export async function saveRecording(text: string, clip: Blob) {
  const stored: Stored = { type: clip.type, data: await clip.arrayBuffer() }
  await change((store) => store.put(stored, key(text)))
  clips.set(key(text), clip)
}

export async function removeRecording(text: string) {
  await change((store) => store.delete(key(text)))
  clips.delete(key(text))
}
