import { brand, orderHref, orderLabel, rupiah } from '../data.js'
import { useCart } from '../cart.jsx'

export function CartButton({ className = 'nav__link nav__cart' }) {
  const { count, total, setOpen } = useCart()
  return (
    <button type="button" className={className} onClick={() => setOpen(true)} aria-haspopup="dialog">
      Keranjang{count ? <span className="cart-badge">{count}</span> : null}
      <span className="sr-only">{count ? `, ${count} item, ${rupiah(total)}` : ', kosong'}</span>
    </button>
  )
}

export default function Nav() {
  return (
    <header className="nav nav--split">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">Langsung ke isi</a>
        <nav className="nav__links" aria-label="Utama">
          <div className="nav__item"><a className="nav__link" href="#menu">Menu dan harga</a></div>
          <div className="nav__item"><a className="nav__link" href="#piring">Piring kami</a></div>
          <div className="nav__item"><a className="nav__link" href="#visit">Jam buka</a></div>
        </nav>
        <a className="nav__logo" href="#top">
          <span className="mark" data-mark="stack" aria-hidden="true"></span>
          {brand.short}
        </a>
        <div className="nav__actions">
          <CartButton />
          <a className="btn btn--primary" href={orderHref}>{orderLabel}</a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  )
}
