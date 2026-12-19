// tools/arena/jungle1_covers.mjs — long_jungle_1: 3 covers 1280×720 (LONG_RULES §5; task p.9: NO finalists GB / ID, no winner, NO text — the text is the owner's),
//   drawn in the 1920×1080 world ×2/3 over the real island (window.isl, no heroes) with the video's own art (JART / J1A / FUF + survival outfits):
//   A — the Stone Guardian rising over a crowd of balls at the temple; B — the gas wall and heroes running from it; C — the crate on its parachute and a brawl under it.
//   node tools/arena/jungle1_covers.mjs → out/long_jungle_1/covers/cover_A.png, cover_B.png, cover_C.png, covers_sheet.png, covers_small.png
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const OUT = 'out/long_jungle_1/covers'; mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 300000 });
const BG = { temple: (await p.evaluate(() => window.isl({ x: 5400, y: 3010, z: 1.25, t: 3, w: 1920 }))).url,
  jungle: (await p.evaluate(() => window.isl({ x: 6900, y: 3300, z: 1.35, t: 3, w: 1920 }))).url,
  beach: (await p.evaluate(() => window.isl({ x: 9150, y: 4480, z: 1.35, t: 3, w: 1920 }))).url };
await p.evaluate(() => {
  const TAU = Math.PI * 2;
  window.CV = {
    img: src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; }),
    start() { const out = document.getElementById('out'); out.width = 1280; out.height = 720; const c = out.getContext('2d'); c.setTransform(2 / 3, 0, 0, 2 / 3, 0, 0); return c; },
    bg(c, im, k = 1, cx = 960, cy = 540) { c.save(); c.translate(cx, cy); c.scale(k, k); c.translate(-cx, -cy); c.drawImage(im, 0, 0, 1920, 1080); c.restore(); },
    shade(c, a = .45, col = '10,20,0') { const vg = c.createRadialGradient(960, 560, 300, 960, 540, 1150); vg.addColorStop(0, `rgba(${col},0)`); vg.addColorStop(1, `rgba(${col},${a})`); c.fillStyle = vg; c.fillRect(0, 0, 1920, 1080); },
    // (x, y) = the ball's centre; the survival outfit of the video
    ball(c, id, x, y, r, o = {}) { const fit = CLIB.outfit(id, o.t || 1.3, 'survival'); c.save(); c.translate(x, y); c.rotate(o.tilt || 0);
      if (o.shadow !== 0) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, r * .95 + (o.air || 0), r * .85, r * .22, 0, 0, TAU); c.fill(); }
      FUF.ball(c, { id, x: 0, y: r, r, t: o.t || 1.3, shadow: 0, look: o.look || [0, 0], lid: 0, brow: o.brow || 'worried', browK: o.brow === 'angry' ? 1.6 : 1.2, wide: o.wide ?? (o.brow === 'angry' ? 0 : 1), happy: o.happy || 0, squint: o.squint ?? (o.brow === 'angry' ? .3 : 0), fear: o.fear ?? 0, jit: [0, 0], mouth: o.mouth, mouthK: 1, sx: 1, sy: 1,
        mouthY: fit.mouthY || 0, rim: o.rim || 'rgba(255,240,170,.75)', under: fit.under || [], inside: fit.inside || [], props: [...(fit.props || []), ...(o.props || [])], over: fit.over || [] });
      c.restore(); },
    sweat(c, x, y, r, sides = [[-.95, -.55], [.98, -.4]]) { for (const [dx, dy] of sides) { c.fillStyle = '#BFEFFF'; c.strokeStyle = ART.INK; c.lineWidth = 5; c.beginPath(); c.moveTo(x + dx * r, y + dy * r - 30); c.quadraticCurveTo(x + dx * r + 18, y + dy * r + 6, x + dx * r, y + dy * r + 14); c.quadraticCurveTo(x + dx * r - 18, y + dy * r + 6, x + dx * r, y + dy * r - 30); c.fill(); c.stroke(); } },
    lines(c, x, y, n, len, ang, col = 'rgba(255,255,255,.9)') { c.save(); c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * 36, px = Math.cos(ang + Math.PI / 2) * d, py = Math.sin(ang + Math.PI / 2) * d; c.beginPath(); c.moveTo(x + px, y + py); c.lineTo(x + px + Math.cos(ang) * len, y + py + Math.sin(ang) * len); c.stroke(); } c.restore(); },
    glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); },
    glove(r, x, y, a, k = .3) { return (c2, R) => FUF.glove(c2, x * R, y * R, (x + Math.cos(a) * .45) * R, (y + Math.sin(a) * .45) * R, k * R, a, 'fist'); },
  };
});
const save = async (name, fn, arg) => { const url = await p.evaluate(fn, arg); writeFileSync(join(OUT, name), Buffer.from(url.split(',')[1], 'base64')); console.log(name); };
// ---- A: the Guardian rises over the crowd at the temple
await save('cover_A.png', async bg => { const c = CV.start(), im = await CV.img(bg); CV.bg(c, im, 1.1, 960, 420); CV.shade(c, .5);
  CV.glow(c, 960, 330, 520, 'rgba(120,230,255,A)', .35);
  JART.guardian(c, 960, 640, 118, { pose: 'punch', u: .35, t: 2.2, dir: 1, eyes: 1, rage: 1 });
  // rubble flying from the rise
  for (let i = 0; i < 14; i++) { const a = -Math.PI * (.1 + .8 * ((i * .618) % 1)), d = 380 + 90 * ((i * .37) % 1), x = 960 + Math.cos(a) * d, y = 640 + Math.sin(a) * d * .7, s = 16 + 18 * ((i * .73) % 1);
    c.fillStyle = '#8E8A7E'; c.strokeStyle = ART.INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x - s * .3, y - s); c.lineTo(x + s, y - s * .4); c.lineTo(x + s * .6, y + s * .8); c.closePath(); c.fill(); c.stroke(); }
  const row = [['RU', 240, 830, 190, 'roarT', 'angry', [.5, -.6], .08], ['KR', 640, 900, 175, 'gaspP', 'worried', [.3, -.8], 0], ['CN', 1290, 900, 175, 'gaspP', 'worried', [-.3, -.8], 0], ['TR', 1690, 830, 190, 'clenchP', 'angry', [-.5, -.6], -.08]];
  for (const [id, x, y, r, m, br, lk, tl] of row) { CV.ball(c, id, x, y, r, { brow: br, mouth: m, look: lk, tilt: tl, fear: br === 'worried' ? 1 : 0 }); if (br === 'worried') CV.sweat(c, x, y, r); }
  CV.ball(c, 'PE', 70, 560, 120, { brow: 'worried', mouth: 'gaspP', look: [.8, -.3], fear: 1 }); CV.ball(c, 'ES', 1850, 560, 120, { brow: 'worried', mouth: 'wavyP', look: [-.8, -.3], fear: 1 });
  return document.getElementById('out').toDataURL('image/png'); }, BG.temple);
// ---- B: the gas wall (right) and heroes running to the left
await save('cover_B.png', async bg => { const c = CV.start(), im = await CV.img(bg); CV.bg(c, im, 1.05); CV.shade(c, .35);
  const ex = y => 1240 + 60 * Math.sin(y * .011) + 30 * Math.sin(y * .029 + 1);   // the wall's edge
  c.save(); c.beginPath(); c.moveTo(1920, 0); for (let y = 0; y <= 1080; y += 20) c.lineTo(ex(y), y); c.lineTo(1920, 1080); c.closePath(); c.clip();
  const g = c.createLinearGradient(1200, 0, 1920, 0); g.addColorStop(0, 'rgba(214,190,60,.72)'); g.addColorStop(1, 'rgba(150,130,30,.94)'); c.fillStyle = g; c.fillRect(1100, 0, 820, 1080);
  for (let i = 0; i < 40; i++) { const x = 1250 + 680 * ((i * .618) % 1), y = 1080 * ((i * .381) % 1), r = 60 + 90 * ((i * .73) % 1); CV.glow(c, x, y, r, 'rgba(240,220,110,A)', .45); }
  for (let i = 0; i < 50; i++) { const x = 1250 + 680 * ((i * .27) % 1), y = 1080 * ((i * .53) % 1); c.fillStyle = 'rgba(255,245,170,.8)'; c.beginPath(); c.arc(x, y, 4 + 4 * ((i * .41) % 1), 0, Math.PI * 2); c.fill(); }
  c.restore();
  c.save(); c.lineJoin = 'round'; for (const [w, col] of [[60, 'rgba(255,230,90,.35)'], [26, 'rgba(255,240,120,.8)'], [9, '#FFFBE0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let y = 0; y <= 1080; y += 20) y ? c.lineTo(ex(y), y) : c.moveTo(ex(y), y); c.stroke(); } c.restore();
  // KE coughing at the edge (one foot in), DE + VN + PE running left; speed lines behind
  CV.ball(c, 'DE', 300, 660, 185, { brow: 'worried', mouth: 'gaspP', look: [-.6, 0], tilt: -.15, fear: 1 }); CV.lines(c, 520, 640, 3, 140, 0);
  CV.ball(c, 'VN', 720, 800, 175, { brow: 'worried', mouth: 'gaspP', look: [.9, -.2], tilt: -.12, fear: 1 }); CV.lines(c, 930, 790, 3, 130, 0); CV.sweat(c, 720, 800, 175);
  CV.ball(c, 'PE', 760, 380, 150, { brow: 'worried', mouth: 'gaspP', look: [-.7, .1], tilt: -.1, fear: 1 }); CV.lines(c, 940, 370, 3, 110, 0);
  CV.ball(c, 'KE', 1170, 640, 195, { brow: 'worried', mouth: 'wavyP', squint: .45, look: [-.5, .1], tilt: -.05, fear: 1 }); CV.sweat(c, 1170, 640, 195, [[-.98, -.4]]);
  for (let i = 0; i < 6; i++) CV.glow(c, 1290 + 40 * i, 600 - 26 * i + 10 * Math.sin(i), 40 + 8 * i, 'rgba(225,205,90,A)', .55);   // the cough cloud
  return document.getElementById('out').toDataURL('image/png'); }, BG.jungle);
// ---- C: the crate on its parachute, a brawl under it
await save('cover_C.png', async bg => { const c = CV.start(), im = await CV.img(bg); CV.bg(c, im, 1.05); CV.shade(c, .4, '20,10,0');
  // the light pillar + the crate high on its chute (J1A.crate with DROP just passed: alt ~ 230)
  c.save(); c.translate(960, 470); c.scale(1.45, 1.45); c.translate(-960, -300); J1A.crate(c, 10.25, { x: 960, y: 560, PILLAR: 8, DROP: 10, LAND: 12, OPEN: 99 }); c.restore();
  CV.glow(c, 960, 260, 300, 'rgba(255,235,140,A)', .45);
  // the brawl: ZA punches KR, ES pulls RU back, PT leaps in; a dust cloud under them
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, d = 330 + 60 * ((i * .618) % 1); CV.glow(c, 960 + Math.cos(a) * d, 860 + Math.sin(a) * d * .35, 110, 'rgba(240,220,170,A)', .5); }
  CV.ball(c, 'ZA', 560, 760, 195, { brow: 'angry', mouth: 'roarT', look: [.9, 0], tilt: .12, props: [CV.glove(195, .95, .05, -.1, .32)] }); CV.lines(c, 790, 700, 3, 90, -.3);
  CV.ball(c, 'KR', 960, 800, 180, { brow: 'worried', mouth: 'gaspP', look: [-.8, -.2], tilt: -.25, fear: 1 }); CV.sweat(c, 960, 800, 180);
  for (let i = 0; i < 8; i++) { const a = Math.PI * (1.05 + .5 * i / 7); c.strokeStyle = '#FFF4A0'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(790 + Math.cos(a) * 40, 740 + Math.sin(a) * 40); c.lineTo(790 + Math.cos(a) * 90, 740 + Math.sin(a) * 90); c.stroke(); }   // the hit star
  CV.ball(c, 'RU', 1370, 770, 190, { brow: 'angry', mouth: 'clenchP', look: [-.9, -.3], tilt: -.1 });
  CV.ball(c, 'ES', 1700, 820, 170, { brow: 'angry', mouth: 'yellT', look: [-.9, -.1], tilt: .1, props: [CV.glove(170, -.95, -.1, Math.PI + .1, .3)] });
  CV.ball(c, 'PT', 260, 470, 150, { brow: 'angry', mouth: 'yellT', look: [.7, .4], tilt: .3, air: 120 }); CV.lines(c, 120, 360, 3, 110, -2.4);
  return document.getElementById('out').toDataURL('image/png'); }, BG.beach);
await b.close();
spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', join(OUT, 'cover_A.png'), '-i', join(OUT, 'cover_B.png'), '-i', join(OUT, 'cover_C.png'), '-filter_complex', '[0][1][2]vstack=inputs=3', join(OUT, 'covers_sheet.png')], { stdio: 'inherit' });
spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', join(OUT, 'cover_A.png'), '-i', join(OUT, 'cover_B.png'), '-i', join(OUT, 'cover_C.png'), '-filter_complex', '[0]scale=320:-1[a];[1]scale=320:-1[b];[2]scale=320:-1[c];[a][b][c]hstack=inputs=3', join(OUT, 'covers_small.png')], { stdio: 'inherit' });
