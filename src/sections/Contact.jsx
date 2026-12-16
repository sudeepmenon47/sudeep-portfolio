import { useRef, useState } from 'react'
import Reveal from '../components/Reveal.jsx'
import { contact, profile } from '../profile.js'

export default function Contact() {
  const [label, setLabel] = useState('Copy')
  const emailRef = useRef(null)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setLabel('Copied')
    } catch {
      getSelection().selectAllChildren(emailRef.current)
      setLabel('Selected')
    }
    setTimeout(() => setLabel('Copy'), 2000)
  }

  return (
    <section id="contact" className="section contact">
      <Reveal className="wrap contact-card" data-tone="dark">
        <div className="contact-copy">
          <h2>Let&rsquo;s be friends!</h2>
          <p>{contact.text}</p>
          <div className="email">
            <a ref={emailRef} href={`mailto:${profile.email}`}>{profile.email}</a>
            <button type="button" className="pill light" onClick={copy} data-magnetic aria-live="polite">{label}</button>
          </div>
          <div className="contact-actions">
            <a className="button solid" href={`mailto:${profile.email}`} data-magnetic>Say hello</a>
            <a className="button glass" href={profile.linkedin} target="_blank" rel="noreferrer" data-magnetic>LinkedIn</a>
            <a className="button glass" href={profile.github} target="_blank" rel="noreferrer" data-magnetic>GitHub</a>
            <a className="button glass" href={profile.resumeUrl} target="_blank" rel="noreferrer" data-magnetic>Resume</a>
          </div>
        </div>
        <div className="contact-person">
          <span className="bubble hand">say hi! <span aria-hidden="true">👋</span></span>
          <img src={contact.photo} alt="" loading="lazy" decoding="async" />
        </div>
      </Reveal>
      <footer className="wrap">&copy; {new Date().getFullYear()} {profile.name}, Dublin</footer>
    </section>
  )
}
