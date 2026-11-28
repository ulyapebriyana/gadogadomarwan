import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import './page.css'

// Rendered straight into <body>: the kit reads header.nav, main and footer as the page's own blocks.
// The built page is prerendered (scripts/prerender.mjs), so React hydrates it; `npm run dev` renders fresh.
// No StrictMode: the kit's scripts attach to the DOM once, so the page must mount once.
// window.__SITE__: the menu and photos the server rendered the page with (server/render.js).
const data = window.__SITE__
if (document.querySelector('body > header.nav')) {
  hydrateRoot(document.body, <App data={data} />)
} else {
  createRoot(document.body).render(<App data={data} />)
}
