/*
 * Draws every step of the ink spreading as one sprite sheet, used as a CSS mask.
 * Opaque = the ink has arrived. Step 0 is empty and the last step is full.
 */
const GUTTER = 2 // extra pixels round each step, so neighbours cannot leak in when scaled up

const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y)
  let u = x - xi, v = y - yi
  u = u * u * (3 - 2 * u)
  v = v * v * (3 - 2 * v)
  const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u
  const low = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u
  return top * (1 - v) + low * v
}

self.onmessage = async ({ data }) => {
  const { id, width, height, x, y, steps } = data
  // Screen pixels per mask pixel. Fine enough for grain, small enough to keep in memory.
  const scale = Math.max(1.5, Math.sqrt((width * height) / 190000))
  const w = Math.ceil(width / scale), h = Math.ceil(height / scale)
  const cellW = w + GUTTER * 2, cellH = h + GUTTER * 2
  const cols = Math.ceil(Math.sqrt((steps * cellH) / cellW))
  const rows = Math.ceil(steps / cols)

  // When the ink reaches each pixel: distance from the button, broken up by noise.
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
  const band = Math.min(0.42, 420 / reach) // how wide the ragged edge is
  const arrival = new Float32Array(cellW * cellH)
  for (let j = 0; j < cellH; j++) {
    for (let i = 0; i < cellW; i++) {
      const px = (i - GUTTER) * scale, py = (j - GUTTER) * scale
      // Bend the grain so it tears into splinters instead of round dots.
      const bx = px + 46 * noise(px / 60, py / 60), by = py + 46 * noise(px / 60 + 31, py / 60 + 17)
      const n = 0.4 * noise(px / 170 + 5, py / 170 + 9)
        + 0.27 * noise(bx / 34, by / 46)
        + 0.2 * noise(bx / 11 + 80, by / 17)
        + 0.13 * noise(i / 1.7 + 911, j / 1.7 + 377)
      const rough = clamp((n - 0.2) / 0.6)
      arrival[j * cellW + i] = Math.hypot(px - x, py - y) / reach + band * rough
    }
  }

  const sheet = new OffscreenCanvas(cols * cellW, rows * cellH)
  const ctx = sheet.getContext('2d')
  const image = ctx.createImageData(cellW, cellH)
  for (let s = 1; s < steps; s++) {
    const t = s / (steps - 1)
    const front = (1 + band) * (0.55 * t + 0.45 * t * t * (3 - 2 * t)) * 1.02
    for (let k = 0; k < arrival.length; k++) {
      image.data[k * 4 + 3] = s === steps - 1 ? 255 : 255 * clamp((front - arrival[k]) * 60)
    }
    ctx.putImageData(image, (s % cols) * cellW, Math.floor(s / cols) * cellH)
  }

  const blob = await sheet.convertToBlob({ type: 'image/png' })
  // Percentages, so the mask still fits if the browser's snapshot is a little larger than the window.
  const size = `${(100 * cols * cellW) / w}% ${(100 * rows * cellH) / h}%`
  const at = Array.from({ length: steps }, (_, s) => {
    const left = ((s % cols) * cellW + GUTTER) / (cols * cellW - w)
    const top = (Math.floor(s / cols) * cellH + GUTTER) / (rows * cellH - h)
    return `${100 * left}% ${100 * top}%`
  })
  self.postMessage({ id, blob, size, at })
}
