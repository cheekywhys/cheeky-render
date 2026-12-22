// tools/arena/tl_shift.mjs — a chunk timeline (render_fusion_full START_SECONDS = a) for standalone checks: its frames start at 0, but
// mustSee / effects / actions / speech / end are absolute → shift them by −a.   node tools/arena/tl_shift.mjs <timeline.json> <a> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
const [f, a0, out] = process.argv.slice(2), a = +a0, T = JSON.parse(readFileSync(f, 'utf8'));
const sh = arr => (arr || []).map(x => { const y = { ...x }; for (const k of ['from', 'to', 'start', 'end']) if (typeof y[k] === 'number') y[k] = +(y[k] - a).toFixed(4); return y; });
for (const k of ['mustSee', 'effects', 'actions', 'speech']) if (Array.isArray(T[k])) T[k] = sh(T[k]);
if (T.meta) for (const k of ['mustSee', 'effects', 'actions', 'speech']) if (Array.isArray(T.meta[k])) T.meta[k] = sh(T.meta[k]);
writeFileSync(out, JSON.stringify(T)); console.log(`shifted by −${a}: ${out}`);
