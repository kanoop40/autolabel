import { useEffect, useRef, useState } from 'react'
import { TOTAL, PAGES, BRANCHES } from './data/branches.js'
import { drawPage } from './lib/drawPage.js'
import { readZones, templateBlob } from './lib/excel.js'
import { makePdf } from './lib/exportPdf.js'
import { makeWord } from './lib/exportWord.js'
import { saveFile } from './lib/save.js'

const KEY = 'label-zones'
function loadZones() {
  try {
    const z = JSON.parse(localStorage.getItem(KEY))
    if (z?.length === TOTAL) return z
  } catch {}
  return Array(TOTAL).fill('')
}

export default function App() {
  const [zones, setZones] = useState(loadZones)
  const [page, setPage] = useState(0)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('Excel: ใช้หัวตาราง รหัสช่องคัดแยก และ รหัสส่วนที่หนึ่ง')
  const [layout, setLayout] = useState('full')
  const canvas = useRef(null)

  useEffect(() => {
    const draw = () => drawPage(canvas.current, zones, page, layout)
    draw()
    document.fonts.load('40px Sarabun', 'กA1').then(draw, () => {})
  }, [zones, page, layout])

  async function run(label, job) {
    setBusy(true)
    try {
      await job()
      setMsg(`${label}เรียบร้อย`)
    } catch (e) {
      setMsg(`${label}ไม่สำเร็จ: ${e.code || e.message} ลองอีกครั้ง`)
    }
    setBusy(false)
  }

  async function onImport(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const r = await readZones(file)
      setZones(r.zones)
      setPage(0)
      try { localStorage.setItem(KEY, JSON.stringify(r.zones)) } catch {}
      setMsg(`นำเข้าแล้ว ${r.count} ช่อง` + (r.unknown.length ? ` ไม่พบในฐานข้อมูล: ${r.unknown.join(', ')}` : ''))
    } catch (err) {
      setMsg(`นำเข้าไม่สำเร็จ: ${err.message}`)
    }
  }

  function onClear() {
    if (!window.confirm('ล้างข้อมูลที่นำเข้าทั้งหมดใช่ไหม')) return
    setZones(Array(TOTAL).fill(''))
    setPage(0)
    try { localStorage.removeItem(KEY) } catch {}
    setMsg('ล้างข้อมูลแล้ว นำเข้า Excel ใหม่ได้เลย')
  }

  const progress = (type) => (p) => setMsg(`กำลังสร้าง ${type} ${p}/${PAGES}`)

  return (
    <main>
      <h1>ใบแปะช่อง 1–{TOTAL}</h1>
      <div className="row">
        <button disabled={busy} onClick={() => run('ดาวน์โหลดแบบฟอร์ม ', () => saveFile('template.xlsx', templateBlob(zones)))}>
          ดาวน์โหลดแบบฟอร์ม Excel
        </button>
        <label className="btn main">
          นำเข้า Excel
          <input type="file" accept=".xlsx,.xls,.csv" onChange={onImport} disabled={busy} />
        </label>
      </div>
      <div className="row">
        <button className="main" disabled={busy} onClick={() => run('ส่งออก PDF ', async () => saveFile('labels-200.pdf', await makePdf(zones, progress('PDF'), layout)))}>
          ส่งออก PDF
        </button>
        <button className="main" disabled={busy} onClick={() => run('ส่งออก Word ', async () => saveFile('labels-200.docx', await makeWord(zones, progress('Word'), layout)))}>
          ส่งออก Word
        </button>
      </div>
      <div className="row">
        <button disabled={busy} onClick={onClear}>ล้างข้อมูล</button>
      </div>
      <div className="row">
        {[['full', 'แบบเต็ม'], ['zone', 'โซน + เลขช่อง'], ['number', 'เลขช่องอย่างเดียว']].map(([id, label]) => (
          <button key={id} className={layout === id ? 'main' : ''} disabled={busy} aria-pressed={layout === id} onClick={() => setLayout(id)}>
            {label}
          </button>
        ))}
      </div>
      <p role="status">{msg}</p>
      <div className="row">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>ก่อนหน้า</button>
        <span>แผ่น {page + 1}/{PAGES}</span>
        <button disabled={page === PAGES - 1} onClick={() => setPage(page + 1)}>ถัดไป</button>
      </div>
      <canvas ref={canvas} width="1654" height="2339" aria-label="ตัวอย่างหน้ากระดาษ" />
      <details>
        <summary>ฐานข้อมูลสาขา ({Object.keys(BRANCHES).length} รหัส)</summary>
        <table>
          <tbody>
            {Object.entries(BRANCHES).map(([zone, [code, name]]) => (
              <tr key={zone}><td>{zone}</td><td>{code}</td><td>{name}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </main>
  )
}
