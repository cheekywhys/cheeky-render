// tools/arena/squid_g1_check.mjs — checks of long_squid_g1 WITHOUT video (positions.json + the scene's tlMeta / camera / speech):
//   node tools/arena/squid_g1_check.mjs [positions.json]
// 1 ПОВТОРЫ: fire / ice / chem 1×, scope ≤ 2, sniper close-up ≤ 2, причины в 0:45–2:20 ≤ 2× каждая, выкрики стран ≤ 8 и все разные страны.
// 2 ВЫБЫВАНИЯ: 24 всего (4 зонда + 12 + 8 залп), за линией 36, «LEFT: 36» в конце.
// 3 ПАДЕНИЯ (по tlMeta): каждое ≥ 1,2 с; лёд: мороз ≈ 0,8 с, трещины+осколки ≈ 1,0 с; химия: зелёный + бег ≈ 1,2 с от позеленения.
// 4 СТОП-ЛИСТ ДЛИННЫХ по таймлайну: первое событие ≤ 5 с, к 30 с ≥ 3 событий, нет промежутка > 8 с без события.
// 5 КАМЕРА: масштаб ≥ 1,00 всегда; шаг к выбыванию 0,3–0,5 с (вход); рывков нет (скачок центра > 400 px за 1/60 с только на склейках прицела/крупного).
// 6 ТОЛПА: лидеры / отстающие на 45, 60, 90, 120, 145 с; мин. расстояние между живыми не за линией.
// 7 РЕЧЬ: реплики не налезают друг на друга (кроме куклы под выкриком ≤ 0,3 с), таймер-реплики у своих отметок (02:00, 01:00, 00:10).
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const pos = JSON.parse(readFileSync(process.argv[2] || 'out/long_squid_g1/positions.json', 'utf8'));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 0, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/squid_g1.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
await p.evaluate(q => window.setData(q), pos);
const D = await p.evaluate(() => { const S = SQUID;
  const cam = []; for (let f = 0; f <= S.DUR * 60; f++) { const k = S.camField(f / 60); cam.push([k.x, k.y, k.z]); }
  return { meta: S.tlMeta(), cam, speech: S.speech(), closes: S.CLOSES.map(q => ({ ...q })), scopes: S.SCOPES.map(q => ({ ...q })), steps: S.STEPS, dur: S.DUR, END: S.END }; });
await b.close();
const out = [], bad = []; const line = (ok, s) => { out.push(`  ${ok ? 'OK     ' : 'КРАСНОЕ'} ${s}`); if (!ok) bad.push(s); };
const shots = pos.events.filter(e => e.type === 'shot'), kinds = k => shots.filter(e => e.kind === k).length;
// 1
line(kinds('fire') === 1 && kinds('ice') === 1 && kinds('chem') === 1, `особые смерти: огонь ${kinds('fire')}, лёд ${kinds('ice')}, химия ${kinds('chem')} (по 1×)`);
line(D.scopes.length <= 2 && D.closes.length <= 2, `прицел ${D.scopes.length}× (${D.scopes.map(q => q.id + ' ' + q.a.toFixed(1)).join(', ')}), крупный снайпер ${D.closes.length}× (${D.closes.map(q => q.id + ' ' + q.a.toFixed(1)).join(', ')}) — ≤ 2 каждого`);
const rs = {}; shots.filter(e => e.t >= 45 && e.t < 140).forEach(e => rs[e.reason] = (rs[e.reason] || 0) + 1);
line(Object.values(rs).every(n => n <= 2), `причины 0:45–2:20: ${Object.entries(rs).map(([k, n]) => k + ' ' + n).join(', ')} (≤ 2×)`);
const shout = D.speech.filter(L => !['DOLL', 'SPK'].includes(L.who)), sw = shout.map(L => L.who);
line(shout.length <= 8 && new Set(sw).size === sw.length, `выкрики стран ${shout.length}: ${shout.map(L => `${L.who} «${L.text}» ${L.start.toFixed(1)}`).join('; ')}`);
// 2
const crossed = pos.events.filter(e => e.type === 'cross').length;
line(shots.length === 24 && crossed === 36 && shots.filter(e => e.key === 'MASS').length === 8 && 60 - shots.length === 36, `выбывших ${shots.length} (залп ${shots.filter(e => e.key === 'MASS').length}), за линией ${crossed}, осталось ${60 - shots.length}`);
// 3
const acts = D.meta.actions, dd = a => a.end - a.start;
const falls = acts.filter(a => /falls/.test(a.name)), shortF = falls.filter(a => dd(a) < 1.2 - 1e-6);
line(!shortF.length, `падений ${falls.length}, короче 1,2 с: ${shortF.length ? shortF.map(a => a.name + ' ' + dd(a).toFixed(2)).join(', ') : 'нет'} (мин ${Math.min(...falls.map(dd)).toFixed(2)} с)`);
const fr = acts.find(a => /ice: freezes/.test(a.name)), sh = acts.find(a => /ice: cracks/.test(a.name)), ch = acts.find(a => /chem: green/.test(a.name)), cp = acts.find(a => /partner pop/.test(a.name));
line(fr && Math.abs(dd(fr) - .8) <= .15 && sh && Math.abs(dd(sh) - 1.0) <= .2, `лёд: мороз ${dd(fr).toFixed(2)} с (≈0,8), трещины+осколки ${dd(sh).toFixed(2)} с (≈1,0)`);
line(ch && dd(ch) >= 1.2 && cp && dd(cp) >= .5, `химия: зелёный + паника ${dd(ch).toFixed(2)} с (≥1,2), удар + оба лопаются ${dd(cp).toFixed(2)} с`);
const fireA = acts.find(a => /fire/.test(a.name)); line(fireA && dd(fireA) >= 1.2, `огонь (зонд): ${dd(fireA).toFixed(2)} с`);
// 4
const ev = [...D.meta.events.map(e => e.t), ...D.speech.map(L => L.start)].filter(t => t <= D.dur).sort((a, b) => a - b);
let gap = 0, gapAt = 0; for (let i = 1; i < ev.length; i++) if (ev[i] - ev[i - 1] > gap) { gap = ev[i] - ev[i - 1]; gapAt = ev[i - 1]; }
gap = Math.max(gap, D.dur - ev[ev.length - 1]);
line(ev[0] <= 5 && ev.filter(t => t <= 30).length >= 3 && gap <= 8, `события: первое ${ev[0].toFixed(2)} с (≤5), к 30 с ${ev.filter(t => t <= 30).length} (≥3), самый длинный промежуток ${gap.toFixed(2)} с с ${gapAt.toFixed(1)} (≤8)`);
// 5
const cuts = [...D.closes, ...D.scopes].flatMap(q => [q.a, q.b]);
let zmin = 9, zAt = 0, jump = 0, jAt = 0; D.cam.forEach((k, f) => { if (k[2] < zmin) { zmin = k[2]; zAt = f / 60; } if (f) { const pr = D.cam[f - 1], j = Math.hypot(k[0] - pr[0], k[1] - pr[1]);
  const v = f / 60, inStep = D.steps.some(s => (v >= s.v0 && v <= s.v0 + s.tin + 1 / 60) || (v >= s.v1 && v <= s.v1 + s.tout + 1 / 60)) || (v >= D.END.step && v <= D.END.step + .5);
  if (j > jump && !inStep && !cuts.some(c => Math.abs(c - v) < 2 / 60)) { jump = j; jAt = v; } } });
const badSt = D.steps.filter(s => s.tin > .002 && (s.tin < .3 - 1e-9 || s.tin > .5 + 1e-9 || s.tout < .3 || s.tout > .6));
line(!badSt.length, `камера: шагов ${D.steps.length}, вход 0,3–0,5 с / выход ≤ 0,6 с: ${badSt.length ? 'нарушают ' + badSt.map(s => s.v0.toFixed(1)).join(', ') : 'все'} (вход-склейка после крупного снайпера — мгновенно, это склейка)`);
line(zmin >= 1 - 1e-9, `камера: мин. масштаб ${zmin.toFixed(3)} (${zAt.toFixed(2)} с)`);
line(jump <= 40, `камера: самый резкий сдвиг центра ${jump.toFixed(1)} px за кадр 1/60 вне шагов и склеек (${jAt.toFixed(2)} с, ≤ 40)`);
// 6
const F = t => pos.frames[Math.min(pos.frames.length - 1, Math.round(t * pos.fps))], pct = x => (1400 - x) / 980 * 100;
const crowd = [45, 60, 90, 120, 145].map(t => { const xs = F(t).filter(q => q[2] === 0).map(q => q[0]).sort((a, b) => a - b), n = xs.length;
  const lead = xs.slice(0, 5).reduce((a, b) => a + b, 0) / Math.min(5, n), lag = xs.slice(n - 5).reduce((a, b) => a + b, 0) / Math.min(5, n);
  return `${t} с: идут ${n}, лидеры ${pct(lead).toFixed(0)} %, отстающие ${pct(lag).toFixed(0)} %`; });
let mind = 1e9, mAt = 0; pos.frames.forEach((Fr, f) => { if (f % 3) return; for (let i = 0; i < 60; i++) for (let j = i + 1; j < 60; j++) { if (Fr[i][2] || Fr[j][2]) continue;
  const d = Math.hypot(Fr[i][0] - Fr[j][0], Fr[i][1] - Fr[j][1]); if (d < mind) { mind = d; mAt = f / pos.fps; } } });
line(mind >= 58, `толпа: ${crowd.join(' | ')}; мин. расстояние между идущими ${mind.toFixed(1)} px (${mAt.toFixed(2)} с, ≥ 58)`);
// 7
const sp = [...D.speech].sort((a, b) => a.start - b.start); let ov = [];
for (let i = 1; i < sp.length; i++) for (let j = 0; j < i; j++) { const o = Math.min(sp[i].end, sp[j].end) - sp[i].start; if (o > .3 && !(sp[i].who === 'DOLL' && sp[j].who === 'DOLL')) ov.push(`${sp[j].who}/${sp[i].who} ${sp[i].start.toFixed(1)} (${o.toFixed(2)} с)`); }
line(!ov.length, `речь: ${sp.length} реплик, наложений > 0,3 с: ${ov.length ? ov.join(', ') : 'нет'}`);
const tm = s => { const L = sp.find(L => L.who === 'SPK' && L.text && L.text.startsWith(s)); return L ? L.start : null; };
const two = tm('Two'), one = tm('One'), ten = tm('Ten'), over = tm('Game one is');
line(two != null && Math.abs(two - 30) <= 2 && one != null && Math.abs(one - 90) <= 2 && ten != null && Math.abs(ten - 140) <= 1.5 && over != null && over > 150,
  `таймер-реплики: «Two minutes» ${two?.toFixed(1)} (02:00 = 30 с), «One minute» ${one?.toFixed(1)} (01:00 = 90 с), «Ten seconds» ${ten?.toFixed(1)} (00:10 = 140 с), «Game one is over» ${over?.toFixed(1)}`);
console.log(out.join('\n'));
console.log(`SQUID_G1_CHECK: ${bad.length ? 'КРАСНОЕ — ' + bad.length : 'OK'}`);
if (bad.length) process.exit(1);
