// tools/arena/fusion_repeat_check.mjs — long_fusion_1 (owner 09.12 / 10.12): a joke / trick at most ONCE per video, not at the start.
// Reads tools/arena/fusion_script.js (lines + round flags) and checks: exactly one ERROR round (ID+MC); no jam / swap; the words
// mix / copied / same / twin / stuck / won't move / kid / mine / my half / finally only where allowed; the hall's rating once;
// fix1 10.12 (task p.5): the LIST OF TRICKS — animals, confetti, wave / water, dance, race, sound / vuvuzela, «does not fit», ERROR,
// look-alike flags (3 pairs allowed), «our kid», food quarrels, toothy grin — each ≤ 1 time. Where the task says «tell me, do not invent
// a replacement» a second place is printed as ASK (the owner decides), not fixed.
//   node tools/arena/fusion_repeat_check.mjs   → exit 1 on red
import { readFileSync } from 'node:fs';
const window = {}; new Function('window', readFileSync('tools/arena/fusion_script.js', 'utf8'))(window);
const S = window.FSCRIPT, red = [], info = [], ask = [];
const pair = sg => sg.kind || `R${sg.n} ${sg.a}+${sg.b}`;
const errs = S.SEG.filter(s => s.error || s.phases.some(p => p[0] === 'error'));
if (errs.length !== 1 || errs[0].a !== 'ID' || errs[0].b !== 'MC') red.push(`ERROR rounds: ${errs.map(pair).join(', ') || 'none'} (need exactly ID+MC)`);
else info.push(`ERROR: 1 (${pair(errs[0])})`);
for (const sg of S.SEG) for (const [k, , o = {}] of sg.phases) { if (o.jam) red.push(`jam in ${pair(sg)} ${k}`); if (k === 'swap') red.push(`swap in ${pair(sg)}`); }
const W = [['mix', /\bmix/i, []], ['copied', /\bcop(y|ied)/i, []], ['same', /\bsame\b/i, ['ID+MC']], ['twin', /\btwin/i, []], ['stuck', /\bstuck\b/i, []],
  ["won't move", /won'?t move/i, []], ['kid', /\bkids?\b/i, ['GB+FR']], ['mine', /\bmine\b/i, ['ID+MC']], ['my half', /\bmy half\b/i, []], ['finally', /\bfinally\b/i, ['ID+MC']], ['again', /\bagain\b/i, []]];
const rates = S.SEG.filter(sg => sg.phases.some(p => (p[2] || {}).rate || p[1].some(l => l[0] === 'CROWD' && /^(ten|nine|two)\b/i.test(l[1]))));
(rates.length > 1 ? red : info).push(`rating of the hall: ${rates.map(pair).join(', ') || 'none'}`);
for (const L of S.lines) { const sg = S.SEG[L.seg], pr = sg.kind ? sg.kind : `${sg.a}+${sg.b}`;
  for (const [w, re, ok] of W) if (re.test(L.text)) (ok.includes(pr) ? info : red).push(`«${w}» ${pair(sg)} ${L.k} ${L.who}: ${L.text}`); }
const n = S.SEG.filter(s => s.n).length, firstThree = S.SEG.filter(s => s.n && s.n <= 3);
for (const sg of firstThree) if (sg.error || sg.swap || sg.refuse || sg.phases.some(p => (p[2] || {}).jam)) red.push(`twist in an opening round: ${pair(sg)}`);
// ---------------- the tricks (task fix1 p.5) ----------------
// a trick is found by the round's scene flag (what the scene draws, scene_fusion_full.js) or by words in the lines (the flag descriptions
// of the newborn — «birth» lines — are not tricks: «a dragon with a spear» describes BHUTENYA's flag, «on horseback» EGYGOLIA's)
const segsWith = (flag, rx, skipBirth = true) => S.SEG.filter(sg => sg[flag] || (rx && sg.phases.some(([k, L]) => !(skipBirth && k === 'birth') && L.some(l => rx.test(l[1])))));
// what the scene draws outside the rounds (scene_fusion_full.js): confetti at the bow and at the award's winner; the hall waves its arms
const SCENE = { confetti: ['bow', 'award'] };
const TR = [
  ['animals', segsWith('race', /\b(camel|horse|llama|elephant|dragon|lion|eagle)\b/i)],
  ['confetti', [...segsWith(null, /confetti/i), ...S.SEG.filter(sg => SCENE.confetti.includes(sg.kind))], 'owner2'],   // owner 10.12: confetti only at the bow and the award
  ['wave / water', segsWith('surf', /\b(wave|splash|water|surf)/i)],
  ['dance', segsWith('dance', /\b(dance|dancing|tango|samba)\b/i), 'ask'],
  ['race', segsWith('race', /\b(race|faster than|photo finish)\b/i)],
  ['sound / vuvuzela', S.SEG.filter(sg => sg.phases.some(p => (p[2] || {}).vuvu) || sg.phases.some(([, L]) => L.some(l => /vuvuzela|horn/i.test(l[1]))))],
  ['«does not fit»', segsWith(null, /(doesn'?t|does not|won'?t) fit|stays outside|too big for/i)],
  ['ERROR', errs],
  ['«our kid»', segsWith(null, /\b(our (kid|child|baby)|notre enfant)\b/i)],
  ['food quarrel', S.SEG.filter(sg => sg.phases.some(([k, L]) => k !== 'birth' && L.some(l => /\b(baklava|croissant|food|tea\b|chocolate|pizza|pasta)/i.test(l[1]))) && sg.phases.some(([, L]) => new Set(L.filter(l => /baklava|food|croissant|tea\b/i.test(l[1])).map(l => l[0])).size >= 2)), 'owner'],   // owner 10.12: both food quarrels stay
  ['the hall laughs «Ha-ha»', segsWith(null, /\bha-ha/i), 'info2'] ];
for (const [nm, list, mode] of TR) { const where = [...new Set(list.map(pair))];
  if (where.length <= 1) info.push(`trick «${nm}»: ${where.length} ${where.join(', ')}`);
  else if (mode === 'info2' && where.length <= 2) info.push(`trick «${nm}»: ${where.length} ${where.join(', ')} (LONG_RULES: 1–2 times)`);
  else if (mode === 'owner2' && where.length <= 2 && list.every(sg => SCENE.confetti.includes(sg.kind))) info.push(`trick «${nm}»: ${where.join(', ')} (owner 10.12: only the bow and the award)`);
  else if (mode === 'owner') info.push(`trick «${nm}»: ${where.length} — ${where.join(', ')} (owner 10.12: keep)`);
  else (mode === 'ask' ? ask : red).push(`trick «${nm}»: ${where.length} times — ${where.join(', ')}`); }
// look-alike flags: 3 pairs allowed (owner 10.12: ID+MC, CH+DK, NO+SE), never two in a row
const LOOK = ['ID+MC', 'CH+DK', 'NO+SE'], rounds = S.SEG.filter(s => s.n), look = rounds.filter(s => LOOK.includes(`${s.a}+${s.b}`));
(look.length <= 3 ? info : red).push(`look-alike flag pairs: ${look.map(pair).join(', ')} (≤ 3 allowed)`);
for (let i = 1; i < rounds.length; i++) if (LOOK.includes(`${rounds[i].a}+${rounds[i].b}`) && LOOK.includes(`${rounds[i - 1].a}+${rounds[i - 1].b}`)) red.push(`look-alike pairs in a row: ${pair(rounds[i - 1])}, ${pair(rounds[i])}`);
// toothy grin: the library must draw no teeth (owner 10.12) — the teeth code is gone from the mouth functions
const lib = ['d2/fu_face.js', 'd2/fu_art.js', 'd2/fr_art.js'].map(f => [f, readFileSync(f, 'utf8')]);
const teeth = lib.filter(([f, s]) => /row\(-\.01 \* r|fillStyle = '#FFFFFF'; c\.fillRect\(-w, -\.05 \* r|'#FBF6EA'; c\.fill\(P2\)|c\.fillStyle = '#fff'; c\.fillRect\(-\.13/.test(s) || /function gulpTeeth\(c, r, g\) \{ (?!return;)/.test(s)).map(([f]) => f);
(teeth.length ? red : info).push(`trick «toothy grin»: teeth code in ${teeth.length ? teeth.join(', ') : 'no library file'} (frames: faces_sheet «зубы»)`);
console.log(`rounds ${n}, lines ${S.lines.length}\n${info.map(s => 'ok   ' + s).join('\n')}\n${ask.map(s => 'ASK  ' + s).join('\n') || 'ASK  none'}\n${red.length ? red.map(s => 'RED  ' + s).join('\n') : 'RED  none'}\nREPEATS: ${red.length ? 'КРАСНОЕ — ' + red.length : 'OK'}${ask.length ? ` (вопросов владельцу: ${ask.length})` : ''}`);
process.exit(red.length ? 1 : 0);
