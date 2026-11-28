// Renders the website's HTML with what is in the database right now (menu, prices, photos), so a change
// made in /admin shows on the next page load, in the HTML itself, with no rebuild.
// `npm run build` leaves the renderer in dist-ssr/ and the page shell in dist-ssr/template.html.
import { readFileSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

// Puts a rendered body into the page shell. React hoists resource hints (the hero's preload) to the
// top of what it renders: they belong in <head>. `data` goes in as window.__SITE__ so React hydrates
// with exactly what the server drew.
export function fill(template, body, data) {
  const hints = []
  body = body.replace(/^(?:<link [^>]*\/?>)+/, (m) => { hints.push(m); return '' })
  const json = data ? JSON.stringify(data).replace(/</g, '\\u003c') : ''
  const script = data ? `<script>window.__SITE__=${json}</script>` : ''
  const out = template
    // replacer functions: a "$" in a dish name must not be read as a replacement pattern
    .replace('</head>', () => `${hints.join('')}${script}\n</head>`)
    .replace(/<body>[\s\S]*<\/body>/, () => `<body>${body}</body>`)
  if (out === template) throw new Error('render: no <body> in the page shell')
  return out
}

export async function loadRenderer(dir = 'dist-ssr') {
  const entry = resolve(dir, 'entry-server.js')
  const shell = resolve(dir, 'template.html')
  if (!existsSync(entry) || !existsSync(shell)) return null
  const { render } = await import(pathToFileURL(entry).href)
  const template = readFileSync(shell, 'utf8')
  return (data) => fill(template, render(data), data)
}
