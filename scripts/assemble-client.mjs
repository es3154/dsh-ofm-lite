// Builds D:/dhs/ofm-lite/client.js from scripts/client-lite.js plus the shared
// original stylesheet and brand icon taken from D:/dhs/ofm/client.js.
// Usage: node scripts/assemble-client.mjs
import fs from 'node:fs'

const ORIG = 'D:/dhs/ofm/client.js'
const LITE = 'D:/dhs/ofm-lite/scripts/client-lite.js'
const OUT = 'D:/dhs/ofm-lite/client.js'

const origLines = fs.readFileSync(ORIG, 'utf8').split('\n')
const find = m => { for (let i = 0; i < origLines.length; i++) if (origLines[i].includes(m)) return i; throw new Error('marker not found: ' + m) }

// stylesheet
const cssStart = find('const CSS = `')
let cssEnd = cssStart + 1
while (origLines[cssEnd] !== '`') cssEnd++
const cssBlock = origLines.slice(cssStart, cssEnd + 1).join('\n')

// brand icon (single long line)
const brandIdx = find('const BRAND_ICON =')
const brandLine = origLines[brandIdx].trim()

// 源文件在 Windows 编辑器里可能被存成 CRLF；统一归一化为 LF，
// 否则下面的按行 replace 会静默失配（曾导致 BRAND_ICON 注入丢失 → 设置页整页空白）。
let lite = fs.readFileSync(LITE, 'utf8').replace(/\r\n/g, '\n')
if (!lite.includes('const CSS = ``')) throw new Error('CSS placeholder missing in client-lite.js')
const cssOut = lite.replace('    const CSS = ``', '    ' + cssBlock.split('\n').join('\n    '))
if (cssOut === lite) throw new Error('CSS marker missing (indented differently?)')
lite = cssOut
if (!lite.includes("    const NS = 'settings.ofmLite'")) throw new Error('NS marker missing')
const brandOut = lite.replace("    const NS = 'settings.ofmLite'\n", "    const NS = 'settings.ofmLite'\n\n    " + brandLine + '\n')
if (brandOut === lite) throw new Error('BRAND_ICON insertion did not apply')
lite = brandOut
// 输出必须是自足的：定义与使用同时存在。
if (!lite.includes('const BRAND_ICON =')) throw new Error('BRAND_ICON definition missing in output')

fs.writeFileSync(OUT, lite, 'utf8')
console.log('assemble-client: wrote', OUT, lite.length, 'bytes')
