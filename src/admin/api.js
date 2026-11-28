export class ApiError extends Error {
  constructor(status, data) {
    super(data?.error || `Gagal (${status})`)
    this.status = status
    this.fields = data?.fields || {}
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api/admin${path}`, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

export const rupiah = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID')

// SQLite stores UTC ("2026-11-27 08:15:00"); show it in Jakarta time.
export function when(sqlTime) {
  const d = new Date(sqlTime.replace(' ', 'T') + 'Z')
  return d.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

// Shrinks a photo in the browser (phone photos are often 5–10 MB, and Safari turns HEIC into JPEG here),
// then sends it as the request body. The server makes the sizes the website loads.
async function shrink(file, max = 2400) {
  try {
    const bmp = await createImageBitmap(file) // applies the photo's own rotation
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bmp.width * scale)
    canvas.height = Math.round(bmp.height * scale)
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
    bmp.close?.()
    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.9))
    return blob || file
  } catch {
    return file // the browser cannot read it: the server says whether it can
  }
}

export async function uploadImage(path, file) {
  if (!file.type.startsWith('image/')) throw new ApiError(400, { error: 'Pilih file foto (JPG, PNG atau WebP).' })
  const body = await shrink(file)
  const res = await fetch(`/api/admin${path}`, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'Content-Type': body.type || 'image/jpeg' },
    body,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}
