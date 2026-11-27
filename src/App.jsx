import { useEffect } from 'react'
import Nav from './components/Nav.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import { CartProvider } from './cart.jsx'
import { Hero, Visit, Menu, Chapters, Footer, ActionBar } from './components/Sections.jsx'

// The design kit's scripts (nav sheet, hover layer, hero entrance, the scroll moment) work on the
// rendered DOM, so they load once React has drawn the page.
const KIT_SCRIPTS = ['/assets/system.js', '/assets/motion/motion.js', '/assets/layout/layout.js']

export default function App() {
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
    <CartProvider>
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
  )
}

