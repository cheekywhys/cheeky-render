// tools/arena/scene_jungle.js — JUNG: the probe of long_jungle_1 «LAST BALL STANDING» (55 s, 16.12). The island = JISL (jungle_island.js).
// Six heroes KR RU GB ES ID KE in the 'survival' outfits. Beats (video seconds):
//  0–5 temple pedestals, 3-2-1, the broadcast window (Earth + mic, «Welcome to Last Ball Standing!»), the window leaves in 0.4 s
//  5–13 stepped fly-over out to the whole island (0.6 s steps, easeOutCubic), hold 2 s («The island is huge… and the gas is coming.»), steps back
//  13–25 start, everyone runs; the RU–KE clash big; 24.3–25 fly-over to the beach
//  25–38 the crate: plane + its shadow, the light pillar 4 s before (beach + minimap), the parachute ≥1.5 s, dust, shake; GB vs ES; ROCKET LAUNCHER icon + push-in
//  38–42 diagonal split: ID shakes a palm (coconut icon) | KR throws a stone
//  42–55 gas: the window «Attention! The gas is moving!», the green wall creeps, the white circle; KE runs through the edge (poisoned); RU stays in gas → out (slow-mo 0.8 s, ghost)
// Everything is a pure function of the video time T (stateless pages; the renderer may call any T).
window.JUNG = (() => {
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot, INK = '#1A1428', FONT = '"Arial Black", Arial, sans-serif';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => cl((t - a) / (b - a)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const eoc = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const LEN = 55, R = 55, IDS = ['KR', 'RU', 'GB', 'ES', 'ID', 'KE'];
  const P = JISL.PED, PED_OF = { KR: 9, RU: 10, GB: 11, ES: 12, ID: 13, KE: 14 }, PH = 34;
  const ped = id => P[PED_OF[id]];
  // ---------------- time: the slow-mo (0.8 s at RU's zero in the gas) → scene time S(T)
  const KO = 49.7, SLO = .8, SLK = .3;
  const S = T => T < KO ? T : T < KO + SLO ? KO + (T - KO) * SLK : T - SLO * (1 - SLK);
  // ---------------- lines (video time s; the end = s + the take's length from data/jungle_speech.js, else d) — voices: Earth Puck, KR Zephyr, RU Charon,
  // GB Schedar, ES Pulcherrima, ID Gacrux, KE Laomedeia (tools/cloud/jungle_voice_chain.mjs). The pauses without a voice ≤ 8 s (stop-list p.9).
  const LINES = [
    ['J_E_welcome', 'EARTH', .6, 2.8, 'Welcome to Last Ball Standing!'], ['J_E_island', 'EARTH', 8.1, 2.9, 'The island is huge… and the gas is coming.'],
    ['J_RU_come', 'RU', 16.3, 1.4, 'Come here, little one!'], ['J_KE_slow', 'KE', 19.8, 1.3, 'Too slow, my friend!'], ['J_E_drop', 'EARTH', 25.4, 1.7, 'Supply drop incoming!'],
    ['J_ES_box', 'ES', 30.4, 1.4, 'This box is mine!'], ['J_GB_was', 'GB', 34.6, .8, 'Was.'], ['J_ID_lunch', 'ID', 40.3, 1.3, 'Lunch is served.'],
    ['J_E_gas', 'EARTH', 42.3, 2.3, 'Attention! The gas is moving!'], ['J_RU_breath', 'RU', 45.9, 1.5, 'I can hold my breath!'], ['J_KE_cough', 'KE', 48.6, 1.6, 'Cough, cough… still fast!']
  ].map(([id, who, s, d, text]) => ({ id, who, s, e: s + ((window.JUNG_DUR || {})[id] || d), text }));
  const V = s => s < KO ? s : s < KO + SLO * SLK ? KO + (s - KO) / SLK : s + SLO * (1 - SLK);   // scene time → video time
  const talking = (who, T) => LINES.find(l => l.who === who && T >= l.s && T < l.e);
  // ---------------- the gas: a circle shrinking around GC; outside = gas
  const GC = { x: 5100, y: 3000 }, GR = T => T < 42 ? 3600 : lerp(2900, 2050, seg(T, 42, 55)), GAS_ON = T => T >= 42;
  const inGas = (x, y, T) => GAS_ON(T) && hyp(x - GC.x, y - GC.y) > GR(T);
  // ---------------- the crate
  const CR = { x: 9150, y: 4560 }, LAND = 29.5, DROP = 27.6, PILLAR = LAND - 4, OPEN = 33.8;
  // ---------------- paths: [S, x, y] keys, smooth between; jump from the pedestal at 13
  const PATH = {
    KR: [[13, 0, 0], [13.6, 5150, 3720], [25, 4300, 2850], [38, 3700, 2420], [42, 3700, 2420], [55, 4200, 2700]],
    RU: [[13, 0, 0], [13.6, 5320, 3760], [15.5, 6050, 3720], [24.5, 6250, 3800], [42, 7650, 3950], [55, 7650, 3950]],
    GB: [[13, 0, 0], [13.6, 5420, 3780], [25, 8670, 4400], [29.6, 8950, 4490], [38, 8950, 4490], [44, 6900, 3600], [55, 6900, 3600]],
    ES: [[13, 0, 0], [13.6, 5520, 3770], [25, 9570, 4300], [29.6, 9320, 4470], [38, 9320, 4470], [44.5, 6700, 3700], [55, 6700, 3700]],
    ID: [[13, 0, 0], [13.6, 5620, 3740], [25, 3700, 4000], [38, 3480, 3890], [55, 3480, 3890]],
    KE: [[13, 0, 0], [13.6, 5720, 3700], [15.5, 6350, 3700], [24.5, 6500, 3650], [43.5, 7300, 3250], [45, 7950, 3550], [46.5, 8000, 3950], [48.5, 7200, 3500], [55, 6900, 3400]]};
  function base(id, s) { const L = PATH[id], p0 = ped(id); if (s < L[0][0]) return { x: p0.x, y: p0.y, ped: 1, mv: 0 };
    for (let i = 0; i < L.length - 1; i++) { const [a, ax, ay] = L[i], [b, bx, by] = L[i + 1]; if (s <= b) { const u = eio((s - a) / (b - a)), x0 = i ? ax : p0.x, y0 = i ? ay : p0.y, d = hyp(bx - x0, by - y0) / (b - a);
        return { x: lerp(x0, bx, u), y: lerp(y0, by, u), ped: i === 0 ? 1 - u : 0, mv: d > 5 ? sin(Math.PI * cl((s - a) / (b - a))) : 0, dir: Math.sign(bx - x0) || 1, jump: i === 0 ? sin(Math.PI * u) : 0 }; } }
    const l = L[L.length - 1]; return { x: l[1], y: l[2], ped: 0, mv: 0, dir: 1 }; }
  // the fights on top of the paths
  function pos(id, s) { const b = base(id, s); let x = b.x, y = b.y, act = null;
    if ((id === 'RU' || id === 'KE') && s > 15.5 && s < 24.3) {   // the RU–KE clash: RU lunges, KE dodges in circles
      const u = s - 15.5, ph = u % 2.2; if (id === 'RU') { const l = ph < .5 ? sin(ph / .5 * Math.PI) : 0; x += 150 * l; act = l > .2 ? 'lunge' : null; }
      else { x += 60 * cos(u * 2.6); y += 90 * sin(u * 2.6) - (ph > .3 && ph < .7 ? 40 : 0); act = 'dodge'; } }
    if ((id === 'GB' || id === 'ES') && s > LAND + .2 && s < OPEN) {   // GB vs ES at the crate: ES dodges with the cape
      const u = s - LAND - .2, ph = u % 1.4; if (id === 'GB') { const l = ph < .45 ? sin(ph / .45 * Math.PI) : 0; x += 120 * l; act = l > .2 ? 'lunge' : null; }
      else { const d = ph > .1 && ph < .95 ? sin((ph - .1) / .85 * Math.PI) : 0; y -= 80 * d; x += 30 * d; act = d > .1 ? 'cape' : null; } }
    if (id === 'GB' && s >= OPEN && s < 38) { x = CR.x - 70; y = CR.y + 20; }
    if (id === 'ES' && s >= OPEN && s < 38) { x = CR.x + 220; y = CR.y + 70; }
    return { x, y, ped: b.ped, mv: b.mv, dir: b.dir || 1, jump: b.jump || 0, act }; }
  // ---------------- health: RU loses the clash (→ 40), the gas eats 8 %/s; KE poisoned keeps the low HP
  // time spent in the gas up to s: a table at 0.01 s per hero (exact, smooth — the HP falls at the same 8 %/s for everyone, frame by frame)
  const GT = {}; function gasTime(id, s) { if (s <= 42) return 0; let A = GT[id]; if (!A) { A = GT[id] = { c: new Float64Array(1402), f: new Uint8Array(1402) }; for (let k = 0; k < 1401; k++) { const q = 42 + k * .01, p = pos(id, q); A.f[k] = inGas(p.x, p.y, q) ? 1 : 0; A.c[k + 1] = A.c[k] + A.f[k] * .01; } }
    const k = Math.min(1400, Math.floor((s - 42) / .01)); return A.c[k] + A.f[k] * (s - 42 - k * .01); }
  const HPC = {}; function hp(id, s) { const key = id + ':' + Math.round(s * 1e4); if (HPC[key] != null) return HPC[key];
    let h = 100; if (id === 'RU') h -= 60 * seg(s, 16, 24); if (id === 'KE') h -= 6 * seg(s, 18, 22);
    h -= 8 * gasTime(id, s); h = Math.max(0, h); return HPC[key] = h; }
  const RU_OUT = (() => { for (let q = 42; q < 55; q += .02) if (hp('RU', q) <= 0) return q; return 99; })();
  const outAt = id => id === 'RU' ? RU_OUT : 99;
  // ---------------- the camera (world point at the frame centre + zoom), video time T
  const lz = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));
  const FLY = [1.5, .95, .58, .34, .19];
  function steps(T, t0, Z) { let z = Z[0]; for (let i = 1; i < Z.length; i++) { const a = t0 + (i - 1) * .7; z = T < a ? z : lz(Z[i - 1], Z[i], eoc((T - a) / .6)); if (T < a) break; } return z; }
  // the camera on KE with the gas front in frame: KE on one side, the wall ≈ 400 units further out from the gas centre
  const keGas = s => { const k = pos('KE', s), dx = k.x - GC.x, dy = k.y - GC.y, L = hyp(dx, dy) || 1, o = cl((GR(s) - L) / 2, -330, 330); return { x: k.x + dx / L * o, y: k.y + dy / L * o - 70 }; };
  const pairMid = s => { const a = pos('RU', s), b = pos('KE', s); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 40 }; };
  function cam(T) { const s = S(T); let x, y, z;
    if (T < 5) { x = 5400; y = 3380; z = 1.5; }
    else if (T < 13) { const out = T < 10.1, z0 = out ? steps(T, 5.2, FLY) : steps(T, 10.1, [...FLY].reverse()), u = (Math.log(1.5) - Math.log(z0)) / (Math.log(1.5) - Math.log(.19));
      x = 5400; y = lerp(3380, 3200, u); z = z0; }
    else if (T < 24.3) { const m = pairMid(s), u = sm(seg(T, 13, 15.4)); x = lerp(5420, m.x, u); y = lerp(3500, m.y, u); z = lerp(1.5, 2.8, u); }
    else if (T < 25) { const u = eio(seg(T, 24.3, 25)), m = pairMid(24.3); x = lerp(m.x, CR.x + 100, u); y = lerp(m.y, CR.y - 250, u); z = Math.max(1.02, lz(2.8, 1.45, u) * (1 - .3 * sin(Math.PI * u))); }
    else if (T < 38) { x = CR.x + 100; y = CR.y - 250 + 80 * sm(seg(T, LAND, LAND + 2)); z = 1.45 + .2 * sm(seg(T, LAND + .5, LAND + 2)); if (T >= OPEN) { z *= 1 + .04 * eio(seg(T, OPEN + .2, OPEN + 1.2)); x = lerp(x, CR.x - 70, sm(seg(T, OPEN, OPEN + 1))); } }
    else if (T < 42) { x = 0; y = 0; z = 1; }
    // 17.12: the gas is shown CLOSE (heroes ≥ 14 % of the frame): KE running with the wall rolling in behind, then RU/KE, RU's zero, back to KE
    else if (T < 44.6) { const k = keGas(s); x = k.x; y = k.y; z = 1.45; }
    else if (T < 45.4) { const u = eio(seg(T, 44.6, 45.4)), k = keGas(44.6); x = lerp(k.x, 7800, u); y = lerp(k.y, 3720, u); z = lerp(1.45, 1.6, u); }
    else if (T < KO - .3) { x = 7800; y = 3720; z = 1.6; }
    else if (T < 52.2) { const u = eio(seg(T, KO - .3, KO + .2)), r = pos('RU', s); x = lerp(7800, r.x, u); y = lerp(3720, r.y - 80, u); z = lerp(1.6, 1.9, u); }
    else { const u = eio(seg(T, 52.2, 53.4)), r = pos('RU', s), k = keGas(s); x = lerp(r.x, k.x, u); y = lerp(r.y - 80, k.y, u); z = lerp(1.9, 1.45, u); }
    // shakes: +6 % in 0.15 s, then settle (crate landing; the knock-out)
    for (const [t0, k] of [[LAND, 1], [KO, 1]]) { const u = T - t0; if (u >= 0 && u < .9) { const a = u < .15 ? u / .15 : Math.exp(-(u - .15) * 5) * cos((u - .15) * 30); z *= 1 + .06 * a * k; x += 14 * sin(u * 70) * (1 - u / .9) / z; y += 10 * cos(u * 63) * (1 - u / .9) / z; } }
    return { x, y, z }; }
  // ---------------- heroes
  const OPENM = ['wheeP', 'gaspP', 'laughP'], MOODS = { KR: 'smugP', RU: 'tightT', GB: 'pressP', ES: 'puffP', ID: 'hmP', KE: 'smileT' }, GASM = { RU: 'wavyP', KE: 'tightT' }, BROWS = ['sly', 'up', 'angry'];
  // the outfit's own letters (a shirt number) are part of the costume, not a caption: not recorded as TL text
  function hero(c, id, T, o = {}) { const nt = c.__noTL; c.__noTL = 1; try { return heroRaw(c, id, T, o); } finally { c.__noTL = nt; } }
  function heroRaw(c, id, T, o = {}) { const s = S(T), p = o.p || pos(id, s), out = s >= outAt(id), outU = seg(s, outAt(id), outAt(id) + 1.4);
    const fit = CLIB.outfit(id, T, 'survival'), h = hp(id, s), gas = inGas(p.x, p.y, s), poison = id === 'KE' && s > 44.5 ? 1 : 0, cough = gas && (Math.floor(s * 2.2) % 3 === 0);
    const lift = PH * (p.ped || 0) + 70 * (p.jump || 0), run = p.mv || 0, bob = run * abs(sin(s * 11 + IDS.indexOf(id))) * 16, A = lift + bob + (o.air || 0);
    let sx = 1, sy = 1, rot = run * .08 * p.dir; const br = sin(s * 2.6 + IDS.indexOf(id) * 1.3); sx *= 1 + .025 * br; sy *= 1 - .025 * br;
    if (p.act === 'lunge') { sx *= 1.08; rot = .15 * p.dir; } if (p.act === 'cape') { sx *= .94; sy *= 1.05; } if (cough) { sy *= .93; sx *= 1.05; rot += .05 * sin(s * 30); }
    // shadow
    { const sx0 = p.x + 8 + A * .3, sy0 = p.y + 4, rx = R * 1.1 * (1 - A * .003); c.save(); c.translate(sx0, sy0); c.scale(1, .42); const g = c.createRadialGradient(0, 0, 1, 0, 0, rx); g.addColorStop(0, 'rgba(30,20,10,.42)'); g.addColorStop(1, 'rgba(30,20,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }
    if (out && outU >= 1) { ghost(c, p.x, p.y, s - outAt(id), id); return; }
    const L = talking(id, T); let mouth = o.mouth || MOODS[id], mk = 1, brow = o.brow || BROWS[Math.floor(s / 4.5 + IDS.indexOf(id) * .37) % 3], look = o.look || [p.dir * .3, .05], wide = 0, happy = 0, squint = 0;
    if (gas || poison && s < 49) { mouth = cough ? 'gaspP' : (GASM[id] || 'wavyP'); brow = 'worried'; squint = .4; }
    if (L) { mouth = OPENM[IDS.indexOf(id) % OPENM.length]; mk = .55 + .45 * abs(sin((T - L.s) * 16 + IDS.indexOf(id))); }
    if (out) { mouth = 'wavyP'; brow = 'worried'; wide = 1; }
    const props = [...(fit.props || [])]; if (o.props) props.push(...o.props);
    c.save(); FUF.ball(c, { id, x: p.x, y: p.y + 4, r: R, t: T, shadow: 0, air: A, look, brow, wide, happy, squint, mouth, mouthK: mk, sx: sx * (1 + .1 * outU), sy: sy * (1 - .2 * outU), rot,
      mouthY: fit.mouthY || 0, under: [...(fit.under || [])], over: [...(fit.over || [])], props, measure: !!window.FU_KEY }); c.restore();
    // green: the gas tint (now), the poison tint (stays on KE), the out-in-gas (full green)
    const gk = Math.max(gas ? .38 + .1 * sin(s * 8) : 0, poison ? .22 : 0, out ? .55 * outU + .3 : 0); if (gk > 0) { c.save(); c.globalAlpha = gk; c.fillStyle = '#5AE04A'; c.globalCompositeOperation = 'source-atop';
      c.restore(); c.save(); c.globalAlpha = gk * .8; c.globalCompositeOperation = 'multiply'; c.fillStyle = '#E8E070'; c.beginPath(); c.arc(p.x, p.y + 4 - A - R, R * 1.03, 0, TAU); c.fill(); c.restore();
      if (gas || poison) for (let k = 0; k < 3; k++) { const u = (s * .9 + k / 3) % 1; c.fillStyle = `rgba(225,235,110,${.55 * (1 - u)})`; c.beginPath(); c.arc(p.x + (k - 1) * 30 + 10 * sin(s * 3 + k), p.y - A - 2 * R - 10 - u * 60, 8 + 10 * u, 0, TAU); c.fill(); } }
    if (gas && !(out && outU >= 1)) { const cy0 = p.y + 4 - A - R, pu = .5 + .5 * sin(s * 7); BART.glow(c, p.x, cy0, R * 1.6, '#E0F050', .3 + .2 * pu);   // in the gas: a clear yellow-green contour
      c.save(); c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(p.x, cy0, R * 1.1, 0, TAU); c.stroke(); c.strokeStyle = '#D4F03C'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,255,200,.85)'; c.lineWidth = 2; c.stroke(); c.restore(); }
    if (cough && L == null) puff(c, p.x + p.dir * R * .8, p.y - A - R * .7, s);
    if (window.BT_FACES) { const M = c.getTransform(); window.BT_FACES.push({ id, x: M.a * p.x + M.e, y: M.d * (p.y + 4 - A - R) + M.f, r: R * M.a, mouth, talk: !!L }); }
    if (h < 100 || gas) hpBar(c, p.x, p.y + 16, h, gas || poison, s); }
  function puff(c, x, y, s) { for (let k = 0; k < 4; k++) { const u = (s * 2.2 + k * .25) % 1; c.fillStyle = `rgba(230,235,120,${.75 * (1 - u)})`; c.strokeStyle = `rgba(90,80,20,${.6 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.arc(x + u * 50, y - u * 20 + 10 * sin(k * 2), 7 + 12 * u, 0, TAU); c.fill(); c.stroke(); } }
  function hpBar(c, x, y, h, g, s) { const w = 104, H = 14; c.save(); c.fillStyle = 'rgba(20,16,30,.75)'; c.beginPath(); c.roundRect(x - w / 2 - 3, y - 3, w + 6, H + 6, 8); c.fill();
    const col = g ? '#D4E040' : h > 50 ? '#3AD06A' : h > 25 ? '#F0C030' : '#F04A3A'; c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, y, w * h / 100, H, 6); c.fill();
    if (g) { c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) { const xx = x - w / 2 + ((s * 40 + i * 26) % w); if (xx < x - w / 2 + w * h / 100) c.fillRect(xx, y + 2, 4, H - 4); } }
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - w / 2 - 3, y - 3, w + 6, H + 6, 8); c.stroke(); c.restore(); }
  function ghost(c, x, y, u, id) { const k = seg(u, 0, 1.6), gy = y - R - 40 - 260 * eoc(k); c.save(); c.globalAlpha = .85 * (1 - seg(u, 1.6, 2.6));
    c.fillStyle = 'rgba(210,255,200,.75)'; c.strokeStyle = 'rgba(40,90,40,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(x, gy, R * .9, Math.PI, 0); for (let i = 0; i <= 6; i++) c.lineTo(x + R * .9 - i * R * .3, gy + R * .9 + (i % 2 ? 0 : 18) + 5 * sin(u * 9 + i)); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = INK; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(x + sd * R * .3, gy - 4, 7, 11, 0, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(x, gy + R * .35, 10, 14, 0, 0, TAU); c.fill();
    c.restore(); }
  // ---------------- the gas (world space, 17.12 v2 — owner: MUSTARD-YELLOW toxic gas, translucent, a bright glowing line at the wall's edge,
  // billows NOT like the tree crowns): the ground under it darkens to olive-brown, a yellow haze over it, smoky elongated swirls (not round lobes), particles
  let PUFS = null; function puffSprites() { if (PUFS) return PUFS; PUFS = [0, 1, 2, 3].map(v => { const W = 320, H = 200, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      g.filter = 'blur(6px)'; for (let i = 0; i < 7; i++) { const q = j => ((Math.sin((v * 31 + i * 7 + j) * 12.9898) * 43758.5453) % 1 + 1) % 1, x = W * (.25 + .5 * q(1)), y = H * (.35 + .3 * q(2)), rx = W * (.16 + .14 * q(3)), ry = H * (.12 + .1 * q(4));
        g.save(); g.translate(x, y); g.rotate((q(5) - .5) * .6); g.scale(1, ry / rx); const gr = g.createRadialGradient(-rx * .25, -rx * .3, rx * .05, 0, 0, rx);
        gr.addColorStop(0, 'rgba(255,236,140,.55)'); gr.addColorStop(.45, 'rgba(222,178,52,.45)'); gr.addColorStop(.8, 'rgba(140,100,24,.34)'); gr.addColorStop(1, 'rgba(110,78,18,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); }
      return cv; }); return PUFS; }
  function gasDraw(c, T, cm) { if (!GAS_ON(T)) return; const s = S(T), r = GR(s), a = sm(seg(T, 42, 42.8)), P = puffSprites();
    const x0 = cm.x - 1100 / cm.z, x1 = cm.x + 1100 / cm.z, y0 = cm.y - 640 / cm.z, y1 = cm.y + 640 / cm.z; c.save(); c.globalAlpha = a;
    const outside = rr => { c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.arc(GC.x, GC.y, rr, 0, TAU, true); };
    // 1. the ground under the gas: darker, olive-brown (multiply), deeper outward
    c.globalCompositeOperation = 'multiply'; for (const [d, col] of [[0, 'rgb(170,150,90)'], [150, 'rgb(205,190,140)'], [400, 'rgb(215,205,165)']]) { c.fillStyle = col; outside(r + d); c.fill('evenodd'); }
    c.globalCompositeOperation = 'source-over';
    // 1b. the yellow toxic haze, translucent
    for (const [d, al] of [[10, .26], [160, .16], [420, .14]]) { c.fillStyle = `rgba(215,175,45,${al})`; outside(r + d); c.fill('evenodd'); }
    // 2. the white line on the ground (inside the front)
    const lw = 1 / Math.max(cm.z, .4); c.lineWidth = 14 * lw; c.strokeStyle = 'rgba(30,24,10,.4)'; c.beginPath(); c.arc(GC.x, GC.y, r - 40, 0, TAU); c.stroke(); c.lineWidth = 7 * lw; c.strokeStyle = '#FFFFFF'; c.stroke();
    // 3. smoky swirls: bands from the front outward, drifting along the wall in alternate directions; the front band densest
    const far = Math.max(hyp(x0 - GC.x, y0 - GC.y), hyp(x1 - GC.x, y0 - GC.y), hyp(x0 - GC.x, y1 - GC.y), hyp(x1 - GC.x, y1 - GC.y)) + 200;
    for (let b = 8; b >= 0; b--) { const band = r + 70 + b * 110; if (band > far) continue; const step = b === 0 ? 80 : 120, n = Math.ceil(TAU * band / step), dir = b % 2 ? 1 : -1;
      for (let i = 0; i < n; i++) { const h1 = ((i * 7919 + b * 104729) % 1000) / 1000, an = (i + .5 * h1) / n * TAU + dir * s * 14 / band, rr = band + 40 * sin(s * .7 + i * 1.3 + b) + (h1 - .5) * 60, x = GC.x + cos(an) * rr, y = GC.y + sin(an) * rr;
        const k = (1 + .12 * sin(s * 1.1 + i * 1.7 + b)), w = (b === 0 ? 230 : 200 + 80 * h1) * k, h = w * (.55 + .15 * h1); if (x < x0 - w || x > x1 + w || y < y0 - h || y > y1 + h) continue;
        const al = b === 0 ? .9 : b === 1 ? .7 : (h1 > .3 ? .55 : 0); if (!al) continue; c.globalAlpha = a * al; c.drawImage(P[(i + b) % 4], x - w / 2, y - h / 2, w, h); } }
    c.globalAlpha = a;
    // 4. the glowing EDGE of the wall: a soft wide glow + a bright core line, slightly wavy, flickering
    c.globalCompositeOperation = 'lighter'; const wav = q => { c.beginPath(); for (let i = 0; i <= 360; i++) { const an = i / 360 * TAU, rr = r + 12 + 10 * sin(an * 40 + s * 2) + 6 * sin(an * 97 - s * 3) + q; i ? c.lineTo(GC.x + cos(an) * rr, GC.y + sin(an) * rr) : c.moveTo(GC.x + cos(an) * rr, GC.y + sin(an) * rr); } c.closePath(); };
    const fk = .85 + .15 * sin(s * 9); for (const [wd, col] of [[70, `rgba(255,190,40,${.16 * fk})`], [34, `rgba(255,215,70,${.35 * fk})`], [12, `rgba(255,240,150,${.85 * fk})`], [4, 'rgba(255,255,230,.95)']]) { c.lineWidth = wd * lw * 1.2; c.strokeStyle = col; wav(0); c.stroke(); }
    // 5. glowing particles (yellow sparks) drifting up in the gas
    for (let gy = Math.floor(y0 / 110) * 110; gy < y1; gy += 110) for (let gx = Math.floor(x0 / 110) * 110; gx < x1; gx += 110) { const k1 = ((gx * 73856093) ^ (gy * 19349663)) >>> 0, h1 = (k1 % 997) / 997, h2 = (k1 % 991) / 991;
      const ph = (s * (.25 + .3 * h1) + h2) % 1, x = gx + h1 * 110 + 18 * sin(s * 1.5 + h2 * 9), y = gy + h2 * 110 - ph * 90; if (hyp(x - GC.x, y - GC.y) < r + 40) continue; const al = sin(ph * Math.PI);
      const g = c.createRadialGradient(x, y, 0, x, y, 14); g.addColorStop(0, `rgba(255,245,170,${.9 * al})`); g.addColorStop(.35, `rgba(255,200,60,${.4 * al})`); g.addColorStop(1, 'rgba(255,180,40,0)'); c.fillStyle = g; c.fillRect(x - 14, y - 14, 28, 28); }
    c.globalCompositeOperation = 'source-over'; c.restore(); }
  // ---------------- the crate: plane + shadow, the light pillar, the parachute, dust, opening
  // the plane flies over the crate spot at DROP (the crate falls from it); seen from ABOVE at the map's angle (17.12), its shadow on the ground
  const PLANE = T => ({ x: CR.x + (T - DROP) * 950, y: CR.y - 60 });
  function plane(c, T) { if (T < 25 || T > 30.2) return; const p = PLANE(T);
    c.save(); c.translate(p.x + 220, p.y + 70); c.fillStyle = 'rgba(10,24,20,.32)'; planeShape(c, 1.05, true); c.restore();
    c.save(); c.translate(p.x, p.y - 270); planeShape(c, 1.05, false, T); c.restore(); }
  function planeShape(c, k, sh, T = 0) { c.save(); c.scale(k, k * .78);   // .78: the map's view angle foreshortens the span
    const body = () => { c.beginPath(); c.moveTo(-250, 0); c.quadraticCurveTo(-230, -34, -120, -40); c.lineTo(170, -40); c.quadraticCurveTo(270, -36, 290, 0); c.quadraticCurveTo(270, 36, 170, 40); c.lineTo(-120, 40); c.quadraticCurveTo(-230, 34, -250, 0); c.closePath(); };
    const wingL = s0 => { c.beginPath(); c.moveTo(80, s0 * 36); c.lineTo(40, s0 * 330); c.quadraticCurveTo(20, s0 * 345, -10, s0 * 340); c.lineTo(-10, s0 * 36); c.closePath(); };
    const tail = s0 => { c.beginPath(); c.moveTo(-170, s0 * 30); c.lineTo(-215, s0 * 130); c.lineTo(-250, s0 * 130); c.lineTo(-240, s0 * 24); c.closePath(); };
    if (sh) { for (const s0 of [-1, 1]) { wingL(s0); c.fill(); tail(s0); c.fill(); } body(); c.fill(); c.restore(); return; }
    c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round';
    for (const s0 of [-1, 1]) { c.fillStyle = BART.lin(c, 80, 0, -10, 0, [[0, '#A8B496'], [1, '#6E7C5C']]); wingL(s0); c.fill(); c.stroke(); c.fillStyle = BART.lin(c, 0, 0, 0, s0 * 130, [[0, '#8A9878'], [1, '#6A7858']]); tail(s0); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(40,50,30,.5)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(10, s0 * 60); c.lineTo(-5, s0 * 320); c.stroke(); c.strokeStyle = INK; c.lineWidth = 5;
      c.fillStyle = '#C8102E'; c.beginPath(); c.arc(30, s0 * 270, 16, 0, TAU); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; c.stroke(); c.strokeStyle = INK; c.lineWidth = 5; }
    // engines on the wings + spinning propeller discs in front
    for (const s0 of [-1, 1]) for (const e of [110, 210]) { c.fillStyle = BART.lin(c, 0, s0 * e - 16, 0, s0 * e + 16, [[0, '#7A8868'], [1, '#4A5838']]); c.beginPath(); c.roundRect(20, s0 * e - 16, 110, 32, 14); c.fill(); c.stroke();
      c.fillStyle = 'rgba(230,235,225,.45)'; c.beginPath(); c.ellipse(140, s0 * e, 9, 52, 0, 0, TAU); c.fill(); c.save(); c.translate(140, s0 * e); c.rotate(T * 50); c.strokeStyle = 'rgba(30,30,30,.7)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -50); c.lineTo(0, 50); c.stroke(); c.restore(); }
    c.fillStyle = BART.lin(c, 0, -40, 0, 40, [[0, '#D0DAC0'], [.45, '#9AAA88'], [1, '#5E6E4C']]); body(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(40,50,30,.45)'; c.lineWidth = 2.5; for (const q of [-60, 40, 140]) { c.beginPath(); c.moveTo(q, -38); c.lineTo(q, 38); c.stroke(); }
    c.fillStyle = '#2A3A4A'; c.beginPath(); c.moveTo(250, -18); c.quadraticCurveTo(282, 0, 250, 18); c.lineTo(222, 16); c.lineTo(222, -16); c.closePath(); c.fill(); c.fillStyle = 'rgba(170,220,255,.6)'; c.beginPath(); c.ellipse(244, -7, 10, 5, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.roundRect(-200, -30, 420, 12, 6); c.fill();
    c.restore(); }
  // the drop: from just under the plane (alt 300) down in 1.9 s; the parachute seen from above at the map angle: a round striped canopy, lines to the crate — all in frame
  function crateY(T) { if (T < DROP) return null; const u = seg(T, DROP, LAND); return { alt: 300 * (1 - (u * .35 + u * u * .65)), u }; }
  function crateBox(c, x, y, s, open) { c.save(); c.translate(x, y); c.lineJoin = 'round';
    c.fillStyle = '#8A5A2A'; c.fillRect(-s / 2, -s, s, s); c.fillStyle = BART.lin(c, 0, -s * 1.32, 0, -s, [[0, '#D8A050'], [1, '#B07A3A']]);
    if (!open) c.fillRect(-s / 2, -s * 1.32, s, s * .32); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-s / 2, -s, s, s); if (!open) c.strokeRect(-s / 2, -s * 1.32, s, s * .32);
    c.strokeStyle = '#5A3A1A'; c.lineWidth = 5; c.beginPath(); c.moveTo(-s / 2, -s); c.lineTo(s / 2, 0); c.moveTo(s / 2, -s); c.lineTo(-s / 2, 0); c.stroke();
    c.fillStyle = '#E8B90F'; c.beginPath(); c.arc(0, -s * .5, s * .16, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = '#C8102E'; c.font = `900 ${s * .2}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', 0, -s * .5);
    if (open) { c.save(); c.translate(-s / 2, -s); c.rotate(-1.9); c.fillStyle = '#B07A3A'; c.fillRect(0, 0, s, s * .32); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(0, 0, s, s * .32); c.restore(); BART.glow(c, 0, -s, s * 1.2, '#FFE680', .8); }
    c.restore(); }
  function crate(c, T) { const S0 = T; if (S0 < PILLAR) return;
    // the light pillar (until the landing + 1 s), a ring on the sand
    const pa = sm(seg(T, PILLAR, PILLAR + .5)) * (1 - seg(T, LAND + .3, LAND + 1.3)); if (pa > 0) { c.save(); c.globalCompositeOperation = 'screen'; const pw = 90 + 12 * sin(T * 6);
      c.fillStyle = BART.lin(c, 0, CR.y - 1400, 0, CR.y, [[0, 'rgba(255,240,160,0)'], [.5, `rgba(255,236,150,${.4 * pa})`], [1, `rgba(255,250,210,${.75 * pa})`]]); c.fillRect(CR.x - pw, CR.y - 1400, pw * 2, 1400);
      c.fillStyle = `rgba(255,255,240,${.6 * pa})`; c.fillRect(CR.x - pw * .25, CR.y - 1400, pw * .5, 1400); c.restore();
      c.save(); c.globalAlpha = pa; c.strokeStyle = '#FFE680'; c.lineWidth = 8; for (let k = 0; k < 2; k++) { const u = (T * .8 + k * .5) % 1; c.globalAlpha = pa * (1 - u); c.beginPath(); c.ellipse(CR.x, CR.y, 80 + 180 * u, (80 + 180 * u) * .42, 0, 0, TAU); c.stroke(); } c.restore(); }
    const cy = crateY(T); if (!cy) return; const open = T >= OPEN;
    if (cy.u < 1) { const alt = cy.alt, k = 1 + alt / 1600;   // the shadow grows sharper as it comes down
      c.save(); c.globalAlpha = .2 + .35 * (1 - alt / 900); c.fillStyle = '#1A2010'; c.beginPath(); c.ellipse(CR.x + alt * .3, CR.y + 6, 60 * k, 24 * k, 0, 0, TAU); c.fill(); c.restore();
      const x = CR.x + 14 * sin(T * 3), y = CR.y - alt; c.save(); c.translate(x, y - 90); c.rotate(.06 * sin(T * 3));
      // canopy from above: centre at −125, rx 130 / ry 88; the apex (vent) shifted up = we look down at an angle
      const cyy = -125, RX = 130, RY = 88, ax = 0, ay = cyy - 22;
      c.strokeStyle = 'rgba(60,50,40,.85)'; c.lineWidth = 2.2; for (let i = 0; i < 8; i++) { const a = Math.PI * (.05 + .9 * i / 7); c.beginPath(); c.moveTo((i - 3.5) * 9, 0); c.lineTo(cos(a) * RX * .96, cyy + sin(a) * RY * .96); c.stroke(); }
      for (let i = 0; i < 12; i++) { const a0 = i / 12 * TAU, a1 = (i + 1) / 12 * TAU; c.fillStyle = i % 2 ? '#FFFFFF' : '#E8402A'; c.beginPath(); c.moveTo(ax, ay); c.lineTo(cos(a0) * RX, cyy + sin(a0) * RY); c.ellipse(0, cyy, RX, RY, 0, a0, a1); c.closePath(); c.fill(); }
      c.fillStyle = BART.lin(c, -RX, cyy - RY, RX, cyy + RY, [[0, 'rgba(255,255,255,.28)'], [.55, 'rgba(0,0,0,0)'], [1, 'rgba(40,10,10,.3)']]); c.beginPath(); c.ellipse(0, cyy, RX, RY, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(90,20,20,.45)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a0 = i / 12 * TAU; c.beginPath(); c.moveTo(ax, ay); c.lineTo(cos(a0) * RX, cyy + sin(a0) * RY); c.stroke(); }
      c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(0, cyy, RX, RY, 0, 0, TAU); c.stroke(); c.fillStyle = '#5A1A14'; c.beginPath(); c.ellipse(ax, ay, 14, 9, 0, 0, TAU); c.fill(); c.lineWidth = 2.5; c.stroke();
      c.restore(); crateBox(c, x, y, 90, false); return; }
    // landed: dust burst
    const du = T - LAND; if (du < 1.6) for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, u = eoc(du / 1.6), x = CR.x + cos(a) * (60 + 220 * u), y = CR.y + sin(a) * (30 + 90 * u) - 20 * u;
      c.fillStyle = `rgba(240,220,170,${.75 * (1 - du / 1.6)})`; c.beginPath(); c.arc(x, y, 26 + 40 * u, 0, TAU); c.fill(); }
    crateBox(c, CR.x, CR.y + 4, 90, open); }
  // the found-item icon: a flash + a glowing ROCKET LAUNCHER badge over GB for 1.8 s
  function rocketIcon(c, x, y, T) { const u = T - OPEN; if (u < 0 || u > 2.1) return; const pop = u < .25 ? eoc(u / .25) * 1.15 : u < .4 ? lerp(1.15, 1, (u - .25) / .15) : 1, a = 1 - seg(u, 1.8, 2.1);
    if (u < .3) BART.glow(c, x, y, 600 * (1 - u / .3) + 100, '#FFFFFF', 1 - u / .3);
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(pop, pop);
    for (let i = 0; i < 16; i++) { const an = i / 16 * TAU + u * .8; c.fillStyle = `rgba(255,220,90,${.35})`; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 260, an, an + .1); c.closePath(); c.fill(); }
    BART.glow(c, 0, 0, 220, '#FFD040', .9); c.fillStyle = BART.lin(c, 0, -120, 0, 120, [[0, '#FFF4C0'], [1, '#FFB020']]); c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, 106, 0, TAU); c.stroke();
    // the launcher: a green tube, a grip, a red rocket peeking
    c.save(); c.rotate(-.35); c.lineJoin = 'round'; c.fillStyle = '#4A6A3A'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-95, -24, 175, 48, 10); c.fill(); c.stroke();
    c.fillStyle = '#3A5A2A'; c.beginPath(); c.roundRect(-110, -30, 26, 60, 6); c.fill(); c.stroke(); c.beginPath(); c.roundRect(62, -30, 26, 60, 6); c.fill(); c.stroke();
    c.fillStyle = '#2A2A30'; c.beginPath(); c.roundRect(-30, 22, 22, 46, 5); c.fill(); c.stroke(); c.beginPath(); c.roundRect(10, 22, 18, 32, 5); c.fill(); c.stroke();
    c.fillStyle = '#E8402A'; c.beginPath(); c.moveTo(88, -16); c.lineTo(120, 0); c.lineTo(88, 16); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-80, -18, 140, 8); c.restore();
    c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText('ROCKET LAUNCHER', 0, 170); c.fillStyle = '#FFE680'; c.fillText('ROCKET LAUNCHER', 0, 170);
    BART.sparkle(c, 90, -90, 22 + 6 * sin(u * 9), 1); BART.sparkle(c, -100, 60, 14, .8);
    c.restore(); }
  // ---------------- screen-space: the broadcast window, the countdown, the scoreboard, the minimap
  function windowBox(c, T, k, show, text) { if (!show) return; const { a, b } = show, inU = eoc(seg(T, a, a + .4)), outU = seg(T, b - .4, b), sl = (1 - inU) + eio(outU); if (inU <= 0 || outU >= 1) return;
    const W = 560, H = 340, X = 100 - (W + 140) * sl, Y = 60; c.save(); c.globalAlpha = 1 - outU * .5; c.__noText = X < 97;   // no letters while the window slides over the frame edge
    c.fillStyle = 'rgba(10,8,20,.45)'; c.beginPath(); c.roundRect(X + 10, Y + 12, W, H, 22); c.fill();
    c.save(); c.beginPath(); c.roundRect(X, Y, W, H, 22); c.clip();
    c.fillStyle = BART.lin(c, 0, Y, 0, Y + H, [[0, '#1A2A5A'], [.7, '#2A1A4A'], [1, '#120C24']]); c.fillRect(X, Y, W, H);
    for (const sx of [.2, .8]) { c.fillStyle = BART.lin(c, 0, Y, 0, Y + H, [[0, 'rgba(255,240,190,.35)'], [1, 'rgba(255,240,190,0)']]); c.beginPath(); c.moveTo(X + W * sx - 20, Y); c.lineTo(X + W * sx + 20, Y); c.lineTo(X + W * sx + 120 * (sx < .5 ? 1 : -1) + 60, Y + H); c.lineTo(X + W * sx + 120 * (sx < .5 ? 1 : -1) - 60, Y + H); c.closePath(); c.fill(); }
    // a palm-leaf studio backdrop + the logo screen
    c.fillStyle = 'rgba(60,180,90,.35)'; for (let i = 0; i < 7; i++) { c.save(); c.translate(X + 20 + i * 90, Y + H - 90); c.rotate(-.8 + i * .25); c.beginPath(); c.ellipse(0, -50, 16, 70, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#0A0A18'; c.beginPath(); c.roundRect(X + W - 210, Y + 40, 170, 110, 10); c.fill(); c.strokeStyle = '#5AE0FF'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#FFE680'; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LAST BALL', X + W - 125, Y + 78); c.fillText('STANDING', X + W - 125, Y + 108);
    // the desk + Earth with the mic
    const L = LINES.find(l => l.who === 'EARTH' && T >= l.s && T < l.e), mk = L ? .5 + .5 * abs(sin((T - L.s) * 15)) : 1;
    FUS.earth(c, { x: X + 210, y: Y + H - 50, r: 110, t: T, mouth: L ? 'wheeP' : 'smileT', b: { mouthK: mk }, look: [.2, .05], wink: 0 });
    c.fillStyle = BART.lin(c, 0, Y + H - 70, 0, Y + H, [[0, '#C89030'], [1, '#6A4210']]); c.fillRect(X, Y + H - 62, W, 62); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(X, Y + H - 62); c.lineTo(X + W, Y + H - 62); c.stroke();
    if (window.BT_FACES) window.BT_FACES.push({ id: 'EARTH', x: k * (X + 210), y: k * (Y + H - 160), r: k * 110, mouth: L ? 'wheeP' : 'smileT', talk: !!L });
    // the caption strip
    if (text) { c.fillStyle = 'rgba(200,20,40,.92)'; c.fillRect(X, Y + H - 56, W, 50); c.fillStyle = '#FFFFFF'; c.font = `900 ${text.length > 24 ? 25 : 28}px ${FONT}`; c.textAlign = 'left'; c.fillText(text, X + 20, Y + H - 31);
      if (window.BT_TEXT) window.BT_TEXT.push({ x: k * X, y: k * (Y + H - 56), w: k * W, h: k * 50, s: text }); }
    c.restore();
    c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.roundRect(X, Y, W, H, 22); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#FFE680'; c.stroke();
    const lv = .6 + .4 * sin(T * 6); c.fillStyle = `rgba(230,30,50,${lv})`; c.beginPath(); c.roundRect(X + 18, Y + 16, 86, 34, 8); c.fill(); c.fillStyle = '#FFFFFF'; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.fillText('● LIVE', X + 61, Y + 34);
    c.__noText = false; c.restore(); }
  function countdown(c, T) { for (const [t0, s] of [[1.4, '3'], [2.5, '2'], [3.6, '1'], [4.6, 'GO!']]) { const u = T - t0; if (u < 0 || u > .95) continue; const sc = u < .15 ? eoc(u / .15) * 1.3 : lerp(1.3, 1, seg(u, .15, .35)), a = 1 - seg(u, .7, .95);
      c.save(); c.globalAlpha = a; c.translate(1110, 300); c.scale(sc, sc); c.font = `900 ${s === 'GO!' ? 170 : 220}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.lineWidth = 26; c.strokeStyle = INK; c.strokeText(s, 0, 0); c.fillStyle = s === 'GO!' ? '#7AF05A' : '#FFE680'; c.fillText(s, 0, 0); c.restore();
      if (window.BT_TEXT) window.BT_TEXT.push({ x: 1110 - 160, y: 300 - 110, w: 320, h: 220, s }); } }
  // a flag chip (scoreboard, labels, minimap): drawn once into a small canvas and reused — not a face in the stop-list (only the heroes are)
  const CHIPC = new Map();
  function chip(c, id, x, y, r, T, grey) { const sc = Math.hypot(c.getTransform().a, c.getTransform().b) || 1, key = `${id}:${r}:${grey ? 1 : 0}:${sc.toFixed(3)}`; let E = CHIPC.get(key);
    if (!E) { const S = Math.ceil(r * 2.9 * sc), cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.setTransform(sc, 0, 0, sc, S / 2, S / 2);
      FUF.ball(g, { id, x: 0, y: r, r, t: 0, shadow: 0, look: [0, 0], brow: 'sly', mouth: grey ? 'wavyP' : MOODS[id], mouthK: 1 });
      if (grey) { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#888'; g.beginPath(); g.arc(0, 0, r * 1.04, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(60,60,70,.45)'; g.fill();
        g.strokeStyle = '#E83A3A'; g.lineWidth = r * .22; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .7, -r * .7); g.lineTo(r * .7, r * .7); g.moveTo(r * .7, -r * .7); g.lineTo(-r * .7, r * .7); g.stroke(); }
      E = { cv, S, sc }; CHIPC.set(key, E); }
    c.drawImage(E.cv, x - E.S / 2 / E.sc, y - E.S / 2 / E.sc, E.S / E.sc, E.S / E.sc); }
  function scoreboard(c, T, k) { const s = S(T), outs = IDS.filter(id => s >= outAt(id) + .6), n = IDS.length - outs.length, Y0 = 480, X = 104;
    c.save(); c.fillStyle = 'rgba(14,10,28,.62)'; c.beginPath(); c.roundRect(X - 12, Y0 - 66, 196, 66 + IDS.length * 74 + 12, 18); c.fill(); c.strokeStyle = 'rgba(255,230,160,.7)'; c.lineWidth = 3; c.stroke();
    c.font = `900 34px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = 'round'; const tx = `LEFT: ${n}`; c.strokeText(tx, X + 6, Y0 - 32); c.fillStyle = '#FFE680'; c.fillText(tx, X + 6, Y0 - 32);
    if (window.BT_TEXT) window.BT_TEXT.push({ x: k * X, y: k * (Y0 - 60), w: k * 170, h: k * 56, s: tx });
    IDS.forEach((id, i) => { const y = Y0 + 36 + i * 74, gr = s >= outAt(id) + .6; chip(c, id, X + 44, y, 30, T, gr); c.font = `900 30px ${FONT}`; c.lineWidth = 7; c.strokeText(id, X + 92, y); c.fillStyle = gr ? '#8A8A96' : '#FFFFFF'; c.fillText(id, X + 92, y);
      const h = hp(id, s); if (!gr) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(X + 92, y + 20, 70, 7); c.fillStyle = h > 50 ? '#3AD06A' : h > 25 ? '#F0C030' : '#F04A3A'; c.fillRect(X + 92, y + 20, 70 * h / 100, 7); } });
    c.restore(); }
  function minimap(c, T, k) { const W = 400, H = Math.round(W * JISL.WH / JISL.WW), X = 1920 - 96 - W, Y = 1080 - 54 - H, s = S(T), m = JISL.minimap(c, X, Y, W, H), mx = x => X + x * m.sx, my = y => Y + y * m.sy;
    c.save(); c.beginPath(); c.roundRect(X, Y, W, H, 14); c.clip();
    if (GAS_ON(T)) { const r = GR(s); c.fillStyle = 'rgba(225,180,45,.5)'; c.beginPath(); c.rect(X, Y, W, H); c.ellipse(mx(GC.x), my(GC.y), r * m.sx, r * m.sy, 0, 0, TAU, true); c.fill('evenodd'); c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.beginPath(); c.ellipse(mx(GC.x), my(GC.y), r * m.sx, r * m.sy, 0, 0, TAU); c.stroke(); }
    if (T >= PILLAR) { const pa = T < LAND ? .6 + .4 * sin(T * 9) : 1; c.save(); c.globalAlpha = pa; c.fillStyle = 'rgba(255,236,150,.85)'; if (T < LAND + 1) c.fillRect(mx(CR.x) - 4, Y, 8, my(CR.y) - Y);
      c.translate(mx(CR.x), my(CR.y)); c.fillStyle = T >= OPEN ? '#8A8A8A' : '#E8B90F'; c.strokeStyle = INK; c.lineWidth = 2.5; c.fillRect(-9, -9, 18, 18); c.strokeRect(-9, -9, 18, 18); c.restore(); }
    IDS.forEach(id => { if (s >= outAt(id) + .6) return; const p = pos(id, s); chip(c, id, mx(p.x), my(p.y) - 1, 11, T, false); });
    c.restore(); const cm = cam(T); if (T < 38 || T >= 42) { const hw = 960 / cm.z, hh = 540 / cm.z; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.strokeRect(mx(cm.x - hw), my(cm.y - hh), 2 * hw * m.sx, 2 * hh * m.sy); }
    c.font = `900 18px ${FONT}`; c.fillStyle = '#FFE680'; c.textAlign = 'right'; c.strokeStyle = INK; c.lineWidth = 5; c.strokeText('ISLAND', X + W - 10, Y - 14); c.fillText('ISLAND', X + W - 10, Y - 14); }
  // ---------------- the world frame for a camera
  function world(c, T, k, cm, only) { const s = S(T), actors = [];
    for (const id of IDS) { if (only && !only.includes(id)) continue; const p = pos(id, s); actors.push({ y: p.y, draw: g => hero(g, id, T, { p }) }); }
    if (T >= PILLAR && T < 38) actors.push({ y: CR.y + 1, draw: g => crate(g, T) });
    if (T >= OPEN && T < 38) { const g = pos('GB', s); actors.push({ y: 1e9, draw: q => rocketIcon(q, g.x, g.y - R * 2 - 230, T) }); }
    if (T >= 25 && T < 30.2) actors.push({ y: 1e9 - 1, draw: g => plane(g, T) });
    actors.push({ y: -1e9, draw: g => gasDraw(g, T, cm) });   // 17.12: under the heroes — a hero in the gas stays clearly visible (green contour)
    JISL.draw(c, cm, s, k, actors); }
  // ---------------- the split (38–42): left ID shakes a palm (coconuts → a coconut icon), right KR throws a stone (hits the target)
  const SPL = 38, SPLE = 42, IDP = { x: 3480, y: 3890 }, KRP = { x: 3700, y: 2420 }, TGT = { x: 4100, y: 2330 };
  function split(c, T, k) { const u = T - SPL, slide = eoc(seg(u, 0, .35)) * (1 - eio(seg(T, SPLE - .35, SPLE))), d = 140;
    const half = (side, fn) => { c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.beginPath(); if (side < 0) { c.moveTo(0, 0); c.lineTo(960 + d, 0); c.lineTo(960 - d, 1080); c.lineTo(0, 1080); } else { c.moveTo(960 + d, 0); c.lineTo(1920, 0); c.lineTo(1920, 1080); c.lineTo(960 - d, 1080); } c.closePath(); c.clip(); fn(); c.restore(); };
    half(-1, () => { const cm = { x: IDP.x + 230, y: IDP.y - 200, z: 1.9 }; const shake = u > .3 && u < 2.6;
      const palmA = { y: IDP.y - 30, draw: g => bigPalm(g, IDP.x + 90, IDP.y - 30, T, shake ? .22 * sin(u * 26) : .02 * sin(T * 1.2), u) };
      const idA = { y: IDP.y, draw: g => hero(g, 'ID', T, { p: { x: IDP.x - 20 + (shake ? 8 * sin(u * 26) : 0), y: IDP.y + 10, dir: 1, mv: 0 }, look: [.4, -.5], brow: 'up', mouth: shake ? 'tightT' : 'smileT' }) };
      JISL.draw(c, cm, T, k, [palmA, idA, { y: 1e9, draw: g => coconutIcon(g, IDP.x - 70, IDP.y - 330, u) }]); });
    half(1, () => { const cm = { x: KRP.x - 190 / 1.5, y: KRP.y - 140, z: 1.5 };
      const krA = { y: KRP.y, draw: g => hero(g, 'KR', T, { p: { x: KRP.x, y: KRP.y, dir: 1, mv: 0, act: u > .7 && u < 1.1 ? 'lunge' : null }, look: [.9, -.1], brow: 'angry', mouth: u > .7 && u < 1.15 ? 'laughP' : 'smugP', props: [stoneHand(u)] }) };
      JISL.draw(c, cm, T, k, [krA, { y: TGT.y, draw: g => target(g, u) }, { y: 1e9, draw: g => stone(g, u) }]); });
    // the divider + the labels
    c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = 'butt'; c.strokeStyle = INK; c.lineWidth = 22; c.beginPath(); c.moveTo(960 + d, -10); c.lineTo(960 - d, 1090); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 12; c.stroke();
    for (const [id, x, y] of [['ID', 110, 960], ['KR', 1650, 110]]) { c.fillStyle = 'rgba(14,10,28,.7)'; c.beginPath(); c.roundRect(x - 10, y - 36, 170, 72, 16); c.fill(); chip(c, id, x + 32, y, 26, T, false); c.font = `900 34px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText(id, x + 72, y); }
    c.restore(); }
  function bigPalm(c, x, y, T, sway, u) { const h = 380, tx = x + sway * h + 30, ty = y - h; c.save(); c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = 34; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - h * .55, tx, ty); c.stroke(); c.strokeStyle = '#9A7448'; c.lineWidth = 24; c.stroke(); c.strokeStyle = 'rgba(80,50,20,.6)'; c.setLineDash([8, 14]); c.stroke(); c.setLineDash([]);
    for (let j = 0; j < 9; j++) { const a = j / 9 * TAU + .3 + .25 * sin(T * 1.4 + j) + sway * 2, L = 200, ex = tx + cos(a) * L, ey = ty + sin(a) * L * .7 + 30; c.fillStyle = j % 2 ? '#2E8A34' : '#46A83A'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + cos(a - .35) * L * .6, ty + sin(a - .35) * L * .45 - 30, ex, ey); c.quadraticCurveTo(tx + cos(a + .35) * L * .6, ty + sin(a + .35) * L * .45 - 10, tx, ty); c.fill(); c.strokeStyle = INK; c.stroke(); }
    // coconuts: 3 in the crown, they fall one by one onto the sand
    for (let i = 0; i < 3; i++) { const t0 = .6 + i * .35, f = u - t0, fx = tx + (i - 1) * 26, fy = ty + 30; let X = fx, Y = fy;
      if (f > 0) { const g = Math.min(f, 1.2) / 1.2; X = fx + (i - 1) * 60 * g + (f > 1.2 ? (i - 1) * 40 * seg(f, 1.2, 1.65) : 0); Y = fy + (y + 40 + i * 14 - fy) * g * g; if (f > 1.2) Y = y + 40 + i * 14 - 40 * abs(sin(seg(f, 1.2, 1.65) * Math.PI)) * (1 - seg(f, 1.2, 1.65)); }
      c.fillStyle = '#6A4A1E'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, 22, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#3A2A10'; for (const q of [-.5, .5, 0]) { c.beginPath(); c.arc(X + q * 9, Y - 6 + abs(q) * 6, 3, 0, TAU); c.fill(); } }
    c.restore(); }
  function coconutIcon(c, x, y, u) { const k = seg(u, 1.85, 2.15), a = 1 - seg(u, 3.6, 3.9); if (k <= 0 || a <= 0) return; const pop = u < 2.15 ? eoc(k) * 1.12 : lerp(1.12, 1, seg(u, 2.15, 2.3));
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(pop, pop); BART.glow(c, 0, 0, 160, '#FFE680', .7); c.fillStyle = '#FFF4D0'; c.beginPath(); c.arc(0, 0, 80, 0, TAU); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#7A5226'; c.beginPath(); c.arc(-6, 6, 48, 0, TAU); c.fill(); c.lineWidth = 5; c.stroke(); c.fillStyle = '#F8F4E8'; c.beginPath(); c.arc(-6, 6, 30, Math.PI * 1.1, Math.PI * 1.9); c.lineTo(-6, 6); c.closePath(); c.fill(); c.fillStyle = '#3A2A10'; for (const q of [-1, 0, 1]) { c.beginPath(); c.arc(-6 + q * 13, 24 - abs(q) * 5, 5, 0, TAU); c.fill(); }
    c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 8; c.strokeText('+3', 58, -58); c.fillStyle = '#7AF05A'; c.fillText('+3', 58, -58); BART.sparkle(c, -60, -60, 14, 1); c.restore(); }
  const STONE = u => { const f = seg(u, 1.0, 1.85), x = lerp(KRP.x + 70, TGT.x, f), y = lerp(KRP.y - 120, TGT.y - 90, f) - 230 * sin(Math.PI * f); return { x, y, f }; };
  function stoneHand(u) { return (c, r) => { if (u > 1) return; const a = u < .7 ? -1.2 * seg(u, .2, .7) : lerp(-1.2, 1.2, seg(u, .7, 1)); c.save(); c.rotate(a); FUF.glove(c, .9 * r, 0, 1.15 * r, -.2 * r, .42 * r, .3, 'fist'); c.fillStyle = '#8A8A90'; c.strokeStyle = INK; c.lineWidth = r * .05; c.beginPath(); c.ellipse(1.25 * r, -.36 * r, r * .16, r * .13, .4, 0, TAU); c.fill(); c.stroke(); c.restore(); }; }
  function stone(c, u) { const s = STONE(u); if (s.f <= 0 || s.f >= 1) return; c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 1; i < 6; i++) { const q = STONE(u - i * .03); c.beginPath(); c.arc(q.x, q.y, 14 - i * 2, 0, TAU); c.fill(); }
    c.fillStyle = '#8A8A90'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(s.x, s.y, 18, 14, u * 9, 0, TAU); c.fill(); c.stroke(); }
  function target(c, u) { const hit = u - 1.85, x = TGT.x, y = TGT.y; c.fillStyle = '#7A7A82'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y - 30, 70, 40, 0, 0, TAU); c.fill(); c.stroke();
    if (hit < 0) { c.fillStyle = '#6A4A1E'; c.beginPath(); c.arc(x, y - 92, 26, 0, TAU); c.fill(); c.stroke(); return; }
    const f = Math.min(hit, 1.2); for (const sd of [-1, 1]) { c.fillStyle = '#6A4A1E'; c.beginPath(); c.arc(x + sd * 120 * f, y - 92 - 200 * f + 260 * f * f, 20, sd < 0 ? Math.PI * .5 : -Math.PI * .5, sd < 0 ? Math.PI * 1.5 : Math.PI * .5); c.fill(); c.stroke(); c.fillStyle = '#F8F4E8'; c.beginPath(); c.arc(x + sd * 120 * f, y - 92 - 200 * f + 260 * f * f, 14, sd < 0 ? Math.PI * .5 : -Math.PI * .5, sd < 0 ? Math.PI * 1.5 : Math.PI * .5); c.fill(); }
    if (hit < .4) { BART.glow(c, x, y - 92, 120, '#FFFFFF', 1 - hit / .4); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.strokeStyle = '#FFE680'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + cos(a) * 40, y - 92 + sin(a) * 40); c.lineTo(x + cos(a) * (60 + 120 * hit), y - 92 + sin(a) * (60 + 120 * hit)); c.stroke(); } } }
  // ---------------- the frame
  function draw(c, T, k, o = {}) { c.setTransform(1, 0, 0, 1, 0, 0);
    tlText(c); if (window.TL && TL.cam) TL.cam(T >= SPL && T < SPLE ? 1.5 : cam(T).z);
    if (T >= SPL && T < SPLE) split(c, T, k);   // the two halves cover the whole frame
    else world(c, T, k, cam(T));
    c.save(); c.setTransform(k, 0, 0, k, 0, 0);
    // gas: a green vignette on the screen while the hero in focus is in the gas
    if (GAS_ON(T)) { const a = .2 * sm(seg(T, 42, 43)); const g = c.createRadialGradient(960, 540, 380, 960, 540, 1150); g.addColorStop(0, 'rgba(170,130,20,0)'); g.addColorStop(1, `rgba(140,105,15,${a})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); }
    if (T < 5) countdown(c, T);
    windowBox(c, T, k, T < 5.2 ? { a: -1, b: 5.0 } : T >= 42 && T < 45 ? { a: 42, b: 44.9 } : null, T < 5.2 ? 'Welcome to Last Ball Standing!' : 'Attention! The gas is moving!');
    if (T >= 8 && T < 10.3) { const a = sm(seg(T, 8, 8.3)) * (1 - sm(seg(T, 10, 10.3))); c.save(); c.globalAlpha = a; c.font = `900 70px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = INK; c.strokeText('THE ISLAND', 960, 104); c.fillStyle = '#FFE680'; c.fillText('THE ISLAND', 960, 104); c.restore();
      if (window.BT_TEXT) window.BT_TEXT.push({ x: k * 700, y: k * 50, w: k * 520, h: k * 80, s: 'THE ISLAND' }); }
    if (!(T >= SPL && T < SPLE)) { scoreboard(c, T, k); minimap(c, T, k); }
    c.restore(); }
  // every fillText on the output canvas → TL.text (its box in the current transform), for stop-list p.5
  function tlText(c) { if (c.__tl || !window.TL || !TL.text) return; c.__tl = 1; const ft = c.fillText, st = c.strokeText; c.strokeText = function (...a) { if (!this.__noText) return st.apply(this, a); };
    c.fillText = function (s, x, y, mw) { if (this.__noText) return; const w = this.measureText(s).width, h = +((/(\d+(?:\.\d+)?)px/.exec(this.font) || [0, 20])[1]), al = this.textAlign, bl = this.textBaseline;
      const x0 = al === 'center' ? x - w / 2 : al === 'right' || al === 'end' ? x - w : x, y0 = bl === 'middle' ? y - h / 2 : bl === 'top' ? y : bl === 'bottom' ? y - h : y - h * .8;
      if (String(s).trim() && !this.__noTL) TL.text(this, s, x0, y0, x0 + w, y0 + h); return ft.call(this, s, x, y, ...(mw != null ? [mw] : [])); }; }
  // the stop-list meta (TL) + the length for the renderer
  function setData() { const RV = V(RU_OUT);
    const actions = [{ start: DROP, end: LAND, name: 'crate fall (parachute)' }, { start: RV, end: RV + 2.4, name: 'RU knocked out by the gas' }, { start: SPL + 1.0, end: SPL + 1.85, name: 'KR stone throw' },
      ...[0, 1, 2].map(i => ({ start: SPL + .6 + i * .35, end: SPL + 1.8 + i * .35, name: `coconut ${i + 1} fall` })), { start: LAND + .3, end: LAND + 1.15, name: 'ES cape dodge' }, { start: OPEN, end: OPEN + 1.8, name: 'rocket launcher found' }];
    const events = [[.6, 'window'], [1.4, 'countdown'], [4.6, 'GO'], [5.2, 'fly-over'], [10.1, 'back to the temple'], [13, 'jump off the pedestals'], [15.5, 'RU–KE clash'], [19, 'KE dodges'], [22, 'RU lunge'],
      [24.3, 'flight to the beach'], [25, 'plane'], [PILLAR, 'light pillar'], [DROP, 'crate drops'], [LAND, 'crate lands'], [OPEN, 'crate opens'], [SPL, 'split screen'], [SPL + 1.85, 'stone hits'],
      [42, 'gas moves'], [44.7, 'RU in the gas'], [45.2, 'KE in the gas'], [48.5, 'KE out, poisoned'], [RV, 'RU out'], [52.2, 'camera back to KE']].map(([t, name]) => ({ t, name }));
    if (window.TL && TL.setMeta) TL.setMeta({ end: LEN, cuts: [], scenes: [], firstEvent: .6, title: { present: true, required: false }, actions, effects: [], events, mustSee: [],
      speech: LINES.map(l => ({ who: l.who === 'EARTH' ? 'EARTH' : l.who, start: l.s, end: l.e, text: l.text })), dead: [{ id: 'RU', t: RV }] });
    return LEN; }
  // positions for jungle_gas_check.mjs: every frame (fps) — scene time, the gas circle, each hero's place, HP, out
  function positions(fps = 30) { const F = []; for (let i = 0; i <= LEN * fps; i++) { const T = i / fps, s = S(T);
      F.push({ T: +T.toFixed(4), s: +s.toFixed(4), gas: GAS_ON(s) ? { x: GC.x, y: GC.y, r: +GR(s).toFixed(2) } : null, h: Object.fromEntries(IDS.map(id => { const p = pos(id, s); return [id, { x: +p.x.toFixed(1), y: +p.y.toFixed(1), hp: +hp(id, s).toFixed(3), out: s >= outAt(id) }]; })) }); }
    return { fps, len: LEN, dps: 8, frames: F }; }
  return { draw, setData, positions, cam, pos, hp, LINES, LEN, S, V, GR, GC, CR, RU_OUT };
})();
