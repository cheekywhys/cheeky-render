// tools/arena/jungle2_studio.mjs — long_jungle_1 REWORK stage 2: each new object drawn alone over its own piece of the island (window.isl), full size (800×800 crop).
//   node tools/arena/jungle2_studio.mjs name1 name2 … → out/long_jungle_1/rework/after/<name>.png     (names: see V below; no names = all)
import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { mkdirSync, writeFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core'); const OUT = 'out/long_jungle_1/rework/after'; mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const names = process.argv.slice(2);
const res = await p.evaluate(names => {
  const out = document.getElementById('out'), R = 55, JBEAST = 0;
  const ball = (id, x, y, t, o = {}) => ({ id, x, y, r: R, t, shadow: 0, look: [0, -.3], lid: 0, brow: o.brow || 'worried', browK: 1.2, wide: 1, happy: 0, squint: 0, fear: 1, jit: [0, 0], mouth: 'gaspP', mouthK: 1, sx: 1, sy: 1, mouthY: 0, under: [], inside: [], props: [], over: [] });
  // [x, y, S (world size of the crop), t, draw(c, t)] — draw in world coordinates over the island
  const V = {
    guardian_idle: [5400, 2880, 520, 3, (c, t) => JART.guardian(c, 5400, 3020, 50, { t, pose: 'idle', eyes: 1, rage: .5 })],
    guardian_punch: [5400, 2880, 620, 3.3, (c, t) => JART.guardian(c, 5400, 3020, 50, { t, pose: 'punch', u: .4, dir: 1, eyes: 1, rage: 1 })],
    guardian_rise: [5400, 2880, 620, 3, (c, t) => JART.guardian(c, 5400, 3020, 50, { t, pose: 'rise', u: .6, eyes: 1 })],
    guardian_off: [5400, 2880, 520, 3, (c, t) => JART.guardian(c, 5400, 3020, 50, { t, pose: 'idle', eyes: 0, rage: .2 })],
    plane_drop: [5400, 2900, 1100, 3.2, (c, t) => { c.save(); c.translate(5560, 3060); c.fillStyle = 'rgba(10,24,20,.3)'; JST.c130(c, 1, t, { shadow: 1 }); c.restore(); c.save(); c.translate(5450, 2850); JST.c130(c, 1, t, { ramp: 1 }); c.restore();
      const bx = 5080, by = 2840; JST.ballChute(c, 'RU', bx - 80, by + 120, R, t, .35); FUF.ball(c, ball('RU', bx - 80, by + 120, t)); }],
    plane_supply: [5400, 2900, 1100, 3.2, (c, t) => { c.save(); c.translate(5450, 2850); JST.c130(c, 1, t, {}); c.restore(); }],
    chutes: [5400, 2900, 700, 3.2, (c, t) => { for (const [id, x, y, alt] of [['ZA', 5200, 3000, 260], ['NL', 5420, 2960, 160], ['CO', 5620, 3020, 320]]) { JST.chuteShadow(c, x, y + alt, R, alt); JST.ballChute(c, id, x, y, R, t + x * .001, 1); FUF.ball(c, ball(id, x, y, t)); JST.ballHarness(c, x, y, R); } }],
    crate_close: [5400, 2950, 520, 3.2, (c, t) => { JST.crateBox(c, 5290, 3060, 90, false); JST.crateBox(c, 5500, 3060, 90, true); }],
    crate_chute: [5400, 2700, 700, 3.2, (c, t) => J1A.crate(c, 1.6, { x: 5400, y: 3000, PILLAR: 0, DROP: 1, LAND: 3, OPEN: 99 })],
    snare_set: [2950, 4040, 520, 3.2, (c, t) => JART.snareLoop(c, 2950, 4124, R, 0)],
    snare_hang: [2950, 3900, 620, 3.2, (c, t) => { const h = JART.snare(c, 2950, 4120, R, t); c.save(); c.translate(h.x, h.y); c.rotate(h.rot); FUF.ball(c, ball('MN', 0, 0, t, { brow: 'worried' })); c.restore(); JART.snareLoop(c, h.x, h.y, R, h.rot); }],
    quicksand_close: [2650, 4330, 520, 3.2, (c, t) => { JART.quicksand(c, 2650, 4350, R, t); FUF.ball(c, ball('SA', 2650, 4350 + R * .9, t)); JART.quicksandFront(c, 2650, 4350, R, t, .45); }],
    volcano_close: [5400, 2850, 900, 3.2, (c, t) => JST.volcano(c, 5400, 3100, 300, 230, t, 1, 1, 1)],
  };
  const done = [];
  for (const [n, [x, y, S, t, f]] of Object.entries(V)) { if (names.length && !names.includes(n)) continue; const z = 800 / S;
    window.isl({ x, y, z, t, w: 1920 }); const c = out.getContext('2d'); c.save(); c.setTransform(z, 0, 0, z, 960 - x * z, 540 - y * z); f(c, t); c.restore();
    const d = document.createElement('canvas'); d.width = d.height = 800; d.getContext('2d').drawImage(out, 560, 140, 800, 800, 0, 0, 800, 800); done.push([n, d.toDataURL('image/png')]); }
  return done; }, names);
for (const [n, u] of res) writeFileSync(`${OUT}/${n}.png`, Buffer.from(u.split(',')[1], 'base64'));
console.log('studio', res.map(r => r[0]).join(' ')); await b.close();
