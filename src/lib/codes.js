import JsBarcode from 'jsbarcode'

export function barcodeCanvas(value) {
  const c = document.createElement('canvas')
  JsBarcode(c, String(value), { format: 'CODE128', width: 5, height: 200, displayValue: false, margin: 20 })
  return c
}
