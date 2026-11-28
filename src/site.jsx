import { createContext, useContext } from 'react'

// The photos the owner replaced in /admin (slot -> {src, srcSet, width, height}, or null for the built-in one).
export const SiteImages = createContext({})

// The photo for a slot: the uploaded one when there is one, else the built-in photo from data.js.
export function useSiteImage(slot, builtIn, alt) {
  const up = useContext(SiteImages)[slot]
  if (!up) return builtIn
  return { ...builtIn, src: up.src, srcSet: up.srcSet, width: up.width, height: up.height, alt, pos: '50% 50%', source: 'client' }
}
