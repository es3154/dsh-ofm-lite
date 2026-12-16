// Static lint for ofm-lite client.js: ModuleLoader registration, dictionary
// coverage (zh/en key parity + every literal t('key') exists + no unused key),
// and referenced classes exist in the injected stylesheet.
// Usage: node scripts/client-lint.mjs
import fs from 'node:fs'

const source = fs.readFileSync('D:/dhs/ofm-lite/client.js', 'utf8')
globalThis.window = { __ModuleLoader__: { load: record => { globalThis.__registered = record } } }
globalThis.document = {
  createElement: () => ({ setAttribute() {}, style: {}, remove() {}, appendChild() {}, addEventListener() {} }),
  head: { appendChild() {} },
  body: { appendChild() {}, removeChild() {} },
  querySelector: () => null,
  execCommand: () => true,
}
const stubReact = {
  createElement: (type, props, ...children) => ({ type, props, children }),
  Fragment: 'fragment',
  useState: initial => [typeof initial === 'function' ? initial() : initial, () => {}],
  useEffect: () => {},
  useMemo: factory => factory(),
  useRef: () => ({ current: null }),
  useCallback: fn => fn,
}
new Function('window', 'document', 'navigator', source)(globalThis.window, globalThis.document, { language: 'zh-CN' })

const problems = []
const record = globalThis.__registered
if (record === undefined) problems.push('bundle never registered itself')
else {
  if (record.id !== 'dsh-ofm-lite') problems.push(`registered id "${record.id}" must equal dsh-ofm-lite`)
  const exports = record.factory(name => {
    if (name === 'react') return stubReact
    throw new Error(`browser half may only require react; asked for "${name}"`)
  })
  if (typeof exports.apply !== 'function') problems.push('exports.apply missing')
  if (!Array.isArray(exports.inject)) problems.push('exports.inject missing')
  else for (const s of exports.inject) if (s !== 'slots' && s !== 'locale') problems.push(`unexpected injected service "${s}"`)
}

// dictionary extraction: two top-level DICT.zh / DICT.en blocks
function extractDict(lang) {
  const start = source.indexOf(`      ${lang}: {\n        'meta.title'`)
  if (start < 0) { problems.push(`${lang} dictionary block not found`); return new Set() }
  const end = source.indexOf('\n      },', start)
  const block = source.slice(start, end)
  const keys = new Set()
  for (const m of block.matchAll(/^\s*'([A-Za-z][\w.]*)'\s*:/gm)) keys.add(m[1])
  for (const m of block.matchAll(/^\s*([A-Za-z][A-Za-z0-9]*)\s*:\s*(?=[^{\s])/gm)) keys.add(m[1])
  return keys
}
const zh = extractDict('zh')
const en = extractDict('en')
const used = new Set()
for (const m of source.matchAll(/\bt\(\s*'([A-Za-z][\w.]*)'\s*[,)]/g)) used.add(m[1])
// keys referenced indirectly through ternary tables: collect all quoted dotted/named keys
// appearing in t(...) argument positions via a looser scan is fragile; use explicit allow-list:
const INDIRECT = new Set([])
for (const key of used) {
  if (!zh.has(key)) problems.push(`t('${key}') missing in zh`)
  if (!en.has(key)) problems.push(`t('${key}') missing in en`)
}
for (const key of zh) if (!en.has(key)) problems.push(`zh key '${key}' missing in en`)
for (const key of en) if (!zh.has(key)) problems.push(`en key '${key}' missing in zh`)
for (const key of zh) if (!used.has(key) && !key.startsWith('meta.') && !INDIRECT.has(key)) problems.push(`key '${key}' is never used (zh)`)
for (const key of en) if (!used.has(key) && !key.startsWith('meta.') && !INDIRECT.has(key)) problems.push(`key '${key}' is never used (en)`)

// stylesheet: locate the injected CSS constant and referenced class names
const cssStart = source.indexOf('const CSS = `')
const cssEnd = source.indexOf('\n`', cssStart)
const css = source.slice(cssStart + 'const CSS = `'.length, cssEnd)
for (const name of ['ofm_root', 'ofm_hero', 'ofm_tab', 'ofm_nav', 'ofm_page', 'ofm_card', 'ofm_gitem', 'ofm_switch', 'ofm_pill', 'ofm_btn', 'ofm_input', 'ofm_note', 'ofm_callout']) {
  if (!css.includes('.' + name)) problems.push(`stylesheet missing .${name}`)
}
// classes emitted by the lite shell / gateway / groups page must exist in CSS
const probeClasses = []
const code = source.slice(0, cssStart) + source.slice(cssEnd)
for (const m of code.matchAll(/className:\s*(?:'|\")ofm_([A-Za-z0-9_]+)/g)) probeClasses.push('ofm_' + m[1])
for (const cls of new Set(probeClasses)) {
  if (!css.includes('.' + cls)) problems.push(`class emitted but not in stylesheet: .${cls}`)
}

if (problems.length > 0) {
  console.error('client-lint: ' + problems.length + ' problem(s)')
  for (const p of problems) console.error(' - ' + p)
  process.exit(1)
}
console.log('client-lint: ok —', zh.size, 'keys, classes checked')
