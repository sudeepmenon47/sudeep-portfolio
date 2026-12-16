import CharacterCanvas from './components/CharacterCanvas.jsx'
import Header from './components/Header.jsx'
import MagneticCursor from './components/MagneticCursor.jsx'
import { Wave } from './components/Reveal.jsx'
import About from './sections/About.jsx'
import Certificates from './sections/Certificates.jsx'
import Contact from './sections/Contact.jsx'
import Numbers from './sections/Numbers.jsx'
import Skills from './sections/Skills.jsx'
import Story from './sections/Story.jsx'
import Work from './sections/Work.jsx'
import { profile } from './profile.js'

function Hero() {
  return (
    <div className="hero">
      <CharacterCanvas label={`Portrait of ${profile.name}`} />

      <section className="intro">
        <h1>
          <span className="greeting">{profile.greeting}</span>{' '}
          <span className="name">{profile.name}</span>
        </h1>
        <p className="bio">{profile.bio}</p>
        <div className="actions">
          <a className="button solid" href={profile.resumeUrl} target="_blank" rel="noreferrer" data-magnetic>
            Resume
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <a className="button glass" href={profile.contactUrl} data-magnetic>
            Let&rsquo;s Talk
          </a>
        </div>
      </section>
    </div>
  )
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <div className="page" data-tone="light">
          <About />
          <Wave from="var(--peach)" to="var(--cream)" />
          <Work />
          <Story />
          <Wave from="var(--cream)" to="var(--peach)" />
          <Skills />
          <Wave from="var(--peach)" to="var(--cream)" />
          <Certificates />
          <Numbers />
          <Contact />
        </div>
      </main>
      <MagneticCursor />
    </>
  )
}
