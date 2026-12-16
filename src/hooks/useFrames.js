import { useEffect, useRef } from 'react'

export const FRAME_COUNT = 64
export const CENTER = FRAME_COUNT // slot after the ring

const FOLDER = { light: 'frames', dark: 'frames/dark' }
const AFTER_INK = 1600 // ms: no decoding while the theme transition runs
const url = (theme, i) =>
  `${import.meta.env.BASE_URL}${FOLDER[theme]}/${i === CENTER ? 'center' : `frame_${String(i).padStart(2, '0')}`}.webp`

/**
 * Two sets of 65 poses, one per theme. `use(theme)` picks the set on show and
 * `get(i)` returns a drawable, or null while it loads.
 *
 * The files of both sets are kept, about 5 MB. Decoded bitmaps, which never stall
 * on their first draw, are kept for the set on show only: each set is 240 MB.
 * Touch devices get no bitmaps, and only the neutral pose of the other set.
 */
function createStore() {
  const pinned = 'createImageBitmap' in window && matchMedia('(pointer: fine)').matches
  const images = { light: [], dark: [] }
  const blobs = { light: [], dark: [] } // a bitmap made from a blob decodes off the main thread
  const loading = { light: [], dark: [] }
  let bitmaps = []
  let current = null
  let round = 0 // a newer use() or dispose() ends the older one
  let idle = 0

  const load = (theme, i) => (loading[theme][i] ||= (async () => {
    try {
      const res = await fetch(url(theme, i))
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const blob = await res.blob()
      const img = new Image()
      img.src = URL.createObjectURL(blob)
      await img.decode()
      blobs[theme][i] = blob
      images[theme][i] = img
    } catch (err) {
      loading[theme][i] = null
      console.error(`Could not load ${url(theme, i)}`, err)
    }
  })())

  const ring = (fn) => Promise.all(Array.from({ length: FRAME_COUNT }, (_, i) => fn(i)))
  const drop = () => {
    bitmaps.forEach((b) => b?.close())
    bitmaps = []
  }

  return {
    get: (i) => bitmaps[i] || images[current]?.[i] || null,

    async use(theme) {
      if (theme === current) return
      const mine = ++round
      const switching = current !== null
      clearTimeout(idle)
      drop()
      current = theme
      const show = async (i) => {
        await load(theme, i)
        if (!pinned || mine !== round || !images[theme][i]) return
        const bitmap = await createImageBitmap(blobs[theme][i])
        if (mine === round) bitmaps[i] = bitmap
        else bitmap.close()
      }
      if (switching) {
        load(theme, CENTER).then(() => ring((i) => load(theme, i)))
        await new Promise((resolve) => { idle = setTimeout(resolve, AFTER_INK) })
      }
      await show(CENTER) // the neutral pose comes first
      if (mine !== round) return
      await ring(show)
      if (mine !== round) return
      // Then the other theme, so that switching has nothing to wait for.
      idle = setTimeout(async () => {
        const other = theme === 'dark' ? 'light' : 'dark'
        await load(other, CENTER)
        if (pinned && mine === round) ring((i) => load(other, i))
      }, 400)
    },

    dispose() {
      round++
      clearTimeout(idle)
      drop()
      current = null
    },
  }
}

export function useFrames() {
  const ref = useRef(null)
  ref.current ||= createStore()
  useEffect(() => () => ref.current.dispose(), [])
  return ref.current
}
