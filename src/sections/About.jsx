import { useState } from 'react'
import Reveal, { Heading } from '../components/Reveal.jsx'
import { about } from '../profile.js'

export default function About() {
  const { roles } = about
  const [top, setTop] = useState(0)

  return (
    <section id="about" className="section about">
      <div className="wrap about-grid">
        <Reveal className="stack-col">
          <button type="button" className="stack" onClick={() => setTop((top + 1) % roles.length)}
            aria-label={`${roles[top].title} at ${roles[top].place}. Show next role`}>
            {roles.map((role, i) => (
              <span key={role.title} className="stack-card" aria-hidden="true"
                data-depth={(i - top + roles.length) % roles.length}>
                <img src={role.photo} alt="" loading="lazy" decoding="async" />
                <span className="hand">{role.place}</span>
                <strong>{role.title}</strong>
              </span>
            ))}
          </button>
          <p className="hand stack-note">click to see my other roles!</p>
        </Reveal>

        <div>
          <Heading plain="A little" accent="about me" />
          {about.paragraphs.map((text) => <Reveal as="p" className="lead" key={text}>{text}</Reveal>)}
          <dl className="facts">
            {about.facts.map(({ value, label }, i) => (
              <Reveal className="fact" key={label} delay={i * 70}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
