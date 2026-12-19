// tools/arena/jungle2_clips.mjs — long_jungle_1 REWORK stage 3: three 5-second test clips of the MOTION ENGINE on the real island (960×540, 30 fps, silent):
//   path  — KE walks the path; NL rides the path, then leaves it for the jungle and pushes the bike beside him;
//   stair — MN and ES climb the temple only by the stair (slower on the steps) to the top platform;
//   river — RU crosses the log bridge, CO fords the river (slower, sunk to a third, splash rings + drops).
//   Every hero: the soft ground shadow, a step every 0.35 s (hop 6 % of the diameter, squash 8 % at touch-down), dust every 2nd step, routes by JMOVE (A* on the walk grid).
//   node tools/arena/jungle2_clips.mjs [path|stair|river …] → out/long_jungle_1/rework/stage3/<name>.mp4 + <name>_sheet.jpg + timeline (frames list) for the stop-list
import { createRequire } from 'node:module'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { mkdirSync, writeFileSync, rmSync } from 'node:fs'; import { spawnSync } from 'node:child_process'; import { tlRecorder } from '../../d2/tl_rec.mjs';
const pp = createRequire(resolve('package.json'))('puppeteer-core'); const OUT = 'out/long_jungle_1/rework/stage3'; mkdirSync(OUT, { recursive: true });
const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['path', 'stair', 'river', 'forest'], FPS = 30, DUR = 5;
await p.evaluate(() => {
  // a walker: a JMOVE route from a to b between t0 and t1 (ease in/out), standing before/after
  const walk = (id, a, bb, t0, t1) => { const r = JMOVE.route(a[0], a[1], bb[0], bb[1], id); return t => { const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, q = JMOVE.at(r, e), q2 = JMOVE.at(r, Math.min(1, e + .01));
    const moving = u > 0 && u < 1, sp = moving ? Math.sin(Math.PI * u) : 0; return { x: q.x, y: q.y, mv: moving ? .35 + .65 * sp : 0, dir: Math.sign(q2.x - q.x) || 1 }; }; };
  const chain = (id, P, T) => { const W = P.slice(1).map((pt, i) => walk(id, P[i], pt, T[i], T[i + 1])); return t => { let i = W.length - 1; for (let k = 0; k < W.length; k++) if (t <= T[k + 1]) { i = k; break; } return W[i](t); }; };
  window.CLIPS = {
    path: { cam: t => ({ x: lerp2(3250, 2930, t / 5), y: lerp2(3990, 4090, t / 5), z: 1.7 }), M: { KE: 'chewT', NL: 'smileT' }, EV: [[.2, 'walk on the path'], [2.6, 'NL leaves the path, pushes the bike']], H: { KE: walk('KE', [3420, 3945], [2760, 4235], .2, 4.9), NL: chain('NL', [[3330, 3985], [3000, 4130], [2960, 3930]], [0, 2.6, 4.9]) } },
    stair: { cam: t => ({ x: 5400, y: lerp2(3460, 2900, Math.min(1, t / 4.6)), z: 1.45 }), M: { MN: 'pressP', ES: 'smugP' }, EV: [[.1, 'walk to the stair'], [1.6, 'up the steps']], H: { MN: walk('MN', [5330, 3560], [5360, 2730], .1, 4.9), ES: walk('ES', [5480, 3600], [5440, 2745], .4, 5) } },
    river: { cam: t => ({ x: lerp2(6600, 6640, t / 5), y: lerp2(2420, 2230, t / 5), z: 1.3 }), M: { RU: 'tightT', CO: 'hmP' }, EV: [[.1, 'to the river'], [1.3, 'RU on the log'], [2.2, 'CO wades the ford']], H: { RU: walk('RU', [6860, 2560], [6650, 2160], .1, 4.6), CO: walk('CO', [6380, 2420], [6330, 2000], .2, 5) } },
    // stage 3b: VN (a hider) walks INTO the forest under the crowns and out again; KE (not a hider) takes the open ground around (crowns cost ×4)
    forest: { cam: t => ({ x: lerp2(4420, 4520, t / 5), y: lerp2(2600, 2700, t / 5), z: 1.05 }), M: { VN: 'smugP', KE: 'chewT' }, EV: [[.1, 'VN into the forest'], [2.5, 'VN out of the forest']], H: { VN: walk('VN', [4249, 2439], [4702, 2892], .1, 4.9), KE: walk('KE', [4200, 2500], [4690, 2950], .1, 5) } } };
  function lerp2(a, b2, u) { return a + (b2 - a) * Math.max(0, Math.min(1, u)); } window.lerp2 = lerp2;
  window.clipFrame = (name, t, T0) => { const C = window.CLIPS[name], cv = document.getElementById('out'); cv.width = 960; cv.height = 540; const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0);
    const cm = C.cam(t), T = T0 + t, actors = []; if (window.TL) TL.cam(cm.z);
    for (const [id, f] of Object.entries(C.H)) { const q = f(t); actors.push({ y: q.y, draw: g => JUNG.hero(g, id, T, { p: { x: q.x, y: q.y, ped: 0, mv: q.mv, dir: q.dir, air: 0, rot: 0, sx: 1, sy: 1, f: { mouth: C.M[id], brow: 'up', ride: 0 }, props: [], hide: false, alpha: 1, swim: false, fly: 0 } }) }); }
    if (name === 'river') actors.push({ y: 2480 - 300, draw: g => J1A.log(g, 6690, 2240, 6810, 2480, 46, T) });   // the log bridge (the plan draws it as an fx all video long)
    JISL.draw(c, cm, T, .5, actors); return cv.toDataURL('image/png'); };
});
for (const n of names) { const dir = join(OUT, '_f_' + n); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const tl = tlRecorder(FPS, { w: 1920, h: 1080 });
  for (let i = 0; i < FPS * DUR; i++) { await tl.begin(p, .5); const u = await p.evaluate((n, t) => window.clipFrame(n, t, 40), n, i / FPS); await tl.take(p); writeFileSync(join(dir, `f${String(i).padStart(4, '0')}.png`), Buffer.from(u.split(',')[1], 'base64')); }
  // the sound: the video's own music bed (mus0 from 40 s, the clips' game time), quiet fade in/out — a test clip, no new sounds
  const mp4 = join(OUT, n + '.mp4'); let r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', join(dir, 'f%04d.png'), '-ss', '40', '-t', String(DUR), '-i', 'out/long_jungle_1/sound/_tmp/mus0.wav', '-af', 'afade=t=in:d=0.3,afade=t=out:st=4.6:d=0.4', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-c:a', 'aac', '-b:a', '160k', '-shortest', mp4]); if (r.status) console.log(String(r.stderr));
  r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf', 'select=not(mod(n\\,15)),scale=480:-1,tile=5x2', '-frames:v', '1', join(OUT, n + '_sheet.jpg')]); if (r.status) console.log(String(r.stderr));
  const EV = await p.evaluate(n => window.CLIPS[n].EV, n); tl.write(join(OUT, n + '_timeline.json'), { end: DUR, events: EV.map(([t, name]) => ({ t, name })) });
  rmSync(dir, { recursive: true, force: true }); console.log('clip', n, mp4); }
await b.close();
