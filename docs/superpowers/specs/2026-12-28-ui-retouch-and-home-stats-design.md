# UI Retouch & Home Stats Design Spec

- **Date:** 2026-12-28
- **Branch:** `chore/dashboard-layout` (local only)
- **Repository:** `KongFORK-features`
- **Status:** Draft for user review

## 1. Goals & Non-Goals

### Goals
1. **Multi-stat Home System (UI-only):** Give every product in Verdict Mall three deterministic stats—**Comfort** (ความสบาย), **Harmony** (ความกลมกลืน), and **Luxury** (ความหรูหรา)—rated `1–10`. Aggregate placed items (with a Harmony synergy bonus and Home Vibe badge) across the Game HUD, Verdict Mall cards/detail/checkout, Compare modal, Party screen, and Result screen.
2. **Cohesive Pixel-Art UI Retouch:** Unify all player-facing screens (`Consent`, `Profile`, `SpeakerUses`, `Game` intro/HUD/party/recommendation modal, `Shop`, `CompareModal`, and `Result`) under one warm pixel-art diorama visual language (`2px` ink borders, hard offset shadows, `px-box` / `px-btn` / `px-group` tokens).
3. **Cleaner Game HUD:** Group secondary home/theme/lighting controls (`บ้านเดี่ยว`/`อพาร์ตเมนต์`, `กลางวัน`/`เย็น`/`กลางคืน`, `เปิดไฟ`/`ปิดไฟ`, `Japandi`/`Retro`/`Lo-Fi`, and 5 color swatches) inside a compact collapsible `🎨 แต่งบ้าน` panel so the dollhouse and 3 live home stat gauges take center stage.

### Non-Goals / Hard Constraints
- Zero Supabase schema changes (`supabase/game/001–004`), zero changes to `Visit`, `placed`, `toTallRecJson()`, `quiz_answers`, `mbti_type`, `type_uses`, or `rec_feedback`.
- All `Consent.tsx` purpose, scope, and privacy wording remains verbatim.
- Existing `homeScore()` finish gates (`MIN_ITEMS = 6`, `MIN_SPEAKERS = 2`) and star scoring remain unchanged.
- Zero new npm dependencies; no AI-generated images; no changes to dev-only editors (`#lighting`, `#sprites`, `#spots`).
- Preserve all existing `data-*` selectors and accessible button labels relied upon by `test/flow.test.tsx`, `test/dollhouse.test.tsx`, and `test/shop-extras.test.tsx`.
- Do not modify `shareCard.ts` PNG export layout in this scope.
- Never push `chore/dashboard-layout` without explicit user permission.

## 2. Stat Engine (`src/game/homeStats.ts`)

### Types
```ts
export type StatKey = 'comfort' | 'harmony' | 'luxury'

export interface ItemStats {
  comfort: number
  harmony: number
  luxury: number
}

export interface StatMeta {
  key: StatKey
  label: string
  labelTh: string
  short: string
  icon: string
  color: string
  track: string
}

export interface HomeVibe {
  id: 'empty' | 'dream' | 'balanced' | 'comfort' | 'harmony' | 'luxury'
  icon: string
  label: string
}

export interface HomeStatsSummary {
  raw: ItemStats
  synergyBonus: number
  synergyReasons: string[]
  totals: ItemStats
  /** Normalized 0..100 display gauges for HUD/Result meters. */
  gauges: ItemStats
  vibe: HomeVibe
}
```

### Stat Metadata
- `comfort`: `Comfort` / `ความสบาย` / `C` / `🛋` / `#ff8c42` (warm amber-coral)
- `harmony`: `Harmony` / `ความกลมกลืน` / `H` / `🌿` / `#2fbf9b` (mint-sage)
- `luxury`: `Luxury` / `ความหรูหรา` / `L` / `✨` / `#6c46a6` (royal plum-violet)

### `itemStats(p: Product): ItemStats`
Pure deterministic calculation with zero mutation of `Product` or `catalog.ts`:

1. **Category base profile (`base`):**
   - `rug`: `{ comfort: 7, harmony: 5, luxury: 3 }`
   - `chair`: `{ comfort: 7, harmony: 4, luxury: 4 }`
   - `lamp`: `{ comfort: 6, harmony: 5, luxury: 4 }`
   - `scent`: `{ comfort: 6, harmony: 6, luxury: 4 }`
   - `plant`: `{ comfort: 4, harmony: 7, luxury: 2 }`
   - `vase`: `{ comfort: 3, harmony: 6, luxury: 5 }`
   - `art`: `{ comfort: 3, harmony: 6, luxury: 5 }`
   - `clock`: `{ comfort: 3, harmony: 6, luxury: 4 }`
   - `lights`: `{ comfort: 5, harmony: 6, luxury: 4 }`
   - `speaker`: `{ comfort: 4, harmony: 4, luxury: 5 }`
2. **Speaker kind adjustment (when `p.isSpeaker`):**
   - `portable`: `{ comfort: +1, harmony: 0, luxury: -1 }`
   - `desktop`: `{ comfort: 0, harmony: +1, luxury: +1 }`
   - `theater`: `{ comfort: +1, harmony: -1, luxury: +3 }`
3. **Keyword nudges (checked case-insensitively on `name + blurb + specs.join(' ')`):**
   - Comfort (`+1` if any match): `นุ่ม|สบาย|ขนยาว|อุ่น|แสงวอร์ม|ผ่อนคลาย|หมอน|เบาะ|โซลาร์|นอน|warm|cozy|soft|ambient`
   - Harmony (`+1` if any match): `ธรรมชาติ|ไม้|หวาย|เซรามิก|ดินเผา|เงียบ|เรียบ|ญี่ปุ่น|ดูแลง่าย|ทน|natural|wood|ceramic|minimal|calm|silent|e-ink`
   - Luxury (`+1` if any match): `ดีไซน์|ทำมือ|เป่ามือ|พรีเมียม|หรู|โลหะ|อะลูมิเนียม|เหล็กหล่อ|คริสตัล|ทอง|โปร|อัจฉริยะ|design|pro|hi-fi|studio|smart|brass|leather|dolby|atmos|airplay`
4. **Price tier nudge (Thai Baht `p.thb`):**
   - `<= 500`: `{ comfort: 0, harmony: 0, luxury: 0 }`
   - `501..1500`: `{ comfort: 0, harmony: 1, luxury: 0 }`
   - `1501..4000`: `{ comfort: 1, harmony: 1, luxury: 1 }`
   - `4001..12000`: `{ comfort: 1, harmony: 1, luxury: 2 }`
   - `12001..25000`: `{ comfort: 1, harmony: 0, luxury: 3 }`
   - `> 25000`: `{ comfort: 2, harmony: 0, luxury: 4 }`
5. **Clamp:** Each stat is clamped to an integer in `[1, 10]`.

### `homeStats(placed, index, itemColors?, homeType = 'house'): HomeStatsSummary`
- Resolve valid placed entries `[spotId, product]`.
- `raw`: sum of `itemStats(product)` across placed items.
- **Harmony Synergy Bonus (`synergyBonus`):**
  1. **Category variety:** unique `product.cat` count `c`. If `c > 2`, add `Math.min(20, (c - 2) * 4)` with reason `หมวดของแต่งหลากหลาย (+N)`.
  2. **Multi-room flow:** unique decorated zone count `z` (using `SPOT_COORDS[homeType][spotId]?.zone ?? SPOT_BY_ID[spotId]?.room`). If `z > 1`, add `Math.min(9, (z - 1) * 3)` with reason `ตกแต่งต่อเนื่องหลายห้อง (+N)`.
  3. **Color coordination:** count placed items sharing the most frequent non-empty custom color in `itemColors`. If that max count is `>= 2`, add `Math.min(8, (maxColorCount - 1) * 2)` with reason `คุมโทนสีเข้ากัน (+N)`.
- `totals`: `{ comfort: raw.comfort, harmony: raw.harmony + synergyBonus, luxury: raw.luxury }`.
- `gauges`: `Math.min(100, Math.round(total * 100 / STAT_GAUGE_TARGET))` with `STAT_GAUGE_TARGET = 70`. (At 6 balanced items, gauges land around ~45–65%; at 12+ decorated items with variety, gauges climb toward 100%.)
- **Home Vibe (`vibe`):**
  - `0` items → `{ id: 'empty', icon: '🏠', label: 'ห้องโล่ง ๆ' }`
  - All 3 gauges `>= 75` → `{ id: 'dream', icon: '👑', label: 'บ้านในฝัน' }`
  - `>= 2` items and `max(totals) - min(totals) <= 10` → `{ id: 'balanced', icon: '🌿', label: 'บ้านสมดุล' }`
  - `comfort` strictly highest or tied first → `{ id: 'comfort', icon: '🛋', label: 'บ้านสายชิล' }`
  - `harmony` strictly highest or tied before luxury → `{ id: 'harmony', icon: '🍃', label: 'บ้านกลมกลืน' }`
  - Otherwise → `{ id: 'luxury', icon: '✨', label: 'บ้านลักซูรี' }`

### `previewStatDelta(placed, index, spotId, candidate, currentColor?, itemColors?, homeType = 'house')`
Pure helper computing `{ before: HomeStatsSummary, after: HomeStatsSummary, delta: ItemStats }` for replacing `placed[spotId]` with `candidate` (and applying `currentColor` if provided), reusing `homeStats()` so Shop previews always match the HUD totals.

## 3. Component & UI Design

### 3.1 Shared Primitives (`src/components/ui.tsx`)
- **`StatBars`:** Reusable pixel-art horizontal meter list accepting `{ stats: ItemStats; max?: number; compact?: boolean; deltas?: ItemStats; showThai?: boolean }`. Uses `2px` `--px-ink` borders, crisp stepped fills (`border-r-2` pixel segments or solid bar with inner highlight stripe), accessible `role="progressbar"` with `aria-valuemin={0}`, `aria-valuemax={max}`, `aria-valuenow`. Optional `deltas` renders `+N` / `−N` chips inline.
- **`VibeBadge`:** Compact pixel badge rendering `{vibe.icon} {vibe.label}` with `border-2 border-[var(--px-ink)]` and offset shadow.
- **`Shell` & `Button`:** Keep existing signatures and layout bounds; align subtle bevel/border accents and ensure consistent light parchment background tokens (`--px-bg`, `--px-panel`, `--px-ink`).

### 3.2 `src/components/Shop.tsx`
- **Product Card:** Below the specs line (above price), render a compact 3-chip stat row (`C <n>`, `H <n>`, `L <n>`) with colored pixel pips and `data-stat-summary={p.id}`.
- **Product Detail Page (`[data-product]`):** Render a crisp pixel section containing `<StatBars stats={itemStats(open)} max={10} showThai />` plus a compact "ผลต่อบ้านของคุณ" delta summary computed via `previewStatDelta()` (using `allPlaced`, `itemColors`, `chosenColor`, `spot.id`, `homeType`).
- **Checkout (`[data-checkout]`):** Add one row in the receipt `<dl>` showing stat changes (`ก่อน → หลัง` or `+N` / `−N` deltas for Comfort / Harmony / Luxury) accounting for replacing `current`.
- **No filter/telemetry change:** Do not emit extra `filters` entries or alter `Visit`.

### 3.3 `src/components/CompareModal.tsx`
- Append **Comfort**, **Harmony**, and **Luxury** rows to the comparison table. Each cell shows a small horizontal pixel bar + numeric value out of `10` and highlights the winning value (`font-bold` with tinted background) when one product scores higher.

### 3.4 `src/components/Game.tsx`
- **Top Header:** `฿ total` (`data-spent`), `★ stars` (`Stars`), `VibeBadge`, `📋` quests, `🔇` mute.
- **Primary Toolbar Row:** `← ทั้งบ้าน (Esc)` (when focused), `ช่องแต่งห้อง (N)` (when tray hidden), `✋ ย้ายของ` (`↺ คืนตำแหน่ง` while move mode active), and the collapsible **`🎨 แต่งบ้าน`** toggle button (`aria-expanded={styleOpen}`, `data-style-toggle`).
- **Collapsible Style Panel (`data-style-panel`):** Opens beneath the toolbar row (closed by default on initial load so the dollhouse gets maximum vertical space). Contains the existing controls: `บ้านเดี่ยว`/`อพาร์ตเมนต์`, `กลางวัน`/`เย็น`/`กลางคืน`, `💡 เปิดไฟ`/`🕯 ปิดไฟ` (`data-lights-toggle`), `Japandi`/`Retro`/`Lo-Fi`, and the 5 color swatches. Note: `Escape` closes the style panel first before unfocusing a room when open inside `play` phase.
- **Compact Home Stats Bar Strip (`data-home-stats`):** Directly above the dollhouse (single compact pixel card with 3-column grid on `sm:` / stacked compact bars on mobile) displaying live `Comfort` / `Harmony` / `Luxury` gauges (`0–100`) and a small `+N` synergy badge with tooltip/label when `synergyBonus > 0`.
- **Intro, Party, and `RecCard`:** Convert soft `rounded-3xl` / `rounded-2xl` / `rounded-full` cards to cohesive `px-box` / `px-btn` pixel styling. Show the final `<StatBars>` + `<VibeBadge>` summary card on the Party screen before submission.

### 3.5 Full-App Pixel-Art Unification
- **`src/components/Consent.tsx`:** Visual styling only—`px-box` cards, pixel icon tiles, crisp `border-2` checkboxes, hard offset shadows. Zero edits to research, purpose, scope, or privacy copy.
- **`src/components/Profile.tsx`:** `px-box` question cards, pixel-bordered `ฝั่ง A` / `ฝั่ง B` banners, crisp stepped scale buttons with offset shadows and clear size hierarchy (`data-item`, `data-value`, `aria-pressed`, `aria-label` untouched).
- **`src/components/SpeakerUses.tsx`:** `px-box` example photo frames, pixel toggle buttons (`px-btn` with `data-active`, `data-use`, `data-own` untouched).
- **`src/components/Result.tsx`:** Pixel hero banner, `px-box` MBTI card with pixel axis bars (replacing `rounded-full`), dedicated **สถิติบ้านของคุณ** `px-box` card with `<StatBars stats={stats.gauges} max={100} showThai />`, `<VibeBadge>`, and active synergy reasons, plus pixel speaker grid.

## 4. Data Flow & State Boundaries
- `Game.tsx` computes `stats = useMemo(() => homeStats(placed, index, itemColors, homeType), [placed, index, itemColors, homeType])` and `styleOpen` (`boolean`, default `false`).
- `Shop.tsx` computes `itemStats(p)` per card and `previewStatDelta(...)` when a product is open or in checkout (defaults gracefully when `allPlaced` is omitted in standalone tests).
- `Result.tsx` computes `homeStats(state.placed, index, prefs.itemColors, prefs.homeType)` directly from props—no extra persistence needed.
- `CompareModal.tsx` computes `itemStats(p)` per compared item directly from props.

## 5. Error Handling & Edge Cases
- Empty home (`placed = {}`): `homeStats` returns zero totals/gauges and `ห้องโล่ง ๆ` vibe with zero division or `NaN`.
- Unknown product IDs in `placed`: safely skipped via `.filter(...)`.
- Replacing an item at an occupied spot: `previewStatDelta` removes the old item's stats (and synergy impact if category/color changes) before adding the candidate, so negative deltas display cleanly (`−N`) instead of double-counting.
- Night mood readability: `Shop.tsx` keeps `data-mood="day"` scoped on `[data-shop]`, and `StatBars` uses high-contrast mood-aware `--px-panel-alt` / `--px-ink` tokens across `day`, `golden`, and `night`.
- Accessibility: `StatBars` uses `role="progressbar"` with numeric values and text labels (never color alone); `🎨 แต่งบ้าน` toggles `aria-expanded` properly.

## 6. Testing Plan
1. **New `test/home-stats.test.ts`:**
   - Every product in `buildShops()` produces finite integer stats in `[1, 10]`.
   - Category profiles behave sensibly (e.g. `rug`/`chair` lean Comfort; `plant` leans Harmony; expensive `theater` speaker scores high Luxury).
   - `homeStats()` handles empty home, computes category/room/color Harmony synergy bonuses accurately, and classifies Home Vibe badges (`empty`, `balanced`, `comfort`, `harmony`, `luxury`, `dream`).
   - `previewStatDelta()` accurately reflects replacement deltas (including negative delta when replacing a pricier item).
2. **Update `test/shop-extras.test.tsx`:**
   - Cards render `[data-stat-summary]` showing `C`/`H`/`L`.
   - Product detail renders stat progressbars and live delta preview.
   - Checkout renders stat delta row.
   - `CompareModal` displays Comfort, Harmony, and Luxury rows.
   - `Game` starts with `[data-style-panel]` collapsed, toggles open on `🎨 แต่งบ้าน`, shows `[data-lights-toggle]` inside, and renders `[data-home-stats]` live strip.
3. **Full verification pipeline** (with `.env.example` env vars loaded):
   - `npx eslint . --max-warnings=0`
   - `npx tsc -b`
   - `npx vitest run`
   - `npm run test:demo`
   - `npm run build`
