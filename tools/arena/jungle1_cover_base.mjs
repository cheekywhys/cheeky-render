// tools/arena/jungle1_cover_base.mjs — long_jungle_1: the COVER BASE (owner 19.12: «храм + глаза, Стража не показывать»), no text (the owner adds it),
//   the temple at dusk, two glowing crystal eyes in the dark shrine doorway (the Guardian is NOT shown), 4 scared balls in front looking up at them;
//   top right left free for the title. → out/long_jungle_1/cover/base.png (1280×720), base_2x.png (2560×1440, drawn at that size), base_check.png (title zone).
import { createRequire } from 'node:module'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { mkdirSync, writeFileSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core'); const OUT = 'out/long_jungle_1/cover'; mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 300000 });
const BG = (await p.evaluate(() => window.isl({ x: 5480, y: 2800, z: 1.25, t: 3, w: 2560 }))).url;
const draw = async (W, bg) => p.evaluate(async ([W, bg]) => { const TAU = Math.PI * 2, out = document.getElementById('out'); out.width = W; out.height = W * 9 / 16; const c = out.getContext('2d'); c.setTransform(W / 1920, 0, 0, W / 1920, 0, 0);
  const im = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = bg; }); c.drawImage(im, 0, 0, 1920, 1080);
  const glow = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  // dusk: a deep blue-green wash, darker at the top and the edges
  let g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, 'rgba(8,20,40,.62)'); g.addColorStop(.55, 'rgba(10,30,30,.38)'); g.addColorStop(1, 'rgba(10,25,20,.30)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
  const vg = c.createRadialGradient(860, 420, 260, 960, 540, 1200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,6,10,.55)'); c.fillStyle = vg; c.fillRect(0, 0, 1920, 1080);
  // the torches at the temple foot burn warm
  for (const x of [668, 1046]) { glow(x, 600, 150, 'rgba(255,170,60,A)', .5); glow(x, 590, 50, 'rgba(255,230,140,A)', .9); }
  // the shrine doorway: a big dark arch, the EYES inside (crystal pentagons, angry slant), cyan light spilling out
  const DX = 857, DY = 300; glow(DX, DY + 10, 520, 'rgba(90,230,255,A)', .38);
  c.save(); c.fillStyle = '#05080C'; c.strokeStyle = '#1A1428'; c.lineWidth = 8; c.beginPath(); c.moveTo(DX - 118, DY + 120); c.lineTo(DX - 118, DY - 40); c.quadraticCurveTo(DX - 118, DY - 140, DX, DY - 142); c.quadraticCurveTo(DX + 118, DY - 140, DX + 118, DY - 40); c.lineTo(DX + 118, DY + 120); c.closePath(); c.fill(); c.stroke();
  const ig = c.createRadialGradient(DX, DY, 10, DX, DY, 150); ig.addColorStop(0, 'rgba(60,200,255,.35)'); ig.addColorStop(1, 'rgba(60,200,255,0)'); c.fillStyle = ig; c.fill(); c.restore();
  for (const s of [-1, 1]) { const ex = DX + s * 52, ey = DY - 4; glow(ex, ey, 120, 'rgba(120,240,255,A)', .75); c.save(); c.translate(ex, ey); c.rotate(s * .32);
    c.fillStyle = '#AEF6FF'; c.strokeStyle = '#E8FFFF'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; c.lineTo(Math.cos(a) * 40 * (i === 0 ? .55 : 1), Math.sin(a) * 30 + (i === 0 ? 8 : 0)); } c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(-8 * s, -4, 10, 7, 0, 0, TAU); c.fill(); c.restore(); }
  // light rays from the doorway
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = Math.PI * (.12 + .76 * i / 8), L = 900; c.fillStyle = 'rgba(90,220,255,.06)'; c.beginPath(); c.moveTo(DX, DY); c.lineTo(DX + Math.cos(a - .05) * L, DY + Math.sin(a - .05) * L); c.lineTo(DX + Math.cos(a + .05) * L, DY + Math.sin(a + .05) * L); c.closePath(); c.fill(); } c.restore();
  // the balls in front, scared, looking up at the eyes (survival outfits)
  const ball = (id, x, y, r, o) => { const fit = CLIB.outfit(id, 1.3, 'survival'); c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, r * .95, r * .85, r * .22, 0, 0, TAU); c.fill();
    FUF.ball(c, { id, x: 0, y: r, r, t: 1.3, shadow: 0, look: o.look, lid: 0, brow: 'worried', browK: 1.2, wide: 1, happy: 0, squint: 0, fear: 1, jit: [0, 0], mouth: o.mouth, mouthK: 1, sx: 1, sy: 1, mouthY: fit.mouthY || 0, rim: 'rgba(140,240,255,.8)', under: fit.under || [], inside: fit.inside || [], props: fit.props || [], over: fit.over || [] }); c.restore();
    for (const [dx, dy] of [[-.95, -.55], [.98, -.4]]) { c.fillStyle = '#BFEFFF'; c.strokeStyle = '#1A1428'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + dx * r, y + dy * r - 30); c.quadraticCurveTo(x + dx * r + 18, y + dy * r + 6, x + dx * r, y + dy * r + 14); c.quadraticCurveTo(x + dx * r - 18, y + dy * r + 6, x + dx * r, y + dy * r - 30); c.fill(); c.stroke(); } };
  ball('KR', 240, 770, 160, { look: [.6, -.8], mouth: 'gaspP', tilt: .06 }); ball('RU', 620, 830, 170, { look: [.3, -.9], mouth: 'wavyP', tilt: .03 });
  ball('CN', 1130, 830, 165, { look: [-.4, -.9], mouth: 'gaspP', tilt: -.04 }); ball('TR', 1560, 770, 165, { look: [-.7, -.8], mouth: 'wavyP', tilt: -.07 });
  return out.toDataURL('image/png'); }, [W, bg]);
for (const [W, n] of [[1280, 'base.png'], [2560, 'base_2x.png']]) { const u = await draw(W, BG); writeFileSync(join(OUT, n), Buffer.from(u.split(',')[1], 'base64')); console.log(n); }
await b.close();
spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', join(OUT, 'base.png'), '-vf', "drawbox=x=880:y=20:w=380:h=200:color=yellow@0.9:t=4,drawtext=fontfile=d2/fonts/ariblk.ttf:text='TITLE ZONE':x=900:y=30:fontsize=22:fontcolor=yellow", join(OUT, 'base_check.png')], { stdio: 'inherit' });
