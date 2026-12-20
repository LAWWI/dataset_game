// Simple drawn icons so no product photo or brand image is used.
export function ProductIcon({ icon, tone }: { icon: string; tone: string }) {
  const ink = '#1b1530'
  const s = { stroke: ink, strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  const body = (() => {
    switch (icon) {
      case 'earbuds':
        return <><path d="M18 20a8 8 0 1 1 6 13v12h-6V33" fill={tone} {...s} /><path d="M46 20a8 8 0 1 0-6 13v12h6V33" fill={tone} {...s} /></>
      case 'watch':
        return <><rect x="24" y="6" width="16" height="10" rx="2" fill="#fff" {...s} /><rect x="24" y="48" width="16" height="10" rx="2" fill="#fff" {...s} /><rect x="16" y="16" width="32" height="32" rx="9" fill={tone} {...s} /><path d="M32 24v8l6 4" {...s} fill="none" /></>
      case 'spk_portable':
        return <><rect x="8" y="20" width="48" height="26" rx="13" fill={tone} {...s} /><circle cx="22" cy="33" r="7" fill="#fff" {...s} /><circle cx="42" cy="33" r="7" fill="#fff" {...s} /><path d="M18 20v-4h28v4" fill="none" {...s} /></>
      case 'spk_smart':
        return <><path d="M18 18c0-5 6-8 14-8s14 3 14 8v30c0 4-6 6-14 6s-14-2-14-6z" fill={tone} {...s} /><ellipse cx="32" cy="18" rx="14" ry="5" fill="#fff" {...s} /><circle cx="32" cy="18" r="2" fill={ink} /></>
      case 'spk_bookshelf':
        return <><rect x="8" y="12" width="20" height="40" rx="3" fill={tone} {...s} /><rect x="36" y="12" width="20" height="40" rx="3" fill={tone} {...s} /><circle cx="18" cy="22" r="4" fill="#fff" {...s} /><circle cx="18" cy="40" r="7" fill="#fff" {...s} /><circle cx="46" cy="22" r="4" fill="#fff" {...s} /><circle cx="46" cy="40" r="7" fill="#fff" {...s} /></>
      case 'spk_party':
        return <><rect x="14" y="6" width="36" height="52" rx="6" fill={tone} {...s} /><circle cx="32" cy="22" r="8" fill="#fff" {...s} /><circle cx="32" cy="42" r="10" fill="#fff" {...s} /><path d="M6 18l4 2M6 32h4M6 46l4-2M58 18l-4 2M58 32h-4M58 46l-4-2" {...s} /></>
      case 'camera':
        return <><rect x="8" y="16" width="48" height="36" rx="6" fill={tone} {...s} /><circle cx="32" cy="34" r="10" fill="#fff" {...s} /><circle cx="32" cy="34" r="4" fill={ink} /><rect x="42" y="21" width="8" height="5" rx="1" fill="#fff" {...s} /></>
      case 'shoe':
        return <><path d="M6 40c0-8 4-16 8-18l8 6 8-4c4 8 14 10 22 12 4 1 6 4 6 8v4H6z" fill={tone} {...s} /><path d="M6 48h52" {...s} /><path d="M24 30l4 4M30 28l3 4" {...s} /></>
      case 'lamp':
        return <><path d="M20 10h20l8 16H12z" fill={tone} {...s} /><path d="M32 26v22" {...s} /><rect x="20" y="48" width="24" height="6" rx="2" fill="#fff" {...s} /></>
      case 'plant':
        return <><path d="M32 34c0-10-8-18-18-18 0 10 8 18 18 18zM32 34c0-10 8-18 18-18 0 10-8 18-18 18z" fill={tone} {...s} /><path d="M20 36h24l-4 20H24z" fill="#fff" {...s} /></>
      case 'keyboard':
        return <><rect x="6" y="20" width="52" height="26" rx="4" fill={tone} {...s} />{[0, 1, 2].map(r => [0, 1, 2, 3, 4, 5].map(c => <rect key={`${r}${c}`} x={11 + c * 7.5} y={24 + r * 6.5} width="5" height="4" rx="1" fill="#fff" />))}</>
      case 'lantern':
        return <><path d="M26 8h12M24 14h16v6H24z" fill="#fff" {...s} /><rect x="20" y="20" width="24" height="28" rx="4" fill={tone} {...s} /><rect x="22" y="48" width="20" height="8" rx="2" fill="#fff" {...s} /></>
      case 'powerbank':
        return <><rect x="18" y="8" width="28" height="48" rx="5" fill={tone} {...s} /><path d="M34 18l-6 12h8l-6 12" fill="none" {...s} /></>
      case 'book':
        return <><rect x="16" y="8" width="32" height="48" rx="4" fill={tone} {...s} /><rect x="21" y="14" width="22" height="30" rx="1" fill="#fff" {...s} /><path d="M25 22h14M25 28h14M25 34h10" {...s} /></>
      case 'wave_bass':
        return <><path d="M6 32c6-20 10-20 14 0s8 20 12 0 8-20 12 0 8 20 14 0" fill="none" {...s} strokeWidth={4} stroke={tone} /><path d="M6 32h52" {...s} strokeWidth={1.5} /></>
      case 'wave_flat':
        return <><path d="M6 32c4-6 8-6 12 0s8 6 12 0 8-6 12 0 8 6 14 0" fill="none" {...s} strokeWidth={4} stroke={tone} /><path d="M6 32h52" {...s} strokeWidth={1.5} /></>
      case 'wave_vocal':
        return <><path d="M6 32h10l4-14 6 28 6-22 6 16 4-8h16" fill="none" {...s} strokeWidth={4} stroke={tone} /></>
      case 'wave_360':
        return <><circle cx="32" cy="32" r="8" fill={tone} {...s} /><circle cx="32" cy="32" r="16" fill="none" {...s} strokeDasharray="4 4" /><circle cx="32" cy="32" r="24" fill="none" {...s} strokeDasharray="4 6" /></>
      case 'place_bed':
        return <><rect x="6" y="30" width="52" height="16" rx="3" fill={tone} {...s} /><rect x="10" y="22" width="14" height="10" rx="3" fill="#fff" {...s} /><path d="M6 46v8M58 46v8M6 20v26" {...s} /></>
      case 'place_tent':
        return <><path d="M32 10L6 52h52z" fill={tone} {...s} /><path d="M32 10v42M26 52l6-14 6 14" fill="#fff" {...s} /></>
      case 'place_party':
        return <><path d="M10 54L24 18l22 22z" fill={tone} {...s} /><circle cx="44" cy="14" r="3" fill={ink} /><circle cx="54" cy="26" r="3" fill={ink} /><path d="M36 10l2 6M50 36l6 2" {...s} /></>
      case 'place_desk':
        return <><rect x="14" y="10" width="36" height="24" rx="3" fill={tone} {...s} /><path d="M32 34v6M22 40h20M6 46h52M12 46v10M52 46v10" {...s} /></>
      case 'coin1': case 'coin2': case 'coin3': case 'coin4': {
        const n = Number(icon.slice(4))
        return <>{Array.from({ length: n }).map((_, i) => <ellipse key={i} cx="32" cy={50 - i * 8} rx="18" ry="6" fill={tone} {...s} />)}<text x="32" y={54 - n * 8 + 2} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">฿</text></>
      }
      case 'feat_drop':
        return <path d="M32 6c10 14 16 22 16 32a16 16 0 0 1-32 0c0-10 6-18 16-32z" fill={tone} {...s} />
      case 'feat_battery':
        return <><rect x="8" y="20" width="44" height="24" rx="4" fill="#fff" {...s} /><rect x="52" y="27" width="5" height="10" rx="1" fill={ink} /><rect x="12" y="24" width="36" height="16" rx="2" fill={tone} /></>
      case 'feat_mic': case 'mic':
        return <><rect x="24" y="8" width="16" height="30" rx="8" fill={tone} {...s} /><path d="M16 30a16 16 0 0 0 32 0M32 46v10M24 56h16" fill="none" {...s} /></>
      case 'feat_link':
        return <><rect x="6" y="20" width="22" height="24" rx="5" fill={tone} {...s} /><rect x="36" y="20" width="22" height="24" rx="5" fill={tone} {...s} /><path d="M28 32h8" {...s} strokeDasharray="2 3" /><circle cx="17" cy="32" r="5" fill="#fff" {...s} /><circle cx="47" cy="32" r="5" fill="#fff" {...s} /></>
      case 'spk_soundbar':
        return <><rect x="4" y="26" width="56" height="14" rx="7" fill={tone} {...s} /><path d="M14 33h36" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeDasharray="1 5" /><path d="M20 40v6M44 40v6" {...s} /></>
      case 'spk_desktop':
        return <><rect x="8" y="14" width="18" height="34" rx="4" fill={tone} {...s} /><rect x="38" y="14" width="18" height="34" rx="4" fill={tone} {...s} /><circle cx="17" cy="36" r="5" fill="#fff" {...s} /><circle cx="47" cy="36" r="5" fill="#fff" {...s} /><path d="M4 52h56" {...s} /></>
      case 'place_kitchen': case 'pot':
        return <><path d="M10 26h44v18a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10z" fill={tone} {...s} /><path d="M6 26h52M4 32h6M54 32h6" {...s} /><path d="M26 12c-2 4 2 6 0 10M38 12c-2 4 2 6 0 10" fill="none" {...s} /></>
      case 'place_gym': case 'dumbbell':
        return <><rect x="6" y="20" width="8" height="24" rx="2" fill={tone} {...s} /><rect x="50" y="20" width="8" height="24" rx="2" fill={tone} {...s} /><rect x="14" y="24" width="6" height="16" rx="2" fill="#fff" {...s} /><rect x="44" y="24" width="6" height="16" rx="2" fill="#fff" {...s} /><path d="M20 32h24" {...s} strokeWidth={4} /></>
      case 'place_beach': case 'umbrella':
        return <><path d="M8 30a24 20 0 0 1 48 0z" fill={tone} {...s} /><path d="M32 10v20M32 30l6 24" {...s} /><path d="M4 56c8-4 16-4 24 0s16 4 32 0" fill="none" {...s} /></>
      case 'place_game': case 'gamepad':
        return <><path d="M16 20h32a10 10 0 0 1 10 10l2 14a6 6 0 0 1-10 4l-6-6H20l-6 6a6 6 0 0 1-10-4l2-14a10 10 0 0 1 10-10z" fill={tone} {...s} /><path d="M18 30v8M14 34h8" {...s} stroke="#fff" /><circle cx="44" cy="31" r="2.5" fill="#fff" /><circle cx="49" cy="36" r="2.5" fill="#fff" /></>
      case 'vase':
        return <><path d="M24 22h16c0 6 6 10 6 20a14 14 0 0 1-28 0c0-10 6-14 6-20z" fill={tone} {...s} /><path d="M32 22V8M32 14l-8-6M32 12l8-6" fill="none" {...s} /></>
      case 'shelf':
        return <><rect x="8" y="8" width="48" height="48" rx="3" fill={tone} {...s} /><path d="M8 24h48M8 40h48" {...s} /><rect x="14" y="13" width="8" height="11" fill="#fff" {...s} /><circle cx="44" cy="34" r="5" fill="#fff" {...s} /><rect x="22" y="45" width="14" height="11" fill="#fff" {...s} /></>
      case 'diffuser':
        return <><path d="M20 30h24l-2 24H22z" fill={tone} {...s} /><path d="M26 24c-4-6 4-8 0-14M38 24c-4-6 4-8 0-14" fill="none" {...s} /></>
      case 'tablet':
        return <><rect x="12" y="8" width="40" height="48" rx="5" fill={tone} {...s} /><rect x="17" y="13" width="30" height="36" rx="2" fill="#fff" {...s} /><path d="M22 22h20M22 29h20M22 36h12" {...s} /></>
      case 'knife':
        return <><path d="M10 40L44 8c4 4 4 10 0 16L22 46z" fill="#fff" {...s} /><path d="M22 46l-8 8a4 4 0 0 1-6-6l8-8" fill={tone} {...s} /><rect x="30" y="44" width="26" height="12" rx="3" fill={tone} {...s} /></>
      case 'wave':
        return <><path d="M4 26c8-8 16-8 24 0s16 8 32 0M4 38c8-8 16-8 24 0s16 8 32 0" fill="none" {...s} stroke={tone} strokeWidth={5} /><path d="M4 50c8-6 16-6 24 0s16 6 32 0" fill="none" {...s} /></>
      case 'bike':
        return <><circle cx="16" cy="42" r="10" fill="none" {...s} /><circle cx="48" cy="42" r="10" fill="none" {...s} /><path d="M16 42l10-18h14l8 18M26 24l8 18h-18M38 18h6" fill="none" {...s} stroke={tone} strokeWidth={4} /></>
      case 'cooler':
        return <><rect x="8" y="22" width="48" height="32" rx="5" fill={tone} {...s} /><rect x="8" y="22" width="48" height="10" rx="4" fill="#fff" {...s} /><path d="M24 22v-8h16v8" fill="none" {...s} /></>
      case 'float':
        return <><circle cx="32" cy="32" r="24" fill={tone} {...s} /><circle cx="32" cy="32" r="10" fill="#fff" {...s} /><path d="M32 8v14M32 42v14M8 32h14M42 32h14" stroke="#fff" strokeWidth={4} /></>
      case 'frisbee':
        return <><ellipse cx="32" cy="34" rx="26" ry="12" fill={tone} {...s} /><ellipse cx="32" cy="32" rx="14" ry="5" fill="#fff" {...s} /></>
      case 'chair':
        return <><path d="M20 6h24v30H20z" fill={tone} {...s} /><rect x="14" y="34" width="36" height="8" rx="3" fill={tone} {...s} /><path d="M32 42v8M20 56l12-6 12 6M10 26v8M54 26v8" fill="none" {...s} /></>
      case 'balloon':
        return <><ellipse cx="24" cy="22" rx="12" ry="15" fill={tone} {...s} /><ellipse cx="42" cy="26" rx="11" ry="14" fill="#ffc845" {...s} /><path d="M24 37c2 8-4 12 0 20M42 40c-2 8 4 10 0 17" fill="none" {...s} /></>
      case 'guitar':
        return <><path d="M46 10l8 8-14 14" fill="none" {...s} strokeWidth={4} /><path d="M38 30a10 10 0 0 0-14-2 9 9 0 0 1-8 8 11 11 0 1 0 14 14 9 9 0 0 1 8-8 10 10 0 0 0 0-12z" fill={tone} {...s} /><circle cx="27" cy="39" r="4" fill="#fff" {...s} /></>
      case 'glove':
        return <><path d="M18 56V30l-4-8a4 4 0 0 1 7-3l3 6V10a4 4 0 0 1 8 0v14V8a4 4 0 0 1 8 0v16-12a4 4 0 0 1 8 0v30c0 8-6 14-14 14z" fill={tone} {...s} /><path d="M20 46h26" {...s} /></>
      case 'block':
        return <><path d="M10 26l22-10 22 10v18L32 54 10 44z" fill={tone} {...s} /><path d="M10 26l22 10 22-10M32 36v18" fill="none" {...s} /></>
      case 'goggles':
        return <><path d="M4 30h6M54 30h6" {...s} /><rect x="10" y="20" width="20" height="20" rx="9" fill={tone} {...s} /><rect x="34" y="20" width="20" height="20" rx="9" fill={tone} {...s} /><path d="M30 30h4" {...s} /><circle cx="20" cy="30" r="5" fill="#fff" /><circle cx="44" cy="30" r="5" fill="#fff" /></>
      case 'helmet':
        return <><path d="M8 40a24 22 0 0 1 48 0z" fill={tone} {...s} /><path d="M20 22l4 10M32 18v14M44 22l-4 10" fill="none" stroke="#fff" strokeWidth={3} /><path d="M8 40h48M16 40v8a6 6 0 0 0 6 6h4" fill="none" {...s} /></>
      case 'swatch':
        return <><rect x="8" y="8" width="48" height="48" rx="12" fill={tone} {...s} /><path d="M16 44c8-4 24-4 32 0" fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" /></>
      case 'rug':
        return <><rect x="8" y="16" width="48" height="32" rx="3" fill={tone} {...s} /><rect x="16" y="23" width="32" height="18" rx="2" fill="none" stroke="#fff" strokeWidth={2.5} /><path d="M8 20H4M8 28H4M8 36H4M8 44H4M56 20h4M56 28h4M56 36h4M56 44h4" {...s} /></>
      case 'frame':
        return <><rect x="10" y="10" width="44" height="44" rx="3" fill="#fff" {...s} /><rect x="17" y="17" width="30" height="30" fill={tone} {...s} /><path d="M17 41l9-10 7 7 5-5 9 9" fill="none" stroke="#fff" strokeWidth={2.5} /></>
      case 'candle':
        return <><path d="M32 8c5 6 5 10 0 14-5-4-5-8 0-14z" fill="#ffc845" {...s} /><rect x="20" y="24" width="24" height="32" rx="4" fill={tone} {...s} /></>
      case 'bag':
        return <><path d="M22 20v-4a10 10 0 0 1 20 0v4" fill="none" {...s} /><rect x="12" y="20" width="40" height="36" rx="8" fill={tone} {...s} /><rect x="22" y="34" width="20" height="10" rx="3" fill="#fff" {...s} /></>
      case 'bottle':
        return <><rect x="26" y="6" width="12" height="8" rx="2" fill="#fff" {...s} /><rect x="20" y="14" width="24" height="44" rx="8" fill={tone} {...s} /></>
      case 'hat':
        return <><path d="M18 36c0-12 6-20 14-20s14 8 14 20z" fill={tone} {...s} /><path d="M6 38c10 6 42 6 52 0-8-4-44-4-52 0z" fill={tone} {...s} /></>
      case 'glasses':
        return <><circle cx="18" cy="34" r="11" fill={tone} {...s} /><circle cx="46" cy="34" r="11" fill={tone} {...s} /><path d="M29 32c2-2 4-2 6 0M7 30L4 24M57 30l3-6" fill="none" {...s} /></>
      case 'cards':
        return <><rect x="12" y="14" width="26" height="36" rx="4" fill="#fff" {...s} transform="rotate(-10 25 32)" /><rect x="26" y="14" width="26" height="36" rx="4" fill={tone} {...s} transform="rotate(8 39 32)" /></>
      case 'bulb':
        return <><path d="M32 8a16 16 0 0 0-9 29c2 2 3 5 3 7h12c0-2 1-5 3-7a16 16 0 0 0-9-29z" fill={tone} {...s} /><path d="M26 50h12M28 56h8" {...s} /></>
      case 'window':
        return <><rect x="10" y="8" width="44" height="48" rx="3" fill={tone} {...s} /><path d="M32 8v48M10 32h44" {...s} /><circle cx="44" cy="18" r="4" fill="#ffc845" /></>
      case 'mug':
        return <><path d="M12 18h32v28a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z" fill={tone} {...s} /><path d="M44 24h4a7 7 0 0 1 0 14h-4" fill="none" {...s} /><path d="M22 6c-2 4 2 6 0 10M32 6c-2 4 2 6 0 10" fill="none" {...s} /></>
      case 'figure':
        return <><circle cx="32" cy="18" r="10" fill={tone} {...s} /><path d="M20 54c0-14 4-22 12-22s12 8 12 22z" fill={tone} {...s} /><rect x="14" y="54" width="36" height="4" rx="2" fill="#fff" {...s} /></>
      case 'clock':
        return <><circle cx="32" cy="32" r="22" fill={tone} {...s} /><circle cx="32" cy="32" r="16" fill="#fff" {...s} /><path d="M32 22v10l7 5" fill="none" {...s} /></>
      case 'food':
        return <><ellipse cx="32" cy="40" rx="26" ry="10" fill="#fff" {...s} /><path d="M14 38c0-10 8-16 18-16s18 6 18 16z" fill={tone} {...s} /><circle cx="26" cy="30" r="2" fill="#fff" /><circle cx="36" cy="28" r="2" fill="#fff" /></>
      case 'home':
        return <><path d="M8 30L32 10l24 20" fill="none" {...s} /><path d="M14 26v28h36V26" fill={tone} {...s} /><rect x="27" y="38" width="10" height="16" fill="#fff" {...s} /></>
      case 'headphones':
        return <><path d="M12 38v-6a20 20 0 0 1 40 0v6" fill="none" {...s} /><rect x="8" y="36" width="12" height="18" rx="5" fill={tone} {...s} /><rect x="44" y="36" width="12" height="18" rx="5" fill={tone} {...s} /></>
      case 'phone':
        return <><rect x="18" y="6" width="28" height="52" rx="6" fill={tone} {...s} /><rect x="22" y="12" width="20" height="34" rx="2" fill="#fff" {...s} /><path d="M28 20v14a3 3 0 1 1-2-3M28 20l8-2v12a3 3 0 1 1-2-3" fill="none" {...s} /><circle cx="32" cy="52" r="2" fill={ink} /></>
      case 'laptop':
        return <><rect x="12" y="14" width="40" height="28" rx="3" fill={tone} {...s} /><rect x="16" y="18" width="32" height="20" rx="1" fill="#fff" {...s} /><path d="M6 48h52l-4 6H10z" fill={tone} {...s} /></>
      case 'tv':
        return <><rect x="6" y="12" width="52" height="34" rx="4" fill={tone} {...s} /><rect x="11" y="17" width="42" height="24" rx="2" fill="#fff" {...s} /><path d="M24 54h16M32 46v8" {...s} /></>
      case 'music':
        return <><circle cx="32" cy="32" r="26" fill={tone} {...s} /><path d="M26 42V20l16-4v22" fill="none" {...s} /><circle cx="22" cy="42" r="5" fill="#fff" {...s} /><circle cx="38" cy="38" r="5" fill="#fff" {...s} /></>
      case 'nomusic':
        return <><circle cx="32" cy="32" r="26" fill={tone} {...s} /><path d="M26 42V20l16-4v22" fill="none" {...s} /><circle cx="22" cy="42" r="5" fill="#fff" {...s} /><circle cx="38" cy="38" r="5" fill="#fff" {...s} /><path d="M14 14l36 36" {...s} /></>
      default:
        return <rect x="12" y="12" width="40" height="40" rx="8" fill={tone} {...s} />
    }
  })()
  return <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">{body}</svg>
}
