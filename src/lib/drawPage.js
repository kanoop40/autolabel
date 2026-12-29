import { PER_PAGE, getLabel } from '../data/branches.js'
import { barcodeCanvas } from './codes.js'

// layout: 'full' = แบบเต็ม, 'zone' = โซน + เลขช่อง, 'number' = เลขช่อง
export function drawPage(canvas, zones, page, layout) {
  const x = canvas.getContext('2d'), s = canvas.width / 210
  x.fillStyle = '#fff'
  x.fillRect(0, 0, canvas.width, canvas.height)
  x.strokeStyle = '#000'
  x.lineWidth = 0.5 * s
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  const box = (a, b, w, h) => x.strokeRect(a * s, b * s, w * s, h * s)
  const text = (t, a, b, w, h, size) => {
    x.fillStyle = '#000'
    x.font = `${size * s}px Sarabun, Tahoma, sans-serif`
    x.fillText(t, (a + w / 2) * s, (b + h / 2) * s, (w - 3) * s)
  }
  for (let i = 0; i < PER_PAGE; i++) {
    const n = page * PER_PAGE + i + 1
    const d = getLabel(n, zones[n - 1])
    const L = 7 + (i % 2) * 98, T = 7 + Math.floor(i / 2) * 69
    const long = d.zone.length > 6
    const bars = (a, b, w, h) => x.drawImage(barcodeCanvas(n), a * s, b * s, w * s, h * s)
    box(L, T, 98, 69)
    if (layout === 'number') {
      box(L, T, 98, 34); text(n, L, T, 98, 34, 30)
      bars(L + 8, T + 35.5, 82, 32)
    } else if (layout === 'zone') {
      box(L, T, 47, 32); box(L + 47, T, 51, 32)
      text(d.zone, L, T, 47, 32, long ? 7 : 22); text(n, L + 47, T, 51, 32, 24)
      bars(L + 8, T + 34, 82, 33)
    } else {
      box(L, T, 47, 24); box(L + 47, T, 51, 24)
      text(d.zone, L, T, 47, 24, long ? 6 : 13); text(n, L + 47, T, 51, 24, 13)
      box(L, T + 24, 98, 11); text(d.name, L, T + 24, 98, 11, 6.5)
      box(L, T + 35, 98, 11); text(d.code, L, T + 35, 98, 11, 6.5)
      bars(L + 19, T + 48, 60, 19)
    }
  }
}
