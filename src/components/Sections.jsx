import { brand, photos, menuGroups, pricesAssumed, rupiah, chapters, orderHref, orderLabel } from '../data.js'
import { useCart } from '../cart.jsx'
import { useSiteImage } from '../site.jsx'
import Arrow from './Arrow.jsx'
import Hours from './Hours.jsx'

const place = brand.street ? `${brand.street}, ${brand.area}` : brand.area
const mapHref = brand.street
  ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${brand.street} ${brand.area}`)}`
  : null

export function Hero() {
  const p = useSiteImage('hero', photos.hero, `Hidangan di ${brand.name}`)
  const { menu } = useCart()
  // the lead quotes today's prices of the two plates the warung is known for, when they are on the menu
  const quote = [[1, 'Gado-gado'], [4, 'soto betawi']]
    .map(([id, label]) => [label, menu.find((m) => m.id === id)])
    .filter(([, m]) => m)
  return (
    <section className="hero hero--place" data-enter aria-labelledby="hero-h">
      <img
        className="hero__bg"
        data-phone-fill
        src={p.src}
        srcSet={p.srcSet}
        sizes="(max-width: 639px) 800px, 100vw"
        alt={p.alt}
        style={{ '--ly-pos': p.pos }}
        fetchPriority="high"
        data-source={p.source}
        data-subject={p.subject}
      />
      <div className="wrap"><div className="hero-text">
        <div className="hero__text">
          <h1 id="hero-h">
            Gado-gado dan soto betawi di{' '}
            <span data-assumed={brand.areaAssumed ? '' : undefined}>{brand.area}</span>
          </h1>
          <p className="hero__lead">
            {quote.map(([label, m], i) => (
              <span key={m.id}>
                {i ? ', ' : ''}{label} <span data-assumed={pricesAssumed ? '' : undefined}>{rupiah(m.price)}</span>
              </span>
            ))}
            {quote.length ? '. ' : ''}Pesan di sini, ambil di warung atau diantar.
          </p>
          <div className="btn-row">
            <a className="btn btn--primary" href={orderHref}>{orderLabel}<Arrow /></a>
          </div>
        </div>
      </div></div>
    </section>
  )
}

export function Visit() {
  const p = useSiteImage('owner', photos.owner, photos.owner.alt)
  return (
    <section className="section" id="visit" data-place="visit" aria-labelledby="visit-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="visit-h">Datang ke warung</h2>
          <p>Makan di tempat, dibungkus, atau pesan lewat WhatsApp untuk diambil.</p>
        </div>
        <div className="grid grid--top">
          <div className="visit visit--card span-6">
            <div className="visit__cols">
              <div className="visit__col stack-4">
                <address className="visit__address">
                  {brand.street ? <>{brand.street}<br /></> : null}
                  <span data-assumed={brand.areaAssumed ? '' : undefined}>{brand.area}</span>
                </address>
                {mapHref ? <a className="link" href={mapHref}>Lihat petanya</a> : null}
              </div>
              <div className="visit__col">
                <Hours />
              </div>
            </div>
            <ul className="visit__rows">
              <li><span>Makan di tempat</span><span>Atau dibungkus</span></li>
              <li><span>Pesan antar</span><span><a className="link" href="#menu">Lihat menu dan harga</a></span></li>
            </ul>
          </div>
          <figure className="pl-photo span-6 start-7" style={{ '--pl-r': 4 / 3 }}>
            <img loading="lazy" decoding="async"
              src={p.src}
              srcSet={p.srcSet}
              sizes="(max-width: 1023px) 100vw, 588px"
              alt={p.alt}
              width={p.width}
              height={p.height}
             
             
              style={{ objectPosition: p.pos }}
              data-source={p.source}
              data-subject={p.subject}
            />
          </figure>
        </div>
      </div>
    </section>
  )
}

// One dish: its photo, name, note, price and the add button (the quantity once it is in the cart).
function Dish({ item: r, wide }) {
  const { lines, add, setQty } = useCart()
  const qty = lines[r.id] || 0
  const img = r.image
  return (
    <li className="dish">
      <div className="dish__pic">
        {img ? (
          <img loading="lazy" decoding="async" src={img.src} srcSet={img.srcSet}
            sizes={`(max-width: 639px) ${wide ? '100vw' : '96px'}, (max-width: 1023px) 30vw, 280px`}
            alt={r.name} width={img.width} height={img.height}
            data-source={img.src.startsWith('/uploads/') ? 'client' : 'stand-in'} data-subject={r.name.toLowerCase()} />
        ) : (
          <span className="dish__initial" aria-hidden="true">{r.name.slice(0, 1)}</span>
        )}
      </div>
      <div className="dish__text">
        <p className="dish__name">{r.name}</p>
        {r.note ? <p className="dish__note">{r.note}</p> : null}
      </div>
      <div className="dish__foot">
        <span className="dish__price" data-assumed={pricesAssumed ? '' : undefined}>{rupiah(r.price)}</span>
        {qty ? (
          <span className="qty" role="group" aria-label={`Jumlah ${r.name}`}>
            <button type="button" className="qty__btn" onClick={() => setQty(r.id, qty - 1)} aria-label={`Kurangi ${r.name}`}>−</button>
            <span className="qty__n">{qty}</span>
            <button type="button" className="qty__btn" onClick={() => setQty(r.id, qty + 1)} aria-label={`Tambah ${r.name}`}>+</button>
          </span>
        ) : (
          <button type="button" className="btn btn--secondary btn--add" onClick={() => add(r)} aria-label={`Tambah ${r.name}`}>Tambah</button>
        )}
      </div>
    </li>
  )
}

export function Menu() {
  const { menu } = useCart()
  return (
    <section className="section ground-surface" id="menu" aria-labelledby="menu-h">
      <div className="wrap">
        <div className="section-head head-row head-row--menu">
          <h2 id="menu-h">Menu dan harga</h2>
          <p>Semua piring bisa dipesan tanpa cabai.<br /><a className="link" href="#piring">Lihat piringnya<Arrow /></a></p>
        </div>
        <Announcer />
        {menuGroups.map((g) => {
          const items = menu.filter((m) => m.category === g.key)
          if (!items.length) return null
          return (
            <div className={`menu-group menu-group--${g.key}`} key={g.key}>
              <p className="t-label">{g.label}</p>
              <ul className="dishes">
                {items.map((r, i) => <Dish key={r.id} item={r} wide={g.key === 'main' && i === 0} />)}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}

const CHAPTER_SLOTS = ['chapter-1', 'chapter-2', 'chapter-3']
function Chapter({ c, slot }) {
  const p = useSiteImage(slot, c, `${c.title} dari dapur Marwan`)
  return (
    <li className="mo-ph__ch">
      <figure className="mo-ph__pic">
        <img loading="lazy" decoding="async" src={p.src} srcSet={p.srcSet} sizes={`(max-width: 639px) ${p.width / p.height > 1.4 ? 850 : 800}px, 100vw`} alt={p.alt} width={p.width} height={p.height} data-source={p.source || 'stand-in'} data-subject={c.title.toLowerCase()} />
      </figure>
      <h3>{c.title}</h3>
      <p>{c.text}</p>
    </li>
  )
}

export function Chapters() {
  return (
    <section className="section" id="piring" data-moment="photo-chapters" aria-labelledby="piring-h">
      <div className="wrap mo-ph">
        <div className="mo-ph__head">
          <h2 id="piring-h">Tiga piring dari dapur Marwan</h2>
          <p>Dari gado-gado sampai soto betawi, semuanya dimasak di warung setiap hari.</p>
        </div>
        <ol className="mo-ph__list">
          {chapters.map((c, i) => <Chapter key={c.title} c={c} slot={CHAPTER_SLOTS[i]} />)}
        </ol>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="footer closing footer--visit" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--word">
          <div className="section-head--split">
            <div>
              <h2 id="close-h">Pesan untuk makan siang</h2>
              <p className="t-lead">Pilih dari menu, bayar tunai atau transfer, ambil di warung atau diantar.</p>
            </div>
            <a className="btn btn--primary" href={orderHref}>{orderLabel}<Arrow /></a>
          </div>
          <p className="close__word" aria-hidden="true">{brand.short}</p>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-6 stack-4">
              <address className="footer__address">
                {mapHref ? <a className="link" href={mapHref}>{place}</a> : <span data-assumed={brand.areaAssumed ? '' : undefined}>{place}</span>}
              </address>
              <p>{brand.name}</p>
            </div>
            <div className="span-6 start-7 stack-4">
              <h3>Jam buka</h3>
              <Hours />
            </div>
          </div>
          <div className="footer__legal">
            <span>&copy; 2026 {brand.name}</span>
            <a className="credits" href="/credits.html">Foto melalui Wikimedia Commons</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export function ActionBar() {
  const { count, total, setOpen } = useCart()
  return (
    <nav className="actionbar" aria-label="Aksi cepat">
      {count ? (
        <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>
          Lihat keranjang · {count} · {rupiah(total)}
        </button>
      ) : (
        <a className="btn btn--primary" href={orderHref}>{orderLabel}</a>
      )}
    </nav>
  )
}

// Says out loud what went into the cart (screen readers), without moving the focus.
function Announcer() {
  const { announce } = useCart()
  return <p className="sr-only" role="status" aria-live="polite">{announce}</p>
}
