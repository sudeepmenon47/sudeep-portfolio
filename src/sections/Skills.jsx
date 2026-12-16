import { useEffect, useRef, useState } from 'react'
import { Heading } from '../components/Reveal.jsx'
import { skills } from '../profile.js'

// Fixed pseudo-random scatter in -1..1, so the board looks the same on every visit.
const noise = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return (v - Math.floor(v)) * 2 - 1
}

function shuffled(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function Skills() {
  const boardRef = useRef(null)
  const grab = useRef(null)
  const [width, setWidth] = useState(0)
  const [slots, setSlots] = useState(() => skills.map((_, i) => i)) // skill index -> slot
  const [round, setRound] = useState(0)
  const [moved, setMoved] = useState({}) // skill index -> { x, y } set by dragging
  const [held, setHeld] = useState(null)

  useEffect(() => {
    const observer = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    observer.observe(boardRef.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => setMoved({}), [width])

  const cols = Math.min(5, Math.max(2, Math.floor(width / (width < 600 ? 112 : 150))))
  const rowH = width < 600 ? 62 : 84
  const height = Math.ceil(skills.length / cols) * rowH + 48
  const cell = width / cols
  const home = (i) => {
    const slot = slots[i]
    return {
      x: ((slot % cols) + 0.5) * cell + noise(slot, round) * Math.max(0, cell / 2 - 84),
      y: 24 + (Math.floor(slot / cols) + 0.5) * rowH + noise(slot, round + 9) * 10,
    }
  }

  const down = (i) => (e) => {
    const at = moved[i] ?? home(i)
    grab.current = { i, dx: at.x - e.clientX, dy: at.y - e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
    setHeld(i)
  }
  const move = (e) => {
    const g = grab.current
    if (!g) return
    const x = Math.min(width - 30, Math.max(30, e.clientX + g.dx))
    const y = Math.min(height - 20, Math.max(20, e.clientY + g.dy))
    setMoved((m) => ({ ...m, [g.i]: { x, y } }))
  }
  const drop = () => {
    grab.current = null
    setHeld(null)
  }
  const shuffle = () => {
    setSlots(shuffled(slots))
    setRound(round + 1)
    setMoved({})
  }

  return (
    <section id="skills" className="section skills">
      <div className="wrap">
        <div className="skills-head">
          <Heading plain="Things I'm" accent="good at" />
          <div className="skills-tools">
            <p className="hand">psst, the stickers are draggable</p>
            <button type="button" className="pill" data-magnetic onClick={shuffle}>Shuffle</button>
          </div>
        </div>
        <ul className="board" ref={boardRef} style={{ height }}>
          {width > 0 && skills.map(({ name, tone }, i) => {
            const { x, y } = moved[i] ?? home(i)
            const tilt = held === i ? 0 : noise(i, round + 4) * 9
            return (
              <li key={name} className={`sticker ${tone} ${held === i ? 'held' : ''}`}
                style={{ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${tilt}deg)` }}
                onPointerDown={down(i)} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
                {name}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
