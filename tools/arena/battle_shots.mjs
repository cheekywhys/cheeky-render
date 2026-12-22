// tools/arena/battle_shots.mjs — long_arena_probe stage 1 key frames → out/long_arena_probe/keys:
//   review_pack.png (9 moments, 1280×720 each), k_*.png (the same at full 1920×1080), faces_sheet.png (face crops from close-ups: emotions + mouths),
//   heroes_sheet.png (8 heroes big, weapon in hand, flag share), weapons_sheet.png (8 weapons + 3 artifacts), arena_wide.png (1920×1080).
// usage: node tools/arena/battle_shots.mjs
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const OUT = 'out/long_arena_probe/keys'; mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/battle_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
const T = await p.evaluate(() => BATTLE.T); console.log('T', JSON.stringify(T));
const save = (name, url) => writeFileSync(join(OUT, name), Buffer.from(url.split(',')[1], 'base64'));
const KEYS = [[1.5, 'hook', 'выход из ворот + оружие'], [8.2, 'melee', 'общая свалка'], [T.slam + .1, 'slam', 'UA: удар о землю'], [T.crit + .12, 'crit', 'JP из невидимости: КРИТ'],
  [T.hole + .6, 'hole', 'EG: чёрная дыра'], [T.beam + .2, 'beam', 'US: луч в центр дыры'], [T.egKO + 1.3, 'ko', 'EG вылетел'], [T.latch + .15, 'chain', 'FR: крюк тянет US'], [T.jpStun + .2, 'stun', 'KR: стрела → JP оглушена']];
// review pack + full-size keys
const pack = await p.evaluate(async (KEYS) => {
  const W = 1280, H = 720, S = document.createElement('canvas'); S.width = W * 3; S.height = H * 3; const g = S.getContext('2d'), out = document.getElementById('out'), full = {};
  for (let i = 0; i < KEYS.length; i++) { const [t, key, label] = KEYS[i]; const r = window.shot({ t, w: 1920 }); full[key] = r.url;
    g.drawImage(out, (i % 3) * W, Math.floor(i / 3) * H, W, H);
    g.font = '900 34px "Arial Black"'; g.lineWidth = 7; g.strokeStyle = '#000'; g.fillStyle = '#FFF'; const s = `${t.toFixed(2)} s — ${label}`, x = (i % 3) * W + 24, y = Math.floor(i / 3) * H + H - 26; g.strokeText(s, x, y); g.fillText(s, x, y); }
  return { url: S.toDataURL('image/png'), full }; }, KEYS);
save('review_pack.png', pack.url); for (const [k, u] of Object.entries(pack.full)) save(`k_${k}.png`, u);
console.log('review_pack ok');
// faces: close-up frames, crop each big face (≤ 3 per hero, different moments)
const faces = await p.evaluate(async (T0, T1) => {
  const C = 300, cols = 8, got = [], per = {}, out = document.getElementById('out');
  const tmp = document.createElement('canvas'); tmp.width = C; tmp.height = C; const tg = tmp.getContext('2d');
  const crops = [];
  for (let t = T0; t <= T1; t += .7) { if (t > BATTLE.T.beam - .2 && t < BATTLE.T.beam + .9) continue;   // the beam flash whites the frame out
    const r = window.shot({ t, w: 1920, noImg: true });
    const pan = r.text.find(q => q.kind === 'panel');
    for (const f of r.faces) { if (f.r < 44 || (per[f.id] || 0) >= 3) continue; if (got.some(q => q.id === f.id && Math.abs(q.t - t) < 9)) continue;
      const h = f.r * 1.3; if (f.x - h < 0 || f.x + h > 1920 || f.y - h < 0 || f.y + h > 1080) continue;   // the whole face in frame
      if (pan && f.x + f.r > pan.x0 && f.x - f.r < pan.x1 && f.y + f.r > pan.y0 && f.y - f.r < pan.y1) continue;   // not under the panel
      if (r.faces.some(o => o !== f && Math.hypot(o.x - f.x, o.y - f.y) < 1.5 * f.r)) continue;   // not covered by another hero
      per[f.id] = (per[f.id] || 0) + 1; got.push({ id: f.id, t, mouth: f.mouth });
      const c2 = document.createElement('canvas'); c2.width = C; c2.height = C; const g2 = c2.getContext('2d'); const s = f.r * 2.6; g2.drawImage(out, f.x - s / 2, f.y - s / 2, s, s, 0, 0, C, C);
      g2.font = '900 20px "Arial Black"'; g2.lineWidth = 5; g2.strokeStyle = '#000'; g2.fillStyle = '#FFF'; const lab = `${f.id} ${t.toFixed(1)}s ${f.mouth || ''}`; g2.strokeText(lab, 8, C - 10); g2.fillText(lab, 8, C - 10);
      crops.push(c2); } }
  const rows = Math.ceil(crops.length / cols), S = document.createElement('canvas'); S.width = C * cols; S.height = C * rows; const g = S.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, S.width, S.height);
  crops.forEach((c2, i) => g.drawImage(c2, (i % cols) * C, Math.floor(i / cols) * C));
  return { url: S.toDataURL('image/png'), got, per }; }, 6.5, 44);
save('faces_sheet.png', faces.url); console.log('faces', faces.got.length, JSON.stringify(faces.per));
// heroes sheet: 8 heroes big, 4 × 2, 1280 wide each
const heroes = await p.evaluate(async () => {
  const W = 1280, H = 720, S = document.createElement('canvas'); S.width = W * 4; S.height = H * 2; const g = S.getContext('2d'), out = document.getElementById('out'), share = {};
  const ids = BATTLE.CAST.map(d => d.id);
  ids.forEach((id, i) => { const r = window.heroShot(id, 3.3 + i * .37, W, i % 2 ? .55 : -1); share[id] = r.share; g.drawImage(out, (i % 4) * W, Math.floor(i / 4) * H);
    const d = BATTLE.CAST[BATTLE.IX[id]], Wm = BCORE.W[d.weapon], Am = d.artifact ? BCORE.A[d.artifact] : null;
    g.font = '900 40px "Arial Black"'; g.lineWidth = 8; g.strokeStyle = '#000'; g.fillStyle = '#FFF';
    const lab = `${id} — ${Wm.name}${Wm.ult ? ' / ult ' + Wm.ult.name : ''}${Am ? ' / ' + Am.name : ''}`, lab2 = `flag ${share[id] == null ? '?' : share[id].all.toFixed(1) + ' %'}`;
    const x = (i % 4) * W + 26, y = Math.floor(i / 4) * H + 58; g.strokeText(lab, x, y); g.fillText(lab, x, y); g.strokeText(lab2, x, y + 52); g.fillText(lab2, x, y + 52); });
  return { url: S.toDataURL('image/png'), share }; });
save('heroes_sheet.png', heroes.url); console.log('flag share', JSON.stringify(heroes.share));
// weapons + artifacts: 11 icons, 4 per row, 600 × 600 cells
const weap = await p.evaluate(async () => {
  const C = 600, list = [...BATTLE.CAST.map(d => ['w', d.weapon]), ['a', 'cloak'], ['a', 'sheep'], ['a', 'egg']], cols = 4, rows = Math.ceil(list.length / cols);
  const S = document.createElement('canvas'); S.width = C * cols; S.height = C * rows; const g = S.getContext('2d'); g.fillStyle = '#16111F'; g.fillRect(0, 0, S.width, S.height);
  list.forEach(([k, key], i) => { const x = (i % cols) * C, y = Math.floor(i / cols) * C; g.save(); g.translate(x + C / 2, y + C * .46); BATTLE.drawIcon(g, k, key, C * .62, 1.3 + i * .21); g.restore();
    const M = k === 'w' ? BCORE.W[key] : BCORE.A[key]; g.font = '900 34px "Arial Black"'; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#000'; g.fillStyle = '#FFF';
    const lab = `${M.name}${k === 'a' ? ' (artifact)' : ''}`; g.strokeText(lab, x + C / 2, y + C - 40); g.fillText(lab, x + C / 2, y + C - 40); });
  return S.toDataURL('image/png'); });
save('weapons_sheet.png', weap); console.log('weapons ok');
// the arena: the wide shot at its quietest second (1920 × 1080)
const wide = await p.evaluate(t => window.shot({ t, w: 1920 }).url, T.WIDE + 1.5); save('arena_wide.png', wide); console.log('arena_wide ok');
await b.close();
