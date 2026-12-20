// Find openly licensed real photos for the speakers that still show a drawing, using Openverse
// (https://openverse.org), then download only the ones a person has checked.
//
// Run on your own computer, from the repo folder:
//   1) find:  npx tsx scripts/openverse-photos.ts find
//      → writes photo-candidates.csv (up to 3 candidates per speaker). Open it, look at each image_url,
//        and put y in the "approve" column only when the photo shows exactly that model.
//   2) fetch: npx tsx scripts/openverse-photos.ts fetch
//      → downloads the approved photos to src/assets/products/<ID>.<ext> and adds their credits to
//        src/assets/products/credits.ts. Then run npm test and open a pull request.
//
// Optional, for a higher request limit: register a free Openverse API app (see the Openverse API docs, "Register")
// and set its id and secret as environment variables before running. Keep them on your computer; never commit them.
//   OPENVERSE_CLIENT_ID=...  OPENVERSE_CLIENT_SECRET=...
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { REAL_SPEAKERS } from '../src/game/products'
import { COMMONS_PHOTOS } from '../src/assets/products/commons'

const API = 'https://api.openverse.org/v1'
const DIR = join(import.meta.dirname, '..', 'src', 'assets', 'products')
const CSV = join(import.meta.dirname, '..', 'photo-candidates.csv')
const CREDITS = join(DIR, 'credits.ts')
const LICENSES = 'by,by-sa,cc0,pdm'
const COLS = ['approve', 'id', 'brand', 'model', 'kind', 'title', 'creator', 'license', 'landing_url', 'image_url'] as const
type Row = Record<(typeof COLS)[number], string>

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = [], cell = '', q = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++ } else if (ch === '"') q = false; else cell += ch
    } else if (ch === '"') q = true
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell); rows.push(row); row = []; cell = ''
    } else cell += ch
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  return rows.filter(r => r.some(c => c.trim()))
}

async function token(): Promise<string | undefined> {
  const id = process.env.OPENVERSE_CLIENT_ID, secret = process.env.OPENVERSE_CLIENT_SECRET
  if (!id || !secret) return undefined
  const res = await fetch(`${API}/auth_tokens/token/`, {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: id, client_secret: secret, grant_type: 'client_credentials' }),
  })
  if (!res.ok) throw new Error(`Openverse sign-in failed (${res.status}). Check OPENVERSE_CLIENT_ID / OPENVERSE_CLIENT_SECRET.`)
  return ((await res.json()) as { access_token: string }).access_token
}

/** Product ids that already have a photo: a file in src/assets/products/ or a Commons entry. */
function withPhoto(): Set<string> {
  const files = existsSync(DIR) ? readdirSync(DIR).filter(f => /\.(jpe?g|png|webp|avif)$/i.test(f)) : []
  return new Set([...files.map(f => f.replace(/\.[a-z]+$/i, '').toUpperCase()), ...Object.keys(COMMONS_PHOTOS)])
}

/** The model name, e.g. "Flip 6", must appear as whole words in the photo title ("flip 6" or "flip6"), not just its parts. */
const norm = (x: string) => ` ${x.replace(/\(.*?\)/g, ' ').toLowerCase().replace(/[^a-z0-9+]+/g, ' ').trim()} `
const matches = (title: string, model: string) => {
  const t = norm(title), m = norm(model).trim()
  return m.length > 1 && (t.includes(` ${m} `) || t.includes(` ${m.replace(/ /g, '')} `))
}

async function find() {
  const auth = await token()
  const have = withPhoto()
  const todo = REAL_SPEAKERS.filter(s => !have.has(s.id))
  console.log(`${todo.length} speakers have no photo yet${auth ? '' : ' (no API key: the free limit is small, so this may stop early)'}.`)
  const out: Row[] = []
  for (const [i, s] of todo.entries()) {
    const q = `${s.brand} ${s.model.replace(/\(.*?\)/g, '').trim()}`
    const url = `${API}/images/?q=${encodeURIComponent(q)}&license=${LICENSES}&page_size=20`
    const res = await fetch(url, { headers: auth ? { authorization: `Bearer ${auth}` } : {} })
    if (res.status === 429) { console.log(`Openverse limit reached after ${i} speakers. Run again later, or add an API key.`); break }
    if (!res.ok) { console.log(`${s.id}: search failed (${res.status})`); continue }
    const data = (await res.json()) as { results: { title?: string; creator?: string; license: string; license_version?: string; foreign_landing_url?: string; url: string }[] }
    const hits = data.results.filter(r => r.title && matches(r.title, s.model) && norm(r.title).includes(norm(s.brand.split(' ')[0]).trim())).slice(0, 3)
    for (const r of hits) out.push({
      approve: '', id: s.id, brand: s.brand, model: s.model, kind: s.kind, title: r.title ?? '', creator: r.creator ?? '',
      license: `${r.license === 'cc0' || r.license === 'pdm' ? r.license.toUpperCase() : `CC ${r.license.toUpperCase()}`}${r.license_version && r.license !== 'pdm' && r.license !== 'cc0' ? ` ${r.license_version}` : ''}`,
      landing_url: r.foreign_landing_url ?? '', image_url: r.url,
    })
    console.log(`${String(i + 1).padStart(3)}/${todo.length} ${s.id}: ${hits.length} candidate(s)`)
    await sleep(auth ? 400 : 1500)
  }
  writeFileSync(CSV, [COLS.join(','), ...out.map(r => COLS.map(c => esc(r[c])).join(','))].join('\n') + '\n')
  console.log(`Wrote ${out.length} candidates to photo-candidates.csv. Put y in "approve" only for photos of the exact model.`)
}

async function fetchApproved() {
  if (!existsSync(CSV)) throw new Error('photo-candidates.csv not found. Run "find" first.')
  const [head, ...lines] = parseCsv(readFileSync(CSV, 'utf8'))
  const rows = lines.map(l => Object.fromEntries(head.map((h, i) => [h, l[i] ?? ''])) as Row).filter(r => /^y(es)?$/i.test(r.approve.trim()))
  const ids = new Set(REAL_SPEAKERS.map(s => s.id))
  let credits = readFileSync(CREDITS, 'utf8')
  const done = new Set<string>()
  for (const r of rows) {
    if (done.has(r.id)) { console.log(`${r.id}: more than one approved photo, kept the first`); continue }
    if (!ids.has(r.id)) { console.log(`${r.id}: not a speaker in the catalog, skipped`); continue }
    if (!/^(CC0|PDM|CC BY|CC BY-SA)( [\d.]+)?$/.test(r.license)) { console.log(`${r.id}: licence ${r.license} is not allowed, skipped`); continue }
    if (!r.image_url.startsWith('https://')) { console.log(`${r.id}: image address is not https, skipped`); continue }
    const res = await fetch(r.image_url)
    const type = res.headers.get('content-type') ?? ''
    const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : type.includes('jpeg') || type.includes('jpg') ? 'jpg' : ''
    const buf = Buffer.from(await res.arrayBuffer())
    if (!res.ok || !ext || buf.length > 5_000_000) { console.log(`${r.id}: download failed or not a usable image (${res.status}, ${type}, ${buf.length} bytes)`); continue }
    writeFileSync(join(DIR, `${r.id}.${ext}`), buf)
    const entry = `  '${r.id}': { author: ${JSON.stringify(r.creator || 'unknown')}, license: ${JSON.stringify(r.license)}, source: ${JSON.stringify(r.landing_url || r.image_url)} },\n`
    credits = credits.includes(`'${r.id}':`) ? credits : credits.replace(/export const PHOTO_CREDITS: Record<string, PhotoCredit> = \{\n?/, m => `${m.endsWith('\n') ? m : m + '\n'}${entry}`)
    done.add(r.id)
    console.log(`${r.id}: saved ${r.id}.${ext} (${r.license}, ${r.creator})`)
  }
  writeFileSync(CREDITS, credits)
  console.log(`Added ${done.size} photo(s). Next: npm test, then open a pull request.`)
}

const mode = process.argv[2]
if (mode === 'find') await find()
else if (mode === 'fetch') await fetchApproved()
else console.log('Usage: npx tsx scripts/openverse-photos.ts find | fetch')
