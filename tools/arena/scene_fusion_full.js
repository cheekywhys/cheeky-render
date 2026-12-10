// tools/arena/scene_fusion_full.js — long_fusion_1 «COUNTRY FUSION SHOW», the WHOLE video (hook, 16 rounds, bow, award, end) as one scene.
// window.SCENE = FSF: draw(c, t, s) (s = output width / 1920), END, tlMeta(), LINES.
// Timing comes from window.FTIMING (tools/arena/data/fusion_timing.js, written by tools/arena/fusion_layout.mjs from the real voice takes):
// every phase has t0/t1 and its lines with a/b. The animation of each phase kind is the probe's round 8 (scene_fusion_r8.js) made phase-relative.
// Twists by flags of the round: error (ERROR sign, Earth kicks the machine), swap (R3 wrong capsules), refuse (R6 / R10 sits ON a capsule),
// jam (lever stuck: two slaps), big (R16: longer hum, sparks, slow flash), silent (R11: crickets — sound only), fast rounds (both / jumpcaps).
window.FSF = (() => {
  const { ease, cl, lerp } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const F = FUS, K = KEYS, H = K.H, { starN, rgrad } = CLIB.U;
  const TM = window.FTIMING, END = TM.end, SEGS = TM.segs;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const LINES = SEGS.flatMap(s => s.phases.flatMap(p => p.lines.map(l => [l.who, l.a, l.b, l.text])));
  const talking = (who, t) => LINES.find(L => L[0] === who && t >= L[1] && t < L[2]);
  const talkMouth = (who, t, base) => base;   // the mouth filter below decides: open only while the voice sounds
  // ---------------- MOUTHS (owner 09.12): no identical toothy grin. An open mouth only while the ball speaks / shouts, opening with the loudness
  // of its own voice line (FENV, 30 per second); otherwise a small mouth of the emotion, different per ball (smile, smirk, «o», lips, some none).
  // The gallery of new countries: small calm mouths, never teeth. Applied to every ball (KEYS.H.ball) and Earth (FUS.earth) via window.MOUTH_FILTER.
  const ENV = window.FENV || {}, BYWHO = {}; for (const S of SEGS) for (const p of S.phases) for (const l of p.lines) (BYWHO[l.who] = BYWHO[l.who] || []).push(l);
  const lineAt = (who, t) => (BYWHO[who] || []).find(l => t >= l.a && t < l.b + .05);
  const envAt = (l, t) => { const e = ENV[l.id]; if (!e) return .6 + .4 * sin(t * 19); const i = Math.floor((t - l.a) * 30); return i < 0 || i >= e.length ? 0 : (e.charCodeAt(i) - 107) / 9; };
  const hid = id => { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
  const OPEN = new Set(['yellT', 'grinT', 'laughP', 'wheeP', 'gaspP', 'ohP', 'tongueP', 'lickP', 'smirkT', 'biteT', 'gulpT', 'clenchP', 'dizzyP', 'smileF', 'smirkF', 'laugh', 'grin', 'roar']);
  // CHANNEL_RULES §6 / stop-list p.10 (09.12): filled shapes only (no thin line), no teeth when silent; every frame spreads the kinds (a kind already
  // used in this frame is skipped while another one of the ball's own set is free → no kind on > 30 % of the faces); every ball's set turns every
  // 4–6.5 s (its own period and phase) → no emotion stays > 8 s. Sets by emotion; the gallery: calm, never teeth.
  // 10.12 owner: no teeth in the whole library (fu_face/fu_art/fr_art draw none); funny toothless mouths spread by character:
  // sly closed corner smile (smugP), tongue to the side (sideTongueP), small «o» (surprise set); the wide dark «D» (grinT, toothless) is OPEN → only while talking (stop-list p.10, draft_v2)
  const HAPPY = ['smugP', 'sideTongueP', 'smileT', 'tightT', 'pressP', 'chew', 'noneP', 'puffP', 'hmP'], SURP = ['o', 'noneP', 'puffP', 'hmP', 'pressP'];   // wavyP removed (owner 09.12: reads as a scribble)
  const GAL = ['smugP', 'sideTongueP', 'smileT', 'tightT', 'noneP', 'hmP', 'pressP', 'chew'];
  const SHOUT = ['gaspP', 'wheeP', 'laughP', 'yellT', 'ohP', 'tongueP'];
  const K_OF = { o: .5, smugP: 1, sideTongueP: 1, grinT: .7, smileT: 1, tightT: 1.1, pressP: .9, chew: 1, noneP: 1, puffP: .8, hmP: 1, wavyP: .8 };
  let regT = null, used = {};
  let onScreen = true;   // set per call by MOUTH_FILTER: balls off screen take a mouth without using up the frame's kinds
  const pick = (id, set, t) => {
    const h = hid(id), per = 4 + (h % 25) / 10, turn = Math.floor((t + (h % 97) / 13) / per), off = (h + turn * 3) % set.length;
    const pref = set.map((_, i) => set[(off + i) % set.length]);
    const st = LAST[id]; if (st && t < st.tl) delete LAST[id];   // time went back (stills): forget
    const stale = k => LAST[id] && LAST[id].m === k && t - LAST[id].t0 > 5.5;   // stop-list p.10: the same mouth > 8 s → take another one
    if (LAST[id] && stale(LAST[id].m) && !(BAN[id] && BAN[id].from <= t && t < BAN[id].until)) BAN[id] = { m: LAST[id].m, from: t, until: t + 3 };   // final_v2: a stale mouth stays away 3 s (not a 1-frame blip)
    const ban = BAN[id] && BAN[id].from <= t && t < BAN[id].until ? BAN[id].m : null;
    const fresh = pref.filter(k => !stale(k) && k !== ban), pool = fresh.length ? fresh : pref;
    const m = pool.find(k => !used[k]) || pool.reduce((a, b) => (used[a] || 0) <= (used[b] || 0) ? a : b);   // all taken → the least used one (p.10: ≤ 30 %)
    if (!LAST[id] || LAST[id].m !== m) LAST[id] = { m, t0: t }; LAST[id].tl = t;
    if (onScreen) used[m] = (used[m] || 0) + 1; return m; };
  const LAST = {}, BAN = {};   // id → { m: mouth now, t0: since, tl: last time asked }; BAN: id → { m, from, until }
  const calmOf = (id, kind, gal, t) => { const set = gal ? GAL : kind === 'gaspP' || kind === 'ohP' ? SURP : HAPPY, m = pick(id, set, t); return { mouth: m, mouthK: (K_OF[m] || 1) * (gal ? .8 : 1) }; };
  // small mouths the scene asks for (displeasure, nerves, effort) are kept, but in turn with the ball's set; teeth (clench) only while speaking
  const KEEP = new Set(['flatP', 'puffP', 'pressP', 'hmP', 'smugP', 'smileT', 'tightT', 'o', 'noneP', 'chew']);
  window.MOUTH_FILTER = (id, kind, t, o, c, x, y, r) => {
    if (c && x != null) { const m = c.getTransform(), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f, R = r * Math.hypot(m.a, m.b);
      onScreen = X > -R && X < c.canvas.width + R && Y > -R && Y < c.canvas.height + R; } else onScreen = true;
    if (kind === 'wavyP') kind = 'pressP';   // never the wavy band
    let l = lineAt(id, t), crowd = false;
    if (!l && o.st) { l = lineAt('CROWD', t); crowd = !!l; }   // a crowd chant: the hall shouts with the crowd's voice
    if (!l || (o.gal && !lineAt(id, t))) {
      if (kind === 'clenchP') kind = 'pressP'; if (kind === 'dizzyP' || kind === 'wavyP') kind = 'pressP';
      if (!o.gal && KEEP.has(kind) && kind !== 'smugP' && kind !== 'smileT') { const h = hid(id), on = Math.floor((t + h % 11) / 5) % 2 === 0;   // keep it half the time
        const L0 = LAST[id], stale = L0 && L0.m === kind && t >= L0.tl && t - L0.t0 > 5.5;
        if (on && !used[kind] && !stale) { if (onScreen) used[kind] = 1; if (!L0 || L0.m !== kind || t < L0.tl) LAST[id] = { m: kind, t0: t }; LAST[id].tl = t; return { mouth: kind, mouthK: K_OF[kind] || 1 }; } }
      return calmOf(id, kind, o.gal, t); }
    const e = envAt(l, t - (crowd ? (hid(id) % 7) * .012 : 0));
    if (e < .14) return calmOf(id, kind === 'gaspP' || kind === 'ohP' ? kind : 'grinT', false, t);
    if (crowd) { const m = pick(id, SHOUT, t); return { mouth: m, mouthK: .45 + .6 * e }; }
    if (e < .4) return { mouth: 'ohP', mouthK: .45 + e };
    const sh = kind === 'yellT' || kind === 'gaspP' || kind === 'wheeP' || kind === 'laughP' ? kind : ['laughP', 'wheeP', 'gaspP', 'grinT'][hid(id) % 4];
    return { mouth: sh, mouthK: .5 + .55 * e };
  };
  const arc = (p0, p1, u, h) => [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) - sin(PI * u) * h];
  // ---------------- newcomer outfits: N8 is drawn (fusion_art.js); the others wear a mix of the parents (A's hat + B's scarf / under layer) ----------------
  // order 09.12: the newcomers are renumbered by the new round order — the award winners by name
  const JPL = F.IDOF.JAPLAND, NWD = F.IDOF.NORWEDEN, JMK = F.IDOF.JAMAIKOREA;   // v2 award (task): 1 JAMAIKOREA, 2 JAPLAND, 3 NORWEDEN
  // the lever's pull: Earth's slap (t0 + 1.55, jam 1.95) or, with o.by (R12 USA), 0.75 s after the phase's last line (the ball hops out and hangs on it)
  const pullAt = lv => lv.o.by && lv.lines.length ? lv.lines[lv.lines.length - 1].b + .75 : lv.t0 + (lv.o.jam ? 1.95 : 1.55);
  const knobAt = k => { const L = F.LEVER, a = lerp(L.up, L.down, ease.io(cl(k))); return [L.px + sin(a) * L.len, L.py - cos(a) * L.len]; };
  for (const f of F.FUSED) if (f.id !== NWD) CLIB.wear(f.id, 'national', t => { const a = CLIB.outfit(f.a, t), b = CLIB.outfit(f.b, t);
    return { over: [...(a.over || []).slice(0, 2)], under: [...(b.under || [])], props: [] }; });
  // the two main colours of every parent (pipes, machine glow)
  const COL = { ID: ['#CE1126', '#FFFFFF'], MC: ['#CE1126', '#FFFFFF'], TD: ['#002664', '#FECB00', '#C60C30'], RO: ['#002B7F', '#FCD116', '#CE1126'], IE: ['#169B62', '#FFFFFF', '#FF883E'],
    CI: ['#F77F00', '#FFFFFF', '#009E60'], SI: ['#FFFFFF', '#0000FF', '#FF0000'], SK: ['#FFFFFF', '#0B4EA2', '#EE1C25'], MY: ['#CC0001', '#FFFFFF', '#010066', '#FFCC00'], LR: ['#BF0A30', '#FFFFFF', '#002868'],
    CH: ['#D52B1E', '#FFFFFF'], DK: ['#C8102E', '#FFFFFF'], AU: ['#012169', '#FFFFFF', '#E4002B'], NZ: ['#012169', '#C8102E', '#FFFFFF'], NO: ['#BA0C2F', '#FFFFFF', '#00205B'], SE: ['#006AA7', '#FECC02'],
    DE: ['#000000', '#DD0000', '#FFCE00'], NL: ['#AE1C28', '#FFFFFF', '#21468B'], IN: ['#FF9933', '#FFFFFF', '#138808'], NP: ['#DC143C', '#003893'], JP: ['#FFFFFF', '#BC002D'], FI: ['#FFFFFF', '#002F6C'],
    MX: ['#006847', '#FFFFFF', '#CE1126'], IT: ['#009246', '#FFFFFF', '#CE2B37'], TR: ['#E30A17', '#FFFFFF'], GR: ['#0D5EAF', '#FFFFFF'], US: ['#B22234', '#FFFFFF', '#3C3B6E'], CA: ['#FF0000', '#FFFFFF'],
    BR: ['#009C3B', '#FFDF00', '#002776'], AR: ['#74ACDF', '#FFFFFF', '#F6B40E'], GB: ['#012169', '#FFFFFF', '#C8102E'], FR: ['#002395', '#FFFFFF', '#ED2939'],
    // v2 (10.12): the 12 new countries
    BT: ['#FFD520', '#FF4E12', '#FFFFFF'], KE: ['#000000', '#BB0000', '#006600'], PT: ['#046A38', '#DA291C', '#FFD700'], LK: ['#FFBE29', '#8D153A', '#00534E'],
    EG: ['#CE1126', '#FFFFFF', '#000000'], MN: ['#DA2032', '#015197', '#FFD900'], KR: ['#FFFFFF', '#CD2E3A', '#0047A0'], JM: ['#009B3A', '#FED100', '#000000'],
    LB: ['#ED1C24', '#FFFFFF', '#00A651'], ZA: ['#007749', '#FFB81C', '#DE3831', '#002395'], CY: ['#FFFFFF', '#D57800', '#4E5B31'], PE: ['#D91023', '#FFFFFF'] };
  // ---------------- fix1 10.12: the scenes of the new rounds ----------------
  const MTR = SEGS.find(s => s.meter), SURF = SEGS.find(s => s.surf), RACE = SEGS.find(s => s.race);
  const METER = CLIB.U.METER, meterBurstT = MTR ? MTR.phases.find(p => p.k === 'birth').t0 + .7 : 1e9;
  const surfDur = 2.0, raceDur = 2.5, RACE_F0 = { A: [540, 690], B: [1380, 690] };   /* the animals wait at the back of the stage (the camel passes BEHIND the host podium, the rider stays seen over it) */
  const raceFinish = RACE ? RACE.phases.find(p => p.k === 'jump').t0 - .3 + raceDur : 1e9;
  // R2 (owner 10.12: no confetti): the needle is off the scale, then the meter pops off its handle on a spring — «boing» — and flies away spinning
  function meterBurst(c, t, t0, x, y) { const u = t - t0; if (u < 0 || u > 1.9) return; const r = 46; c.save(); c.translate(x, y);
    const fly = Math.max(0, u - .45), L = 34 + 58 * (1 - Math.exp(-7 * u) * Math.cos(26 * u));   // the spring shoots out and wobbles
    c.translate(220 * fly, -60 * fly - 1500 * fly * fly); c.rotate(.15 + 9 * fly * fly + .12 * Math.sin(26 * u) * (1 - Math.min(1, u * 2)));
    c.strokeStyle = '#B88A3A'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 30); c.lineTo(0, 12); c.stroke();   // the handle
    c.strokeStyle = '#9AA3AD'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 12); const n = 9; for (let i = 1; i <= n; i++) c.lineTo((i % 2 ? 1 : -1) * 9, 12 - L * i / n); c.lineTo(0, 12 - L); c.stroke();
    c.strokeStyle = ART.INK; c.lineWidth = 1.5; c.stroke();
    c.translate(0, 12 - L - .46 * r); CLIB.U.meterHead(c, r, 1 + .03 * Math.sin(t * 70), .25); c.restore();
    if (u < .5) { c.save(); c.strokeStyle = `rgba(255,255,255,${.8 * (1 - u / .5)})`; c.lineWidth = 4; c.lineCap = 'round';   // pop lines
      for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * .45, d0 = 70 + 160 * u; c.beginPath(); c.moveTo(x + cos(a) * d0, y - 40 + sin(a) * d0); c.lineTo(x + cos(a) * (d0 + 26), y - 40 + sin(a) * (d0 + 26)); c.stroke(); }
      c.restore(); } }
  // R5: the wave under Portugal (ground x, y; u = 0…1 of the ride) + the board; spray towards the front row while the crest passes it
  function surfWave(c, x, y, r, u, t) { const k = (1 - seg(u, .82, 1)) * (.65 + .35 * seg(u, 0, .2)); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k);
    const P = new Path2D(); P.moveTo(-3.4 * r, .4 * r); P.quadraticCurveTo(-2.4 * r, .1 * r, -1.6 * r, -.9 * r); P.quadraticCurveTo(-1.0 * r, -1.7 * r, -.2 * r, -1.25 * r);
    P.quadraticCurveTo(-.7 * r, -1.25 * r, -.75 * r, -.75 * r); P.quadraticCurveTo(-.3 * r, -.1 * r, 1.4 * r, .35 * r); P.lineTo(1.4 * r, .5 * r); P.lineTo(-3.4 * r, .5 * r); P.closePath();
    c.fillStyle = FUF.grad(c, 0, -1.6 * r, 0, .5 * r, [[0, '#7FD3FF'], [.45, '#1E88E5'], [1, '#0B3D91']]); c.fill(P); c.strokeStyle = ART.INK; c.lineWidth = .05 * r; c.lineJoin = 'round'; c.stroke(P);
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) { const q = i / 8, fx = lerp(-1.7, -.25, q) * r, fy = (-.95 - .55 * sin(PI * q * .9)) * r + .05 * r * sin(t * 9 + i); c.beginPath(); c.arc(fx, fy, (.12 + .06 * hash(i)) * r, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .05 * r; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo((-2.6 + i * .7) * r, (.05 - i * .05) * r); c.quadraticCurveTo((-2.2 + i * .7) * r, (-.15 - i * .05) * r, (-1.9 + i * .7) * r, (.0 - i * .05) * r); c.stroke(); }
    for (let i = 0; i < 16; i++) { const a = PI + .3 + hash(i * 3.3) * 1.4, d = ((t * 1.8 + hash(i)) % 1) * 1.4 * r; c.fillStyle = `rgba(190,235,255,${.9 * (1 - d / (1.4 * r))})`; c.beginPath(); c.arc(-1.2 * r + cos(a) * d, -1.4 * r + sin(a) * d * .7, .06 * r, 0, TAU); c.fill(); }
    // the board (Portugal's green | red with the gold stripe), the ball stands on it
    c.save(); c.translate(0, .02 * r); c.rotate(-.1 + .05 * sin(t * 6)); const B = new Path2D(); B.ellipse(0, 0, 1.0 * r, .14 * r, 0, 0, TAU);
    c.save(); c.clip(B); c.fillStyle = '#046A38'; c.fillRect(-r, -.2 * r, r * .8, .4 * r); c.fillStyle = '#DA291C'; c.fillRect(-.2 * r, -.2 * r, 1.2 * r, .4 * r); c.fillStyle = '#FFD700'; c.fillRect(-r, -.02 * r, 2 * r, .04 * r); c.restore();
    c.lineWidth = .04 * r; c.strokeStyle = ART.INK; c.stroke(B); c.restore(); c.restore(); }
  function splash(c, t, t0, x0, y0, x1, y1) { const u = t - t0; if (u < 0 || u > 1.0) return; c.save();
    for (let i = 0; i < 40; i++) { const q = cl(u / .6 + (hash(i) - .5) * .3), px = lerp(x0, x1 + (hash(i * 2.1) - .5) * 140, q), py = lerp(y0, y1 + (hash(i * 3.7) - .5) * 60, q) - sin(PI * q) * 120 + 200 * Math.max(0, u - .6) ** 2;
      c.globalAlpha = 1 - seg(u, .7, 1.0); c.fillStyle = i % 3 ? '#8FDBFF' : '#FFFFFF'; c.beginPath(); c.ellipse(px, py, 7, 10, .5, 0, TAU); c.fill(); }
    c.restore(); }
  const drips = (t, t0) => (c, r) => { const u = t - t0; if (u < 0 || u > 3.2) return; c.save(); c.globalAlpha = 1 - seg(u, 2.4, 3.2);
    c.fillStyle = 'rgba(90,190,255,.35)'; c.beginPath(); c.arc(0, 0, r * .98, -PI * .95, -PI * .05); c.fill();   // wet shine on the top
    for (let i = 0; i < 6; i++) { const ph = ((u * 1.3 + hash(i * 5.1)) % 1), dx = (hash(i * 1.9) - .5) * 1.6 * r, dy = -.6 * r + ph * 1.6 * r;
      c.fillStyle = '#7FD3FF'; c.strokeStyle = ART.INK; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(dx, dy - .12 * r); c.quadraticCurveTo(dx + .08 * r, dy, dx, dy + .05 * r); c.quadraticCurveTo(dx - .08 * r, dy, dx, dy - .12 * r); c.fill(); c.stroke(); }
    c.restore(); };
  // R6: an animal standing / running on its own (before the ride and after it); ground (x, y), rider size r
  const animal = (c, id, x, y, r, t, run, face) => { const U = CLIB.U;
    if (id === 'EG') U.camel(c, x, y, 1.7 * r, run ? t * 3.2 : t, { flip: face > 0 });
    else U.horse(c, x + .15 * r * (face > 0 ? -1 : 1), y - 1.23 * r, 2.6 * r, t, { gallop: run, flip: face < 0 }); };
  // ---------------- places ----------------
  const CA = F.CAPS.A, CB = F.CAPS.B, CC = F.CAPS.C, STAGE_A = [840, 800], STAGE_B = [1090, 790], R_ST = 60, R_CAP = 50;
  const EARTH_POD = [F.PODIUM.x, 768], EARTH_LEV = [1064, 706], EARTH_KICK = [1215, 700], ASIDE = 1100;   // ASIDE: Earth's x after the slap (the pulled lever stays visible)
  const seatOf = id => F.SEATS[K.SEAT_OF[id]];
  // ---------------- where are we ----------------
  const segAt = t => SEGS.find(s => t >= s.t0 && t < s.t1) || SEGS[SEGS.length - 1];
  const phAt = (S, t) => S.phases.find(p => t >= p.t0 && t < p.t1) || S.phases[S.phases.length - 1];
  const P = (S, k) => S.phases.find(p => p.k === k);
  const roundsDone = t => SEGS.filter(s => s.kind === 'round' && t >= P(s, 'back').t0 + 2.0).length;   // the newcomer has landed in the gallery
  // ---------------- camera: one key per phase start (cx, cy, z, step) ----------------
  const CAMK = [];
  for (const S of SEGS) for (const p of S.phases) { const k = p.k, sa = S.a ? seatOf(S.a) : null, sb = S.b ? seatOf(S.b) : null; let v;
    if (k === 'hook' || k === 'search' || k === 'searchB' || k === 'both' || k === 'back' || k === 'end') v = [960, 540, 1, .45];
    else if (k === 'pickA') v = [sa.x, sa.y - 40, 1.35, .3]; else if (k === 'pickB') v = [sb.x, sb.y - 40, 1.35, .3];
    else if (k === 'jump') v = [960, 680, 1.3, .4]; else if (k === 'stage') v = [965, 720, 1.5, .35]; else if (k === 'caps' || k === 'jumpcaps') v = [960, 600, 1.25, .45];
    else if (k === 'glass') v = [960, 470, 1.95, .35]; else if (k === 'swap' || k === 'refuse') v = [960, 450, 1.6, .35];
    else if (k === 'lever') v = [930, 600, 1.4, .45]; else if (k === 'count') v = [960, 500, 1.25, .3]; else if (k === 'error') v = [1010, 520, 1.45, .3];
    else if (k === 'flash') v = [960, 520, 1.15, .25]; else if (k === 'birth') v = [960, 600, 1.3, .3];
    else if (k === 'fact') v = p.o.rate ? [960, 540, 1, .4] : [900, 640, 1.3, .35];
    else if (k === 'bow') v = [960, 640, 1.15, .5]; else if (k.startsWith('award')) v = [960, 640, 1.3, .4]; else v = [960, 540, 1, .4];
    CAMK.push([p.t0, ...v]);
    if (k === 'lever' && p.o.by && p.lines.length) CAMK.push([p.lines[p.lines.length - 1].b - .3, 900, 520, 1.45, .35]);   // R12: capsule A + the lever, the USA hops out and pulls
    else if (k === 'lever' && p.t1 - p.t0 > 3) CAMK.push([p.t0 + 1.6, 1000, 540, 1.75, .3]);   // the slap: close on the lever
    if (k === 'back') CAMK.push([p.t0 + .01, 960, 540, 1, .45]);
    if (k === 'hook') { CAMK[CAMK.length - 1] = [0, 1080, 520, 1.7, 0]; CAMK.push([2.0, 960, 540, 1, 1.5]); }   // close on the machine + Earth, then pull back to the hall
    // must_see 09.12: both of the pair in the frame when they jump — wide 0.5 s before the jump (after the 2nd pick), wide for the first 1.3 s of it
    if ((k === 'pickB' || k === 'both') && p.t1 - p.t0 > 1.4) CAMK.push([p.t1 - .5, 960, 560, 1.05, .45]);
    if (k === 'jump' || k === 'jumpcaps') { CAMK[CAMK.length - 1] = [p.t0, 960, 560, 1.05, .3]; CAMK.push([p.t0 + 1.3, ...v]); } }
  CAMK.sort((a, b) => a[0] - b[0]);
  function cam(t) { let i = 0; while (i + 1 < CAMK.length && CAMK[i + 1][0] <= t) i++; const k = CAMK[i], p = CAMK[Math.max(0, i - 1)], u = k[4] > 0 ? ease.io(seg(t, k[0], k[0] + k[4])) : 1;
    return [lerp(p[1], k[1], u), lerp(p[2], k[2], u), lerp(p[3], k[3], u)]; }
  // ---------------- small things ----------------
  const card = (n, up, sd = 1) => (c, r) => { c.save(); c.translate(sd * 1.0 * r, -1.75 * r - (1 - up) * .6 * r); c.rotate(-.08); c.globalAlpha *= up; c.scale(1.35, 1.35);
    c.fillStyle = '#FFFFFF'; c.strokeStyle = ART.INK; c.lineWidth = .05 * r; c.beginPath(); c.roundRect(-.48 * r, -.36 * r, .96 * r, .66 * r, .08 * r); c.fill(); c.stroke();
    c.fillStyle = n >= 9 ? '#1E9E3A' : n <= 3 ? '#D81E2A' : '#2A0848'; c.font = `900 ${.52 * r}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 0, 0); c.restore(); };
  function errorSign(c, t, k) { if (k <= 0) return; const on = (t * 5) % 1 < .62; c.save(); c.translate(CC.x, CC.top - 52); c.globalAlpha = k;
    c.fillStyle = on ? '#E0101E' : '#5A0008'; c.strokeStyle = '#2A0004'; c.lineWidth = 5; c.beginPath(); c.roundRect(-120, -34, 240, 68, 12); c.fill(); c.stroke();
    c.fillStyle = on ? '#FFFFFF' : '#FF8080'; c.font = '900 46px "Arial Black", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ERROR', 0, 2); c.restore();
    if (window.TL) TL.box(c, 'error', CC.x - 120, CC.top - 86, CC.x + 120, CC.top - 18); }
  function confetti(c, t, k, t0) { if (k <= 0) return; c.save();
    for (let i = 0; i < 90; i++) { const x = hash(i * 1.7) * 1920 + sin(t * 2 + i) * 30, y = ((t - t0) * (120 + hash(i * 3.1) * 160) + hash(i * 5.3) * 1100) % 1150 - 60;
      c.fillStyle = ['#FFE14A', '#FF5AC8', '#4AD8FF', '#7CFF6A', '#FFFFFF'][i % 5]; c.globalAlpha = k * .9; c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.fillRect(-7, -4, 14, 8); c.restore(); }
    c.restore(); }
  function sparks(c, t, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const u = ((t * 1.7 + hash(i)) % 1), a = hash(i * 2.3) * TAU, d = 40 + u * 220; c.fillStyle = `rgba(255,${200 + 55 * hash(i)},120,${k * (1 - u)})`;
      starN(c, CC.x + cos(a) * d, 430 + sin(a) * d * .6, 9 * (1 - u) + 2, 4, .3); c.fill(); } c.restore(); }
  // ---------------- the frame ----------------
  function draw(c, t, s) { used = {}; regT = t;   // a new frame: the mouth registry starts empty
    const S = segAt(t), ph = phAt(S, t), rd = S.kind === 'round';
    // fix1 R2: Bhutan's happiness meter — calm in the stands; rises through the count; off the scale at the birth; bursts 0.7 s after it (gone for good)
    METER.k = null; METER.gone = t >= meterBurstT;
    if (MTR && !METER.gone && t >= P(MTR, 'count').t0 - .3 && t < MTR.t1) { const bt = P(MTR, 'birth').t0; METER.k = t < bt ? lerp(.72, 1, seg(t, P(MTR, 'count').t0 - .3, bt)) : 1 + .4 * seg(t, bt, meterBurstT); }
    if (S.kind === 'award') { awardScene(c, s, S, t); return; }
    const [cx0, cy0, z] = cam(t), fl = rd ? P(S, 'flash') : null, flT = fl ? fl.t0 : -99, big = fl && fl.o.big;
    const shake = fl && t > flT && t < flT + .7 ? (1 - seg(t, flT, flT + .7)) * 14 : 0;
    const er = rd && S.error ? P(S, 'error') : null, erShake = er && t > er.t0 + .3 && t < er.t1 - .6 ? 4 : 0;
    const cx = cx0 + (shake + erShake) * sin(t * 70), cy = cy0 + (shake + erShake) * cos(t * 61);
    H.camSet(c, s, cx, cy, z); if (window.TL) TL.cam(Math.max(1, z));
    F.bg(c, t);
    const done = roundsDone(t), ri = rd ? S.round - 1 : -1;
    // --- gallery + counter ---
    const backP = rd ? P(S, 'back') : null, landed = rd && t >= backP.t0 + 2.0;
    const bowOut = S.kind === 'bow' || S.kind === 'award' || S.kind === 'end';
    if (!bowOut) H.gallery(c, t, done, landed ? { hero: { i: ri, arms: 'wave', wink: (t % 1.6) < .35, mouth: 'wheeP' } } : {});
    if (S.kind !== 'award') boardText(c, S, t, done, cx, cy, z);   // owner 09.12: the studio board shows the round's pair + the counter; outside the rounds the show's name
    // --- crowd ---
    let mood = 'calm', focus = [960, 600], jump = 0, sway = 0; const over = {}, away = [];
    const u = (t - ph.t0), ul = seg(t, ph.t0, ph.t1);
    const k = ph.k;
    // owner 09.12: the hall's emotion follows EVENTS, not a timer — the beam choosing = hope, the flash = «oh!», the birth = applause + jumps + arms up,
    // «Ha-ha-ha» = laughter, an error / a failure = shock; calm «different» faces only in the pauses (caps, glass, lever, the machine humming)
    if (k === 'hook') { mood = 'cheer'; jump = 1 - seg(t, 6, 8); focus = [637, 690]; }
    else if (k === 'search' || k === 'searchB') { mood = 'hope'; focus = [k === 'search' ? 500 : 1500, 450]; }
    else if (k === 'pickA' || k === 'pickB' || k === 'both') { const q = seatOf(k === 'pickB' ? S.b : S.a); focus = [q.x, q.y];
      mood = k === 'pickA' ? (u < .6 ? 'gasp' : 'hope') : k === 'both' ? (u < .9 ? 'hope' : u < 1.5 ? 'gasp' : 'clap') : u < .6 ? 'gasp' : 'clap'; }   // the gasp sounds at every pick   // A picked → «oh!», then hope for the 2nd seat; B picked → applause
    else if (k === 'jump' || k === 'stage') { mood = 'clap'; focus = [960, 760]; }
    else if (k === 'caps' || k === 'glass' || k === 'swap' || k === 'refuse' || k === 'jumpcaps') { focus = [960, 480]; mood = k === 'swap' ? (u < 1.6 ? 'shock' : 'laugh') : k === 'refuse' ? (u < 1.0 ? 'gasp' : 'laugh') : 'calm'; }
    else if (k === 'lever') { mood = ph.o.jam && u > 2.0 ? (u < 3.6 ? 'shock' : 'hope') : 'calm'; focus = [1000, 600]; }
    else if (k === 'count') { mood = 'cheer'; focus = [960, 300]; sway = .14;
      const beat = (u % .8) / .8; for (const id of K.LIVE(ri)) over[id] = { mouth: beat < .45 ? 'yellT' : 'grinT', arms: hash(id.charCodeAt(1)) < .5 ? 'cheer' : 'clap' }; }
    else if (k === 'error') { mood = 'shock'; focus = [960, 420]; }
    else if (k === 'flash') { if (u < 1.2) { mood = 'oh'; focus = [960, 560];
        for (const id of K.LIVE(ri)) { const hh = hash(id.charCodeAt(0) * 1.7 + id.charCodeAt(1)); if (hh < .3) over[id] = { arms: 'cover', look: [0, -.2] }; } }   // a few cover their eyes, the rest stare wide-eyed
      else { mood = 'cheer'; jump = 1; focus = [960, 520]; } }   // 1.2 s after the boom (the cheer sound): a newcomer is made — applause, jumps, arms up
    else if (k === 'birth') { mood = 'cheer'; jump = 1 - seg(t, ph.t1 - 1, ph.t1); focus = [960, 700]; }
    else if (k === 'fact') { mood = 'clap'; focus = [900, 700];
      if (ph.o.rate) { const up = seg(t, ph.t0 + .6, ph.t0 + 1.0) * (1 - seg(t, ph.t1 - .5, ph.t1 - .1));
        for (const [id, n] of Object.entries(ph.o.rate)) over[id] = { arms: id === 'NP' ? 'cardL' : 'card', extra: up > 0 ? card(n, up, id === 'NP' ? -1 : 1) : null, mouth: 'grinT', look: [0, -.3] }; } }
    else if (k === 'back') { mood = 'clap'; focus = u < 1.8 ? [F.PED[ri].x, F.PED[ri].y] : [960, 300]; jump = u > 1.8 ? .5 : 0; }
    else if (k === 'bow' || k.startsWith('award')) { mood = 'cheer'; focus = [960, 720]; jump = .6; }
    else if (k === 'end') { mood = 'clap'; focus = [960, 600]; }
    // «Ha-ha-ha» from the hall (CROWD line): the whole hall laughs exactly while it sounds (+0.4 s)
    if ((BYWHO.CROWD || []).some(l => /ha-ha/i.test(l.text) && t >= l.a - .1 && t < l.b + .4)) mood = 'laugh';
    // country lines from the stands: mouths + arms
    for (const L of ph.lines) { const id = L.who; if (id === 'CROWD' || id === 'EARTH' || /^N\d+$/.test(id)) continue;
      if (rd && (id === S.a || id === S.b)) continue; if (t >= L.a - .1 && t < L.b + .1) over[id] = Object.assign({}, over[id], { mouth: talkMouth(id, t, 'grinT'), arms: (over[id] || {}).arms || 'cheer' }); }
    if (talking('CROWD', t) && k !== 'count') for (const id of ['MX', 'BR', 'GB', 'IN', 'TR', 'CA', 'AR', 'FR', 'JP', 'DK']) if (!(rd && (id === S.a || id === S.b))) over[id] = Object.assign({}, over[id], { mouth: talkMouth('CROWD', t + hash(id.charCodeAt(0))) });
    // fix1 R5: the wave splashes the front row (CH says «Hey!», BR and JP shield their eyes), wet for 3 s
    if (rd && S.surf) { const tS = P(S, 'jump').t0 + .25;
      for (const [id, dk] of [['CH', 0], ['BR', .12], ['JP', .22]]) if (t >= tS + dk && t < tS + dk + 3.2) over[id] = Object.assign({}, over[id], { arms: id === 'CH' ? 'cheer' : 'cover', brow: id === 'CH' ? 'angry' : 'up',
        b: { wide: 1, sy: 1.06, sx: .95, rot: .04 * sin(t * 30) }, extra: drips(t, tS + dk), mouth: talkMouth(id, t, id === 'CH' ? 'flatP' : 'gaspP') }); }
    // fix1 R9: the vuvuzela — the hall is shocked while it blows
    const vuP = rd ? S.phases.find(p => p.o.vuvu) : null, vuEnd = vuP ? (vuP.lines[0] ? vuP.lines[0].a + .4 : vuP.t0 + 1.9) : -1;
    if (vuP && t >= vuP.t0 && t < vuEnd) { mood = 'shock'; focus = [1090, 700]; }
    // --- the pair (rounds) ---
    const stageBalls = [], inCap = {}, animals = [];
    let doorA = 1, doorB = 1, doorC = 0;
    if (rd) {
      const fast = S.fast, pA = P(S, fast ? 'both' : 'pickA'), pB = P(S, fast ? 'both' : 'pickB'), jP = P(S, fast ? 'jumpcaps' : 'jump'), cP = fast ? null : P(S, 'caps');
      const capsT = fast ? jP.t0 : cP.t0, birth = P(S, 'birth'), bk = backP;
      const sw = S.swap ? P(S, 'swap') : null, rf = S.refuse ? P(S, 'refuse') : null;
      // doors: open until the pair is in, closed until the flash, open again after the birth (parents step out in `back`)
      const closeT = rf ? rf.t1 - .6 : sw ? sw.t1 - .7 : capsT + (fast ? 1.5 : 1.3);
      doorA = t < closeT ? 1 : t < flT + 1.2 ? 1 - seg(t, closeT, closeT + .6) : seg(t, flT + 1.2, flT + 1.8);
      doorB = doorA; doorC = seg(t, flT + 1.4, flT + 1.8);
      // R12 (lever.o.by = 'A'): after the last line of the lever phase the A ball hops out of its capsule, hangs on the knob (pulls it down at once), hops back
      const lvP = P(S, 'lever'), byA = lvP.o.by === 'A' && lvP.lines.length > 0, Lb = byA ? lvP.lines[lvP.lines.length - 1].b : 0, pT = pullAt(lvP);
      if (byA) doorA = Math.max(doorA, seg(t, Lb - .45, Lb - .15) * (1 - seg(t, pT + 1.0, pT + 1.35)));
      for (const id of [S.a, S.b]) { const isA = id === S.a, SS = seatOf(id), ST = isA ? STAGE_A : STAGE_B, pick = isA ? pA : pB;
        // the parent seated nearer the frame edge jumps first, the other 0.2 s later (must_see 09.12: the 2nd one sat 0.2 s in an edge seat inside the 5 % margin)
        const edgeOf = q => abs(seatOf(q).x - 960), first = edgeOf(S.a) >= edgeOf(S.b) ? S.a : S.b;
        let C = isA ? CA : CB, Co = isA ? CB : CA; const dly = S.surf && isA ? -.7 : S.race || id === first ? -.3 : .2;   /* the edge one leaves 0.3 s before the jump phase: off the edge seat by the first judged frame; the race: both at once */
        const jd = fast ? 1.3 : S.race ? raceDur : S.surf && isA ? surfDur : 1.6, w = isA ? 'A' : 'B', face = isA ? 1 : -1;
        const jumpU = seg(t, jP.t0 + dly, jP.t0 + dly + jd), backU = seg(t, bk.t0 + (isA ? 0 : .3), bk.t0 + (isA ? 2.0 : 2.3));
        if (S.race && t >= pick.t0 && t < jP.t0 + dly + .5) animals.push({ id, x: RACE_F0[w][0], y: RACE_F0[w][1], r: R_ST, run: false, face });   // fix1 R6: the animal waits on the floor from the pick
        if (t < jP.t0 + dly) {   // in the seat; spotlit from its pick on
          if (t >= pick.t0) { const pu = t - pick.t0; over[id] = { mouth: talkMouth(id, t, 'gaspP'), brow: 'up', b: { wide: 1, browK: 1.3, air: pu < .8 ? SS.r * .9 * sin(PI * pu / .8) : SS.r * .35 * abs(sin((pu - .8) * 7)) * (pu < 1.7 ? 1 : .4)   /* keeps hopping in its seat until the jump (stop-list p.5: the pick ended frozen 1.1 s) */, rot: pu > .8 && pu < 1.7 ? .12 * sin(t * 9) : 0 }, arms: pu < 1.4 ? 'cheer' : (isA ? 'wave' : 'wave2'), look: [0, -.5] };
            if (id === 'CH' && rf) { over[id].arms = 'fold'; over[id].mouth = talkMouth(id, t, 'flatP'); over[id].b.air = 0; } }
          continue; }
        if (backU >= 1) { over[id] = { mouth: talkMouth(id, t, isA ? 'smugP' : 'grinT'), arms: isA ? 'pose' : 'cheer', b: { sy: 1 + .04 * sin(t * 6), sx: 1 - .03 * sin(t * 6) } }; continue; }
        away.push(id);
        const o = { mouth: talkMouth(id, t, 'grinT'), look: [isA ? .7 : -.7, -.2] }; let x, y, r, cap = false, top = false;
        if (byA && isA && t >= Lb - .15 && t < pT + 1.05) {   // out of capsule A → hangs on the knob (base under it, arms up) → back in
          const hang = k => { const [kx, ky] = knobAt(k); return [kx + .85 * R_CAP, ky + 1.95 * R_CAP]; } /* right of the knob: its left hand on it, the lever stays visible */, pk = t < pT ? 0 : ease.i(seg(t, pT, pT + .25));
          if (t < Lb + .4) { [x, y] = arc([CA.x, CA.floor - 2], hang(0), ease.io(seg(t, Lb - .15, Lb + .4)), 110); o.arms = 'cheer'; o.mouth = 'wheeP'; o.look = [.8, -.6]; }
          else if (t < pT + .45) { [x, y] = hang(pk); const sq = t >= pT && t < pT + .35 ? sin(PI * seg(t, pT, pT + .35)) : 0;
            o.arms = 'cheer'; o.look = [0, -.8]; o.brow = 'up'; o.mouth = 'clenchP'; o.b = { sy: 1 - .16 * sq, sx: 1 + .12 * sq, rot: t < pT ? .06 * sin(t * 20) : 0 }; }
          else { [x, y] = arc(hang(1), [CA.x, CA.floor - 2], ease.io(seg(t, pT + .45, pT + 1.05)), 110); o.arms = 'cheer'; o.mouth = 'wheeP'; o.look = [-.6, -.3]; }
          stageBalls.push({ id, x, y, r: R_CAP, o, cap: false, top: false }); continue; }
        const swapped = sw && t < sw.t0 + 1.0 + (isA ? 0 : .15);
        const capIn = fast ? seg(t, jP.t0 + dly, jP.t0 + dly + 1.3) : seg(t, capsT + (isA ? 0 : .3), capsT + (isA ? 1.2 : 1.5));
        const refuser = rf && ((S.refuse === 'A') === isA);
        if (fast && jumpU < 1) { [x, y] = arc([SS.x, SS.y], [C.x, C.floor - 2], 1 - (1 - jumpU) ** 4, 90); /* was 240: flew out of the top of the frame (must_see 09.12) */ r = lerp(SS.r, R_CAP, jumpU); o.arms = 'cheer'; o.mouth = talkMouth(id, t, 'wheeP'); }
        else if (!fast && t < capsT + (isA ? 0 : .3)) { if (jumpU < 1) {
            if (S.surf && isA) {   // fix1 R5: Portugal surfs down from its seat to the stage on a wave
              const q = 1 - (1 - jumpU) ** 2.2; x = lerp(SS.x, ST[0], q);   /* fast off the edge seat (must_see draft_v2: PT sat inside the 5 % margin) */ y = lerp(SS.y, ST[1], q) - 16 * sin(PI * jumpU) + 5 * sin(t * 9); r = lerp(SS.r, R_ST, jumpU);
              o.theme = 'surf'; o.arms = 'cheer'; o.mouth = talkMouth(id, t, 'wheeP'); o.look = [1, -.2]; o.b = { rot: -.1 + .06 * sin(t * 7) }; o.wave = jumpU; }
            else if (S.race) {   // fix1 R6: a hop onto the waiting animal (0.5 s), then the race along the floor to the stage — both arrive together (photo finish)
              const hop = .5 / raceDur, F0 = RACE_F0[w];
              if (jumpU < hop) { [x, y] = arc([SS.x, SS.y], F0, ease.io(jumpU / hop), 70); r = lerp(SS.r, R_ST, jumpU / hop); o.arms = 'cheer'; o.mouth = talkMouth(id, t, 'wheeP');
                animals.push({ id, x: F0[0], y: F0[1], r: R_ST, run: false, face }); }
              else { const q = (jumpU - hop) / (1 - hop), qq = isA ? q : Math.min(1, q * 1.015); x = lerp(F0[0], ST[0], qq); y = lerp(F0[1], ST[1], qq) - 6 * abs(sin(t * 11)); r = R_ST;
                o.theme = 'race'; o.arms = 'cheer'; o.mouth = talkMouth(id, t, 'yellT'); o.brow = 'angry'; o.look = [face, -.1]; o.b = { rot: face * .08 + .05 * sin(t * 11) }; } }
            else { [x, y] = arc([SS.x, SS.y], ST, 1 - (1 - jumpU) ** 4, 80); r = lerp(SS.r, R_ST, jumpU); o.arms = 'cheer'; o.mouth = talkMouth(id, t, 'wheeP'); } }
          else { x = ST[0]; y = ST[1]; r = R_ST; const land = seg(t, jP.t0 + dly + jd, jP.t0 + dly + jd + .3); if (land > 0 && land < 1) o.b = { sy: 1 - .18 * sin(PI * land), sx: 1 + .14 * sin(PI * land) };
            o.arms = talking(id, t) ? (isA ? 'wave' : 'wave2') : (hash(ri * 3 + (isA ? 1 : 2)) < .5 ? 'fold' : 'pose'); o.look = [isA ? .9 : -.9, 0]; if (!isA && talking(S.a, t)) o.brow = 'sly';
            if (S.race) { o.theme = 'race'; o.arms = 'cheer'; o.look = [-face * .6, -.3]; o.b = Object.assign({}, o.b, { rot: .03 * sin(t * 5) }); }   // still mounted until the capsules: both claim the win
            const stP = P(S, 'stage');
            if (S.dance && stP && t >= stP.t0 && t < stP.t1) {   // fix1 R7: the only dance — Korea sharp K-pop moves on the beat; Jamaica repeats it lazily, bigger, and ends with a spin
              const bt = .42, u2 = t - stP.t0, n = Math.floor(u2 / bt), ph2 = (u2 % bt) / bt, jl = stP.lines.find(l => l.who === 'JM'), cr = stP.lines.find(l => l.who === 'CROWD');
              if (isA) { o.arms = ['cheer', 'pose', 'wave2', 'clap'][n % 4]; o.b = { rot: (n % 2 ? .16 : -.16), air: 16 * sin(PI * ph2), sy: 1 - .08 * sin(PI * ph2) }; o.look = [n % 2 ? .6 : -.6, -.2]; o.brow = 'up'; }
              else if (jl && t >= jl.a - .2) { const sl = (t - jl.a) * 1.6; o.arms = ['wave2', 'cheer', 'pose'][Math.floor(sl / 1.2) % 3]; o.b = { rot: .26 * sin(sl * 2.2), air: 5 * abs(sin(sl * 2.2)), lid: .45 }; o.look = [-.4, 0];
                if (cr) { const sp = seg(t, cr.a - .7, cr.a + .1); if (sp > 0 && sp < 1) o.b.rot = TAU * ease.io(sp); } }
              else { o.arms = 'fold'; o.look = [-1, .1]; o.brow = 'sly'; } }
            if (stP && stP.o.vuvu && !isA && t >= stP.t0 && t < vuEnd) { o.theme = 'blow'; o.arms = null; o.look = [-.3, -.3]; o.brow = 'up'; o.b = { sx: 1.06, sy: .96, rot: .03 * sin(t * 40) }; }   // fix1 R9: South Africa blows
            else if (stP && stP.o.vuvu && !isA && t >= vuEnd && t < stP.t1) { o.arms = 'press'; o.brow = 'worried'; o.look = [-.9, -.2]; }   // «Sorry, sorry!»
            else if (stP && stP.o.vuvu && isA && t >= stP.t0 && t < vuEnd) { o.brow = 'up'; o.b = { wide: 1, sy: 1.06, sx: .95 }; o.look = [.9, 0]; } } }
        else if (!fast && capIn < 1) {
          if (S.race) { const q = seg(t, capsT, capsT + 1.6); if (q < 1) animals.push({ id, x: lerp(ST[0], isA ? -260 : 2180, ease.i(q)), y: ST[1] + 8, r: R_ST, run: true, face: -face }); }   /* the animal gallops away, off the stage */
          const dest = refuser ? [C.x, C.top - 8] : swapped ? [Co.x, Co.floor - 2] : [C.x, C.floor - 2]; [x, y] = arc(ST, dest, ease.io(capIn), refuser ? 120 : 150); r = lerp(R_ST, refuser ? 46 : R_CAP, capIn); }
        else if (refuser && t < rf.t1 - .6) { x = C.x; y = C.top - 8; r = 46; top = true; o.arms = 'fold'; o.mouth = talkMouth(id, t, id === 'CH' ? 'flatP' : 'wheeP'); o.look = [isA ? .5 : -.5, .3];
          if (id === 'NP') { o.arms = 'cheer'; o.b = { rot: .1 * sin(t * 3) }; } if (id === 'CH') o.brow = 'flat'; }
        else if (refuser && t < rf.t1) { const q = seg(t, rf.t1 - .6, rf.t1 - .15); x = C.x; y = lerp(C.top - 8, C.floor - 2, ease.i(q)); r = lerp(46, R_CAP, q); o.mouth = 'wheeP'; cap = q >= 1; }
        else if (sw && t >= sw.t0 + 1.0 && t < sw.t0 + 2.2 + (isA ? 0 : .15)) { const q = seg(t, sw.t0 + 1.0 + (isA ? 0 : .15), sw.t0 + 2.0 + (isA ? 0 : .15)); [x, y] = arc([Co.x, Co.floor - 2], [C.x, C.floor - 2], ease.io(q), 120); r = R_CAP; o.mouth = 'wheeP'; o.arms = 'cheer'; }
        else if (backU <= 0) { const CC2 = swapped ? Co : C; x = CC2.x; y = CC2.floor - 2; r = R_CAP; cap = true; }
        else { [x, y] = arc([C.x, C.floor - 2], [SS.x, SS.y], ease.io(backU), 110); r = lerp(R_CAP, SS.r, backU); o.arms = 'cheer'; o.mouth = 'wheeP'; }
        if (cap) { const which = x < 960 ? 'A' : 'B'; inCap[which] = id;
          if (t < flT - 2.2 || (!P(S, 'count') && t < flT - .6)) { o.arms = talking(id, t) || ph.k === 'glass' ? 'press' : null; o.look = [which === 'A' ? 1 : -1, 0]; o.b = { sx: 1.05 - .025 * sin(t * 2.6 + (isA ? 0 : 1.4)), sy: 1 + .03 * sin(t * 2.6 + (isA ? 0 : 1.4)) };   /* breathing (final_v2: R8 quiet glass 1.3 s without a change) */ o.mouth = talkMouth(id, t, which === 'A' ? 'tongueP' : 'smugP'); x += which === 'A' ? 8 : -8;
            if (S.silent) { o.arms = null; o.mouth = talkMouth(id, t, 'flatP'); o.look = [.35 * sin(t * .9 + (isA ? 0 : 2)), .2]; } }   /* the eyes drift: never a still frame */
          else if (t < flT + 1.2) { o.mouth = isA ? 'gaspP' : 'ohP'; o.look = [isA ? .6 : -.6, -.6]; o.b = { wide: 1, browK: 1.5, sy: 1.08, sx: .94 }; o.brow = 'up'; }   // the flash: «oh!»
          else if (t < birth.t0 + .3) { o.mouth = 'ohP'; o.b = { wide: 1, dizzy: 1 }; o.look = [isA ? 1 : -1, .3]; }
          else { o.mouth = 'smugP'; o.brow = 'up'; o.b = { happy: 1, sy: 1 + .05 * abs(sin(t * 8)), sx: 1 - .035 * abs(sin(t * 8)) }; o.look = [isA ? 1 : -1, -.2]; } }   // the newcomer is born: the parents beam
        if (cap && er && t >= er.t0 && t < er.t1) { o.brow = 'up'; o.b = { wide: 1, dots: 1, browK: 1.7, sy: 1.08, sx: .93, rot: .05 * sin(t * 29) }; o.look = [0, -.6]; }   // ERROR: shock
        if (sw && t >= sw.t0 && t < sw.t0 + 1.0) { o.brow = 'up'; o.b = Object.assign({}, o.b, { wide: 1, dots: 1, browK: 1.6 }); }   // wrong capsules: shock
        stageBalls.push({ id, x, y, r, o, cap, top }); }
    }
    H.stands(c, t, { done, away, mood, focus, jump, over, sway });
    // --- the machine ---
    let pull = 0, jamNow = false;
    if (rd) { const lv = P(S, 'lever'), jam = lv.o.jam, s1 = pullAt(lv), s2 = lv.t1 - 1.0;
      if (jam) pull = t < s1 ? 0 : t < s1 + .2 ? .32 * ease.o(seg(t, s1, s1 + .2)) : t < s2 ? .32 : lerp(.32, 1, ease.i(seg(t, s2, s2 + .25)));
      else pull = t < s1 ? 0 : lerp(0, 1, ease.i(seg(t, s1, s1 + .25)));
      jamNow = jam && t > s1 + .2 && t < s2; pull *= 1 - seg(t, backP.t0, backP.t0 + 1.2); }
    const knob = F.lever(c, pull, { jam: jamNow, t });
    if (rd && window.TL) { const lv = P(S, 'lever'); if (t > lv.t0 + 1.2 && t < lv.t1) TL.box(c, 'lever', 905, Math.min(546, knob[1] - 12), 990, 626); }
    if (rd) { const cnt = P(S, 'count'), lv = P(S, 'lever'), h0 = cnt ? cnt.t0 - .3 : lv.t1 - 1.0, hum = seg(t, h0, h0 + .6) * (1 - seg(t, flT, flT + .2));
      const cols = [...COL[S.a], ...COL[S.b]]; F.machineGlow(c, hum, t, cols); F.pipeFlow(c, seg(t, h0, flT - .4) * (1 - seg(t, flT, flT + .1)), COL[S.a], COL[S.b], t);
      if (big) sparks(c, t, seg(t, cnt.t0, cnt.t0 + 1) * (1 - seg(t, flT, flT + .3))); }
    else if (S.kind === 'hook') { const hum = 1 - seg(t, 3.5, 4.5);   // the hook: the capsules glow and the pipes run from frame 0
      if (hum > 0) { F.machineGlow(c, hum, t, ['#FF5AC8', '#4AD8FF', '#FFE14A', '#7CFF6A']); F.pipeFlow(c, hum, ['#FF5AC8', '#FFE14A'], ['#4AD8FF', '#7CFF6A'], t);
        c.save(); c.globalCompositeOperation = 'lighter';   // every capsule glows inside, colours running (owner 09.12: «светящиеся капсулы» from frame 0)
        [CA, CC, CB].forEach((Q, i) => { const hy = (Q.top + Q.floor) / 2, rr = (Q.floor - Q.top) * .62, k = hum * (.55 + .3 * sin(t * 6 + i * 2.1)), col = [[255, 90, 200], [74, 216, 255], [255, 225, 74]][(i + Math.floor(t * 1.5)) % 3];
          c.fillStyle = rgrad(c, Q.x, hy, 0, rr, [[0, `rgba(${col},${.75 * k})`], [.6, `rgba(${col},${.3 * k})`], [1, `rgba(${col},0)`]]); c.beginPath(); c.ellipse(Q.x, hy, rr * .62, rr, 0, 0, TAU); c.fill(); });
        c.restore(); } }
    // capsules (pair inside) + doors
    for (const w of ['A', 'B']) { const bl = stageBalls.find(q => q.cap && (w === 'A' ? q.x < 960 : q.x > 960));
      if (bl) H.ball(c, bl.id, bl.x, bl.y, bl.r, t, Object.assign({ shadow: .4 }, bl.o)); F.glassSheen(c, w); F.capsuleDoor(c, w, rd ? (w === 'A' ? doorA : doorB) : 1, t); }
    // the newcomer: inside C during the flash, then out, the fact, the flight to the gallery
    if (rd) { const N = S.N, bt = P(S, 'birth').t0, outU = seg(t, bt, bt + 1.2), fly = seg(t, backP.t0, backP.t0 + 1.8);
      if (t >= flT && t < bt) H.ball(c, N, CC.x, CC.floor - 2, 52, t, { mouth: 'ohP', b: { wide: 1 }, shadow: .3 });
      F.capsuleDoor(c, 'C', t > flT - 3 && t < bt + .3 ? doorC : 0, t);
      // (the pair outside the capsules is drawn AFTER the host — must_see 09.12: Earth on its podium hid the flying ball)
      F.smoke(c, t > flT + .1 && t < flT + 2.8 ? seg(t, flT + .1, flT + 2.6) : 0, t);
      if (t >= bt && fly < 1) { let x, y, r, o = { mouth: talkMouth(N, t, 'wheeP'), brow: 'sly', look: [.3, .2] };
        if (fly <= 0) { const uu = ease.o(outU); x = lerp(CC.x, 960, uu); y = lerp(CC.floor - 2, 730, uu) - sin(PI * outU) * 120; r = lerp(52, 82, uu);
          o.b = { rot: (1 - uu) * TAU * 2 }; if (outU >= 1) { o.arms = talking(N, t) ? 'pose' : 'wave'; o.b = { sy: 1 + .05 * sin(t * 6), sx: 1 - .04 * sin(t * 6) }; o.look = ph.k === 'fact' ? [-.7, -.1] : [.3, .2];
            if (S.silent) { o.arms = 'bow'; o.b.rot = .25 * Math.max(0, sin(t * 2.2)); } } }
        else { const uu = ease.io(fly); [x, y] = arc([960, 730], [F.PED[ri].x, F.PED[ri].y + 4], uu, 110); r = lerp(82, 29, uu); o.arms = 'cheer'; o.b = { sy: 1.08, sx: .94 };
          c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const q = Math.max(0, uu - i * .025); const [px, py] = arc([960, 730], [F.PED[ri].x, F.PED[ri].y + 4], q, 110); c.fillStyle = `rgba(255,230,140,${.6 * (1 - i / 12)})`; starN(c, px + (hash(i) - .5) * 20, py - r + (hash(i * 2) - .5) * 20, 8 - i * .4, 4, .3); c.fill(); } c.restore(); }
        H.ball(c, N, x, y, r, t, o);
        if (outU >= 1 && fly <= 0 && ph.k === 'birth') F.plate(c, S.name, x, y + 72, 34); }
      F.flash(c, t >= flT ? Math.max(0, 1 - seg(t, flT, flT + (big ? 2.2 : 1.0))) ** 1.5 : 0);
      if (er) errorSign(c, t, seg(t, er.t0, er.t0 + .2) * (1 - seg(t, er.t1 - .5, er.t1 - .3)));
    } else F.capsuleDoor(c, 'C', 0, t);
    // --- bow / award / end: the 16 newcomers on the stage in two rows ---
    if (bowOut) { const bw = S.kind === 'bow' ? S : SEGS.find(q => q.kind === 'bow'), cu = seg(t, bw.t0 + .3, bw.t0 + 3.5);
      const aw = SEGS.find(q => q.kind === 'award'), win = { award3: NWD, award2: JPL, award1: JMK }, place = { [NWD]: 3, [JPL]: 2, [JMK]: 1 };
      const order = F.FUSED.map((f, i) => [f.id, i]);
      const pos = i => { const row = i < 8 ? 0 : 1, j = i % 8; return [row ? 854 + j * 118 : 795 + j * 118, row ? 700 : 835, row ? 44 : 50]; };   // owner 09.12: 2 even rows 8 + 8, faces never overlap   // right of Earth's podium (x 637)
      // back row first (drawn behind)
      for (const [id, i] of [...order.slice(8), ...order.slice(0, 8)]) { const [px, py, pr] = pos(i), dl = (i % 8) * .12 + (i < 8 ? 0 : .5), q = ease.io(seg(t, bw.t0 + .3 + dl, bw.t0 + 1.9 + dl));
        let [x, y] = arc([F.PED[i].x, F.PED[i].y + 4], [px, py], q, 160), r = lerp(29, pr, q); const o = { mouth: talkMouth(id, t, 'grinT'), look: [0, -.1], ph: i * .7 };
        const bowing = S.kind === 'bow' && t > bw.t0 + 4 && ((t - bw.t0 - 4 - (i % 8) * .15) % 4) < 1.2;
        if (bowing) { o.arms = 'bow'; o.b = { rot: .35 * sin(PI * cl(((t - bw.t0 - 4 - (i % 8) * .15) % 4) / 1.2)) }; } else if (q >= 1) o.arms = talking(id, t) ? 'wave' : (i % 3 === 0 ? 'cheer' : null);
        // award: the winner of the phase hops forward to the front centre and stays there
        if (aw && t >= aw.t0 && S.kind !== 'end') { for (const [pk, wid] of Object.entries(win)) { const pp = P(aw, pk); if (wid !== id || t < pp.t0) continue;
          const pl = place[id], tgt = [pl === 1 ? 1120 : pl === 2 ? 900 : 1340, pl === 1 ? 862 : 885], qq = ease.io(seg(t, pp.t0 + .3, pp.t0 + 1.2));
          [x, y] = arc([x, y], tgt, qq, 120); r = lerp(r, pl === 1 ? 80 : 66, qq); o.arms = 'cheer'; o.mouth = talkMouth(id, t, 'wheeP'); o.b = { sy: 1 + .05 * sin(t * 6), sx: 1 - .04 * sin(t * 6) };
          if (id === JPL) { o.arms = 'bow'; o.b.rot = .2 * Math.max(0, sin(t * 2)); } } }
        if (q > 0) H.ball(c, id, x, y, r, t, o); else H.ball(c, id, F.PED[i].x, F.PED[i].y + 4, 29, t, o); }
      if (aw && t >= aw.t0 && S.kind === 'award') for (const [pk, wid] of Object.entries(win)) { const pp = P(aw, pk); if (t < pp.t0 + 1.2) continue; const pl = place[wid];
        F.plate(c, ['', '1ST', '2ND', '3RD'][pl], pl === 1 ? 1120 : pl === 2 ? 900 : 1340, pl === 1 ? 958 : 965, pl === 1 ? 30 : 26); }   // was 990/1000: inside the 5 % bottom margin
    }
    // fix1 R6: the animals alone (waiting, running away) and the riders left of the podium are BEHIND the host (the podium is nearer the camera)
    if (rd) { for (const a of animals) animal(c, a.id, a.x, a.y, a.r, t, a.run, a.face);
      for (const q of stageBalls) if (!q.cap && q.o.theme === 'race' && q.x < 760) { q.behind = true; H.ball(c, q.id, q.x, q.y, q.r, t, q.o); } }
    // --- the host ---
    const host = hostState(S, t, knob);
    if (host.podium) H.earthAtPodium(c, t, { sx: 1 - .025 * sin(t * 3.1), sy: 1 + .025 * sin(t * 3.1), rot: .05 * sin(t * 1.7), mouth: host.mouth, look: host.look,
      arm: (talking('EARTH', t) || host.armUp) ? [-1.25, -.8 + .15 * sin(t * 7)] : null, freeKind: 'open', armA: .5, ears: host.ears, b: host.b });
    else { F.earth(c, host.o); if (host.cover) { const im = F.IMG.studio, kk = im.width / 1920; c.drawImage(im, 545 * kk, 748 * kk, 175 * kk, 100 * kk, 545, 748, 175, 100); } }
    if (S.kind === 'hook') { const ru = ease.o(seg(t, 0, 1.2)); if (ru < 1) { /* drawn by hostState as rolling in */ } }
    if (rd) for (const q of stageBalls) if (!q.cap && !q.behind) { if (q.o.wave != null) surfWave(c, q.x, q.y, q.r, q.o.wave, t); H.ball(c, q.id, q.x, q.y, q.r, t, q.o); }
    if (rd && S.surf) { const ch = seatOf('CH'); splash(c, t, P(S, 'jump').t0 + .05, 150, 640, ch.x, ch.y - 40); }
    if (rd && S === MTR) meterBurst(c, t, meterBurstT, CA.x + 62, CA.floor - 56);
    if (rd && S === RACE && t >= raceFinish && t < raceFinish + .4) { c.save(); c.fillStyle = `rgba(255,255,255,${.85 * (1 - seg(t, raceFinish, raceFinish + .4))})`; c.fillRect(-100, -100, 2120, 1280); c.restore(); }   // the photo-finish camera flash
    // --- screen layer ---
    H.screen(c, s);
    const dimK = rd ? (S.fast ? .4 * seg(t, S.t0 + .1, S.t0 + .5) * (1 - seg(t, P(S, 'jumpcaps').t0 - .3, P(S, 'jumpcaps').t0)) : .45 * seg(t, S.t0 + .2, S.t0 + .8) * (1 - seg(t, P(S, 'jump').t0 - .4, P(S, 'jump').t0))) : 0;
    F.dim(c, dimK);
    if (rd && dimK > 0) beams(c, s, cx, cy, z, S, t, over);
    if (S.kind === 'hook') { H.camSet(c, s, cx, cy, z); for (const [L, ph0] of [[F.LAMPS.L, 0], [F.LAMPS.R, 2], [F.LAMPS.ML, 4], [F.LAMPS.MR, 1]]) F.spot(c, L, [960 + sin(t * 1.7 + ph0) * 700, 420 + cos(t * 1.3 + ph0) * 160], 70, .8); H.screen(c, s); }
    if (S.kind === 'bow' || S.kind === 'award') confetti(c, t, S.kind === 'bow' ? seg(t, S.t0 + 3, S.t0 + 4) : seg(t, P(S, 'award1').t0 + 1, P(S, 'award1').t0 + 1.6), S.t0);
    captions(c, S, ph, t);
  }
  // ---------------- the AWARD on notes/bg/bg_award.png (plan 9:28; owner 09.12): the 16 newcomers in a row on the floor, each winner hops onto ITS
  // podium (3rd bronze right, 2nd silver left, 1st gold centre), bigger, the place plate over its head (inside the 5 % margins). Earth hosts at the left.
  const POD = { 1: [958, 624, 104], 2: [574, 678, 86], 3: [1339, 705, 86] }, WIN = { award3: [NWD, 3], award2: [JPL, 2], award1: [JMK, 1] };
  function awardScene(c, s, S, t) {
    H.camSet(c, s, 960, 540, 1); if (window.TL) TL.cam(1);
    c.drawImage(F.IMG.award, 0, 0, 1920, 1080);
    const ph = phAt(S, t), a1 = P(S, 'award1'), win = Object.entries(WIN).map(([k, [id, pl]]) => ({ id, pl, t0: P(S, k).t0 })).filter(w => t >= w.t0);
    const last = win[win.length - 1], sinceWin = last ? t - last.t0 : 99, finale = t >= a1.t0 + 1.0;
    // the hall's emotion by events: suspense (drumroll, «Our hall voted!») = hope; a name = applause; the winner = cheer, jumps, arms up
    const mood = finale ? 'cheer' : sinceWin < 2.6 ? 'clap' : 'hope';
    const onPod = id => win.find(w => w.id === id);
    F.FUSED.forEach((f, i) => { const id = f.id, x0 = 425 + i * 88, y0 = 938, r0 = 40, w = onPod(id);
      const o = { look: [lerp(-.8, .3, i / 15), -.2], ph: i * .7, b: { sy: 1 + .03 * sin(t * 2.3 + i), sx: 1 - .022 * sin(t * 2.3 + i) } };
      let x = x0, y = y0, r = r0;
      if (w) { const q = ease.io(seg(t, w.t0 + .3, w.t0 + 1.2)), [px, py, pr] = POD[w.pl]; [x, y] = arc([x0, y0], [px, py], q, 160); r = lerp(r0, pr, q);
        o.arms = q < 1 ? 'cheer' : id === JPL ? 'bow' : (Math.floor(t / 1.6) % 2 ? 'cheer' : 'wave2'); o.brow = 'up'; o.look = [0, -.1];
        o.b = { happy: q >= 1 ? 1 : 0, wide: q < 1 ? 1 : 0, sy: 1 + .05 * abs(sin(t * 6)), sx: 1 - .04 * abs(sin(t * 6)), rot: id === JPL && q >= 1 ? .2 * Math.max(0, sin(t * 2)) : 0 }; }
      else if (mood === 'hope') { o.brow = 'worried'; Object.assign(o.b, { wide: .35, browK: 1.25, rot: .03 * sin(t * 13 + i * 5) }); if (i % 4 === 1) o.arms = 'cheer'; }
      else if (mood === 'clap') { o.brow = 'up'; o.arms = i % 3 ? 'clap' : null; o.look = last ? [Math.sign(POD[last.pl][0] - x0) * .7, -.4] : o.look; }
      else { o.brow = 'up'; o.arms = i % 2 ? 'cheer' : 'clap'; Object.assign(o.b, { happy: i % 3 ? 1 : 0, wide: i % 3 ? 0 : .6, air: r0 * .5 * Math.max(0, sin(t * 9 + i)) }); }
      if (talking(id, t)) o.arms = o.arms || 'wave';
      H.ball(c, id, x, y, r, t, o); });
    // place plates over the winners' heads (after they land)
    for (const w of win) { const [px, py, pr] = POD[w.pl], k = seg(t, w.t0 + 1.2, w.t0 + 1.5); if (k <= 0) continue;
      c.save(); c.globalAlpha = k; F.plate(c, ['', '1ST', '2ND', '3RD'][w.pl], px, py - 2 * pr - .55 * pr - 40, w.pl === 1 ? 50 : 42); c.restore(); }
    // Earth, the host, at the left front
    const tk = talking('EARTH', t);
    F.earth(c, { x: 250, y: 965, r: 72, t, mouth: 'grinT', look: last && sinceWin < 3 ? [Math.sign(POD[last.pl][0] - 250) * .8, -.4] : [.8, -.2], micHand: 'R',
      arm: tk ? [-1.25, -.8 + .15 * sin(t * 7)] : finale ? [-1.1, -1.2] : null, freeKind: 'open', armA: .5, sx: 1 - .025 * sin(t * 3.1), sy: 1 + .025 * sin(t * 3.1), shadow: .7 });
    H.screen(c, s);
    confetti(c, t, seg(t, a1.t0 + 1, a1.t0 + 1.6), S.t0);
    c.save(); c.globalAlpha = seg(t, S.t0 + .3, S.t0 + .7); F.caption(c, 'BEST NEW COUNTRY', 960, 118, 66, { fill: '#FFE14A', stroke: '#2A0848', glow: 'rgba(255,200,80,.4)' }); c.restore(); }
  // the upper studio board (the banner over the gallery pedestals, world coords): «CHAD + ROMANIA» (names appear as the beam picks them, so the
  // pick is not spoiled) + «NEW COUNTRIES N / 16»; hook / bow / end: «COUNTRY FUSION SHOW»
  const NM = id => CLIB.NAME[id] || id;
  function boardText(c, S, t, done, cx, cy, z) {
    // a label only while ALL of it is inside the 5 % margins on screen (zoomed shots cut the board → no half-words at the edge; overlay check)
    // owner 09.12 (2): ~2× bigger, bold yellow with the outline like the other captions; each label is fitted to its slot of the banner
    // (pair: x 185…1035, counter: x 1075…1735), max 72 px; the line sits at y 106 between the banner top and the pedestals' balls
    const Y = 106, st = { fill: '#FFE14A', stroke: '#2A0848', glow: 'rgba(255,200,80,.35)' };
    const wOf = (s, size) => { c.save(); c.font = `900 ${size}px "Arial Black"`; const w = c.measureText(s).width; c.restore(); return w; };
    const lab = (s, x0, x1, max) => { const size = Math.min(max, max * (x1 - x0) * .94 / wOf(s, max)), hw = wOf(s, size) / 2 + size * .12, x = (x0 + x1) / 2;
      const L = (x - hw - cx) * z + 960, R = (x + hw - cx) * z + 960, T = (Y - size * .62 - cy) * z + 540;
      if (L >= 100 && R <= 1820 && T >= 58) ARA.label(c, s, x, Y, size, st); };   // only while ALL of it is inside the 5 % margins on screen
    if (S.kind !== 'round') { lab('COUNTRY FUSION SHOW', 300, 1620, 72); return; }
    const pA = P(S, S.fast ? 'both' : 'pickA'), pB = P(S, S.fast ? 'both' : 'pickB');
    const a = t >= pA.t0 + (S.fast ? .6 : 0) ? NM(S.a) : '?', b = t >= pB.t0 + (S.fast ? .8 : 0) ? NM(S.b) : '?';
    lab(a === '?' && b === '?' ? `ROUND ${S.round}: ? + ?` : `${a} + ${b}`, 185, 1035, 72);
    lab(`NEW COUNTRIES ${done}/16`, 1075, 1735, 72); }
  function beams(c, s, cx, cy, z, S, t, over) {
    H.camSet(c, s, cx, cy, z);
    const pA = P(S, S.fast ? 'both' : 'pickA'), pB = P(S, S.fast ? 'both' : 'pickB'), sA = P(S, S.fast ? 'both' : 'search'), sB = S.fast ? pB : P(S, 'searchB');
    const SA = seatOf(S.a), SB = seatOf(S.b);
    const go = (from, Sx, t0, t1, ph) => { const q = seg(t, t0, t1); const p = q < 1 ? [Sx.x + sin(q * 9 + ph) * 260 * (1 - q) ** 1.4, Sx.y - Sx.r + cos(q * 7) * 100 * (1 - q) ** 1.4] : [Sx.x, Sx.y - Sx.r]; F.spot(c, from, p, q < 1 ? 80 : Sx.r * 1.7, 1); };
    if (S.fast) { go(F.LAMPS.L, SA, S.t0, pA.t0 + .6, 1); go(F.LAMPS.R, SB, S.t0, pA.t0 + .8, 2); }
    else { go(F.LAMPS.L, SA, sA.t0 + .2, pA.t0, 1); if (t > sB.t0) go(F.LAMPS.R, SB, sB.t0, pB.t0, 2); }
    if (t >= pA.t0) H.ball(c, S.a, SA.x, SA.y, SA.r, t, Object.assign({ shadow: 0 }, over[S.a] || {}));
    if (t >= pB.t0 && (S.fast || t > sB.t0)) H.ball(c, S.b, SB.x, SB.y, SB.r, t, Object.assign({ shadow: 0 }, over[S.b] || {}));
    H.screen(c, s); }
  function hostState(S, t, knob) {
    const k = phAt(S, t).k, base = { podium: true, mouth: talkMouth('EARTH', t, 'grinT'), look: [.6, -.2] };
    if (S.kind === 'hook') {   // owner 09.12: from frame 0 Earth by the glowing machine (close), at 2.0 s it hops to its podium while the camera pulls back
      if (t < 2.0) return { podium: false, o: { x: 1230, y: 706, air: 16 * abs(sin(t * 7)), r: 66, t, mouth: 'wheeP', look: [-.7, -.3], micHand: 'R', rot: .08 * sin(t * 5),
        arm: [-1.2, -1.0 + .25 * sin(t * 9)], freeKind: 'open', armA: .5, sx: 1 + .04 * sin(t * 14), sy: 1 - .04 * sin(t * 14), shadow: .8 } };
      const q = seg(t, 2.0, 3.1); if (q < 1) { const [x, y] = arc([1230, 706], EARTH_POD, ease.io(q), 170);
        return { podium: false, cover: q > .85, o: { x, y, r: lerp(66, 72, q), t, mouth: 'wheeP', look: [-.6, -.3], micHand: 'R', rot: -q * 6.28, shadow: .8 } }; }
      return { ...base, look: [.5, -.4], armUp: t < 4 }; }
    if (S.kind !== 'round') return { ...base, look: S.kind === 'end' ? [.6, -.1] : [.8, 0], armUp: S.kind === 'bow' && t - S.t0 < 4, mouth: talkMouth('EARTH', t, 'laughP') };
    const vp = S.phases.find(p => p.o.vuvu);   // fix1 R9: Earth presses its hands on its «ears» while the vuvuzela blows and while it shouts «Not in the studio!»
    if (vp && t >= vp.t0 + .15 && t < (vp.lines[0] ? vp.lines[0].b + .15 : vp.t0 + 1.9)) return { ...base, ears: true, look: [.9, -.1], b: { happy: 1, sy: 1 - .05 * abs(sin(t * 25)), sx: 1 + .04 * abs(sin(t * 25)), rot: .05 * sin(t * 33) } };
    const lv = P(S, 'lever'), after = S.phases[S.phases.indexOf(lv) + 1], er = S.error ? P(S, 'error') : null, jam = lv.o.jam;
    const goU = seg(t, lv.t0, lv.t0 + 1.4), backT = (er ? er.t1 - .9 : after.t0), backU = seg(t, backT, backT + 1.2);
    const lookP = k === 'search' ? [-.7, -.6] : k === 'pickA' ? [-.9, -.5] : k === 'pickB' || k === 'searchB' ? [.9, -.5] : k === 'fact' ? [1, 0] : k === 'back' ? [.5, -.9] : [.9, -.2];
    if (lv.o.by) return { ...base, look: k === 'lever' ? [.9, -.3] : lookP, armUp: k === 'back', mouth: talkMouth('EARTH', t, k === 'flash' ? 'gaspP' : k === 'birth' || k === 'fact' ? 'laughP' : 'grinT') };   // R12: the USA pulls, Earth stays on its podium
    if (t < lv.t0 || backU >= 1) return { ...base, look: lookP, mouth: talkMouth('EARTH', t, k === 'flash' ? 'gaspP' : k === 'birth' || k === 'fact' ? 'laughP' : 'grinT'), armUp: k === 'back' };
    if (goU < 1) { const [x, y] = arc(EARTH_POD, EARTH_LEV, ease.io(goU), 160); return { podium: false, cover: goU < .3, o: { x, y, r: lerp(72, 64, goU), t, mouth: talkMouth('EARTH', t, 'grinT'), look: [-.6, -.4], rot: goU * .6, micHand: 'R' } }; }
    if (t >= backT) { const [x, y] = arc(er && t > er.t0 ? EARTH_KICK : jam ? EARTH_LEV : [ASIDE, EARTH_LEV[1]], EARTH_POD, ease.io(backU), 150); return { podium: false, cover: backU > .8, o: { x, y, r: lerp(64, 72, backU), t, mouth: 'laughP', look: [.4, -.3], rot: -backU * .6, micHand: 'R' } }; }
    // at the machine
    const r = 64, G = EARTH_LEV[1]; let x = EARTH_LEV[0], air = 0, sx = 1, sy = 1, rot = 0, onKnob = false, arm = [-.55, -1.25 + .1 * sin(t * 9)], fk = 'open';
    const sq = (q, kk) => { sy = 1 - kk * sin(PI * q); sx = 1 + kk * .8 * sin(PI * q); };
    const slap = (s0, h, fin) => { // jump (s0−.35 … s0), slap (s0 … s0+.2), drop (… s0+.45)
      if (t >= s0 - .35 && t < s0) { const q = ease.o(seg(t, s0 - .35, s0)); air = h * q; x = lerp(1064, 1040, q); arm = [-.4, -1.45]; return true; }
      if (t >= s0 && t < s0 + .22) { const q = ease.i(seg(t, s0, s0 + .22)); air = lerp(h, fin ? 58 : 62, q); x = lerp(1040, fin ? 1000 : 1030, q); onKnob = true; return true; }
      if (t >= s0 + .22 && t < s0 + .45) { const q = ease.i(seg(t, s0 + .22, s0 + .45)); air = lerp(fin ? 58 : 62, 0, q); x = fin ? 1004 : 1030; arm = [-1.1, -.6]; return true; }
      return false; };
    const s1 = lv.t0 + (jam ? 1.95 : 1.55), s2 = lv.t1 - 1.0;
    if (!slap(s1, 110, !jam) && !(jam && slap(s2, 138, true))) {
      if (t < s1 - .35) { sq(seg(t, lv.t0 + 1.4, lv.t0 + 1.6), .14); arm = [-.7, -1.1]; }
      else if (jam && t < s2 - .35) { x = 1030; const q = (t - s1 - .45); sq((q % .6) / .6, .16); rot = .08 * sin(q * 14); arm = [-1.2, -.3 + .3 * sin(t * 12)]; fk = 'fist'; }
      else { // must_see 10.12: after the slap Earth hops aside to the right (it hid the pulled lever) and points at it
        const as = jam ? 0 : ease.io(seg(t, s1 + .45, s1 + .75)); x = lerp(1004, ASIDE, as); air = 55 * sin(PI * as); arm = as > 0 ? [-1.25, -.4 + .1 * sin(t * 7)] : [-.7, -1.3];
        if (er && t >= er.t0) {   // ERROR: hop to the machine's side and kick it
          const q = seg(t, er.t0 + .3, er.t0 + 1.0); x = lerp(ASIDE, EARTH_KICK[0], ease.io(q)); air = 90 * sin(PI * q);
          if (q >= 1) { const kq = ((t - er.t0 - 1.0) % .7) / .7; rot = -.35 * sin(PI * kq); sq(kq, .12); fk = 'fist'; arm = [-1.4, .2]; } } } }
    if (onKnob) { const cy = G - air - r; arm = [(knob[0] - x) / r, (knob[1] - cy + 4) / r]; fk = 'fist'; }
    return { podium: false, o: { x, y: G, air, r, t, micHand: 'R', mouth: talkMouth('EARTH', t, onKnob ? 'clenchP' : jam && t > s1 ? 'clenchP' : 'yellT'), wink: 0, look: [-.8, -.5], arm, armA: onKnob ? .9 : .3, freeKind: fk, rot, sx, sy, shadow: .8 } };
  }
  function captions(c, S, ph, t) {
    if (S.kind === 'hook') { const a = 1 - seg(t, 3.8, 4.1), b = seg(t, 4.0, 4.3) * (1 - seg(t, S.t1 - .4, S.t1));
      if (a > 0) { c.save(); c.globalAlpha = a; F.caption(c, '32 COUNTRIES → 16 NEW', 960, 975, 84, { fill: '#FFE14A', stroke: '#2A0848' }); c.restore(); }
      if (b > 0) { c.save(); c.globalAlpha = b; F.caption(c, 'PICK YOUR COUNTRY!', 960, 975, 70, { fill: '#FFFFFF', stroke: '#2A0848', glow: 'rgba(255,120,240,.4)' }); c.restore(); } return; }
    if (S.kind === 'round') {
      if (t < S.t0 + 2.2) { c.save(); c.globalAlpha = seg(t, S.t0 + .1, S.t0 + .4) * (1 - seg(t, S.t0 + 1.9, S.t0 + 2.2)); F.caption(c, S.round === 16 ? 'FINAL ROUND' : `ROUND ${S.round}`, 960, 975, 60, { fill: '#FFE14A', stroke: '#2A0848' }); c.restore(); }
      const cnt = P(S, 'count'); if (cnt) { const L3 = cnt.lines.find(l => /Three/.test(l.text)), a = L3 ? L3.a : cnt.t0 + .2, b = L3 ? Math.max(L3.b, a + 1.8) : Math.min(cnt.t1, a + 2.4), st = (b - a) / 3;
        if (t > a && t < b) { const n = 3 - Math.floor((t - a) / st + 1e-6); if (n >= 1) F.countdown(c, n, ((t - a) % st) / st); } }
      const fp = P(S, 'fact'); if (t > fp.t0 + .2 && t < fp.t1) { c.save(); c.globalAlpha = seg(t, fp.t0 + .2, fp.t0 + .5) * (1 - seg(t, fp.t1 - .3, fp.t1)); F.caption(c, F.BYID[S.N].fact[0], 960, 975, 62, { fill: '#FFFFFF', stroke: '#2A0848' }); c.restore();
        if (fp.o.rate) F.rateIt(c, seg(t, fp.t0 + .4, fp.t0 + .8) * (1 - seg(t, fp.t1 - .4, fp.t1)) || .001, 960, 250); } }
    if (S.kind === 'bow' && t > S.t0 + 3 && t < S.t1 - .3) { c.save(); c.globalAlpha = seg(t, S.t0 + 3, S.t0 + 3.4) * (1 - seg(t, S.t1 - .6, S.t1 - .3)); F.caption(c, '16 NEW COUNTRIES!', 960, 975, 74, { fill: '#FFE14A', stroke: '#2A0848', glow: 'rgba(255,120,240,.4)' }); c.restore(); }
    if (S.kind === 'award') { c.save(); c.globalAlpha = seg(t, S.t0 + .3, S.t0 + .7); F.caption(c, 'BEST NEW COUNTRY', 960, 118, 72, { fill: '#FFE14A', stroke: '#2A0848', glow: 'rgba(255,200,80,.4)' }); c.restore(); }
    if (S.kind === 'end') { const L = ph.lines; const q1 = L[0] ? seg(t, L[0].a, L[0].a + .3) : 1, q2 = L[1] ? seg(t, L[1].a, L[1].a + .3) : 0;
      c.save(); c.globalAlpha = q1 * (1 - q2); F.caption(c, 'WHICH NEW COUNTRY IS THE BEST?', 960, 960, 56, { fill: '#FFFFFF', stroke: '#2A0848' }); c.restore();
      c.save(); c.globalAlpha = q2; F.caption(c, 'WHICH 2 SHOULD WE FUSE NEXT?', 960, 960, 56, { fill: '#FFE14A', stroke: '#2A0848' }); c.restore(); }
  }
  function tlMeta() {
    const actions = [], effects = [], mustSee = [], cuts = [];
    for (const S of SEGS) { for (const p of S.phases) if (p.t1 - p.t0 >= .8) actions.push({ start: p.t0, end: p.t1, name: `${S.round ? 'R' + S.round : S.kind} ${p.k}` });
      if (S.kind !== 'round') continue;
      const fl = P(S, 'flash'), j = P(S, S.fast ? 'jumpcaps' : 'jump'), b = P(S, 'birth'), f = P(S, 'fact'), lv = P(S, 'lever');
      effects.push({ start: fl.t0, end: fl.t0 + 1.2, name: 'flash' }, { start: fl.t0 + .1, end: fl.t0 + 2.8, name: 'smoke' }, { start: S.t0, end: j.t0, name: 'dim + spotlights' });
      mustSee.push({ id: S.a, from: P(S, S.fast ? 'both' : 'pickA').t0 + .2, to: j.t0 + 1.0 }, { id: S.b, from: P(S, S.fast ? 'both' : 'pickB').t0 + .2, to: j.t0 + 1.0 },
        { id: 'lever', from: lv.t1 - .45, to: lv.t1 - .05, key: true } /* 10.12: the pulled lever after Earth hopped aside / the USA is back in its capsule */, { id: S.N, from: b.t0 + 1.3, to: f.t1 - .2 }); }
    return { end: END, cuts, firstEvent: .3, title: { present: true, required: true }, actions, effects, mustSee,
      speech: LINES.map(L => ({ who: L[0], start: L[1], end: L[2] })) };   // stop-list p.10: who speaks when (CROWD = the whole hall)
  }
  return { draw, END, tlMeta, LINES };
})();
window.SCENE = window.FSF;
