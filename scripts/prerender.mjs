// Writes the rendered page into dist/index.html, so the menu, prices and hours are in the HTML itself
// (search engines and slow phones see them before any script runs).
import { readFile, writeFile, rm } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { render } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href)
const file = resolve('dist/index.html')
const html = await readFile(file, 'utf8')
let body = render()
// React hoists resource hints (the hero's preload) to the top of what it renders: they belong in <head>
const hints = []
body = body.replace(/^(?:<link [^>]*\/?>)+/, (m) => { hints.push(m); return '' })
const out = html
  .replace('</head>', `${hints.join('')}\n</head>`)
  .replace(/<body>[\s\S]*<\/body>/, `<body>${body}</body>`)
if (out === html) throw new Error('prerender: no <body> found in dist/index.html')
await writeFile(file, out)
await rm(resolve('dist-ssr'), { recursive: true, force: true })
console.log('prerendered dist/index.html')
