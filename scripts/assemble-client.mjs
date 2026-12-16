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

let lite = fs.readFileSync(LITE, 'utf8')
if (!lite.includes('const CSS = ``')) throw new Error('CSS placeholder missing in client-lite.js')
lite = lite.replace('    const CSS = ``', '    ' + cssBlock.split('\n').join('\n    '))
if (!lite.includes("    const NS = 'settings.ofmLite'")) throw new Error('NS marker missing')
lite = lite.replace("    const NS = 'settings.ofmLite'\n", "    const NS = 'settings.ofmLite'\n\n    " + brandLine + '\n')

fs.writeFileSync(OUT, lite, 'utf8')
console.log('assemble-client: wrote', OUT, lite.length, 'bytes')
