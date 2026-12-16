import { useEffect, useRef } from 'react'

const PULL = 0.22 // how far a control leans towards the cursor
const ease = (rate, dt) => 1 - Math.pow(1 - rate, (dt * 60) / 1000)

export default function MagneticCursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const root = document.documentElement
    const dot = dotRef.current
    const ring = ringRef.current
    const mouse = { x: 0, y: 0 }
    const aura = { x: 0, y: 0, scale: 1 }
    const leaning = new Map() // element -> { x, y } offset
    let target = null
    let seen = false
    let last = performance.now()
    let raf = 0

    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      mouse.x = e.clientX
      mouse.y = e.clientY
      if (!seen) {
        seen = true
        aura.x = mouse.x
        aura.y = mouse.y
      }
      root.classList.add('has-cursor')
      look(e.target)
    }
    const look = (el) => {
      root.classList.toggle('cursor-ink', el?.closest?.('[data-tone]')?.dataset.tone === 'light')
      target = el?.closest?.('[data-magnetic]') ?? null
      if (target && !leaning.has(target)) leaning.set(target, { x: 0, y: 0 })
      ring.classList.toggle('active', !!target)
    }
    // Scrolling moves the page under a resting cursor.
    const onScroll = () => { if (seen) look(document.elementFromPoint(mouse.x, mouse.y)) }
    const onLeave = () => {
      target = null
      ring.classList.remove('active')
      root.classList.remove('has-cursor')
      seen = false
    }

    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(now - last, 100)
      last = now

      let goal = mouse
      for (const [el, off] of leaning) {
        let gx = 0, gy = 0
        if (el === target && !still) {
          const r = el.getBoundingClientRect()
          const cx = r.left - off.x + r.width / 2
          const cy = r.top - off.y + r.height / 2
          gx = (mouse.x - cx) * PULL
          gy = (mouse.y - cy) * PULL
          goal = { x: mouse.x + (cx - mouse.x) * 0.35, y: mouse.y + (cy - mouse.y) * 0.35 }
        }
        off.x += (gx - off.x) * ease(0.2, dt)
        off.y += (gy - off.y) * ease(0.2, dt)
        if (el !== target && Math.hypot(off.x, off.y) < 0.05) {
          el.style.transform = ''
          leaning.delete(el)
        } else {
          el.style.transform = `translate(${off.x.toFixed(2)}px, ${off.y.toFixed(2)}px)`
        }
      }

      const follow = still ? 1 : ease(0.16, dt)
      aura.x += (goal.x - aura.x) * follow
      aura.y += (goal.y - aura.y) * follow
      aura.scale += ((target ? 1.75 : 1) - aura.scale) * (still ? 1 : ease(0.18, dt))
      dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px) scale(${target ? 0.6 : 1})`
      ring.style.transform = `translate(${aura.x}px, ${aura.y}px) scale(${aura.scale})`
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      root.removeEventListener('pointerleave', onLeave)
      root.classList.remove('has-cursor', 'cursor-ink')
      leaning.forEach((_, el) => { el.style.transform = '' })
    }
  }, [])

  return (
    <div className="cursor" aria-hidden="true">
      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
    </div>
  )
}
