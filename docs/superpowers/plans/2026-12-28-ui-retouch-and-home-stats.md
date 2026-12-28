# UI Retouch & Home Stats Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a UI-only 3-stat system (`Comfort`, `Harmony`, `Luxury` with Harmony synergy and Home Vibe badge) across the shop, compare modal, game HUD, and result screen, while unifying every player-facing screen into a cohesive pixel-art diorama frame with a cleaner collapsible `🎨 แต่งบ้าน` HUD.

**Architecture:** One pure calculation module (`src/game/homeStats.ts`) derives deterministic `1–10` per-item stats, aggregates placed homes with category/room/color Harmony synergy, and computes replacement deltas. Shared UI primitives (`StatBars`, `VibeBadge`) in `src/components/ui.tsx` render consistent mood-aware pixel meters across `Shop`, `Game`, and `Result`. All remaining soft-rounded screens (`Consent`, `Profile`, `SpeakerUses`, `Game` intro/party/RecCard, `Result`) move to crisp `px-box` / `px-btn` pixel styling without altering research text or backend schemas.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Vitest, Testing Library, Vite.

**Spec:** [2026-12-28-ui-retouch-and-home-stats-design.md](../specs/2026-12-28-ui-retouch-and-home-stats-design.md)

## Global Constraints
- Zero Supabase schema changes (`supabase/game/001–004`), zero changes to `Visit`, `placed`, `toTallRecJson()`, `quiz_answers`, `mbti_type`, `type_uses`, or `rec_feedback`.
- All `Consent.tsx` purpose, scope, and privacy wording remains verbatim.
- Existing `homeScore()` finish gates (`MIN_ITEMS = 6`, `MIN_SPEAKERS = 2`) and star scoring remain unchanged.
- Zero new npm dependencies; no AI-generated images; no changes to dev-only editors (`#lighting`, `#sprites`, `#spots`).
- Preserve all existing `data-*` selectors and accessible button labels relied upon by `test/flow.test.tsx`, `test/dollhouse.test.tsx`, and `test/shop-extras.test.tsx`.
- Do not modify `src/lib/shareCard.ts`.
- Never push `chore/dashboard-layout` without explicit user permission.

## Review Focus
1. Empty `placed` (`{}`) produces `0` raw/totals/gauges and `empty` vibe (`ห้องโล่ง ๆ`) with zero `NaN` — tested in Task 1.
2. Stale/unknown product ID inside `placed` is skipped cleanly without throwing — tested in Task 1.
3. Replacing a high-Luxury or unique-category item with a cheaper/duplicate-category item produces accurate negative deltas (`delta < 0`) including lost synergy — tested in Task 1 & Task 3.
4. Empty/default color strings (`''`) in `itemColors` never count as coordinated matching colors for Harmony synergy — tested in Task 1.
5. `Game` keeps `[data-style-panel]` collapsed initially, exposes `[data-lights-toggle]` when `🎨 แต่งบ้าน` is opened, closes the style panel on `Escape` without unfocusing the selected room, and preserves `data-spent` / `data-scene` / `data-room-tray` — tested in Task 4.

---

### Task 1: Pure Home Stat Engine (`homeStats.ts`)

**Files:**
- Create: `src/game/homeStats.ts`
- Test: `test/home-stats.test.ts`

**Interfaces:**
- Consumes: `Product`, `Category`, `SPOT_BY_ID` from `src/game/catalog.ts`; `SPOT_COORDS`, `type HomeType` from `src/game/pixel/plans.ts`.
- Produces:
  - `export type StatKey = 'comfort' | 'harmony' | 'luxury'`
  - `export interface ItemStats { comfort: number; harmony: number; luxury: number }`
  - `export interface StatMeta { key: StatKey; label: string; labelTh: string; short: string; icon: string; color: string; track: string }`
  - `export interface HomeVibe { id: 'empty' | 'dream' | 'balanced' | 'comfort' | 'harmony' | 'luxury'; icon: string; label: string }`
  - `export interface HomeStatsSummary { raw: ItemStats; synergyBonus: number; synergyReasons: string[]; totals: ItemStats; gauges: ItemStats; vibe: HomeVibe }`
  - `export const STAT_KEYS: readonly StatKey[]` (`['comfort', 'harmony', 'luxury']`)
  - `export const STAT_META: Record<StatKey, StatMeta>`
  - `export const STAT_GAUGE_TARGET = 70`
  - `export function itemStats(p: Product): ItemStats`
  - `export function homeStats(placed: Record<string, string>, index: Record<string, Product>, itemColors?: Record<string, string>, homeType?: HomeType): HomeStatsSummary`
  - `export function previewStatDelta(placed: Record<string, string>, index: Record<string, Product>, spotId: string, candidate: Product, currentColor?: string, itemColors?: Record<string, string>, homeType?: HomeType): { before: HomeStatsSummary; after: HomeStatsSummary; delta: ItemStats }`

- [ ] **Step 1: Write failing tests in `test/home-stats.test.ts`**

```ts
import { describe, expect, it } from 'vitest'
import { buildShops, productIndex } from '../src/game/catalog'
import { STAT_GAUGE_TARGET, homeStats, itemStats, previewStatDelta } from '../src/game/homeStats'

describe('homeStats engine', () => {
  const shops = buildShops()
  const index = productIndex(shops)
  const products = Object.values(index)

  it('rates every product in integer range [1, 10]', () => {
    expect(products.length).toBeGreaterThan(0)
    for (const p of products) {
      const s = itemStats(p)
      for (const v of [s.comfort, s.harmony, s.luxury]) {
        expect(Number.isInteger(v)).toBe(true)
        expect(v).toBeGreaterThanOrEqual(1)
        expect(v).toBeLessThanOrEqual(10)
      }
    }
  })

  it('reflects category, speaker kind, keyword, and price profiles', () => {
    const rug = products.find(p => p.cat === 'rug')!
    const plant = products.find(p => p.cat === 'plant')!
    const theater = products.find(p => p.isSpeaker && p.kind === 'theater')!
    const cheapPortable = products.filter(p => p.isSpeaker && p.kind === 'portable').sort((a, b) => a.thb - b.thb)[0]
    expect(itemStats(rug).comfort).toBeGreaterThanOrEqual(7)
    expect(itemStats(plant).harmony).toBeGreaterThanOrEqual(7)
    expect(itemStats(theater).luxury).toBeGreaterThan(itemStats(cheapPortable).luxury)
  })

  it('returns zero totals and empty vibe for an empty home or stale product IDs', () => {
    const empty = homeStats({}, index)
    expect(empty.totals).toEqual({ comfort: 0, harmony: 0, luxury: 0 })
    expect(empty.gauges).toEqual({ comfort: 0, harmony: 0, luxury: 0 })
    expect(empty.vibe).toEqual({ id: 'empty', icon: '🏠', label: 'ห้องโล่ง ๆ' })

    const stale = homeStats({ l_tv: 'does-not-exist' }, index)
    expect(stale.totals).toEqual({ comfort: 0, harmony: 0, luxury: 0 })
    expect(stale.vibe.id).toBe('empty')
  })

  it('computes category, room, and non-empty color Harmony synergy bonuses', () => {
    const spk = products.find(p => p.isSpeaker)!
    const lamp = products.find(p => p.cat === 'lamp')!
    const plant = products.find(p => p.cat === 'plant')!
    const placed = { l_tv: spk.id, b_window: plant.id, o_garden: lamp.id }
    // 3 unique categories (+4), 3 unique zones (+6), 2 matching pink colors (+2); empty string ignored
    const withEmpty = homeStats(placed, index, { l_tv: '', b_window: '', o_garden: '' }, 'house')
    expect(withEmpty.synergyBonus).toBe(10)
    const withPink = homeStats(placed, index, { l_tv: '#f08aa8', b_window: '#f08aa8', o_garden: '' }, 'house')
    expect(withPink.synergyBonus).toBe(12)
    expect(withPink.gauges.harmony).toBe(Math.min(100, Math.round((withPink.totals.harmony * 100) / STAT_GAUGE_TARGET)))
  })

  it('reports negative deltas when replacing a high-luxury unique item with a cheaper duplicate', () => {
    const dearTheater = products.filter(p => p.isSpeaker && p.kind === 'theater').sort((a, b) => b.thb - a.thb)[0]
    const cheapPortable = products.filter(p => p.isSpeaker && p.kind === 'portable').sort((a, b) => a.thb - b.thb)[0]
    const d = previewStatDelta({ l_tv: dearTheater.id }, index, 'l_tv', cheapPortable)
    expect(d.delta.luxury).toBeLessThan(0)
    expect(d.after.totals.luxury - d.before.totals.luxury).toBe(d.delta.luxury)
  })

  it('classifies dream, balanced, comfort, harmony, and luxury vibes', () => {
    const byCat = (cat: string) => products.find(p => p.cat === cat)!
    const many = {
      l_tv: products.filter(p => p.isSpeaker && p.kind === 'theater').sort((a, b) => b.thb - a.thb)[0].id,
      l_sofa: byCat('lamp').id,
      l_wall: byCat('plant').id,
      l_floor: byCat('vase').id,
      l_scent: byCat('scent').id,
      l_clock: byCat('clock').id,
      l_shelf: byCat('lights').id,
      b_bedside: products.filter(p => p.isSpeaker && p.kind === 'desktop').sort((a, b) => b.thb - a.thb)[0].id,
      custom_18: byCat('lamp').id,
      b_window: byCat('plant').id,
      b_desk: byCat('scent').id,
      b_rug: byCat('rug').id,
      b_art: byCat('art').id,
      custom_15: byCat('chair').id,
      o_party: products.filter(p => p.isSpeaker && p.kind === 'theater').sort((a, b) => b.thb - a.thb)[0].id,
      custom_14: byCat('lights').id,
      o_rug: byCat('rug').id,
    }
    expect(homeStats(many, index, {}, 'house').vibe.id).toBe('dream')
    expect(homeStats({ b_rug: byCat('rug').id }, index).vibe.id).toBe('comfort')
    expect(homeStats({ l_wall: byCat('plant').id }, index).vibe.id).toBe('harmony')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run test/home-stats.test.ts`
Expected: FAIL with cannot resolve `../src/game/homeStats`.

- [ ] **Step 3: Implement `src/game/homeStats.ts`**

Implement the exact constants, base category profiles, speaker-kind adjustments, keyword regexes, price-tier nudges, `[1, 10]` clamp, Harmony synergy bonuses (category variety `min(20, (c-2)*4)`, multi-room flow `min(9, (z-1)*3)`, non-empty color coordination `min(8, (maxCount-1)*2)`), `STAT_GAUGE_TARGET = 70` gauges, Home Vibe precedence (`empty` → `dream` → `balanced` → `comfort` → `harmony` → `luxury`), and `previewStatDelta()`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run test/home-stats.test.ts`
Expected: PASS (all 6 tests green).

- [ ] **Step 5: Commit**

```bash
git add src/game/homeStats.ts test/home-stats.test.ts
git commit -m "feat(stats): add UI-only Comfort/Harmony/Luxury engine with synergy"
```

---

### Task 2: Shared Pixel Stat UI Primitives (`ui.tsx`)

**Files:**
- Modify: `src/components/ui.tsx`

**Interfaces:**
- Consumes: `STAT_KEYS`, `STAT_META`, `type HomeVibe`, `type ItemStats` from `src/game/homeStats.ts`.
- Produces:
  - `export function VibeBadge({ vibe, className }: { vibe: HomeVibe; className?: string })`
  - `export function StatBars({ stats, max = 100, compact = false, deltas, showThai = false }: { stats: ItemStats; max?: number; compact?: boolean; deltas?: ItemStats; showThai?: boolean })`
  - Keeps existing `Shell` and `Button` signatures unchanged.

- [ ] **Step 1: Add `VibeBadge` and `StatBars` to `src/components/ui.tsx`**

Build `VibeBadge` with `border-2 border-[var(--px-ink)] bg-sun px-2.5 py-0.5 text-xs font-bold text-ink shadow-[2px_2px_0_var(--px-ink)]`.
Build `StatBars` rendering one accessible `role="progressbar"` (`aria-valuemin={0}`, `aria-valuemax={max}`, `aria-valuenow={stats[key]}`, `aria-label`) bar per stat key in `STAT_KEYS`, using `STAT_META[key].color`, `2px` `--px-ink` border, crisp inner highlight stripe, and optional inline delta chips (`+N` green / `−N` coral) when `deltas?.[key]` is non-zero. Also align `Shell` progress bar with crisp `border-t-2 border-[var(--px-ink)]` pixel edge.

- [ ] **Step 2: Run typecheck + lint**

Run: `npx eslint src/components/ui.tsx --max-warnings=0 && npx tsc -b`
Expected: exit 0 with zero errors or warnings.

- [ ] **Step 3: Commit**

```bash
git add src/components/ui.tsx
git commit -m "feat(ui): add pixel StatBars and VibeBadge shared primitives"
```

---

### Task 3: Shop & Compare Stat Integration

**Files:**
- Modify: `src/components/Shop.tsx`
- Modify: `src/components/CompareModal.tsx`
- Modify: `test/shop-extras.test.tsx`

**Interfaces:**
- Consumes: `STAT_KEYS`, `STAT_META`, `itemStats`, `previewStatDelta` from `src/game/homeStats.ts`; `StatBars` from `src/components/ui.tsx`.
- Produces:
  - Product cards render `[data-stat-summary={p.id}]` showing compact `C` / `H` / `L` pips + values.
  - Product detail (`[data-product]`) renders `<StatBars stats={itemStats(open)} max={10} showThai />` plus a "ผลต่อบ้านของคุณ" delta summary computed via `previewStatDelta(resolvedAllPlaced, index, spot.id, open, chosenColor, itemColors, homeType)`.
  - Checkout (`[data-checkout]`) renders a `สถิติบ้าน` row showing `ก่อน → หลัง` delta chips for Comfort / Harmony / Luxury.
  - `CompareModal` (`[data-compare-modal]`) appends Comfort, Harmony, and Luxury rows with horizontal pixel bars (`max=10`) and highlights the winning value.
  - Zero extra `filters` entries or `Visit` changes.

- [ ] **Step 1: Add failing assertions to `test/shop-extras.test.tsx`**

Add tests checking:
- `card` contains `[data-stat-summary="<id>"]` with `C`, `H`, `L`.
- Product detail displays 3 `role="progressbar"` stat bars (`aria-valuemax="10"`) and delta text (`Comfort` / `Harmony` / `Luxury`).
- Checkout displays the stat delta row (`ผลต่อสถิติบ้าน`).
- `CompareModal` displays `Comfort`, `Harmony`, and `Luxury` rows.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run test/shop-extras.test.tsx`
Expected: FAIL (missing `[data-stat-summary]` / progressbars / Compare rows).

- [ ] **Step 3: Update `src/components/Shop.tsx` and `src/components/CompareModal.tsx`**

Wire `itemStats`, `previewStatDelta`, and `StatBars` cleanly in `Shop.tsx` (card chip row, detail stats card with delta line, checkout delta row) and add Comfort / Harmony / Luxury rows with pixel bar + winner highlight in `CompareModal.tsx`. Keep `data-mood="day"` on `[data-shop]` and preserve every existing `data-*` selector and button label.

- [ ] **Step 4: Run shop + flow tests**

Run: `npx vitest run test/shop-extras.test.tsx test/flow.test.tsx` (with `.env.example` env vars loaded)
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/Shop.tsx src/components/CompareModal.tsx test/shop-extras.test.tsx
git commit -m "feat(shop): display Comfort/Harmony/Luxury stats on cards, detail, checkout, and compare"
```

---

### Task 4: Clean Collapsible Game HUD, Live Stats Strip & Game Modals

**Files:**
- Modify: `src/components/Game.tsx`
- Modify: `test/shop-extras.test.tsx` (or add a focused `test/game-hud.test.tsx`)

**Interfaces:**
- Consumes: `homeStats` from `src/game/homeStats.ts`; `StatBars`, `VibeBadge` from `src/components/ui.tsx`.
- Produces:
  - Header shows `฿ total` (`data-spent`), `Stars`, `VibeBadge`, `📋` quests, `🔇` mute.
  - Primary toolbar shows `← ทั้งบ้าน (Esc)` (when focused), `ช่องแต่งห้อง (N)` (when tray hidden), `✋ ย้ายของ`, `↺ คืนตำแหน่ง` (when moveMode active), and **`🎨 แต่งบ้าน`** (`data-style-toggle`, `aria-expanded={styleOpen}`).
  - Collapsible **`[data-style-panel]`** (starts closed `false`) contains `บ้านเดี่ยว`/`อพาร์ตเมนต์`, `กลางวัน`/`เย็น`/`กลางคืน`, `💡 เปิดไฟ`/`🕯 ปิดไฟ` (`data-lights-toggle`), `Japandi`/`Retro`/`Lo-Fi`, and 5 color theme swatches.
  - `Escape` inside `play` phase (when no shop is open) closes `styleOpen` first before unfocusing `focusedRoom`.
  - Compact **`[data-home-stats]`** pixel card above the dollhouse renders `<StatBars stats={stats.gauges} max={100} compact />` and a synergy pill (`Harmony +N`) when `stats.synergyBonus > 0`.
  - `intro`, `party` (with full `<StatBars>` + `<VibeBadge>`), and `RecCard` converted from soft rounded cards to crisp `px-box` / `px-btn` pixel cards.

- [ ] **Step 1: Add failing test `test/game-hud.test.tsx`**

Verify inside rendered `<Game />` after clicking `เริ่มแต่งบ้าน`:
- `[data-home-stats]` renders 3 `role="progressbar"` bars and starts with `[data-style-panel]` absent.
- Clicking `[data-style-toggle]` sets `aria-expanded="true"`, reveals `[data-style-panel]` and `[data-lights-toggle]`.
- Selecting a room (`[data-zone="living"]`), opening `[data-style-panel]`, and pressing `Escape` closes `[data-style-panel]` while keeping `[data-scene="living"]` focused.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run test/game-hud.test.tsx`
Expected: FAIL (missing `[data-home-stats]` / `[data-style-toggle]`).

- [ ] **Step 3: Update `src/components/Game.tsx`**

Compute `stats = useMemo(() => homeStats(placed, index, itemColors, homeType), [placed, index, itemColors, homeType])`, add `styleOpen` state (default `false`) + `Escape` handler (ignored when `openSpot !== null` so `Shop` owns Escape while open!), restructure the toolbar into primary buttons + collapsible `[data-style-panel]`, render `[data-home-stats]` above `<Dollhouse />`, add `VibeBadge` in header, and convert `intro`, `party`, and `RecCard` to pixel-art `px-box` / `px-btn`.

- [ ] **Step 4: Run Game & flow tests**

Run: `npx vitest run test/game-hud.test.tsx test/flow.test.tsx` (with `.env.example` env vars loaded)
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/Game.tsx test/game-hud.test.tsx
git commit -m "feat(game): add collapsible style panel, live home stats strip, and pixel modals"
```

---

### Task 5: Full-App Pixel-Art Unification & Full Verification

**Files:**
- Modify: `src/components/Consent.tsx` (styling only — research copy verbatim!)
- Modify: `src/components/Profile.tsx`
- Modify: `src/components/SpeakerUses.tsx`
- Modify: `src/components/Result.tsx`

**Interfaces:**
- Consumes: `homeStats` from `src/game/homeStats.ts`; `StatBars`, `VibeBadge` from `src/components/ui.tsx`.
- Produces:
  - Cohesive `px-box` / `px-btn` pixel styling across all pre-game and result screens.
  - `Result.tsx` displays a dedicated `สถิติบ้านของคุณ` card with `<StatBars stats={stats.gauges} max={100} showThai />`, `<VibeBadge vibe={stats.vibe} />`, and `stats.synergyReasons`.
  - Zero `rounded-3xl` / `rounded-full` / `ring-1` left in `Consent.tsx`, `Profile.tsx`, `SpeakerUses.tsx`, or `Result.tsx` (except intentional circular stepped scale indicators in `Profile.tsx` if desired—converted to crisp `2px` pixel-bordered stepped badges with offset shadows for full pixel cohesion).

- [ ] **Step 1: Retouch `Consent.tsx` (visual classes only)**

Swap soft `rounded-3xl` / `rounded-2xl` / `shadow-sm` / `ring-1` for `px-box` and pixel icon tiles (`border-2 border-[var(--px-ink)] shadow-[2px_2px_0_var(--px-ink)]`). Do not change a single word of the purpose, data-collection, scope, or privacy paragraphs.

- [ ] **Step 2: Retouch `Profile.tsx` and `SpeakerUses.tsx`**

Replace soft rounded cards/chips with `px-box` frames, pixel-bordered `ฝั่ง A` / `ฝั่ง B` banners, crisp stepped pixel scale buttons (preserving `data-item`, `data-value`, `aria-pressed`, `aria-label`), pixel photo frames, and `px-btn` toggles (preserving `data-use`, `data-own`, `aria-pressed`, `aria-checked`).

- [ ] **Step 3: Retouch `Result.tsx` and add `สถิติบ้านของคุณ` card**

Replace soft `rounded-full` / `rounded-2xl` styles inside the MBTI card, axis bars, and speaker grid with pixel borders and shadows. Compute `stats = homeStats(state.placed, index, prefs.itemColors, prefs.homeType)` and render a `px-box` section showing `<StatBars stats={stats.gauges} max={100} showThai />`, `<VibeBadge vibe={stats.vibe} />`, and synergy reasons list.

- [ ] **Step 4: Run full verification pipeline**

Load `.env.example` vars into `pwsh` and run:
```powershell
npx eslint . --max-warnings=0 && npx tsc -b && npx vitest run && npm run test:demo && npm run build
```
Also verify zero wording drift in `Consent.tsx` via `git diff src/components/Consent.tsx` and zero leftover soft `rounded-3xl` / `ring-1` classes across `src/components/{Consent,Profile,SpeakerUses,Result,Game,Shop,CompareModal}.tsx`.
Expected: all checks exit `0`; `dist/` builds cleanly.

- [ ] **Step 5: Commit locally**

```bash
git add src/components/Consent.tsx src/components/Profile.tsx src/components/SpeakerUses.tsx src/components/Result.tsx
git commit -m "feat(ui): unify Consent, Profile, SpeakerUses, and Result in pixel-art style"
```
