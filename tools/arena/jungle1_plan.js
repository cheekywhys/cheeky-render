// tools/arena/jungle1_plan.js — J1PLAN: the choreography of long_jungle_1 «LAST BALL STANDING» (STORYBOARD_long_jungle_1.md) for scene_jungle1.js.
// Times are written in the BASE timeline (s, before the breathing inserts INS) and pass through W(): W adds the inserts, so a section can be
// given a few seconds without retyping everything after it. Lines are spaced so no pause without a voice is longer than ~7.5 s (LONG_RULES ИГРА).
// Dangers (16.12): every danger on the map is in P.HAZ (+ the island's own JISL.HAZ); who it catches is in P.TRAP → tools/arena/hazard_check.mjs.
window.J1PLAN = api => {
  const { TAU, PI, sin, cos, abs, hyp, cl, lerp, seg, sm, eoc, eio, R, IDS, GC, JISL, pos, outAt, hp } = api;
  const J = window.JART, A = window.J1A;
  // ---------------- the breathing inserts [base s, +seconds] — only inside short gaps between lines
  const INS = [[48.5, 2.9], [55, 3], [71, 3], [102, 3], [121, 3], [162, 3], [200.5, 3], [217, 2], [247, 3], [276, 2], [343, 2], [418.5, 2.5], [465, 1]];
  const W = s => s + INS.reduce((m, [a, d]) => m + (s > a ? d : 0), 0), w = W;
  const P = { SLOW: [], PED: {}, TRACK: {}, ACT: [], HIT: [], OUT: {}, POISON: {}, COUGH_POISON: true, SHOT: [], SHAKE: [], GAS: [], GAS_T0: 0, END: 0, LT: {},
    FX: [], SCREEN: [], WIN: [], STRIKE: [], TITLES: [], MARKS: [], SPLIT: [], EV: [], ACTIONS: [], NOHUD: [], HAZ: [], TRAP: [], SFX: [], MUSIC: [], LOW: [] };
  // ---------------- pedestals
  Object.assign(P.PED, { DE: 0, NL: 1, MN: 2, CO: 3, IE: 4, GR: 5, TR: 6, ZA: 7, ES: 8, KE: 9, GB: 10, RU: 11, KR: 12, CN: 13, ID: 14, CH: 15, CU: 16, PL: 17, MA: 18, SA: 19, VN: 20, PH: 21, PT: 22, PE: 23 });
  // ---------------- helpers (all times base → W)
  const tr = (id, keys) => { const H = P.DROP && P.DROP.H[id]; P.TRACK[id] = [H ? [H.tl, H.x, H.y] : [w(26.6), null, null, { ped: 1 }], ...keys.map(([s, x, y, o]) => [w(s), x, y, o])]; };   // stage 4: a track starts at the hero's touch-down
  const act = (id, s0, s1, kind, o = {}) => P.ACT.push([id, w(s0), w(s1), kind, o]);
  const hit = (id, s, d) => P.HIT.push([id, w(s), d]);
  const out = (id, s, o) => { P.OUT[id] = Object.assign({ s: w(s) }, o); };
  const fx = (a, b, y, draw) => P.FX.push({ a: w(a), b: w(b), y, draw });
  const shot = (s, spec, t = 'step') => P.SHOT.push([w(s), spec, t]);
  const ev = (s, n) => P.EV.push([w(s), n]);
  const sfx = (s, n, db = 0) => P.SFX.push([w(s), n, db]);
  const line = (id, s) => { P.LT[id] = w(s); };
  const pop = (s, key, id, d = 1.8, lift = 0, dx = 0) => fx(s, s + d, 1e9, (g, q, u) => { const p = pos(id, q); A.pop(g, key, p.x + dx, p.y - (p.air || 0) - 265 - lift, u); });   /* lift (19.12): the badge + its label higher, off the face / the HUD icons */
  const holdP = (id, s0, s1, key, o = {}) => act(id, s0, s1, 'prop', { draw: () => A.hold(A.glyph(key), o) });
  const PE_D = 3050, PE_A = -.198, PEC = { x: GC.x + PE_D * cos(PE_A), y: GC.y + PE_D * sin(PE_A) };   // the cave dead end, on the 3000-circle's outside
  const C2 = { x: GC.x + 1650 * cos(.35), y: GC.y + 1650 * sin(.35) };                                   // crate 2, near the 2100 → 1300 edge
  const BAT = c => { c.save(); c.rotate(-.3); c.fillStyle = '#C8904A'; c.strokeStyle = '#1A1428'; c.lineWidth = 8; c.beginPath(); c.moveTo(-14, 40); c.lineTo(-30, -230); c.quadraticCurveTo(0, -270, 30, -230); c.lineTo(14, 40); c.closePath(); c.fill(); c.stroke(); c.restore(); };
  const PILE = { x: 5720, y: 3380 }, SAND = { x: 2650, y: 4350 }, SNARE = { x: 2950, y: 4120 }, CROC = { x: 6800, y: 2330 }, BR0 = { x: 6810, y: 2480 }, BR1 = { x: 6690, y: 2240 };
  const CR1 = { x: 9150, y: 4560 }, PALM_ZA = { x: 9330, y: 4470 }, PALM_ID = { x: 8330, y: 4060 }, JAG = { x: 5150, y: 4750 };

  // ======================= TIME TABLE of the lines (base s) =======================
  Object.entries({
    J1_E_welcome: .6, J1_E_24: 3.2, J1_E_pick: 8.2, J1_GB_weather: 10.4, J1_RU_bears: 11.6, J1_KR_back: 14.0, J1_CN_notlong: 16.4, J1_E_huge: 18.4, J1_E_coming: 21.4, J1_E_go: 26.6,
    J1_KE_tooslow: 29.95, J1_CH_blade: 31.0, J1_E_swiss: 35.4, J1_CU_homerun: 41.6, J1_TR_strike: 44.6, J1_PL_charge: 50.2, J1_GR_shield: 51.8, J1_MA_walk: 57.0, J1_RU_faster: 60.4,
    J1_E_three: 62.6, J1_ID_mine: 67.6, J1_IE_lucky: 73.0, J1_SA_buy: 75.4, J1_IE_sale: 76.8, J1_CN_boom: 81.0, J1_VN_closer: 84.8, J1_MN_easy: 90.0, J1_MN_noteasy: 95.0, J1_E_bites: 98.4,
    J1_CO_watch: 104.3, J1_CO_kitty: 112.4, J1_PH_jump: 118.0, J1_E_drop: 123.0, J1_PT_sea: 129.0, J1_ZA_tackle: 133.4, J1_PT_ugh: 134.3, J1_ES_ole1: 139.0, J1_GB_tea: 146.4, J1_ES_mybox: 149.6,
    J1_GB_was: 151.2, J1_ID_coco: 157.4, J1_E_gas: 164.0, J1_E_circle: 168.4, J1_RU_worse: 172.6, J1_KE_run: 175.8, J1_NL_second: 178.0, J1_NL_easy: 183.4, J1_NL_bike: 186.6, J1_E_croc: 188.6,
    J1_KE_cough: 191.4, J1_SA_help: 197.0, J1_TR_gold: 202.0, J1_SA_hey: 205.2, J1_IE_again: 213.0, J1_E_awake: 220.0, J1_IE_yours: 225.6, J1_E_luck: 229.4, J1_GR_sparta: 233.0, J1_CN_rock: 243.0,
    J1_DE_two: 249.0, J1_DE_eng: 255.0, J1_PH_surprise: 262.4, J1_KE_toofast: 264.4, J1_CN_comes: 272.6, J1_KE_better: 279.0, J1_TR_truce: 287.0, J1_RU_truce: 288.2, J1_KR_team: 289.4,
    J1_KR_bees: 297.6, J1_TR_share: 304.8, J1_RU_no: 306.9, J1_KR_traitor: 310.2, J1_E_betray: 311.6, J1_RU_share: 314.4, J1_PE_wrong: 316.6, J1_E_peru: 321.6, J1_DE_notnow: 325.0, J1_E_fuel: 333.0,
    J1_CN_nine: 338.0, J1_ES_nobox: 339.2, J1_GB_pity: 341.0, J1_E_last: 346.0, J1_ES_mine: 352.0, J1_ES_ole2: 357.0, J1_KR_def: 365.2, J1_E_fallen: 371.0, J1_GB_nice: 378.0, J1_ID_thanks: 385.9,
    J1_E_charge: 387.0, J1_CN_kungfu: 394.0, J1_KE_way: 401.0, J1_GB_after: 402.4, J1_E_threeleft: 405.0, J1_ID_light: 413.0, J1_RU_fair: 415.0, J1_GB_chap: 421.0, J1_ID_fight: 423.4,
    J1_E_lure: 431.0, J1_GB_cup: 438.0, J1_GB_jolly: 445.0, J1_ID_finally: 454.0, J1_E_champ: 460.0 }).forEach(([id, s]) => line(id, s));

  // ======================= THE GAS (honest: 8 %/s outside the circle) =======================
  P.GAS_T0 = w(165);
  P.GAS = [[165, 6600], [205, 5000], [233, 5000], [263, 3700], [291, 3700], [319, 3000], [327, 3000], [360, 2100], [372, 2100], [402, 1300], [412, 1300], [437, 800], [447, 800], [470, 380], [478, 300]].map(([s, r]) => [w(s), r]);
  P.END = w(472);

  // ======================= DANGERS on the map (P.HAZ, scene time) + who they catch (P.TRAP) =======================
  P.HAZ.push({ id: 'sand1', kind: 'quicksand', circle: [SAND.x, SAND.y, 100] },
    { id: 'snare1', kind: 'snare', circle: [SNARE.x, SNARE.y, 50], on: [[w(85), w(92)]] },
    { id: 'croc1', kind: 'croc', circle: [CROC.x, CROC.y, 55], safe: [{ path: [[BR0.x, BR0.y], [BR1.x, BR1.y]], w: 34 }, { path: [[6640, 2450], [7150, 2090]], w: 40 }] });   /* + the island's own log crossing the river (the heroes' route walks it) */   /* the log bridge over the croc is a safe crossing (hazard_check: safe) */
  P.TRAP.push(['MN', 'snare1', w(91.8)], ['NL', 'croc1', w(184.7)], ['SA', 'sand1', w(191.0)]);
  // the dangers drawn on the map: the quicksand (always), the swamp snare (laid 85, sprung 92), the croc lurking beside the log bridge (always)
  fx(0, 999, SAND.y - 5, (g, s) => { if (s < w(192.7) || s > w(210)) J.quicksand(g, SAND.x, SAND.y, R, s); });
  fx(0, 999, BR0.y - 300, (g, s) => A.log(g, BR1.x, BR1.y, BR0.x, BR0.y, 46, s));
  fx(0, 999, CROC.y + 20, (g, s) => { if (s < w(184.7) || s > w(186.6)) J.croc(g, CROC.x + 20, CROC.y + 10, 34, { pose: 'lurk', t: s, h: -.4 }); });

  // ======================= 0:00 INTRO — stage 4 (rework 18.12): the AIR-DROP instead of the pedestals =======================
  //   0–22.8 the 24 sit in the open hold of the cargo plane flying east over the north of the island (900 px up); 22.8–26.6 it turns over the east
  //   coast (a U-turn, the ramp opens 23.4); 26.6 GO: it flies WEST across the whole island (800 → 1900 px/s) and the groups jump over their zones,
  //   each crate just before its group. Drop №2 (owner 18.12): 1 four (BEACH) + 3 threes (BAMBOO, TEMPLE, BRIDGE) + 3 pairs (CAVES, WATERFALL,
  //   RIVER MOUTH) + 5 singles (VN, CO forest; MN, GB, IE) — the plane ×3.6, the balls in the hold ×0.72, the flag wing opens 0.3 s after the exit.
  const GO = 26.6, ALT = 900, PK = 3.6, XG = 7541, YG = 3450, RT = 600, TA = .403;
  // the plane: ground point + heading h (0 = east). Straight east (200 px/s) → the U-turn (22.8–26.6, R 600) → straight west, accelerating
  const PLA = s => { const t0 = w(22.8), t1 = w(GO);
    if (s < t0) return { x: XG + 200 * (s - t0), y: YG - 2 * RT, h: 0 };
    if (s < t1) { const u = (s - t0) / (t1 - t0), f = -PI / 2 + PI * (TA * u + (1 - TA) * u * u); return { x: XG + RT * cos(f), y: YG - RT + RT * sin(f), h: f + PI / 2 }; }
    const t = s - t1; return { x: XG - 800 * t - 120 * t * t, y: YG, h: PI }; };
  const LOC = (s, ox, oy) => { const p = PLA(s), c = cos(p.h), n = sin(p.h); return { x: p.x + ox * c - oy * n, y: p.y + ox * n + oy * c, h: p.h }; };
  // the zones (ground points, checked on the walk grid 18.12); groups jump in this order (the plane passes them east → west)
  const GROUPS = [
    { z: 'beach', ids: ['KE', 'CH', 'ZA', 'PT'], at: { KE: [8600, 4620], CH: [8760, 4300], ZA: [8420, 4380], PT: [9000, 4560] }, tl: { KE: 29.8, CH: 30.25, ZA: 30.4, PT: 30.65 } },
    { z: 'mouth', ids: ['ID', 'PH'], at: { ID: [8250, 3420], PH: [8500, 3580] } },
    { z: 'caves', ids: ['CN', 'ES'], at: { CN: [7380, 1860], ES: [7780, 1820] } },
    { z: 'south', ids: ['GB'], at: { GB: [7300, 4550] } },
    { z: 'bridge', ids: ['PL', 'GR', 'NL'], at: { PL: [6350, 2650], GR: [6594, 2554], NL: [6460, 2800] } },
    { z: 'glade', ids: ['IE'], at: { IE: [6440, 3330] } },
    { z: 'forest', ids: ['CO'], at: { CO: [5900, 4400] } },
    { z: 'bamboo', ids: ['TR', 'CU', 'SA'], at: { TR: [4850, 4620], CU: [5160, 4600], SA: [5000, 4860] } },
    { z: 'temple', ids: ['RU', 'KR', 'MA'], at: { RU: [4980, 3060], KR: [4560, 3140], MA: [4480, 3330] } },
    { z: 'falls', ids: ['DE', 'PE'], at: { DE: [4150, 2200], PE: [4380, 2280] } },
    { z: 'swamp', ids: ['VN'], at: { VN: [3300, 4000] } },
    { z: 'hills', ids: ['MN'], at: { MN: [3200, 3200] } }];
  P.DROP = { GO: w(GO), ALT, K: PK, V: 1500, RAMP: -1440, HOLD: -1080, SC: .72, TF: .3, at: PLA, loc: LOC, H: {} };
  // the exit moment: the ramp end passes 300 px east of the group's mean x (rampX(t) = XG − RAMP… solved), then one every 0.16 s; ≥ 0.11 s after the previous
  const tAt = X => { const c = XG + 1440 - X; return c <= 0 ? 0 : (-800 + Math.sqrt(640000 + 480 * c)) / 240; };
  let last = w(26.7) - .16, k = 0;
  for (const G of GROUPS) { const mx = G.ids.reduce((m, id) => m + G.at[id][0], 0) / G.ids.length; const gap = q => Math.max(.14, 270 / (800 + 240 * Math.max(0, q - w(GO)))); let te = Math.max(w(GO) + tAt(mx + 300), last + gap(last));
    [...G.ids].sort((a, b) => G.at[b][0] - G.at[a][0]).forEach((id, j) => { if (j) te += gap(te);   /* drop №2: the eastern target jumps first, one plane-gap (~330 px) apart — the canopies do not stack */ const m = k >> 1, ox = -800 + m * 105, oy = k & 1 ? 46 : -46, [x, y] = G.at[id], E = LOC(te, P.DROP.RAMP, oy), d = hyp(x - E.x, y - E.y);
      const tl = G.tl && G.tl[id] ? w(G.tl[id]) : te + cl(2.3 + d / 2000, 2.3, 3.4); P.DROP.H[id] = { ox, oy, te, st: te - (ox - P.DROP.RAMP) / P.DROP.V, tl, x, y, chute: true, zone: G.z }; k++; }); last = te; }
  const JS = window.JST, cBox = (g, ...a) => { const n = g.__noTL; g.__noTL = 1; A.crateBox(g, ...a); g.__noTL = n; };   // the «SUPPLY» stencil is art, not a caption
  // the supply crates by zones: on board at (ox, oy), slide out just before their group, fall under an orange canopy (3.6 s), land at (x, y); open = who opens it
  const CRATES = [{ x: 8620, y: 4440, ox: -1000, oy: -46, te: w(26.55), D: 2.6, open: 31.2, fade: 63.4 },                 // BEACH — ZA (the rugby ball)
    { x: 5010, y: 4690, ox: -1000, oy: 46, te: P.DROP.H.TR.te - .2, open: 33.9, fade: 63.4 },                      // BAMBOO — CU (the bat)
    { x: 6300, y: 3190, ox: -900, oy: -46, te: P.DROP.H.IE.te - .2, open: 72.4, fade: 76.6 },                      // GLADE — IE (the clover)
    { x: 8200, y: 3600, ox: -900, oy: 46, te: P.DROP.H.ID.te - .2, open: 66.9, fade: 70.6 }];                      // RIVER MOUTH — ID («Mine. Bye!»)
  CRATES.forEach(C => { C.t0 = C.te - .34; C.tl = C.te + (C.D || 3.6); C.v = (C.ox - P.DROP.RAMP) / .34; });
  const crateAt = (C, s) => { if (s < C.te) { const ox = Math.max(P.DROP.RAMP, C.ox - C.v * Math.max(0, s - C.t0)), L = LOC(s, ox, C.oy); return { x: L.x, y: L.y + 45, air: ALT, open: 0 }; }
    const E = LOC(C.te, P.DROP.RAMP, C.oy), ex = E.x, ey = E.y + 45, ff = s - C.te, D = C.tl - C.te, uh = 1 - (1 - cl(ff / D)) ** 2;
    const air = ff < .3 ? ALT - 80 * (ff / .3) * (ff / .3) : (ALT - 80) * (1 - cl((ff - .3) / (D - .3))); return { x: lerp(ex, C.x, uh), y: lerp(ey, C.y, uh), air, open: cl((ff - .3) / .45) }; };
  // the plane (top layer: over the crowns): its shadow, the C-130 turned to its heading with the ramp, the open hold (floor, rollers, ribs), the crates on board
  const rampU = s => sm(seg(s, w(23.4), w(24.4))) * (1 - sm(seg(s, w(32), w(33))));
  fx(0, 46, s => 2e8 + YG - 3000, (g, s) => { const G = PLA(s), X = G.x, Y = G.y - ALT;
    g.save(); g.translate(X + 330, G.y + 160); g.rotate(G.h); g.globalAlpha = .2; g.fillStyle = '#0A1A10'; JS.c130(g, PK, s, { shadow: 1 }); g.restore();
    g.save(); g.translate(X, Y); g.rotate(G.h); JS.c130(g, PK, s, { ramp: rampU(s) });
    g.lineJoin = 'round'; g.fillStyle = '#262B24'; g.beginPath(); g.roundRect(-1080, -112, 1740, 224, 28); g.fill();
    g.fillStyle = '#3A4036'; g.beginPath(); g.roundRect(-1070, -88, 1720, 176, 20); g.fill();
    g.fillStyle = '#55604E'; for (let x0 = -1050; x0 < 640; x0 += 40) for (const y0 of [-66, -22, 22, 66]) g.fillRect(x0, y0 - 4, 24, 8);   // the floor rollers
    g.strokeStyle = 'rgba(15,18,14,.8)'; g.lineWidth = 4; for (let x0 = -1020; x0 < 660; x0 += 120) { g.beginPath(); g.moveTo(x0, -112); g.lineTo(x0, -92); g.moveTo(x0, 112); g.lineTo(x0, 92); g.stroke(); }
    g.fillStyle = '#E8B90F'; g.fillRect(-1070, -3, 1720, 6);
    g.strokeStyle = '#1A1428'; g.lineWidth = 6; g.beginPath(); g.roundRect(-1080, -112, 1740, 224, 28); g.stroke(); g.strokeStyle = 'rgba(230,236,220,.5)'; g.lineWidth = 3; g.beginPath(); g.roundRect(-1075, -107, 1730, 214, 24); g.stroke();
    g.restore();
    for (const C of CRATES) if (s < C.te) { const q = crateAt(C, s); cBox(g, q.x, q.y - q.air, 90, false); } });
  // the crates in the air (top layer), the light pillars at the zones (A.crate draws only the pillar: DROP 1e9), on the ground (dust, lid, fade)
  CRATES.forEach((C, i) => {
    fx(C.te - .01, C.tl, s => 2e8 + crateAt(C, s).y - 5, (g, s) => { const q = crateAt(C, s), X = q.x, Y = q.y - q.air, k = .25 + .75 * q.open;
      g.save(); g.globalAlpha = .12 + .3 * (1 - q.air / ALT); g.fillStyle = '#10180C'; g.beginPath(); g.ellipse(q.x + q.air * .3, q.y + 6, 70, 26, 0, 0, TAU); g.fill(); g.restore();
      if (q.open > 0) { g.save(); g.translate(X, Y - 90); g.rotate(.06 * sin(s * 3 + i)); JS.chute(g, 0, -115 * k, 143 * k, 110 * k, ['#E8641A', '#F4F0E8'], s + i, [[-42, 0], [42, 0]], 12); g.restore(); }
      cBox(g, X, Y, 90, false); });
    fx(24.8, C.tl + 1.4, 2e8 - 1, (g, s) => A.crate(g, s, { x: C.x, y: C.y, PILLAR: w(24.8), DROP: 1e9, LAND: C.tl }));
    fx(C.tl, C.fade + .6, C.y, (g, s) => { const du = s - C.tl, a = 1 - seg(s, w(C.fade), w(C.fade + .6)); g.save(); g.globalAlpha = a;
      if (du < 1.6) for (let k = 0; k < 18; k++) { const an = k / 18 * TAU, q = eoc(du / 1.6); g.fillStyle = `rgba(240,220,170,${.75 * (1 - du / 1.6)})`; g.beginPath(); g.arc(C.x + cos(an) * (60 + 220 * q), C.y + sin(an) * (30 + 90 * q) - 20 * q, 26 + 40 * q, 0, TAU); g.fill(); }
      cBox(g, C.x, C.y + 4, 90, s >= w(C.open)); g.restore(); });
    P.MARKS.push({ a: w(24.8), b: w(C.fade), x: C.x, y: C.y, pillar: C.tl }); });
  // after the touch-down: the wing loses its air and lies beside the ball; the landing dust; the landing points on the minimap (flag colour, blinking until the touch-down)
  for (const [id, H] of Object.entries(P.DROP.H)) { const E = LOC(H.te, P.DROP.RAMP, H.oy), sd = -Math.sign(H.x - E.x) || -1;
    fx(H.tl, H.tl + 1.6, H.y - 3, (g, s) => { const u = s - H.tl; g.save(); g.globalAlpha = 1 - seg(u, 1.0, 1.6); JS.chuteDown(g, id, H.x, H.y + 4, R, u / .55, sd, s); g.restore(); });
    fx(H.tl, H.tl + .8, H.y + 2, (g, s) => { const u = seg(s, H.tl, H.tl + .8); g.save(); for (let k = 0; k < 10; k++) { const an = PI * (k / 9), d = R * (.9 + 1.6 * eoc(u));
      g.globalAlpha = .6 * (1 - u); g.fillStyle = '#D8C49A'; g.beginPath(); g.arc(H.x - cos(an) * d, H.y + 6 - sin(an) * d * .18 - 10 * u, 10 + 16 * u, 0, TAU); g.fill(); } g.restore(); });
    P.MARKS.push({ a: w(GO), b: H.tl + 2.5, x: H.x, y: H.y, kind: 'land', col: (JS.FLAGC[id] || ['#FFFFFF'])[0], land: H.tl }); }
  P.SHAKE.push([P.DROP.H.KE.tl, .3]);
  // the broadcast window, the titles, the countdown (unchanged)
  P.WIN.push({ a: 0, b: w(10.2), text: 'WELCOME TO LAST BALL STANDING', mood: 'smileT' });
  P.TITLES.push([w(.8), w(3.8), '24 COUNTRIES. 1 ISLAND. 1 SURVIVOR.', 985, 40, 960], [w(8.2), w(10.15), 'PICK YOUR HERO!', 430, 60, 960],
    [w(23.6), w(24.6), '3', 400, 170, 960], [w(24.6), w(25.6), '2', 400, 170, 960], [w(25.6), w(26.6), '1', 400, 170, 960], [w(26.6), w(27.5), 'GO!', 330, 120, 960]);
  for (const id of IDS) act(id, 0, 26.5, 'shake', { a: 2, f: 14 + IDS.indexOf(id) % 5 });
  // the camera: on the plane (the whole hold), the four lines in the hold, the fly-over, the ramp through the U-turn
  shot(0, { fn: s => { const L = LOC(s, -150, 0); return { x: L.x, y: L.y - ALT - 120, z: lerp(1.0, 1.1, sm(seg(s, 0, 9))) }; } }, 'cut');
  shot(10.0, { on: 'GB', z: 1.7 }); shot(11.4, { on: 'RU', z: 1.7 }); shot(13.8, { on: 'KR', z: 1.7 }); shot(16.2, { on: 'CN', z: 1.7 });
  shot(17.6, { at: [5400, 3200], z: .55 }, .6); shot(18.4, { at: [5400, 3200], z: .3 }, .6); shot(19.2, { at: [5400, 3200], z: .175 }, .6);
  shot(22.8, { fn: s => { const L = LOC(s, -1150, 0); return { x: L.x, y: L.y - ALT + 80, z: 1.0 }; } }, .8);
  // drop №2 — THE JUMP: the camera on the rear ramp (the ramp right of centre, below the «GO!»), the beach four out first; 27.6 down with them to
  //   the BEACH (close: KE «Too slow!», CH lands and opens his knife), 31.65 the BRIDGE three land (close), 32.6 the whole island from above
  //   (the bamboo, temple, falls, swamp, hills groups still under their wings), 33.4 back to the beach: ZA's rugby ram on CH (34.3)
  const RCAM = s => { const L = LOC(s, P.DROP.RAMP, 0); return { x: L.x - 223, y: L.y - ALT + 15, z: 1.3 }; };
  shot(26.6, { fn: RCAM }, .8);
  shot(27.6, { fn: s => { const u = sm(seg(s, w(27.6), w(29.9))), r = RCAM(s), z = u < .5 ? lerp(1.3, 1.12, sm(u / .5)) : lerp(1.12, 1.6, sm((u - .5) / .5));
    return { x: lerp(r.x, 8720, u), y: lerp(r.y, 4400, u), z }; } }, 'cut');
  shot(29.9, { at: [8720, 4400], z: 1.6 }, .3); shot(33.0, { on: ['ZA', 'CH'], z: 1.6 }, .6);   /* the same beach, reframed on the ram (ZA's run-up above the crate) */   /* 18.12 owner: the beach in ONE piece 29.5 → CH out (34.4), CH and ZA ≥ 12 % of the frame height */
  shot(34.9, { at: [5700, 3250], z: .32 }, .6);   /* after CH's out: the whole island from above (everyone has landed) */
  P.LOW.push([w(17.6), w(23.6)], [w(34.9), w(36.65)]); P.NOHUD.push([w(17.6), w(23.4)]);
  ev(17.6, 'fly-over'); ev(23.6, 'countdown'); ev(22.8, 'the U-turn'); ev(26.6, 'GO — the jump'); ev(30.1, 'KE lands (beach)'); ev(32.9, 'ZA takes his run-up'); ev(34.3, 'the rugby ram'); ev(34.9, 'the island: everyone landed');
  sfx(0, 'jungle/plane_drone', -12); sfx(22.6, 'jungle/plane_drone', -8); sfx(30.1, 'jungle/parachute_land', -6); sfx(30.4, 'jungle/parachute_land', -9); sfx(30.65, 'jungle/parachute_land', -10);
  sfx(32.1, 'jungle/parachute_land', -9); sfx(32.3, 'jungle/parachute_land', -11); sfx(31.2, 'jungle/crate_open', -8); sfx(33.9, 'jungle/crate_open', -16);

  // ======================= 0:30 RIGHT AFTER THE LANDINGS (drop №2, 18.12) — every group moves at once; the outs: CH (beach), CU (bamboo), MA (temple) =======================
  const look = (id, a, b) => act(id, a, b, 'fn', { fn: (s, u, t) => ({ dir: sin(t * 3.2 + id.charCodeAt(0)) > 0 ? 1 : -1 }) });   // a single looks around
  // BEACH (crate C1, ZA opens it 31.2 — the rugby ball): KE jabs PT (a series) and runs in fear; PT, wounded, wades into the sea; CH flips his blades; ZA rams CH
  tr('KE', [[30.6, 8640, 4610], [31.5, 8880, 4570], [32.4, 8860, 4590], [34.0, 7900, 4250, { lin: 1 }], [62, 7900, 4250], [80, 8400, 4150], [120, 9100, 4400], [150, 9600, 4300],
    [190.2, 9600, 4300], [193, 8650, 3950, { lin: 1 }], [230, 7400, 3700], [258, 6550, 3650], [266, 6420, 3720], [276, 6700, 3500], [279, 6720, 3480], [330, 5300, 2700], [399, 5150, 2620], [401.4, 4780, 2330, { lin: 1 }]]);
  act('KE', 32.5, 34.0, 'face', { run: 1 }); fx(32.5, 34.0, 1e9, (g, s) => { const p = pos('KE', s); A.speed(g, p.x, p.y - 50, -1, s); });
  tr('CH', []); act('CH', 30.5, 34.2, 'shake', { a: 2, f: 18 }); holdP('CH', 30.5, 34.4, 'staff', { k: .5, a: .4 });
  tr('ZA', [[31.0, 8505, 4440], [32.9, 8450, 4130], [33.7, 8450, 4130], [34.3, 8705, 4265, { lin: 1 }], [36, 8700, 4330], [64, 8500, 4350], [100, 8800, 4500], [128, 9020, 4520], [133.2, 9040, 4540]]);
  act('ZA', 31, 31.6, 'hop', { h: 30 }); act('ZA', 33.2, 33.7, 'squash', { k: .18 }); act('ZA', 33.2, 34.4, 'face', { brow: 'angry' }); act('ZA', 33.2, 33.7, 'dir', { d: 1 });   // the run-up from the side, in view
  fx(33.7, 34.3, 1e9, (g, s) => { const p = pos('ZA', s); A.speed(g, p.x, p.y - 50, 1, s); }); P.SLOW.push({ s: w(34.3), hold: .1 }); P.SHAKE.push([w(34.3), 1.2]);   // the hit: a 0.1 s freeze + the shake
  out('CH', 34.4, { how: 'fling', dx: 560, dy: 140, h: 260 }); sfx(34.2, 'battle/hit'); ev(34.4, 'CH out'); P.SHAKE.push([w(34.4), 1]);
  tr('PT', [[31.4, 8960, 4560], [32.4, 9000, 4580], [34.6, 9350, 4760, { swim: 1 }], [58, 9700, 4500, { swim: 1 }], [110, 10430, 3920], [126, 10200, 4350, { swim: 1 }], [131.6, 9260, 4560, { swim: 1 }], [133.4, 9200, 4550]]);
  // SOUTH COAST — GB alone: looks round, hides under the palms
  tr('GB', [[33, 7300, 4550], [35.6, 7420, 4440], [64, 7500, 4400], [100, 8400, 4300], [129.5, 9050, 4600], [144.5, 9100, 4580], [165, 8300, 4000], [205, 7000, 3500], [300, 5600, 2900], [336, 5200, 2650], [372, 4900, 2450], [376, 4800, 2400], [398, 4700, 2330], [411.6, 4666, 2160], [413, 4600, 2120], [414.5, 4560, 2230], [416, 4640, 2330], [417.5, 4760, 2280], [419, 4800, 2150], [420.5, 4700, 2060], [422, 4600, 2120], [423.5, 4620, 2260], [425, 4740, 2320], [426.5, 4840, 2240], [428, 4780, 2100], [429.5, 4660, 2170], [431, 4720, 2290], [432.5, 4860, 2300], [434, 5000, 2260], [435.4, 5100, 2350], [437, 5160, 2290], [438.5, 5080, 2240], [440, 5060, 2300], [441.5, 4960, 2400], [443, 5160, 2270]]);   // owner 19.12: the duel on the move — they circle, close in and part
  look('GB', 32.0, 33);
  // RIVER MOUTH (crate C4, ID opens it 66.9 — «Mine. Bye!»): PH jumps ID — ID's silat counter — PH, wounded, runs to the palm
  tr('ID', [[31.4, 8270, 3440], [33, 8250, 3500], [45, 8150, 3500], [60, 8250, 3500], [66.4, 8150, 3500], [66.8, 8160, 3510], [68, 8250, 3480], [100, 7400, 3900], [150, 8240, 4120], [160, 8240, 4120], [175, 7400, 3700], [205, 6400, 3300], [262, 5800, 2900], [300, 5300, 2600], [336, 4960, 2440], [339, 4960, 2140], [351, 4800, 2100], [383, 4500, 2250], [411.6, 4296, 2176], [413, 4330, 2060], [414.5, 4420, 2000], [416, 4380, 2120], [417.5, 4280, 2200], [419, 4300, 2080], [420.5, 4400, 2000], [422, 4480, 2100], [423.5, 4420, 2200], [425, 4520, 2140], [426.5, 4560, 2020], [428, 4500, 1980], [429.5, 4620, 2040], [431, 4950, 2100], [432.5, 5010, 1990], [434, 5080, 2000], [435.2, 4960, 2080], [436.4, 5000, 1950], [437.6, 5100, 2010], [438.8, 4990, 2080], [440, 4960, 1970], [441.2, 5060, 1960], [442.4, 5090, 2060], [443.6, 5040, 2000], [447, 5050, 1990], [450, 4420, 2050], [453.4, 4420, 2050]]);
for (const id of ['GB', 'ID']) { const L = P.TRACK[id], a0 = w(411.7), a1 = w(443.7); let flip = id === 'GB' ? 1 : -1;   // the inserts (INS) stretch some legs to 3–4 s: split long legs with a sidestep
  for (let i = 0; i < L.length - 1; i++) { const A = L[i], B = L[i + 1]; if (B[0] > a0 && B[0] <= a1 && B[0] - A[0] > 1.6) { const dx = B[1] - A[1], dy = B[2] - A[2], l = Math.hypot(dx, dy) || 1; flip = -flip;
      L.splice(i + 1, 0, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - dy / l * 110 * flip, (A[2] + B[2]) / 2 + dx / l * 110 * flip]); i--; } }
  for (const k of L) if (k[0] > a0 && k[0] <= a1) k[3] = { ...(k[3] || {}), lin: 1 }; }   // owner 19.12: the duel at a steady pace, no stops at the turn points
  holdP('ID', 67.6, 120, 'clover', { k: .01 });
  tr('PH', [[31.3, 8420, 3520], [33.6, 8700, 3900], [115, 8600, 3420], [118.4, 8600, 3420], [240, 7450, 2480], [261.6, 7450, 2480]]);
  // CAVES — CN + ES: CN's kick, ES's ghost dodge, ES runs down the slope
  tr('CN', [[32.6, 7640, 1860], [40, 7560, 1900], [70, 6810, 2480], [72, 6690, 2240], [80.4, 7700, 1700], [140, 7600, 1900], [150, 6690, 2240], [152, 6810, 2480], [236, 5100, 3230], [246, 5100, 3230], [258, 7550, 3150], [262, 7550, 3150], [274, 7500, 3100], [290, 6000, 2700], [336, 4850, 1950], [392, 4450, 1960], [394.6, 4300, 1980, { lin: 1 }]]);
  tr('ES', [[32.4, 7760, 1840], [34.2, 7886, 2300], [70, 7886, 2300], [100, 8500, 4400], [129.6, 9250, 4560], [138, 9150, 4500], [152, 9000, 4500], [156, 8600, 4300], [205, 6900, 3600], [300, 5600, 2800], [336, 5170, 2440], [350, 5600, 2500], [355.6, 5800, 2560], [366, 5500, 2400], [376, 5050, 2320], [379.6, 5040, 2330]]);
  // THE BRIDGE — PL, GR, NL: NL's wheel hits PL and NL races off; PL and GR circle each other till PL's charge (50.2) into GR's shield
  tr('PL', [[32.8, 6400, 2700], [36, 6450, 2640], [44, 6380, 2700], [49.6, 6450, 2640], [50.7, 6540, 2590, { lin: 1 }], [52, 6394, 2700], [61, 6394, 2700], [64, 6150, 3560], [120, 6600, 3700], [258, 6900, 3850], [262, 6800, 3800], [266, 6460, 3760, { lin: 1 }], [330, 5400, 2900], [383, 4800, 2450], [384.6, 4520, 2260, { lin: 1 }]]);
  tr('GR', [[33.4, 6594, 2554], [40, 6640, 2600], [46, 6594, 2554], [61, 6594, 2554], [64, 5950, 3100], [70, 5720, 3060], [82, 5690, 3110], [120, 5500, 3350], [232, 5400, 3380]]);   /* fix1 19.12: GR off the flags panel 1:23–1:30 */
  tr('NL', [[32.8, 6440, 2760], [35, 6000, 2800], [66, 6000, 2800], [100, 6600, 2800], [182, 6860, 2600], [183.2, BR0.x, BR0.y], [184.9, 6748, 2356, { lin: 1 }]]);
  fx(33.4, 35, 1e9, (g, s) => { const p = pos('NL', s); A.speed(g, p.x, p.y - 50, -1, s); });
  // THE GLADE — IE alone by crate C3: looks round, sits by the crate (opens it 72.4)
  tr('IE', [[33, 6440, 3330], [40, 6380, 3260], [61, 6420, 3260], [70.6, 6420, 3240], [72, 6420, 3240], [79, 6100, 3420], [120, 5300, 3350], [210, 5250, 3330], [212, 5290, 3330]]);
  look('IE', 32.5, 33.6);
  // THE FOREST — CO alone: looks round, slips under the trees
  tr('CO', [[33.5, 5900, 4400], [36, 5780, 4300], [64, 5780, 4300], [100, JAG.x - 60, JAG.y], [114, JAG.x, JAG.y - 30], [130, 6400, 4100], [258, 7250, 3330], [262, 7300, 3300]]);
  look('CO', 32.8, 34.6);
  // BAMBOO (crate C2, CU opens it 33.9 — the bat): SA's coins at TR, TR's heavy swat, SA runs wounded; TR's crit on CU; CU «HOME RUN» (41.6) — TR catches the bat — CU out
  tr('CU', [[33.8, 5120, 4690], [37.4, 5170, 4700], [39.6, 5150, 4600], [40.8, 5000, 4590]]); act('CU', 33.6, 34.0, 'hop', { h: 30 }); act('CU', 33.9, 43.8, 'prop', { draw: () => A.hold(BAT, { a: -.6 }) });
  tr('TR', [[34, 4860, 4640], [35.5, 4870, 4800], [36.4, 4950, 4800], [37.6, 5080, 4860], [39.2, 5060, 4870], [40.2, 4960, 4870], [41, 4880, 4760], [42.0, 4890, 4610], [43.2, 4890, 4600], [61, 4900, 4600], [64, 4800, 4500], [120, 3600, 3900], [199, 2830, 4280], [202, 2860, 4260], [212, 3300, 3900], [270, 4200, 2900], [286, 4470, 2290]]);
  out('CU', 43.8, { how: 'fling', dx: 720, dy: -230, h: 300, spin: 9 }); sfx(43.6, 'battle/hit'); ev(43.8, 'CU out'); P.SHAKE.push([w(43.8), .8]);
  tr('SA', [[34.6, 5000, 4840], [37.2, 5000, 4850], [38.8, 4500, 4850], [40.8, 3820, 4880], [60, 3880, 4830], [64, 4550, 4800], [72.6, 6650, 3650], [74.6, 6594, 3354], [79, 6646, 3460], [150, 3300, 4300], [190.6, 2760, 4320], [192.6, 2655, 4345]]);
  // TEMPLE — RU, MA, KR: MA's punch on KR, KR's medal off RU's armour and KR runs wounded; MA never tires, dances round the slow RU (two misses);
  //   RU's staff on the ground → the crack → MA stunned → RU's heavy blow (59.8)
  tr('KR', [[34, 4580, 3150], [35, 4540, 3120], [37, 4300, 2950], [61, 4300, 2950], [64, 5250, 3560], [120, 5100, 3000], [220, 4900, 2700], [286, 4400, 2200], [310, 4400, 2200], [313, 4900, 2600], [365, 4900, 2600], [368.2, 4900, 2600], [368.9, 4760, 2700]]);   /* 19.12: KR steps out from behind the boulder — fully visible for RU's bolt */
  tr('MA', [[34.2, 4560, 3260], [38, 4700, 3300], [42, 4820, 3330], [46, 4900, 3200], [47.8, 4880, 3210], [50, 4760, 2980], [53.5, 4850, 2990], [55.4, 4700, 3150], [57, 4760, 3200], [59, 4870, 3120], [59.6, 4880, 3115, { lin: 1 }]]);
  tr('RU', [[34.2, 4980, 3060], [45, 4960, 3080], [57, 5000, 3070], [61, 5000, 3070], [64, 5700, 3500], [120, 4600, 2600], [175, 4500, 2500], [286, 4610, 2300]]);
  out('MA', 59.8, { how: 'fling', dx: -420, dy: 160, h: 260 }); sfx(59.6, 'battle/crit'); ev(59.8, 'MA out'); P.SHAKE.push([w(59.8), 1]);
  fx(56.5, 60.2, 1e9, (g, s) => { const p = pos('RU', s), br = s > w(59.6); g.save(); g.translate(p.x - 70, p.y - 70); g.rotate(br ? .8 : -.3); g.fillStyle = '#9AC060'; g.strokeStyle = '#2A3A18'; g.lineWidth = 4;
    if (!br) { g.fillRect(-12, -150, 24, 230); g.strokeRect(-12, -150, 24, 230); } else { g.fillRect(-12, -40, 24, 120); g.strokeRect(-12, -40, 24, 120); } g.restore(); if (br) A.pieces(g, p.x - 90, p.y - 110, seg(s, w(59.6), w(60.4)), '#9AC060', 6); });
  // THE WATERFALL — DE + PE: PE runs up onto the rocks at once, DE comes after him and catches up (46.8) — PE's dodge, PE away again
  tr('DE', [[35.2, 4250, 2240], [46.4, 4250, 2030], [49, 4200, 2100], [61, 4150, 2200], [64, 4800, 2700], [120, 4200, 2500], [246, 3594, 2006], [248, 3594, 2006]]);   /* 18.12: the jetpack spot moved off the ravine edge (the only way to the old one ran along it) */   /* 18.12: off the ravine edge */
  tr('PE', [[35, 4330, 2100], [44, 4180, 1900], [47.6, 4200, 1900], [48.6, 4420, 1950], [50, 4520, 2050], [61, 4800, 2380], [64, 4700, 2850], [238, 5050, 2880], [242, 5000, 2850], [255, 6400, 2900], [262, 6810, 2480], [264, 6690, 2240], [300, PEC.x - 120, PEC.y + 60], [313, PEC.x, PEC.y]]);
  // THE SWAMP — VN alone, straight into the forest; THE HILLS — MN alone: looks round, goes down
  tr('VN', [[36, 3250, 4080], [40, 3200, 4150], [60, 3350, 4050], [82, 3200, 4150], [84, 3050, 4130], [86, 3220, 4160], [300, 3600, 3700], [340, 5000, 3420], [352, 5700, 2580], [355.6, C2.x - 70, C2.y + 10], [358.4, C2.x - 60, C2.y + 10]]);
  tr('MN', [[35.5, 3200, 3200], [40, 3200, 3200], [88, 2780, 4060], [91, 2800, 4070], [92, SNARE.x, SNARE.y]]);
  look('MN', 34.4, 35.5); look('VN', 34.1, 35);
  sfx(50.9, 'battle/hit', -3);
  shot(36.0, { on: ['CU', 'TR'], z: 1.6 }, .6); shot(46.4, { on: ['DE', 'PE'], z: 1.4 }, 'fly'); shot(49.4, { on: ['PL', 'GR'], z: 1.5 }, 'fly'); shot(55.6, { on: ['MA', 'RU'], z: 1.5 }, 'fly');
  // the shoves are attacks with outcomes: tools/arena/jungle1_combat.js
  act('ID', 66.8, 67.6, 'hop', { h: 40 }); sfx(67, 'jungle/crate_open', -6);
  shot(64.8, { on: 'ID', z: 1.3 }, 'fly');
  shot(67.2, { on: 'ID', z: 1.6 }, .5); shot(69.4, { on: 'ID', z: 1.25 }, .6); ev(64, 'scatter');
  shot(72.2, { on: ['IE', 'SA'], z: 1.7 }, 'fly'); act('IE', 72, 73, 'hop', { h: 50 }); holdP('IE', 73, 227.6, 'clover', { k: 0.01 }); pop(73, 'clover', 'IE');
  for (let i = 0; i < 4; i++) fx(75.4 + i * .3, 77 + i * .3, 1e9, (g, s, u) => { const p = pos('SA', s), dd = Math.sign(pos('IE', s).x - p.x) || 1; A.coin(g, p.x + dd * (30 + u * 60), p.y - 60 - 120 * sin(PI * u), 12, s); });
  act('IE', 76.8, 79, 'face', { happy: 1 });


  // ======================= 1:20 ZONES — split 1 (CN boomerang | VN snare), MN snare, the jaguar, PH springs =======================
  P.SPLIT.push({ a: w(80.5), b: w(85.2), L: { cam: s => ({ x: 7700, y: 1640, z: 1.5 }), only: ['CN'], label: 'CN' }, R: { cam: s => ({ x: 3150, y: 4080, z: 1.5 }), only: ['VN'], label: 'VN' } });
  pop(80.8, 'boomerang', 'CN', 1.8, 0, -90);   /* fix1: away from the split line */ holdP('CN', 80.8, 270.4, 'boomerang', { k: .55 }); act('CN', 80.6, 81.4, 'hop', { h: 40 }); sfx(80.6, 'jungle/boomerang', -6); ev(80.6, 'split 1');
  act('VN', 84, 85.4, 'squash', { k: .2 }); sfx(84.6, 'jungle/leaves_rustle', -8);
  fx(85, 92, SNARE.y - 2, (g, s) => J.snareLoop(g, SNARE.x, SNARE.y + 4, R, 0));
  shot(85.2, { at: [2900, 4060], z: 1.45 }, 'fly'); shot(91.6, { at: [2950, 3900], z: 1.4 });
  act('MN', 88, 91, 'face', { look: [1, 0] });
  fx(88.5, 91.8, 1e9, (g, s) => { const p = pos('MN', s); g.save(); g.strokeStyle = '#6A4020'; g.lineWidth = 7; g.beginPath(); g.arc(p.x + 70, p.y - 55, 50, -1.2, 1.2); g.stroke(); g.restore(); });
  // MN caught: hangs upside down from the swamp tree (the snare art), out after the line
  act('MN', 91.8, 999, 'fn', { fn: (s, u, t) => { const k = eoc(cl(t / .45)); const top = SNARE.y - R * 6.2, L = R * 2.6, sw = .12 * sin(s * 1.7);
    return { x: SNARE.x + sin(sw) * L * k, y: SNARE.y, air: (SNARE.y - (top + cos(sw) * L)) * k, rot: PI * k + sw, f: { brow: 'worried', wide: 1, mouth: 'wavyP' } }; } } );   /* 19.12: fear in the snare */
  fx(91.8, 140, SNARE.y - 1, (g, s) => { g.save(); J.snare(g, SNARE.x, SNARE.y, R, s); g.restore(); });
  out('MN', 97.4, { how: 'hang', noGhost: false, gx: SNARE.x, gy: SNARE.y - 120 }); sfx(91.9, 'jungle/spring_jump', -4); ev(91.9, 'snare'); P.SHAKE.push([w(92), .6]);
  act('VN', 340, 352.0, 'alpha', { a: .22 });   /* 17.12: an attack breaks the camo (VN's pit 352.4, the trap field) */ act('VN', 95.6, 99.8, 'alpha', { a: .22 }); pop(95.6, 'leaves', 'VN', 1.6, 130); sfx(95.8, 'jungle/leaves_rustle', -6); act('VN', 99.8, 300, 'alpha', { a: .22 });
  shot(97.8, { at: [3050, 4000], z: 1.2 }, .5);
  // the jaguar (bamboo): watching 103–106, leap 106–106.8, fight to 111.5, flees, drops the can
  const jg = s => { const t0 = w(106), t1 = w(106.8), t2 = w(111.5); if (s < t0) return { x: JAG.x + 420, y: JAG.y - 90, pose: 'stalk', h: 3.4, u: 0 };
    if (s < t1) { const u = seg(s, t0, t1); return { x: lerp(JAG.x + 420, JAG.x + 240, u), y: lerp(JAG.y - 90, JAG.y + 5, u), pose: 'leap', h: 3.3, u }; }
    if (s < t2) { const k = Math.floor((s - t1) / .9) % 3; return { x: JAG.x + 240 + 18 * sin(s * 3), y: JAG.y + 5, pose: k === 1 ? 'swipe' : 'roar', h: 3.1, u: ((s - t1) / .9) % 1 }; }
    const u = seg(s, t2, t2 + 1.6); return { x: lerp(JAG.x + 240, JAG.x + 800, u), y: lerp(JAG.y + 5, JAG.y + 260, u), pose: 'flee', h: -.4, u: (s * 2) % 1 }; };
  fx(102.5, 113.2, JAG.y + 6, (g, s) => { const j = jg(s); J.jaguar(g, j.x, j.y, 48, { pose: j.pose, t: s, u: j.u, h: j.h }); });
  act('CO', 103.6, 105.4, 'face', { look: [1, -.2], brow: 'worried', wide: 1 }); hit('CO', 108.2, 20);
  act('CO', 105.4, 111.8, 'fn', { fn: () => ({ f: { brow: 'worried', wide: 1, mouth: 'wavyP' } }) });   /* 19.12: fear before the jaguar */ act('CO', 106.4, 106.9, 'dodge', { dx: -60, dy: 10 }); sfx(105.8, 'jungle/jaguar_roar'); sfx(107.6, 'battle/hit', -4); sfx(109.4, 'battle/hit', -4); sfx(111.2, 'jungle/jaguar_roar', -5);
  P.SHAKE.push([w(106.6), 1.2], [w(108.2), .6]); P.STRIKE.push([w(106.6), 'JAG'], [w(108.2), 'JAG'], [w(110.9), 'JAG']); ev(106, 'jaguar'); ev(111.5, 'jaguar flees');
  fx(111.5, 112.4, JAG.y + 8, (g, s, u) => { g.save(); g.translate(JAG.x + 70, JAG.y - 10 * sin(PI * u)); g.fillStyle = '#C8F040'; g.strokeStyle = '#1A1428'; g.lineWidth = 3; g.fillRect(-10, -26, 20, 30); g.strokeRect(-10, -26, 20, 30); g.restore(); });
  pop(112.2, 'energy', 'CO'); holdP('CO', 112.2, 271.5, 'energy', { k: .5 }); sfx(112.4, 'jungle/energy_can', -4);
  fx(113, 130, 1e9, (g, s) => { const L = []; for (let k = 0; k < 6; k++) { const p = pos('CO', s - k * .05); L.push([p.x, p.y - 40]); } A.trail(g, L, 30, 'rgba(200,255,80,.5)'); });
  shot(102.6, { at: [JAG.x + 180, JAG.y - 80], z: 1.45 }, 'fly'); shot(106, { at: [JAG.x + 110, JAG.y - 70], z: 1.6 }, .3); shot(111.6, { on: 'CO', z: 1.6 }, .5);
  // PH: the spring boots on the palm, the jump over the river
  pop(117.6, 'springs', 'PH'); act('PH', 118.6, 120.4, 'arc', { x0: 8600, y0: 3420, x1: 8650, y1: 2850, h: 520, ease: 1 }); sfx(118.6, 'jungle/spring_jump');
  act('PH', 120.4, 240, 'at', { x: 8650, y: 2850 }); ev(118.6, 'spring jump');
  shot(116.4, { at: [8620, 3300], z: 1.35 }, 'fly'); shot(118.4, { fn: s => { const p = pos('PH', s); return { x: p.x, y: p.y - (p.air || 0) * .75 - 40, z: 1.4 }; } }, .3);

  // ======================= 2:00 CRATE 1 ON THE BEACH — PT, ZA out; GB takes the rocket launcher =======================
  const CRT1 = { x: CR1.x, y: CR1.y, PILLAR: w(123), DROP: w(127.5), LAND: w(130.5), OPEN: w(145.5) };
  fx(123, 160, CR1.y, (g, s) => A.crate(g, s, CRT1)); fx(125.5, 131, -1e8, (g, s) => A.plane(g, CR1.x, CR1.y - 900, s, CRT1.DROP));
  P.MARKS.push({ a: w(123), b: w(146), x: CR1.x, y: CR1.y, pillar: w(130.5), blink: 1 }); sfx(122.8, 'jungle/plane_drone'); sfx(130.5, 'jungle/parachute_land'); ev(123, 'drop 1'); ev(130.5, 'crate lands');
  shot(122.6, { at: [CR1.x, CR1.y - 200], z: 1.1 }, 'fly'); shot(127.4, { at: [9420, 4430], z: 1.22 }, .6); shot(131.2, { at: [CR1.x, CR1.y - 60], z: 1.45 }, .6);
  out('PT', 134.2, { how: 'fling', dx: 600, dy: -60, h: 240 }); sfx(133.6, 'battle/hit'); ev(134.2, 'PT out'); P.SHAKE.push([w(134.2), 1]);
  act('ZA', 134.4, 138.4, 'move', { x0: 9040, y0: 4540, x1: 9040, y1: 4540 }); act('ZA', 138.6, 140.0, 'move', { x0: 9040, y0: 4540, x1: PALM_ZA.x - 40, y1: PALM_ZA.y + 20, ease: 'lin' });
  act('ES', 138.4, 139.6, 'dodge', { dx: -80, dy: 20 }); fx(138.2, 140.4, 1e9, (g, s, u) => { const p = pos('ES', s); g.save(); g.translate(p.x - 20, p.y - 50); g.rotate(-1 + 2 * sm(u)); g.fillStyle = '#D02028'; g.strokeStyle = '#1A1428'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-90, 40, -120, 130); g.lineTo(20, 120); g.closePath(); g.fill(); g.stroke(); g.restore(); });
  act('ZA', 140.0, 141.6, 'at', { x: PALM_ZA.x - 40, y: PALM_ZA.y + 20 }); act('ZA', 140.0, 140.4, 'squash', { k: .3 });
  fx(125, 160, PALM_ZA.y, (g, s) => A.bigPalm(g, PALM_ZA.x, PALM_ZA.y, s, s > w(140) && s < w(141) ? .06 * sin((s - w(140)) * 30) : .02 * sin(s), seg(s, w(140), w(141.8)), 3, .1, .25, 40));
  hit('ZA', 140.0, 10); out('ZA', 141.6, { how: 'flip', dx: 60, dy: 30, h: 60, spin: 3 }); sfx(140.0, 'battle/hit'); sfx(140.6, 'jungle/coconut_barrage', -3); ev(141.6, 'ZA out');
  shot(137.8, { at: [9200, 4480], z: 1.4 }, .5);
  act('GB', 145.0, 145.8, 'hop', { h: 30 }); pop(145.6, 'rocket', 'GB', 1.8, 0, 120);   /* fix1: off ES's face behind */ holdP('GB', 145.6, 443.6, 'rocket', { k: .6 }); sfx(145.5, 'jungle/crate_open');
  shot(144.6, { on: 'GB', z: 1.7 }, .5); shot(149.2, { on: ['ES', 'GB'], z: 1.45 }, .5);
  const volley = (s0, from, tx, ty, n = 4, gap = .22) => { for (let i = 0; i < n; i++) { const t0 = s0 + i * gap, x1 = tx + (i - n / 2) * 70, y1 = ty + (i % 2) * 40;
      fx(t0, t0 + .55, 1e9, (g, s, u) => { const p = pos(from, s), x0 = p.x + 60, y0 = p.y - 70, x = lerp(x0, x1, u), y = lerp(y0, y1, u) - 160 * sin(PI * u); A.rocket(g, x, y, Math.atan2(y1 - y0 - 320 * cos(PI * u), x1 - x0), s); });
      fx(t0 + .55, t0 + 1.4, y1, (g, s, u) => A.boom(g, x1, y1, u, .8)); } sfx(s0, 'jungle/rocket_volley'); sfx(s0 + .6, 'battle/explosion', -4); P.SHAKE.push([w(s0 + .6), .8]); P.STRIKE.push([w(s0 + .55), from]); };
  volley(152, 'GB', 8850, 4380); act('ES', 152, 156, 'face', { brow: 'worried', wide: 1 }); ev(152.6, 'rocket volley');
  shot(152.2, { at: [8900, 4420], z: 1.45 }, .4);
  // ID: coconut bombs from the beach palm
  fx(150, 170, PALM_ID.y, (g, s) => A.bigPalm(g, PALM_ID.x, PALM_ID.y, s, s > w(156) && s < w(157.4) ? .07 * sin((s - w(156)) * 24) : .02 * sin(s * 1.1), seg(s, w(156.6), w(158.2)), 3, .1, .3, 80));
  act('ID', 156, 157.4, 'shake', { a: 6, f: 30 }); pop(157.6, 'coconuts', 'ID', 1.8, 30, -250);   /* 19.12: the badge beside ID (above him it went off the zoomed frame) */ holdP('ID', 157.8, 999, 'coconuts', { k: .55 }); sfx(156.2, 'jungle/leaves_rustle', -6); ev(156.6, 'coconuts');
  shot(155.6, { at: [PALM_ID.x - 60, PALM_ID.y - 120], z: 1.55 }, 'fly');

  // ======================= 2:45 THE GAS STARTS — window, pull-back, crowd =======================
  P.WIN.push({ a: w(163.6), b: w(167.6), text: 'GAS MOVING! ULTIMATES READY!', mood: 'wavyP' });
  shot(163.4, { at: [5400, 3200], z: .62 }, 'fly'); shot(166.8, { at: [5400, 3200], z: .3 }, .8); P.LOW.push([w(163.4), w(171.8)]); sfx(165, 'jungle/gas_hiss'); ev(165, 'gas moves');
  shot(171.6, { on: 'RU', z: 1.7 }, 'fly'); shot(175.4, { on: 'KE', z: 1.5 }, 'fly'); shot(177.6, { on: 'NL', z: 1.6 }, 'fly');
  fx(177.6, 186, 1e9, (g, s) => { const p = pos('NL', s); if (s > w(185.2)) return; g.save(); g.strokeStyle = '#1A1428'; g.lineWidth = 6; for (const sd of [-1, 1]) { g.beginPath(); g.arc(p.x + sd * 48, p.y + 10, 30, 0, TAU); g.stroke(); } g.restore(); });

  // ======================= 3:00 RIVER + SWAMP — NL (croc), SA (quicksand), KE through the gas =======================
  shot(182.6, { at: [6770, 2380], z: 1.6 }, 'fly'); act('NL', 183.6, 184.7, 'shake', { a: 3, f: 18, r: .05 });
  fx(184.7, 186.6, CROC.y + 20, (g, s) => J.croc(g, CROC.x + 10, CROC.y + 10, 34, { pose: 'snap', t: s, u: seg(s, w(184.7), w(186.3)), h: .15 }));
  act('NL', 184.7, 185.6, 'arc', { x0: 6748, y0: 2356, x1: CROC.x + 40, y1: CROC.y + 30, h: 120 }); out('NL', 185.6, { how: 'flip', dx: 0, dy: 0, h: 20, spin: 2, fd: .6, gx: CROC.x + 40, gy: CROC.y }); act('NL', 185.6, 999, 'face', {});
  sfx(184.8, 'jungle/croc_snap'); sfx(185.6, 'jungle/waterfall', -10); P.SHAKE.push([w(184.9), 1]); ev(184.9, 'croc'); ev(185.6, 'NL out');
  shot(186.4, { at: [CROC.x, CROC.y - 40], z: 1.7 }, .3);
  // KE runs in through the edge of the gas (the 5000-step): poisoned until the medkit
  shot(189.6, { on: 'KE', z: 1.4 }, 'fly'); P.POISON.KE = [[w(190.8), w(278.6)]]; ev(187, 'KE in the gas'); act('KE', 187.6, 190.2, 'face', { brow: 'worried', wide: 1 });
  // SA sinks in the quicksand; TR picks a coin, bites it, walks on
  act('SA', 192.7, 207.6, 'fn', { fn: (s, u) => ({ x: SAND.x, y: SAND.y, f: { brow: 'worried', wide: 1 } }) });
  fx(192.7, 210, SAND.y - 5, (g, s) => J.quicksand(g, SAND.x, SAND.y, R, s));
  fx(192.7, 207.6, SAND.y + 40, (g, s) => J.quicksandFront(g, SAND.x, SAND.y, R, s, .1 + .9 * sm(seg(s, w(192.7), w(207.4)))));
  for (let i = 0; i < 5; i++) fx(197.2 + i * .2, 198.6 + i * .2, 1e9, (g, s, u) => A.coin(g, SAND.x + 40 + u * (90 + i * 25), SAND.y - 70 - 140 * sin(PI * u) + u * 40, 12, s));
  act('TR', 201.4, 202.6, 'face', { look: [-1, .2], happy: 1 }); fx(201.6, 204.6, 1e9, (g, s) => { const p = pos('TR', s); A.coin(g, p.x - 50, p.y - 90, 13, s); });
  out('SA', 207.6, { how: 'sink', noGhost: false, gx: SAND.x, gy: SAND.y }); act('SA', 207.6, 999, 'alpha', { a: 0 }); sfx(193, 'jungle/quicksand'); ev(193, 'quicksand'); ev(207.6, 'SA out');
  shot(194.4, { at: [SAND.x + 60, SAND.y - 80], z: 1.55 }, 'fly'); shot(200.4, { on: ['SA', 'TR'], z: 1.45 }, .5);
  // IE finds the shiny "stone" (the Guardian's eye crystal)
  shot(210.6, { on: 'IE', z: 1.7 }, 'fly'); act('IE', 212, 212.8, 'hop', { h: 40 }); pop(212.8, 'crystal', 'IE'); holdP('IE', 212.8, 227.6, 'crystal', { k: .5, side: -1 }); P.SHAKE.push([w(215), .5]); sfx(214.6, 'jungle/boss_step', -6);

  // ======================= 3:40 THE GUARDIAN — IE, GR out; it walks to the mountains (PE, DE grazed) =======================
  P.WIN.push({ a: w(219.6), b: w(223.6), text: 'THE GUARDIAN IS AWAKE!', mood: 'pressP' });
  const GP = [[222, 5400, 3260], [239, 5400, 3260], [242, 5050, 2900], [251.5, 3620, 2010], [253, 3620, 2010], [284, 4560, 2250], [302.5, 4560, 2250]].map(([s, x, y]) => [w(s), x, y]);
  const gAt = s => { for (let i = 0; i < GP.length - 1; i++) if (s <= GP[i + 1][0]) { const u = cl((s - GP[i][0]) / (GP[i + 1][0] - GP[i][0])); return { x: lerp(GP[i][1], GP[i + 1][1], u), y: lerp(GP[i][2], GP[i + 1][2], u), mv: GP[i][1] !== GP[i + 1][1] }; } return { x: GP.at(-1)[1], y: GP.at(-1)[2], mv: false }; };
  const PUN = [[226.6, 1], [237.4, 1], [240.4, -1], [251.4, -1], [288.6, -1], [292.4, 1]].map(([s, d]) => [w(s), d]);
  P.FX.push({ a: w(222), b: w(305), y: s => gAt(s).y, draw: (g, s) => { const p = gAt(s), rise = seg(s, w(222), w(225)), cr = s >= w(302.5);
      const pn = PUN.find(([t]) => s >= t && s < t + 1); let pose = 'idle', u = 0, dir = 1;
      if (rise < 1) { pose = 'rise'; u = rise; } else if (cr) { pose = 'crumble'; u = seg(s, w(302.5), w(304.5)); } else if (pn) { pose = 'punch'; u = (s - pn[0]); dir = pn[1]; } else if (p.mv) { pose = 'step'; u = (s * .7) % 1; }
      J.guardian(g, p.x, p.y, 50, { t: s, u, pose, dir, eyes: s > w(297) && s < w(302.5) ? 0 : 1, rage: s > w(286) ? 1 : .5 }); } });
  for (const [s] of PUN) { P.SFX.push([s + .2, 'jungle/boss_roar', -6]); P.STRIKE.push([s + .3, 'BOSS']); }
  sfx(222, 'jungle/boss_roar'); sfx(222.2, 'jungle/boss_step'); P.SHAKE.push([w(222.4), 1.5], [w(223.6), 1]); ev(222, 'Guardian rises');
  for (let s = 240; s < 252; s += 1.1) { sfx(s, 'jungle/boss_step', -4); P.SHAKE.push([w(s), .35]); } for (let s = 254; s < 284; s += 2.2) sfx(s, 'jungle/boss_step', -10);
  shot(219.4, { at: [5400, 3150], z: 1.2 }, 'fly'); shot(223.6, { at: [5400, 3120], z: 1.2, zt: 1.4, zd: 3 }, .4); shot(226.4, { at: [5330, 3240], z: 1.4 }, .4);
  out('IE', 227.6, { how: 'fling', dx: -900, dy: 300, h: 420, fd: 1.6 }); sfx(227.4, 'battle/crit'); P.SHAKE.push([w(227.6), 1.2]); ev(227.6, 'IE out');
  act('GR', 232.4, 238.2, 'face', { brow: 'angry' }); act('GR', 236.6, 237.6, 'dodge', { dx: 0, dy: -20 });
  fx(232.4, 238.4, 1e9, (g, s) => { const p = pos('GR', s); g.save(); g.fillStyle = '#C89030'; g.strokeStyle = '#1A1428'; g.lineWidth = 5; g.beginPath(); g.arc(p.x - 50, p.y - 60, 46, 0, TAU); g.fill(); g.stroke(); g.restore(); });
  fx(238.2, 239.4, 1e9, (g, s, u) => A.pieces(g, 5350, 3320, u, '#C89030', 8, 1.3));
  out('GR', 238.3, { how: 'fling', dx: 820, dy: 260, h: 380, fd: 1.5 }); sfx(238.1, 'battle/crit'); P.SHAKE.push([w(238.3), 1.2]); ev(238.3, 'GR out');
  shot(232.2, { on: 'GR', z: 1.35, dy: -120 }, .5); shot(239.6, { fn: s => { const p = gAt(s); return { x: p.x, y: p.y - 110, z: 1.35 }; } }, .6);
  hit('PE', 241.0, 45); act('PE', 240.8, 241.8, 'dodge', { dx: 150, dy: 30, h: 60 }); sfx(240.9, 'battle/hit'); ev(241, 'PE swatted');
  act('CN', 242.4, 245.4, 'face', { brow: 'worried' }); shot(242.8, { on: 'CN', z: 1.3, dy: -280 }, 'fly');
  // DE: fixes the jetpack, the Guardian grazes him, takes off over the ravine
  shot(248.6, { on: 'DE', z: 1.55 }, 'fly'); pop(248.8, 'jetpack', 'DE', 1.0); act('DE', 248.6, 250.6, 'shake', { a: 3, f: 26 }); sfx(249.2, 'battle/hit', -12);
  hit('DE', 252.0, 40); sfx(251.9, 'battle/hit'); P.SHAKE.push([w(252), 1]);
  act('DE', 252.6, 258.4, 'arc', { x0: 3594, y0: 2006, x1: 3220, y1: 2190, h: 520, ease: 1 }); act('DE', 258.4, 322, 'at', { x: 3220, y: 2190 });
  fx(252.6, 258.4, 1e9, (g, s) => { const p = pos('DE', s); J.jetpackOn(g, p.x, p.y - (p.air || 0), R, s, false); }); sfx(252.6, 'jungle/jetpack'); ev(252.6, 'DE flies');
  shot(252.4, { fn: s => { const p = pos('DE', s); return { x: p.x + 60, y: p.y - (p.air || 0) * .6 - 40, z: 1.4 }; } }, .4);

  // ======================= 4:20 SPLIT 2 — PH on CO | PL on KE; CN's tornado (PH, CO out); KE's medkit =======================
  P.SPLIT.push({ a: w(262), b: w(266.6), L: { cam: s => ({ x: 7330, y: 3080, z: 1.35 }), only: ['PH', 'CO'], label: 'PH' }, R: { cam: s => { const a = pos('KE', s), b = pos('PL', s); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 60, z: 1.45 }; }, only: ['PL', 'KE'], label: 'KE' } });
  act('PH', 261.6, 263, 'arc', { x0: 7450, y0: 2480, x1: 7360, y1: 3260, h: 420, ease: 1 }); act('PH', 263, 999, 'at', { x: 7360, y: 3260 }); sfx(261.8, 'jungle/spring_jump'); ev(262, 'split 2');
  sfx(264.4, 'battle/hit', -4);
  sfx(267, 'battle/hit', -6); sfx(268.6, 'battle/hit', -6);
  shot(266.6, { on: ['PH', 'CO'], z: 1.55 }, .3);
  fx(270.4, 271.8, 1e9, (g, s, u) => { const x = lerp(7560, 7330, eoc(u * 1.4)), y = lerp(3120, 3300, eoc(u * 1.4)); J.tornado(g, x, y, 60, s); }); sfx(270.4, 'jungle/boomerang'); P.SHAKE.push([w(271), 1]); P.STRIKE.push([w(270.9), 'CN']);
  out('PH', 271.5, { how: 'fling', dx: -220, dy: -520, h: 520, spin: 12, fd: 1.6 }); out('CO', 271.5, { how: 'fling', dx: 520, dy: 200, h: 460, spin: 12, fd: 1.6 }); ev(271.5, 'PH CO out');
  holdP('CN', 272.6, 999, 'boomerang', { k: .55 }); fx(272.2, 272.8, 1e9, (g, s, u) => { const p = pos('CN', s); g.save(); g.translate(lerp(7350, p.x + 50, u), lerp(3250, p.y - 70, u)); g.rotate(s * 25); A.glyph('boomerang')(g); g.restore(); });
  shot(272.4, { on: 'CN', z: 1.6 }, .4);
  pop(278.4, 'medkit', 'KE'); sfx(278.4, 'jungle/crate_open', -8); act('KE', 278.6, 280.6, 'face', { happy: 1 }); shot(277.6, { on: 'KE', z: 1.6 }, 'fly'); ev(278.4, 'medkit');

  // ======================= 4:45 THE ALLIANCE vs the Guardian at the waterfall — boss down (slow), the staff, TR betrayed =======================
  shot(286.6, { at: [4500, 2180], z: 1.35 }, 'fly');
  act('TR', 290.8, 296, 'at', { x: 4500, y: 2290 }); act('TR', 290.8, 296, 'shake', { a: 4, f: 30 }); sfx(295, 'battle/crit'); P.SHAKE.push([w(295), .8]);
  fx(295, 296, 1e9, (g, s, u) => A.pieces(g, 4620, 2050, u, '#8A8A7A', 8, 1.2));
  pop(295.6, 'hive', 'KR', 1.4); fx(296.2, 302.6, 1e9, (g, s, u) => J.swarm(g, 4560 + 20 * sin(s * 3), 2250 - 260, 80, s, 16)); sfx(296.4, 'jungle/bees'); ev(296.4, 'bees');
  P.SLOW.push({ s: w(302.4), d: .25, k: .5 }); sfx(302.5, 'battle/explosion'); sfx(302.6, 'jungle/boss_roar', -4); P.SHAKE.push([w(302.6), 1.6]); ev(302.5, 'Guardian down');
  fx(302.5, 303.6, 1e9, (g, s, u) => { g.save(); g.globalAlpha = .8 * (1 - u); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(4560, 2050, 600 * eoc(u), 0, TAU); g.fill(); g.restore(); });
  fx(303.4, 308.2, 2300, (g, s) => { g.save(); g.translate(4560, 2290 - 10 * sin(s * 3)); A.glyph('staff')(g); g.restore(); BART.glow(g, 4560, 2260, 120, '#9AE0FF', .5 + .2 * sin(s * 5)); });
  pop(303.6, 'staff', 'RU', 1.6); shot(300.2, { at: [4560, 2120], z: 1.42 }, .5); shot(305.6, { on: ['TR', 'RU', 'KR'], z: 1.45 }, .5);
  holdP('RU', 308.0, 999, 'staff', { k: .6 }); act('RU', 307.6, 308.2, 'hop', { h: 30 });
  const bolt = (s0, from, to, d = .5, side = 0) => { fx(s0, s0 + d, 1e9, (g, s) => { const a = pos(from, s), b = pos(to, s), sx = Math.sign(a.x - b.x) || 1; J.chain(g, [[a.x + 50, a.y - 100], [lerp(a.x, b.x, .5) + 40 * sin(s * 40), lerp(a.y, b.y, .5) - 160], side ? [b.x + sx * (R + 18), b.y - 52] : [b.x, b.y - 60]], s); });   /* side (19.12): the bolt ends at the ball's side, the face stays visible */ sfx(s0, 'jungle/chain_lightning'); P.SHAKE.push([w(s0 + .1), 1]); P.STRIKE.push([w(s0), from]); };
  bolt(308.9, 'RU', 'TR', .5, 1); out('TR', 309.1, { how: 'bolt', dx: 620, dy: 140, h: 360, fd: 1.4 }); ev(309.1, 'TR out');
  act('KR', 309.0, 309.6, 'dodge', { dx: -60, dy: -30, h: 50 });

  // ======================= 5:15 THE GAS CLOSES — PE (dead end), DE (fuel); crowd =======================
  shot(315.6, { at: [PEC.x - 60, PEC.y - 60], z: 1.45 }, 'fly');
  // fix1 19.12 (owner): a volumetric cave mouth outside (J1K.caveMouth, its tunnel floor at PE's dead end); PE runs in at 318.2–318.8 and is hidden inside,
  //   then THE CRYPT cut-in (14 s, the world held): skeleton mini-boss, the sarcophagus, the gold chest, stuck in the side door, the gas covers him.
  //   PE's position (and so his gas time, his out) is untouched: only drawn 60 px up into the tunnel, then hidden; his out ghost rises at the mouth.
  const K1 = window.J1K, CUT_S = 318.8;
  fx(300, 330, PEC.y - 70, (g, s) => K1.caveMouth(g, PEC.x, PEC.y - 60, s));
  act('PE', 318.2, 999, 'fn', { fn: (s, u, t) => ({ y: PEC.y - 60 * eio(cl(t / .6)) }) }); act('PE', 318.8, 999, 'hide');
  P.SLOW.push({ s: w(CUT_S), hold: K1.CRYPT_D });
  P.CUT = [{ name: 'crypt', s: w(CUT_S), d: K1.CRYPT_D, draw: (g, tc, o) => K1.cryptScene(g, tc, o), actors: tc => K1.cryptActors(tc),
    lines: { J1_PE_wrong: 2.2, J1_E_peru: 11.8 }, sfx: [[4.45, 'battle/hit', -3], [5.3, 'battle/hit', -2], [6.6, 'battle/hit'], [11.3, 'battle/hit', -6], [11.85, 'battle/hit', -6], [12.4, 'battle/hit', -6]] }];   // owner 19.12: the pokes, the skeleton's blow, the chest on the jambs
  ev(CUT_S, 'PE into the cave (crypt)');
  act('PE', 313.4, 314.4, 'dodge', { dx: 20, dy: 10, h: 120 }); hit('PE', 314.2, 30); sfx(314.2, 'battle/hit', -4); act('PE', 315, 322, 'face', { brow: 'worried', wide: 1 });
  out('PE', 0, { how: 'gas', dx: 0, dy: 0, h: 40, fd: .9 }); ev(320, 'PE in the gas');
  shot(322.6, { on: 'DE', z: 1.4, dy: -160 }, 'fly');
  act('DE', 322, 333, 'fn', { fn: (s, u, t) => ({ f: { brow: 'worried', wide: 1, panic: 1, mouth: (t % .6) < .4 ? 'gaspP' : 'wavyP' } }) });   /* 19.12: panic falling into the gas — eyes wide, gasping (open ≤ 0.4 s at a time) */ act('DE', 322, 325.4, 'arc', { x0: 3220, y0: 2190, x1: 1250, y1: 2020, h: 360, ease: 'lin' }); act('DE', 325.4, 999, 'at', { x: 1250, y: 2020 });
  fx(322, 325.4, 1e9, (g, s) => { const p = pos('DE', s); J.jetpackOn(g, p.x, p.y - (p.air || 0), R, s, s > w(324.2)); }); sfx(322, 'jungle/jetpack'); ev(325.4, 'DE falls');
  out('DE', 0, { how: 'gas', dx: 0, dy: 0, h: 30, fd: .9 });
  shot(337.6, { on: ['CN', 'ES'], z: 1.35 }, 'fly'); shot(340.6, { on: 'GB', z: 1.7 }, .4);

  // ======================= 5:45 CRATE 2 ON THE EDGE — VN frozen, rolls into the gas; ES takes the ice grenade =======================
  const CRT2 = { x: C2.x, y: C2.y, PILLAR: w(346), DROP: w(351), LAND: w(354.4), OPEN: w(356) };
  fx(346, 380, C2.y, (g, s) => A.crate(g, s, CRT2)); fx(349, 355, -1e8, (g, s) => A.plane(g, C2.x, C2.y - 900, s, CRT2.DROP));
  P.MARKS.push({ a: w(346), b: w(356.4), x: C2.x, y: C2.y, pillar: w(354.4), blink: 1 }); sfx(345.8, 'jungle/plane_drone'); sfx(354.4, 'jungle/parachute_land'); ev(346, 'drop 2'); ev(354.4, 'crate 2 lands');
  shot(345.6, { at: [C2.x, C2.y - 150], z: 1.05 }, 'fly'); shot(351.6, { on: 'ES', z: 1.5 }, .5); shot(355.2, { at: [C2.x - 20, C2.y - 60], z: 1.55 }, .5);
  act('ES', 352.4, 357.6, 'fn', { fn: (s, u, t, p) => { const e = sm(seg(t, 0, .8)) * (1 - sm(seg(t, 4.4, 5.2))); return { x: p.x + 240 * e, y: p.y + 70 * e }; } });   // fix1 19.12: ES was right behind VN (the trap ult's flash fell on VN's face) — 240 px apart
  act('VN', 355.6, 356.4, 'hop', { h: 30 }); act('ES', 356.6, 357.6, 'dodge', { dx: 120, dy: 0 }); pop(357.0, 'ice', 'ES'); holdP('ES', 357.2, 376.2, 'ice', { k: .5 }); sfx(356, 'jungle/crate_open');
  // the grenade at VN: frozen at 358.3, the block rolls out into the gas (the circle is 2100 there)
  fx(357.8, 358.3, 1e9, (g, s, u) => { const a = pos('ES', s); A.iceBurst(g, lerp(a.x, C2.x - 60, u), lerp(a.y - 60, C2.y - 40, u), 0, .2); });
  fx(358.3, 359.4, 1e9, (g, s, u) => A.iceBurst(g, C2.x - 60, C2.y - 40, u, 1)); sfx(358.3, 'battle/freeze'); P.SHAKE.push([w(358.3), 1]); hit('VN', 358.3, 80); ev(358.3, 'VN frozen');
  const VB = { x: GC.x + 2300 * cos(.41), y: GC.y + 2300 * sin(.41) };   // stage 3 (17.12): .35 → .41 — the ice block now rolls on a line free of trunks (the same 2300 from the gas centre)
  act('VN', 358.4, 999, 'fn', { fn: (s, u, t) => { const k = eio(cl((t - .8) / 3.2)), th = k * 9, cx = lerp(C2.x - 60, VB.x, k), cy = lerp(C2.y + 10, VB.y, k) - R; return { x: cx - R * Math.sin(th), y: cy + R * Math.cos(th), rot: th,   /* 19.12: rolls about its CENTRE (the ball rotates about its foot) — stays centred in the ice cube */ f: { brow: 'worried', wide: 1, mouth: 'wavyP' } }; } });
  act('VN', 358.4, 999, 'alpha', { a: 1 });
  // fix1 19.12: the owner's allowed stops (no idle shuffle; tools/still_check.mjs skips them): frozen in the ice, caught in the pit, hiding behind the boulder, stunned
  P.STILL = [['VN', w(358.3), w(999), 'frozen'], ['ES', w(354.25), w(355.0), 'trapped (pit)'], ['KR', w(365.2), w(368), 'hiding'], ['MA', w(59.1), w(60.2), 'stunned'], ['TR', w(294.9), w(296), 'stunned']];
  fx(358.4, 372, 1e9, (g, s) => { const p = pos('VN', s); if (s < outAt('VN') + 1.2) { const th = p.rot || 0, cx = p.x + R * Math.sin(th), cy = p.y - (p.air || 0) - R * Math.cos(th); g.save(); g.globalAlpha = .5; J.iceBlock(g, cx, cy + R * 1.225 + 4, R, s); g.restore(); } });   /* fix1 19.12 (owner): the ice semi-transparent, VN readable inside */
  out('VN', 0, { how: 'gas', dx: 0, dy: 0, h: 10, fd: .9 });
  shot(359.2, { fn: s => { const p = pos('VN', s); return { x: p.x - 80, y: p.y - 90, z: 1.4 }; } }, .5);

  // ======================= 6:05 EIGHT → THREE — KR (slow), ES, PL, CN, KE out; RU reflected by ID (slow) =======================
  shot(364.8, { on: 'KR', z: 1.6 }, 'fly'); fx(360, 372, 2640, (g, s) => boulder(g, 4960, 2642));   // KR's cover (storyboard 9:00 «KR прячется за камнем»), a real boulder since 17.12
  act('KR', 365.2, 368, 'face', { brow: 'worried' }); act('KR', 368, 369.6, 'fn', { fn: () => ({ f: { brow: 'worried', wide: 1, mouth: 'wavyP' } }) }); tr2('RU', [[340, 4600, 2300], [366, 4700, 2420], [369, 4720, 2440]]);
  bolt(369.3, 'RU', 'KR', .5, 1); P.SLOW.push({ s: w(369.5), d: .25, k: .5 }); out('KR', 369.6, { how: 'bolt', dx: 380, dy: 180, h: 300, fd: 1.4 }); ev(369.6, 'KR out');
  fx(369.6, 372.6, 1e9, (g, s, u) => A.medal(g, lerp(4950, 5300, eoc(u)), 2600 - 120 * sin(PI * cl(u * 1.5)) + 40 * u, s * 12)); sfx(369.8, 'battle/crit');
  shot(368.8, { on: ['RU', 'KR'], z: 1.5 }, .4);
  // ES: the grenade at GB — shot in the air — ES out by the volley
  shot(375.4, { on: ['ES', 'GB'], z: 1.45 }, 'fly');
  fx(376.2, 377.0, 1e9, (g, s, u) => { const a = pos('ES', s), b = pos('GB', s); A.iceBurst(g, lerp(a.x, b.x, u * .5), lerp(a.y, b.y, u * .5) - 200 * sin(PI * u * .5) - 60, 0, .2); });
  fx(377.0, 378.0, 1e9, (g, s, u) => { const a = pos('ES', s), b = pos('GB', s); A.iceBurst(g, lerp(a.x, b.x, .5), lerp(a.y, b.y, .5) - 260, u, .8); }); sfx(377, 'battle/freeze'); sfx(376.8, 'battle/shot', -4);
  volley(378.8, 'GB', 5040, 2330, 3, .2); out('ES', 379.6, { how: 'boom', dx: 420, dy: 120, h: 380, fd: 1.4 }); ev(379.6, 'ES out');
  // PL charges ID — ID throws him over (silat counter)
  shot(383.6, { on: ['PL', 'ID'], z: 1.55 }, 'fly'); act('ID', 384.6, 385.6, 'squash', { k: .25 }); act('ID', 384.8, 385.6, 'face', { brow: 'angry' });
  out('PL', 385.6, { how: 'flip', x0: 4520, y0: 2260, dx: -560, dy: 40, h: 320, spin: 10, fd: 1.3 }); sfx(385.4, 'battle/crit'); P.SHAKE.push([w(385.6), 1]); ev(385.6, 'PL out');
  // CN: kung fu at RU — the boomerang — RU's bolt (CN out)
  shot(393.4, { on: ['CN', 'RU'], z: 1.45 }, 'fly'); tr2('RU', [[388, 4400, 2100], [393, 4380, 2080]]);
  fx(395.0, 395.9, 1e9, (g, s, u) => { const a = pos('CN', s), b = pos('RU', s); g.save(); g.translate(lerp(a.x, b.x, u), lerp(a.y, b.y, u) - 80); g.rotate(s * 25); A.glyph('boomerang')(g); g.restore(); });
  bolt(395.8, 'RU', 'CN'); out('CN', 396.2, { how: 'bolt', dx: -460, dy: -120, h: 340, fd: 1.4 }); ev(396.2, 'CN out');
  // KE runs from the gas straight into GB — a volley
  shot(400.6, { on: ['KE', 'GB'], z: 1.4 }, 'fly'); act('GB', 402.4, 403.2, 'face', { happy: 1 }); volley(403.2, 'GB', 4780, 2330, 3, .15); out('KE', 403.9, { how: 'boom', dx: 380, dy: 220, h: 380, fd: 1.4 }); ev(403.9, 'KE out');
  shot(404.8, { at: [4500, 2150], z: 1.3 }, .6);
  // RU's bolt at ID — reflected (slow 1 s)
  shot(410.4, { on: ['RU', 'ID'], z: 1.5 }, .5);
  fx(410.8, 411.6, 1e9, (g, s, u) => { const a = pos('RU', s), b = pos('ID', s), back = u > .5; const q = back ? (u - .5) * 2 : u * 2;
    J.chain(g, back ? [[b.x + 40, b.y - 100], [lerp(b.x, a.x, q * .5), lerp(b.y, a.y, q * .5) - 140], [lerp(b.x, a.x, q), lerp(b.y, a.y, q) - 60]] : [[a.x + 40, a.y - 100], [lerp(a.x, b.x, q * .5), lerp(a.y, b.y, q * .5) - 140], [lerp(a.x, b.x, q), lerp(a.y, b.y, q) - 60]], s); });
  sfx(410.8, 'jungle/chain_lightning'); P.STRIKE.push([w(410.8), 'RU']); act('ID', 410.9, 411.4, 'squash', { k: .2 }); P.SLOW.push({ s: w(411.3), d: .25, k: .5 });
  out('RU', 411.6, { how: 'bolt', dx: -520, dy: -60, h: 420, fd: 1.5 }); sfx(411.6, 'battle/crit'); P.SHAKE.push([w(411.6), 1.5]); ev(411.6, 'RU out');

  // ======================= 6:50 THE FINAL: GB vs ID — rockets vs coconuts; ID lures GB into the gas; the reflected rocket (slow + freeze) =======================
  shot(420.6, { on: ['GB', 'ID'], z: 1.35 }, .6);
  volley(425.0, 'GB', 4420, 2060, 3, .25);
  const coco = (s0, n) => { for (let i = 0; i < n; i++) { const t0 = s0 + i * .28; fx(t0, t0 + .7, 1e9, (g, s, u) => { const a = pos('ID', s), b = pos('GB', s); A.coconut(g, lerp(a.x, b.x + (i - 1) * 60, u), lerp(a.y, b.y, u) - 70 - 220 * sin(PI * u), 22, 1, s); });
      fx(t0 + .7, t0 + 1.4, 2100, (g, s, u) => { const b = pos('GB', s); A.boom(g, b.x + (i - 1) * 60, b.y + 10, u, .6, '#FFC870'); }); } sfx(s0, 'jungle/coconut_barrage'); sfx(s0 + .7, 'battle/explosion', -6); P.STRIKE.push([w(s0 + .7), 'ID']); };
  act('ID', 425.6, 426.6, 'dodge', { dx: -40, dy: -20, h: 60 }); coco(427.2, 3); act('GB', 427.9, 429, 'dodge', { dx: 50, dy: 10, h: 40 }); volley(429.6, 'GB', 4950, 2150, 3, .2);
  act('ID', 430.2, 431.2, 'dodge', { dx: 40, dy: 10, h: 60 }); shot(431, { fn: s => { const a = pos('GB', s), b = pos('ID', s); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 60, z: 1.45 }; } }, .6);
  act('GB', 437.4, 443.4, 'face', {}); fx(438, 441.6, 1e9, (g, s) => { const p = pos('GB', s); g.save(); g.translate(p.x - 70, p.y - 60); g.fillStyle = '#FFFFFF'; g.strokeStyle = '#1A1428'; g.lineWidth = 4; g.beginPath(); g.roundRect(-16, -18, 32, 28, 6); g.fill(); g.stroke(); g.restore(); });
  fx(442.6, 443.6, 1e9, (g, s, u) => { const a = pos('GB', s), b = pos('ID', s), back = u > .55, q = back ? (u - .55) / .45 : u / .55, x0 = back ? b.x : a.x, y0 = back ? b.y : a.y, x1 = back ? a.x : b.x, y1 = back ? a.y : b.y;
    A.rocket(g, lerp(x0, x1, q), lerp(y0, y1, q) - 80, Math.atan2(y1 - y0, x1 - x0), s); }); sfx(442.6, 'battle/shot'); P.STRIKE.push([w(442.6), 'GB']); act('ID', 443.0, 443.4, 'squash', { k: .25 });
  P.SLOW.push({ s: w(443.35), d: .25, k: .5 }, { s: w(443.6), hold: .3 }); out('GB', 443.6, { how: 'boom', dx: 380, dy: -40, h: 420, fd: 1.6, mouth: 'wavyP' }); sfx(443.6, 'battle/explosion'); P.SHAKE.push([w(443.6), 1.8]); ev(443.6, 'GB out');
  // owner 19.12 (answer to step 2): no standing apart in the duel — an exchange with what they already have: ID's coconuts, GB dodges and fires his rockets, ID dodges.
  //   Visual only (coco / volley carry no damage): the HP, the heal and the outcome are untouched. 1) the duel's start 417.5–423; 2) around GB's tea 436.4–442.4.
  for (const [id, ph] of [['GB', 0], ['ID', Math.PI]]) act(id, 411.8, 443.5, 'fn', { fn: (s, u, t, q) => { const k = sm(cl(u * 12)) * sm(cl((1 - u) * 45)); return { x: q.x + k * 75 * Math.sin(2.1 * s + ph), y: q.y + k * 42 * Math.cos(2.1 * s + ph) }; } });   // they circle each other all the duel long (in pos(): the throws follow them)
  coco(412.9, 2); act('GB', 413.4, 414.3, 'dodge', { dx: -60, dy: 30, h: 50 }); volley(414.6, 'GB', 4300, 2210, 3, .22); act('ID', 414.9, 415.8, 'dodge', { dx: 70, dy: -30, h: 70 }); coco(416.3, 2); act('GB', 416.7, 417.6, 'dodge', { dx: 60, dy: -20, h: 50 });
  coco(418.2, 3); act('GB', 418.8, 419.8, 'dodge', { dx: 70, dy: -30, h: 60 }); volley(420.0, 'GB', 4210, 2220, 3, .22); act('ID', 420.3, 421.2, 'dodge', { dx: -70, dy: 40, h: 70 });
  coco(421.6, 2); act('GB', 422.0, 422.9, 'dodge', { dx: -50, dy: 30, h: 50 }); act('ID', 422.9, 423.6, 'hop', { h: 40, n: 2 });
  coco(436.6, 3); act('GB', 437.2, 438.1, 'dodge', { dx: 70, dy: 20, h: 50 }); volley(439.0, 'GB', 5110, 2050, 3, .2); act('ID', 439.4, 440.3, 'dodge', { dx: -80, dy: -20, h: 70 });
  coco(440.6, 2); act('GB', 441.0, 441.9, 'dodge', { dx: -60, dy: 10, h: 40 });  shot(442.2, { fn: s => { const a = pos('GB', s), b = pos('ID', s); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 70, z: 1.6 }; } }, .4);

  // ======================= 7:25 THE HELICOPTER — ID climbs the ladder, the window, the pull-back over the gassed island =======================
  shot(447.8, { on: 'ID', z: 1.35 }, .8); sfx(447.8, 'jungle/gas_hiss', -6); sfx(448.6, 'jungle/waterfall', -8);
  const HX = 4420, HY = 2050, hAlt = s => s < w(451) ? 1600 - 1080 * eoc(seg(s, w(448.6), w(451))) : s < w(462) ? 520 : 520 + 2400 * sm(seg(s, w(462), w(472)));
  const hX = s => HX + (s > w(466) ? 3000 * sm(seg(s, w(466), w(472))) : 0);
  act('ID', 453.4, 999, 'fn', { fn: (s, u, t) => ({ x: HX, y: HY, hide: true }) });
  P.FX.push({ a: w(448.6), b: w(473), y: 1e9 - 2, draw: (g, s) => { const sw = .1 * sin(s * 1.6), e = J.heli(g, hX(s), HY, 55, { alt: hAlt(s), t: s, ladder: seg(s, w(451.2), w(452.6)), swing: sw });
      if (e && s >= w(453.4)) { const hg = J.ladderHang(g, e.x, e.y, R, s, { swing: sw * .5 }); window.FUF.ball(g, { id: 'ID', x: hg.x, y: hg.y + R, r: R, t: s, shadow: 0, mouth: s > w(454) && s < w(454.7) ? 'wheeP' : (Math.floor(s / 3) % 2 ? 'smugP' : 'smileT'), happy: 1, brow: 'up', look: [0, -.2], over: [...(CLIB.outfit('ID', s, 'survival').over || [])], under: [...(CLIB.outfit('ID', s, 'survival').under || [])], props: [] }); hg.hands();
        if (window.BT_FACES) { const M = g.getTransform(); window.BT_FACES.push({ id: 'ID', x: M.a * hg.x + M.e, y: M.d * hg.y + M.f, r: R * M.a, mouth: s > w(454) && s < w(454.7) ? 'wheeP' : (Math.floor(s / 3) % 2 ? 'smugP' : 'smileT'), talk: s > w(454) && s < w(454.7) }); } } } });
  sfx(448.6, 'jungle/helicopter'); ev(448.6, 'helicopter'); ev(451.2, 'ladder'); ev(453.4, 'ID grabs'); ev(462, 'heli rises'); ev(466, 'heli leaves');
  shot(449.8, { at: [HX, HY - 260], z: 1.1 }, .8); shot(453.0, { at: [HX, HY - 130], z: 1.25 }, .6);
  P.WIN.push({ a: w(459.6), b: w(464), text: 'YOUR CHAMPION: INDONESIA', mood: 'smileT' });
  shot(462, { fn: s => { const u = sm(seg(s, w(462), w(471))); return { x: lerp(HX, 5400, u), y: lerp(HY - 600, 3200, u), z: Math.exp(lerp(Math.log(1.1), Math.log(.2), u)) }; } }, .6);
  P.LOW.push([w(462), w(472)]); P.NOHUD.push([w(462), w(472)]); P.END_SCREEN = w(466);   // 17.12: the heli leaves → the pull-back to the whole island = the closing shot (stop-list p.9 «конечная заставка не в счёт»)

  // ======================= the ACTIONS for the stop-list (speed), music sections =======================
  P.ACTIONS.push([w(33.6), w(34.9), 'ZA tackle'], [w(43.2), w(44.6), 'TR throw'], [w(106), w(107.4), 'jaguar leap'], [w(118.6), w(120.4), 'PH jump'], [w(252.6), w(258.4), 'DE flight'],
    [w(296), w(297.4), 'KR hive'], [w(358.4), w(362.4), 'ice block rolls'], [w(410.8), w(412.2), 'reflected bolt'], [w(442.6), w(444), 'reflected rocket']);
  P.MUSIC = [[0, 'You Know Me'], [80.5, 'Matterhorn'], [163.6, 'Radar'], [219.6, 'Sagas'], [316, 'Death Duel'], [417, 'Helios']].map(([s, n]) => [w(s), n]);
  Object.assign(P, { W: w, GAT: gAt, JG: jg, GO: w(26.6), SNARE });   // for the fight layer (jungle1_combat.js)
  return P;
  function boulder(g, x, y) { g.save(); g.translate(x, y); g.fillStyle = 'rgba(30,24,20,.3)'; g.beginPath(); g.ellipse(10, 0, 150, 26, 0, 0, TAU); g.fill();
    const lob = [[-70, -60, 70, 62], [10, -92, 92, 92], [80, -50, 62, 52]]; g.strokeStyle = '#1A1428'; g.lineWidth = 6;
    g.beginPath(); for (const [cx, cy, rx, ry] of lob) { g.moveTo(cx + rx, cy); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); } g.rect(-138, -40, 280, 40); g.stroke();
    const gr = g.createLinearGradient(-130, -180, 120, 0); gr.addColorStop(0, '#B8B2A4'); gr.addColorStop(.5, '#8C8678'); gr.addColorStop(1, '#5C574E'); g.fillStyle = gr;
    g.beginPath(); for (const [cx, cy, rx, ry] of lob) { g.moveTo(cx + rx, cy); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); } g.rect(-138, -40, 280, 40); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-20, -150, 40, 14, -.3, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-92, -96, 22, 10, -.5, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(30,26,24,.7)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, -170); g.lineTo(34, -130); g.lineTo(22, -100); g.lineTo(40, -64); g.moveTo(34, -130); g.lineTo(60, -118); g.moveTo(-60, -40); g.lineTo(-40, -14); g.stroke();
    g.fillStyle = '#5A9A3A'; g.strokeStyle = '#1A1428'; g.lineWidth = 3; for (const [mx, my, r] of [[-60, -118, 26], [-30, -136, 20], [96, -92, 18], [-120, -40, 16]]) { g.beginPath(); g.arc(mx, my, r, PI, TAU); g.quadraticCurveTo(mx + r, my + 8, mx, my + 6); g.quadraticCurveTo(mx - r, my + 8, mx - r, my); g.fill(); g.stroke(); }
    g.restore(); }  function tr2(id, keys) { const L = P.TRACK[id]; for (const [s, x, y, o] of keys) { const S0 = w(s); const i = L.findIndex(k => k[0] > S0); const k = [S0, x, y, o]; if (i < 0) L.push(k); else L.splice(i, 0, k); } }
};
