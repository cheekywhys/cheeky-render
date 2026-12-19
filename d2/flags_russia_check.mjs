// d2/flags_russia_check.mjs — timing/frame check of flags_russia (no rendering): node d2/flags_russia_check.mjs > out/flags_russia/check.txt
// Reads FR.plan() and FR.headerBox(t) from d2/flags_russia.html: scene lengths (all 4 beats), events vs beats, the task's minimum
// durations (launch ≥0.6 s, transformation ≥0.8 s, the Druk on view ≥0.8 s), title+flag fully inside 1080x1920 in the first 0.3 s
// of every dark scene (and the whole time in the light half), the flag centre inside the frame at the symbol launch,
// and NO FROZEN BALL: every ball's own parameters (position, squash, tilt, eyes, mouth…) change from frame to frame at 30 fps.
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
await p.goto(pathToFileURL(resolve('d2/flags_russia.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 60000 });
const r = await p.evaluate(() => {
  const P = FR.plan(), box = [];
  for (let t = 0; t < P.end; t += 1 / 60) box.push(FR.headerBox(t));
  // balls frame by frame (30 fps), painted on a small scratch canvas
  const cv = document.createElement('canvas'); cv.width = 108; cv.height = 192; const c = cv.getContext('2d');
  const frames = [];
  for (let i = 0; i < Math.round(P.end * 30); i++) { const t = i / 30; window.FR_LOG = []; FR.draw(c, t, .1); frames.push({ t, scene: FR.sceneAt(t).k, balls: window.FR_LOG }); }
  window.FR_LOG = null;
  return { P, box, frames };
});
await b.close();
const { P, box, frames } = r, f = x => x.toFixed(3);
let bad = 0; const out = [];
const ok = (cond, msg) => { if (!cond) bad++; out.push((cond ? 'ok   ' : 'FAIL ') + msg); };
out.push(`beat grid (${P.beats.length}): ${P.beats.map(f).join(' ')}   end ${f(P.end)}`);
out.push('', 'SCENES (beats per scene 4,4,4,4,3,3,4,5; beat 0.55–0.76 s)');
const durs = P.scenes.map(s => s.dur), mean = durs.reduce((a, x) => a + x, 0) / durs.length;
// music_user2: beats per scene 4,4,4,4 | 3,3,4,5 (31 beats), the last beat cut by the 20.0 s end
const NBX = [4, 4, 4, 4, 3, 3, 3, 6];   // fix5: Bhutan 3, finale 6
for (const s of P.scenes) { const nb = NBX[s.k]; ok(s.beats.length === nb && s.dur >= .55 * nb - (s.k === 7 ? .35 : 0) && s.dur <= .76 * nb, `${s.k + 1} ${s.name.padEnd(13)} ${f(s.t0)}–${f(s.t1)}  ${f(s.dur)} s  ${nb} beats ${s.beats.map(f).join(' ')}`); }
out.push(`     mean ${mean.toFixed(3)} s, min ${Math.min(...durs).toFixed(3)}, max ${Math.max(...durs).toFixed(3)}; total ${f(P.end)} s`);
ok(Math.abs(P.scenes[4].t0 - 10.252) < .001 && Math.abs(P.beats[16] - 10.252) < .001, `drop scene starts on the measured hit 10.252 (beat 16)`);
ok(Math.abs(P.scenes[7].t1 - P.end) < .001 && P.end <= 20.0 + 1e-9, `last scene ends at the video end ${f(P.end)} ≤ 20.0 s (the track length; no silent tail); last beat ${f(P.end - P.scenes[7].beats[4])} s`);
// fix5: the only transformation (none in Bhutan), Russia-dragon ≥1.8 s from the flash to the crack, the loop ≥0.8 s
const rd = P.events.filter(e => e.scene === 7 && /transformation/.test(e.what)), LP = P.events.find(e => e.scene === 7 && /LOOP/.test(e.what)), rdOn = LP.t - rd[0].t;
ok(P.events.filter(e => e.kind === 'tf' && e.scene >= 6).length === 1 && rd.length === 1, `one transformation in scenes 7–8 (the finale only)`);
ok(rdOn >= 1.8 - 1e-9, `Russia-dragon on screen (flash → crack): ${f(rdOn)} s (task: ≥1.8); from the transformation done: ${f(rdOn - .8)} s`);
ok(LP.dur >= .8 - 1e-9 && Math.abs(LP.end - P.end) < .002, `loop (crack → frame 0): ${f(LP.dur)} s (task: ≥0.8), ends at the video end`);
const dk = P.events.find(e => e.scene === 6 && e.kind === 'dragon'); ok(dk.dur >= .8, `Bhutan: the Druk flight ${f(dk.dur)} s (task: ≥0.8)`);
out.push('', 'EVENTS (offset from its beat; min durations: launch ≥0.8 (fix2), transformation ≥0.8, the Druk on view ≥0.8)');
for (const e of P.events) {
  const need = e.kind === 'launch' ? .8 : e.kind === 'tf' || e.kind === 'dragon' ? .8 : 0;
  ok((e.follow || Math.abs(e.offset) <= .2) && e.dur >= need - 1e-9, `${e.scene + 1} ${f(e.t)} beat ${e.onBeat}${e.offset ? (e.offset > 0 ? '+' : '') + e.offset : ''}  ${f(e.dur)} s  ${e.what}${need ? `  (min ${need})` : ''}${e.follow ? '  [follows the previous action]' : ''}`);
}
out.push('', 'FRAME (title+flag box inside 0..1080 × 0..1920)');
for (const s of P.scenes) {
  const fr = box.filter(x => x.scene === s.k), first = fr.filter(x => x.lt < .3), inside = x => x.x0 >= 0 && x.x1 <= 1080 && x.y0 >= 0 && x.y1 <= 1920;
  const worst = a => a.reduce((m, x) => Math.min(m, x.y0, x.x0, 1080 - x.x1), 1e9);
  if (!s.dark) ok(fr.filter(x => x.lt > .15 && x.lt < s.dur - .13).every(inside), `${s.k + 1} light: title+flag inside the whole scene (outside slides), min margin ${worst(fr.filter(x => x.lt > .15 && x.lt < s.dur - .13)).toFixed(0)} px`);
  else ok(first.every(inside), `${s.k + 1} dark: title+flag inside in the first 0.3 s, min margin ${worst(first).toFixed(0)} px; zoom at end ×${fr[fr.length - 1].s.toFixed(2)}`);
  const atLaunch = fr.reduce((a, x) => Math.abs(x.lt - (s.beats[1] - s.t0)) < Math.abs(a.lt - (s.beats[1] - s.t0)) ? x : a);
  ok(atLaunch.flagCentreY > 0, `${s.k + 1} flag centre on screen at the launch (beat 1, lt ${f(s.beats[1] - s.t0)}): y ${atLaunch.flagCentreY.toFixed(0)}, flag top ${atLaunch.y0 < 0 ? 'cut' : 'in'} (box y0 ${atLaunch.y0.toFixed(0)})`);
}
out.push('', 'BALLS ALIVE (30 fps: a ball whose own parameters are identical to the previous frame = frozen)');
for (const s of P.scenes) {
  const fr = frames.filter(x => x.scene === s.k); let frozen = 0, total = 0; const where = [];
  for (let i = 1; i < fr.length; i++) {
    const prev = {}, cnt = {}; fr[i - 1].balls.forEach(x => { cnt[x.id] = (cnt[x.id] || 0) + 1; prev[x.id + cnt[x.id]] = x.k; });
    const cnt2 = {}; for (const x of fr[i].balls) { cnt2[x.id] = (cnt2[x.id] || 0) + 1; const key = x.id + cnt2[x.id]; if (!(key in prev)) continue; total++; if (prev[key] === x.k) { frozen++; if (where.length < 6) where.push(`${x.id}@${fr[i].t.toFixed(2)}`); } }
  }
  ok(frozen === 0, `${s.k + 1} ${s.name.padEnd(13)} ball-frames ${total}, frozen ${frozen}${where.length ? ' (' + where.join(' ') + ')' : ''}`);
}
out.push('', bad ? `${bad} FAIL` : 'ALL OK');
console.log(out.join('\n'));
