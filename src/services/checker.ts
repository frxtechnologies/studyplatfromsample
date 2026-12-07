/** Upload validation and the staged analysis shown by the Paper Checker. */

export const MAX_BYTES = 25 * 1024 * 1024
export const MAX_FILES = 20
export const ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp'
const TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']

export interface Upload {
  id: string
  file: File
  kind: 'pdf' | 'image'
  url: string
  /** 0..1 while the file is being read. */
  progress: number
  pages: number | null
}

export function validate(file: File, existing: number): string | null {
  const byName = /\.(pdf|jpe?g|png|webp)$/i.test(file.name)
  if (!TYPES.includes(file.type) && !byName) return `${file.name}: only PDF, JPG, PNG or WebP files can be checked.`
  if (file.size === 0) return `${file.name}: the file is empty.`
  if (file.size > MAX_BYTES) return `${file.name}: larger than 25 MB. Try scanning at a lower resolution.`
  if (existing >= MAX_FILES) return `${file.name}: a submission can hold at most ${MAX_FILES} files.`
  return null
}

/** Reads the file locally, reporting real progress, and counts PDF pages. */
export function readUpload(file: File, onProgress: (p: number) => void): Promise<{ pages: number | null }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
    reader.onerror = () => reject(new Error(`${file.name}: could not be read.`))
    reader.onload = () => {
      onProgress(1)
      const bytes = new Uint8Array(reader.result as ArrayBuffer)
      if (!/pdf/i.test(file.type) && !/\.pdf$/i.test(file.name)) return resolve({ pages: 1 })
      const text = new TextDecoder('latin1').decode(bytes)
      if (!text.startsWith('%PDF')) return reject(new Error(`${file.name}: this is not a valid PDF.`))
      const pages = text.match(/\/Type\s*\/Page(?![a-z])/g)?.length ?? 0
      resolve({ pages: pages || null })
    }
    reader.readAsArrayBuffer(file)
  })
}

export const STAGES = [
  'Document received',
  'Extracting questions and answers',
  'Identifying question numbers',
  'Comparing answers with marking criteria',
  'Evaluating responses',
  'Preparing feedback',
] as const

export const STAGE_MS = 850
