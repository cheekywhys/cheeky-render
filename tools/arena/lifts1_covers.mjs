// tools/arena/lifts1_covers.mjs — long_lifts_1 covers (owner 12.12: the 3 old ones are out). 1280×720, drawn in the 1920×1080 world ×2/3:
// US, BR, JP, NP BIG (faces ≈ 1/3 of the cover height) hang in panic on ONE glass slab over the lava, one is already slipping off;
// «WHO FALLS?» big. Two layouts: A = a level slab across the top, all four hang below it; B = a tilted slab, three cling, Brazil slides off the low end.
//   node tools/arena/lifts1_covers.mjs → out/long_lifts_1/covers2/cover_A.png, cover_B.png, covers_sheet.png
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const OUT = 'out/long_lifts_1/covers2'; mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/lifts_1.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
for (const V of ['A', 'B']) {
  const url = await p.evaluate(V => {
    const out = document.getElementById('out'); out.width = 1280; out.height = 720; const c = out.getContext('2d'); c.setTransform(2 / 3, 0, 0, 2 / 3, 0, 0);
    const { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, INK = ART.INK;
    // the lava: the volcano picture zoomed into the glowing valley + a hot glow from below
    c.save(); c.translate(960, 700); c.scale(1.7, 1.7); c.translate(-960, -700); LFA.bg(c, 'volcano'); c.restore();
    const gl = c.createLinearGradient(0, 560, 0, 1080); gl.addColorStop(0, 'rgba(255,90,0,0)'); gl.addColorStop(1, 'rgba(255,150,20,.75)'); c.fillStyle = gl; c.fillRect(0, 0, 1920, 1080);
    const vg = c.createRadialGradient(960, 480, 300, 960, 540, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,0,10,.55)'); c.fillStyle = vg; c.fillRect(0, 0, 1920, 1080);
    for (let i = 0; i < 40; i++) { const x = hash(i * 3.1) * 1920, y = 640 + hash(i * 5.3) * 440, rr = 3 + 6 * hash(i * 7.7); c.fillStyle = `rgba(255,${180 + 60 * hash(i)},80,.85)`; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }   // embers
    // the glass slab (big version of the in-game glass): body, rim light, refraction streaks, a crack
    const slab = (x0, y0, x1, y1, h) => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(a);
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(225,250,255,.95)'); g.addColorStop(.45, 'rgba(120,200,240,.75)'); g.addColorStop(1, 'rgba(255,140,70,.75)');
      c.fillStyle = g; c.strokeStyle = 'rgba(20,40,70,.95)'; c.lineWidth = 7; FRA.rrect(c, 0, 0, L, h, 16); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 6; c.beginPath(); c.moveTo(18, 9); c.lineTo(L - 18, 9); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; for (let i = 0; i < 7; i++) { const x = 60 + i * (L - 120) / 6; c.beginPath(); c.moveTo(x, 18); c.lineTo(x + 36, h - 10); c.stroke(); }
      c.strokeStyle = 'rgba(20,30,50,.9)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(L * .62, 0); c.lineTo(L * .6 + 22, h * .45); c.lineTo(L * .64, h * .7); c.lineTo(L * .61 + 14, h); c.moveTo(L * .6 + 22, h * .45); c.lineTo(L * .6 + 60, h * .55); c.stroke(); c.restore();
      return (u, dy = 0) => [x0 + (x1 - x0) * u - sin(a) * dy, y0 + (y1 - y0) * u + cos(a) * dy, a]; };
    // a ball hanging under / clinging to the slab: gloves gripping its edge (hands given in the ball's frame), panic face
    const ball = (id, x, y, rr, o) => { const fit = CLIB.outfit(id, 0), hands = o.hands || [];
      const props = [...(fit.props || []), (c2, r2) => { for (const [hx, hy, ang, kind] of hands) FUF.glove(c2, Math.sign(hx) * .92 * r2, (hy < 0 ? Math.max(hy * .5, -.55) : Math.min(hy * .5, .4)) * r2, hx * r2, hy * r2, .44 * r2, ang, kind || 'open'); }];   // short arms: the hand grips right at the ball's edge
      c.save(); c.translate(x, y); c.rotate(o.tilt || 0);
      FUF.ball(c, { id, x: 0, y: rr, r: rr, t: o.t || 1.3, shadow: 0, look: o.look || [0, 1], lid: 0, brow: o.brow || 'worried', wide: 1, fear: o.fear ?? 1, jit: [0, 0], mouth: o.mouth, mouthK: 1, sx: 1, sy: 1, mouthY: fit.mouthY || 0,
        rim: 'rgba(255,150,60,.7)', under: fit.under || [], inside: [], props, over: fit.over || [] });
      if (o.sweat) for (const [dx, dy] of [[-.95, -.55], [.98, -.4]]) { c.fillStyle = '#BFEFFF'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(dx * rr, dy * rr - 26); c.quadraticCurveTo(dx * rr + 16, dy * rr + 6, dx * rr, dy * rr + 12); c.quadraticCurveTo(dx * rr - 16, dy * rr + 6, dx * rr, dy * rr - 26); c.fill(); c.stroke(); }
      c.restore(); };
    const lines = (x, y, n, len, ang) => { c.save(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * 34; c.beginPath(); c.moveTo(x + cos(ang + PI2) * d, y + sin(ang + PI2) * d); c.lineTo(x + cos(ang + PI2) * d + cos(ang) * len, y + sin(ang + PI2) * d + sin(ang) * len); c.stroke(); } c.restore(); };
    const PI2 = Math.PI / 2, R = 178;
    const hang = (hx, hy, tilt, R) => [-(hx * cos(tilt) - hy * sin(tilt)) * R, -(hx * sin(tilt) + hy * cos(tilt)) * R];   // centre offset so that hand (hx, hy) sits on a point
    if (V === 'A') {   // a thick level slab BEHIND the balls; they grip its front face; Japan has lost one hand and swings down
      slab(90, 400, 1830, 400, 96);
      ball('US', 330, 400 + .78 * R, R, { hands: [[-.78, -.62, .5, 'fist'], [.78, -.62, -.5, 'fist']], mouth: 'clenchP', look: [0, 1], sweat: 1 });
      ball('BR', 730, 400 + .82 * R, R, { hands: [[-.78, -.62, .5, 'fist'], [.78, -.62, -.5, 'fist']], mouth: 'gaspP', look: [.3, 1], tilt: -.06 });
      { const tl = .42, [dx, dy] = hang(.62, -1.05, tl, R); ball('JP', 1265 + dx, 470 + dy, R, { hands: [[.62, -1.05, -.2, 'fist']], mouth: 'gaspP', look: [-.4, 1], tilt: tl, sweat: 1 }); lines(1150, 830, 3, 100, Math.PI / 2 + .3); }
      ball('NP', 1640, 400 + .78 * R, R, { hands: [[-.78, -.62, .5, 'fist'], [.78, -.62, -.5, 'fist']], mouth: 'wavyP', look: [-.6, .7], sweat: 1 });
      LFA.label(c, 'WHO FALLS?', 960, 150, 200, { fill: '#FFD21A', glow: 'rgba(255,90,0,.85)' });
    } else {   // a tilted slab; US, JP, NP lie on it hugging the glass; Brazil hangs off the low end by one hand
      const S = slab(60, 360, 1440, 600, 92);
      for (const [id, u, mo] of [['US', .13, 'clenchP'], ['JP', .42, 'gaspP'], ['NP', .71, 'wavyP']]) { const [x, y, a] = S(u, 0);
        ball(id, x - sin(a) * -R * .8, y - cos(a) * R * .8, R, { hands: [[-.8, .55, 1.3, 'fist'], [.8, .62, -1.3, 'fist']], mouth: mo, look: [.7, .7], tilt: a, sweat: id !== 'JP' }); }
      { const tl = -.3, [ex, ey] = S(.985, 30), [dx, dy] = hang(-.6, -1.08, tl, R); ball('BR', ex + dx, ey + dy, R, { hands: [[-.6, -1.08, .3, 'fist']], mouth: 'gaspP', look: [-.3, 1], tilt: tl, sweat: 1 }); lines(1760, 900, 3, 130, Math.PI / 2 - .1); }
      LFA.label(c, 'WHO', 1560, 160, 175, { fill: '#FFFFFF', glow: 'rgba(255,90,0,.85)' }); LFA.label(c, 'FALLS?', 1520, 330, 175, { fill: '#FFD21A', glow: 'rgba(255,90,0,.85)' });
    }    return out.toDataURL('image/png'); }, V);
  writeFileSync(join(OUT, `cover_${V}.png`), Buffer.from(url.split(',')[1], 'base64')); console.log('cover', V);
}
await b.close();
spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', join(OUT, 'cover_A.png'), '-i', join(OUT, 'cover_B.png'), '-filter_complex', '[0][1]vstack=inputs=2', join(OUT, 'covers_sheet.png')], { stdio: 'inherit' });
