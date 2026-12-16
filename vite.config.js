import { createHash } from 'node:crypto'
import { readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The large originals in public/ (.png, .mp4) are only sources for the smaller
// .webp copies the page loads. They stay in public/ for editing, but are left out
// of the deployed site so they are neither uploaded nor publicly downloadable.
const SOURCE_ONLY = /\.(png|mp4)$/i

/** After the build: drops source-only files and writes dist/_headers. */
function deployReady() {
  let outDir
  const inlineHashes = []
  return {
    name: 'deploy-ready',
    apply: 'build',
    configResolved(config) { outDir = config.build.outDir },
    transformIndexHtml(html) {
      // Hash every inline <script>, so the CSP allows exactly these and nothing else.
      for (const [, body] of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
        inlineHashes.push(`'sha256-${createHash('sha256').update(body).digest('base64')}'`)
      }
    },
    closeBundle() {
      for (const file of readdirSync(outDir)) {
        if (SOURCE_ONLY.test(file)) rmSync(join(outDir, file))
      }
      const csp = [
        "default-src 'self'",
        `script-src 'self' ${inlineHashes.join(' ')}`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self'",
        "connect-src 'self'",
        "worker-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        'upgrade-insecure-requests',
      ].join('; ')
      // Read by Netlify and Cloudflare Pages.
      writeFileSync(join(outDir, '_headers'), `/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin
  X-Frame-Options: DENY

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/frames/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/story/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/roles/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/avatar/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400
`)
    },
  }
}

export default defineConfig({ plugins: [react(), deployReady()] })
