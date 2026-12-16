import { useEffect, useRef } from 'react'
import { CENTER, FRAME_COUNT, useFrames } from '../hooks/useFrames.js'
import { FACE, paint, place } from './layout.js'

const TAU = Math.PI * 2
const BACKGROUND = { light: '#d72b2a', dark: '#1a1913' } // measured from each video by scripts/extract_frames.py
const RESPONSE = 0.26 // share of the remaining angle covered per 60 Hz frame
const DEADZONE = 0.12 // of the longer viewport side
const RELEASE = 1.08 // leave a little further out than you enter, so the edge cannot flicker

/** Lerp along the shorter way round the circle. */
function lerpAngle(from, to, t) {
  const delta = ((((to - from) % TAU) + TAU + Math.PI) % TAU) - Math.PI
  return from + delta * t
}

/** atan2 is 0 at right; frame 0 looks up. Both run clockwise on screen. */
function frameFor(angle) {
  const turn = (angle + Math.PI / 2) / TAU
  return ((Math.round(turn * FRAME_COUNT) % FRAME_COUNT) + FRAME_COUNT) % FRAME_COUNT
}

export default function CharacterCanvas({ label }) {
  const canvasRef = useRef(null)
  const frames = useFrames()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d', { alpha: false })
    let w = 0, h = 0, dpr = 1, box = null
    let pointer = null // null: nobody is pointing, look at the visitor
    let angle = 0
    let centred = true
    let drawn = -1
    let theme = null
    let last = performance.now()
    let raf = 0

    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.imageSmoothingQuality = 'high'
      box = place(w, h)
      drawn = -1
    }

    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(now - last, 100)
      last = now

      let target = CENTER
      if (pointer) {
        const dx = pointer.x - (box.x + FACE.x * box.s)
        // The pointer is in viewport space and the hero scrolls away.
        const dy = pointer.y + window.scrollY - (box.y + FACE.y * box.s)
        const radius = DEADZONE * Math.max(w, h) * (centred ? RELEASE : 1)
        if (Math.hypot(dx, dy) > radius) {
          const aim = Math.atan2(dy, dx)
          // Same feel at 60, 120 or 144 Hz. Coming out of eye contact there is
          // no previous direction to ease from, so look straight at the cursor.
          const t = 1 - Math.pow(1 - RESPONSE, (dt * 60) / 1000)
          angle = centred ? aim : lerpAngle(angle, aim, t)
          target = frameFor(angle)
        }
      }
      centred = target === CENTER

      show(target)
    }

    const show = (target) => {
      if (target === drawn) return
      // Right after a switch on a slow connection, the neutral pose stands in.
      const pose = frames.get(target) || drawn !== -1 ? target : CENTER
      const frame = frames.get(pose)
      if (!frame) return
      paint(ctx, frame, box, w, h, dpr, BACKGROUND[theme])
      drawn = pose
      canvas.dataset.frame = pose === CENTER ? 'center' : pose
    }

    // Runs before the browser photographs the new theme for the ink bleed, so the
    // picture has to be on the canvas when this returns. The pose stays the same.
    const followTheme = () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
      if (next === theme) return
      const pose = drawn
      theme = next
      frames.use(theme)
      drawn = -1
      if (pose === -1) return
      ctx.fillStyle = BACKGROUND[theme]
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      show(pose)
    }

    const onMove = (e) => { pointer = { x: e.clientX, y: e.clientY } }
    const release = () => { pointer = null }
    const onUp = (e) => { if (e.pointerType !== 'mouse') release() }

    resize()
    followTheme()
    const themeObserver = new MutationObserver(followTheme)
    themeObserver.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', release)
    document.documentElement.addEventListener('pointerleave', release)
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      themeObserver.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', release)
      document.documentElement.removeEventListener('pointerleave', release)
    }
  }, [frames])

  return <canvas ref={canvasRef} className="character" role="img" aria-label={label} />
}
