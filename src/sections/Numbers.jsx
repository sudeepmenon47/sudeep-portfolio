import { Heading, useSeen } from '../components/Reveal.jsx'
import { numbers } from '../profile.js'

const DIGITS = Array.from({ length: 20 }, (_, i) => i % 10)

/** Odometer: a strip of 20 digits rolls one full turn, then stops on the value. */
function Roll({ value, seen, delay }) {
  return String(value).split('').map((digit, i) => (
    <span className="reel" key={i}>
      <span style={{
        transform: `translateY(${seen ? -(10 + Number(digit)) * 5 : 0}%)`,
        transitionDelay: `${delay + i * 90}ms`,
      }}>
        {DIGITS.map((d, k) => <span key={k}>{d}</span>)}
      </span>
    </span>
  ))
}

export default function Numbers() {
  const [ref, seen] = useSeen()
  return (
    <section id="numbers" className="section numbers">
      <div className="wrap">
        <Heading plain="By the" accent="numbers" />
        <ul className="number-grid" ref={ref}>
          {numbers.map(({ value, suffix = '', label }, i) => (
            <li key={label}>
              <span className="sr-only">{value}{suffix}</span>
              <span className="figure" aria-hidden="true">
                <Roll value={value} seen={seen} delay={i * 120} />
                {suffix && <span className="suffix">{suffix}</span>}
              </span>
              <span className="label">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
