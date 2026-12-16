import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { profile } from '../profile.js'
import { prepareInk, switchWithInk } from '../theme/inkBleed.js'

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' }

export default function Header() {
  const ref = useRef(null)
  const themeButton = useRef(null)
  const switching = useRef(false)
  const [light, setLight] = useState(false) // over the pale sections, past the hero
  const [open, setOpen] = useState(false) // small screens only
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  useEffect(() => {
    const check = () => {
      const page = document.querySelector('.page')
      setLight(page.getBoundingClientRect().top < 44)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])

  // index.html restores the saved choice before the first paint.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#1a1913' : '#d72b2a'
    try { localStorage.setItem('theme', theme) } catch { /* private mode: lasts until reload */ }
  }, [theme])

  // Draw the ink ahead of time, so the first click starts at once.
  useEffect(() => {
    let timer
    const prepare = (delay) => {
      clearTimeout(timer)
      timer = setTimeout(() => prepareInk(themeButton.current), delay)
    }
    const onResize = () => prepare(400)
    // The fonts set the width of the menu, and so where the button sits.
    document.fonts.ready.then(() => prepare(600))
    window.addEventListener('resize', onResize)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const switchTheme = async () => {
    if (switching.current) return // still getting the ink ready
    switching.current = true
    const next = theme === 'dark' ? 'light' : 'dark'
    await switchWithInk(themeButton.current, next, () => {
      switching.current = false
      document.documentElement.dataset.theme = next
      flushSync(() => setTheme(next))
    })
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      ref.current.querySelector('.menu-button').focus()
    }
    const onDown = (e) => { if (!ref.current.contains(e.target)) setOpen(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const dark = theme === 'dark'
  return (
    <header ref={ref} className={`site-header ${light ? 'on-light' : ''} ${open ? 'open' : ''}`}
      data-tone={light ? 'light' : 'dark'}>
      <nav id="site-menu" aria-label="Main">
        {profile.nav.map(({ label, href }) => (
          <a key={label} href={href} data-magnetic onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
      <a className="chat" href={profile.chatUrl} data-magnetic data-tone={light ? 'dark' : 'light'}
        onClick={() => setOpen(false)}>
        Let&rsquo;s chat
        <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
          <path fill="currentColor" d="M8 0c.7 4.6 3.4 7.3 8 8-4.6.7-7.3 3.4-8 8-.7-4.6-3.4-7.3-8-8 4.6-.7 7.3-3.4 8-8z" />
        </svg>
      </a>
      <button ref={themeButton} type="button" className="icon-button" data-magnetic aria-pressed={dark} aria-label="Dark theme"
        onClick={switchTheme}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          {dark
            ? <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" style={stroke} />
            : <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" style={stroke} />}
        </svg>
      </button>
      <button type="button" className="icon-button menu-button" aria-expanded={open} aria-controls="site-menu"
        aria-label="Menu" onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 8h16M4 16h16'} style={stroke} />
        </svg>
      </button>
    </header>
  )
}
