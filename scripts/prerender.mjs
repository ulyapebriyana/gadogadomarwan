// Writes the rendered page into dist/index.html, so the menu, prices and hours are in the HTML itself
// (search engines and slow phones see them before any script runs). The server renders the page again
// on each request with the live database (server/render.js); this static copy is the fallback.
import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { fill } from '../server/render.js'

const { render } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href)
const file = resolve('dist/index.html')
const html = await readFile(file, 'utf8')
await writeFile(resolve('dist-ssr/template.html'), html) // the shell the server fills per request
await writeFile(file, fill(html, render()))
console.log('prerendered dist/index.html')
