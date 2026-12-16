// Geometry of the 1280x720 source, in source pixels.
export const SRC = { w: 1280, h: 720 }
export const FACE = { x: 640, y: 310 }
const HEAD_WIDTH = 370
const SHOULDER_LEFT = 210
const HEAD_RIGHT = 900
const MAX_GAP = 190 // furthest the frame may slide or fall short at a side
const EDGE = 32 // strip that is mirrored and stretched to fill that gap

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

/** Where the frame sits in a w x h viewport, in CSS pixels. */
export function place(w, h) {
  if (w < h) {
    // Portrait: a strict cover would crop the face, so fit the head to the
    // screen and let the sweater melt into the backdrop under the text.
    const s = Math.max(Math.min((0.78 * w) / HEAD_WIDTH, (0.62 * h) / SRC.h), w / SRC.w)
    return { s, x: w / 2 - FACE.x * s, y: h * 0.07, fade: true }
  }
  const cover = Math.max(w / SRC.w, h / SRC.h)
  // On ultrawide screens, stop zooming before the chin leaves the viewport.
  const s = Math.max(Math.min(cover, (1.12 * h) / SRC.h), w / (SRC.w + 2 * MAX_GAP))
  const centred = (w - SRC.w * s) / 2
  // Slide right until the shoulder clears the text column.
  const textRight = clamp(w * 0.04, 24, 72) + 370
  const limit = Math.min(MAX_GAP * s, w - 24 - HEAD_RIGHT * s)
  return { s, x: Math.max(centred, Math.min(textRight - SHOULDER_LEFT * s, limit)), y: 0, fade: false }
}

/** Draw one frame, opaque, and continue its backdrop to the viewport edges. */
export function paint(ctx, frame, { s, x, y, fade }, w, h, dpr, color) {
  const px = (v) => Math.round(v * dpr)
  const X = px(x), Y = px(y), W = px(SRC.w * s), H = px(SRC.h * s)
  const vw = px(w), vh = px(h)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, vw, vh)
  ctx.drawImage(frame, X, Y, W, H)

  const k = W / SRC.w
  if (X > 0) {
    const g = Math.min(X / k, EDGE)
    ctx.save()
    ctx.translate(X, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(frame, 0, 0, g, SRC.h, 0, Y, X, H)
    ctx.restore()
  }
  const right = vw - (X + W)
  if (right > 0) {
    const g = Math.min(right / k, EDGE)
    ctx.save()
    ctx.translate(vw, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(frame, SRC.w - g, 0, g, SRC.h, 0, Y, right, H)
    ctx.restore()
  }
  if (Y > 0) ctx.drawImage(frame, 0, 0, SRC.w, 2, X, 0, W, Y + 1)
  if (fade) {
    const end = Math.min(Y + H, vh)
    const from = Y + H * 0.74
    const g = ctx.createLinearGradient(0, from, 0, Y + H * 0.97)
    g.addColorStop(0, `${color}00`)
    g.addColorStop(1, color)
    ctx.fillStyle = g
    ctx.fillRect(0, from, vw, end - from + 1)
  }
}
