/*
 * Switches the theme behind an ink bleed that spreads from the toggle button.
 * The browser holds a still of the old theme (View Transitions API) while the
 * new one is uncovered by the mask. Anything it cannot do becomes a plain switch.
 */
const STEPS = 52
const LEAD = 7 // steps of bare ink between the old theme and the new one
const DURATION = 1150
const INK = { light: '#fff8ec', dark: '#141110' } // the colour of the theme that is arriving

const supported = () => typeof document.startViewTransition === 'function'
  && typeof OffscreenCanvas === 'function'
  && CSS.supports('mask-composite', 'exclude')
  && !matchMedia('(prefers-reduced-motion: reduce)').matches

let worker
let lastId = 0
let current = null // the running transition; a newer one takes over
let prepared = null // { key, ready: Promise<mask>, url, image }

/** Draws the mask for this window and button position, unless it is already there. */
export function prepareInk(button) {
  if (!button || !supported()) return null
  const r = button.getBoundingClientRect()
  const job = {
    width: innerWidth, height: innerHeight,
    x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), steps: STEPS,
  }
  const key = Object.values(job).join()
  if (prepared?.key === key) return prepared.ready
  if (prepared?.url) URL.revokeObjectURL(prepared.url)

  const entry = { key }
  prepared = entry
  worker ||= new Worker(new URL('./inkMask.worker.js', import.meta.url), { type: 'module' })
  const id = ++lastId
  entry.ready = new Promise((resolve) => {
    const onMessage = async ({ data }) => {
      if (data.id !== id) return
      worker.removeEventListener('message', onMessage)
      if (prepared !== entry) return resolve(null) // the window changed meanwhile
      entry.url = URL.createObjectURL(data.blob)
      entry.image = new Image() // kept, so the decoded sheet is there on click
      entry.image.src = entry.url
      await entry.image.decode().catch(() => {})
      resolve({ url: entry.url, size: data.size, at: data.at })
    }
    worker.addEventListener('message', onMessage)
    worker.postMessage({ id, ...job })
  })
  return entry.ready
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms, null))

/** `apply` must put the new theme on the page before it returns. */
export async function switchWithInk(button, theme, apply) {
  const ready = prepareInk(button)
  const mask = ready && await Promise.race([ready, wait(500)])
  if (!mask) return apply()

  const root = document.documentElement
  root.style.setProperty('--ink-bleed', INK[theme])
  root.classList.add('ink-bleed')
  const transition = document.startViewTransition(apply)
  current = transition
  try {
    await transition.ready
    const total = STEPS + LEAD
    const frames = (pick) => Array.from({ length: total }, (_, k) => ({ ...pick(k), easing: 'steps(1, end)' }))
    const run = (pseudo, style, at) => root.animate(
      frames((k) => ({ ...style, maskPosition: at(k) })),
      { duration: DURATION, fill: 'both', pseudoElement: `::view-transition-${pseudo}(root)` },
    )
    const image = `url("${mask.url}")`
    const reveal = run('new', { maskImage: image, maskSize: mask.size }, (k) => mask.at[Math.max(0, k - LEAD)])
    // The old theme goes wherever the ink has arrived.
    run('old', {
      maskImage: `linear-gradient(#000, #000), ${image}`,
      maskSize: `100% 100%, ${mask.size}`,
      maskComposite: 'exclude',
    }, (k) => `0% 0%, ${mask.at[Math.min(STEPS - 1, k)]}`)
    await Promise.race([reveal.finished, transition.finished])
    // Browsers can hold the finished snapshots for seconds. Let go of them now.
    transition.skipTransition()
  } catch { /* skipped, for example by a second click: the theme is already applied */ }
  if (current !== transition) return
  current = null
  root.classList.remove('ink-bleed')
}
