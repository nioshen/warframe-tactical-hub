export type OcrLangMode = 'eng' | 'eng+chi_tra'

async function loadImageElement(source: File | Blob): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(source)
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('Failed to load image for OCR'))
      img.src = objectUrl
    })
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

/**
 * Scales and converts a game screenshot into high-contrast grayscale suitable for Tesseract OCR.
 * By default inverts light-text-on-dark Warframe UI screenshots into dark-on-light text.
 */
export async function preprocessImageForOcr(
  source: File | Blob | HTMLCanvasElement,
  options?: { invertDarkUi?: boolean }
): Promise<HTMLCanvasElement> {
  const invertDarkUi = options?.invertDarkUi !== false

  let srcWidth: number
  let srcHeight: number
  let drawSource: CanvasImageSource

  if (source instanceof HTMLCanvasElement) {
    srcWidth = source.width
    srcHeight = source.height
    drawSource = source
  } else {
    const img = await loadImageElement(source)
    srcWidth = img.naturalWidth || img.width
    srcHeight = img.naturalHeight || img.height
    drawSource = img
  }

  if (srcWidth <= 0 || srcHeight <= 0) {
    throw new Error('Invalid image dimensions for OCR')
  }

  let scale = 1
  if (srcWidth < 600) {
    scale = Math.min(2, 600 / srcWidth)
  } else if (srcWidth > 1600) {
    scale = 1600 / srcWidth
  }

  const targetWidth = Math.max(1, Math.round(srcWidth * scale))
  const targetHeight = Math.max(1, Math.round(srcHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight

  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable')
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(drawSource, 0, 0, targetWidth, targetHeight)

  const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight)
  const data = imageData.data
  for (let i = 0; i < data.length; i += 4) {
    let lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
    if (invertDarkUi) {
      lum = 255 - lum
    }
    const contrasted = Math.max(0, Math.min(255, Math.round((lum - 128) * 1.45 + 128)))
    data[i] = contrasted
    data[i + 1] = contrasted
    data[i + 2] = contrasted
    data[i + 3] = 255
  }
  ctx.putImageData(imageData, 0, 0)

  return canvas
}

export async function runClientOcr(
  source: File | Blob | HTMLCanvasElement,
  options?: {
    langMode?: OcrLangMode
    invertDarkUi?: boolean
    onProgress?: (status: string, pct: number) => void
  }
): Promise<string> {
  const langMode = options?.langMode ?? 'eng'
  const canvas = await preprocessImageForOcr(source, {
    invertDarkUi: options?.invertDarkUi,
  })

  // Dynamic import keeps tesseract.js completely out of the initial main Vite chunk.
  const { createWorker } = await import('tesseract.js')
  const worker = await createWorker(langMode, 1, {
    logger: (m) => {
      if (options?.onProgress && typeof m.progress === 'number') {
        options.onProgress(m.status ?? 'recognizing', Math.round(m.progress * 100))
      }
    },
  })

  try {
    const { data } = await worker.recognize(canvas)
    return data.text ?? ''
  } finally {
    await worker.terminate()
  }
}

export function createDemoArsenalCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 560
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#0b1120'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.font = 'bold 34px Arial, sans-serif'
  ctx.fillStyle = '#f5d061'
  ctx.fillText('TORID', 56, 68)

  ctx.font = 'bold 30px Arial, sans-serif'
  ctx.fillStyle = '#f8fafc'
  const lines = [
    'Galvanized Chamber',
    'Galvanized Aptitude',
    'Critical Delay',
    'Vital Sense',
    'Rime Rounds',
    'Hunter Munitions',
    'Primary Merciless',
  ]
  lines.forEach((line, idx) => {
    ctx.fillText(line, 56, 132 + idx * 56)
  })

  return canvas
}

export function createDemoInventoryCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 900
  canvas.height = 460
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#0b1120'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.font = 'bold 32px Arial, sans-serif'
  const rows: [string, string][] = [
    ['Orokin Cell', '14'],
    ['Argon Crystal', '3'],
    ['Tellurium', '8'],
    ['Endo', '12,500'],
  ]
  rows.forEach(([name, count], idx) => {
    const y = 96 + idx * 84
    ctx.fillStyle = '#f8fafc'
    ctx.fillText(name, 64, y)
    ctx.fillStyle = '#f5d061'
    ctx.fillText(count, 540, y)
  })

  return canvas
}
