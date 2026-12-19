// tools/arena/jungle1_fight_check.mjs — long_jungle_1 «БОЙ» check (LONG_RULES §2б): from the live page (jungle1.html, JUNG.combat()):
//   1. a strike without an outcome = RED (every strike the plan draws — volleys, coconuts, bolts, punches, swipes, the tornado — and every 'lunge' act needs an attack record);
//   2. a fight (attacks chained by a shared fighter, gaps ≤ 8 s) longer than 20 s without a visible HP loss (≥ 10 % of someone, or an out) = RED;
//   3. nobody reaches 0 HP before his scripted out; the outs stay where they were (scene time, vs the last positions.json);
//   4. each ultimate 1–2 times, after the unlock; each of the 24 passives shows at least once; levels → A2 used after level 2.
//   node tools/arena/jungle1_fight_check.mjs  → out/long_jungle_1/fight_check.txt (exit 1 on RED)
import puppeteer from 'puppeteer-core'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/FAIL|Error/.test(m.text())) errs.push(m.text()); });
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const R = await p.evaluate(() => { const J = window.JUNG, C = J.combat(), P = J.P(), IDS = J.IDS;
  const hp = (id, s) => id === 'BOSS' ? J.bossHp(s) : id === 'JAG' ? 100 : J.hp(id, s);
  for (const q of C.atk) { const T = Array.isArray(q.t) ? q.t : [q.t]; q.hp = T.map(t => [t, +hp(t, q.s - .05).toFixed(1), +hp(t, q.s + .3).toFixed(1)]); if (q.res === 'stun' || q.res === 'counter') q.hpA = [+hp(q.a, q.s - .05).toFixed(1), +hp(q.a, q.s + .4).toFixed(1)]; }
  const outs = Object.fromEntries(IDS.map(id => [id, J.outAt(id)]));
  // HP at 0 before the out (scene step 0.05)
  const early = []; for (const id of IDS) { const o = outs[id]; for (let s = 0; s < Math.min(o, P.END); s += .05) if (J.hp(id, s) <= 0 && o - s > 1 / 30 + 1e-6) { early.push(   /* 19.12: the out is found on the frame grid (1/30 s) — less than a frame apart is the same moment */ [id, +s.toFixed(2), +o.toFixed(2)]); break; } }
  const hpAt = (id, s) => hp(id, s); const minHp = Object.fromEntries(IDS.map(id => { let m = 100; for (let s = 0; s < Math.min(outs[id], P.END); s += .1) m = Math.min(m, J.hp(id, s)); return [id, +m.toFixed(1)]; }));
  const fights = []; return { C, outs, early, minHp, V: (P.SLOW || []).filter(q => q.ult).length, slowAll: (P.SLOW || []).length, end: J.LEN, bossEnd: J.bossHp(P.W(302.6)) }; });
// fights: chain attacks by a shared fighter with gaps ≤ 8 s
const A = R.C.atk.slice().sort((x, y) => x.s - y.s), who = q => [q.a, ...(Array.isArray(q.t) ? q.t : [q.t])];
const F = []; for (const q of A) { const W = who(q); let f = F.find(f => q.s - f.b <= 8 && W.some(x => f.ids.has(x))); if (!f) { f = { a: q.s, b: q.s, va: q.v, vb: q.v, ids: new Set(), list: [] }; F.push(f); }
  f.b = q.s; f.vb = q.v; W.forEach(x => f.ids.add(x)); f.list.push(q); }
const red = [], row = [];
row.push(`атак с исходом: ${A.length} (${Object.entries(A.reduce((m, q) => (m[q.res] = (m[q.res] || 0) + 1, m), {})).map(([k, v]) => `${k} ${v}`).join(', ')}); ульт-замедлений ${R.V}, всего замедлений ${R.slowAll}; длина ${R.end.toFixed(1)} с`);
// 1. strikes without outcome
for (const s of R.C.strikes) if (!A.some(q => q.a === s.who && Math.abs(q.s - s.s) <= 1.0)) red.push(`удар без исхода: ${s.who} ${s.v.toFixed(1)} с`);
for (const l of R.C.lunges) if (!A.some(q => q.a === l.id && Math.abs(q.s - l.s) <= 1.2)) red.push(`выпад без исхода: ${l.id} ${l.v.toFixed(1)} с`);
for (const q of A) if (!['hit', 'crit', 'dodge', 'shield', 'parry', 'stun', 'counter'].includes(q.res)) red.push(`атака без исхода: ${q.a}→${q.t} ${q.v}`);
row.push(`удары, нарисованные планом: ${R.C.strikes.length}, все с исходом: ${R.C.strikes.every(s => A.some(q => q.a === s.who && Math.abs(q.s - s.s) <= 1)) ? 'да' : 'НЕТ'}; выпадов без записи: ${R.C.lunges.length}`);
// 2. fights
row.push('СХВАТКИ (видео, с): длина, участники, потеря здоровья');
for (const f of F) { const d = f.b - f.a; const loss = {}; for (const q of f.list) { for (const [t, h0, h1] of q.hp) loss[t] = (loss[t] || 0) + Math.max(0, h0 - h1) + (q.o && q.o.ko || q.ko ? 100 : 0); if (q.hpA) loss[q.a] = (loss[q.a] || 0) + Math.max(0, q.hpA[0] - q.hpA[1]) + (q.ko ? 100 : 0); }
  const mx = Math.max(0, ...Object.values(loss)); const tag = d > 20 && mx < 10 ? 'КРАСНОЕ' : 'ok';
  if (tag !== 'ok') red.push(`схватка ${f.va.toFixed(1)}–${f.vb.toFixed(1)} (${d.toFixed(1)} с) без заметной потери здоровья`);
  row.push(`  ${f.va.toFixed(1)}–${f.vb.toFixed(1)} ${d.toFixed(1)} с, атак ${f.list.length}: ${[...f.ids].join(' ')}; потери ${Object.entries(loss).filter(([, v]) => v > 0).map(([k, v]) => `${k} ${v >= 100 ? 'выбит' : Math.round(v) + '%'}`).join(', ') || '—'} → ${tag}`); }
// 3. HP / outs
for (const [id, s, o] of R.early) red.push(`${id}: здоровье 0 в ${s} с (сцена), а выбывает в ${o} с`);
row.push(`минимум здоровья до выбывания: ${Object.entries(R.minHp).map(([k, v]) => `${k} ${v}`).join(', ')}`);
if (existsSync('out/long_jungle_1/positions.json')) { const Pp = JSON.parse(readFileSync('out/long_jungle_1/positions.json', 'utf8')); const old = {}; for (const f of Pp.frames) for (const [id, q] of Object.entries(f.h)) if (q.out && old[id] == null) old[id] = f.s;
  const moved = Object.entries(R.outs).filter(([id, s]) => old[id] != null && Math.abs(old[id] - s) > .05).map(([id, s]) => `${id} ${old[id].toFixed(2)}→${s.toFixed(2)}`); row.push(`выбывания на месте (сцена, к прошлому positions.json): ${moved.length ? 'СДВИГ ' + moved.join(', ') : 'да'}`); if (moved.length) red.push('сдвинулись выбывания: ' + moved.join(', ')); }
row.push(`Страж: здоровье к падению ${R.bossEnd.toFixed(1)} %`); if (R.bossEnd > .5) red.push('Страж не добит к падению');
// 4. ults, passives, levels, A2
const UL = R.C.ult, byU = {}; UL.forEach(u => (byU[u.a] = byU[u.a] || []).push(u.v));
row.push(`УЛЬТЫ (откр. ${R.C.unlock.toFixed(1)} с): ${Object.entries(byU).map(([k, v]) => `${k} ${v.map(x => x.toFixed(1)).join('/')}`).join(', ')}`);
for (const [k, v] of Object.entries(byU)) { if (v.length > 2) red.push(`ульта ${k} ${v.length} раз`); if (v.some(x => x < R.C.unlock)) red.push(`ульта ${k} до открытия`); }
const NEEDU = ['KR', 'RU', 'GB', 'DE', 'PL', 'ES', 'GR', 'IE', 'CN', 'ID', 'PH', 'VN', 'TR', 'KE']; for (const k of NEEDU) if (!byU[k]) red.push(`ульта ${k} не показана`);
const PS = {}; R.C.pas.forEach(q => (PS[q.id] = PS[q.id] || []).push(q.v)); const ALL = 'KR RU GB DE PL ES GR NL PT CH IE CN ID PH VN TR MN SA MA KE ZA CO PE CU'.split(' ');
row.push(`ПАССИВКИ: ${ALL.map(k => `${k} ${(PS[k] || []).length}`).join(', ')}`); for (const k of ALL) if (!PS[k]) red.push(`пассивка ${k} не показана`);
row.push(`УРОВНИ: ${Object.entries(R.C.lv).filter(([, v]) => v.length).map(([k, v]) => `${k} →${v.length + 1} (${v.map(x => x.toFixed(0)).join(',')})`).join('; ')}`);
for (const q of A.filter(q => q.slot === 'A2')) { const L = R.C.lv[q.a] || []; if (!L.length || L[0] > q.v) red.push(`A2 ${q.a} в ${q.v} с до 2-го уровня`); }
const A2first = {}; A.filter(q => q.slot === 'A2').forEach(q => { if (!A2first[q.a]) A2first[q.a] = q.v; }); row.push(`A2 первое применение: ${Object.entries(A2first).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')}`);
row.push(`урон обычных попаданий: ${A.filter(q => q.res === 'hit' && q.dmg > 0 && q.slot !== 'U').map(q => q.dmg).join(' ')}; крит: ${A.filter(q => q.res === 'crit' && q.dmg).map(q => q.dmg).join(' ')}`);
if (errs.length) red.push('ошибки страницы: ' + errs.slice(0, 3).join(' | '));
await b.close();
const txt = `БОЙ: ${red.length ? 'КРАСНОЕ — ' + red.length : 'OK'}\n${red.map(r => '  ✗ ' + r).join('\n')}${red.length ? '\n' : ''}${row.join('\n')}\n`;
writeFileSync('out/long_jungle_1/fight_check.txt', txt); console.log(txt); process.exit(red.length ? 1 : 0);
