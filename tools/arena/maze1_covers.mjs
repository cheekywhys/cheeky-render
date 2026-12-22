// tools/arena/maze1_covers.mjs — long_maze_1: 3 covers 1280×720 (LONG_RULES §5), drawn in the 1920×1080 world ×2/3 over REAL frames of the video:
//   A «ONLY 8 ESCAPE!» — the maze wide (video 7.5 s): Russia hugging 3 keys (greedy grin), USA angry behind, Brazil shocked; a big gold key.
//   B «WHO WINS?» — maze | arena split: the maze in perspective (maze1_maze3d.js, no ball over it) | the clean arena (video 276.8 s, no fighters): Ukraine's thrown hammer meets Egypt's dark beam.
//   C «THE WATER IS COMING!» — the flood (video 252 s): Sweden, Canada, Italy, Russia in panic in the water, a key floating.
//   node tools/arena/maze1_covers.mjs → out/long_maze_1/covers/cover_A.png, cover_B.png, cover_C.png, covers_sheet.png
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const OUT = 'out/long_maze_1/covers'; mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const open = async f => { const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); await p.goto(pathToFileURL(resolve(f)).href); await p.waitForFunction('window.ready', { timeout: 180000 }); return p; };
const pm = await open('tools/arena/maze1.html'), pa = await open('tools/arena/arena1.html');
await pm.addScriptTag({ path: resolve('tools/arena/maze1_maze3d.js') });   // owner 15.12: the maze on cover B in perspective (a side camera, tall hedges running away), no ball over it
const BG = { mazeWide: (await pm.evaluate(() => window.shot({ t: 7.5, w: 1920 }))).url, maze200: (await pm.evaluate(() => window.shot({ t: 200, w: 1920 }))).url,
  flood: (await pm.evaluate(() => window.shot({ t: 252, w: 1920 }))).url,
  maze3d: await pm.evaluate(() => { const out = document.getElementById('out'); out.width = 1920; out.height = 1080; const c = out.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0);
    MAZE3D.draw(c, { w: 1920, h: 1080, noSky: 1, lightX: 820, cx: 300, cy: 560, cam: { u: 150, v: 1050, z: 760, lookU: 900, lookV: -150, pitch: .85, f: 820 }   /* owner 15.12: from above, running away towards the arena, no landscape */ }); return out.toDataURL('image/png'); }), arena: (await pa.evaluate(() => { window.ARENA_CLEAN = 1; const r = window.shot({ t: 276.8 - 270, w: 1920 }); window.ARENA_CLEAN = 0; return r; })).url };   // owner 15.12: a clean arena (no fighters), the crowd stays
// shared drawing, injected into both pages
const LIB = () => {
  window.CV = {
    img: src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; }),
    start() { const out = document.getElementById('out'); out.width = 1280; out.height = 720; const c = out.getContext('2d'); c.setTransform(2 / 3, 0, 0, 2 / 3, 0, 0); return c; },
    shade(c, a = .45) { const vg = c.createRadialGradient(960, 560, 250, 960, 540, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(10,0,30,${a})`); c.fillStyle = vg; c.fillRect(0, 0, 1920, 1080); },
    ball(c, id, x, y, r, o = {}) { const fit = CLIB.outfit(id, o.t || 1.3, 'heroes'); c.save(); c.translate(x, y); c.rotate(o.tilt || 0);   // (x, y) = the ball's centre
      FUF.ball(c, { id, x: 0, y: r, r, t: o.t || 1.3, shadow: 0, look: o.look || [0, 0], lid: 0, brow: o.brow || 'worried', wide: o.wide ?? 1, happy: o.happy || 0, fear: o.fear ?? 0, jit: [0, 0], mouth: o.mouth, mouthK: 1, sx: 1, sy: 1,
        mouthY: fit.mouthY || 0, rim: o.rim || 'rgba(255,230,140,.7)', under: fit.under || [], inside: fit.inside || [], props: [...(fit.props || []), ...(o.props || [])], over: fit.over || [], flagO: id === 'JP' ? { disc: .25 } : undefined });
      c.restore(); },
    sweat(c, x, y, r, sides = [[-.95, -.55], [.98, -.4]]) { for (const [dx, dy] of sides) { c.fillStyle = '#BFEFFF'; c.strokeStyle = ART.INK; c.lineWidth = 5; c.beginPath(); c.moveTo(x + dx * r, y + dy * r - 30); c.quadraticCurveTo(x + dx * r + 18, y + dy * r + 6, x + dx * r, y + dy * r + 14); c.quadraticCurveTo(x + dx * r - 18, y + dy * r + 6, x + dx * r, y + dy * r - 30); c.fill(); c.stroke(); } },
    text(c, s, x, y, size, fill, o = {}) { c.save(); c.font = `900 ${size}px "Arial Black"`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      if (o.rot) { c.translate(x, y); c.rotate(o.rot); x = 0; y = 0; }
      c.shadowColor = o.glow || 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.strokeStyle = '#1A1030'; c.lineWidth = size * .2; c.strokeText(s, x, y); c.shadowBlur = 0;
      c.fillStyle = fill; c.fillText(s, x, y); c.restore(); },
    lines(c, x, y, n, len, ang) { c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * 36, px = Math.cos(ang + Math.PI / 2) * d, py = Math.sin(ang + Math.PI / 2) * d; c.beginPath(); c.moveTo(x + px, y + py); c.lineTo(x + px + Math.cos(ang) * len, y + py + Math.sin(ang) * len); c.stroke(); } c.restore(); },
  };
};
await pm.evaluate(LIB); await pa.evaluate(LIB);
const save = async (p, name, fn, arg) => { const url = await p.evaluate(fn, arg); writeFileSync(join(OUT, name), Buffer.from(url.split(',')[1], 'base64')); console.log(name); };
// ---- A: the maze, Russia with three keys
await save(pm, 'cover_A.png', async bg => { const c = CV.start(), im = await CV.img(bg);
  c.save(); c.translate(1500, 700); c.scale(1.4, 1.4); c.translate(-1500, -700); c.drawImage(im, 0, 0, 1920, 1080); c.restore(); CV.shade(c, .55);   // ×1.4 about (1500, 700): the KEYS LEFT panel (top-left) is off the cover
  CV.ball(c, 'US', 400, 640, 215, { brow: 'angry', mouth: 'yellT', look: [.8, .1], tilt: .12 }); CV.lines(c, 610, 540, 3, 110, -.15);
  CV.ball(c, 'BR', 1560, 660, 215, { brow: 'worried', mouth: 'gaspP', look: [-.8, 0], tilt: -.1 }); CV.sweat(c, 1560, 660, 215);
  CV.ball(c, 'RU', 960, 700, 290, { brow: 'up', happy: 1, mouth: 'laughP', look: [0, .2] });
  const keys = [['#FF3B3B', 870, 900, -.5], ['#35D94F', 960, 930, 0], ['#A44BFF', 1050, 900, .5]];   // red, green, purple — the three he really collects
  for (const [hex, x, y, a] of keys) { c.save(); c.translate(x, y); c.rotate(a); MZA.key(c, 0, 0, hex, { s: 70, k: 3, lift: 0 }); c.restore(); }
  c.save(); c.translate(1640, 230); c.rotate(.25); MZA.key(c, 0, 0, '#FFD21E', { s: 120, k: 4, lift: 0, beam: 1 }); c.restore();
  CV.text(c, 'ONLY 8', 700, 150, 190, '#FFD21A', { glow: 'rgba(255,170,0,.8)' }); CV.text(c, 'ESCAPE!', 1000, 330, 150, '#FFFFFF');
  return document.getElementById('out').toDataURL('image/png'); }, BG.mazeWide);
// ---- B: maze | arena, Korea with the bow vs Australia with the axe (arena page: it has the weapons)
await save(pa, 'cover_B.png', async ([mz, ar]) => { const c = CV.start(), im1 = await CV.img(mz), im2 = await CV.img(ar);
  c.save(); c.translate(1500, 540); c.scale(1.08, 1.08); c.translate(-1500, -540); c.drawImage(im2, 0, 0, 1920, 1080); c.restore();   // owner 15.12: the arena and its crowd clearly visible (no blur, little zoom)
  c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(820, 0); c.lineTo(620, 1080); c.lineTo(0, 1080); c.closePath(); c.clip(); c.drawImage(im1, 0, 0, 1920, 1080); c.restore();
  c.strokeStyle = '#FFFFFF'; c.lineWidth = 18; c.beginPath(); c.moveTo(820, 0); c.lineTo(620, 1080); c.stroke(); CV.shade(c, .2);
  const hold = (id, x, y, r, p, flip) => { const d = ARENA1S.CAST[ARENA1S.IX[id]], W = BCORE.W[d.weapon]; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); W.hold(c, r, { p, w: W.wind / W.dur, t: 1.3, own: null, cast: 0, up: 0 }); c.restore(); };
  // owner 15.12: Ukraine THROWS the hammer (her stun) ↔ Egypt hits back with a dark beam from the staff; they meet in the middle — the brightest spot of the cover.
  // The hammer is the game's own (BCORE.W.hammer.icon) with its ult's blue glow; the beam uses the staff ult's colours (dark violet + gold, as the black hole in the video).
  const MX = 1290, MY = 440, TAU = Math.PI * 2, rnd = i => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
  const glowAt = (x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  // owner 16.12: NO clash in the middle — an EXCHANGE: the hammer (upper arc) is almost at Egypt's face, the dark beam (lower arc) almost at Ukraine;
  // the two paths never meet, the arena shows between them; each face sees its own blow coming (resolute but scared).
  const quad = (A, K, B, q) => [(1 - q) * (1 - q) * A[0] + 2 * (1 - q) * q * K[0] + q * q * B[0], (1 - q) * (1 - q) * A[1] + 2 * (1 - q) * q * K[1] + q * q * B[1]];
  // Ukraine (left): the throwing arm still out after the throw, eyes on the beam coming from below right
  CV.ball(c, 'UA', 860, 600, 165, { brow: 'angry', mouth: 'gaspP', look: [.85, .45], props: [(c2, r) => FUF.glove(c2, .9 * r, -.05 * r, 1.3 * r, -.55 * r, .3 * r, -.7, 'open')] });
  CV.sweat(c, 860, 600, 165);
  // Egypt (right): the staff still aimed after the shot, eyes on the hammer coming from above left
  CV.ball(c, 'EG', 1720, 600, 170, { brow: 'angry', mouth: 'clenchP', look: [-1.7, -1.6] });   /* owner 16.12: pupils up-left, on the hammer */
  CV.sweat(c, 1720, 600, 170);
  c.save(); c.translate(1720, 600); c.scale(-1, 1); c.rotate(.75); BCORE.W.staff.hold(c, 170, { p: -1, w: .4, t: 1.3, own: null, cast: 0, up: 0 }); c.restore();
  const tip = [1402, 600];   // the staff's orb (rotate .75)
  // the BEAM (lower arc): staff orb → almost at Ukraine's face; dark violet layers, glowing head, gold sparks spiralling along
  { const A = tip, K = [1230, 880], B = [1080, 690];
    const path = () => { c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(K[0], K[1], B[0], B[1]); };
    c.save(); c.lineCap = 'round';
    c.shadowColor = '#B07CFF'; c.shadowBlur = 45; path(); c.strokeStyle = 'rgba(176,124,255,.5)'; c.lineWidth = 112; c.stroke(); c.shadowBlur = 0;
    path(); c.strokeStyle = '#7A3BE0'; c.lineWidth = 76; c.stroke(); path(); c.strokeStyle = '#3A1466'; c.lineWidth = 48; c.stroke();
    path(); c.strokeStyle = 'rgba(225,195,255,.85)'; c.lineWidth = 10; c.stroke();
    for (let i = 0; i < 34; i++) { const q = rnd(i), [x, y] = quad(A, K, B, q), w = Math.sin(q * 22 + i) * (30 + 14 * rnd(i + 3)), rr = 3 + 5 * rnd(i + 9);
      c.fillStyle = i % 3 ? '#FFD84A' : '#FFF3B0'; c.beginPath(); c.arc(x + w * .5, y - w, rr, 0, TAU); c.fill(); }
    glowAt(A[0], A[1], 52, 'rgba(200,150,255,A)', .9);
    // the head: a bright lilac spear tip with a white core, gold sparks ahead of it
    glowAt(B[0], B[1], 120, 'rgba(176,124,255,A)', .8); glowAt(B[0], B[1], 58, 'rgba(240,225,255,A)', 1); glowAt(B[0], B[1], 18, 'rgba(255,255,255,A)', 1);
    for (let i = 0; i < 12; i++) { const a = Math.PI * .75 + (rnd(i + 200) - .5) * 1.6, d = 40 + 60 * rnd(i + 220); c.strokeStyle = i % 2 ? '#FFD84A' : '#FFFFFF'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(B[0] + Math.cos(a) * d, B[1] + Math.sin(a) * d); c.lineTo(B[0] + Math.cos(a) * (d + 16), B[1] + Math.sin(a) * (d + 16)); c.stroke(); }
    c.restore(); }
  // the HAMMER (upper arc): Ukraine's hand → almost at Egypt's face; big (about Egypt's head), spinning: blue trail, two ghosts, sparks
  { const A = [1100, 440], K = [1280, 160], B = [1450, 365];
    c.save(); c.lineCap = 'round';
    for (const [w, a] of [[90, .12], [56, .2], [26, .35]]) { c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(K[0], K[1], quad(A, K, B, .86)[0], quad(A, K, B, .86)[1]); c.strokeStyle = `rgba(159,211,255,${a})`; c.lineWidth = w; c.stroke(); }
    for (const d of [-34, 0, 34]) { c.beginPath(); const s = quad(A, K, B, .25), e = quad(A, K, B, .8); c.moveTo(s[0], s[1] + d); c.quadraticCurveTo(K[0], K[1] + 40 + d, e[0], e[1] + d * .7); c.strokeStyle = 'rgba(235,245,255,.75)'; c.lineWidth = 6; c.stroke(); }
    for (let i = 0; i < 22; i++) { const q = .2 + .7 * rnd(i + 300), [x, y] = quad(A, K, B, q), o = (rnd(i + 330) - .5) * 80; c.fillStyle = i % 2 ? '#FFFFFF' : '#9FD3FF'; c.beginPath(); c.arc(x + o * .4, y + o, 3 + 4 * rnd(i + 360), 0, TAU); c.fill(); }
    for (const [q, al, rot] of [[.5, .28, -1.4], [.72, .45, -.5]]) { const [x, y] = quad(A, K, B, q); c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(rot); BCORE.W.hammer.icon(c, 300, 1.3); c.restore(); }
    glowAt(B[0], B[1], 175, 'rgba(159,211,255,A)', .75); glowAt(B[0], B[1], 80, 'rgba(230,245,255,A)', .55);
    c.translate(B[0], B[1]); c.rotate(.55); BCORE.W.hammer.icon(c, 340, 1.3); c.restore();
    c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.lineCap = 'round'; for (const r of [150, 175]) { c.beginPath(); c.arc(B[0], B[1], r, -2.6, -1.7); c.stroke(); } c.restore(); }
  // owner 16.12: «ESCAPE…» over the maze, «THEN FIGHT!» over the arena («FIGHT!» yellow); «MAZE → ARENA» and «WHO WINS?» removed
  CV.text(c, 'ESCAPE…', 360, 120, 120, '#FFFFFF');
  { c.save(); c.font = '900 120px "Arial Black"'; const w1 = c.measureText('THEN ').width, w2 = c.measureText('FIGHT!').width; c.restore(); const x0 = 1290 - (w1 + w2) / 2;
    CV.text(c, 'THEN ', x0, 130, 120, '#FFFFFF', { align: 'left' }); CV.text(c, 'FIGHT!', x0 + w1, 130, 120, '#FFD21A', { align: 'left', glow: 'rgba(255,140,0,.8)' }); }
  return document.getElementById('out').toDataURL('image/png'); }, [BG.maze3d, BG.arena]);
// ---- C: the flood
await save(pm, 'cover_C.png', async bg => { const c = CV.start(), im = await CV.img(bg);
  c.save(); c.translate(960, 540); c.scale(1.15, 1.15); c.translate(-960, -540); c.drawImage(im, 0, 0, 1920, 1080); c.restore(); CV.shade(c, .5);
  const R = 205, row = [['SE', 330, 660, 'gaspP', 'worried', [.3, -.6]], ['CA', 760, 700, 'wavyP', 'worried', [-.2, -.7]], ['IT', 1180, 690, 'yellT', 'worried', [.2, -.6]], ['RU', 1600, 650, 'clenchP', 'worried', [-.4, -.5]]];
  for (const [id, x, y, m, br, lk] of row) { CV.ball(c, id, x, y, R, { brow: br, mouth: m, look: lk, fear: 1 }); CV.sweat(c, x, y, R); }
  // the water over the lower third of the balls: a translucent band with a wavy top and foam
  const wy = x => 800 + 18 * Math.sin(x * .012) + 10 * Math.sin(x * .031 + 1);
  c.save(); c.beginPath(); c.moveTo(0, 1080); for (let x = 0; x <= 1920; x += 20) c.lineTo(x, wy(x)); c.lineTo(1920, 1080); c.closePath();
  const g = c.createLinearGradient(0, 780, 0, 1080); g.addColorStop(0, 'rgba(70,170,235,.78)'); g.addColorStop(1, 'rgba(20,70,160,.95)'); c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 9; c.beginPath(); for (let x = 0; x <= 1920; x += 20) x ? c.lineTo(x, wy(x)) : c.moveTo(x, wy(x)); c.stroke(); c.restore();
  c.save(); c.translate(960, 950); c.rotate(-.3); MZA.key(c, 0, 0, '#3D7BFF', { s: 80, k: 3, lift: 0 }); c.restore();
  CV.text(c, 'THE WATER', 960, 140, 160, '#FFFFFF'); CV.text(c, 'IS COMING!', 960, 310, 160, '#7FE0FF', { glow: 'rgba(40,160,255,.9)' });
  return document.getElementById('out').toDataURL('image/png'); }, BG.flood);
await b.close();
spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', join(OUT, 'cover_A.png'), '-i', join(OUT, 'cover_B.png'), '-i', join(OUT, 'cover_C.png'), '-filter_complex', '[0][1][2]vstack=inputs=3', join(OUT, 'covers_sheet.png')], { stdio: 'inherit' });
// small-screen check: the sheet at 320 px wide (as in the YouTube list)
spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', join(OUT, 'cover_A.png'), '-i', join(OUT, 'cover_B.png'), '-i', join(OUT, 'cover_C.png'), '-filter_complex', '[0]scale=320:-1[a];[1]scale=320:-1[b];[2]scale=320:-1[c];[a][b][c]hstack=inputs=3', join(OUT, 'covers_small.png')], { stdio: 'inherit' });
