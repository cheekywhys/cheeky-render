// d2/life.js — LIVE countryballs (balls_alive_test 05.12, extended for distances_2b; rules CHANNEL_RULES.md §10).
// A ball is never still: the scene feeds breathing, sway, tremor, blinks, emotion snaps; this file paints them.
// Measured on Gosudarst «COUNTRY DISTANCES BE LIKE»: tremor 2–8 px (at 1080) ~15 Hz, emotion snap ~0.1 s with overshoot,
// fear = a dark gradient from the top (~40 % of the height) with vertical strokes, sweat, shake lines, bubbles,
// shocked eyes: whites ~1/3 of the ball each, dot pupils, red veins; the mouth is drawn when the emotion needs it.
// distances_2b: the outline «boils» (hand-drawn line, ±1 px, redrawn 12 times a second); eyes can differ (one big, one
// squinting, one twitching); colour can rise from the bottom (cold); mouths: laugh (D, the hook only), scream (square,
// teeth top and bottom, tongue), O, smile, smirk, flat, grumble, chatter (teeth knocking ~12 Hz).
// All sizes in px of the 1080×1920 frame; a ball is placed by its CONTACT POINT (x, y) on the ground and radius r.
window.LIFE = (() => {
  const { ease, cl, seg, lerp, flag, INK } = ART;
  const rnd = n => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

  // tremor: a new random offset `hz` times a second (held between), amplitude 2..8 px × k, random direction
  function tremor(t, seed, k = 1, hz = 15) {
    if (k <= 0) return [0, 0, -1];
    const i = Math.floor(t * hz + 1e-6), a = (2 + 6 * rnd(i * 3.1 + seed)) * k, ang = rnd(i * 7.7 + seed * 1.3) * Math.PI * 2;
    return [a * Math.cos(ang), a * Math.sin(ang), i];
  }
  // automatic blinks every 2–3 s (when calm): 0 open … 1 shut, a blink lasts 0.14 s
  function blink(t, seed = 0) {
    const k0 = Math.floor(t / 2.5);
    for (let k = k0 - 1; k <= k0 + 1; k++) { const tb = k * 2.5 + .3 + rnd(k * 1.7 + seed) * .9, d = t - tb; if (d >= 0 && d < .14) return Math.sin(d / .14 * Math.PI); }
    return 0;
  }
  // small eye darts (saccades) when calm: a new tiny offset every ~0.45 s, px
  function saccade(t, seed = 0, a = 5) { const i = Math.floor(t / .45 + rnd(seed) * .5); return [(rnd(i * 2.3 + seed) - .5) * 2 * a, (rnd(i * 5.1 + seed) - .5) * a]; }

  // the hand-drawn outline: a closed smooth curve through 36 points, radius r ± `amp` px, a new wobble 12 times a second
  function boilPath(c, r, T, seed, amp = 1) {
    const f = Math.floor((T || 0) * 12 + 1e-6), N = 36, P = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, d = (rnd(i * 3.7 + f * 11.3 + seed) - .5) * 2 * amp; P.push([(r + d) * Math.cos(a), (r + d) * Math.sin(a)]); }
    c.beginPath(); const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let s = m(P[N - 1], P[0]); c.moveTo(s[0], s[1]);
    for (let i = 0; i < N; i++) { const q = P[i], e = m(q, P[(i + 1) % N]); c.quadraticCurveTo(q[0], q[1], e[0], e[1]); }
    c.closePath();
  }

  // b = { x, y, r, id, air (px above the ground), dx, dy (tremor), sx, sy, rot, look:[-1..1,-1..1], lid, lids:[l, r],
  //       eye (scale, 1 normal … 2 shocked), eyeK:[l, r] (extra per-eye scale), pupil (× eye rx), pj:[px,py] pupil jitter,
  //       happy 0..1 (eyes squeezed «^ ^» from laughing), veins 0..1, fear 0..1, fearCol:'r,g,b', fearH (part of the
  //       diameter), fearUp (true = the colour rises from the bottom), mouth:{kind,k,w,h,y}, brows:{kind,k} or {L:{…}, R:{…}},
  //       under:[], props:[], fx:{ shake, sweat:[…], bubbles, bubY, steam }, T, seed }
  function ball(c, b) {
    const r = b.r, sx = b.sx || 1, sy = b.sy || 1, air = b.air || 0, T = b.T || 0, seed = b.seed || (b.id || 'x').charCodeAt(0);
    // shadow on the ground: stays put (the ground does not tremble), shrinks while the ball is in the air
    const sk = 1 / (1 + air / (2.5 * r));
    // soft edge by a radial gradient (a blur filter costs ~0.1 s a frame on a software canvas)
    c.save(); c.translate(b.x + r * .08, b.y + r * .02); c.scale(1, .2 / .9 / sx);
    const sgR = r * .98 * sx * sk, sg = c.createRadialGradient(0, 0, 0, 0, 0, sgR);
    sg.addColorStop(0, `rgba(5,15,45,${.42 * sk})`); sg.addColorStop(.72, `rgba(5,15,45,${.38 * sk})`); sg.addColorStop(1, 'rgba(5,15,45,0)');
    c.fillStyle = sg; c.beginPath(); c.arc(0, 0, sgR, 0, 7); c.fill(); c.restore();
    for (const pr of b.ground || []) pr(c, r, b);   // things on the ground under the ball (skis, towel …), not trembling
    c.save(); c.translate(b.x + (b.dx || 0), b.y - air + (b.dy || 0)); c.rotate(b.rot || 0); c.scale(sx, sy); c.translate(0, -r);
    if (window.TL) TL.ball(c, { id: b.id, r, face: !b.noFace, key: [b.x, b.y, b.dx || 0, b.dy || 0, air, r, sx, sy, b.rot || 0, ...(b.look || [0, 0]), b.lid || 0, Math.floor(T * 12 + 1e-6)].map(v => +(+v || 0).toFixed(4)).join(',') + JSON.stringify(b.mouth || '') });
    for (const pr of b.under || []) pr(c, r, b);
    // body
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip();
    flag(c, b.id, -r, -r, 2 * r, 2 * r);
    if (b.fear > 0 && !b.fearUp) fear(c, r, b);
    const sh = c.createRadialGradient(-.38 * r, -.42 * r, .15 * r, -.1 * r, -.1 * r, 1.22 * r);
    sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(25,10,60,.45)');
    c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-.46 * r, -.6 * r, .17 * r, .075 * r, -.65, 0, 7); c.fill();
    // clothes painted ON the body (outfits 06.12): inside the outline, under the face — a low mouth stays visible over them
    for (const pr of b.wear || []) pr(c, r, b);
    c.restore();
    // the outline «boils»: ±1 px at 1080 (the ball is scaled by sx/sy only a few %), 12 new shapes a second
    c.lineWidth = .045 * r; c.strokeStyle = INK; c.lineJoin = 'round'; boilPath(c, r, T, seed, b.boil ?? 1.1); c.stroke();
    // cold rising from the bottom is painted over the clothes too (shorts, scarf), inside the outline, under the face
    if (b.fearUp) { for (const pr of b.props || []) pr(c, r, b); if (b.fear > 0) { c.save(); c.beginPath(); c.arc(0, 0, r * .985, 0, 7); c.clip(); fear(c, r, b); c.restore(); } }
    eyes(c, r, b);
    // final (06.12): Australia's dark mouth vanished on the dark-blue flag → dark-red inside, pink tongue, a cream rim round the lips
    if (b.mouth) mouth(c, r, b.id === 'AU' ? { dark: '#8E1A2C', deep: '#B0293E', tongue: '#FF8FAA', rim: '#FFF0D2', ...b.mouth } : b.mouth, T);
    if (b.brows) brows(c, r, b);
    if (!b.fearUp) for (const pr of b.props || []) pr(c, r, b);
    if (b.fx) fx(c, r, b);
    c.restore();
  }

  // fear / anger / cold: a tone sliding in from the top (or rising from the bottom) + vertical strokes
  function fear(c, r, b) {
    const k = cl(b.fear), H = 2 * r * (b.fearH || .4) * ease.o(k), col = b.fearCol || '75,36,112', up = !!b.fearUp;
    if (H < 1) return;
    const y0 = up ? r : -r, y1 = up ? r - H : -r + H;
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, `rgba(${col},.92)`); g.addColorStop(.6, `rgba(${col},.68)`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(-r, Math.min(y0, y1), 2 * r, H);
    c.lineCap = 'round'; c.lineWidth = .032 * r;
    for (let i = 0, x = -r * .93; x < r; i++, x += r * .105) {
      const L = H * (.5 + .45 * rnd(i * 4.3 + 1)) + Math.sin((b.T || 0) * 9 + i) * r * .015;
      c.strokeStyle = `rgba(${col.split(',').map(v => Math.round(v * .55)).join(',')},${.55 * k})`;
      c.beginPath(); c.moveTo(x, y0); c.lineTo(x, up ? y0 - L : y0 + L); c.stroke();
    }
  }

  function eyePos(r, b, s) {
    const es = (b.eye || 1) * ((b.eyeK || [1, 1])[s < 0 ? 0 : 1]), look = b.look || [0, 0];
    const ex = s * (.32 + .05 * (es - 1)) * r + look[0] * .18 * r / Math.max(1, es), ey = -.12 * r + look[1] * .12 * r;
    return { ex, ey, rx: .16 * r * (1 + (es - 1) * .95), ry: .22 * r * (1 + (es - 1) * .72) };
  }
  function eyes(c, r, b) {
    const look = b.look || [0, 0], pj = b.pj || [0, 0], happy = cl(b.happy || 0);
    for (const s of [-1, 1]) {
      const { ex, ey, rx, ry } = eyePos(r, b, s);
      const lid = cl(b.lids ? Math.max(b.lids[s < 0 ? 0 : 1], b.lid || 0) : (b.lid || 0)), top = ey - ry + lid * 2 * ry;
      c.save();
      if (happy > .5) {   // laughing: eyes squeezed into «^»
        c.lineWidth = .06 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(ex - rx * 1.05, ey + ry * .25); c.quadraticCurveTo(ex, ey - ry * 1.05, ex + rx * 1.05, ey + ry * .25); c.stroke(); c.restore(); continue;
      }
      if (lid > .96) { c.lineWidth = .05 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - rx, ey + ry * .1); c.quadraticCurveTo(ex, ey + ry * .45, ex + rx, ey + ry * .1); c.stroke(); c.restore(); continue; }
      c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.save(); c.clip();
      c.fillStyle = '#FDFBF6'; c.fillRect(ex - rx, top, 2 * rx, 2 * ry + 2);
      if (b.veins > 0) {   // red veins creeping in from the rim
        c.strokeStyle = `rgba(215,35,50,${.85 * cl(b.veins)})`; c.lineWidth = .013 * r; c.lineCap = 'round';
        for (let i = 0; i < 7; i++) {
          const a = (i + .3 * rnd(i + s)) / 7 * Math.PI * 2, L = .42 * cl(b.veins) * (.6 + .4 * rnd(i * 3 + s));
          let px = ex + Math.cos(a) * rx, py = ey + Math.sin(a) * ry; c.beginPath(); c.moveTo(px, py);
          for (let j = 1; j <= 3; j++) { const q = j / 3 * L, w = (j % 2 ? 1 : -1) * .05; px = ex + Math.cos(a + w) * rx * (1 - q); py = ey + Math.sin(a + w) * ry * (1 - q); c.lineTo(px, py); }
          c.stroke();
        }
      }
      const pr = (b.pupil ?? .42) * rx, px = ex + look[0] * (rx - pr) * .75 + pj[0], py = ey + look[1] * (ry - pr) * .65 + pj[1] + (lid > .3 ? lid * ry * .25 : 0);
      c.fillStyle = INK; c.beginPath(); c.ellipse(px, py, pr, pr * 1.12, 0, 0, 7); c.fill();
      if (pr > .04 * r) { c.fillStyle = '#fff'; c.beginPath(); c.arc(px - pr * .35, py - pr * .4, pr * .3, 0, 7); c.fill(); }
      c.restore();
      c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke();
      if (lid > .02) { c.lineWidth = .055 * r; c.beginPath(); const hw = rx * Math.sqrt(Math.max(0, 1 - Math.pow((top - ey) / ry, 2))); c.moveTo(ex - hw, top); c.lineTo(ex + hw, top); c.stroke(); }
      c.restore();
    }
  }
  // brows: kinds angry / worried / up / raise (one high arch: «чего?») / flat; per side with { L:{kind,k}, R:{kind,k} }
  function brows(c, r, b) {
    for (const s of [-1, 1]) {
      const o = b.brows.kind ? b.brows : b.brows[s < 0 ? 'L' : 'R']; if (!o) continue;
      const { kind, k = 1 } = o, { ex, ey, rx, ry } = eyePos(r, b, s), y = ey - ry - .09 * r;
      c.lineWidth = .06 * r; c.lineCap = 'round'; c.strokeStyle = INK; c.beginPath();
      if (kind === 'up') { c.moveTo(ex - rx * .8, y + .03 * r); c.quadraticCurveTo(ex, y - .09 * r * k, ex + rx * .8, y + .03 * r); }
      else if (kind === 'raise') { c.moveTo(ex - rx * .9, y + .02 * r - .06 * r * k); c.quadraticCurveTo(ex, y - .2 * r * k, ex + rx * .9, y - .02 * r - .04 * r * k); }
      else if (kind === 'flat') { c.moveTo(ex - rx * .85, y + .05 * r * k); c.lineTo(ex + rx * .85, y + .05 * r * k); }
      else { const inner = (kind === 'angry' ? .08 : -.08) * r * k; c.moveTo(ex + s * rx * 1.05, y - inner * .3); c.lineTo(ex - s * rx * .8, y + inner); }
      c.stroke();
    }
  }
  // mouths; k = how open (snaps with overshoot), y = vertical place (× r), w/h = extra width/height
  function mouth(c, r, m, T = 0) {
    if (!m || m.k <= 0) return;
    const k = m.k; c.save(); c.translate((m.x || 0) * r, (m.y ?? .5) * r); c.lineWidth = .045 * r; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round';
    const DARK = m.dark || '#3B0E1A', TONGUE = m.tongue || '#D2455A';
    // (draft3 06.12: cartoon mouths in the Gosudarst manner — filled shapes, dark inside, tongue, teeth, one even thick outline;
    //  a thin line only for an almost shut mouth)
    const LW = .045 * r, TEETH = '#FFFFFF', TL = 'rgba(26,20,40,.35)', RW = Math.min(3.5, Math.max(2, .013 * r));
    const halo = p => { if (!m.rim) return; c.save(); c.strokeStyle = m.rim; c.lineWidth = LW + 2 * RW; p(); c.stroke(); c.restore(); };   // a light rim outside the ink line
    if (m.kind === 'O') {   // shock: an oval with a dark depth, the top teeth, the tongue
      const rx = .14 * r * k * (m.w || 1), ry = .2 * r * k * (m.h || 1);
      halo(() => { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); });
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fillStyle = DARK; c.fill();
      c.save(); c.clip();
      c.fillStyle = m.deep || '#5A1626'; c.beginPath(); c.ellipse(0, -ry * .1, rx * .75, ry * .6, 0, 0, 7); c.fill();   // depth
      c.fillStyle = TONGUE; c.beginPath(); c.ellipse(0, ry * .85, rx * .85, ry * .5, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-rx * .2, ry * .62, rx * .25, ry * .1, 0, 0, 7); c.fill();
      if (ry > .07 * r) { c.fillStyle = TEETH; c.beginPath(); c.ellipse(0, -ry, rx * .82, Math.min(ry * .38, .075 * r) * 1.0 + ry * .02, 0, 0, Math.PI); c.fill();
        c.strokeStyle = TL; c.lineWidth = .012 * r; c.beginPath(); c.moveTo(0, -ry); c.lineTo(0, -ry + Math.min(ry * .36, .07 * r)); c.stroke(); }
      c.restore(); c.strokeStyle = INK; c.lineWidth = LW; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.stroke();
    } else if (m.kind === 'laugh') {   // open «D», top teeth, tongue: HAHA (the hook only)
      const w = .34 * r * (.75 + .25 * k) * (m.w || 1), h = .44 * r * k * (m.h || 1), top = -.1 * r;
      const path = () => { c.beginPath(); c.moveTo(-w, top); c.quadraticCurveTo(0, top - .06 * r, w, top); c.bezierCurveTo(w * 1.02, top + h * 1.15, -w * 1.02, top + h * 1.15, -w, top); c.closePath(); };
      halo(path); path(); c.fillStyle = DARK; c.fill();
      c.save(); path(); c.clip();
      c.fillStyle = '#FFFFFF'; c.fillRect(-w, top - .06 * r, 2 * w, .13 * r);
      c.strokeStyle = 'rgba(26,20,40,.35)'; c.lineWidth = .012 * r; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * w / 4, top - .03 * r); c.lineTo(i * w / 4, top + .07 * r); c.stroke(); }
      c.fillStyle = TONGUE; c.beginPath(); c.ellipse(0, top + h * .82, w * .58, h * .3, 0, 0, 7); c.fill();
      c.restore(); c.strokeStyle = INK; c.lineWidth = .045 * r; path(); c.stroke();
    } else if (m.kind === 'chatter' || m.kind === 'grit') {
      // clenched / chattering teeth: a neat rounded box, two even rows of teeth (6 each), a dark gap that knocks for chatter
      const w = .27 * r * (m.w || 1);
      let gap = 0; if (m.kind === 'chatter') gap = r * (.012 + .05 * (.5 + .5 * Math.sin(T * 2 * Math.PI * 12))) * k;
      const th = .075 * r * Math.max(.6, k), h = 2 * th + gap, top = -h / 2, rc = Math.min(.06 * r, h * .45);
      const path = () => { c.beginPath(); c.roundRect(-w, top, 2 * w, h, rc); };
      halo(path); path(); c.fillStyle = DARK; c.fill();
      c.save(); path(); c.clip();
      c.fillStyle = TEETH; c.fillRect(-w, top, 2 * w, th); c.fillRect(-w, top + th + gap, 2 * w, th);
      c.strokeStyle = TL; c.lineWidth = .014 * r;
      for (let i = 1; i < 6; i++) { const x = -w + 2 * w * i / 6; c.beginPath(); c.moveTo(x, top); c.lineTo(x, top + th); c.moveTo(x, top + th + gap); c.lineTo(x, top + h); c.stroke(); }
      c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-w, top + th + gap / 2); c.lineTo(w, top + th + gap / 2); if (gap < .01 * r) c.stroke();
      c.restore(); c.strokeStyle = INK; c.lineWidth = LW; path(); c.stroke();
    } else if (m.kind === 'scream') {
      // a square scream: a trapezoid (wide top, narrower bottom), rounded corners, teeth on top AND bottom, tongue low.
      // chatter: the same box nearly shut, the jaw knocking ~12 Hz (teeth meet and part); grit: shut, teeth together (anger)
      let w = .32 * r * (m.w || 1), h = .36 * r * k * (m.h || 1), wb = w * .78;
      if (m.kind === 'chatter') { const knock = .5 + .5 * Math.sin(T * 2 * Math.PI * 12); h = r * (.1 + .07 * knock) * k; wb = w * .92; }
      if (m.kind === 'grit') { h = .17 * r * k; wb = w * .95; }
      const top = -h * .45, bot = top + h, rc = Math.min(.07 * r, h * .3);
      const path = () => { c.beginPath(); c.moveTo(-w + rc, top); c.lineTo(w - rc, top); c.quadraticCurveTo(w, top, w - rc * .3, top + rc); c.lineTo(wb, bot - rc); c.quadraticCurveTo(wb, bot, wb - rc, bot); c.lineTo(-wb + rc, bot); c.quadraticCurveTo(-wb, bot, -wb, bot - rc); c.lineTo(-w + rc * .3, top + rc); c.quadraticCurveTo(-w, top, -w + rc, top); c.closePath(); };
      halo(path); path(); c.fillStyle = DARK; c.fill();
      c.save(); path(); c.clip();
      if (m.kind === 'scream') { c.fillStyle = TONGUE; c.beginPath(); c.ellipse(0, bot - h * .12, wb * .62, h * .3, 0, 0, 7); c.fill(); }
      const th = m.kind === 'grit' ? h * .5 : Math.min(.085 * r, h * .3);   // tooth row height
      c.fillStyle = '#FFFFFF'; c.fillRect(-w, top - 2, 2 * w, th + 2); c.fillRect(-w, bot - th, 2 * w, th + 2);
      c.strokeStyle = 'rgba(26,20,40,.4)'; c.lineWidth = .012 * r;
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * w / 4, top); c.lineTo(i * w / 4 * .97, top + th); c.stroke(); c.beginPath(); c.moveTo(i * wb / 4, bot); c.lineTo(i * wb / 4 * 1.02, bot - th); c.stroke(); }
      if (m.kind === 'grit') { c.beginPath(); c.moveTo(-w, top + th); c.lineTo(w, top + th); c.stroke(); }
      c.restore(); c.strokeStyle = INK; c.lineWidth = .045 * r; path(); c.stroke();
    } else if (m.kind === 'smile') {
      // a filled crescent: corners up, a flat-ish top lip, a deep round bottom; dark inside, tongue, even thick outline
      const w = .26 * r * (m.w || 1), cy = -.05 * r, d = .2 * r * k * (m.h || 1);
      if (k < .2) { c.lineWidth = LW; c.beginPath(); c.moveTo(-w, cy); c.quadraticCurveTo(0, cy + .12 * r, w, cy); c.stroke(); c.restore(); return; }
      const path = () => { c.beginPath(); c.moveTo(-w, cy); c.quadraticCurveTo(0, cy + .07 * r, w, cy); c.bezierCurveTo(w * .85, cy + d * 1.25, -w * .85, cy + d * 1.25, -w, cy); c.closePath(); };
      halo(path); path(); c.fillStyle = DARK; c.fill();
      c.save(); path(); c.clip();
      c.fillStyle = TONGUE; c.beginPath(); c.ellipse(0, cy + d * 1.02, w * .55, d * .42, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-w * .15, cy + d * .78, w * .16, d * .08, 0, 0, 7); c.fill();
      c.restore(); c.strokeStyle = INK; c.lineWidth = LW; path(); c.stroke();
      // tiny cheek creases at the corners (same line weight family, short and round)
      c.lineWidth = LW * .7; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * (w + .015 * r), cy - .03 * r, .04 * r, s < 0 ? Math.PI * .55 : -Math.PI * .45, s < 0 ? Math.PI * 1.15 : Math.PI * .15); c.stroke(); }
    } else if (m.kind === 'smirk') {
      // asymmetric: the right corner high with a dimple, the left nearly level; a small filled sliver
      const w = .24 * r * (m.w || 1), lift = .1 * r * k, d = .09 * r * k;
      const L0 = [-w * .9, .02 * r], R0 = [w, -.04 * r - lift];
      const path = () => { c.beginPath(); c.moveTo(L0[0], L0[1]); c.quadraticCurveTo(0, .03 * r, R0[0], R0[1]); c.quadraticCurveTo(w * .1, .03 * r + d * 1.6, L0[0], L0[1]); c.closePath(); };
      halo(path); path(); c.fillStyle = DARK; c.fill();
      c.save(); path(); c.clip(); c.fillStyle = TONGUE; c.beginPath(); c.ellipse(w * .15, .03 * r + d, w * .35, d * .55, -.2, 0, 7); c.fill(); c.restore();
      c.strokeStyle = INK; c.lineWidth = LW; path(); c.stroke();
      c.lineWidth = LW * .7; c.beginPath(); c.arc(R0[0] + .01 * r, R0[1] + .045 * r, .045 * r, -Math.PI * .55, Math.PI * .1); c.stroke();   // the dimple
    } else if (m.kind === 'flat') {   // stone face: a short, even, straight line (an almost shut mouth)
      const w = .18 * r * (m.w || 1); c.lineWidth = LW; c.beginPath(); c.moveTo(-w, 0); c.lineTo(w, (m.tilt || 0) * r); c.stroke();
    } else if (m.kind === 'grumble') {   // «what?»: a small open mouth, the top lip in one smooth wave, dark inside
      const w = .2 * r * (m.w || 1), d = .11 * r * Math.max(.4, k);
      const path = () => { c.beginPath(); c.moveTo(-w, .02 * r); c.bezierCurveTo(-w * .4, -.06 * r * k, w * .2, .05 * r * k, w, -.03 * r); c.quadraticCurveTo(w * .2, .04 * r + d, -w, .02 * r); c.closePath(); };
      halo(path); path(); c.fillStyle = DARK; c.fill();
      c.save(); path(); c.clip(); c.fillStyle = TONGUE; c.beginPath(); c.ellipse(0, .03 * r + d * .8, w * .45, d * .45, 0, 0, 7); c.fill(); c.restore();
      c.strokeStyle = INK; c.lineWidth = LW; path(); c.stroke();
    }
    c.restore();
  }
  // effects around the ball (ball-local): shake lines, sweat drops sliding down the side, bubbles over the head, steam
  function fx(c, r, b) {
    const f = b.fx, T = b.T || 0;
    if (f.shake > 0) {   // ((  )) at the sides, they flicker with the tremor
      c.save(); c.lineCap = 'round'; c.strokeStyle = `rgba(26,20,40,${.85 * f.shake})`; c.lineWidth = .035 * r;
      const ph = Math.floor(T * 15) % 2;
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {
        const R = r * (1.1 + .1 * j + .025 * ((j + ph) % 2)), mid = s < 0 ? Math.PI : 0, span = .2 - .04 * j, off = (ph ? .1 : -.1) * s;
        c.beginPath(); c.arc(0, 0, R, mid + off - span, mid + off + span); c.stroke();
      }
      c.restore();
    }
    for (const d of f.sweat || []) {
      if (d.k <= 0 || d.k >= 1) continue;
      const slide = ease.io(cl(d.k / .75)), a = lerp(d.a0, d.a1, slide), side = d.side;
      let x = Math.cos(a) * r * .93 * side, y = Math.sin(a) * r * .93;
      const fall = cl((d.k - .75) / .25); y += ease.i(fall) * r * .5; x += side * fall * r * .06;
      const s = r * .085 * (d.size || 1) * (d.k < .08 ? ease.back(d.k / .08) : 1), al = 1 - fall * fall;
      c.save(); c.globalAlpha = al; c.translate(x, y);
      c.beginPath(); c.moveTo(0, -s * 1.7); c.bezierCurveTo(s * .9, -s * .4, s, s * .9, 0, s); c.bezierCurveTo(-s, s * .9, -s * .9, -s * .4, 0, -s * 1.7); c.closePath();
      c.fillStyle = '#8ED8FF'; c.fill(); c.lineWidth = .025 * r; c.strokeStyle = INK; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-s * .3, s * .05, s * .18, s * .3, .3, 0, 7); c.fill();
      c.restore();
    }
    if (f.bubbles > 0) {   // three bubbles over the head, pulsing
      const k = ease.back(cl(f.bubbles)), by = (f.bubY || -1.25) * r;
      for (let j = 0; j < 3; j++) {
        const s = r * (.055 + .035 * j) * k * (1 + .22 * Math.sin(T * 13 + j * 2.1)), x = (f.bubX || .25) * r + j * .17 * r * (f.bubDir || 1), y = by - j * .2 * r + Math.sin(T * 5 + j) * .02 * r;
        c.fillStyle = 'rgba(255,255,255,.92)'; c.strokeStyle = INK; c.lineWidth = .025 * r;
        c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); c.stroke();
        c.fillStyle = 'rgba(140,200,255,.7)'; c.beginPath(); c.arc(x - s * .3, y - s * .3, s * .25, 0, 7); c.fill();
      }
    }
    if (f.steam > 0) {   // anger: two puffs of steam shooting up from the top sides
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {
        const ph = ((T * 1.8 + j / 3 + (s > 0 ? .5 : 0)) % 1), x = s * (.62 + .25 * ph) * r, y = (-.95 - .5 * ph) * r, R = r * (.07 + .1 * ph) * cl(f.steam);
        c.fillStyle = `rgba(255,255,255,${.85 * (1 - ph)})`; c.strokeStyle = `rgba(26,20,40,${.6 * (1 - ph)})`; c.lineWidth = .02 * r;
        c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.stroke();
      }
    }
  }

  // ---------- props (ball-local: centre (0,0), radius r) ----------
  // sunglasses: on = 0 up on the forehead … 1 on the eyes (negative: popped a little higher, still inside the outline).
  // On the forehead they sit INSIDE the ball's outline, smaller, the arms end at the outline: they move with the head.
  const glasses = on => (c, r, b) => {
    const k = cl(on), eyY = eyePos(r, b, 1).ey, fore = -.6 * r + Math.min(0, on) * .2 * r;
    const y = lerp(fore, eyY, ease.io(k)), sc = lerp(.78, 1, k), tilt = lerp(-.06, 0, k);
    const half = Math.sqrt(Math.max(0, r * r - y * y)) - .03 * r;   // where the arms meet the outline
    c.save(); c.translate(0, y); c.rotate(tilt);
    c.lineWidth = .045 * r; c.strokeStyle = INK; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-half, -.02 * r); c.lineTo(-.6 * r * sc, -.06 * r * sc); c.moveTo(half, -.02 * r); c.lineTo(.6 * r * sc, -.06 * r * sc); c.stroke();
    c.scale(sc, sc);
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * .09 * r, -.1 * r); c.lineTo(s * .6 * r, -.12 * r); c.quadraticCurveTo(s * .62 * r, .17 * r, s * .38 * r, .18 * r); c.quadraticCurveTo(s * .12 * r, .18 * r, s * .09 * r, -.1 * r); c.closePath();
      const g = c.createLinearGradient(0, -.12 * r, 0, .18 * r); g.addColorStop(0, `rgba(20,22,40,${b.shadesDark ?? .62})`); g.addColorStop(1, `rgba(70,55,110,${(b.shadesDark ?? .62) * .8})`);
      c.fillStyle = g; c.fill(); c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(s * .2 * r - .03 * r, -.07 * r); c.lineTo(s * .2 * r + .07 * r, .03 * r); c.stroke();
    }
    c.strokeStyle = INK; c.lineWidth = .05 * r; c.beginPath(); c.moveTo(-.09 * r, -.08 * r); c.quadraticCurveTo(0, -.15 * r, .09 * r, -.08 * r); c.stroke();
    c.restore();
  };
  // ushanka: flap = angle of the ear flaps from hanging (≈0.3) to standing up (≈2.75, «hair on end»)
  const ushanka = (flap = .3, flut = 0) => (c, r) => {
    c.save(); c.lineWidth = .045 * r; c.strokeStyle = INK;
    for (const s of [-1, 1]) {
      const th = flap + flut * s, dx = s * Math.sin(th), dy = Math.cos(th), px = s * .76 * r, py = -.66 * r;
      const cx = px + dx * .3 * r, cy = py + dy * .3 * r, rot = Math.atan2(dy, dx) - Math.PI / 2;
      c.fillStyle = '#6E4B33'; c.beginPath(); c.ellipse(cx, cy, .18 * r, .32 * r, rot, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#B89878'; c.beginPath(); c.ellipse(cx + dx * .05 * r, cy + dy * .05 * r, .09 * r, .2 * r, rot, 0, 7); c.fill();
    }
    const g = c.createLinearGradient(0, -1.3 * r, 0, -.6 * r); g.addColorStop(0, '#9A7556'); g.addColorStop(1, '#6E4B33');
    c.fillStyle = g; c.beginPath(); c.moveTo(-.78 * r, -.68 * r); c.bezierCurveTo(-.8 * r, -1.42 * r, .8 * r, -1.42 * r, .78 * r, -.68 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#B89878'; c.beginPath(); c.moveTo(-.9 * r, -.62 * r); c.bezierCurveTo(-.9 * r, -1.02 * r, .9 * r, -1.02 * r, .9 * r, -.62 * r); c.bezierCurveTo(.6 * r, -.5 * r, -.6 * r, -.5 * r, -.9 * r, -.62 * r); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(80,50,30,.5)'; c.lineWidth = .025 * r;
    for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * .13 * r, -.67 * r); c.lineTo(i * .13 * r + .03 * r, -.86 * r + Math.abs(i) * .012 * r); c.stroke(); }
    c.restore();
  };
  // binoculars: up = 1 at the eyes (a magnified eye in each lens) … 0 lowered to the chin; drop 0..1 = they fall to the ground beside
  const binoculars = (up = 1, drop = 0, dir = 1) => (c, r, b) => {
    const look = b.look || [0, 0];
    let x = look[0] * .18 * r * up, y = lerp(.6 * r, -.12 * r, ease.io(cl(up))), rot = 0;
    if (drop > 0) { const d = ease.i(cl(drop)), e = ease.o(cl(drop)); y = lerp(.6 * r, 1.0 * r, d); x += dir * .78 * r * e; rot = dir * .5 * e; if (drop >= 1) y += Math.sin((b.T || 0) * 40) * .004 * r; }
    c.save(); c.translate(x, y); c.rotate(rot); c.lineWidth = .045 * r; c.strokeStyle = INK;
    for (const s of [-1, 1]) {
      c.fillStyle = '#2B2B38'; rr(c, s * .3 * r - .17 * r, -.22 * r, .34 * r, .4 * r, .07 * r); c.fill(); c.stroke();
      c.fillStyle = '#44445A'; c.fillRect(s * .3 * r - .17 * r, -.04 * r, .34 * r, .05 * r);
      const shown = up > .5 && drop <= 0;
      c.fillStyle = shown ? '#FDFBF6' : '#6FA8D8'; c.beginPath(); c.ellipse(s * .3 * r, .18 * r, .15 * r, .09 * r, 0, 0, 7); c.fill(); c.stroke();
      if (shown) { c.fillStyle = INK; c.beginPath(); c.arc(s * .3 * r + look[0] * .07 * r, .18 * r + look[1] * .045 * r, .058 * r, 0, 7); c.fill(); }
      else { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(s * .3 * r - .05 * r, .15 * r, .05 * r, .025 * r, -.4, 0, 7); c.fill(); }
    }
    c.fillStyle = '#2B2B38'; c.fillRect(-.13 * r, -.11 * r, .26 * r, .13 * r); c.strokeRect(-.13 * r, -.11 * r, .26 * r, .13 * r);
    c.restore();
  };
  // beret (France): dark, tilted, with a little stem
  const beret = (tilt = -.18) => (c, r) => {
    c.save(); c.rotate(tilt); c.lineWidth = .045 * r; c.strokeStyle = INK;
    const g = c.createLinearGradient(0, -1.25 * r, 0, -.7 * r); g.addColorStop(0, '#3A3550'); g.addColorStop(1, '#17142A');
    c.fillStyle = g; c.beginPath(); c.ellipse(.05 * r, -.86 * r, .78 * r, .3 * r, -.05, 0, 7); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-.2 * r, -.97 * r, .3 * r, .08 * r, -.1, 0, 7); c.fill();
    c.fillStyle = '#17142A'; c.beginPath(); c.moveTo(.02 * r, -1.13 * r); c.quadraticCurveTo(.08 * r, -1.3 * r, .14 * r, -1.25 * r); c.lineTo(.08 * r, -1.12 * r); c.closePath(); c.fill(); c.stroke();
    c.restore();
  };
  // a baguette: drawn at (x, y) ball-local or screen, length L, angle a; bite = 0..1 bitten end
  function baguette(c, x, y, L, a, wet = 0) {
    const w = L * .16;
    c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = Math.max(3, L * .03); c.strokeStyle = INK;
    const g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#F2C46B'); g.addColorStop(.5, '#D99A3E'); g.addColorStop(1, '#A8682A');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, L / 2, w, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,240,200,.9)'; c.lineWidth = Math.max(2, L * .025); c.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * L * .17 - L * .05, -w * .35); c.lineTo(i * L * .17 + L * .05, w * .05); c.stroke(); }
    if (wet > 0) { c.fillStyle = `rgba(120,200,255,${.55 * wet})`; c.beginPath(); c.ellipse(0, w * .4, L / 2 * .9, w * .5, 0, 0, Math.PI); c.fill(); }
    c.restore();
  }
  const underArm = (side = 1, a = -.5) => (c, r) => baguette(c, side * .8 * r, .35 * r, 1.25 * r, a * side, 0);
  // a scarf wrapped round the lower part (k = 0..1 wrapped), red-white stripes, a tail flapping
  const scarf = (k = 1, flap = 0) => (c, r) => {
    if (k <= 0) return;
    c.save(); c.lineWidth = .04 * r; c.strokeStyle = INK;
    const y = .5 * r, h = .26 * r, w = r * .95 * ease.o(cl(k));
    c.beginPath(); c.moveTo(-w, y - h * .5); c.quadraticCurveTo(0, y + h * .25, w, y - h * .5); c.lineTo(w, y + h * .5); c.quadraticCurveTo(0, y + h * 1.25, -w, y + h * .5); c.closePath();
    c.fillStyle = '#E2353B'; c.fill(); c.save(); c.clip(); c.fillStyle = '#FFFFFF'; for (let i = -4; i <= 4; i += 2) c.fillRect(i * .2 * r, y - h, .2 * r, h * 3); c.restore(); c.stroke();
    if (k > .6) { c.save(); c.translate(.45 * r, y + h * .7); c.rotate(.25 + .12 * Math.sin(flap)); c.fillStyle = '#E2353B'; c.fillRect(-.08 * r, 0, .17 * r, .42 * r); c.fillStyle = '#fff'; c.fillRect(-.08 * r, .14 * r, .17 * r, .1 * r); c.strokeRect(-.08 * r, 0, .17 * r, .42 * r); c.restore(); }
    c.restore();
  };
  // icicles hanging from the lower outline, k = 0..1 grown
  const icicles = (k = 1) => (c, r) => {
    if (k <= 0) return;
    c.save(); c.lineWidth = .02 * r; c.strokeStyle = 'rgba(40,80,140,.8)';
    for (let i = -3; i <= 3; i++) {
      const a = Math.PI / 2 + i * .2, x = Math.cos(a) * r * .99, y = Math.sin(a) * r * .99, L = r * (.12 + .1 * rnd(i + 9)) * k, w = r * .045;
      const g = c.createLinearGradient(0, y, 0, y + L); g.addColorStop(0, '#E8F7FF'); g.addColorStop(1, '#9FD8FF');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y - w * .4); c.lineTo(x + w, y - w * .4); c.lineTo(x + w * .1, y + L); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
  };
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // every outfit prop maker tags what it returns ({tag, args}) so d2/outfits.js can swap it for the rich outfit
  const tagged = (tag, f) => (...args) => { const p = f(...args); p.tag = tag; p.args = args; return p; };
  return { rnd, tremor, blink, saccade, ball, eyes, mouth, eyePos, glasses: tagged('glasses', glasses), ushanka: tagged('ushanka', ushanka), binoculars, beret: tagged('beret', beret), baguette,
    underArm: tagged('underArm', underArm), scarf: tagged('scarf', scarf), icicles: tagged('icicles', icicles), rr };
})();
