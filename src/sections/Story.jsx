import { useEffect, useRef } from 'react'
import Reveal, { Heading } from '../components/Reveal.jsx'
import { avatar, story } from '../profile.js'

/** Curve through the gap in every row, swinging to alternate sides between rows. */
function route(box, rows, narrow) {
  const mid = narrow ? 18 : box.width / 2
  const ys = [0, ...rows.map((r) => {
    const b = r.getBoundingClientRect()
    return b.top - box.top + b.height / 2
  }), box.height]
  let d = `M${mid} 0`
  for (let i = 1; i < ys.length; i++) {
    const step = ys[i] - ys[i - 1]
    // In proportion to the step, so neighbouring curves meet without a corner.
    const swing = step * (narrow ? 0.04 : 0.34) * (i % 2 ? 1 : -1)
    d += `C${mid + swing} ${ys[i - 1] + step * 0.35} ${mid + swing} ${ys[i - 1] + step * 0.65} ${mid} ${ys[i]}`
  }
  return d
}

export default function Story() {
  const trackRef = useRef(null)
  const lineRef = useRef(null)
  const faintRef = useRef(null)
  const faceRef = useRef(null)

  useEffect(() => {
    const track = trackRef.current
    const line = lineRef.current
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let total = 0
    let queued = 0

    const follow = () => {
      queued = 0
      if (!total) return // scrolled before the curve was measured
      const box = track.getBoundingClientRect()
      const y = still ? box.height : Math.min(box.height, Math.max(0, innerHeight * 0.62 - box.top))
      // The curve only ever goes down, so its y can be searched by halving.
      let lo = 0, hi = total
      for (let i = 0; i < 18; i++) {
        const m = (lo + hi) / 2
        if (line.getPointAtLength(m).y < y) lo = m
        else hi = m
      }
      const p = line.getPointAtLength(hi)
      line.style.strokeDashoffset = total - hi
      faceRef.current.style.transform = `translate(${p.x}px, ${p.y}px)`
    }
    const measure = () => {
      const d = route(track.getBoundingClientRect(), [...track.querySelectorAll('.stop')], innerWidth < 760)
      line.setAttribute('d', d)
      faintRef.current.setAttribute('d', d)
      total = line.getTotalLength()
      line.style.strokeDasharray = total
      follow()
    }
    const onScroll = () => { queued ||= requestAnimationFrame(follow) }

    const observer = new ResizeObserver(measure)
    observer.observe(track)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(queued)
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <section id="story" className="section story">
      <div className="wrap">
        <Heading plain="The story" accent="so far" note="newest first" />
        <div className="track" ref={trackRef}>
          <svg className="route" aria-hidden="true">
            <path ref={faintRef} className="faint" />
            <path ref={lineRef} />
          </svg>
          <img ref={faceRef} className="traveller" src={avatar} alt="" />
          <ol>
            {story.map((s) => (
              <li className="stop" key={s.title}>
                <Reveal className="polaroid">
                  <img src={s.photo} alt="" loading="lazy" decoding="async" />
                  <span className="hand">{s.caption}</span>
                </Reveal>
                <Reveal className="note" delay={120}>
                  <p className="hand year">{s.year}</p>
                  <h3>{s.title}</h3>
                  <p className="place">{s.place}</p>
                  <p>{s.text}</p>
                  <p className="dates">{s.dates}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
