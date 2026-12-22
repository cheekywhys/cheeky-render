// russia.js: "Аппетит", a 6.5-second vertical (1080×1920) seamless loop. See STORYBOARD_russia.md.
// Russia (a countryball) wants to eat the Earth: licks its lips, creeps, pounces and bites air, plops, grabs the Earth and
// licks it, and the Earth slips out and floats back home, so the last frame flows into the first.
// Loop rule: every idle cycle is periodic over L (per(t, n) with integer n), and every keyed curve ends where it starts.
(() => {
  const L = 6.5;
  const per = (t, n, ph = 0) => Math.sin(TAU * (n * t / L + ph));        // n integer → exactly periodic over the loop
  const G = 1500, R = 330, RE = 112;                                       // ground line, Russia's radius, Earth's radius
  const FLAG = { w: '#F4F1EC', b: '#1F4FD8', r: '#E0262F' };
  const EYE = '#FBF8F2', MOUTH = '#5A0F22', TONGUE = '#F0607A';
  const HOME = [690, 500];                                                  // where the Earth hovers (start = end)

  // ---------- expressions: numbers that blend, so faces act instead of snapping ----------
  const EXPR = {
    // Russia
    greedy:    { size: 1.15, open: 1,   lid: .24, tilt: .55, shine: 1 },
    sneaky:    { size: 1,    open: .75, lid: .52, tilt: .65, shine: .7 },
    hungry:    { size: 1.28, open: 1.1, lid: .06, tilt: .3,  shine: 1 },
    surprised: { size: 1.32, open: 1.2, lid: 0,   tilt: 0 },
    confused:  { size: 1.05, open: 1,   lid: .14, tilt: -.3, asym: .35 },
    delight:   { size: 1.1,  open: .3,  happy: 1 },
    hurt:      { size: 1,    open: .85, lid: .36, tilt: -.7, shine: .5 },
    // Earth
    calm:      { size: .95,  open: .95, lid: .12, tilt: -.15, shine: .5 },
    scared:    { size: 1.4,  open: 1.2, lid: 0,   tilt: -.5 },
    smug:      { size: 1,    open: .6,  lid: .5,  tilt: -.2, shine: .4 },
    disgust:   { size: 1,    open: .4,  squeeze: 1 },
    effort:    { size: 1,    open: .5,  lid: .45, tilt: .6 },
  };
  const FIELDS = ['size', 'open', 'lid', 'tilt', 'shine', 'asym', 'happy', 'squeeze'];
  function expr(t, keys, tr = .14) {
    let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    const cur = EXPR[keys[i][1]], prev = i ? EXPR[keys[i - 1][1]] : cur, k = ease(seg(t, keys[i][0], keys[i][0] + tr));
    const o = { name: keys[i][1], age: t - keys[i][0] };
    for (const f of FIELDS) o[f] = lerp(prev[f] || 0, cur[f] || 0, k);
    if (i) o.open *= 1 - .55 * Math.sin(Math.PI * k);   // a quick squint through every change (anticipation)
    return o;
  }

  // ---------- drawing helpers ----------
  // circle ∩ horizontal band y0..y1 (centre-relative), as one polygon: the flag stripes
  function bandPts(r, y0, y1, n = 16) {
    const A = [], B = [];
    for (let i = 0; i <= n; i++) { const y = lerp(y0, y1, i / n), x = Math.sqrt(Math.max(0, r * r - y * y)); A.push([-x, y]); B.push([x, y]); }
    return A.concat(B.reverse());
  }
  // a crescent of shade on the lower right of a ball
  function shadePts(r, n = 18) {
    const P = [];
    for (let i = 0; i <= n; i++) { const a = lerp(-.35, 2.05, i / n); P.push([Math.cos(a) * r * .97, Math.sin(a) * r * .97]); }
    for (let i = n; i >= 0; i--) { const a = lerp(-.35, 2.05, i / n); P.push([-.2 * r + Math.cos(a) * r * .9, -.2 * r + Math.sin(a) * r * .9]); }
    return P;
  }
  // two eyes on a ball of radius r (local coords). gx, gy (-1..1) slide them toward where the ball looks.
  function eyes(r, e, gx, gy, o = {}) {
    const sp = (o.sp ?? .34) * r, ey = (o.ey ?? -.1) * r, sw = o.sw ?? 1.6;
    for (const s of [-1, 1]) {
      const a = s < 0 ? 1 - (e.asym || 0) * .5 : 1 + (e.asym || 0) * .35;
      const cx = s * sp + gx * .24 * r, cy = ey + gy * .2 * r;
      const rx = .15 * r * e.size * a, ry = .2 * r * e.size * a * Math.max(.06, e.open);
      if (e.happy > .5) {          // ^ ^
        inkLine([[cx - rx * 1.1, cy + .07 * r], [cx, cy - .07 * r], [cx + rx * 1.1, cy + .07 * r]], sw * 1.5, PAL.ink, 'ink', .4);
        continue;
      }
      if (e.squeeze > .5) {        // > <
        const d = -s;               // points toward the nose
        inkLine([[cx - d * rx, cy - .09 * r], [cx + d * rx * .7, cy], [cx - d * rx, cy + .09 * r]], sw * 1.5, PAL.ink, 'ink', .1);
        continue;
      }
      const Ly = x => cy - ry + e.lid * 2 * ry + e.tilt * (x - cx) * (-s) * (ry / rx) * .8;   // lid line (inner side lower when tilt > 0)
      const pts = ellPts(cx, cy, rx, ry, 26).map(([x, y]) => {
        const l = Ly(x); if (y >= l) return [x, y];
        const bot = cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)); return [x, Math.min(l, bot)];
      });
      paint(pts, { wash: EYE, ink: PAL.ink, sw });
      if (e.lid > .08 || Math.abs(e.tilt) > .15) inkLine([[cx - rx * 1.2, Ly(cx - rx * 1.2)], [cx + rx * 1.2, Ly(cx + rx * 1.2)]], sw * 1.6, PAL.ink, 'ink', 0);
      if (e.shine > .05) {         // the greedy glint
        const hx = cx + rx * .35, hy = Math.max(cy - ry * .35, Ly(hx) + ry * .3);
        if (hy < cy + ry * .7) paint(starPts(hx, hy, rx * .38 * e.shine, .3, 4), { wash: '#FFF3C4', ink: null });
      }
    }
  }
  const mouthLocal = (r, gx, gy) => [gx * .26 * r, .3 * r + gy * .18 * r];
  function mouth(r, m, gx, gy, clack) {
    const [mx, my] = mouthLocal(r, gx, gy);
    if (m > .03) {
      const w = r * (.14 + .3 * m), h = r * (.03 + .34 * m);
      paint(ellPts(mx, my, w, h, 26), { wash: MOUTH, ink: PAL.ink, sw: 1.6 });
      paint(ellPts(mx, my + h * .5, w * .55, h * .35, 16), { wash: TONGUE, ink: null });
      if (m > .35) {               // teeth on both jaws
        const edge = (x, s) => my + s * h * Math.sqrt(Math.max(0, 1 - ((x - mx) / w) ** 2));
        for (let i = 0; i < 4; i++) { const x = mx + w * (-.55 + i * .37), tw = w * .13; paint([[x - tw, edge(x - tw, -1) + 2], [x + tw, edge(x + tw, -1) + 2], [x, edge(x, -1) + h * .32]], { wash: EYE, ink: PAL.ink, sw: .8 }); }
        for (let i = 0; i < 3; i++) { const x = mx + w * (-.37 + i * .37), tw = w * .12; paint([[x - tw, edge(x - tw, 1) - 2], [x + tw, edge(x + tw, 1) - 2], [x, edge(x, 1) - h * .28]], { wash: EYE, ink: PAL.ink, sw: .8 }); }
      }
    } else if (clack > 0) {        // shut jaws: a zig-zag of teeth
      const P = []; for (let i = 0; i <= 8; i++) P.push([mx - .2 * r + i * .05 * r, my + (i % 2 ? -.03 : .03) * r]);
      inkLine(P, 1.8, PAL.ink, 'ink', 0);
    }
  }
  function tongue(P, w0, w1) {
    paint(ribbon(P, w0, w1), { wash: TONGUE, ink: PAL.ink, sw: 1.3 });
    const tip = P[P.length - 1]; paint(ellPts(tip[0], tip[1], w1 * .55, w1 * .55, 14), { wash: TONGUE, ink: null });
    inkLine([P[0], P[Math.floor(P.length / 2)]], .8, '#B8304E', 'inkfine', .5);
  }

  // ---------- Russia ----------
  const toWorld = (s, x, y) => { const c = Math.cos(s.rot), n = Math.sin(s.rot), X = x * s.sx, Y = y * s.sy; return [s.x + X * c - Y * n, s.y + X * n + Y * c]; };
  function russia(s) {
    push(); translate(s.x, s.y); rotate(s.rot); scale(s.sx, s.sy);
    boilSeed('rus-body');
    paint(bandPts(R, -R, -R / 3), { wash: FLAG.w, ink: null });
    paint(bandPts(R, -R / 3, R / 3), { wash: FLAG.b, ink: null });
    paint(bandPts(R, R / 3, R), { wash: FLAG.r, ink: null });
    paint(shadePts(R), { fill: '#2A0B3E', fillOp: 85, bleed: .12, tex: .7, border: .4, ink: null });
    paint(ellPts(-.45 * R, -.6 * R, .17 * R, .08 * R, 14, 0, -.65), { wash: '#FFF8EE', washOp: 190, ink: null });
    paint(ellPts(0, 0, R, R, 48, 1.5), { ink: PAL.ink, sw: 2.2 });
    boilSeed('rus-face');
    eyes(R, s.e, s.gx, s.gy);
    mouth(R, s.m, s.gx, s.gy, s.clack);
    pop();
  }
  function arm(from, to, w, col) {
    paint(ribbon([from, [lerp(from[0], to[0], .5), lerp(from[1], to[1], .5) + w * .3], to], w, w * .85), { wash: col, ink: PAL.ink, sw: 1.4 });
    paint(ellPts(to[0], to[1], w * .55, w * .55, 14), { wash: col, ink: PAL.ink, sw: 1.2 });
  }

  // ---------- Earth ----------
  const CONT = [
    [[-2.1, .85], [-1.5, 1.05], [-1.0, .75], [-1.25, .35], [-1.35, .05], [-1.0, -.35], [-.85, -.85], [-1.15, -.75], [-1.45, -.1], [-1.75, .3], [-2.2, .5]],
    [[-.25, .9], [.5, 1.05], [1.4, 1.0], [2.25, .7], [1.7, .35], [1.1, .4], [.75, .05], [.8, -.45], [.45, -.62], [.2, -.15], [-.25, .15], [-.15, .55]],
    [[1.95, -.3], [2.55, -.3], [2.6, -.6], [2.05, -.68]],
  ];
  function earth(s) {
    glow(s.x, s.y, RE * 2.6, '#4FB2FF', .6);
    push(); translate(s.x, s.y); rotate(s.rot); scale(s.sx, s.sy);
    boilSeed('earth-body');
    paint(ellPts(0, 0, RE, RE, 36), { wash: '#1F7BE0', ink: null });
    for (let c = 0; c < CONT.length; c++) {
      let vis = 0;
      const P = CONT[c].map(([lon, lat]) => {
        let d = ((lon - s.spin) % TAU + TAU * 1.5) % TAU - Math.PI;   // wrap to (-π, π]
        if (Math.abs(d) < Math.PI / 2) vis++; d = clamp(d, -Math.PI / 2, Math.PI / 2);
        return [RE * Math.cos(lat) * Math.sin(d), -RE * Math.sin(lat)];
      });
      if (vis >= 2) paint(P, { wash: '#3CB54A', ink: '#1E6B2E', sw: .6, curv: .3 });
    }
    paint(shadePts(RE), { fill: '#0B1A4A', fillOp: 90, bleed: .1, tex: .6, ink: null });
    paint(ellPts(-.45 * RE, -.55 * RE, .2 * RE, .09 * RE, 12, 0, -.65), { wash: '#E8F6FF', washOp: 170, ink: null });
    if (s.slime > .02) paint(ribbon([[.5 * RE, .65 * RE], [.05 * RE, .1 * RE], [-.35 * RE, -.65 * RE]], .26 * RE, .14 * RE), { wash: '#FFC2D2', washOp: 170 * s.slime, ink: null });
    paint(ellPts(0, 0, RE, RE, 36, 1), { ink: PAL.ink, sw: 1.8 });
    boilSeed('earth-face');
    eyes(RE, s.e, s.gx, s.gy, { sp: .36, ey: -.14, sw: 1.3 });
    const mx = s.gx * .2 * RE, my = .4 * RE + s.gy * .14 * RE;
    if (s.mouth === 'o') paint(ellPts(mx, my, .1 * RE, .13 * RE, 14), { wash: MOUTH, ink: PAL.ink, sw: 1 });
    if (s.mouth === 'wavy') inkLine([[mx - .28 * RE, my], [mx - .14 * RE, my - .07 * RE], [mx, my + .04 * RE], [mx + .14 * RE, my - .07 * RE], [mx + .28 * RE, my]], 1.4, PAL.ink, 'ink', .5);
    if (s.mouth === 'tongue') {
      paint(ellPts(mx + .04 * RE, my + .13 * RE, .1 * RE, .14 * RE, 14), { wash: TONGUE, ink: PAL.ink, sw: .9 });
      inkLine([[mx - .17 * RE, my], [mx + .17 * RE, my - .02 * RE]], 1.3, PAL.ink, 'ink', .3);
    }
    pop();
  }

  // ---------- the world ----------
  function space(t) {
    boilSeed('space');
    paint(rectPts(-700, -900, W + 1400, H + 1800), { wash: '#120A2E', ink: null });
    paint(ellPts(160, 330, 620, 430, 26, 10, .3), { fill: '#B0268A', fillOp: 150, bleed: .3, tex: .6, ink: null });
    paint(ellPts(1000, 980, 480, 620, 26, 10, -.4), { fill: '#178FA6', fillOp: 130, bleed: .3, tex: .6, ink: null });
    glow(180, 360, 680, '#FF3FA4', .85);
    glow(1000, 1000, 620, '#33D6E6', .7);
    glow(560, -120, 760, '#8A4BFF', .8);
    for (let i = 0; i < 70; i++) {
      boilSeed('star' + i);
      const x = hash(i) * 1500 - 210, y = hash(i + 100) * 1900 - 420, big = hash(i + 200);
      const tw = .65 + .35 * per(t, 1 + Math.floor(hash(i + 300) * 5), hash(i + 400));
      const r = (2 + 7 * big * big) * tw;
      if (big > .82) glow(x, y, r * 7, '#FFE9C9', .5 * tw);
      paint(starPts(x, y, r, .35, 4), { wash: '#FFF4DA', washOp: 150 + 100 * tw, ink: null });
    }
  }
  function moon() {
    boilSeed('moon');
    const cx = 540, cy = G + 1050, rx = 1500, ry = 1080;
    paint(ellPts(cx, cy, rx, ry, 64, 2), { wash: '#6A58A6', fill: '#33246A', fillOp: 120, bleed: .08, tex: .7, ink: null });
    const P = []; for (let x = -300; x <= 1380; x += 60) P.push([x, cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2))]);
    inkLine(P, 1.4, PAL.ink, 'ink', .5);
    inkLine(P.map(([x, y]) => [x, y + 9]), .8, '#A99BE6', 'inkfine', .5);   // a cold rim of light on the horizon
    for (let i = 0; i < 6; i++) {
      boilSeed('crater' + i);
      const x = -60 + hash(i + 11) * 1200, y = G + 60 + hash(i + 21) * 420, r = 40 + 70 * hash(i + 31);
      paint(ellPts(x, y, r, r * .32, 20), { wash: '#4E3E8C', ink: PAL.ink, sw: .8 });
      inkLine([[x - r * .8, y + r * .12], [x, y + r * .3], [x + r * .8, y + r * .12]], .7, '#A99BE6', 'inkfine', .5);
    }
  }

  // ---------- timing ----------
  const RUS_KEYS = [[0, 'greedy'], [1.25, 'sneaky'], [2.42, 'hungry'], [2.95, 'surprised'], [3.42, 'confused'], [4.12, 'greedy'],
                    [4.45, 'delight'], [5.5, 'surprised'], [5.68, 'hurt'], [6.12, 'greedy']];
  const EARTH_KEYS = [[0, 'calm'], [1.8, 'scared'], [2.95, 'smug'], [4.18, 'scared'], [4.66, 'disgust'], [5.4, 'effort'], [5.7, 'smug'], [6.12, 'calm']];
  const tLaunch = 2.48, tApex = 2.88, tClack = 2.93, tPlop = 3.3, tGrab = 4.25, tSlip = 5.52;

  function russiaState(t) {
    const x = kf(t, [[0, 470], [1.25, 480], [2.3, 560], [tLaunch, 560], [tApex, 690], [tPlop, 610], [4.18, 600], [4.38, 520], [5.45, 520], [5.75, 505], [L, 470]]);
    // squash (+) / stretch (−)
    let q = .025 * per(t, 8);
    if (t > 1.25 && t < 2.3) q += .05 * Math.abs(Math.sin(seg(t, 1.25, 2.3) * Math.PI * 4));     // creeping steps
    q += .2 * ease(seg(t, 2.05, 2.42)) * (1 - seg(t, 2.42, tLaunch));                              // crouch (anticipation)
    if (t >= tLaunch && t < tPlop) q += t < tApex ? lerp(-.22, -.04, easeOut(seg(t, tLaunch, tApex))) : lerp(0, -.16, easeIn(seg(t, 2.98, tPlop)));
    if (t >= tPlop) q += .4 * Math.exp(-5 * (t - tPlop)) * Math.cos(13 * (t - tPlop));            // PLOP
    q += .1 * spring(t, tGrab, 6, 16) + .08 * spring(t, tSlip, 6, 16);
    // height above the ground (negative = up)
    let lift = -6 * (1 + per(t, 8, .25));
    if (t > 1.25 && t < 2.3) lift -= 22 * Math.abs(Math.sin(seg(t, 1.25, 2.3) * Math.PI * 4));
    if (t >= tLaunch && t < tPlop) lift -= 610 * (t < tApex ? easeOut(seg(t, tLaunch, tApex)) : t < 2.97 ? 1 : 1 - easeIn(seg(t, 2.97, tPlop)));
    lift -= 50 * Math.sin(Math.PI * seg(t, 4.18, 4.4));                                            // lunge hop
    const sx = 1 + q, sy = 1 - q;
    const rot = kf(t, [[0, 0], [1.25, .03], [2.3, .13], [tLaunch, .16], [tApex, .32], [tPlop, -.08], [3.6, 0], [4.15, 0], [4.35, -.16], [5.45, -.12], [5.8, .06], [L, 0]])
              + (t > 3.42 && t < 4.15 ? .07 * Math.sin((t - 3.42) * 14) * Math.sin(Math.PI * seg(t, 3.42, 4.15)) : 0);
    return { x, y: G - R * sy + lift, sx, sy, rot, lift };
  }
  const homeBob = t => [HOME[0] + 9 * per(t, 3, .25), HOME[1] + 14 * per(t, 4)];
  function earthFree(t) {
    let p = homeBob(t);
    if (t > 1.85 && t < 2.72) p = [p[0] + 4 * Math.sin(t * 95) * Math.sin(Math.PI * seg(t, 1.85, 2.72)), p[1]];
    if (t >= 2.55) {
      const rec = ease(seg(t, 2.55, 2.72)); p = [p[0] + 22 * rec, p[1] + 8 * rec];                  // recoil (anticipation)
      const d = easeOut(seg(t, 2.72, 2.86)), dodge = [250 + 10 * per(t, 4), 360 + 12 * per(t, 5)];
      p = [lerp(p[0], dodge[0], d), lerp(p[1], dodge[1], d)];
      const dr = ease(seg(t, 3.75, 4.2)); p = [lerp(p[0], 300 + 6 * per(t, 6), dr), lerp(p[1], 800 + 8 * per(t, 5), dr)];   // drifts down to tease
    }
    return p;
  }
  const holdOf = rs => toWorld(rs, -.86 * R, -.2 * R);

  function shot(t, lt, dur) {
    const rs = russiaState(t);
    const re = expr(t, RUS_KEYS), ee = expr(t, EARTH_KEYS);

    // the Earth's position
    let ep = earthFree(t);
    const held = holdOf(rs);
    if (t >= tGrab) ep = [lerp(ep[0], held[0], ease(seg(t, tGrab, 4.4))), lerp(ep[1], held[1], ease(seg(t, tGrab, 4.4)))];
    if (t >= 4.4 && t < tSlip) ep = [held[0] + 6 * Math.sin(t * 23), held[1] + 4 * Math.sin(t * 17)];   // squirming in the grip
    if (t >= tSlip) { const from = holdOf(russiaState(tSlip)), k = easeOut(seg(t, tSlip, 6.3)); ep = arcPt(from, homeBob(t), 300, k); }
    // the Earth's body: spin (4 whole turns per loop), squash, tilt
    const spin = TAU * 2 * t / L + TAU * ease(seg(t, 2.72, 3.0)) + TAU * ease(seg(t, tSlip, 6.25));
    let esx = 1, esy = 1;
    const dz = Math.sin(Math.PI * seg(t, 2.72, 2.9)); esx += .28 * dz; esy -= .2 * dz;                         // dodge smear-stretch
    const grip = ease(seg(t, tGrab, 4.38)) * (1 - seg(t, tSlip - .1, tSlip)); esx += .13 * grip; esy -= .13 * grip;
    const sq = Math.sin(Math.PI * seg(t, 5.38, tSlip)); esx += .22 * sq; esy -= .28 * sq;                      // squeezed out like soap
    const pop = t > tSlip ? Math.exp(-6 * (t - tSlip)) * Math.cos(14 * (t - tSlip)) * (1 - seg(t, 6.2, 6.5)) : 0; esx -= .15 * pop; esy += .2 * pop;
    const erot = .12 * per(t, 2) * (1 - grip) + (t >= 4.4 && t < tSlip ? .15 * Math.sin(t * 19) : 0) - .3 * dz;

    // gazes
    const look = (from, to) => { const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy) || 1; return [dx / d * Math.min(1, d / 450), dy / d * Math.min(1, d / 450)]; };
    let [rgx, rgy] = look([rs.x, rs.y - .1 * R], ep);
    if (t > 3.42 && t < 4.14) { const a = (t - 3.42) * TAU * 1.5, k = Math.sin(Math.PI * seg(t, 3.42, 4.14)); rgx = lerp(rgx, Math.cos(a) * .9, k); rgy = lerp(rgy, Math.sin(a) * .6, k); }
    if (t > tApex && t < tPlop) { rgx = lerp(rgx, -.8, seg(t, 2.95, 3.05)); rgy = lerp(rgy, -.5, seg(t, 2.95, 3.05)); }   // where did it go?
    let [egx, egy] = look(ep, [rs.x, rs.y]);
    if (t < 1.8 || t > 6.12) { egx = -.25; egy = -.2; }                                             // calm: looking off, oblivious
    else if (t < 1.95) { const k = seg(t, 1.8, 1.95); egx = lerp(-.25, egx, k); egy = lerp(-.2, egy, k); }
    else if (t > 5.95) { const k = seg(t, 5.95, 6.12); egx = lerp(egx, -.25, k); egy = lerp(egy, -.2, k); }

    // Russia's mouth
    const lick0 = Math.sin(Math.PI * seg(t, .05, 1.05));
    let m = .32 * Math.sqrt(lick0);
    if (t > 2.36 && t < tClack) m = Math.max(m, kf(t, [[2.36, 0], [2.56, 1], [2.9, 1], [tClack, 0]]));
    if (t > 4.42 && t < 5.45) m = Math.max(m, .5 * Math.sin(Math.PI * seg(t, 4.42, 5.45)) ** .3);
    if (t > tSlip && t < 5.8) m = Math.max(m, .38 * Math.sin(Math.PI * seg(t, tSlip, 5.8)));
    const clack = t >= tClack && t < 3.2 ? 1 : 0;

    // camera: hook close-up → slow push → sharp pull-out for the jump → push in on the lick → back to the hook
    const shake = [0, 0];
    for (const [t0, a, k] of [[tClack, 16, 9], [tPlop, 24, 7], [tGrab + .05, 8, 9]]) if (t > t0) { const s = shakeXY(t, a * Math.exp(-(t - t0) * k)); shake[0] += s[0]; shake[1] += s[1]; }
    const [ccx, ccy, cz] = kf(t, [[0, [560, 980, 1.22]], [1.2, [562, 988, 1.25]], [2.4, [600, 1010, 1.42]], [2.62, [560, 820, .96]], [3.3, [560, 850, .98]],
                                  [4.18, [500, 900, 1.06]], [4.6, [440, 1075, 1.45]], [5.45, [430, 1068, 1.5]], [5.85, [545, 905, 1.12]], [L, [560, 980, 1.22]]]);
    camBegin(ccx + shake[0], ccy + shake[1], cz);

    space(t);
    moon();
    // Russia's shadow on the ground
    boilSeed('shadow');
    const sh = 1 - clamp(-rs.lift / 700);
    paint(ellPts(rs.x, G - 6, R * rs.sx * (.55 + .4 * sh), 26 * (.5 + .5 * sh), 24), { wash: '#1B1240', washOp: 110 + 80 * sh, ink: null });
    // landing dust
    if (t > tPlop && t < tPlop + .7) {
      boilSeed('dust');
      const a = seg(t, tPlop, tPlop + .7);
      for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, k = (i >> 1) / 3; paint(ellPts(rs.x + s * (R * .8 + 260 * easeOut(a) * (.6 + k)), G - 20 - 50 * a * (1 - k), 40 + 50 * a, 26 + 30 * a, 14), { wash: '#B4A6EE', washOp: 200 * (1 - a), ink: null }); }
    }

    const rusDraw = { ...rs, e: re, gx: rgx, gy: rgy, m, clack };
    const earthDraw = { x: ep[0], y: ep[1], sx: esx, sy: esy, rot: erot, spin, e: ee, gx: egx, gy: egy,
      slime: seg(t, 4.85, 4.95) * (1 - seg(t, 5.6, 6.0)),
      mouth: ee.name === 'scared' ? 'o' : ee.name === 'disgust' ? 'wavy' : (ee.name === 'smug' && t > 3.7 && t < 4.18) ? 'tongue' : null };
    glow(rs.x, rs.y, R * 1.55, '#FF5FB0', .35);       // rim light from the nebula, separates Russia from the sky
    const earthInFront = t >= 4.0 && t < 6.0;
    if (!earthInFront) earth(earthDraw);
    russia(rusDraw);
    if (earthInFront) earth(earthDraw);

    // arms: pop out for the grab, clap on empty air when the Earth slips, tuck back in
    const ext = ease(seg(t, 4.2, 4.34)) * (1 - ease(seg(t, 5.62, 5.85)));
    if (ext > .02) {
      boilSeed('arms');
      const clap = ease(seg(t, tSlip, 5.64)), h = t < tSlip ? ep : holdOf(rs);
      // two short stubs cup the Earth from below: one from the blue stripe, one from the red
      const handL = [h[0] - RE * .9 * (1 - clap), h[1] + RE * .3], handR = [h[0] + RE * .62 * (1 - clap), h[1] + RE * .72 - 8 * clap];
      const rootL = toWorld(rs, -.96 * R, .12 * R), rootR = toWorld(rs, -.72 * R, .3 * R);
      arm(rootL, [lerp(rootL[0], handL[0], ext), lerp(rootL[1], handL[1], ext)], .15 * R, FLAG.b);
      arm(rootR, [lerp(rootR[0], handR[0], ext), lerp(rootR[1], handR[1], ext)], .15 * R, FLAG.b);
    }

    // tongues
    boilSeed('tongue');
    const M = toWorld(rs, ...mouthLocal(R, rgx, rgy));
    if (lick0 > .05 && t < 1.1) {            // licking the upper lip, right → left
      const p = seg(t, .12, .98), a = lerp(-.25, Math.PI + .25, ease(p)), out = Math.min(1, lick0 * 1.8);
      const tip = [M[0] + Math.cos(a) * .3 * R * out, M[1] - (.1 * R * Math.sin(a) + .04 * R) * out];
      tongue([M, [lerp(M[0], tip[0], .5), lerp(M[1], tip[1], .5) - .05 * R * out], tip], .15 * R, .12 * R);
    }
    for (const [a0, a1] of [[4.58, 4.92], [5.02, 5.36]]) {    // two big licks across the Earth
      if (t <= a0 || t >= a1) continue;
      const p = seg(t, a0, a1), ext2 = clamp(Math.sin(Math.PI * p) * 2.4);
      const sw = [lerp(ep[0] + .55 * RE, ep[0] - .4 * RE, ease(p)), lerp(ep[1] + .85 * RE, ep[1] - .8 * RE, ease(p))];
      const tip = [lerp(M[0], sw[0], ext2), lerp(M[1], sw[1], ext2)];
      tongue([M, [lerp(M[0], tip[0], .5) + 20, lerp(M[1], tip[1], .5) + 10], tip], .2 * R, .17 * R);
    }

    // emotes and the clack
    if (t > 1.8 && t < 2.75) emote('!', ep[0] + RE * .95, ep[1] - RE * 1.05, 30, seg(t, 1.8, 1.95) * (1 - seg(t, 2.6, 2.75)), t - 1.8);
    if (t > 3.42 && t < 4.16) emote('?', rs.x + R * .8, rs.y - R * 1.0, 52, seg(t, 3.42, 3.58) * (1 - seg(t, 4.04, 4.16)), t - 3.42);
    if (t > 4.7 && t < 5.45) emote('sweat', ep[0] + RE * .9, ep[1] - RE * .8, 26, seg(t, 4.7, 4.85) * (1 - seg(t, 5.3, 5.45)), t - 4.7);
    if (t > tClack && t < tClack + .3) {
      boilSeed('clack');
      const a = seg(t, tClack, tClack + .3);
      for (let i = 0; i < 9; i++) {
        const ang = i / 9 * TAU + .3, r0 = R * (.32 + .5 * easeOut(a)), r1 = r0 + R * .2 * (1 - a);
        inkLine([[M[0] + Math.cos(ang) * r0, M[1] + Math.sin(ang) * r0], [M[0] + Math.cos(ang) * r1, M[1] + Math.sin(ang) * r1]], 2.4 * (1 - a) + .4, '#FFE27A', 'ink', 0);
      }
    }
    camEnd();
  }

  shots([[0, shot]]);
})();
