import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/dancing-script/latin-700.css'
import '@fontsource/hanken-grotesk/latin-400.css'
import '@fontsource/hanken-grotesk/latin-500.css'
import '@fontsource/hanken-grotesk/latin-600.css'
import '@fontsource/bricolage-grotesque/latin-800.css'
import '@fontsource/caveat/latin-600.css'
import './styles.css'
import './sections.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
