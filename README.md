# sudeep-portfolio

The personal portfolio site of **Sudeep Menon**, a software engineer based in Dublin with 7+ years of experience across backend, frontend and test automation.

It's a single-page site built with React and Vite: a hand-drawn, playful look with a 3D character in the hero that follows your cursor.

- GitHub: [github.com/sudeepmenon47](https://github.com/sudeepmenon47)
- LinkedIn: [linkedin.com/in/sudeep-menon](https://www.linkedin.com/in/sudeep-menon/)

## Features

- **Cursor-tracking hero.** A 3D character turns its head to look at your pointer. The look is drawn on a `<canvas>` from 64 pre-rendered poses (one every 5.625°) plus a neutral eye-contact pose, with smoothing and a dead zone in the middle so it doesn't jitter. Each theme has its own set of frames.
- **Light and dark theme.** The toggle switches themes behind an "ink bleed" that spreads from the button (View Transitions API, with the mask drawn in a Web Worker). The choice is saved in `localStorage` and restored before the first paint, so there's no flash. Browsers without support, and visitors who prefer reduced motion, get a plain switch.
- **About.** A short bio, a stack of role cards with photos, and quick facts.
- **Work cards.** Three project cards with custom SVG illustrations, tech tags and an expandable "What I did" list.
- **Story timeline.** Career and education, newest first, as polaroid-style photos along a curved path. A small avatar travels down the path as you scroll.
- **Toolbox, Milestones and Numbers.** Skills as colour-coded chips, degrees and diplomas, and animated counters.
- **Contact.** Email with a one-click copy button, plus Say hello, LinkedIn, GitHub and Resume links.
- **Details.** A magnetic custom cursor on buttons and links, scroll reveal animations, a responsive layout with a mobile menu, and respect for `prefers-reduced-motion`.
- **Deploy-ready build.** The build writes security headers (including a strict, hash-based Content Security Policy) and caching rules for Netlify and Cloudflare Pages.

## Tech stack

- [React 18](https://react.dev/)
- [Vite 4](https://vitejs.dev/) with `@vitejs/plugin-react`
- Plain CSS (`src/styles.css`, `src/sections.css`), no CSS framework
- Self-hosted fonts via Fontsource: Bricolage Grotesque, Hanken Grotesk, Caveat and Dancing Script
- Canvas 2D, Web Workers, `OffscreenCanvas` and the View Transitions API for the hero and theme switch
- Python with OpenCV (optional, only to regenerate the hero frames)

## Running locally

You need [Node.js](https://nodejs.org/) 18 or newer.

```bash
git clone https://github.com/sudeepmenon47/sudeep-portfolio.git
cd sudeep-portfolio
npm install
npm run dev
```

Then open the address Vite prints, usually http://localhost:5173.

## Building

```bash
npm run build     # production build into dist/
npm run preview   # serve dist/ locally to check it
```

The build output goes to `dist/`. A small Vite plugin in `vite.config.js` also:

- writes `dist/_headers` with the security headers and cache rules, and
- leaves any large source files (`.png`, `.mp4`) in `public/` out of `dist/`, so only the small `.webp` copies are deployed.

## Deploying

The site is static, so any static host works. Netlify and Cloudflare Pages both read the generated `_headers` file, so they get the security headers and caching with no extra setup.

**Cloudflare Pages:** connect the GitHub repo, choose the Vite preset (or set build command `npm run build` and output directory `dist`).

**Netlify:** connect the GitHub repo, set build command `npm run build` and publish directory `dist`.

`dist/` is in `.gitignore`, because the host builds it itself.

What `_headers` sets:

- A Content Security Policy that only allows the site's own scripts (plus the SHA-256 hash of the one inline theme script), styles, images, fonts and workers, and blocks framing
- `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` and `X-Frame-Options`
- Long-lived immutable caching for hashed files in `/assets/*`, and one-week caching for images in `/frames`, `/story`, `/roles` and `/avatar`

If you add an external script, font or image host, add it to the CSP in `vite.config.js` or the browser will block it.

## Project structure

```
├── index.html                 # Page shell; restores the saved theme before first paint
├── vite.config.js             # Vite config + the plugin that writes _headers
├── public/
│   ├── frames/                # Hero poses (light): frame_00..63.webp, center.webp, manifest.json
│   │   └── dark/              # Hero poses for the dark theme
│   ├── avatar/                # Small face that travels along the story timeline
│   ├── roles/                 # Photos for the About role cards
│   ├── story/                 # Polaroid photos for the story timeline
│   ├── placeholders/          # Fallback SVGs
│   └── Sudeep_Menon_Software_Engineer_CV.pdf
├── scripts/
│   ├── extract_frames.py      # Turns the character videos into the hero frames
│   └── requirements.txt
└── src/
    ├── main.jsx               # Entry point; loads fonts and styles
    ├── App.jsx                # Hero and the order of the sections
    ├── profile.js             # All the content: bio, links, work, story, skills...
    ├── styles.css             # Global styles, theme colours, hero
    ├── sections.css           # Styles for the sections below the hero
    ├── components/
    │   ├── CharacterCanvas.jsx  # The cursor-tracking hero canvas
    │   ├── Header.jsx           # Nav, mobile menu and theme toggle
    │   ├── MagneticCursor.jsx   # Custom cursor that sticks to buttons
    │   ├── Reveal.jsx           # Scroll reveal, section headings, wave dividers
    │   └── layout.js            # Sizing and drawing helpers for the hero
    ├── hooks/
    │   └── useFrames.js       # Loads and caches the hero frames for each theme
    ├── sections/              # About, Work, Story, Skills, Certificates, Numbers, Contact
    └── theme/
        ├── inkBleed.js        # The ink bleed theme transition
        └── inkMask.worker.js  # Draws the ink mask off the main thread
```

## Editing the content

Almost everything you'd want to change is in **`src/profile.js`**:

| Export | What it controls |
| --- | --- |
| `profile` | Name, greeting, bio, resume link, email, LinkedIn, GitHub and the nav links |
| `about` | About paragraphs, the role cards (with photos) and the quick facts |
| `work` | The work cards: title, description, tags, "What I did" points and which illustration to use (`vault`, `windows` or `modules`) |
| `story` | Timeline entries, newest first: year, title, place, dates, text, caption and photo |
| `skills` | The Toolbox chips and their colour (`red`, `ink`, `white` or `peach`) |
| `certificates` | Degrees and diplomas |
| `numbers` | The animated counters |
| `contact` | The contact text and photo |
| `avatar` | The small face on the timeline |

Images go in `public/` and are referenced from the site root, for example `/story/hello_dublin.webp`. Use `.webp` to keep the page light.

To replace the resume, drop the new PDF in `public/` and update `resumeUrl` in `profile.js`.

## Regenerating the hero frames (optional)

Only needed if you change the character video. Put `character.mp4` (light) and `character_black.mp4` (dark) in `public/`, then:

```bash
pip install -r scripts/requirements.txt
python scripts/extract_frames.py --inspect   # timeline report + contact sheet
python scripts/extract_frames.py             # writes public/frames/*.webp
python scripts/extract_frames.py --theme dark  # writes public/frames/dark/*.webp
```

The pose angles for each clip are set in the `CLIPS` table at the top of the script.

## License

[MIT](LICENSE) © 2026 Sudeep Menon
