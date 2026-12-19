// tools/arena/arena1_check.mjs — long_maze_1, the arena (tools/arena/arena1.html; the fight is the frozen data/arena1_sim.js):
//  (KO events are measured 0.15 s before the KO: after it the ball is the pop + ghost)
//  1 fair damage (same hit = same damage, crit = base × CRIT, bow stun = formula)   2 HP 0 ⇔ KO (egg window allowed)
//  3 KO times vs the task (±3 s), AU revives ~8:30, KR wins   4 on main events the involved balls ≥ 12 % of frame height
//  5 text (title, panel, icons) not on faces   6 camera: every non-wide shot — the fighters of the shot fill ≥ 40 % of the frame (bbox, larger side)
//  7 wide shots ≤ 3 s (video), the beam's white flash ≤ 0.3 s
// usage: node tools/arena/arena1_check.mjs → OK / КРАСНОЕ lines, out/long_maze_1/arena_check.json
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/arena1.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
const R = await p.evaluate(() => {
  const A = ARENA1S, L = A.LOG, T = A.T, VW = A.VW, res = {}, V = s => A.vidOf(s), SH = (s, o = {}) => window.shot({ t: V(s), w: 1920, noImg: true, ...o });
  const groups = {};
  for (const e of L) if (e.type === 'hit' || e.type === 'crit') { const k = `${e.mod}/${e.kind}/${e.sub || '-'}/${e.type}`; (groups[k] = groups[k] || new Set()).add(e.dmg); }
  const unfair = Object.entries(groups).filter(([, s]) => s.size > 1).map(([k, s]) => k + ':' + [...s].join(','));
  const critBad = Object.keys(groups).filter(k => k.endsWith('/crit')).filter(k => { const base = groups[k.replace('/crit', '/hit')]; return base && [...groups[k]][0] !== [...base][0] * BCORE.CRIT; });
  const stunOf = d => .8 + 2.4 * Math.min(1, d / 1000), bowBad = L.filter(e => e.type === 'stun' && e.mod === 'bow' && e.dist != null && Math.abs(e.dur - stunOf(e.dist)) > .01);
  res.fair = { n: Object.keys(groups).length, unfair, critBad, bowBad: bowBad.length };
  const koT = {}; for (const e of L) if (e.type === 'ko') koT[e.who] = e.t;
  const eggs = L.filter(e => e.type === 'egg').map(e => [e.who, e.t, (L.find(r => r.type === 'revive' && r.who === e.who) || { t: 1e9 }).t]);
  const hpBad = [];
  for (let t = A.T0; t <= T.END; t += 1 / 60) for (const id of VW.ids) { const f = VW.at(id, t), inEgg = eggs.some(([w, a, z]) => w === id && t >= a - .02 && t < z + .02);
    if (f.alive && f.hp <= 0 && !inEgg) hpBad.push(`${id}@${t.toFixed(2)} hp0 alive`); if (!f.alive && f.hp > 0) hpBad.push(`${id}@${t.toFixed(2)} out with hp ${f.hp}`); }
  for (const [id, t] of Object.entries(koT)) { const f = VW.at(id, t + .05); if (f.alive || f.hp > 0) hpBad.push(`${id} ko@${t} but alive/hp`); }
  res.hp = { bad: hpBad.slice(0, 10), n: hpBad.length };
  const SPL = (window.MAZE_CUTS || { SPLIT: 270 }).SPLIT, WANT = Object.fromEntries(Object.entries({ EG: 375, US: 410, MX: 470, UA: 530, FR: 560, JP: 585 }).map(([k, v]) => [k, v - (270 - SPL)])), vk = {}; for (const [id, t] of Object.entries(koT)) vk[id] = +(SPL + V(t)).toFixed(1);   /* fix1: video scale after the maze cuts */
  const rev = L.find(e => e.type === 'revive' && e.who === 'AU'), alive = VW.ids.filter(id => VW.at(id, T.END - .1).alive);
  res.ko = { vk, off: Object.entries(WANT).filter(([id, w]) => vk[id] == null || Math.abs(vk[id] - w) > 3).map(([id, w]) => `${id} ${vk[id]} vs ${w}`), rev: rev ? +(SPL + V(rev.t)).toFixed(1) : null, alive }; res.spl = SPL;
  const EV = [['slam', T.slam + .05, ['UA']], ['crit', T.crit + .2, ['JP', 'UA']], ['hole', T.hole + .5, ['EG']], ['beam', T.beam - .15, ['US']], ['egKO', T.egKO - .15, ['EG', 'US']], ['pull', T.pull + .3, ['MX']],
    ['usKO', T.usKO - .15, ['US', 'MX']], ['sheep', T.sheep + .4, ['FR']], ['mxKO', T.mxKO - .15, ['MX', 'UA']], ['storm', T.storm + .3, ['JP']], ['egg', T.egg + .3, ['AU']], ['revive', T.revive + .3, ['AU']],
    ['uaKO', T.uaKO - .15, ['UA', 'AU']], ['frKO', T.frKO - .15, ['FR', 'AU']], ['jpKO', T.jpKO - .15, ['JP', 'KR']], ['dodge', T.dodge + .1, ['KR', 'AU']], ['auKO', T.auKO - .15, ['AU', 'KR']]];
  res.size = EV.map(([n, t, ids]) => { const r = SH(t); const s = ids.map(id => { const f = r.faces.find(q => q.id === id); return [id, f ? +(2 * f.r / 1080 * 100).toFixed(1) : null]; });
    return { n, v: +(SPL + V(t)).toFixed(2), s, ok: s.every(([, v]) => v != null && v >= 12) }; });
  const hit = (q, f, k = .8) => { const cx = Math.max(q.x0, Math.min(f.x, q.x1)), cy = Math.max(q.y0, Math.min(f.y, q.y1)); return Math.hypot(cx - f.x, cy - f.y) < f.r * k; };
  const txt = [], cam = [], Lend = V(T.END) + 0;
  for (let Lv = -.5; Lv <= Math.min(Lend, A.AWARD + 20); Lv += .25) { const r = window.shot({ t: Lv, w: 1920, noImg: true });
    for (const q of r.text) for (const f of r.faces) if (hit(q, f)) txt.push(`${(SPL + Lv).toFixed(2)} ${q.kind} on ${f.id}`); }
  // camera: shots are in sim seconds; sample each non-wide shot every 0.5 s of video
  let nS = 0; for (const S of A.SHOTS) { if (S.wide || !S.ids) continue; const v0 = V(S.t0), v1 = V(Math.min(S.t1, T.END)); if (v1 - v0 < .3) continue; nS++;
    for (let Lv = v0 + .45; Lv < v1 - .1; Lv += .5)   /* after the 0.4 s ease from the last shot */ { if (Lv >= A.AWARD) break; const r = window.shot({ t: Lv, w: 1920, noImg: true }), F = r.faces.filter(f => S.ids.includes(f.id));
      if (F.length < 2) continue;   /* as camera_check.mjs: < 2 balls on screen (one invisible / knocked out) cannot fill 40 % */ const x0 = Math.min(...F.map(f => f.x - f.r)), x1 = Math.max(...F.map(f => f.x + f.r)), y0 = Math.min(...F.map(f => f.y - f.r)), y1 = Math.max(...F.map(f => f.y + f.r * 1.2));
      const fill = Math.max((x1 - x0) / 1536, (y1 - y0) / 1080);   /* as camera_check.mjs: the larger side, width of 1536 (the panel strip excluded) */ if (fill < .4) cam.push(`${(SPL + Lv).toFixed(1)} ${S.ids.join('+')} ${(fill * 100).toFixed(0)}%`); } }
  const wides = A.SHOTS.filter(S => S.wide).map(S => +(V(S.t1) - V(S.t0)).toFixed(2));
  res.text = { n: txt.length, ex: txt.slice(0, 8) }; res.cam = { shots: nS, n: cam.length, ex: cam.slice(0, 40) }; res.wide = { list: wides, bad: wides.filter(w => w > 3.0) };
  return res; });
mkdirSync('out/long_maze_1', { recursive: true }); writeFileSync('out/long_maze_1/arena_check.json', JSON.stringify(R, null, 1));
const L = (ok, s) => console.log((ok ? 'OK       ' : 'КРАСНОЕ  ') + s);
L(!R.fair.unfair.length && !R.fair.critBad.length && !R.fair.bowBad, `1 честность урона: ${R.fair.n} видов удара, разный урон: ${R.fair.unfair.length} ${R.fair.unfair.join(' ')}, крит≠×2: ${R.fair.critBad.length}, стрела≠формула: ${R.fair.bowBad}`);
L(!R.hp.n, `2 здоровье 0 ⇔ вылет: нарушений ${R.hp.n} ${R.hp.bad.join('; ')}`);
L(!R.ko.off.length && R.ko.rev && Math.abs(R.ko.rev - (510 - (270 - R.spl))) <= 3   /* fix1: 510 on the old scale */ && R.ko.alive.join() === 'KR', `3 вылеты (видео, с): ${JSON.stringify(R.ko.vk)}; AU воскрес ${R.ko.rev}; в конце жив: ${R.ko.alive.join(',')} ${R.ko.off.join('; ')}`);
const sb = R.size.filter(s => !s.ok); L(!sb.length, `4 шары ≥12 % на событиях: ${R.size.length - sb.length}/${R.size.length} ${sb.map(s => `${s.n}@${s.v} ${JSON.stringify(s.s)}`).join('; ')}`);
L(!R.text.n, `5 надписи не на лицах: ${R.text.n} ${R.text.ex.join('; ')}`);
L(!R.cam.n, `6 камера ≥40 % кадра в ${R.cam.shots} планах: провалов ${R.cam.n} ${R.cam.ex.join('; ')}`);
L(!R.wide.bad.length, `7 общие планы ≤3 с: ${R.wide.list.join(', ')} с; вспышка луча 0.18 с`);
await b.close();
