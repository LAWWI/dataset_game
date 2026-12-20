// Turns vitest JUnit XML files into a Markdown table for the GitHub Actions job summary.
// Usage: node scripts/test-summary.mjs test-results/junit.xml [more.xml] >> "$GITHUB_STEP_SUMMARY"
import { readFileSync, existsSync } from 'node:fs'

const unescape = s => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const rows = []
for (const file of process.argv.slice(2)) {
  if (!existsSync(file)) { rows.push({ file, name: '(no results file — the test step did not run)', status: '⚠️' }); continue }
  const xml = readFileSync(file, 'utf8')
  for (const m of xml.matchAll(/<testcase\b([^>]*?)(\/>|>([\s\S]*?)<\/testcase>)/g)) {
    const attr = k => unescape((m[1].match(new RegExp(`(?:^|\\s)${k}="([^"]*)"`)) ?? [])[1] ?? '')
    const body = m[3] ?? ''
    const status = /<failure|<error/.test(body) ? '❌ failed' : /<skipped/.test(body) ? '⏭️ skipped' : '✅ passed'
    rows.push({ file: attr('classname'), name: attr('name'), time: attr('time'), status })
  }
}
const passed = rows.filter(r => r.status.startsWith('✅')).length
const failed = rows.filter(r => r.status.startsWith('❌')).length
const skipped = rows.filter(r => r.status.startsWith('⏭️')).length
console.log(`## Test results: ${failed ? '❌' : '✅'} ${passed} passed, ${failed} failed, ${skipped} skipped\n`)
console.log('| Result | File | Test | Time (s) |\n|---|---|---|---|')
for (const r of rows) console.log(`| ${r.status} | ${r.file} | ${r.name.replace(/\|/g, '\\|')} | ${r.time ?? ''} |`)
