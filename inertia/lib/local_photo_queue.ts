const DB_NAME = 'mrkoi_local_media'
const STORE_NAME = 'queued_photos'
const MIN_BYTES = 300 * 1024
const MAX_BYTES = 500 * 1024

export type QueuedPhoto = {
  id: string
  scope: string
  originalName: string
  originalBytes: number
  compressedBytes: number
  width: number
  height: number
  blob: Blob
  createdAt: number
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('scope', 'scope', { unique: false })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function listQueuedPhotos(scope: string): Promise<QueuedPhoto[]> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return []
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const idx = tx.objectStore(STORE_NAME).index('scope')
    const req = idx.getAll(scope)
    req.onsuccess = () => {
      const items = (req.result as QueuedPhoto[]) ?? []
      items.sort((a, b) => a.createdAt - b.createdAt)
      resolve(items)
    }
    req.onerror = () => reject(req.error)
  })
}

async function putQueuedPhoto(item: QueuedPhoto): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(item)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function removeQueuedPhoto(id: string): Promise<void> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function clearQueuedPhotos(scope: string): Promise<void> {
  const items = await listQueuedPhotos(scope)
  if (items.length === 0) return
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    for (const item of items) {
      store.delete(item.id)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality)
  })
}

async function loadImageSource(file: File): Promise<{
  width: number
  height: number
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
  cleanup: () => void
}> {
  if ('createImageBitmap' in window) {
    const bitmap = await window.createImageBitmap(file)
    return {
      width: bitmap.width,
      height: bitmap.height,
      draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
      cleanup: () => bitmap.close(),
    }
  }
  const url = URL.createObjectURL(file)
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('Gagal membaca gambar.'))
    el.src = url
  })
  return {
    width: img.naturalWidth,
    height: img.naturalHeight,
    draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
    cleanup: () => URL.revokeObjectURL(url),
  }
}

async function compressToTargetRange(file: File): Promise<{
  blob: Blob
  width: number
  height: number
}> {
  const src = await loadImageSource(file)
  try {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas tidak tersedia di browser.')

    const maxDims = [1800, 1500, 1280, 1080, 900]
    let bestBlob: Blob | null = null
    let bestW = src.width
    let bestH = src.height

    for (const maxDim of maxDims) {
      const scale = Math.min(1, maxDim / Math.max(src.width, src.height))
      const targetW = Math.max(1, Math.round(src.width * scale))
      const targetH = Math.max(1, Math.round(src.height * scale))
      canvas.width = targetW
      canvas.height = targetH
      ctx.clearRect(0, 0, targetW, targetH)
      src.draw(ctx, targetW, targetH)

      // Binary search quality between 0.45 and 0.96
      let low = 0.45
      let high = 0.96
      for (let i = 0; i < 6; i++) {
        const mid = (low + high) / 2
        let candidate = await canvasToBlob(canvas, 'image/webp', mid)
        if (!candidate || candidate.type !== 'image/webp') {
          candidate = await canvasToBlob(canvas, 'image/jpeg', mid)
        }
        if (!candidate) continue

        if (
          !bestBlob ||
          Math.abs(candidate.size - 400 * 1024) < Math.abs(bestBlob.size - 400 * 1024)
        ) {
          bestBlob = candidate
          bestW = targetW
          bestH = targetH
        }

        if (candidate.size >= MIN_BYTES && candidate.size <= MAX_BYTES) {
          return { blob: candidate, width: targetW, height: targetH }
        }
        if (candidate.size > MAX_BYTES) {
          high = mid
        } else {
          low = mid
        }
      }

      if (bestBlob && bestBlob.size <= MAX_BYTES) {
        return { blob: bestBlob, width: bestW, height: bestH }
      }
    }

    if (!bestBlob) {
      throw new Error('Gagal mengompresi gambar.')
    }
    return { blob: bestBlob, width: bestW, height: bestH }
  } finally {
    src.cleanup()
  }
}

export async function processAndSaveLocalPhotos(
  scope: string,
  files: File[]
): Promise<QueuedPhoto[]> {
  const saved: QueuedPhoto[] = []
  for (const file of files) {
    const compressed = await compressToTargetRange(file)
    const item: QueuedPhoto = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      scope,
      originalName: file.name,
      originalBytes: file.size,
      compressedBytes: compressed.blob.size,
      width: compressed.width,
      height: compressed.height,
      blob: compressed.blob,
      createdAt: Date.now(),
    }
    await putQueuedPhoto(item)
    saved.push(item)
  }
  return saved
}

async function compressUnderMaxBytes(
  file: File,
  maxBytes = 200 * 1024
): Promise<{ blob: Blob; width: number; height: number }> {
  const src = await loadImageSource(file)
  try {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas tidak tersedia di browser.')

    const maxDims = [1400, 1200, 1000, 820, 680]
    let smallestBlob: Blob | null = null
    let smallestW = src.width
    let smallestH = src.height

    for (const maxDim of maxDims) {
      const scale = Math.min(1, maxDim / Math.max(src.width, src.height))
      const targetW = Math.max(1, Math.round(src.width * scale))
      const targetH = Math.max(1, Math.round(src.height * scale))
      canvas.width = targetW
      canvas.height = targetH
      ctx.clearRect(0, 0, targetW, targetH)
      src.draw(ctx, targetW, targetH)

      let low = 0.35
      let high = 0.92
      let bestUnderLimit: Blob | null = null
      for (let i = 0; i < 6; i++) {
        const mid = (low + high) / 2
        let candidate = await canvasToBlob(canvas, 'image/webp', mid)
        if (!candidate || candidate.type !== 'image/webp') {
          candidate = await canvasToBlob(canvas, 'image/jpeg', mid)
        }
        if (!candidate) continue

        if (!smallestBlob || candidate.size < smallestBlob.size) {
          smallestBlob = candidate
          smallestW = targetW
          smallestH = targetH
        }

        if (candidate.size <= maxBytes) {
          bestUnderLimit = candidate
          low = mid
        } else {
          high = mid
        }
      }

      if (bestUnderLimit) {
        return { blob: bestUnderLimit, width: targetW, height: targetH }
      }
    }

    if (!smallestBlob) {
      throw new Error('Gagal mengompresi foto galeri.')
    }
    return { blob: smallestBlob, width: smallestW, height: smallestH }
  } finally {
    src.cleanup()
  }
}

export async function processAndSaveGalleryPhotos(
  scope: string,
  files: File[],
  maxBytes = 200 * 1024
): Promise<QueuedPhoto[]> {
  const saved: QueuedPhoto[] = []
  for (const file of files) {
    const compressed = await compressUnderMaxBytes(file, maxBytes)
    const item: QueuedPhoto = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      scope,
      originalName: file.name,
      originalBytes: file.size,
      compressedBytes: compressed.blob.size,
      width: compressed.width,
      height: compressed.height,
      blob: compressed.blob,
      createdAt: Date.now(),
    }
    await putQueuedPhoto(item)
    saved.push(item)
  }
  return saved
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  return `${Math.round(bytes / 1024)} KB`
}

export async function compressCroppedCanvasToLocal(
  scope: string,
  originalName: string,
  originalBytes: number,
  sourceCanvas: HTMLCanvasElement
): Promise<QueuedPhoto> {
  const ctx = sourceCanvas.getContext('2d')
  if (!ctx) throw new Error('Canvas tidak tersedia.')

  const maxDims = [1600, 1400, 1200, 1000, 800]
  const workCanvas = document.createElement('canvas')
  const workCtx = workCanvas.getContext('2d')
  if (!workCtx) throw new Error('Canvas kerja tidak tersedia.')

  let bestBlob: Blob | null = null
  let bestW = sourceCanvas.width
  let bestH = sourceCanvas.height

  for (const maxDim of maxDims) {
    const scale = Math.min(1, maxDim / Math.max(sourceCanvas.width, sourceCanvas.height))
    const targetW = Math.max(1, Math.round(sourceCanvas.width * scale))
    const targetH = Math.max(1, Math.round(sourceCanvas.height * scale))
    workCanvas.width = targetW
    workCanvas.height = targetH
    workCtx.clearRect(0, 0, targetW, targetH)
    workCtx.drawImage(sourceCanvas, 0, 0, targetW, targetH)

    let low = 0.45
    let high = 0.96
    for (let i = 0; i < 6; i++) {
      const mid = (low + high) / 2
      let candidate = await canvasToBlob(workCanvas, 'image/webp', mid)
      if (!candidate || candidate.type !== 'image/webp') {
        candidate = await canvasToBlob(workCanvas, 'image/jpeg', mid)
      }
      if (!candidate) continue

      if (
        !bestBlob ||
        Math.abs(candidate.size - 400 * 1024) < Math.abs(bestBlob.size - 400 * 1024)
      ) {
        bestBlob = candidate
        bestW = targetW
        bestH = targetH
      }

      if (candidate.size >= MIN_BYTES && candidate.size <= MAX_BYTES) {
        bestBlob = candidate
        bestW = targetW
        bestH = targetH
        break
      }
      if (candidate.size > MAX_BYTES) {
        high = mid
      } else {
        low = mid
      }
    }

    if (bestBlob && bestBlob.size >= MIN_BYTES && bestBlob.size <= MAX_BYTES) {
      break
    }
  }

  if (!bestBlob) throw new Error('Gagal mengompresi hasil crop banner.')

  const item: QueuedPhoto = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    scope,
    originalName,
    originalBytes,
    compressedBytes: bestBlob.size,
    width: bestW,
    height: bestH,
    blob: bestBlob,
    createdAt: Date.now(),
  }
  await clearQueuedPhotos(scope)
  await putQueuedPhoto(item)
  return item
}
