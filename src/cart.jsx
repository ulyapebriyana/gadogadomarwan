import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { menuItems as seedMenu } from './data.js'

const CartContext = createContext(null)
const KEY = 'marwan-cart-v1'

// liveMenu: the menu from the database (App passes it in); until it is there, the build-time list.
export function CartProvider({ liveMenu, children }) {
  const menu = liveMenu || seedMenu
  const menuLive = !!liveMenu
  const [lines, setLines] = useState({}) // id -> qty
  const [open, setOpen] = useState(false)
  const [announce, setAnnounce] = useState('')

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}')
      if (saved && typeof saved === 'object') setLines(saved)
    } catch { /* a broken saved cart is dropped */ }
  }, [])

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(lines)) } catch { /* private mode */ }
  }, [lines])

  // Lines whose item left the menu fall out of the cart once the live menu is in.
  const byId = useMemo(() => new Map(menu.map((m) => [m.id, m])), [menu])
  useEffect(() => {
    if (!menuLive) return
    setLines((cur) => {
      const next = Object.fromEntries(Object.entries(cur).filter(([id]) => byId.has(Number(id))))
      return Object.keys(next).length === Object.keys(cur).length ? cur : next
    })
  }, [menuLive, byId])

  const setQty = useCallback((id, qty) => {
    setLines((cur) => {
      const next = { ...cur }
      if (qty <= 0) delete next[id]
      else next[id] = Math.min(qty, 50)
      return next
    })
  }, [])

  const add = useCallback((item) => {
    setLines((cur) => ({ ...cur, [item.id]: Math.min((cur[item.id] || 0) + 1, 50) }))
    setAnnounce(`${item.name} masuk keranjang.`)
  }, [])

  const clear = useCallback(() => setLines({}), [])

  const items = useMemo(
    () => Object.entries(lines)
      .map(([id, qty]) => ({ ...byId.get(Number(id)), qty }))
      .filter((l) => l.id),
    [lines, byId],
  )
  const count = items.reduce((s, l) => s + l.qty, 0)
  const total = items.reduce((s, l) => s + l.qty * l.price, 0)

  const value = { menu, menuLive, lines, items, count, total, add, setQty, clear, open, setOpen, announce }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
