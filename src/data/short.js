import { BRANCHES } from './branches.js'

// ชื่อย่อที่ใช้ในแบบย่อ แก้หรือเพิ่มได้ที่นี่
const SHORT = { B2: 'D_12', P2: 'SRN', P3: 'ARIN' }

export function shortName(zone) {
  const name = SHORT[zone] ?? BRANCHES[zone]?.[1] ?? zone
  // ช่องพัสดุพิเศษไม่มีชื่อภาษาอังกฤษ ให้แสดงชื่อช่องแทน
  return /^[\x20-\x7e]*$/.test(name) ? name : zone
}
