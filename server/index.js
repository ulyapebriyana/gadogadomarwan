// API for the menu, the cart's checkout and the admin page, and (in production) the built website.
//   npm run dev    -> this server on :3001, Vite on :5173 with /api proxied here
//   npm start      -> this server on :3001 serving dist/ and /api
import express from 'express'
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

if (existsSync('.env')) process.loadEnvFile('.env')
const { db, tx } = await import('./db.js')
const { makeVariants, removeUpload, UPLOAD_DIR } = await import('./images.js')
const { loadRenderer } = await import('./render.js')

const PORT = Number(process.env.PORT || 3001)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ''
const PROD = process.env.NODE_ENV === 'production'
if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) {
  console.warn('! ADMIN_PASSWORD di .env belum diisi (minimal 10 karakter): halaman admin tidak bisa dipakai.')
}

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 'loopback')
app.use(express.json({ limit: '20kb' }))

// ---------- helpers ----------
const fail = (res, status, error) => res.status(status).json({ error })
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const int = (v) => (Number.isInteger(v) ? v : Number.isInteger(Number(v)) && v !== '' && v !== null ? Number(v) : NaN)

function limiter(max, windowMs) {
  const hits = new Map()
  return (req, res, next) => {
    const now = Date.now()
    const key = req.ip
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs)
    if (list.length >= max) return fail(res, 429, 'Terlalu banyak percobaan. Coba lagi sebentar lagi.')
    list.push(now)
    hits.set(key, list)
    next()
  }
}

function normalisePhone(raw) {
  let d = String(raw || '').replace(/[^\d+]/g, '')
  if (d.startsWith('+')) d = d.slice(1)
  if (d.startsWith('0')) d = '62' + d.slice(1)
  return /^62\d{8,13}$/.test(d) ? d : ''
}

function newCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (;;) {
    const bytes = randomBytes(5)
    const code = 'MW-' + [...bytes].map((b) => abc[b % abc.length]).join('')
    if (!db.prepare('SELECT 1 FROM orders WHERE code = ?').get(code)) return code
  }
}

const parse = (s) => { try { return s ? JSON.parse(s) : null } catch { return null } }
// `files` is how the server finds an upload to delete; the page never needs it.
const publicImage = (img) => (img ? { src: img.src, srcSet: img.srcSet, width: img.width, height: img.height } : null)
const menuRow = (r) => ({
  id: r.id, category: r.category, name: r.name, note: r.note,
  price: r.price, available: !!r.available, sort: r.sort, image: publicImage(parse(r.image)),
})

// The page's own photos the owner can replace: slot -> the kind of crop it gets.
const SITE_SLOTS = { hero: 'hero', owner: 'owner', 'chapter-1': 'chapter', 'chapter-2': 'chapter', 'chapter-3': 'chapter' }
const siteImage = (slot) => parse(db.prepare('SELECT data FROM site_images WHERE slot = ?').get(slot)?.data)
function siteImages() {
  const all = Object.fromEntries(db.prepare('SELECT slot, data FROM site_images').all().map((r) => [r.slot, publicImage(parse(r.data))]))
  return Object.fromEntries(Object.keys(SITE_SLOTS).map((k) => [k, all[k] || null]))
}

// What the website shows: the live menu and the replaced photos (null = the built-in photo).
function siteData() {
  const items = db.prepare('SELECT * FROM menu_items WHERE available = 1 ORDER BY category, sort, id').all()
  return { menu: items.map(menuRow), images: siteImages() }
}

// The rendered home page, kept until the menu or a photo changes.
let pageCache = null
const changed = () => { pageCache = null }

// ---------- public ----------
app.get('/api/menu', (req, res) => {
  res.set('Cache-Control', 'no-store').json({ items: siteData().menu })
})
app.get('/api/site', (req, res) => {
  res.set('Cache-Control', 'no-store').json(siteData())
})

app.post('/api/orders', limiter(10, 10 * 60_000), (req, res) => {
  const b = req.body || {}
  const name = str(b.name, 60)
  const phone = normalisePhone(b.phone)
  const fulfilment = b.fulfilment === 'antar' ? 'antar' : b.fulfilment === 'ambil' ? 'ambil' : ''
  const address = str(b.address, 300)
  const notes = str(b.notes, 300)
  const payment = b.payment === 'transfer' ? 'transfer' : b.payment === 'tunai' ? 'tunai' : ''

  const errors = {}
  if (name.length < 2) errors.name = 'Tulis nama pemesan.'
  if (!phone) errors.phone = 'Tulis nomor WhatsApp yang aktif, misalnya 0812 3456 7890.'
  if (!fulfilment) errors.fulfilment = 'Pilih diambil atau diantar.'
  if (fulfilment === 'antar' && address.length < 8) errors.address = 'Tulis alamat pengantaran.'
  if (!payment) errors.payment = 'Pilih cara bayar.'

  const wanted = Array.isArray(b.items) ? b.items.slice(0, 30) : []
  const lines = []
  for (const it of wanted) {
    const id = int(it?.id)
    const qty = int(it?.qty)
    if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1 || qty > 50) continue
    const row = db.prepare('SELECT * FROM menu_items WHERE id = ? AND available = 1').get(id)
    if (!row) {
      errors.items = 'Ada menu di keranjang yang sedang habis. Hapus lalu pesan lagi.'
      continue
    }
    lines.push({ id: row.id, name: row.name, price: row.price, qty })
  }
  if (!lines.length && !errors.items) errors.items = 'Keranjang masih kosong.'
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Periksa lagi pesanan Anda.', fields: errors })

  const total = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const order = tx(() => {
    const code = newCode()
    const { lastInsertRowid } = db
      .prepare(`INSERT INTO orders (code, name, phone, fulfilment, address, notes, payment, total)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(code, name, phone, fulfilment, fulfilment === 'antar' ? address : '', notes, payment, total)
    const ins = db.prepare('INSERT INTO order_items (order_id, menu_item_id, name, price, qty) VALUES (?, ?, ?, ?, ?)')
    for (const l of lines) ins.run(lastInsertRowid, l.id, l.name, l.price, l.qty)
    return { code, total }
  })
  res.status(201).json({ ...order, items: lines, name, fulfilment, address, payment, notes })
})

// ---------- admin auth ----------
const sessions = new Map() // token -> expiry
const SESSION_MS = 12 * 60 * 60_000
const sha = (s) => createHash('sha256').update(String(s)).digest()

function cookieOf(req, name) {
  const m = (req.headers.cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(name + '='))
  return m ? decodeURIComponent(m.slice(name.length + 1)) : ''
}
function requireAdmin(req, res, next) {
  const t = cookieOf(req, 'mw_admin')
  const exp = t && sessions.get(t)
  if (!exp || exp < Date.now()) {
    if (t) sessions.delete(t)
    return fail(res, 401, 'Silakan masuk dulu.')
  }
  next()
}
const setCookie = (req, res, value, maxAgeSec) =>
  res.setHeader('Set-Cookie',
    `mw_admin=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${req.secure ? '; Secure' : ''}`)

app.post('/api/admin/login', limiter(5, 60_000), (req, res) => {
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) return fail(res, 503, 'Admin belum disiapkan: isi ADMIN_PASSWORD di file .env.')
  const ok = timingSafeEqual(sha(req.body?.password || ''), sha(ADMIN_PASSWORD))
  if (!ok) return fail(res, 401, 'Kata sandi salah.')
  const token = randomBytes(32).toString('hex')
  sessions.set(token, Date.now() + SESSION_MS)
  setCookie(req, res, token, SESSION_MS / 1000)
  res.json({ ok: true })
})
app.post('/api/admin/logout', (req, res) => {
  sessions.delete(cookieOf(req, 'mw_admin'))
  setCookie(req, res, '', 0)
  res.json({ ok: true })
})
app.get('/api/admin/me', requireAdmin, (req, res) => res.json({ ok: true }))

// ---------- admin: menu ----------
function readMenuBody(b, partial = false) {
  const out = {}
  const errors = {}
  if (!partial || 'name' in b) {
    out.name = str(b.name, 60)
    if (out.name.length < 2) errors.name = 'Nama menu minimal 2 huruf.'
  }
  if (!partial || 'note' in b) out.note = str(b.note, 80)
  if (!partial || 'price' in b) {
    out.price = int(b.price)
    if (!Number.isInteger(out.price) || out.price < 0 || out.price > 10_000_000) errors.price = 'Harga harus angka rupiah.'
  }
  if (!partial || 'category' in b) {
    out.category = b.category === 'extra' ? 'extra' : b.category === 'main' ? 'main' : ''
    if (!out.category) errors.category = 'Pilih kategori.'
  }
  if ('available' in b) out.available = b.available ? 1 : 0
  if ('sort' in b) {
    out.sort = int(b.sort)
    if (!Number.isInteger(out.sort)) errors.sort = 'Urutan harus angka.'
  }
  return { out, errors }
}

app.get('/api/admin/menu', requireAdmin, (req, res) => {
  const rows = db.prepare('SELECT * FROM menu_items ORDER BY category, sort, id').all()
  res.json({ items: rows.map(menuRow) })
})
app.post('/api/admin/menu', requireAdmin, (req, res) => {
  const { out, errors } = readMenuBody(req.body || {})
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Periksa isian menu.', fields: errors })
  const sort = out.sort ?? (db.prepare('SELECT COALESCE(MAX(sort), -1) + 1 AS s FROM menu_items').get().s)
  const { lastInsertRowid } = db
    .prepare('INSERT INTO menu_items (category, name, note, price, available, sort) VALUES (?, ?, ?, ?, ?, ?)')
    .run(out.category, out.name, out.note, out.price, out.available ?? 1, sort)
  changed()
  res.status(201).json(menuRow(db.prepare('SELECT * FROM menu_items WHERE id = ?').get(lastInsertRowid)))
})
app.patch('/api/admin/menu/:id', requireAdmin, (req, res) => {
  const id = int(req.params.id)
  if (!db.prepare('SELECT 1 FROM menu_items WHERE id = ?').get(id)) return fail(res, 404, 'Menu tidak ditemukan.')
  const { out, errors } = readMenuBody(req.body || {}, true)
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Periksa isian menu.', fields: errors })
  const cols = Object.keys(out)
  if (cols.length) {
    db.prepare(`UPDATE menu_items SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`)
      .run(...cols.map((c) => out[c]), id)
  }
  changed()
  res.json(menuRow(db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id)))
})
app.delete('/api/admin/menu/:id', requireAdmin, async (req, res) => {
  const id = int(req.params.id)
  const row = db.prepare('SELECT image FROM menu_items WHERE id = ?').get(id)
  if (!row) return fail(res, 404, 'Menu tidak ditemukan.')
  db.prepare('DELETE FROM menu_items WHERE id = ?').run(id)
  changed()
  await removeUpload(parse(row.image))
  res.json({ ok: true })
})

// ---------- admin: photos ----------
// The browser sends the photo itself as the request body (admin shrinks it first).
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
const rawImage = express.raw({ type: IMAGE_TYPES, limit: '15mb' })
async function readUpload(req, res, kind) {
  if (!Buffer.isBuffer(req.body) || !req.body.length) {
    fail(res, 400, 'Pilih foto JPG, PNG atau WebP.')
    return null
  }
  try {
    return await makeVariants(req.body, kind)
  } catch {
    fail(res, 400, 'File ini tidak bisa dibaca sebagai foto. Coba foto JPG atau PNG.')
    return null
  }
}

app.put('/api/admin/menu/:id/image', requireAdmin, rawImage, async (req, res) => {
  const id = int(req.params.id)
  const row = db.prepare('SELECT image FROM menu_items WHERE id = ?').get(id)
  if (!row) return fail(res, 404, 'Menu tidak ditemukan.')
  const img = await readUpload(req, res, 'menu')
  if (!img) return
  db.prepare('UPDATE menu_items SET image = ? WHERE id = ?').run(JSON.stringify(img), id)
  changed()
  await removeUpload(parse(row.image))
  res.json(menuRow(db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id)))
})
app.delete('/api/admin/menu/:id/image', requireAdmin, async (req, res) => {
  const id = int(req.params.id)
  const row = db.prepare('SELECT image FROM menu_items WHERE id = ?').get(id)
  if (!row) return fail(res, 404, 'Menu tidak ditemukan.')
  db.prepare("UPDATE menu_items SET image = '' WHERE id = ?").run(id)
  changed()
  await removeUpload(parse(row.image))
  res.json(menuRow(db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id)))
})

app.get('/api/admin/site', requireAdmin, (req, res) => res.json({ images: siteImages() }))
app.put('/api/admin/site/:slot/image', requireAdmin, rawImage, async (req, res) => {
  const slot = req.params.slot
  if (!SITE_SLOTS[slot]) return fail(res, 404, 'Bagian foto tidak dikenal.')
  const old = siteImage(slot)
  const img = await readUpload(req, res, SITE_SLOTS[slot])
  if (!img) return
  db.prepare('INSERT INTO site_images (slot, data) VALUES (?, ?) ON CONFLICT(slot) DO UPDATE SET data = excluded.data')
    .run(slot, JSON.stringify(img))
  changed()
  await removeUpload(old)
  res.json({ images: siteImages() })
})
app.delete('/api/admin/site/:slot/image', requireAdmin, async (req, res) => {
  const slot = req.params.slot
  if (!SITE_SLOTS[slot]) return fail(res, 404, 'Bagian foto tidak dikenal.')
  const old = siteImage(slot)
  db.prepare('DELETE FROM site_images WHERE slot = ?').run(slot)
  changed()
  await removeUpload(old)
  res.json({ images: siteImages() })
})

// ---------- admin: orders ----------
const STATUSES = ['baru', 'diproses', 'siap', 'selesai', 'batal']

function withItems(orders) {
  const q = db.prepare('SELECT name, price, qty FROM order_items WHERE order_id = ? ORDER BY id')
  return orders.map((o) => ({ ...o, paid: !!o.paid, items: q.all(o.id) }))
}

app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const view = String(req.query.view || 'aktif')
  let rows
  if (view === 'aktif') {
    rows = db.prepare(`SELECT * FROM orders WHERE status IN ('baru', 'diproses', 'siap') ORDER BY created_at ASC, id ASC`).all()
  } else if (STATUSES.includes(view)) {
    rows = db.prepare('SELECT * FROM orders WHERE status = ? ORDER BY created_at DESC, id DESC LIMIT 200').all(view)
  } else {
    rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT 200').all()
  }
  const today = db.prepare(`
    SELECT COUNT(*) AS orders, COALESCE(SUM(total), 0) AS revenue FROM orders
    WHERE status != 'batal' AND date(created_at, '+7 hours') = date('now', '+7 hours')`).get()
  res.set('Cache-Control', 'no-store').json({ orders: withItems(rows), today })
})
app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const id = int(req.params.id)
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(id)
  if (!o) return fail(res, 404, 'Pesanan tidak ditemukan.')
  const b = req.body || {}
  const status = 'status' in b ? (STATUSES.includes(b.status) ? b.status : null) : o.status
  if (status === null) return fail(res, 400, 'Status tidak dikenal.')
  const paid = 'paid' in b ? (b.paid ? 1 : 0) : o.paid
  db.prepare(`UPDATE orders SET status = ?, paid = ?, updated_at = datetime('now') WHERE id = ?`).run(status, paid, id)
  res.json(withItems([db.prepare('SELECT * FROM orders WHERE id = ?').get(id)])[0])
})

app.use('/api', (req, res) => fail(res, 404, 'Tidak ditemukan.'))
app.use((err, req, res, next) => {
  if (err?.type === 'entity.parse.failed') return fail(res, 400, 'Data tidak terbaca.')
  if (err?.type === 'entity.too.large') return fail(res, 413, 'Foto terlalu besar (maksimal 15 MB).')
  console.error(err)
  fail(res, 500, 'Terjadi kesalahan di server.')
})

// ---------- the built website ----------
// Uploaded photos: every upload gets a new file name, so they can be cached for good.
app.use('/uploads', express.static(UPLOAD_DIR, { immutable: true, maxAge: '365d', index: false }))

if (PROD || existsSync('dist/index.html')) {
  const dist = resolve('dist')
  const renderPage = await loadRenderer()
  if (!renderPage) console.warn('! dist-ssr/ tidak ada: halaman memakai versi build, perubahan admin tampil setelah build ulang.')
  const home = (req, res, next) => {
    if (!renderPage) return next()
    try {
      pageCache ??= renderPage(siteData())
    } catch (e) {
      console.error('render gagal, memakai versi build:', e)
      return next()
    }
    res.set('Cache-Control', 'no-cache').type('html').send(pageCache)
  }
  app.get(['/', '/index.html'], home)
  app.use(express.static(dist, { index: 'index.html', extensions: ['html'] }))
  app.get('/admin', (req, res) => res.sendFile(resolve(dist, 'admin.html')))
}

app.listen(PORT, () => console.log(`API warung jalan di http://localhost:${PORT}`))
