import Reveal, { Heading } from '../components/Reveal.jsx'
import { certificates } from '../profile.js'

export default function Certificates() {
  return (
    <section id="certificates" className="section certs">
      <div className="wrap">
        <Heading plain="Certificate" accent="wall" />
        <div className="cert-grid">
          {certificates.map((c, i) => (
            <Reveal className="cert" key={c.title} delay={i * 90}>
              <svg className="cap" viewBox="0 0 48 36" aria-hidden="true">
                <path d="M24 3 2 13l22 10 22-10z" fill="var(--red)" />
                <path d="M11 19v9c6 6 20 6 26 0v-9l-13 6z" fill="var(--heading)" />
                <path d="M43 15v12" stroke="var(--heading)" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              <h3>{c.title}</h3>
              <p>{c.school}</p>
              <p>{c.years}</p>
              <svg className="seal" viewBox="0 0 32 32" aria-hidden="true">
                <circle cx="16" cy="16" r="16" fill="var(--red)" />
                <path d="m10 16.5 4 4 8-9" fill="none" stroke="var(--on-red)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
