import Reveal, { Heading } from '../components/Reveal.jsx'
import { work } from '../profile.js'

const line = { fill: 'none', stroke: 'var(--art-ink)', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' }
const bar = { stroke: '#e8d3bd', strokeWidth: 7, strokeLinecap: 'round' }

const ART = {
  vault: (
    <>
      <rect x="52" y="40" width="112" height="136" rx="12" fill="var(--art-paper)" />
      {[66, 90, 114, 138].map((y, i) => (
        <g key={y}>
          <circle cx="72" cy={y} r="6" fill={i === 1 ? 'var(--red)' : '#f3c79c'} />
          <path d={`M88 ${y}h${[56, 42, 58, 36][i]}`} {...bar} />
        </g>
      ))}
      <rect x="180" y="56" width="104" height="104" rx="16" fill="var(--red)" />
      <circle cx="232" cy="108" r="32" fill="var(--art-paper)" />
      <path d="M232 88v40M212 108h40M218 94l28 28M246 94l-28 28" style={line} />
      <circle cx="232" cy="108" r="9" fill="var(--art-ink)" />
    </>
  ),
  windows: (
    <>
      <rect x="42" y="38" width="178" height="126" rx="12" fill="var(--art-paper)" />
      <path d="M42 62h178" stroke="#f3dcc2" strokeWidth="3" />
      <circle cx="58" cy="50" r="4" fill="var(--red)" />
      <circle cx="71" cy="50" r="4" fill="#f3c79c" />
      <path d="M70 136V104l30-22 30 22v32z" fill="#f9d9b4" />
      <path d="M92 136v-20h16v20" fill="var(--red)" />
      <path d="M148 88h50M148 106h38M148 124h46" {...bar} />
      <rect x="226" y="64" width="66" height="118" rx="14" fill="var(--art-device)" />
      <rect x="233" y="74" width="52" height="96" rx="7" fill="var(--art-paper)" />
      <path d="M244 92h30M244 108h20" {...bar} />
      <rect x="242" y="144" width="34" height="14" rx="7" fill="var(--red)" />
    </>
  ),
  modules: (
    <>
      {[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]].map(([c, r]) => (
        <rect key={`${c}${r}`} x={58 + c * 78} y={36 + r * 76} width="66" height="64" rx="12"
          fill={(c === 1 && r === 0) || (c === 2 && r === 1) ? 'var(--red)' : 'var(--art-paper)'} />
      ))}
      <path d="M76 80V66m14 14V54m14 26V62" style={line} />
      <path d="m156 68 10 10 18-20" style={{ ...line, stroke: 'var(--on-red)' }} />
      <path d="M232 60h30M232 76h20" {...bar} />
      <circle cx="91" cy="134" r="9" style={line} />
      <path d="M75 160c3-14 29-14 32 0" style={line} />
      <path d="M154 136h30M154 152h20" {...bar} />
      <path d="m247 128 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="var(--on-red)" />
    </>
  ),
}

export default function Work() {
  return (
    <section id="work" className="section work">
      <div className="wrap">
        <Heading plain="Things I've" accent="made" note="products I've helped build and run" />
        <div className="cards">
          {work.map((item, i) => (
            <Reveal as="article" className="card" key={item.title} delay={i * 110}>
              <svg className="art" viewBox="0 0 336 212" aria-hidden="true">{ART[item.art]}</svg>
              <div className="card-body">
                <p className="kind">{item.kind}</p>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <ul className="tags">{item.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                <details>
                  <summary data-magnetic>What I did</summary>
                  <ul>{item.points.map((p) => <li key={p}>{p}</li>)}</ul>
                </details>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
