// tools/arena/fusion_repeat_check.mjs — long_fusion_1_order (owner 09.12): a joke / trick at most ONCE per video, not at the start.
// Reads tools/arena/fusion_script.js (the new LINES) and checks: exactly one ERROR round (ID+MC); no jam / swap; the words
// mix / copied / same / twin / stuck / won't move / kid / mine / my half only where allowed («same flag» — ID+MC; «kid» — GB+FR).
//   node tools/arena/fusion_repeat_check.mjs   → exit 1 on red
import { readFileSync } from 'node:fs';
const window = {}; new Function('window', readFileSync('tools/arena/fusion_script.js', 'utf8'))(window);
const S = window.FSCRIPT, red = [], info = [];
const pair = sg => sg.kind || `R${sg.n} ${sg.a}+${sg.b}`;
const errs = S.SEG.filter(s => s.error || s.phases.some(p => p[0] === 'error'));
if (errs.length !== 1 || errs[0].a !== 'ID' || errs[0].b !== 'MC') red.push(`ERROR rounds: ${errs.map(pair).join(', ') || 'none'} (need exactly ID+MC)`);
else info.push(`ERROR: 1 (${pair(errs[0])})`);
for (const sg of S.SEG) for (const [k, , o = {}] of sg.phases) { if (o.jam) red.push(`jam in ${pair(sg)} ${k}`); if (k === 'swap') red.push(`swap in ${pair(sg)}`); }
const W = [['mix', /\bmix/i, []], ['copied', /\bcop(y|ied)/i, []], ['same', /\bsame\b/i, ['ID+MC']], ['twin', /\btwin/i, []], ['stuck', /\bstuck\b/i, []],
  ["won't move", /won'?t move/i, []], ['kid', /\bkids?\b/i, ['GB+FR']], ['mine', /\bmine\b/i, ['ID+MC']], ['my half', /\bmy half\b/i, []], ['finally', /\bfinally\b/i, ['ID+MC']]];   // 10.12: «Finally» only MC
// 10.12: the hall's rating (cards / «Ten…») once per video
const rates = S.SEG.filter(sg => sg.phases.some(p => (p[2] || {}).rate || p[1].some(l => l[0] === 'CROWD' && /^(ten|nine|two)\b/i.test(l[1]))));
(rates.length > 1 ? red : info).push(`rating of the hall: ${rates.map(pair).join(', ') || 'none'}`);
for (const L of S.lines) { const sg = S.SEG[L.seg], pr = sg.kind ? sg.kind : `${sg.a}+${sg.b}`;
  for (const [w, re, ok] of W) if (re.test(L.text)) (ok.includes(pr) ? info : red).push(`«${w}» ${pair(sg)} ${L.k} ${L.who}: ${L.text}`); }
const n = S.SEG.filter(s => s.n).length, firstThree = S.SEG.filter(s => s.n && s.n <= 3);
for (const sg of firstThree) if (sg.error || sg.swap || sg.refuse || sg.phases.some(p => (p[2] || {}).jam)) red.push(`twist in an opening round: ${pair(sg)}`);
console.log(`rounds ${n}, lines ${S.lines.length}\n${info.map(s => 'ok   ' + s).join('\n')}\n${red.length ? red.map(s => 'RED  ' + s).join('\n') : 'RED  none'}\nREPEATS: ${red.length ? 'КРАСНОЕ — ' + red.length : 'OK'}`);
process.exit(red.length ? 1 : 0);
