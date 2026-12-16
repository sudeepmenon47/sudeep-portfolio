import { useEffect, useRef, useState } from 'react'

/** True once the element has entered the viewport. */
export function useSeen(margin = '0px 0px -12% 0px') {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true)
        io.disconnect()
      }
    }, { rootMargin: margin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [margin])
  return [ref, seen]
}

export default function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const [ref, seen] = useSeen()
  return (
    <Tag ref={ref} className={`reveal ${seen ? 'seen' : ''} ${className}`} style={{ '--delay': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}

/** Section title: dark words, then red words over a hand-drawn squiggle. */
export function Heading({ plain, accent, note }) {
  return (
    <Reveal className="heading">
      <h2>
        {plain}{' '}
        <span className="accent">
          {accent}
          <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 8c18-8 30-6 46 0s30 6 48-1 32-6 50 0 34 5 52-2" />
          </svg>
        </span>
      </h2>
      {note && <p className="hand">{note}</p>}
    </Reveal>
  )
}

export function Wave({ from, to }) {
  return (
    <svg className="wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"
      style={{ background: from }}>
      <path fill={to} d="M0 46c180-52 330-40 520-8s330 44 520 4 290-34 400 0v48H0z" />
    </svg>
  )
}
