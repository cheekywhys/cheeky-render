// tools/arena/fusion_reorder_takes.mjs — long_fusion_1_order (09.12): the line ids are positional (s<seg>_p<phase>_<i>_<who>), so a new round order
// gives every line a new id. This copies the READY post-processed takes (out/long_fusion_1/voices/lines_old_order/<old id>.wav, incl. hand fixes:
// FI trimmed, padded takes) to the new ids and aliases the takes index for the renumbered newcomers (N10 → N1 …), so the voices chain
// sends ONLY the new texts to the cloud.
//   node tools/arena/fusion_reorder_takes.mjs <old fusion_script.js> <old fusion_art.js>
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, copyFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const [oldScript, oldArt] = process.argv.slice(2);
const V = 'out/long_fusion_1/voices', NEW = join(V, 'lines'), OLD = join(V, 'lines_old_order'), IDX = join(V, 'takes.json');
const load = f => { const window = {}; new Function('window', readFileSync(f, 'utf8'))(window); return window.FSCRIPT; };
const O = load(oldScript), N = load('tools/arena/fusion_script.js');
// old newcomer id → name (old art order N1…N16), new id → name (new art ORDER)
const names = src => [...src.matchAll(/\{ id: '(N\d+)', a: '\w+', b: '\w+', name: '(\w+)'/g)].map(m => [m[1], m[2]]);
const oldName = Object.fromEntries(names(readFileSync(oldArt, 'utf8')));
const ORDER = JSON.parse(readFileSync('tools/arena/fusion_art.js', 'utf8').match(/const ORDER = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
const newOf = Object.fromEntries(Object.entries(oldName).map(([id, nm]) => [id, `N${ORDER.indexOf(nm) + 1}`]));
const mapWho = w => newOf[w] || w;
const segKey = (S, s) => S.SEG[s].kind ? S.SEG[s].kind : `${S.SEG[s].a}+${S.SEG[s].b}`;
if (!existsSync(OLD)) { if (!existsSync(NEW)) throw new Error('no lines dir'); renameSync(NEW, OLD); }
mkdirSync(NEW, { recursive: true });
const files = new Set(readdirSync(OLD)); let copied = 0; const fresh = [], from = [];
for (const L of N.lines) {
  const same = O.lines.filter(q => mapWho(q.who) === L.who && q.text === L.text && (q.say || q.text) === L.say);
  const best = same.find(q => segKey(O, q.seg) === segKey(N, L.seg) && q.k === L.k) || same.find(q => segKey(O, q.seg) === segKey(N, L.seg)) || same[0];
  if (!best || !files.has(`${best.id}.wav`)) { fresh.push(`${L.id} ${L.who} «${L.text}»`); continue; }
  for (const f of files) if (f === `${best.id}.wav` || f.startsWith(`${best.id}_`)) { copyFileSync(join(OLD, f), join(NEW, f.replace(best.id, L.id))); copied++; }
  from.push(`${L.id} ← ${best.id}`); }
// takes index: aliases for the renumbered newcomers (who|voice text|k), the voice and pitch are the same (fusion_voices.json permuted with them)
const vt = s => s.replace(/\b[A-Za-z'’]*[A-Z]{2,}[A-Za-z'’]*\b/g, w => /^[A-Z'’]+$/.test(w) ? w.toLowerCase() : w[0] + w.slice(1).toLowerCase());
const idx = JSON.parse(readFileSync(IDX, 'utf8')); let al = 0;
for (const q of O.lines) { const w = mapWho(q.who); if (w === q.who) continue; const k0 = `${q.who}|${vt(q.say || q.text)}|`, k1 = `${w}|${vt(q.say || q.text)}|`;
  if (idx[k0] && !idx[k1]) { idx[k1] = idx[k0]; al++; } }
writeFileSync(IDX, JSON.stringify(idx, null, 1));
writeFileSync(join(V, 'reorder_map.txt'), `old → new newcomer ids: ${JSON.stringify(newOf)}\n\nCOPIED (new ← old):\n${from.join('\n')}\n\nNEW TEXT (to voice):\n${fresh.join('\n')}\n`);
console.log(`lines ${N.lines.length}: ready ${from.length} (${copied} files), new ${fresh.length}; index aliases ${al}\n${fresh.join('\n')}`);
