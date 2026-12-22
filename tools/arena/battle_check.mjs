// tools/arena/battle_check.mjs — long_arena_probe rule checks over the fight log + drawn frames:
//  1 fairness: the same hit (module, kind, sub, crit) = the same damage, crit = base × BCORE.CRIT; bow long shot stun = stunOf(distance)
//  2 HP 0 ⇔ knocked out (egg revive window allowed)   3 on main events the involved balls ≥ 12 % of frame height
//  4 text (title, panel, icons) not on faces           5 health bars not on faces
// usage: node tools/arena/battle_check.mjs   → prints OK / КРАСНОЕ lines, writes out/long_arena_probe/check.json
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/battle_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
const R = await p.evaluate(() => {
  const L = BATTLE.LOG, T = BATTLE.T, VW = BATTLE.VW, res = {};
  // 1 fairness
  const groups = {};
  for (const e of L) if (e.type === 'hit' || e.type === 'crit') { const k = `${e.mod}/${e.kind}/${e.sub || '-'}/${e.type}`; (groups[k] = groups[k] || new Set()).add(e.dmg); }
  const unfair = Object.entries(groups).filter(([, s]) => s.size > 1).map(([k, s]) => k + ':' + [...s].join(','));
  const critBad = Object.keys(groups).filter(k => k.endsWith('/crit')).filter(k => { const base = groups[k.replace('/crit', '/hit')]; return base && [...groups[k]][0] !== [...base][0] * BCORE.CRIT; });
  const stunOf = d => .8 + 2.4 * Math.min(1, d / 1000), bowBad = L.filter(e => e.type === 'stun' && e.mod === 'bow' && e.dist != null && Math.abs(e.dur - stunOf(e.dist)) > .01);
  res.fair = { groups: Object.fromEntries(Object.entries(groups).map(([k, s]) => [k, [...s]])), unfair, critBad, bowBad: bowBad.length };
  // 2 HP 0 ⇔ KO
  const koT = {}; for (const e of L) if (e.type === 'ko') koT[e.who] = e.t;
  const eggs = L.filter(e => e.type === 'egg').map(e => [e.who, e.t, (L.find(r => r.type === 'revive' && r.who === e.who) || { t: 1e9 }).t]);
  const hpBad = [];
  for (let t = 0; t <= T.END; t += 1 / 60) for (const id of VW.ids) { const f = VW.at(id, t), inEgg = eggs.some(([w, a, z]) => w === id && t >= a && t < z + .02);
    if (f.alive && f.hp <= 0 && !inEgg) hpBad.push(`${id}@${t.toFixed(2)} hp0 alive`); if (!f.alive && f.hp > 0) hpBad.push(`${id}@${t.toFixed(2)} out with hp ${f.hp}`); }
  for (const [id, t] of Object.entries(koT)) { const f = VW.at(id, t + .05); if (f.alive || f.hp > 0) hpBad.push(`${id} ko@${t} but alive/hp`); }
  res.hp = { ko: koT, bad: hpBad.slice(0, 10), n: hpBad.length };
  // 3 size on main events
  const EV = [['slam', T.slam + .05, ['MX', 'EG']], ['crit', T.crit + .3, ['JP', 'UA']], ['hole', T.hole + .5, ['EG']], ['beam', T.beam - .15, ['EG']], ['ko', T.egKO + .3, ['FR', 'MX']],
    ['hook', T.latch + .1, ['FR']], ['krUlt', T.krUlt + .05, ['KR']], ['jpStun', T.jpStun + .3, ['JP']]];
  res.size = EV.map(([n, t, ids]) => { const r = window.shot({ t, w: 1920, noImg: true }); const s = ids.map(id => { const f = r.faces.find(q => q.id === id); return [id, f ? +(2 * f.r / 1080 * 100).toFixed(1) : null]; });
    return { n, t: +t.toFixed(2), s, ok: s.every(([, v]) => v != null && v >= 12) }; });
  // 4 + 5 text and bars against faces, every 0.25 s
  const hit = (b, f, k = .8) => { const cx = Math.max(b.x0, Math.min(f.x, b.x1)), cy = Math.max(b.y0, Math.min(f.y, b.y1)); return Math.hypot(cx - f.x, cy - f.y) < f.r * k; };
  const txt = [], bars = [], own = [];
  for (let t = 0; t <= T.END; t += .25) { const r = window.shot({ t, w: 1920, noImg: true });
    for (const q of r.text) for (const f of r.faces) if (hit(q, f)) txt.push(`${t.toFixed(2)} ${q.kind} on ${f.id}`);
    for (const q of r.bars) for (const f of r.faces) if (hit(q, f, .6)) (q.id === f.id ? own : bars).push(`${t.toFixed(2)} bar ${q.id} on ${f.id}`); }
  // 6 (fix1) spacing: centres ≥ 1.3 diameters (squeezed depth, as the engine measures) outside grabs (hook / gloves pull), every frame
  const YS = .7, SEP = 2 * BATTLE.R * 1.3, near = []; let minD = 1e9;
  for (let t = 0; t <= T.END; t += 1 / 60) { const F = VW.ids.map(id => VW.at(id, t)).filter(f => f.alive && f.air < 20);
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const a = F[i], b2 = F[j]; if ([0, .05, .1].some(u => VW.at(a.id, t - u).pulled || VW.at(b2.id, t - u).pulled)) continue;   /* the grab and the 0.1 s right after its release */
      const d =Math.hypot(a.x - b2.x, (a.y - b2.y) * YS); minD = Math.min(minD, d);
      if (d < SEP * .97) near.push(`${t.toFixed(2)} ${a.id}-${b2.id} ${(d / (2 * BATTLE.R)).toFixed(2)}D`); } }
  res.space = { n: near.length, ex: near.slice(0, 6), minD: +(minD / (2 * BATTLE.R)).toFixed(2) };
  // 7 (fix1) faces of an event's participants: not covered by another ball (drawn in front) more than 30 % anywhere in the event window
  const W7 = [['slam', T.slam - .3, T.slam + 1, ['UA', 'MX', 'EG']], ['crit', T.crit - .3, T.crit + 1, ['JP', 'UA']], ['hole', T.hole + .2, T.beam - .1, ['EG', 'MX', 'FR']], ['ko', T.egKO - .5, T.egKO + .1, ['EG']],
    ['hook', T.frThrow, T.latch + .9, ['FR', 'US']], ['krUlt', T.krUlt - .3, T.krUlt + .4, ['KR']], ['jpStun', T.jpStun, T.jpStun + 1.5, ['JP']]];
  const cover = (f, others) => { let n = 0, k = 0; for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) { const x = f.x + (i / 7 - 1) * f.r, y = f.y + (j / 7 - 1) * f.r; if (Math.hypot(x - f.x, y - f.y) > f.r) continue; n++; if (others.some(o => Math.hypot(x - o.x, y - o.y) < o.r)) k++; } return k / n; };
  res.cover = W7.map(([n, t0, t1, ids]) => { let worst = 0, wt = 0, wid = ''; for (let t = t0; t <= t1; t += 1 / 15) { const r = window.shot({ t, w: 1920, noImg: true });
      ids.forEach(id => { const i = r.faces.findIndex(q => q.id === id); if (i < 0) return; const v = cover(r.faces[i], r.faces.slice(i + 1)); if (v > worst) { worst = v; wt = t; wid = id; } }); }
    return { n, worst: +(worst * 100).toFixed(1), t: +wt.toFixed(2), id: wid }; });
  res.text = { n: txt.length, ex: txt.slice(0, 8), all: txt }; res.bars = { own: own.length, exOwn: own.slice(0, 5), others: bars.length, exOthers: bars.slice(0, 5) };
  return res; });
mkdirSync('out/long_arena_probe', { recursive: true }); writeFileSync('out/long_arena_probe/check.json', JSON.stringify(R, null, 1));
const L = (ok, s) => console.log((ok ? 'OK       ' : 'КРАСНОЕ  ') + s);
L(!R.fair.unfair.length && !R.fair.critBad.length && !R.fair.bowBad, `1 честность урона: ${Object.keys(R.fair.groups).length} видов удара, разный урон: ${R.fair.unfair.length}, крит≠×2: ${R.fair.critBad.length}, стрела≠формула: ${R.fair.bowBad}`);
L(!R.hp.n, `2 здоровье 0 ⇔ вылет: нарушений ${R.hp.n} ${R.hp.bad.join('; ')} (вылеты: ${JSON.stringify(R.hp.ko)})`);
L(R.size.every(s => s.ok), `3 размер на событиях ≥12 %: ${R.size.map(s => `${s.n} ${s.s.map(([i, v]) => i + ' ' + v).join('/')}`).join(', ')}`);
L(!R.text.n, `4 текст не на лицах: ${R.text.n} ${R.text.ex.join('; ')}`);
L(!R.bars.own, `5 полоска не на своём лице: ${R.bars.own} ${R.bars.exOwn.join('; ')} (на чужом лице в толкучке: ${R.bars.others} ${R.bars.exOthers.join('; ')})`);
L(!R.space.n, `6 дистанция ≥1,3 диаметра (вне захватов): нарушений ${R.space.n} (минимум ${R.space.minD}D) ${R.space.ex.join('; ')}`);
L(R.cover.every(q => q.worst <= 30), `7 лицо участника события перекрыто ≤30 %: ${R.cover.map(q => `${q.n} ${q.worst}%${q.worst ? ' (' + q.id + ' ' + q.t + ')' : ''}`).join(', ')}`);
await b.close();
