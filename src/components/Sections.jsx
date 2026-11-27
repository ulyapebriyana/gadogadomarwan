import { brand, photos, menuGroups, pricesAssumed, rupiah, chapters, orderHref, orderLabel } from '../data.js'
import { useCart } from '../cart.jsx'
import Arrow from './Arrow.jsx'
import Hours from './Hours.jsx'

const place = brand.street ? `${brand.street}, ${brand.area}` : brand.area
const mapHref = brand.street
  ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${brand.street} ${brand.area}`)}`
  : null

export function Hero() {
  const p = photos.hero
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
            Gado-gado <span data-assumed>Rp18.500</span>, soto betawi <span data-assumed>Rp31.500</span>.
            Pesan di sini, ambil di warung atau diantar.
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
  const p = photos.owner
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
              srcSet={`${p.small} 800w, ${p.src} 1400w`}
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

function Rows({ group }) {
  const { menu, lines, add, setQty } = useCart()
  const rows = menu.filter((m) => m.category === group.key)
  return (
    <div className="menu-group span-3">
      <p className="t-label">{group.label}</p>
      <ul className="rows rows--order">
        {rows.map((r) => {
          const qty = lines[r.id] || 0
          return (
            <li key={r.id}>
              <span className="rows__name">{r.name}</span>
              <span className="rows__value" data-assumed={pricesAssumed ? '' : undefined}>{rupiah(r.price)}</span>
              <small className="rows__note">{r.note}</small>
              <span className="rows__add">
                {qty ? (
                  <span className="qty" role="group" aria-label={`Jumlah ${r.name}`}>
                    <button type="button" className="qty__btn" onClick={() => setQty(r.id, qty - 1)} aria-label={`Kurangi ${r.name}`}>−</button>
                    <span className="qty__n">{qty}</span>
                    <button type="button" className="qty__btn" onClick={() => setQty(r.id, qty + 1)} aria-label={`Tambah ${r.name}`}>+</button>
                  </span>
                ) : (
                  <button type="button" className="btn btn--secondary btn--add" onClick={() => add(r)} aria-label={`Tambah ${r.name}`}>Tambah</button>
                )}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Menu() {
  const t = photos.menuTall
  const sm = photos.menuSmall
  return (
    <section className="section ground-surface" id="menu" aria-labelledby="menu-h">
      <div className="wrap">
        <div className="section-head head-row">
          <h2 id="menu-h">Menu dan harga</h2>
          <p>Semua piring bisa dipesan tanpa cabai. <a className="link" href="#piring">Lihat piringnya<Arrow /></a></p>
        </div>
        <Announcer />
        <div className="grid grid--top menu-grid">
          {menuGroups.map((g) => <Rows key={g.key} group={g} />)}
          <div className="menu-photos span-6 start-7">
            <a className="menu-photo menu-photo--tall" href="#piring" aria-label="Lihat piring kami">
              <img loading="lazy" decoding="async" src={t.src} srcSet={t.srcSet} sizes="(max-width: 639px) 700px, 960px" alt={t.alt} width={t.width} height={t.height} style={{ objectPosition: t.pos }} data-source={t.source} data-subject={t.subject} />
            </a>
            <a className="menu-photo menu-photo--small" href="#piring" aria-label="Lihat piring kami">
              <img loading="lazy" decoding="async" src={sm.src} srcSet={sm.srcSet} sizes="(max-width: 639px) 100vw, 500px" alt={sm.alt} width={sm.width} height={sm.height} style={{ objectPosition: sm.pos }} data-source={sm.source} data-subject={sm.subject} />
            </a>
          </div>
        </div>
      </div>
    </section>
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
          {chapters.map((c) => (
            <li className="mo-ph__ch" key={c.title}>
              <figure className="mo-ph__pic">
                <img loading="lazy" decoding="async" src={c.src} srcSet={c.srcSet} sizes={`(max-width: 639px) ${c.width / c.height > 1.4 ? 850 : 800}px, 100vw`} alt={c.alt} width={c.width} height={c.height} data-source="stand-in" data-subject={c.title.toLowerCase()} />
              </figure>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </li>
          ))}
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
