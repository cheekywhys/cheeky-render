// d2/emo_scenes.js — ball_emotions_sheet_1 (19.12): the test sheet of d2/ball_rig.js E10, map C (satellite, d2/sat_scenes.js), 14 s, 2 Gemini voices.
//   0–3.5   ЛЕПЁШКА: Brazil falls, splats into a ragged blot, only bulging trembling eyes + shock bolts, the drops crawl back, «pop», hop, head shake
//   3.5–7.5 СПОР: Britain and France at the Channel; the speaker rolls to the other and leans, the mouth follows the loudness of the voice;
//           on France's line Britain gets ШОК (E10.shock)
//   7.5–14  10 emotions of E10 in close-up on the Brazil ball, 0.6 s each, every switch a click (+ a small camera push), then calm
// PROBE.draw(c, T) at 1080×1920 (PROBE.prepare(T) first: tiles). Same page API as d2/rig_probe_scenes.js (window.PROBE).
window.PROBE = (() => {
  const { ease, cl, lerp } = ART, sin = Math.sin, cos = Math.cos, exp = Math.exp, TAU = Math.PI * 2;
  const seg = (T, a, b) => cl((T - a) / (b - a), 0, 1), eoc = x => 1 - (1 - x) ** 3;
  const { MERC: P, toS, prepareSat, drawSat } = SAT.api;
  const X = lon => P.x(lon), Y = lat => P.y(lat);

  // ================= timing =================
  const END = 14.0;
  const T_HIT = .62, T_G = [2.2, 2.62], T_B = 3.5, T_C = 7.5, DUR_E = .6;      // impact; gather → pop; the dialogue; the close-ups
  const L_UK = { who: 'GB', start: 3.75, env: 'UK' }, L_FR = { who: 'FR', start: 5.85, env: 'FR' };
  const lineEnd = L => L.start + (window.EMO_ENV ? EMO_ENV[L.env].dur : 1.5);
  const T_SHOCK = 6.15, T_FRANGRY = 5.0;                                       // UK shock on «HAVE»; France frowns at «crime»
  const E_LIST = RIG.EMO10.map((emo, i) => ({ t: T_C + i * DUR_E, emo })).concat([{ t: T_C + 10 * DUR_E, emo: 'calm' }]);

  // ================= places (Mercator world) + cameras =================
  const SW = 940 / (X(-34.79) - X(-73.99));                     // Brazil ≈ 940 px across
  const GA = [-51.0, -11.5], GC = [-47.5, -15.0];               // part A ground (Mato Grosso / Goiás), part C (Goiás)
  const CAM_A = { cx: X(GA[0]), cy: Y(GA[1]), s: SW * 1.7, ox: 540, oy: 1240 };
  const CAM_C = { cx: X(GC[0]), cy: Y(GC[1]), s: SW * 2.6, ox: 540, oy: 1420 };
  const UK = [-1.2, 51.05], FR = [2.2, 49.45], MID = [(UK[0] + FR[0]) / 2, (UK[1] + FR[1]) / 2];
  const SB = 560 / (X(FR[0]) - X(UK[0]));
  const CAM_B = { cx: X(MID[0]), cy: Y(MID[1]), s: SB, ox: 565, oy: 1130 };
  const RA = 210, RB = 165, RC = 380;                            // ball radii (px) per part
  function camAt(T) {
    let cam;
    if (T < T_B) { cam = { ...CAM_A }; const q = T - T_HIT; if (q >= 0 && q < .24) { const d = exp(-q / .07); cam.ox += 20 * d * sin(q * 95); cam.oy += 16 * d * cos(q * 81); } cam.s *= 1 + .02 * seg(T, 0, T_B); }
    else if (T < T_C) { cam = { ...CAM_B }; cam.s *= 1 + .03 * ease.io(seg(T, T_B, T_C)); }
    else { cam = { ...CAM_C }; const i = Math.floor((T - T_C) / DUR_E), u = T - T_C - i * DUR_E; if (i <= 10) cam.s *= 1 + .025 * exp(-u / .12) * (u > .0 ? 1 : 0); }
    const ph = TAU * T / 4; cam.s *= 1.006 + .005 * sin(ph); cam.ox += 3 * sin(1.3 * ph); cam.oy += 3 * cos(ph);
    cam.z = cam.s / SW; return cam;
  }

  // ================= balls =================
  const base = (id, g, r, T) => ({ id, x: g[0], y: g[1], r, t: T, air: 0, rot: 0, sx: 1, sy: 1, flagDraw: RIG.FLAG[id], inside: [], over: [], props: [], shadow: 1 });
  function finish(b, s, m, T, seed) { const id = RIG.idle(T, seed, { breathAmp: .01 }); const v = RIG.vol(s + m.s + id.s); b.sx = v.sx; b.sy = v.sy; b.rot += m.rot; b.x += m.jx * b.r; return v; }
  // part A
  function ballA(T, cam) {
    const g = toS(cam, X(GA[0]), Y(GA[1]));
    if (T < T_HIT) { const b = base('BR', g, RA, T), k = T / T_HIT; b.air = 900 * (1 - k * k); const m = RIG.emo10(b, 'shock', T, T); b.look = [0, .6]; const v = finish(b, .25 * k, m, T, 1); return { b, v }; }
    const u = T - T_HIT;
    if (T < T_G[1]) return { splat: { x: g[0], y: g[1], r: RA, u, t: T, gather: [T_G[0] - T_HIT, T_G[1] - T_HIT], flagDraw: RIG.FLAG.BR, cols: RIG.FLAGCOL.BR } };
    const q = RIG.unsplat(T - T_G[1]), b = base('BR', g, RA, T); b.air = q.air * RA; b.rot = q.rot; b.look = [.5 * sin(TAU * 4 * (T - T_G[1])), 0];
    const m = RIG.emo10(b, 'calm', T - T_G[1], T), v = finish(b, q.s, m, T, 1); return { b, v };
  }
  // part B: who talks, the roll toward the other + the lean
  function ballB(T, cam, who) {
    const L = who === 'GB' ? L_UK : L_FR, O = who === 'GB' ? L_FR : L_UK, dir = who === 'GB' ? 1 : -1, ge = who === 'GB' ? UK : FR;
    const g = toS(cam, X(ge[0]), Y(ge[1])), b = base(who, g, RB, T), e0 = L.start - .12, e1 = lineEnd(L);
    const roll = .45 * (ease.io(seg(T, e0 - .15, e0 + .15)) - ease.io(seg(T, e1, e1 + .3)));
    let back = 0; if (who === 'GB') back = -.15 * ease.o(seg(T, T_SHOCK, T_SHOCK + .12)) + .15 * ease.io(seg(T, 7.0, 7.4));
    b.x += dir * (roll + back) * RB; b.rot = dir * (roll + back) * .3 + dir * .1 * seg(T, e0, e0 + .2) * (1 - seg(T, e1, e1 + .2));   /* a roll + a lean, ≤ ≈ 13° so the face stays frontal */
    const talking = T >= L.start && T < e1, tl = RIG.talk(window.EMO_ENV && EMO_ENV[L.env], T - L.start);
    let emo = 'calm', u = T - T_B, s = 0;
    if (who === 'GB' && T >= T_SHOCK) { emo = 'shock'; u = T - T_SHOCK; s += RIG.click(u); }
    if (who === 'FR' && T >= T_FRANGRY && T < T_FRANGRY + .3) s += RIG.click(T - T_FRANGRY);
    b.browMood = who === 'GB' ? 'smug' : T >= T_FRANGRY ? 'angry' : '';
    b.talk = talking ? tl : -1; b.look = [dir * .85, who === 'GB' ? .25 : -.2];
    if (talking) s += .05 * Math.max(0, tl) * sin(TAU * 3 * (T - L.start));      // the body bobs with the words
    const m = RIG.emo10(b, emo, u, T), v = finish(b, s, m, T, who === 'GB' ? 2 : 3);
    if (talking) b.mouth = tl > .15 ? 'talkO' : 'talkC';
    return { b, v };
  }
  // part C: the close-ups
  function ballC(T, cam) {
    const g = toS(cam, X(GC[0]), Y(GC[1])), b = base('BR', g, RC, T), em = RIG.emote(T, E_LIST);
    const m = RIG.emo10(b, em.emo, em.u, T), v = finish(b, em.s, m, T, 4); b.look = [0, 0]; return { b, v, emo: em.emo };
  }
  function ballAt(T, cam) { if (T < T_B) return ballA(T, cam); if (T >= T_C) return ballC(T, cam); return ballB(T, cam, 'GB'); }

  // ================= draw =================
  const PATH = {};
  async function prepare(T) { await prepareSat(camAt(cl(T, 0, END - 1e-6))); }
  function draw(c, T) {
    T = cl(T, 0, END - 1e-6);
    const cam = camAt(T); if (window.TL) TL.cam(cam.z);
    c.setTransform(1, 0, 0, 1, 0, 0);
    drawSat(c, cam);
    const out = code => SAT.api.outline(c, cam, PATH[code] || (PATH[code] = SAT.api.pathOf(TZGEO.countries[code].r, P)), 2.4);
    if (T < T_B || T >= T_C) { out('076'); const R = T < T_B ? ballA(T, cam) : ballC(T, cam);
      if (R.splat) { const sp = RIG.splat(c, R.splat); if (window.TL) TL.obj(c, 'BR', sp.cx, sp.cy, Math.max(sp.rx, sp.ry)); } else RIG.draw(c, R.b); }
    else { out('826'); out('250'); RIG.draw(c, ballB(T, cam, 'GB').b); RIG.draw(c, ballB(T, cam, 'FR').b); }
    c.save(); c.translate(540, 960); c.scale(1, 1920 / 1080); const g = c.createRadialGradient(0, 0, 0, 0, 0, .75 * 1080); g.addColorStop(.55, 'rgba(0,0,5,0)'); g.addColorStop(1, 'rgba(0,0,5,.25)'); c.fillStyle = g; c.fillRect(-540, -540, 1080, 1080); c.restore();
    return { cam };
  }

  const f3 = v => +v.toFixed(3);
  const SCN = [T_HIT, 1.2, 1.7, T_G[0], T_G[1], 3.0, T_B, 4.0, 4.6, 5.2, L_FR.start, T_SHOCK, 6.8, T_C, ...RIG.EMO10.map((e, i) => T_C + (i + 1) * DUR_E)];
  const tlMeta = () => ({ end: END, cuts: [T_B, T_C], scenes: SCN.map(f3), firstEvent: 0, music: 'none', title: { present: false, required: false },
    speech: [L_UK, L_FR].map(L => ({ who: L.who, start: f3(L.start), end: f3(lineEnd(L)) })),
    actions: [{ start: 0, end: T_G[0], name: 'fall_splat_shock_eyes' }, { start: T_G[0], end: T_B, name: 'gather_pop_hop_headshake' },
      { start: T_B, end: f3(L_FR.start - .1), name: 'uk_rolls_in_talks' }, { start: f3(L_FR.start - .1), end: T_C, name: 'fr_rolls_in_answers_uk_shock' },
      { start: T_C, end: END, name: 'ten_emotion_clicks_then_calm' }],   /* one action: the task sets 0.6 s per emotion (p.4 judges actions ≥ 0.8 s) */
    effects: [{ start: T_HIT, end: f3(T_HIT + .24), name: 'impact_shake' }]   /* the shock bolts belong to the face (not a camera effect) */,
    mustSee: [] });
  const tiles = () => { const s = new Set(); for (let i = 0; i <= Math.ceil(END * 60); i++) for (const v of SAT.visibleTiles(camAt(cl(i / 60, 0, END - 1e-6)))) s.add(`assets_big/satellite/tiles/${v.z}/${v.ty}/${v.tx}.jpg`); return [...s].sort(); };
  const volume = () => { let lo = 9, hi = 0; for (let i = 0; i < END * 60; i++) { const T = i / 60, R = ballAt(T, camAt(T)); if (!R.v) continue; const k = R.v.sx * R.v.sy; lo = Math.min(lo, k); hi = Math.max(hi, k); } return { min: +lo.toFixed(4), max: +hi.toFixed(4) }; };
  // the face sheet: 10 emotions × the given flags, each at its peak moment
  const PEAK = { shock: .25, horror: .25, boil: .45, smirk: .3, laugh: .1, cry: .35, eyespop: .15, jaw: .25, sly: .3, sweat: .45 };
  function faces10(c, ids, W = 300, H = 400) {
    ids.forEach((id, row) => RIG.EMO10.forEach((emo, i) => { const b = { id: id + i, x: W * i + W / 2, y: H * row + 290, r: 105, t: 1, air: 0, rot: 0, sx: 1, sy: 1, look: [0, 0], shadow: 0, keyMode: false, flagDraw: RIG.FLAG[id], inside: [], over: [], props: [] };
      RIG.emo10(b, emo, PEAK[emo], 1 + PEAK[emo]); FUF.ball(c, b); c.fillStyle = '#fff'; c.font = 'bold 30px Arial'; c.textAlign = 'center'; c.fillText(`${i + 1} ${emo}`, W * i + W / 2, H * row + 385); })); }
  // the splat crop for the per-frame sheets: [x, y, r] of the ball / blot
  const focus = T => { const cam = camAt(T), R = ballAt(T, cam); if (R.splat) return [R.splat.x, R.splat.y - .3 * RA, RA * 1.6]; return [R.b.x, R.b.y - R.b.air, R.b.r]; };
  return { prepare, draw, END, camAt, ballAt, tlMeta, tiles, volume, faces10, focus };
})();
