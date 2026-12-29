import { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell } from 'docx'
import { PAGES, PER_PAGE, getLabel } from '../data/branches.js'
import { barcodeCanvas } from './codes.js'

const GRID = [2667, 2889]
const bytes = (c) => Uint8Array.from(atob(c.toDataURL().split(',')[1]), (ch) => ch.charCodeAt(0))
const para = (child) => new Paragraph({ alignment: 'center', children: [child] })
const txt = (t, size) => para(new TextRun({ text: String(t), size, font: 'Tahoma' }))
const img = (c, width, height) => para(new ImageRun({ data: bytes(c), transformation: { width, height } }))
const cell = (content, width, span = 1) =>
  new TableCell({ columnSpan: span, verticalAlign: 'center', width: { size: width, type: 'dxa' }, children: [content] })
const wide = (content) => cell(content, 5556, 2)
const row = (h, cells) => new TableRow({ height: { value: h, rule: 'exact' }, cantSplit: true, children: cells })
const tiny = (o) => new Paragraph({ ...o, spacing: { before: 0, after: 0, line: 20, lineRule: 'exact' } })
const pair = (d, zoneSize, numberSize) => [cell(txt(d.zone, zoneSize), GRID[0]), cell(txt(d.n, numberSize), GRID[1])]

function labelRows(two, layout) {
  if (layout === 'number') return [
    row(1928, two.map((d) => wide(txt(d.n, 140)))),
    row(1984, two.map((d) => wide(img(barcodeCanvas(d.n), 310, 121)))),
  ]
  if (layout === 'zone') return [
    row(1814, two.flatMap((d) => pair(d, d.zone.length > 6 ? 32 : d.zone.length > 2 ? 64 : 128, 128))),
    row(2098, two.map((d) => wide(img(barcodeCanvas(d.n), 310, 125)))),
  ]
  return [
    row(1361, two.flatMap((d) => pair(d, d.zone.length > 6 ? 24 : 60, 60))),
    row(624, two.map((d) => wide(txt(d.name, 30)))),
    row(624, two.map((d) => wide(txt(d.code, 30)))),
    row(1304, two.map((d) => wide(img(barcodeCanvas(d.n), 227, 72)))),
  ]
}

export async function makeWord(zones, onProgress, layout) {
  const children = []
  for (let p = 0; p < PAGES; p++) {
    onProgress(p + 1)
    await new Promise((r) => setTimeout(r))
    const rows = []
    for (let r = 0; r < PER_PAGE / 2; r++) {
      const two = [1, 2].map((k) => {
        const n = p * PER_PAGE + r * 2 + k
        return getLabel(n, zones[n - 1])
      })
      rows.push(...labelRows(two, layout))
    }
    if (p) children.push(tiny({ pageBreakBefore: true }))
    children.push(new Table({
      columnWidths: [...GRID, ...GRID],
      width: { size: 11112, type: 'dxa' },
      layout: 'fixed',
      margins: { left: 0, right: 0, top: 0, bottom: 0 },
      rows,
    }))
  }
  children.push(tiny({}))
  const page = { size: { width: 11906, height: 16838 }, margin: { top: 397, bottom: 397, left: 397, right: 397 } }
  return Packer.toBlob(new Document({ sections: [{ properties: { page }, children }] }))
}
