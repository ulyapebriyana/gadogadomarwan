import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError, rupiah, when, uploadImage } from './api.js'
import { photos, chapters } from '../data.js'

export default function Admin() {
  const [state, setState] = useState('checking') // checking | out | in
  useEffect(() => {
    api('/me').then(() => setState('in')).catch(() => setState('out'))
  }, [])
  if (state === 'checking') return <p className="adm-wrap adm-muted">Memuat…</p>
  if (state === 'out') return <Login onIn={() => setState('in')} />
  return <Dashboard onOut={() => setState('out')} />
}

function Login({ onIn }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('/login', { method: 'POST', body: { password } })
      onIn()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="adm-login">
      <form onSubmit={submit} className="adm-card stack-4">
        <h1>Admin Ketupat Marwan</h1>
        <div className="adm-field">
          <label htmlFor="pw">Kata sandi</label>
          <input id="pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        </div>
        {error ? <p className="adm-error" role="alert">{error}</p> : null}
        <button className="btn btn--primary" type="submit" disabled={busy}>{busy ? 'Masuk…' : 'Masuk'}</button>
      </form>
    </main>
  )
}

function Dashboard({ onOut }) {
  const [tab, setTab] = useState('orders')
  const [fresh, setFresh] = useState(0)
  useEffect(() => {
    document.title = (fresh ? `(${fresh}) ` : '') + 'Admin: Gado-gado & Ketupat Marwan'
  }, [fresh])
  const handle401 = useCallback((err) => {
    if (err instanceof ApiError && err.status === 401) onOut()
    else throw err
  }, [onOut])
  async function logout() {
    await api('/logout', { method: 'POST' }).catch(() => {})
    onOut()
  }
  return (
    <>
      <header className="adm-top">
        <div className="adm-wrap adm-top__bar">
          <strong className="adm-brand">Ketupat Marwan · Admin</strong>
          <nav className="adm-tabs" aria-label="Bagian admin">
            <button type="button" aria-pressed={tab === 'orders'} onClick={() => setTab('orders')}>
              Pesanan{fresh ? <span className="adm-badge">{fresh}</span> : null}
            </button>
            <button type="button" aria-pressed={tab === 'menu'} onClick={() => setTab('menu')}>Menu</button>
            <button type="button" aria-pressed={tab === 'photos'} onClick={() => setTab('photos')}>Foto situs</button>
          </nav>
          <div className="adm-top__end">
            <a href="/" target="_blank" rel="noopener">Lihat website</a>
            <button type="button" className="adm-link" onClick={logout}>Keluar</button>
          </div>
        </div>
      </header>
      <main className="adm-wrap">
        {tab === 'orders' ? <Orders onFresh={setFresh} on401={handle401} />
          : tab === 'menu' ? <MenuEditor on401={handle401} />
          : <SitePhotos on401={handle401} />}
      </main>
    </>
  )
}

/* ---------------- orders ---------------- */

const VIEWS = [
  ['aktif', 'Aktif'],
  ['selesai', 'Selesai'],
  ['batal', 'Batal'],
  ['semua', 'Semua'],
]
const STATUS_LABEL = { baru: 'Baru', diproses: 'Diproses', siap: 'Siap', selesai: 'Selesai', batal: 'Batal' }
const NEXT = { baru: ['diproses', 'Proses pesanan'], diproses: ['siap', 'Tandai siap'], siap: ['selesai', 'Tandai selesai'] }

function Orders({ onFresh, on401 }) {
  const [view, setView] = useState('aktif')
  const [data, setData] = useState({ orders: [], today: { orders: 0, revenue: 0 } })
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const seen = useRef(null)

  const load = useCallback(async () => {
    try {
      const d = await api(`/orders?view=${view}`)
      setData(d)
      setError('')
      setLoaded(true)
      if (view === 'aktif') {
        const newOnes = d.orders.filter((o) => o.status === 'baru')
        onFresh(newOnes.length)
        const ids = new Set(newOnes.map((o) => o.id))
        if (seen.current && [...ids].some((id) => !seen.current.has(id))) chime()
        seen.current = ids
      }
    } catch (err) {
      try { on401(err) } catch { setError(err.message) }
    }
  }, [view, onFresh, on401])

  useEffect(() => {
    load()
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [load])

  async function patch(o, body) {
    try {
      const updated = await api(`/orders/${o.id}`, { method: 'PATCH', body })
      setData((d) => ({ ...d, orders: d.orders.map((x) => (x.id === o.id ? updated : x)) }))
      load()
    } catch (err) {
      try { on401(err) } catch { setError(err.message) }
    }
  }

  return (
    <div className="adm-section">
      <div className="adm-head">
        <h1>Pesanan</h1>
        <p className="adm-muted">
          Hari ini: <strong>{data.today.orders}</strong> pesanan · <strong>{rupiah(data.today.revenue)}</strong>
        </p>
      </div>
      <div className="adm-chips" role="group" aria-label="Saring pesanan">
        {VIEWS.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{label}</button>
        ))}
        <button type="button" className="adm-link" onClick={load}>Muat ulang</button>
      </div>
      {error ? <p className="adm-error" role="alert">{error}</p> : null}
      {loaded && !data.orders.length ? <p className="adm-muted">Belum ada pesanan di sini.</p> : null}
      <ol className="adm-orders">
        {data.orders.map((o) => (
          <li key={o.id} className={`adm-order is-${o.status}`}>
            <div className="adm-order__top">
              <div>
                <strong className="adm-order__code">{o.code}</strong>
                <span className={`adm-status s-${o.status}`}>{STATUS_LABEL[o.status]}</span>
              </div>
              <span className="adm-muted">{when(o.created_at)}</span>
            </div>
            <div className="adm-order__who">
              <span>{o.name}</span>
              <a href={`https://wa.me/${o.phone}?text=${encodeURIComponent(`Halo ${o.name}, pesanan ${o.code} dari Ketupat Marwan: `)}`} target="_blank" rel="noopener">
                +{o.phone}
              </a>
            </div>
            <p className="adm-order__how">
              {o.fulfilment === 'antar' ? <>Diantar ke <strong>{o.address}</strong></> : 'Ambil di warung'}
              {' · '}{o.payment === 'transfer' ? 'Transfer' : 'Tunai'}
            </p>
            <ul className="adm-order__items">
              {o.items.map((it, i) => (
                <li key={i}><span>{it.qty}x {it.name}</span><span>{rupiah(it.qty * it.price)}</span></li>
              ))}
              <li className="adm-order__total"><span>Total</span><span>{rupiah(o.total)}</span></li>
            </ul>
            {o.notes ? <p className="adm-order__notes">Catatan: {o.notes}</p> : null}
            <div className="adm-order__actions">
              <label className="adm-check">
                <input type="checkbox" checked={o.paid} onChange={(e) => patch(o, { paid: e.target.checked })} /> Sudah dibayar
              </label>
              <span className="adm-spacer" />
              {o.status !== 'batal' && o.status !== 'selesai' ? (
                <button type="button" className="adm-link adm-danger" onClick={() => { if (confirm(`Batalkan pesanan ${o.code}?`)) patch(o, { status: 'batal' }) }}>Batalkan</button>
              ) : (
                <button type="button" className="adm-link" onClick={() => patch(o, { status: 'baru' })}>Buka lagi</button>
              )}
              {NEXT[o.status] ? (
                <button type="button" className="btn btn--primary" onClick={() => patch(o, { status: NEXT[o.status][0] })}>{NEXT[o.status][1]}</button>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

// A short beep when a new order arrives (only after the page has been clicked once: browser rule).
function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = 880
    g.gain.setValueAtTime(0.15, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 0.5)
  } catch { /* no sound */ }
}

/* ---------------- menu ---------------- */

const GROUPS = [['main', 'Piring utama'], ['extra', 'Tambahan dan minuman']]

function MenuEditor({ on401 }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(() => {
    api('/menu').then((d) => setItems(d.items)).catch((err) => { try { on401(err) } catch { setError(err.message) } })
  }, [on401])
  useEffect(load, [load])

  async function save(id, body) {
    const updated = await api(`/menu/${id}`, { method: 'PATCH', body })
    setItems((list) => list.map((x) => (x.id === id ? updated : x)))
    return updated
  }
  async function create(body) {
    const item = await api('/menu', { method: 'POST', body })
    setItems((list) => [...list, item])
  }
  const replace = (updated) => setItems((list) => list.map((x) => (x.id === updated.id ? updated : x)))
  async function remove(item) {
    if (!confirm(`Hapus "${item.name}" dari menu? Pesanan lama tetap tersimpan.`)) return
    try {
      await api(`/menu/${item.id}`, { method: 'DELETE' })
      setItems((list) => list.filter((x) => x.id !== item.id))
    } catch (err) { setError(err.message) }
  }
  async function move(group, item, dir) {
    const list = items.filter((x) => x.category === group).sort((a, b) => a.sort - b.sort || a.id - b.id)
    const i = list.findIndex((x) => x.id === item.id)
    const j = i + dir
    if (j < 0 || j >= list.length) return
    ;[list[i], list[j]] = [list[j], list[i]]
    try {
      await Promise.all(list.map((x, k) => (x.sort === k ? null : save(x.id, { sort: k }))))
    } catch (err) { setError(err.message) }
  }

  return (
    <div className="adm-section">
      <div className="adm-head">
        <h1>Menu</h1>
        <p className="adm-muted">Perubahan langsung tampil di website. Menu yang dimatikan disembunyikan dari pelanggan. Foto menu dipotong 4:3 otomatis.</p>
      </div>
      {error ? <p className="adm-error" role="alert">{error}</p> : null}
      {GROUPS.map(([key, label]) => {
        const list = items.filter((x) => x.category === key).sort((a, b) => a.sort - b.sort || a.id - b.id)
        return (
          <div key={key} className="adm-group">
            <h2>{label}</h2>
            <ul className="adm-menu">
              {list.map((it, i) => (
                <MenuRow key={it.id} item={it} first={i === 0} last={i === list.length - 1}
                  onSave={(b) => save(it.id, b)} onRemove={() => remove(it)} onMove={(d) => move(key, it, d)}
                  onImage={replace} on401={on401} />
              ))}
            </ul>
            <NewItem category={key} onCreate={create} />
          </div>
        )
      })}
    </div>
  )
}

function MenuRow({ item, first, last, onSave, onRemove, onMove, onImage, on401 }) {
  const [draft, setDraft] = useState(item)
  const [msg, setMsg] = useState('')
  const [errs, setErrs] = useState({})
  useEffect(() => setDraft(item), [item])
  const dirty = draft.name !== item.name || draft.note !== item.note || String(draft.price) !== String(item.price) || draft.category !== item.category

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    try {
      await onSave({ name: draft.name, note: draft.note, price: Number(draft.price), category: draft.category })
      setErrs({})
      setMsg('Tersimpan')
      setTimeout(() => setMsg(''), 2000)
    } catch (err) {
      setErrs(err.fields || {})
      setMsg(err.message)
    }
  }
  return (
    <li className={`adm-item adm-item--pic ${item.available ? '' : 'is-off'}`}>
      <PhotoPicker
        image={item.image}
        label={item.name}
        ratio="4 / 3"
        onUpload={(file) => uploadImage(`/menu/${item.id}/image`, file).then(onImage)}
        onRemove={item.image ? () => api(`/menu/${item.id}/image`, { method: 'DELETE' }).then(onImage) : null}
        removeLabel="Hapus foto"
        on401={on401}
      />
      <div>
      <form onSubmit={submit} className="adm-item__form">
        <div className="adm-field adm-field--name">
          <label htmlFor={`n${item.id}`}>Nama</label>
          <input id={`n${item.id}`} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} aria-invalid={errs.name ? 'true' : undefined} />
        </div>
        <div className="adm-field adm-field--note">
          <label htmlFor={`d${item.id}`}>Keterangan</label>
          <input id={`d${item.id}`} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
        </div>
        <div className="adm-field adm-field--price">
          <label htmlFor={`p${item.id}`}>Harga (Rp)</label>
          <input id={`p${item.id}`} inputMode="numeric" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value.replace(/\D/g, '') })} aria-invalid={errs.price ? 'true' : undefined} />
        </div>
        <div className="adm-item__tools">
          <label className="adm-check">
            <input type="checkbox" checked={item.available} onChange={(e) => onSave({ available: e.target.checked }).catch((err) => setMsg(err.message))} /> Tersedia
          </label>
          <button type="button" className="adm-icon" onClick={() => onMove(-1)} disabled={first} aria-label={`Naikkan ${item.name}`}>↑</button>
          <button type="button" className="adm-icon" onClick={() => onMove(1)} disabled={last} aria-label={`Turunkan ${item.name}`}>↓</button>
          <button type="button" className="adm-link adm-danger" onClick={onRemove}>Hapus</button>
          <button type="submit" className="btn btn--primary" disabled={!dirty}>Simpan</button>
        </div>
      </form>
      {msg ? <p className={msg === 'Tersimpan' ? 'adm-ok' : 'adm-error'} role="status">{msg}</p> : null}
      </div>
    </li>
  )
}

function NewItem({ category, onCreate }) {
  const blank = { name: '', note: '', price: '' }
  const [d, setD] = useState(blank)
  const [msg, setMsg] = useState('')
  async function submit(e) {
    e.preventDefault()
    try {
      await onCreate({ ...d, price: Number(d.price), category })
      setD(blank)
      setMsg('')
    } catch (err) { setMsg(err.message) }
  }
  return (
    <form onSubmit={submit} className="adm-item adm-item--new">
      <div className="adm-item__form">
        <div className="adm-field adm-field--name">
          <label htmlFor={`new-n-${category}`}>Menu baru</label>
          <input id={`new-n-${category}`} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="Nama menu" />
        </div>
        <div className="adm-field adm-field--note">
          <label htmlFor={`new-d-${category}`}>Keterangan</label>
          <input id={`new-d-${category}`} value={d.note} onChange={(e) => setD({ ...d, note: e.target.value })} />
        </div>
        <div className="adm-field adm-field--price">
          <label htmlFor={`new-p-${category}`}>Harga (Rp)</label>
          <input id={`new-p-${category}`} inputMode="numeric" value={d.price} onChange={(e) => setD({ ...d, price: e.target.value.replace(/\D/g, '') })} />
        </div>
        <div className="adm-item__tools">
          <button type="submit" className="btn btn--secondary" disabled={!d.name || !d.price}>Tambah menu</button>
        </div>
      </div>
      {msg ? <p className="adm-error" role="status">{msg}</p> : null}
    </form>
  )
}

/* ---------------- photos ---------------- */

// A photo with its "Ganti foto" button (a file picker) and, when there is one, a remove button.
function PhotoPicker({ image, fallback, label, ratio, onUpload, onRemove, removeLabel, on401 }) {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const input = useRef(null)
  const shown = image || fallback
  async function run(kind, fn) {
    setBusy(kind)
    setError('')
    try { await fn() } catch (err) { try { on401(err) } catch { setError(err.message) } } finally { setBusy('') }
  }
  function pick(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) run('up', () => onUpload(file))
  }
  return (
    <div className="adm-photo">
      <div className="adm-photo__frame" style={{ aspectRatio: ratio }}>
        {shown ? <img src={shown.src} srcSet={shown.srcSet} sizes="240px" alt={`Foto ${label}`} /> : <span className="adm-muted">Belum ada foto</span>}
        {busy === 'up' ? <span className="adm-photo__busy">Mengunggah…</span> : null}
      </div>
      <div className="adm-photo__tools">
        <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
        <button type="button" className="btn btn--secondary adm-btn-sm" disabled={!!busy} onClick={() => input.current?.click()}>
          {shown ? 'Ganti foto' : 'Tambah foto'}
        </button>
        {onRemove ? (
          <button type="button" className="adm-link" disabled={!!busy}
            onClick={() => { if (confirm(`${removeLabel} untuk ${label}?`)) run('rm', onRemove) }}>{removeLabel}</button>
        ) : null}
      </div>
      {error ? <p className="adm-error" role="alert">{error}</p> : null}
    </div>
  )
}

const SLOTS = [
  { slot: 'hero', label: 'Foto utama', where: 'Foto besar paling atas di website.', builtIn: photos.hero, ratio: '16 / 9' },
  { slot: 'owner', label: 'Foto warung', where: 'Di bagian "Datang ke warung".', builtIn: photos.owner, ratio: '4 / 3' },
  ...chapters.map((c, i) => ({
    slot: `chapter-${i + 1}`, label: c.title, where: `Bagian "Tiga piring dari dapur Marwan", foto ke-${i + 1}.`, builtIn: c, ratio: '4 / 3',
  })),
]

function SitePhotos({ on401 }) {
  const [images, setImages] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api('/site').then((d) => setImages(d.images)).catch((err) => { try { on401(err) } catch { setError(err.message) } })
  }, [on401])
  return (
    <div className="adm-section">
      <div className="adm-head">
        <h1>Foto situs</h1>
        <p className="adm-muted">Ganti foto di halaman depan. Foto langsung tampil di website; bentuk foto mengikuti foto aslinya.</p>
      </div>
      {error ? <p className="adm-error" role="alert">{error}</p> : null}
      {images ? (
        <ul className="adm-photos">
          {SLOTS.map((s) => (
            <li key={s.slot} className="adm-item">
              <h2>{s.label}</h2>
              <p className="adm-muted">{s.where}{images[s.slot] ? '' : ' Sekarang: foto awal.'}</p>
              <PhotoPicker
                image={images[s.slot]}
                fallback={s.builtIn}
                label={s.label}
                ratio={s.ratio}
                onUpload={(file) => uploadImage(`/site/${s.slot}/image`, file).then((d) => setImages(d.images))}
                onRemove={images[s.slot] ? () => api(`/site/${s.slot}/image`, { method: 'DELETE' }).then((d) => setImages(d.images)) : null}
                removeLabel="Kembalikan foto awal"
                on401={on401}
              />
            </li>
          ))}
        </ul>
      ) : <p className="adm-muted">Memuat…</p>}
    </div>
  )
}
