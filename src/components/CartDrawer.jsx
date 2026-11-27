import { useEffect, useRef, useState } from 'react'
import { useCart } from '../cart.jsx'
import { brand, rupiah, waLink } from '../data.js'

const EMPTY = { name: '', phone: '', fulfilment: 'ambil', address: '', notes: '', payment: 'tunai' }
const SAVED = 'marwan-customer-v1'

function waSummary(o) {
  const lines = o.items.map((l) => `${l.qty}x ${l.name} (${rupiah(l.price * l.qty)})`)
  return [
    `Halo ${brand.short}, saya sudah pesan lewat website.`,
    `No. pesanan: ${o.code}`,
    '',
    ...lines,
    `Total: ${rupiah(o.total)}`,
    '',
    o.fulfilment === 'antar' ? `Diantar ke: ${o.address}` : 'Diambil di warung',
    `Bayar: ${o.payment === 'transfer' ? 'transfer' : 'tunai'}`,
    o.notes ? `Catatan: ${o.notes}` : '',
    `Atas nama: ${o.name}`,
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n')
}

function Qty({ line, setQty }) {
  return (
    <div className="qty" role="group" aria-label={`Jumlah ${line.name}`}>
      <button type="button" className="qty__btn" onClick={() => setQty(line.id, line.qty - 1)} aria-label={`Kurangi ${line.name}`}>−</button>
      <span className="qty__n" aria-live="polite">{line.qty}</span>
      <button type="button" className="qty__btn" onClick={() => setQty(line.id, line.qty + 1)} aria-label={`Tambah ${line.name}`}>+</button>
    </div>
  )
}

export default function CartDrawer() {
  const { items, total, count, setQty, clear, open, setOpen, menuLive } = useCart()
  const ref = useRef(null)
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(null)

  useEffect(() => {
    try { setForm((f) => ({ ...f, ...JSON.parse(localStorage.getItem(SAVED) || '{}') })) } catch { /* none */ }
  }, [])

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  function check() {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Tulis nama pemesan.'
    if (!/^(\+?62|0)\d{8,13}$/.test(form.phone.replace(/[\s-]/g, ''))) e.phone = 'Tulis nomor WhatsApp yang aktif, misalnya 0812 3456 7890.'
    if (form.fulfilment === 'antar' && form.address.trim().length < 8) e.address = 'Tulis alamat pengantaran.'
    return e
  }

  async function submit(ev) {
    ev.preventDefault()
    setStatus('')
    const e = check()
    setErrors(e)
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0]
      ref.current?.querySelector(`[name="${first}"]`)?.focus()
      return
    }
    setSending(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, items: items.map((l) => ({ id: l.id, qty: l.qty })) }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrors(data.fields || {})
        setStatus(data.error || 'Pesanan belum terkirim. Coba lagi.')
        return
      }
      const { name, phone, fulfilment, address, payment } = form
      try { localStorage.setItem(SAVED, JSON.stringify({ name, phone, fulfilment, address, payment })) } catch { /* none */ }
      setDone(data)
      clear()
      setForm((f) => ({ ...f, notes: '' }))
    } catch {
      setStatus('Server pesanan tidak bisa dihubungi. Periksa koneksi lalu coba lagi.')
    } finally {
      setSending(false)
    }
  }

  function close() {
    setOpen(false)
    if (done) setDone(null)
  }

  return (
    <dialog
      ref={ref}
      className="cart"
      aria-labelledby="cart-h"
      onClose={() => { setOpen(false); setDone(null) }}
      onClick={(e) => { if (e.target === ref.current) close() }}
    >
      <div className="cart__panel">
        <div className="cart__head">
          <h2 id="cart-h">{done ? 'Pesanan diterima' : 'Keranjang'}</h2>
          <button type="button" className="cart__close" onClick={close} aria-label="Tutup keranjang">
            <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>

        {done ? (
          <div className="cart__body stack-4">
            <p className="cart__code">No. pesanan <strong>{done.code}</strong></p>
            <ul className="cart__lines">
              {done.items.map((l) => (
                <li key={l.id}><span>{l.qty}x {l.name}</span><span>{rupiah(l.price * l.qty)}</span></li>
              ))}
            </ul>
            <p className="cart__total"><span>Total</span><span>{rupiah(done.total)}</span></p>
            <p className="muted">
              {done.payment === 'transfer'
                ? 'Kirim ringkasan ini ke WhatsApp warung. Nomor rekening dikirim lewat chat, lalu pesanan diproses setelah transfer masuk.'
                : done.fulfilment === 'antar'
                  ? 'Bayar tunai ke kurir saat pesanan sampai. Kirim ringkasan ini ke WhatsApp warung supaya cepat diproses.'
                  : 'Bayar tunai saat mengambil di warung. Kirim ringkasan ini ke WhatsApp warung supaya cepat diproses.'}
            </p>
            <a className="btn btn--primary btn--wide" href={waLink(waSummary(done))} target="_blank" rel="noopener">Kirim ringkasan ke WhatsApp</a>
            <button type="button" className="btn btn--secondary btn--wide" onClick={close}>Tutup</button>
          </div>
        ) : !count ? (
          <div className="cart__body stack-4">
            <p>Keranjang masih kosong. Pilih piring dari menu, lalu tekan Tambah.</p>
            <a className="btn btn--secondary" href="#menu" onClick={close}>Lihat menu dan harga</a>
          </div>
        ) : (
          <form className="cart__body form" onSubmit={submit} noValidate>
            <ul className="cart__lines">
              {items.map((l) => (
                <li key={l.id}>
                  <span className="cart__item">{l.name}<small>{rupiah(l.price)}</small></span>
                  <Qty line={l} setQty={setQty} />
                  <span className="cart__sum">{rupiah(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <p className="cart__total"><span>Total</span><span>{rupiah(total)}</span></p>
            {errors.items ? <p className="field__error">{errors.items}</p> : null}
            {!menuLive ? <p className="field__error">Menu belum tersambung ke server. Pesanan bisa gagal terkirim.</p> : null}

            <div className="field">
              <label htmlFor="c-name">Nama</label>
              <input id="c-name" name="name" type="text" autoComplete="name" required value={form.name} onChange={set('name')}
                aria-invalid={errors.name ? 'true' : undefined} aria-describedby={errors.name ? 'c-name-err' : undefined} />
              {errors.name ? <p className="field__error" id="c-name-err">{errors.name}</p> : null}
            </div>
            <div className="field">
              <label htmlFor="c-phone">Nomor WhatsApp</label>
              <input id="c-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" required value={form.phone} onChange={set('phone')}
                aria-invalid={errors.phone ? 'true' : undefined} aria-describedby={errors.phone ? 'c-phone-err' : undefined} />
              {errors.phone ? <p className="field__error" id="c-phone-err">{errors.phone}</p> : null}
            </div>

            <fieldset className="field choice">
              <legend>Cara terima</legend>
              <label><input type="radio" name="fulfilment" value="ambil" checked={form.fulfilment === 'ambil'} onChange={set('fulfilment')} /> Ambil di warung</label>
              <label><input type="radio" name="fulfilment" value="antar" checked={form.fulfilment === 'antar'} onChange={set('fulfilment')} /> Diantar</label>
            </fieldset>
            {form.fulfilment === 'antar' ? (
              <div className="field">
                <label htmlFor="c-address">Alamat pengantaran</label>
                <textarea id="c-address" name="address" rows="2" autoComplete="street-address" value={form.address} onChange={set('address')}
                  aria-invalid={errors.address ? 'true' : undefined} aria-describedby={errors.address ? 'c-address-err' : undefined} />
                {errors.address ? <p className="field__error" id="c-address-err">{errors.address}</p> : null}
              </div>
            ) : null}

            <fieldset className="field choice">
              <legend>Cara bayar</legend>
              <label><input type="radio" name="payment" value="tunai" checked={form.payment === 'tunai'} onChange={set('payment')} /> Tunai</label>
              <label><input type="radio" name="payment" value="transfer" checked={form.payment === 'transfer'} onChange={set('payment')} /> Transfer</label>
            </fieldset>

            <div className="field">
              <label htmlFor="c-notes">Catatan</label>
              <textarea id="c-notes" name="notes" rows="2" placeholder="Misalnya: tidak pedas, tanpa tauge" value={form.notes} onChange={set('notes')} />
            </div>

            <button className="btn btn--primary btn--wide" type="submit" disabled={sending}>
              {sending ? 'Mengirim pesanan' : `Kirim pesanan · ${rupiah(total)}`}
            </button>
            <p className="form__status" role="status">{status}</p>
          </form>
        )}
      </div>
    </dialog>
  )
}
