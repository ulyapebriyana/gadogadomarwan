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
