import * as XLSX from 'xlsx'
import { TOTAL, BRANCHES } from '../data/branches.js'

// หาหัวตาราง "รหัสช่องคัดแยก" และ "รหัสส่วนที่หนึ่ง" ถ้าไม่มี ใช้คอลัมน์ A และ B
function findColumns(rows) {
  for (let i = 0; i < rows.length; i++) {
    const cells = Array.from(rows[i], (v) => String(v ?? '').replace(/\s/g, ''))
    const slot = cells.findIndex((c) => c.includes('รหัสช่องคัดแยก'))
    const zone = cells.findIndex((c) => c.includes('รหัสส่วนที่หนึ่ง'))
    if (slot >= 0 && zone >= 0 && slot !== zone) return { start: i + 1, slot, zone }
  }
  return null
}

export async function readZones(file) {
  const buf = await file.arrayBuffer()
  const wb = /\.csv$/i.test(file.name)
    ? XLSX.read(new TextDecoder().decode(buf), { type: 'string', raw: true })
    : XLSX.read(buf)
  const toRows = (name) => XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '' })
  let rows = toRows(wb.SheetNames[0])
  let cols = { start: 0, slot: 0, zone: 1 }
  // ใช้ชีตแรกที่มีหัวตารางครบ
  for (const name of wb.SheetNames) {
    const sheetRows = toRows(name)
    const found = findColumns(sheetRows)
    if (found) {
      rows = sheetRows
      cols = found
      break
    }
  }
  const zones = Array(TOTAL).fill('')
  const unknown = new Set()
  let count = 0
  for (const row of rows.slice(cols.start)) {
    const n = Number(row[cols.slot])
    const zone = String(row[cols.zone] ?? '').trim().toUpperCase()
    if (!Number.isInteger(n) || n < 1 || n > TOTAL || !zone) continue
    zones[n - 1] = zone
    count++
    if (!BRANCHES[zone]) unknown.add(zone)
  }
  if (!count) throw new Error('ไม่พบข้อมูล ต้องมีหัวตาราง รหัสช่องคัดแยก และ รหัสส่วนที่หนึ่ง')
  return { zones, count, unknown: [...unknown] }
}

export function templateBlob(zones) {
  const ws = XLSX.utils.aoa_to_sheet([['รหัสช่องคัดแยก', 'รหัสส่วนที่หนึ่ง'], ...zones.map((z, i) => [i + 1, z])])
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'labels')
  return new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })])
}
