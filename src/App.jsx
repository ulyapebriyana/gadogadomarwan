import { useEffect, useState } from 'react'
import Nav from './components/Nav.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import { CartProvider } from './cart.jsx'
import { SiteImages } from './site.jsx'
import { Hero, Visit, Menu, Chapters, Footer, ActionBar } from './components/Sections.jsx'

// The design kit's scripts (nav sheet, hover layer, hero entrance, the scroll moment) work on the
// rendered DOM, so they load once React has drawn the page.
const KIT_SCRIPTS = ['/assets/system.js', '/assets/motion/motion.js', '/assets/layout/layout.js']

// data: what the server rendered with (the live menu and the replaced photos), or nothing in
// `npm run dev` and on the build-time copy, where the page asks /api/site once it has drawn.
export default function App({ data }) {
  const [site, setSite] = useState(data || null)
  useEffect(() => {
    if (data) return
    fetch('/api/site')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setSite)
      .catch(() => { /* the API is down: the build-time menu stays, checkout says so */ })
  }, [data])

  useEffect(() => {
    if (window.__kitLoaded) return
    window.__kitLoaded = true
    for (const src of KIT_SCRIPTS) {
      const s = document.createElement('script')
      s.type = 'module'
      s.src = src
      document.body.appendChild(s)
    }
  }, [])

  return (
    <SiteImages.Provider value={site?.images || {}}>
    <CartProvider liveMenu={site?.menu}>
      <Nav />
      <main id="top">
        <Hero />
        <Visit />
        <Menu />
        <Chapters />
      </main>
      <Footer />
      <ActionBar />
      <CartDrawer />
    </CartProvider>
    </SiteImages.Provider>
  )
}

