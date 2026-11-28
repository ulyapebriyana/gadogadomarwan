// SQLite database for the menu and the orders (node:sqlite, built into Node 22+).
import { DatabaseSync } from 'node:sqlite'
import { menuPhoto as startPhoto } from '../src/data.js'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const file = resolve(process.env.DB_FILE || 'data/warung.db')
mkdirSync(dirname(file), { recursive: true })

export const db = new DatabaseSync(file)
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS menu_items (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    category   TEXT    NOT NULL CHECK (category IN ('main', 'extra')),
    name       TEXT    NOT NULL,
    note       TEXT    NOT NULL DEFAULT '',
    price      INTEGER NOT NULL CHECK (price >= 0),
    available  INTEGER NOT NULL DEFAULT 1,
    sort       INTEGER NOT NULL DEFAULT 0,
    image      TEXT    NOT NULL DEFAULT '',
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    code       TEXT    NOT NULL UNIQUE,
    name       TEXT    NOT NULL,
    phone      TEXT    NOT NULL,
    fulfilment TEXT    NOT NULL CHECK (fulfilment IN ('ambil', 'antar')),
    address    TEXT    NOT NULL DEFAULT '',
    notes      TEXT    NOT NULL DEFAULT '',
    payment    TEXT    NOT NULL CHECK (payment IN ('tunai', 'transfer')),
    status     TEXT    NOT NULL DEFAULT 'baru'
               CHECK (status IN ('baru', 'diproses', 'siap', 'selesai', 'batal')),
    paid       INTEGER NOT NULL DEFAULT 0,
    total      INTEGER NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id INTEGER,
    name         TEXT    NOT NULL,
    price        INTEGER NOT NULL,
    qty          INTEGER NOT NULL CHECK (qty > 0)
  );

  CREATE INDEX IF NOT EXISTS orders_status ON orders (status, created_at);

  -- the page's own photos (hero, owner, the three plates) once the owner uploads a replacement
  CREATE TABLE IF NOT EXISTS site_images (
    slot TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );
`)

// The starting photo of each starting dish (public/assets/img/menu, made by scripts/menu-images.mjs).
const menuPhoto = (slug) => JSON.stringify(startPhoto(slug))

// First run: the menu that was on the website.
const SEED = [
  ['main', 'Gado-gado', 'Sayur, tahu, tempe, telur', 18500, 'gado-gado'],
  ['main', 'Ketoprak', 'Ketupat, bihun, tauge', 17500, 'ketoprak'],
  ['main', 'Ketupat sayur', 'Labu siam, santan, telur', 16500, 'ketupat-sayur'],
  ['main', 'Soto betawi daging', 'Santan dan susu, nasi', 31500, 'soto-daging'],
  ['main', 'Soto betawi campur', 'Daging dan babat, nasi', 34500, 'soto-campur'],
  ['extra', 'Telur rebus', 'Satu butir', 4500, 'telur-rebus'],
  ['extra', 'Emping', 'Satu porsi kecil', 3500, 'emping'],
  ['extra', 'Kerupuk', 'Putih atau udang', 2500, 'kerupuk'],
  ['extra', 'Es teh manis', 'Atau teh tawar hangat', 5500, 'es-teh'],
  ['extra', 'Es jeruk', 'Jeruk peras', 8500, 'es-jeruk'],
]
// A database made before menu photos existed: add the column, and give the starting dishes their photo.
const cols = db.prepare('PRAGMA table_info(menu_items)').all().map((c) => c.name)
if (!cols.includes('image')) {
  db.exec("ALTER TABLE menu_items ADD COLUMN image TEXT NOT NULL DEFAULT ''")
  const set = db.prepare("UPDATE menu_items SET image = ? WHERE name = ? AND image = ''")
  for (const [, name, , , slug] of SEED) set.run(menuPhoto(slug), name)
}
if (db.prepare('SELECT COUNT(*) AS n FROM menu_items').get().n === 0) {
  const ins = db.prepare('INSERT INTO menu_items (category, name, note, price, sort, image) VALUES (?, ?, ?, ?, ?, ?)')
  SEED.forEach(([c, n, note, p, slug], i) => ins.run(c, n, note, p, i, menuPhoto(slug)))
}

export function tx(fn) {
  db.exec('BEGIN')
  try {
    const out = fn()
    db.exec('COMMIT')
    return out
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
}
