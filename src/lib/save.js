// ใช้ได้ทั้งบนเว็บทั่วไป และบนหน้า Claude artifact
const host = window.claude?.use ? window.claude.use('downloads') : Promise.resolve(null)

export async function saveFile(filename, blob) {
  const downloads = await host
  if (downloads) return downloads.save({ filename, data: blob })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
