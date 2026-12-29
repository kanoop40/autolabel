import { jsPDF } from 'jspdf'
import { PAGES } from '../data/branches.js'
import { drawPage } from './drawPage.js'

export async function makePdf(zones, onProgress, compact) {
  await document.fonts.load('40px Sarabun', 'กA1').catch(() => {})
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
  const c = document.createElement('canvas')
  c.width = 1654
  c.height = 2339
  for (let p = 0; p < PAGES; p++) {
    onProgress(p + 1)
    await new Promise((r) => setTimeout(r))
    drawPage(c, zones, p, compact)
    if (p) pdf.addPage()
    pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297)
  }
  return pdf.output('blob')
}
