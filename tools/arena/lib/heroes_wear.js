// tools/arena/lib/heroes_wear.js — WARDROBE theme 'heroes' («ГЕРОИ», the whole battle series: maze → arena, long_maze_probe 14.12).
// In the probe only the 4 heroes of the probe wear it: EG pharaoh-mage, RU bogatyr, US cowboy-ranger, NG runner in bright cloth.
// Everybody else falls back to 'national' (CLIB.outfit). Pieces are ball-local (r = radius, the centre at 0,0; the eye line at −0.13 r):
// nothing crosses the eyes, the flag stays ≥ 70 % open (measured: window.FU_KEY → FU_SHARE). Everything moves with t. Load after lib/set4.js.
(() => {
  const U = CLIB.U, INK = ART.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const nat = (id, t) => (CLIB.ward[id] && CLIB.ward[id].national ? CLIB.ward[id].national(t) : {});
  const ol = (c, r, k = .045) => { c.lineWidth = k * r; c.strokeStyle = INK; c.stroke(); };
  // ---------- EGYPT: pharaoh-mage — the library nemes + a gold-and-lapis broad collar (usekh) low on the ball, a glowing ankh floating at the side, gold motes orbiting
  const usekh = t => (c, r) => { c.save();
    const y0 = .62 * r; for (let k = 0; k < 3; k++) { const rr = r * (1.02 + k * .0); c.beginPath(); c.arc(0, y0 - .5 * r + k * .075 * r, .6 * r, .3 * Math.PI, .7 * Math.PI); c.lineWidth = .075 * r; c.strokeStyle = INK; c.stroke();
      c.lineWidth = .05 * r; c.strokeStyle = ['#F2C230', '#2456C9', '#E0582E'][k]; c.stroke(); }
    // little hanging drops
    for (let i = -4; i <= 4; i++) { const an = Math.PI / 2 + i * .09, x = cos(an) * .6 * r, y = y0 - .5 * r + .15 * r + sin(an) * .6 * r; c.beginPath(); c.ellipse(x, y + .03 * r, .03 * r, .05 * r, 0, 0, TAU); c.fillStyle = '#F2C230'; c.fill(); c.lineWidth = .02 * r; c.strokeStyle = INK; c.stroke(); }
    c.restore(); };
  const ankh = t => (c, r) => { c.save(); const bob = sin(t * 2.2) * .07 * r; c.translate(1.32 * r, -.15 * r + bob); c.rotate(.12 * sin(t * 1.4));
    const g = c.createRadialGradient(0, -.1 * r, .05 * r, 0, -.1 * r, .7 * r); g.addColorStop(0, 'rgba(255,220,120,.75)'); g.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = g; c.fillRect(-.7 * r, -.8 * r, 1.4 * r, 1.4 * r);
    const P = new Path2D(); P.ellipse(0, -.36 * r, .16 * r, .2 * r, 0, 0, TAU); const hole = new Path2D(); hole.ellipse(0, -.36 * r, .08 * r, .12 * r, 0, 0, TAU);
    P.rect(-.3 * r, -.17 * r, .6 * r, .11 * r); P.rect(-.055 * r, -.17 * r, .11 * r, .62 * r);
    const gg = c.createLinearGradient(-.3 * r, 0, .3 * r, 0); gg.addColorStop(0, '#FFE58A'); gg.addColorStop(1, '#C8901A'); c.fillStyle = gg; c.fill(P); ol(c, r, .035); c.stroke(P);
    c.globalCompositeOperation = 'destination-out'; c.fill(hole); c.globalCompositeOperation = 'source-over'; c.lineWidth = .03 * r; c.strokeStyle = INK; c.stroke(hole);
    c.restore(); };
  const motes = t => (c, r) => { c.save(); for (let i = 0; i < 6; i++) { const an = t * 1.3 + i * TAU / 6, x = cos(an) * 1.22 * r, y = sin(an) * .38 * r - .15 * r, a = .5 + .5 * sin(t * 4 + i);
      if (sin(an) < -.2 && Math.abs(x) < .9 * r) continue; c.fillStyle = `rgba(255,214,90,${.85 * a})`; c.beginPath(); c.arc(x, y, (.04 + .025 * a) * r, 0, TAU); c.fill(); } c.restore(); };
  // ---------- RUSSIA: bogatyr — a pointed steel helmet (shishak) with a gold band and a little red plume, mail flaps at the sides (behind), a red cloak behind
  const shishak = t => (c, r) => { c.save(); c.translate(0, -.78 * r);
    const P = new Path2D(); P.moveTo(-.62 * r, .14 * r); P.quadraticCurveTo(-.6 * r, -.35 * r, 0, -.82 * r); P.quadraticCurveTo(.6 * r, -.35 * r, .62 * r, .14 * r); P.closePath();
    const g = c.createLinearGradient(-.6 * r, 0, .6 * r, 0); g.addColorStop(0, '#E8EDF4'); g.addColorStop(.45, '#AEB7C6'); g.addColorStop(1, '#5E6778'); c.fillStyle = g; c.fill(P); c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(P);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .05 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.28 * r, -.05 * r); c.quadraticCurveTo(-.26 * r, -.4 * r, -.06 * r, -.62 * r); c.stroke();
    // gold band with studs
    c.beginPath(); c.roundRect(-.66 * r, .04 * r, 1.32 * r, .17 * r, .06 * r); const gb = c.createLinearGradient(0, .04 * r, 0, .21 * r); gb.addColorStop(0, '#FFE58A'); gb.addColorStop(1, '#C8901A'); c.fillStyle = gb; c.fill(); c.lineWidth = .04 * r; c.strokeStyle = INK; c.stroke();
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(i * .26 * r, .125 * r, .04 * r, 0, TAU); c.fillStyle = '#FFF4C2'; c.fill(); c.lineWidth = .02 * r; c.stroke(); }
    // spike + plume
    c.beginPath(); c.moveTo(-.05 * r, -.8 * r); c.lineTo(0, -1.02 * r); c.lineTo(.05 * r, -.8 * r); c.closePath(); c.fillStyle = '#C8901A'; c.fill(); c.lineWidth = .03 * r; c.stroke();
    const w = sin(t * 5) * .08; c.save(); c.translate(0, -1.0 * r); c.rotate(-.5 + w); c.beginPath(); c.ellipse(.22 * r, 0, .26 * r, .08 * r, 0, 0, TAU); c.fillStyle = '#E2252B'; c.fill(); c.lineWidth = .03 * r; c.stroke(); c.restore();
    c.restore(); };
  const mail = t => (c, r) => { c.save(); for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(.6 * r, -.72 * r); c.quadraticCurveTo(1.08 * r, -.3 * r, .98 * r, .2 * r); c.lineTo(.72 * r, .1 * r); c.closePath();
      c.fillStyle = '#8D96A6'; c.fill(); c.lineWidth = .04 * r; c.strokeStyle = INK; c.stroke(); c.save(); c.clip(); c.strokeStyle = 'rgba(40,45,60,.45)'; c.lineWidth = .018 * r;
      for (let y = -.7; y < .25; y += .08) for (let x = .6; x < 1.1; x += .08) { c.beginPath(); c.arc(x * r, (y + (Math.round(x * 12.5) % 2) * .04) * r, .035 * r, 0, Math.PI); c.stroke(); } c.restore(); c.restore(); } c.restore(); };
  const cloak = (col, dark) => t => (c, r) => { c.save(); const w = sin(t * 3.1) * .12 * r, w2 = sin(t * 3.1 + 1.2) * .1 * r;
    c.beginPath(); c.moveTo(-.8 * r, -.3 * r); c.quadraticCurveTo(-1.25 * r + w, .5 * r, -1.0 * r + w2, 1.05 * r); c.quadraticCurveTo(0, 1.22 * r + w * .5, 1.0 * r - w2, 1.05 * r); c.quadraticCurveTo(1.25 * r - w, .5 * r, .8 * r, -.3 * r); c.closePath();
    const g = c.createLinearGradient(0, -.3 * r, 0, 1.2 * r); g.addColorStop(0, col); g.addColorStop(1, dark); c.fillStyle = g; c.fill(); c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(); c.restore(); };
  // ---------- USA: cowboy-ranger — the library's cowboy hat perched, a gold ranger star on the chest side, a lasso coil hanging at the side, a duster flap behind
  const perch = (pr, k = .9, lift = .06) => (c, r, b) => { c.save(); c.translate(0, -r - lift * r); c.scale(k, k); c.translate(0, r); pr(c, r, b); c.restore(); };
  const star = t => (c, r) => { c.save(); c.translate(.5 * r, .46 * r); c.rotate(.15 + .05 * sin(t * 2)); const g = c.createRadialGradient(-.04 * r, -.05 * r, .02 * r, 0, 0, .22 * r); g.addColorStop(0, '#FFF3B0'); g.addColorStop(1, '#D49A1A'); c.fillStyle = g;
    U.starN(c, 0, 0, .2 * r, 5, .46); c.fill(); c.lineWidth = .035 * r; c.strokeStyle = INK; c.stroke(); for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * TAU / 5; c.beginPath(); c.arc(cos(an) * .2 * r, sin(an) * .2 * r, .03 * r, 0, TAU); c.fillStyle = '#FFF3B0'; c.fill(); c.lineWidth = .015 * r; c.stroke(); }
    c.restore(); };
  const lasso = t => (c, r) => { c.save(); c.translate(-1.02 * r, .35 * r); c.rotate(.2 + .08 * sin(t * 2.4)); c.lineWidth = .11 * r; c.strokeStyle = INK;
    for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, k * .05 * r, .3 * r, .2 * r, 0, 0, TAU); c.stroke(); }
    c.lineWidth = .065 * r; c.strokeStyle = '#D9B26A'; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, k * .05 * r, .3 * r, .2 * r, 0, 0, TAU); c.stroke(); }
    c.beginPath(); c.moveTo(.1 * r, .2 * r); c.quadraticCurveTo(.2 * r + .06 * r * sin(t * 3), .45 * r, .05 * r, .62 * r); c.lineWidth = .11 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .065 * r; c.strokeStyle = '#D9B26A'; c.stroke(); c.restore(); };
  // ---------- NIGERIA: runner in bright Ankara cloth — a patterned headband high on the forehead, two long cloth tails streaming behind, Ankara arm-band of cloth on the side
  const ANK = ['#FF8A00', '#1EA7FD', '#FFD400', '#E2252B', '#7A2BD6'];
  const ankara = (c, x, y, w, h, s) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = ANK[0]; c.fillRect(x, y, w, h);
    for (let i = 0; i * s < w + s; i++) for (let j = 0; j * s < h + s; j++) { const px = x + i * s + ((j % 2) * s / 2), py = y + j * s; c.fillStyle = ANK[1 + (i + j) % 4]; c.beginPath(); c.arc(px, py, s * .36, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(px, py, s * .13, 0, TAU); c.fill(); }
    c.restore(); };
  const headband = t => (c, r) => { c.save(); const y = -.6 * r, h = .2 * r, P = new Path2D(); P.moveTo(-.85 * r, y + .1 * r); P.quadraticCurveTo(0, y - .14 * r, .85 * r, y + .1 * r); P.lineTo(.8 * r, y + .1 * r + h); P.quadraticCurveTo(0, y - .14 * r + h, -.8 * r, y + .1 * r + h); P.closePath();
    c.save(); c.clip(P); ankara(c, -r, y - .2 * r, 2 * r, .5 * r, .16 * r); c.restore(); c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(P);
    // the knot at the side
    c.beginPath(); c.ellipse(.86 * r, y + .2 * r, .11 * r, .09 * r, .3, 0, TAU); c.fillStyle = ANK[3]; c.fill(); c.lineWidth = .035 * r; c.stroke(); c.restore(); };
  const tails = t => (c, r) => { c.save(); c.translate(.86 * r, -.42 * r);
    for (const [k, col] of [[0, ANK[1]], [1, ANK[3]]]) { const w = sin(t * 9 + k * 1.3), w2 = sin(t * 9 + k * 1.3 + 1.4), P = new Path2D(); P.moveTo(0, k * .06 * r);
      P.bezierCurveTo(.35 * r, (.05 + .14 * w) * r, .6 * r, (.18 + .2 * w2) * r, .95 * r, (.12 + k * .16 + .16 * w) * r); P.lineTo(.9 * r, (.28 + k * .16 + .16 * w) * r);
      P.bezierCurveTo(.55 * r, (.32 + .2 * w2) * r, .3 * r, (.2 + .14 * w) * r, 0, (.14 + k * .06) * r); P.closePath();
      c.save(); c.clip(P); ankara(c, -.1 * r, -.3 * r, 1.2 * r, 1 * r, .14 * r); c.fillStyle = col; c.globalAlpha = .35; c.fillRect(-.1 * r, -.3 * r, 1.2 * r, r); c.restore(); c.lineWidth = .04 * r; c.strokeStyle = INK; c.stroke(P); }
    c.restore(); };
  const W = {
    EG: t => { const n = nat('EG', t); return { under: [...(n.under || []), ankh(t)], over: [...(n.over || []), motes(t)], props: [usekh(t)] }; },
    RU: t => ({ under: [cloak('#D9262C', '#8E1218')(t), mail(t)], over: [shishak(t)] }),
    US: t => { const n = nat('US', t), hat = (n.over || [])[0]; return { under: [lasso(t)], over: hat ? [perch(hat, .92, .08)] : [], props: [star(t)] }; },
    NG: t => ({ under: [tails(t)], over: [headband(t)] }) };
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'heroes', fn);
  U.ankara = ankara;
})();
