// One-off: makes the starting menu photos (stand-ins from Wikimedia Commons, see public/credits.html)
// into public/assets/img/menu/<slug>-400.webp and -640.webp. Real photos are uploaded in /admin.
//   node scripts/menu-images.mjs <folder with the source photos>
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { makeVariants } from '../server/images.js'

const srcDir = resolve(process.argv[2] || '.taste-skill/menu-src')
const pub = resolve('public/assets/img')
const out = resolve('public/assets/img/menu')
mkdirSync(out, { recursive: true })

const SOURCES = {
  'gado-gado': `${pub}/photo-f32277804.jpg`,
  ketoprak: `${pub}/photo-f13300222.jpg`,
  'ketupat-sayur': `${srcDir}/photo-f4470951-960.jpg`,
  'soto-daging': `${pub}/photo-f36711309-960.jpg`,
  'soto-campur': `${srcDir}/photo-f99378165-960.jpg`,
  'telur-rebus': `${srcDir}/photo-f15816997.jpg`,
  emping: `${srcDir}/photo-f17166511.jpg`,
  kerupuk: `${srcDir}/photo-f2427645-960.jpg`,
  'es-teh': `${srcDir}/esteh-1280.jpg`,
  'es-jeruk': `${srcDir}/photo-f98469414.jpg`,
}
for (const [slug, file] of Object.entries(SOURCES)) {
  const r = await makeVariants(file, 'menu', { dir: out, urlBase: '/assets/img/menu', name: slug })
  console.log(slug, r.srcSet)
}
