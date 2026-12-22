// d2/cg2_scenes.js — controlled_germany_2: the remake of «Countries that Once Controlled GERMANY» to the reference second by second
// (notes/refs/satellite/sat_ref_controlled_poland.mp4). Map C (satellite) + flag window (d2/sat_scenes.js api), flags flags_gemini as they are.
// The flag lies on the WHOLE territory of the conqueror at that time (d2/data/cg2_terr.js); the % is Germany-only (d2/data/cg_terr.js).
// Music: Raya (Ultra Slowed) ×1.07 from 7.38 s of the file; grid music_lib/записи/raya_u107_beats.json (16ths 0.1707 s, hits = onsets).
// Same interface as d2/cg_scenes.js (window.CG): prepare(t), draw(c, t), meta(), tlMeta(), setTLCanvas(), tilesAt(t), camAt(s, t), SC, DUR.
window.CG = (() => {
  const A = SAT.api, M = A.MERC, T = window.CGTERR, T2 = window.CG2TERR, PI = Math.PI;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const eio = k => (k = cl(k, 0, 1), k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2), eoc = k => 1 - (1 - cl(k, 0, 1)) ** 3;
  const eob = k => { k = cl(k, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };   // easeOutBack
  const ramp = (t, a, b) => cl((t - a) / (b - a), 0, 1);
  const f3 = v => +v.toFixed(3);
  const DUR = 16.06;   // ends on the hit 16.06 (track 23.44 s)

  // ---------- geometry ----------
  const path = rs => { const p = new Path2D(); for (const r of rs) { r.forEach(([lo, la], i) => i ? p.lineTo(M.x(lo), M.y(la)) : p.moveTo(M.x(lo), M.y(la))); p.closePath(); } return p; };
  const bboxW = rs => { let b = [1e9, 1e9, -1e9, -1e9]; for (const r of rs) for (const [lo, la] of r) { const x = M.x(lo), y = M.y(la); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } return b; };
  const uniB = (...bs) => [Math.min(...bs.map(b => b[0])), Math.min(...bs.map(b => b[1])), Math.max(...bs.map(b => b[2])), Math.max(...bs.map(b => b[3]))];
  const sizeW = b => Math.sqrt((b[2] - b[0]) * (b[3] - b[1]));
  const LL = (lo, la) => [M.x(lo), M.y(la)];
  const R = {};   // rings
  R.DE = T.DE; R.su_zone = T2.su.zone; R.su_west = T2.su.west; R.se_all = T2.se.all; R.se_in = T2.se.in; R.se_out = T2.se.out; R.se_sweden = T2.se.sweden;
  R.nl_all = T2.nl.all; R.nl_nld = T2.nl.nld; R.nl_de = T2.nl.de; R.us = T2.us.all;
  const FRP = Object.keys(T2.fr).sort(); for (const k of FRP) R['fr_' + k] = T2.fr[k];
  const P = {}, BB = {}; for (const k in R) { P[k] = path(R[k]); BB[k] = bboxW(R[k]); }
  const DEP = P.DE, DEB = BB.DE;
  BB.fr_all = uniB(...FRP.map(k => BB['fr_' + k])); BB.su_all = uniB(BB.su_zone, BB.su_west);

  // picture box «cover» over world box b; pin = [wx, wy, fx, fy] puts picture point (fx, fy) on world point (wx, wy)
  function coverBox(code, b, pin) {
    const im = A.imgOf(code), asp = im.width / im.height;
    if (!pin) { const w = Math.max(b[2] - b[0], (b[3] - b[1]) * asp) * 1.02, h = w / asp; return [(b[0] + b[2]) / 2 - w / 2, (b[1] + b[3]) / 2 - h / 2, w, h]; }
    const [ax, ay, fx, fy] = pin, w = Math.max((ax - b[0]) / fx, (b[2] - ax) / (1 - fx), ((ay - b[1]) / fy) * asp, ((b[3] - ay) / (1 - fy)) * asp) * 1.02, h = w / asp;
    return [ax - fx * w, ay - fy * h, w, h];
  }

  // ---------- cameras (view = world point at screen (540, oy), zoom z: 1 = Germany 760 px wide) ----------
  const S0 = 760 / (DEB[2] - DEB[0]), OY = 1080, MAPY = [560, 1880];
  const V = (lo, la, z, oy = OY) => ({ x: M.x(lo), y: M.y(la), z, oy });
  const camOf = v => ({ cx: v.x, cy: v.y, s: S0 * v.z, ox: 540, oy: v.oy });
  const camMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), k)), oy: lerp(a.oy, b.oy, k) });
  const zoomV = (v, k) => ({ ...v, z: v.z * k });
  // fit: the box fills ≤ wFrac of the width and ≤ hFrac of the map area under the titles
  function fitV(b, wFrac = .9, hFrac = .92, area = MAPY) { const bw = (b[2] - b[0]) * S0, bh = (b[3] - b[1]) * S0;
    return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, z: Math.min(wFrac * 1080 / bw, hFrac * (area[1] - area[0]) / bh), oy: (area[0] + area[1]) / 2 }; }
  const V0 = V(10.45, 51.1, 1);
  let VT1 = V(21.6, 52.4, .38, 1180);  /* fix1: wide + east, west USSR ≈ half the frame */                     // Germany + the western edge of the USSR (Kaliningrad, Lithuania, Belarus, west Ukraine)
  const VSE0 = fitV(BB.se_sweden, .95, 1.0, [420, 1920]);   // Sweden fills the frame
  const VSE1 = fitV(BB.se_all, .98, .95, [600, 1700]);     // the whole Swedish Empire; fix1: German pieces well inside the frame (not on the bottom edge)
  const VSE_MID = fitV(uniB(BB.se_sweden, BB.se_in), .98, 1.0, [455, 1510]);   // fix2: whole Sweden under the counter, German pieces at 75–80 % of the height (clear of the YouTube caption)
  const VSE2 = V(11.3, 53.6, 1.45, 1200);                   // the German pieces (Bremen-Verden … Pomerania)
  const VNL = fitV(BB.nl_nld, .88, .9);                     // the Netherlands ≥ 70 % of the width
  const VNL2 = fitV(bboxW(T2.nl.de.filter(r => r[0][1] < 51.3)), .3, .5);   // the dive: Selfkant ≥ 150 px as in draft 1 (with Elten too, 0.9° apart, Selfkant is only ≈ 95 px)
  const VFR = fitV(BB.fr_all, .98, .95);                    // the French Empire 1811
  const VUS0 = V(11.45, 49.25, 6.6, 960);                   // inside the US zone: the flag fills the screen
  const VUS1 = fitV(BB.us, .9, .92);

  // ---------- timeline (s): hits of the track (onsets) — see raya_u107_beats.json ----------
  const H = { bass: 1.11, flood: 1.92,   /* fix1: 16th grid 0.062 + 11·0.1707 = 1.94 −1 frame; glitch 0.06 s, clean by 1.98 */ punch: 2.64, back: 3.32, T2: 4.00, se_pull: [4.40, 5.17], se_count: 5.30, se_fade: [5.86, 6.21], T3: 6.72,
    nl_dive: [7.40, 7.89], nl_count: 7.89, T4: 9.27, fr_pieces: [9.61, 9.78, 9.95, 10.12, 10.30], fr_count: 10.98, T5: 12.16, us_pull: [12.20, 13.36],
    us_count: [13.36, 13.90], rival: 14.04, T6: 14.72, de_pop: 14.72,   /* fix1: pops inside the smear (on the cut hit), stands whole by 14.97 */ end_fade: 15.86 };
  const WIPE = .25;
  const SC = [
    { id: 'T0', t0: 0, t1: H.bass, title: null },
    { id: 'T1', t0: H.bass, t1: H.T2, title: 'SOVIET UNION', code: 'su', pct: T.pct.su, count: [2.70, 3.00] },
    { id: 'T2', t0: H.T2, t1: H.T3, title: 'SWEDEN', code: 'se', pct: T.pct.se, count: [H.se_count, H.se_count + .2] },
    { id: 'T3', t0: H.T3, t1: H.T4, title: 'NETHERLANDS', code: 'nl', pct: T.pct.nl, count: [H.nl_count, H.nl_count + .3] },
    { id: 'T4', t0: H.T4, t1: H.T5, title: 'FRANCE', code: 'fr', pct: T.pct.fr, count: [H.fr_count, H.fr_count + .3] },
    { id: 'T5', t0: H.T5, t1: H.T6, title: 'USA', code: 'us', pct: T.pct.us, count: H.us_count, slow: true, rival: H.rival },
    { id: 'T6', t0: H.T6, t1: DUR, title: null },
  ];
  const sceneAt = t => SC.find(s => t < s.t1) || SC[SC.length - 1];
  const CUTS = [H.T2, H.T3, H.T4, H.T5, H.T6];   // smear transitions (T0 → T1 is one shot)

  // ---------- cameras per scene ----------
  const FB = {};
  function camView(s, t) {
    switch (s.id) {
      case 'T0': return zoomV(V0, 1 + .02 * eio(ramp(t, 0, H.bass)));
      case 'T1': {
        let v = camMix(zoomV(V0, 1.02), VT1, eoc(ramp(t, H.bass, H.bass + .16)));   // fix1: arrives by 1.27 (the west USSR whole at 1.3)
        v = zoomV(v, 1 + .03 * eio(ramp(t, H.bass + .16, H.punch)));
        return v; }
      case 'T2': {
        const a = zoomV(VSE0, 1 + .03 * eio(ramp(t, H.T2, H.se_pull[0])));
        let v = camMix(a, VSE1, eio(ramp(t, H.se_pull[0], H.se_pull[1])));
        v = camMix(v, VSE_MID, eio(ramp(t, H.se_pull[1] - .1, H.se_count)));   // fix1 (fix2: in place by 5.30): by the counter Sweden + the German pieces fill the frame
        return camMix(v, VSE2, eio(ramp(t, H.se_fade[0], H.se_fade[1] + .3))); }
      case 'T3': {
        const a = zoomV(VNL, 1 + .03 * eio(ramp(t, H.T3, H.nl_dive[0])));
        return t < H.nl_dive[0] ? a : camMix(a, zoomV(VNL2, 1 + .04 * eio(ramp(t, H.nl_dive[1], s.t1))), eoc(ramp(t, H.nl_dive[0], H.nl_dive[0] + .5))); }
      case 'T4': return zoomV(VFR, 1 + .04 * eio(ramp(t, H.T4, s.t1)));
      case 'T5': { const v = camMix(VUS0, VUS1, eio(ramp(t, H.us_pull[0], H.us_pull[1]))); return zoomV(v, 1 + .02 * eio(ramp(t, H.us_pull[1], s.t1))); }
      case 'T6': return zoomV(V0, 1 + .02 * eio(ramp(t, H.T6, DUR)));
    }
  }
  function camAt(s, t) {
    let cam = camOf(camView(s, t));
    if (s.id === 'T1' && t >= H.punch) {   // the punch into the hammer and sickle (0.1 s), hold, back at 3.32 (0.25 s)
      const fb = fboxOf(s), ex = fb[0] + fb[2] * .1765,   /* fix2: symbol box centred (blade tip was in the 5 % margin) */ ey = fb[1] + fb[3] * .32, zs = 900 / (fb[2] * .177);
      const k = eoc(ramp(t, H.punch, H.punch + .1)) * (1 - eio(ramp(t, H.back, H.back + .25))), drift = 1 + .03 * ramp(t, H.punch + .1, H.back);
      cam = { cx: lerp(cam.cx, ex, k), cy: lerp(cam.cy, ey, k), s: Math.exp(lerp(Math.log(cam.s), Math.log(zs * drift), k)), ox: 540, oy: lerp(cam.oy, 1060, k) };
    }
    if (s.count && !s.slow) { const k = t - s.count[1]; if (k > 0 && k < .3) cam.s *= 1 + .05 * Math.sin(PI * k / .3); }   // «pop» +5 % on the final number
    if (s.slow) { const k = t - s.count[1]; if (k > 0 && k < .3) cam.s *= 1 + .05 * Math.sin(PI * k / .3); }
    return cam;
  }
  // flag picture boxes (fixed to the map for the whole scene)
  // USSR: su.png has the emblem in its top-left corner. ONE frame over the zone + the west of the USSR makes the emblem ≈ 68 % of the territory width and at best
  // 53 % of it lies on painted land (pin search 17.12: 21.25 E 56.75 N). So: SU_MODE 'two' (default) = the same picture in two frames — the zone with the emblem
  // pinned near Wittenberg (12.5 E 52.0 N, 100 % of the symbol on the zone, off the West Berlin hole; draft 1) + its own frame on the west of the USSR.
  // SU_MODE 'one' = one frame for both (for comparison), emblem at 21.25 E 56.75 N.
  // fix1: the west USSR is tall (Karelia … Crimea) and the emblem sits in the top-left corner of su.png, so covering it makes the emblem huge.
  // 'sut' = su.png in the middle of a 3×3 field of its own plain red cloth (the lower-right quarter, mirrored, so the tiles join), edges feathered;
  // the emblem keeps its size and can be pinned anywhere. Colours untouched.
  const SUT_PAD = 3;
  function makeSUT() { const im = A.imgOf('su'), W = im.width, Hh = im.height, cv = document.createElement('canvas'); cv.width = W * SUT_PAD; cv.height = Hh * SUT_PAD;
    const g = cv.getContext('2d'), qw = W / 2, qh = Hh / 2;
    for (let j = 0; j < cv.height / qh; j++) for (let i = 0; i < cv.width / qw; i++) { g.save(); g.translate(i * qw + (i % 2 ? qw : 0), j * qh + (j % 2 ? qh : 0)); g.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1); g.drawImage(im, qw, qh, qw, qh, 0, 0, qw, qh); g.restore(); }
    const t = document.createElement('canvas'); t.width = W; t.height = Hh; const tg = t.getContext('2d'); tg.drawImage(im, 0, 0);
    tg.globalCompositeOperation = 'destination-in'; const e = .05 * W;
    for (const [x0, y0, x1, y1] of [[0, 0, e, 0], [W, 0, W - e, 0], [0, 0, 0, e], [0, Hh, 0, Hh - e]]) { const gr = tg.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); tg.fillStyle = gr; tg.fillRect(0, 0, W, Hh); }
    g.drawImage(t, W, Hh); A.setImg('sut', cv); }
  const SUT_F = [(1 + .182) / SUT_PAD, (1 + .32) / SUT_PAD];   // the emblem centre in 'sut'
  let SU_MODE = 'two', SU_WPIN = [27.5, 53.5];   // SU_WPIN: emblem centre of the west frame (pin search fix1)
  const SU_PIN = () => SU_MODE === 'two' ? [12.5, 52.0] : [21.25, 56.75];
  // fix1: the west frame covers only the part of the west USSR the T1 camera can see (+ margin) — so the emblem stays a readable size on it
  function vt1Box() { const c = camOf(VT1), m = 60 / c.s, w = BB.su_west;
    return [Math.max(w[0], c.cx - 540 / c.s - m), Math.max(w[1], c.cy - c.oy / c.s - m), Math.min(w[2], c.cx + 540 / c.s + m), Math.min(w[3], c.cy + (1920 - c.oy) / c.s + m)]; }
  // the 'sut' box: emblem centre on SU_WPIN, emblem width SU_EW degrees of longitude (fixed size, no cover maths)
  let SU_EW = 6.5;
  function sutBox() { const im = A.imgOf('sut'), [ax, ay] = LL(...SU_WPIN), w = SU_EW * (LL(1, 0)[0] - LL(0, 0)[0]) / .177 * SUT_PAD, h = w * im.height / im.width; return [ax - SUT_F[0] * w, ay - SUT_F[1] * h, w, h]; }
  function fboxOf(s) {
    if (FB[s.id]) return FB[s.id];
    const b = { T0: DEB, T6: DEB, T1: SU_MODE === 'two' ? BB.su_zone : BB.su_all, T2: BB.se_all, T3: BB.nl_all, T4: BB.fr_all, T5: BB.us }[s.id];
    const code = { T0: 'de', T6: 'de', T1: 'su', T2: 'se', T3: 'nl', T4: 'fr', T5: 'us' }[s.id];
    return FB[s.id] = coverBox(code, b, s.id === 'T1' ? [...LL(...SU_PIN()), .182, .32] : null);
  }

  // ---------- flag window with alpha / pop (drawn off screen, then laid on) ----------
  const OFF = {}; const off = (k, W, H) => { let v = OFF[k]; if (!v || v.width !== W) { v = OFF[k] = document.createElement('canvas'); v.width = W; v.height = H; } const x = v.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); return v; };
  function win(c, o, alpha = 1, pop = null) {
    if (alpha <= .003) return;
    const W = c.canvas.width, Hh = c.canvas.height;
    if (alpha >= .999 && !pop && !o.strict) { A.flagWindow(c, { style: 'sat', pic: true, ...o }); return; }
    const v = off('win', W, Hh), vc = v.getContext('2d'), mv = A.flagWindow(vc, { style: 'sat', pic: true, ...o });
    if (o.strict) { vc.setTransform(1, 0, 0, 1, 0, 0); vc.globalCompositeOperation = 'destination-in'; vc.drawImage(mv, 0, 0); vc.globalCompositeOperation = 'source-over'; }   // fix3: nothing outside the country mask (no ground shadow)
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = alpha;
    if (pop) { const [px, py, k] = pop; c.translate(px, py); c.scale(k, k); c.translate(-px, -py); }
    c.drawImage(v, 0, 0); c.restore();
  }
  const edgeOf = b => .03 * sizeW(b);
  const blob = (seed, Rw, k = 11) => A.blobPath(M, seed, Rw, k);
  const toScr = (cam, x, y) => [(x - cam.cx) * cam.s + cam.ox, (y - cam.cy) * cam.s + cam.oy];
  function farFrom(seed, b) { const [sx, sy] = LL(...seed); return Math.max(...[[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => Math.hypot(x - sx, y - sy))); }

  // ---------- scenes ----------
  function deFlag(c, cam, t, tPop, tOut) {   // the German flag pops in Germany's outline (scale 0.6 → 1, easeOutBack); tOut: dissolves in place (loop to frame 0)
    if (t < tPop) return;
    const k = .6 + .4 * eob(ramp(t, tPop, tPop + .25)), a = ramp(t, tPop, tPop + .08) * (tOut ? 1 - ramp(t, tOut, DUR) : 1), out = tOut && t >= tOut;   // fix3: the end dissolves IN PLACE, strictly inside Germany's mask (no shrink)
    const [px, py] = toScr(cam, (DEB[0] + DEB[2]) / 2, (DEB[1] + DEB[3]) / 2);
    win(c, { code: 'DE', fbox: fboxOf(SC[0]), cam, full: [DEP], edge: edgeOf(DEB), strict: out }, a, out ? null : [px, py, k]);
  }
  function drawScene(c, s, t) {
    const cam = camAt(s, t);
    A.drawSat(c, cam);
    switch (s.id) {
      case 'T0': deFlag(c, cam, t, .30, null); break;
      case 'T6': deFlag(c, cam, t, H.de_pop, H.end_fade); break;
      case 'T1': {
        const fb = fboxOf(s), a = 1 - ramp(t, 3.40, 3.70), e = edgeOf(BB.su_zone);
        const zoneR = farFrom([16.5, 52.2], BB.su_zone) * 1.25 * eoc(ramp(t, H.flood, H.flood + .1));
        const grow = zoneR > 0 ? { blob: blob([16.5, 52.2], zoneR), land: P.su_zone, feather: 4 } : null;
        const ap = ramp(t, H.bass, H.bass + .15);
        if (a > 0 && SU_MODE === 'one') win(c, { code: 'SU', fbox: fb, cam, full: [P.su_west], grow, edge: e }, a * ap);
        if (a > 0 && SU_MODE === 'two') { FB.su_west = FB.su_west || sutBox();
          win(c, { code: 'SUT', fbox: FB.su_west, cam, full: [P.su_west], edge: edgeOf(BB.su_west) }, a * ap);
          if (grow) win(c, { code: 'SU', fbox: fb, cam, full: [], grow, edge: e }, a); }
        break; }
      case 'T2': {
        const fb = fboxOf(s), e = edgeOf(BB.se_sweden), seed = [16.0, 60.5];
        const Rg = farFrom(seed, BB.se_all) * 1.15 * eio(ramp(t, H.se_pull[0], H.se_pull[1]));
        const grow = Rg > 0 ? { blob: blob(seed, Rg, 5), land: P.se_all, feather: 5 } : null;
        if (t < H.se_fade[0]) win(c, { code: 'SE', fbox: fb, cam, full: [P.se_sweden], grow, edge: e });
        else { win(c, { code: 'SE', fbox: fb, cam, full: [P.se_out], edge: e }, 1 - ramp(t, H.se_fade[0], H.se_fade[1])); win(c, { code: 'SE', fbox: fb, cam, full: [P.se_in], edge: edgeOf(BB.se_in) }); }
        break; }
      case 'T3': {   // the whole Netherlands, then on the dive the Netherlands fade and the German pieces (Selfkant + Elten) stay (as in draft 1)
        const fb = fboxOf(s), ao = 1 - ramp(t, H.nl_dive[0] + .1, H.nl_dive[0] + .45);
        if (ao >= 1) win(c, { code: 'NL', fbox: fb, cam, full: [P.nl_all], edge: edgeOf(BB.nl_nld) * .6 });
        else { win(c, { code: 'NL', fbox: fb, cam, full: [P.nl_nld], edge: edgeOf(BB.nl_nld) * .6 }, ao); win(c, { code: 'NL', fbox: fb, cam, full: [P.nl_de], edge: edgeOf(BB.nl_de) * .5 }); }
        break; }
      case 'T4': {
        const n = H.fr_pieces.filter(x => t >= x).length, full = FRP.slice(0, n).map(k => P['fr_' + k]);
        if (n) win(c, { code: 'FR', fbox: fboxOf(s), cam, full, edge: edgeOf(BB.fr_all) * .5 });
        for (let i = 0; i < n; i++) { const k = 1 - ramp(t, H.fr_pieces[i], H.fr_pieces[i] + .16); if (k <= 0) continue;   // white flash on the piece that just came
          c.save(); A.setW(c, cam); c.globalAlpha = .75 * k; c.fillStyle = '#FFFFFF'; c.fill(P['fr_' + FRP[i]], 'evenodd'); c.restore(); }
        eagle(c, cam, t);
        break; }
      case 'T5': win(c, { code: 'US', fbox: fboxOf(s), cam, full: [P.us], edge: edgeOf(BB.us) }); break;
    }
    A.outline(c, cam, DEP, 2.6);
    if (s.title) hud(c, s, t);
    if (window.TL) tlScene(c, s, t, cam);
    return cam;
  }
  // Napoleon's eagle: world-fixed on Belgium/the Rhine, ≈ 35 % of the frame width at VFR; flash + scale 0 → 1 in 0.3 s; shadow on the map
  const EAG = { lo: 5.6, la: 50.55, w: .35 * 1080 / (S0 * VFR.z) };
  function eagle(c, cam, t) {
    const im = A.imgOf('fr_eagle'), k = eob(ramp(t, H.T4, H.T4 + .3)); if (k <= 0) return;
    const [x, y] = toScr(cam, ...LL(EAG.lo, EAG.la)), w = EAG.w * cam.s * k, h = w * im.height / im.width;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const fl = 1 - ramp(t, H.T4, H.T4 + .35); if (fl > 0) { const g = c.createRadialGradient(x, y, 0, x, y, w * 1.1); g.addColorStop(0, `rgba(255,255,255,${.85 * fl})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - w * 1.2, y - w * 1.2, w * 2.4, w * 2.4); }
    c.globalAlpha = .5; c.filter = 'blur(8px) brightness(0)'; c.drawImage(im, x - w / 2 + 10, y - h / 2 + 16, w, h);
    c.globalAlpha = 1; c.filter = 'none'; c.drawImage(im, x - w / 2, y - h / 2, w, h);
    if (window.TL) TL.box(c, 'eagle', x - w / 2, y - h / 2, x + w / 2, y + h / 2);
    c.restore();
  }

  // ---------- stop-list / must_see registration ----------
  let TL_CANVAS = null, ZREF = 1;
  function tlScene(c, s, t, cam) {
    if (c.canvas !== TL_CANVAS) return;
    TL.cam(cam.s / S0 / ZREF);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const boxW = (id, b) => { const [x0, y0] = toScr(cam, b[0], b[1]), [x1, y1] = toScr(cam, b[2], b[3]); TL.box(c, id, x0, y0, x1, y1); };
    if (s.id === 'T1' && t >= H.punch) { const fb = fboxOf(s); boxW('hammer_sickle', [fb[0] + fb[2] * .088, fb[1] + fb[3] * .2, fb[0] + fb[2] * .265, fb[1] + fb[3] * .44]); }
    if (s.id === 'T3') boxW('selfkant', bboxW(T2.nl.de.filter(r => r[0][1] < 51.3)));   // fix2: the dive shows Selfkant only (owner OK 17.12)
    c.restore();
  }

  // ---------- title + counter (Anton; counter gold; the counter appears and shoots up) ----------
  function fitFont(c, txt, px, maxW) { c.font = `${px}px Anton, sans-serif`; const w = c.measureText(txt).width; return w > maxW ? px * maxW / w : px; }
  function countAt(s, t) { const k = ramp(t, s.count[0], s.count[1]); return s.pct * (s.slow ? 1 - (1 - k) ** 4.5 : eoc(k)); }
  function hud(c, s, t) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 18; c.shadowOffsetY = 5;
    const tf = fitFont(c, s.title, 150, 800); c.font = `${tf}px Anton, sans-serif`; c.fillStyle = '#FFFFFF'; c.fillText(s.title, 540, 330);
    if (window.TL) { const w = c.measureText(s.title).width; TL.text(c, s.title, 540 - w / 2, 330 - tf * .8, 540 + w / 2, 330); }   // title ≤ 800 px (x 140–940): clear of the YouTube buttons
    if (t >= s.count[0]) {
      const v = countAt(s, t), txt = `${v.toFixed(2)}% of Germany`, k0 = t - s.count[0], k = t - s.count[1];
      const pop = (k0 < .12 ? .7 + .3 * eob(k0 / .12) : 1) * (k > 0 && k < .3 ? 1 + .1 * Math.sin(PI * k / .3) : 1);
      c.translate(540, 452); c.scale(pop, pop); c.font = '92px Anton, sans-serif';
      const g = c.createLinearGradient(0, -92, 0, 0); g.addColorStop(0, '#FFE07A'); g.addColorStop(.55, '#F5B532'); g.addColorStop(1, '#E08A1E');
      c.fillStyle = g; c.fillText(txt, 0, 0); c.shadowColor = 'transparent'; c.lineWidth = 2; c.strokeStyle = 'rgba(90,45,0,.55)'; c.strokeText(txt, 0, 0);
      if (window.TL) { const w = c.measureText(txt).width; TL.text(c, txt, -w / 2, -76, w / 2, 14); TL.box(c, 'counter_' + s.id, -w / 2, -76, w / 2, 14); }
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    if (s.rival && t >= s.rival) {   // «Soviet Union: 30.34%» pops under the counter (#FF6B6B, dark outline + shadow, 72 px)
      const k2 = t - s.rival, sc = k2 < .18 ? eoc(k2 / .18) * 1.15 : 1.15 - .15 * eoc((k2 - .18) / .15);
      c.translate(540, 562); c.scale(sc, sc); c.font = '72px Anton, sans-serif';
      const r = `Soviet Union: ${T.pct.su.toFixed(2)}%`;
      c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 16; c.shadowOffsetY = 5; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(25,0,0,.85)'; c.strokeText(r, 0, 0);
      c.shadowColor = 'transparent'; c.fillStyle = '#FF6B6B'; c.fillText(r, 0, 0);
      if (window.TL) { const w = c.measureText(r).width; TL.text(c, r, -w / 2, -60, w / 2, 12); TL.box(c, 'soviet_line', -w / 2, -60, w / 2, 12); }
    }
    c.restore();
  }

  // ---------- full frame: smear transitions + the glitch on the USSR flood ----------
  const DIRS = { T2: [0, -1], T3: [1, 0], T4: [-1, 0], T5: [0, 1], T6: [1, 0] };
  function draw(c, t) {
    const W = c.canvas.width, Hh = c.canvas.height, s = sceneAt(t), i = SC.indexOf(s);
    const inWipe = CUTS.includes(s.t0) && t - s.t0 < WIPE;
    if (!inWipe) drawScene(c, s, t);
    else {
      const p = eio((t - s.t0) / WIPE), prev = SC[i - 1], [dx, dy] = DIRS[s.id] || [1, 0];
      const a = off('a', W, Hh), b = off('b', W, Hh); drawScene(a.getContext('2d'), prev, prev.t1 - .001); drawScene(b.getContext('2d'), s, t);
      if (window.TL) { TL.cam(1); }
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, W, Hh);
      const bl = Math.sin(PI * p) * W * .22, N = 10;
      for (const [img, o0] of [[a, -p], [b, 1 - p]]) for (let k = 0; k < N; k++) { const o = o0 * W + (k / (N - 1) - .5) * bl; c.globalAlpha = 1 / N * 1.6; c.drawImage(img, -dx * o, -dy * o * Hh / W); }
      c.restore();
    }
    if (t >= H.flood && t < H.flood + .06) glitch(c, (t - H.flood) / .06);   // fix1: ≤ 0.08 s (0.06)
  }
  function glitch(c, p) {   // 0.12 s: white glow + RGB split ~6 px + push +8 %
    const W = c.canvas.width, Hh = c.canvas.height, g = off('g', W, Hh), gc = g.getContext('2d'), a = 1 - p;
    gc.drawImage(c.canvas, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const k = 1 + .08 * a;
    c.translate(W / 2, Hh / 2); c.scale(k, k); c.translate(-W / 2, -Hh / 2); c.drawImage(g, 0, 0);
    c.globalCompositeOperation = 'screen'; c.globalAlpha = .55 * a;
    c.filter = 'sepia(1) saturate(9) hue-rotate(-40deg)'; c.drawImage(g, 6, 0); c.filter = 'sepia(1) saturate(9) hue-rotate(150deg)'; c.drawImage(g, -6, 0);
    c.filter = 'none'; c.globalAlpha = .45 * a; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, Hh); c.restore();
  }

  // ---------- preparation ----------
  const PICS = ['DE', 'SU', 'SE', 'NL', 'FR', 'US', 'fr_eagle'];
  function camsAt(t) { const s = sceneAt(t), i = SC.indexOf(s), cams = [camAt(s, t)]; if (CUTS.includes(s.t0) && t - s.t0 < WIPE) cams.push(camAt(SC[i - 1], SC[i - 1].t1 - .001)); return cams; }
  let ready = null;
  async function init() {
    await Promise.all(PICS.map(A.flagImg)); makeSUT();
    let zmin = 1e9; for (let f = 0; f <= DUR * 30; f++) { const t = f / 30, s = sceneAt(t); zmin = Math.min(zmin, camAt(s, t).s / S0); }
    ZREF = zmin;   // TL.cam = zoom relative to the widest view of the clip (T4 France / T1 USSR edge) — never below it
  }
  async function prepare(t) { if (!ready) ready = init(); await ready; await Promise.all(camsAt(t).map(A.prepareSat)); }
  const tilesAt = t => camsAt(t).flatMap(c => SAT.visibleTiles(c).map(v => `${v.z}/${v.ty}/${v.tx}`));
  const meta = () => ({ duration: DUR, fps: 60, hits: H, pct: T.pct, scenes: SC.map(s => ({ id: s.id, t0: s.t0, t1: s.t1, title: s.title })), cuts: CUTS, zref: ZREF });
  function tlMeta() {
    const actions = [
      { start: .30, end: .60, name: 'german_flag_pops' }, { start: H.bass, end: f3(H.bass + .15), name: 'soviet_flag_appears_on_west_ussr' },
      { start: H.flood, end: f3(H.flood + .1), name: 'soviet_flag_floods_the_zone' }, { start: H.punch, end: f3(H.punch + .1), name: 'punch_into_hammer_and_sickle' },
      { start: 2.70, end: 3.00, name: 'counter_shoots_30_34' }, { start: 3.40, end: 3.70, name: 'red_fades' },
      { start: H.se_pull[0], end: H.se_pull[1], name: 'swedish_flag_stretches_over_the_empire' }, { start: H.se_count, end: f3(H.se_count + .2), name: 'counter_shoots_3_64' },
      { start: H.se_fade[0], end: H.se_fade[1], name: 'outside_germany_fades' }, { start: H.nl_dive[0], end: f3(H.nl_dive[0] + .5), name: 'dive_to_selfkant_elten' },
      { start: H.nl_count, end: f3(H.nl_count + .3), name: 'counter_shoots_0_02' }, { start: H.T4, end: f3(H.T4 + .3), name: 'napoleon_eagle_appears' },
      ...H.fr_pieces.map((x, i) => ({ start: x, end: f3(x + .16), name: `french_empire_piece_${i + 1}` })), { start: H.fr_count, end: f3(H.fr_count + .3), name: 'counter_shoots_18_00' },
      { start: H.us_pull[0], end: H.us_pull[1], name: 'pull_back_from_the_us_flag' }, { start: H.us_count[0], end: H.us_count[1], name: 'counter_brakes_29_96' },
      { start: H.rival, end: f3(H.rival + .33), name: 'soviet_line_pops' }, { start: H.de_pop, end: f3(H.de_pop + .3), name: 'german_flag_pops_again' },
    ];
    const effects = [{ start: H.flood, end: f3(H.flood + .06), name: 'glitch_flash' }, ...CUTS.map(x => ({ start: x, end: f3(x + WIPE), name: 'smear_' + x }))];
    const mustSee = [
      { id: 'hammer_sickle', from: f3(H.punch + .12), to: f3(H.back - .02), name: 'hammer and sickle on the punch', key: true },
      { id: 'selfkant', from: f3(H.nl_dive[0] + .55), to: f3(H.T4 - .05), name: 'Selfkant', key: true },
      { id: 'eagle', from: f3(H.T4 + .3), to: f3(H.T5 - .05), name: 'Napoleon eagle', key: true },
      { id: 'counter_T5', from: f3(H.us_count[1]), to: f3(H.T6 - .05), name: 'USA 29.96% of Germany', key: true, maxOcc: null },
      { id: 'soviet_line', from: f3(H.rival + .35), to: f3(H.T6 - .05), name: 'Soviet Union: 30.34%', key: true, maxOcc: null },
    ];
    return { end: DUR, cuts: CUTS, scenes: SC.slice(1).map(s => s.t0), actions, effects, firstEvent: .30, title: { present: false, required: false }, mustSee };
  }
  const setTLCanvas = cv => { TL_CANVAS = cv; };
  const setSU = (m, wpin, vt1) => { SU_MODE = m; if (wpin) SU_WPIN = wpin; if (vt1) VT1 = V(...vt1); for (const k in FB) delete FB[k]; };
  return { prepare, draw, meta, tlMeta, setTLCanvas, tilesAt, camAt, setSU, SC, DUR, H, _dbg: { coverBox, P, BB, LL, fboxOf, FB, vt1Box } };
})();
