// Turns one uploaded photo into the sizes the page loads (WebP), and describes them for <img srcset>.
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { unlink } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { randomBytes } from 'node:crypto'

// ratio: crop to that shape (a menu photo is always 4:3); none: keep the photo's own shape.
export const KINDS = {
  menu: { widths: [400, 640], ratio: 4 / 3 },
  hero: { widths: [500, 800, 1280, 1920] },
  owner: { widths: [800, 1400] },
  chapter: { widths: [500, 850, 1280] },
}

export const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR || 'data/uploads')
mkdirSync(UPLOAD_DIR, { recursive: true })

/**
 * @returns {{src, srcSet, width, height, files}} files: the file names written (to delete them later)
 */
export async function makeVariants(input, kind, { dir = UPLOAD_DIR, urlBase = '/uploads', name } = {}) {
  const k = KINDS[kind]
  if (!k) throw new Error(`unknown image kind ${kind}`)
  const base = name || `${kind}-${randomBytes(6).toString('hex')}`
  // .rotate() applies the phone's EXIF orientation before anything else
  const src = sharp(input, { failOn: 'error' }).rotate()
  const meta = await src.metadata()
  const turned = (meta.orientation || 1) >= 5
  const ow = turned ? meta.height : meta.width
  const oh = turned ? meta.width : meta.height
  if (!ow || !oh) throw new Error('not an image')

  // never make a size wider than the photo itself; the smallest size is always made
  let widths = k.widths.filter((w) => w <= ow)
  if (!widths.length) widths = [Math.min(ow, k.widths[0])]

  const made = []
  for (const w of widths) {
    const h = k.ratio ? Math.round(w / k.ratio) : Math.round((w * oh) / ow)
    const file = `${base}-${w}.webp`
    await src.clone()
      .resize({ width: w, height: h, fit: 'cover', position: k.ratio ? 'attention' : 'centre' })
      .webp({ quality: 80 })
      .toFile(join(dir, file))
    made.push({ w, h, file })
  }
  const top = made[made.length - 1]
  return {
    src: `${urlBase}/${top.file}`,
    srcSet: made.map((m) => `${urlBase}/${m.file} ${m.w}w`).join(', '),
    width: top.w,
    height: top.h,
    files: made.map((m) => m.file),
  }
}

// Deletes the files of an uploaded image (never the built-in photos, which live elsewhere).
export async function removeUpload(image) {
  if (!image?.files || !image.src?.startsWith('/uploads/')) return
  await Promise.all(image.files.map((f) => unlink(join(UPLOAD_DIR, f)).catch(() => {})))
}
