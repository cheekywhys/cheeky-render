// d2/world.js — the NEW simple cartoon world map (05.12, CHANNEL_RULES.md §11.6): flat vector map from Natural Earth
// outlines, painted in plain 2D canvas every frame (no WebGL, no tiles, nothing downloaded). Juicy green land with a light
// gradient, sandy deserts and darker jungles (soft blobs, beauty over accuracy), ice, a clear dark coast line, a light
// turquoise shallow-water rim, drifting wave strokes and glints on the water; the pair countries are filled with their
// flags and get a thick dark outline with a running light dash. Camera = Web Mercator { c:[lon,lat], z } with the world
// 512·2^z px wide on a 1080×1920 frame (the same convention as the old MapLibre pipeline and STORY.fit()).
window.WORLD = (() => {
  const { cl, lerp, INK } = ART;
  const mYr = lat => Math.log(Math.tan(Math.PI / 4 + Math.max(-85.05, Math.min(85.05, lat)) * Math.PI / 360));
  const U = (lon, lat) => [(lon + 180) / 360, (1 - mYr(lat) / Math.PI) / 2];
  const LODZ = [3, 5, 7, 9];   // simplified copies made for these zooms (≤ 0.6 px error there); full data above 9
  let LAND = [], ICE = [], BORD = [], FLAGS = [], OUTL = {};

  // ---------- data → rings in unit Mercator space with bbox and LOD copies ----------
  function dp(pts, tol) {   // Douglas–Peucker on a flat [x0,y0,x1,y1,…] array, keeps first/last
    const n = pts.length / 2; if (n < 5) return pts;
    const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const st = [[0, n - 1]], t2 = tol * tol;
    while (st.length) { const [a, b] = st.pop(); const ax = pts[2 * a], ay = pts[2 * a + 1], bx = pts[2 * b], by = pts[2 * b + 1], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-30;
      let m = -1, md = t2; for (let i = a + 1; i < b; i++) { const px = pts[2 * i] - ax, py = pts[2 * i + 1] - ay, k = Math.max(0, Math.min(1, (px * dx + py * dy) / L)), ex = px - k * dx, ey = py - k * dy, d = ex * ex + ey * ey; if (d > md) { md = d; m = i; } }
      if (m > 0) { keep[m] = 1; st.push([a, m], [m, b]); } }
    const o = []; for (let i = 0; i < n; i++) if (keep[i]) o.push(pts[2 * i], pts[2 * i + 1]); return o.length >= 6 ? o : null;
  }
  function ring(lonlat, lod = true) {
    const p = new Float64Array(lonlat.length * 2); let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
    lonlat.forEach(([lo, la], i) => { const [x, y] = U(lo, la); p[2 * i] = x; p[2 * i + 1] = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; });
    const r = { p, b: [x0, y0, x1, y1], lod: [] };
    if (lod) for (const z of LODZ) r.lod.push(dp(p, .6 / (512 * 2 ** z)));
    return r;
  }
  // a ring already in unit Mercator space (flat [u0,v0,u1,v1,…])
  function ringU(flat, lod = true) {
    const p = Float64Array.from(flat); let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
    for (let i = 0; i < p.length; i += 2) { const x = p[i], y = p[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const r = { p, b: [x0, y0, x1, y1], lod: [] };
    if (lod) for (const z of LODZ) r.lod.push(dp(p, .6 / (512 * 2 ** z)));
    return r;
  }
  const areaU = p => { let a = 0; for (let i = 0, n = p.length; i < n; i += 2) { const j = (i + 2) % n; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(a / 2); };

  // ---------- the pair outline (05.12 map_v2): ONE smooth contour around the main territory ----------
  // buffer + union + smoothing in one go: the country is rasterised, blurred (gaussian σ) and cut at a low threshold —
  // islands closer than ~2σ melt into the main shape, corners round off, tiny far islands fall below the threshold and
  // vanish; the contour is traced with marching squares, simplified and smoothed (Chaikin). Contours smaller than 2 % of the
  // biggest are dropped.
  function marching(f, W, H, th) {
    const link = new Map(), pos = new Map();
    const eH = (x, y) => (y * (W + 1) + x) * 2, eV = (x, y) => (y * (W + 1) + x) * 2 + 1;
    const val = (x, y) => f[y * W + x];
    const add = (a, b) => { (link.get(a) || link.set(a, []).get(a)).push(b); (link.get(b) || link.set(b, []).get(b)).push(a); };
    const pH = (x, y) => { const id = eH(x, y); if (!pos.has(id)) { const a = val(x, y), b = val(x + 1, y); pos.set(id, [x + (th - a) / (b - a), y]); } return id; };
    const pV = (x, y) => { const id = eV(x, y); if (!pos.has(id)) { const a = val(x, y), b = val(x, y + 1); pos.set(id, [x, y + (th - a) / (b - a)]); } return id; };
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const a = val(x, y) >= th, b = val(x + 1, y) >= th, c = val(x + 1, y + 1) >= th, d = val(x, y + 1) >= th, k = a * 8 + b * 4 + c * 2 + d;
      if (k === 0 || k === 15) continue;
      const T = () => pH(x, y), R = () => pV(x + 1, y), B = () => pH(x, y + 1), L = () => pV(x, y);
      const ctr = (val(x, y) + val(x + 1, y) + val(x + 1, y + 1) + val(x, y + 1)) / 4 >= th;
      switch (k) {
        case 1: case 14: add(L(), B()); break; case 2: case 13: add(B(), R()); break; case 3: case 12: add(L(), R()); break;
        case 4: case 11: add(T(), R()); break; case 6: case 9: add(T(), B()); break; case 7: case 8: add(T(), L()); break;
        case 5: if (ctr) { add(T(), L()); add(R(), B()); } else { add(T(), R()); add(L(), B()); } break;
        case 10: if (ctr) { add(T(), R()); add(L(), B()); } else { add(T(), L()); add(R(), B()); } break;
      }
    }
    const seen = new Set(), out = [];
    for (const s of link.keys()) {
      if (seen.has(s)) continue;
      const r = []; let prev = -1, cur = s;
      while (cur !== undefined && !seen.has(cur)) { seen.add(cur); r.push(...pos.get(cur)); const nb = link.get(cur); const nx = nb[0] !== prev ? nb[0] : nb[1]; prev = cur; cur = nx; }
      if (r.length >= 8) out.push(r);
    }
    return out;
  }
  function chaikin(p) { const o = [], n = p.length; for (let i = 0; i < n; i += 2) { const j = (i + 2) % n; o.push(.75 * p[i] + .25 * p[j], .75 * p[i + 1] + .25 * p[j + 1], .25 * p[i] + .75 * p[j], .25 * p[i + 1] + .75 * p[j + 1]); } return o; }
  function buffered(rings) {
    if (!rings.length) return [];
    const main = rings.reduce((m, r) => areaU(r.p) > areaU(m.p) ? r : m), mc = (main.b[0] + main.b[2]) / 2, mA = areaU(main.p);
    const msz = Math.max(main.b[2] - main.b[0], main.b[3] - main.b[1]), sg = Math.min(.004, .09 * msz);
    // wrap the rings next to the main one (Chukotka, the Aleutians) and drop tiny far ones before rasterising
    const keep = [];
    for (const r of rings) {
      const rc = (r.b[0] + r.b[2]) / 2, sh = Math.round(mc - rc), b = [r.b[0] + sh, r.b[1], r.b[2] + sh, r.b[3]];
      const far = Math.max(main.b[0] - b[2], b[0] - main.b[2], main.b[1] - b[3], b[1] - main.b[3]);
      if (areaU(r.p) < .01 * mA && far > 12 * sg) continue;
      keep.push({ r, sh, b });
    }
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9; for (const { b } of keep) { x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
    const pad = 4 * sg; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    const s = Math.min(3000 / Math.max(x1 - x0, y1 - y0), 12 / sg), W = Math.ceil((x1 - x0) * s), H = Math.ceil((y1 - y0) * s);
    const A = new OffscreenCanvas(W, H).getContext('2d'), Bc = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true });
    A.fillStyle = '#fff'; A.beginPath();
    for (const { r, sh } of keep) { const p = r.p; A.moveTo((p[0] + sh - x0) * s, (p[1] - y0) * s); for (let i = 2; i < p.length; i += 2) A.lineTo((p[i] + sh - x0) * s, (p[i + 1] - y0) * s); A.closePath(); }
    A.fill();
    Bc.filter = `blur(${sg * s}px)`; Bc.drawImage(A.canvas, 0, 0); Bc.filter = 'none';
    const d = Bc.getImageData(0, 0, W, H).data, f = new Float32Array(W * H); for (let i = 0; i < f.length; i++) f[i] = d[i * 4 + 3] / 255;
    let cs = marching(f, W, H, .33).map(r => { let q = dp(r, .35) || r; q = chaikin(chaikin(q)); return q.map((v, i) => i % 2 ? y0 + v / s : x0 + v / s); });
    const big = Math.max(...cs.map(areaU)); cs = cs.filter(r => areaU(r) >= .02 * big);
    return cs.map(r => ringU(r));
  }

  // ---------- the land colours (05.12 map_v2): a world texture painted once in unit Mercator space ----------
  // soft cartoon zones: deserts sandy, rain forests and taiga deep green, steppes light green, tundra blue-grey, mountains
  // with light/shadow ridges and little peaks, snow caps. Per frame it is only drawn clipped to the land outline.
  const TS = 2048, BS = TS / 4096; let TEX = null;   // 4096 on the GPU came back empty (readback of a big canvas fails here)
  const Z = {   // lon/lat polygons (rough on purpose — soft, blurred edges)
    rain: [[-79, 8, -77, 1, -80, -3, -76, -9, -70, -14, -64, -17, -58, -14, -50, -12, -44, -6, -48, -1, -52, 4, -58, 6, -62, 8, -72, 10], [-92, 18, -83, 15, -79, 9, -84, 9, -88, 14],
      [8, 5, 14, 4, 18, 4, 25, 4, 30, 1, 30, -5, 26, -10, 18, -6, 12, -4, 9, 0], [96, 22, 100, 18, 106, 12, 109, 4, 118, 6, 120, -2, 141, -2, 150, -7, 141, -9, 115, -9, 104, -6, 95, 4, 98, 12, 92, 22]],
    steppe: [[-17, 16, 0, 17, 20, 16, 38, 16, 40, 9, 22, 8, 5, 8, -12, 10], [28, 8, 42, 8, 41, -4, 36, -15, 31, -20, 25, -18, 28, -8], [12, -16, 34, -15, 33, -28, 20, -32, 14, -24],
      [-106, 50, -96, 50, -96, 30, -102, 28, -106, 33], [-66, -18, -48, -14, -46, -24, -56, -34, -64, -38, -66, -28], [44, 52, 82, 54, 86, 49, 70, 44, 50, 45], [94, 50, 118, 50, 118, 44, 96, 44],
      [113, -20, 128, -14, 142, -11, 150, -24, 151, -34, 140, -38, 116, -35, 114, -26], [70, 28, 84, 27, 88, 22, 80, 14, 74, 18], [-75, -40, -62, -38, -64, -48, -70, -52, -74, -48]],
    desert: [[-16, 20, -10, 29, 0, 31, 10, 32, 20, 31, 33, 31, 33, 22, 36, 19, 24, 18, 12, 17, 0, 18, -12, 18], [35, 30, 46, 31, 50, 26, 57, 23, 55, 17, 45, 14, 40, 17],
      [55, 32, 63, 35, 70, 32, 72, 25, 67, 26, 60, 26], [53, 44, 66, 45, 68, 39, 60, 37, 53, 39], [77, 41, 88, 41, 90, 37, 80, 37], [96, 45, 112, 45, 112, 40, 102, 39, 96, 41],
      [118, -21, 130, -20, 140, -23, 140, -31, 128, -31, 118, -29], [13, -18, 24, -19, 26, -26, 18, -29, 14, -26], [-72, -18, -69, -18, -69, -28, -71, -28], [-117, 36, -108, 36, -105, 28, -112, 27, -116, 31]],
    tibet: [[76, 37, 90, 37, 102, 35, 102, 30, 92, 29, 80, 30]],
  };
  const RIDGE = [   // [ [lon,lat,…], width°, snow ]
    [[73, 35.5, 77, 33, 81, 30, 85, 28.3, 89, 27.8, 93, 28.2, 96, 28.6], 2.6, 1], [[-78, 8, -77.5, 2, -78.5, -5, -75, -13, -70, -18, -68.5, -25, -69.8, -33, -70.8, -40, -72, -46, -73, -51], 2.2, 1],
    [[-150, 62, -138, 60, -127, 54, -119, 50, -114, 45, -109, 40, -106.5, 35], 2.4, 1], [[5.5, 44.3, 7, 45.8, 9.5, 46.4, 12, 46.9, 14.5, 47.2], 1.3, 1], [[38.5, 43.8, 42, 43, 45, 42.4, 48.5, 41], 1.2, 1],
    [[44.5, 35.5, 48, 33, 51, 30.5, 56, 27.5], 1.6, 0], [[-9, 30.5, -4, 32, 1, 33.8, 7, 35.5], 1.3, 0], [[59.5, 67, 60, 62, 59, 57, 58.5, 52.5], 1, 0], [[38, 14, 39.3, 10, 38.2, 6], 1.6, 0],
    [[69, 39.5, 74, 41, 79, 42, 84, 43, 89, 43.5, 95, 46], 1.8, 1], [[-85, 34.5, -81, 36.5, -78, 39.5, -75, 42, -72, 44], 1.2, 0], [[6, 59, 8.5, 61.5, 13, 64.5, 16, 67, 19, 69], 1.4, 1],
    [[146, -37.5, 149, -35, 151, -31, 152, -27], 1, 0], [[-123, 49, -121, 45, -122, 41], 1, 1], [[25, 46, 23, 48, 20, 49.3, 17, 49.2], .9, 0]];
  const LATST = [[85, '#D9E4E6'], [77, '#C3D3CE'], [71, '#A9C3B2'], [66, '#6CA66E'], [61, '#3F9452'], [54, '#449C50'], [47, '#5DB050'], [36, '#80C552'], [20, '#8CCB57'],
    [0, '#6DBE4E'], [-20, '#8FCB5A'], [-40, '#7EC255'], [-52, '#B2C88E'], [-60, '#C9D6C9'], [-85, '#E2EAEE']];
  const latGrad = c => { const g = c.createLinearGradient(0, 0, 0, TS); for (const [la, col] of LATST) g.addColorStop(U(0, la)[1], col); return g; };
  function buildTex() {
    // painted on a GPU canvas (blur filters are fast there), then copied ONCE by pixels into a CPU-backed canvas like the
    // output one: drawing a GPU texture of this size straight into a CPU canvas gave empty frames on the first draws
    const cv = new OffscreenCanvas(TS, TS), c = cv.getContext('2d');
    const X = (lo, la) => { const [u, v] = U(lo, la); return [u * TS, v * TS]; };
    const path = (pts, close = true) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) { const [x, y] = X(pts[i], pts[i + 1]); i ? c.lineTo(x, y) : c.moveTo(x, y); } if (close) c.closePath(); };
    // base: fresh green, lighter in the warm south; then the latitude bands (temperate forest → taiga → tundra → polar)
    c.fillStyle = latGrad(c); c.fillRect(0, 0, TS, TS);
    const zone = (list, col, blur, a = 1) => { c.save(); c.filter = `blur(${blur * BS}px)`; c.globalAlpha = a; c.fillStyle = col; for (const p of list) { path(p); c.fill(); } c.restore(); };
    zone(Z.steppe, '#ADD46C', 30, .75);
    zone(Z.rain, '#2A8A44', 22, .7); zone(Z.rain, '#1F7A3C', 10, .45);
    zone(Z.desert, '#EFD597', 12);
    zone(Z.desert.map(p => p), '#F3DCA4', 26, .6);
    zone(Z.tibet, '#B4AE8E', 34, .6);
    // a light inner glow on the deserts (dunes feel): smaller, lighter copies
    c.save(); c.filter = `blur(${20 * BS}px)`; c.globalAlpha = .45; c.fillStyle = '#F8E8C0';
    for (const p of Z.desert) { const n = p.length / 2; let mx = 0, my = 0; for (let i = 0; i < p.length; i += 2) { const [x, y] = X(p[i], p[i + 1]); mx += x / n; my += y / n; } c.beginPath(); for (let i = 0; i < p.length; i += 2) { const [x, y] = X(p[i], p[i + 1]); const qx = mx + (x - mx) * .55, qy = my + (y - my) * .55; i ? c.lineTo(qx, qy) : c.moveTo(qx, qy); } c.fill(); }
    c.restore();
    // mountains: a soft brown band, then the lit (north-west) and shaded (south-east) flanks, little cartoon peaks, snow
    for (const [pts, wd, snow] of RIDGE) {
      const [ax, ay] = X(pts[0], pts[1]), [bx] = X(pts[0] + wd, pts[1]), w = Math.abs(bx - ax);
      c.save(); c.lineJoin = c.lineCap = 'round';
      c.filter = `blur(${w * .45}px)`; path(pts, false); c.strokeStyle = 'rgba(150,132,96,.5)'; c.lineWidth = w * 1.7; c.stroke();
      c.filter = `blur(${w * .3}px)`;
      c.save(); c.translate(-w * .25, -w * .22); path(pts, false); c.strokeStyle = 'rgba(226,214,178,.5)'; c.lineWidth = w * .6; c.stroke(); c.restore();
      c.save(); c.translate(w * .28, w * .25); path(pts, false); c.strokeStyle = 'rgba(96,82,58,.35)'; c.lineWidth = w * .6; c.stroke(); c.restore();
      c.restore();
    }
    const cpu = new OffscreenCanvas(TS, TS), cc = cpu.getContext('2d', { willReadFrequently: true });
    cc.putImageData(c.getImageData(0, 0, TS, TS), 0, 0);
    TEX = cpu;
  }

  // the little cartoon peaks along the ridges — vectors every frame (crisp at any zoom; the soft band stays in the texture)
  const PEAKS = [];
  function buildPeaks() {
    for (const [pts, wd, snow] of RIDGE) {
      let acc = 0, n = 0; const stp = Math.max(.75, wd * .42);
      for (let i = 2; i < pts.length; i += 2) {
        const x0 = pts[i - 2], y0 = pts[i - 1], x1 = pts[i], y1 = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0);
        for (let d = stp - acc; d < L; d += stp) {
          const k = d / L, h = hash(x0 * 7 + d * 3.1 + n), q = hash(y0 * 5 + d + n * 1.7);
          PEAKS.push({ ll: [x0 + (x1 - x0) * k + (h - .5) * wd * .5, y0 + (y1 - y0) * k + (q - .5) * wd * .4], h: .7 + .6 * h, snow }); n++;
        }
        acc = (acc + L) % stp;
      }
    }
    PEAKS.sort((a, b) => b.ll[1] - a.ll[1]);   // north first: the southern ones overlap them
  }
  function peaks(c, v) {
    const s = Math.min(2 ** (v.z - 2), 5), base = 5.2 * s;
    for (const p of PEAKS) {
      const [x, y] = P(p.ll, v); if (x < -60 || x > 1140 || y < -60 || y > 1980) continue;
      const ph = base * p.h, pw = ph * .85;
      c.fillStyle = 'rgba(8,24,60,.18)'; c.beginPath(); c.moveTo(x, y - ph); c.lineTo(x + pw * 1.9, y + ph * .3); c.lineTo(x + pw * .2, y + ph * .38); c.closePath(); c.fill();
      c.fillStyle = '#B49C74'; c.beginPath(); c.moveTo(x - pw, y + ph * .35); c.lineTo(x, y - ph); c.lineTo(x + pw, y + ph * .35); c.closePath(); c.fill();
      c.fillStyle = '#7E684A'; c.beginPath(); c.moveTo(x, y - ph); c.lineTo(x + pw, y + ph * .35); c.lineTo(x + pw * .12, y + ph * .35); c.closePath(); c.fill();
      if (p.snow) { c.fillStyle = '#FBFDFF'; c.beginPath(); c.moveTo(x - pw * .4, y - ph * .48); c.lineTo(x, y - ph); c.lineTo(x + pw * .4, y - ph * .48); c.lineTo(x + pw * .14, y - ph * .58); c.lineTo(x - pw * .06, y - ph * .44); c.closePath(); c.fill(); }
      if (s > 1.6) { c.strokeStyle = 'rgba(40,30,20,.55)'; c.lineWidth = .9 + .25 * s; c.beginPath(); c.moveTo(x - pw, y + ph * .35); c.lineTo(x, y - ph); c.lineTo(x + pw, y + ph * .35); c.stroke(); }
    }
  }

  async function load(base = 'data/') {
    const J = async n => (await fetch(base + n + '.json')).json();
    const [land, ice, bord, flags, outl] = await Promise.all(['land', 'ice', 'borders', 'flags', 'outlines'].map(J));
    LAND = land.geometry.coordinates.map(poly => ring(poly[0]));
    ICE = ice.geometry.coordinates.map(poly => ring(poly[0]));
    BORD = bord.geometry.coordinates.map(l => ring(l));
    // the pair flag only on the main part of the country (map_test p.4: Svalbard / Jan Mayen pieces of Norway's flag and
    // outline poked out above the helmet on plan b) — rings wholly north of NORTH_CUT[id] are dropped
    const NORTH_CUT = { NO: U(0, 71.2)[1] };
    const keepR = (id, r) => !(NORTH_CUT[id] !== undefined && r.b[3] < NORTH_CUT[id]);
    FLAGS = flags.features.map(f => ({ ...f.properties, rings: f.geometry.coordinates.flatMap(poly => poly.map(r => ring(r))).filter(r => keepR(f.properties.id, r)) })).sort((a, b) => a.k - b.k);
    for (const k in outl) OUTL[k] = outl[k].map(r => ring(r, false));
    for (const k in OUTL) OUT2[k] = buffered(OUTL[k]).filter(r => keepR(k, r));
    buildTex(); buildPeaks();
    // map_test (06.12) switches: window.MAPF = { colorCountries, pal: 'P1'|'P2', relief2, seaLife }
    const F = window.MAPF || {};
    if (F.colorCountries) {
      const cs = await J('countries'); CTRY = [];
      for (const f of cs) if (f.k >= 0) (CTRY[f.k] ||= []).push(...f.rings.map(r => ring(r)));
      buildGray();
    }
    if (F.relief2) { buildRelief(); buildForestMask(); }
  }
  // ---------- map_test: colour every country (political school map, juicier) ----------
  let CTRY = null, GRAY = null, REL = null, FM = null;
  const PAL = {   // 7 colours: yellow, orange, coral, pink, lilac, mint, salad (no blue: nothing may look like the sea)
    P1: ['hsl(48,64%,70%)', 'hsl(28,62%,69%)', 'hsl(8,60%,72%)', 'hsl(332,56%,76%)', 'hsl(268,52%,78%)', 'hsl(152,52%,70%)', 'hsl(88,56%,64%)'],
    P2: ['hsl(47,85%,58%)', 'hsl(27,84%,60%)', 'hsl(6,78%,64%)', 'hsl(330,74%,68%)', 'hsl(268,68%,70%)', 'hsl(154,70%,52%)', 'hsl(88,74%,50%)'],
  };
  // the relief that lies over the country colours: the zone texture turned to grey around mid-grey (overlay at α .32)
  // — deserts/snow lighter, forests/mountain shade darker, flat land ≈ neutral
  function buildGray() {
    const cv = new OffscreenCanvas(TS, TS), c = cv.getContext('2d', { willReadFrequently: true });
    // relative to the plain latitude gradient of the same row: the taiga / tundra bands themselves must NOT darken the
    // country colours (first test: a dirty dark band across Russia) — only deserts, rain forests and mountains show
    const b = new OffscreenCanvas(1, TS).getContext('2d', { willReadFrequently: true }); b.fillStyle = latGrad(b); b.fillRect(0, 0, 1, TS);
    const bd = b.getImageData(0, 0, 1, TS).data, LB = new Float32Array(TS); for (let y = 0; y < TS; y++) LB[y] = .2126 * bd[y * 4] + .7152 * bd[y * 4 + 1] + .0722 * bd[y * 4 + 2];
    c.drawImage(TEX, 0, 0); const im = c.getImageData(0, 0, TS, TS), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const L = .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2], g = cl(128 + (L - LB[(i >> 2) / TS | 0]) * 1.3, 0, 255); d[i] = d[i + 1] = d[i + 2] = g; }
    c.putImageData(im, 0, 0); GRAY = cv;
  }
  // ---------- map_test: relief2 — snow caps, mountain shadows (light from the top left), forest patches ----------
  const FOREST = [   // taiga + the big rain forests (lon/lat, rough)
    [25, 61, 45, 64, 60, 66, 80, 67, 100, 67, 120, 66, 140, 64, 138, 55, 120, 53, 100, 53, 80, 55, 60, 56, 40, 56, 28, 57],
    [12, 59, 18, 64, 24, 67, 28, 66, 26, 62, 20, 59, 15, 57],
    [-140, 64, -120, 62, -100, 60, -80, 56, -62, 53, -64, 48, -80, 47, -100, 51, -120, 55, -135, 58],
    ...Z.rain];
  function buildRelief() {
    const cv = new OffscreenCanvas(TS, TS), c = cv.getContext('2d');
    const X = (lo, la) => { const [u, v] = U(lo, la); return [u * TS, v * TS]; };
    const path = (pts, close = true) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) { const [x, y] = X(pts[i], pts[i + 1]); i ? c.lineTo(x, y) : c.moveTo(x, y); } if (close) c.closePath(); };
    // forest: a light dark-green patch (the general plan); the tree tufts come per frame on the close zooms
    // (only the rain forests: the taiga patch read as a dirty brown band across Russia over the country colours)
    c.save(); c.filter = `blur(${22 * BS}px)`; c.fillStyle = 'rgba(14,60,30,.12)'; for (const p of Z.rain) { path(p); c.fill(); } c.restore();
    const R2 = [...RIDGE, [[70.5, 38.6, 72.5, 38.4, 74.5, 37.8, 75.5, 37.2], 1.4, 1]];   // + the Pamir
    for (const [pts, wd, snow] of R2) {
      const [ax] = X(pts[0], pts[1]), [bx] = X(pts[0] + wd, pts[1]), w = Math.abs(bx - ax);
      c.save(); c.lineJoin = c.lineCap = 'round';
      c.filter = `blur(${w * .32}px)`;
      c.save(); c.translate(w * .42, w * .36); path(pts, false); c.strokeStyle = 'rgba(40,30,20,.42)'; c.lineWidth = w * .95; c.stroke(); c.restore();   // shadow SE
      c.save(); c.translate(-w * .3, -w * .26); path(pts, false); c.strokeStyle = 'rgba(255,250,232,.38)'; c.lineWidth = w * .6; c.stroke(); c.restore();   // light NW
      if (snow) {   // snow caps: a white core with a soft edge, wide enough to read on the world plan
        const sw = Math.max(w * .62, 10);
        c.filter = `blur(${sw * .35}px)`; path(pts, false); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = sw * 1.6; c.stroke();
        c.filter = `blur(${sw * .12}px)`; path(pts, false); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = sw * .75; c.stroke();
      }
      c.restore();
    }
    // the Tibetan plateau: a light snowy sheen
    c.save(); c.filter = `blur(${20 * BS}px)`; c.fillStyle = 'rgba(255,255,255,.28)'; path(Z.tibet[0]); c.fill(); c.restore();
    const cpu = new OffscreenCanvas(TS, TS), cc = cpu.getContext('2d', { willReadFrequently: true });
    cc.putImageData(c.getImageData(0, 0, TS, TS), 0, 0); REL = cpu;
  }
  function buildForestMask() {   // 1024² alpha lookup in unit space
    const N = 1024, c = new OffscreenCanvas(N, N).getContext('2d', { willReadFrequently: true });
    c.fillStyle = '#fff'; for (const p of FOREST) { c.beginPath(); for (let i = 0; i < p.length; i += 2) { const [u, v] = U(p[i], p[i + 1]); i ? c.lineTo(u * N, v * N) : c.moveTo(u * N, v * N); } c.closePath(); c.fill(); }
    const d = c.getImageData(0, 0, N, N).data, a = new Uint8Array(N * N); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
    FM = { N, a };
  }
  let TREE = null;
  function treeSprite() {   // a cartoon tuft of 3 crowns, 48 px
    if (TREE) return TREE;
    const cv = new OffscreenCanvas(48, 48), c = cv.getContext('2d');
    c.fillStyle = 'rgba(8,30,20,.25)'; c.beginPath(); c.ellipse(27, 36, 16, 6, 0, 0, 7); c.fill();
    for (const [x, y, r, col] of [[16, 26, 10, '#2E7D3A'], [32, 26, 10, '#2A7436'], [24, 18, 11, '#3A9046']]) {
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(16,40,24,.7)'; c.stroke();
      c.beginPath(); c.arc(x - r * .3, y - r * .35, r * .45, 0, 7); c.fillStyle = 'rgba(160,220,120,.45)'; c.fill();
    }
    return (TREE = cv);
  }
  function trees(c, v, cam) {   // tufts on the forest zones, only from the close-up zoom (z ≥ 3.2), anchored to the map
    const a = cl((cam.z - 3.2) / .5); if (a <= 0 || !FM) return;
    const z0 = Math.floor(cam.z), s0 = 2 ** (cam.z - z0), Wz = 512 * 2 ** z0, gc = 26, ox = v.cu * Wz, oy = v.cv * Wz, sp = treeSprite(), sz = 22 * s0 * .8;
    const hx0 = Math.floor((ox - 540 / s0) / gc) - 1, hx1 = Math.floor((ox + 540 / s0) / gc) + 1, hy0 = Math.floor((oy - 960 / s0) / gc) - 1, hy1 = Math.floor((oy + 960 / s0) / gc) + 1;
    c.save(); c.globalAlpha = a;
    for (let gy = hy0; gy <= hy1; gy++) for (let gx = hx0; gx <= hx1; gx++) {
      const h = hash(gx * 13.7 + gy * 5.1 + z0), uu = (gx + .2 + .6 * h) * gc / Wz, vv = (gy + .2 + .6 * hash(h * 31 + gy)) * gc / Wz;
      const u = ((uu % 1) + 1) % 1; if (vv <= 0 || vv >= 1) continue;
      if (FM.a[(vv * FM.N | 0) * FM.N + (u * FM.N | 0)] < 128 || h > .8) continue;
      const x = 540 + (uu - v.cu) * v.W, y = 960 + (vv - v.cv) * v.W;
      c.drawImage(sp, x - sz / 2, y - sz / 2, sz, sz);
    }
    c.restore();
  }
  const OUT2 = {};
  // one colour per country for the whole video (A side red-orange, B side yellow; Venezuela pink — its flag is yellow on top)
  const OCOL = { US: '#FF5A1F', NL: '#FF5A1F', FR: '#FF5A1F', NO: '#FF5A1F', RU: '#FFD21F', CA: '#FFD21F', AU: '#FFD21F', VE: '#FF5FD0' };
  const PAIRS = { 1: ['US', 'RU'], 2: ['NL', 'VE'], 3: ['FR', 'CA'], 4: ['NO', 'AU'] };
  // is a unit point inside / how far (unit) from a country's buffered outline
  function nearCountry(id, u, v) {
    let inside = false, d2 = 1e9;
    for (const r of OUT2[id] || []) for (const off of [-1, 0, 1]) {
      const x = u - off, p = r.p; if (x < r.b[0] - .05 || x > r.b[2] + .05 || v < r.b[1] - .05 || v > r.b[3] + .05) continue;
      for (let i = 0, n = p.length; i < n; i += 2) {
        const j = (i + 2) % n, ax = p[i], ay = p[i + 1], bx = p[j], by = p[j + 1];
        if ((ay > v) !== (by > v) && x < ax + (v - ay) * (bx - ax) / (by - ay)) inside = !inside;
        const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-30, k = Math.max(0, Math.min(1, ((x - ax) * dx + (v - ay) * dy) / L)), ex = x - ax - k * dx, ey = v - ay - k * dy, dd = ex * ex + ey * ey;
        if (dd < d2) d2 = dd;
      }
    }
    return { inside, d: Math.sqrt(d2) };
  }

  // ---------- camera ----------
  function view(cam) {
    const W = 512 * 2 ** cam.z, [cu, cv] = U(cam.c[0], cam.c[1]);
    return { W, cu, cv, z: cam.z, li: LODZ.findIndex(z => z >= cam.z - .05),
      x0: cu - 540 / W, x1: cu + 540 / W, y0: cv - 960 / W, y1: cv + 960 / W };
  }
  const P = (ll, cam) => { const v = cam.W ? cam : view(cam), [u, w] = U(ll[0], ll[1]); let dx = u - v.cu; dx -= Math.round(dx); return [540 + dx * v.W, 960 + (w - v.cv) * v.W]; };
  // add the visible rings to the current path (world copies at −1/0/+1), culling sub-pixel rings
  function addRings(c, rings, v, closed = true, minPx = 1.2) {
    let n = 0;
    for (const r of rings) {
      const bw = (r.b[2] - r.b[0]) * v.W, bh = (r.b[3] - r.b[1]) * v.W; if (bw < minPx && bh < minPx) continue;
      if (r.b[3] < v.y0 || r.b[1] > v.y1) continue;
      for (const off of [-1, 0, 1]) {
        if (r.b[2] + off < v.x0 || r.b[0] + off > v.x1) continue;
        const q = v.li >= 0 && r.lod.length ? (r.lod[v.li] || null) : r.p; if (!q) continue;
        const ox = 540 - (v.cu - off) * v.W, oy = 960 - v.cv * v.W;
        c.moveTo(ox + q[0] * v.W, oy + q[1] * v.W);
        for (let i = 2; i < q.length; i += 2) c.lineTo(ox + q[i] * v.W, oy + q[i + 1] * v.W);
        if (closed) c.closePath(); n++;
      }
    }
    return n;
  }

  // ---------- look ----------
  // soft blobs inside the land (beauty over accuracy): deserts sandy, rain forests darker green, tundra paler
  const BLOBS = [
    [12, 23, 22, 9, '242,212,150', .95], [30, 22, 7, 6, '242,212,150', .9], [-2, 21, 9, 5, '246,220,160', .8], [46, 22, 9, 6, '242,206,140', .95],
    [56, 30, 6, 4, '236,206,150', .7], [20, -23, 7, 6, '236,204,140', .75], [15, -22, 2, 6, '242,212,150', .7], [132, -25, 15, 8, '232,170,100', .85],
    [104, 42, 11, 5, '236,210,155', .75], [83, 39, 7, 3, '240,214,160', .8], [-113, 34, 5, 4, '236,198,140', .55], [70, 27, 4, 3, '236,206,150', .55],
    [-70, -24, 2, 7, '236,206,150', .55], [64, 40, 6, 4, '236,210,155', .5],
    [-62, -5, 14, 9, '34,130,52', .55], [22, 0, 9, 7, '34,130,52', .5], [110, 0, 12, 6, '34,130,52', .4],
    [95, 66, 50, 10, '150,190,120', .35], [-100, 62, 30, 9, '150,190,120', .3],
  ];
  function blobs(c, v) {
    for (const [lo, la, rx, ry, col, a] of BLOBS) {
      const p = P([lo, la], v), q = P([lo + rx, la], v), py = P([lo, la - ry], v), RX = q[0] - p[0], RY = Math.abs(py[1] - p[1]);
      if (p[0] + RX < -50 || p[0] - RX > 1130 || p[1] + RY < -50 || p[1] - RY > 1970) continue;
      c.save(); c.translate(p[0], p[1]); c.scale(1, RY / RX);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, RX); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.6, `rgba(${col},${a * .75})`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, RX, 0, 7); c.fill(); c.restore();
    }
  }
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // low-res helper layers (sized from the output canvas): the land mask, the soft shallow-water glow, the blobs
  let LR = null;
  function layers(c) {
    const OW = c.canvas.width, key = OW;
    if (LR && LR.key === key) return LR;
    const mk = d => { const cv = new OffscreenCanvas(Math.round(OW / d), Math.round(OW / d * 16 / 9)); return cv.getContext('2d', { willReadFrequently: true }); };
    LR = { key, m4: mk(4), g8: mk(8), g4: mk(4), b4: mk(4), s4: 1080 * 4 / OW, s8: 1080 * 8 / OW };
    return LR;
  }
  const at = (x, s) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height); x.setTransform(1 / s, 0, 0, 1 / s, 0, 0); };
  const blit = (c, src, a, op) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; if (op) c.globalCompositeOperation = op; c.imageSmoothingQuality = 'high'; c.drawImage(src.canvas, 0, 0, c.canvas.width, c.canvas.height); c.restore(); };
  // o = { pair (1..4 or 0), revealed, T }
  function draw(c, cam, o = {}) {
    const v = view(cam), zs = cl((cam.z - 2) / 8), Lr = layers(c);   // zs: 0 at the world view … 1 at the close-ups
    c.save();
    // sea: deep blue → a bit lighter towards the bottom; on the close zooms (the dive) the sea itself gets lighter and more
    // saturated (distances_2_finish p.4: no white veil any more — the colour carries the brightness)
    const zl = cl((cam.z - 3) / 4), T = o.T || 0, mix = (a, b) => `rgb(${a.map((x, i) => Math.round(lerp(x, b[i], zl))).join(',')})`;
    let g = c.createLinearGradient(0, 0, 300, 1920); g.addColorStop(0, mix([18, 87, 196], [22, 140, 226])); g.addColorStop(1, mix([26, 120, 218], [34, 170, 236]));
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    // running sun glints on the water: two wide soft light bands sliding slowly across the sea (under the land)
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [sp, ph, w, a] of [[70, 0, 260, .07], [-45, 900, 180, .05]]) {
      const x = ((T * sp + ph) % 2400 + 2400) % 2400 - 600, bg = c.createLinearGradient(x - w, 0, x + w, 500);
      bg.addColorStop(0, 'rgba(255,255,255,0)'); bg.addColorStop(.5, `rgba(190,235,255,${a})`); bg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = bg; c.fillRect(0, 0, 1080, 1920);
    }
    c.restore();
    // land mask at ¼ size; the shallow rim = the mask blurred and tinted (wide soft ⅛ layer + a narrow bright ¼ layer);
    // on the close zooms the rim widens into a turquoise lagoon colour
    const m = Lr.m4; at(m, Lr.s4); m.beginPath(); addRings(m, LAND, v, true, 2); m.fillStyle = '#fff'; m.fill();
    for (const [L, s, bl, w, col, a] of [[Lr.g8, Lr.s8, 6, 0, '#2FB0EC', .9], [Lr.g4, Lr.s4, 2, 20, zl > 0 ? mix([166, 240, 226], [120, 236, 214]) : '#A6F0E2', .95]]) {
      at(L, s); L.beginPath(); addRings(L, LAND, v, true, 2); L.lineJoin = 'round';
      L.filter = `blur(${bl * (1 + .5 * zs + 2.5 * zl)}px)`; L.fillStyle = L.strokeStyle = col; L.fill(); if (w) { L.lineWidth = w * (1 + .6 * zs + 2.2 * zl); L.stroke(); } L.filter = 'none';
      if (!w) { L.filter = `blur(${bl * .5}px)`; L.globalAlpha = .8; L.fill(); L.globalAlpha = 1; L.filter = 'none'; }
      blit(c, L, a);
    }
    c.lineJoin = 'round'; c.lineCap = 'round';
    // foam along the coasts: a white dashed band running slowly along every shore (the land fill covers its inner half)
    c.save(); c.beginPath(); addRings(c, LAND, v, true, 6); c.setLineDash([16, 11]); c.lineDashOffset = -T * 18;
    c.strokeStyle = `rgba(255,255,255,${.5 + .12 * Math.sin(T * 2.6)})`; c.lineWidth = 7 + 5 * zs; c.stroke(); c.setLineDash([]); c.restore();
    // land: the zone texture (deserts, forests, steppes, tundra, mountains) clipped to the vector outline
    const MF = window.MAPF || {};
    const texDraw = (img, a = 1, op) => { c.save(); c.globalAlpha = a; if (op) c.globalCompositeOperation = op;
      for (const off of [-1, 0, 1]) {
        const ua = Math.max(0, v.x0 - off), ub = Math.min(1, v.x1 - off), va = Math.max(0, v.y0), vb = Math.min(1, v.y1); if (ub <= ua || vb <= va) continue;
        c.drawImage(img, ua * TS, va * TS, (ub - ua) * TS, (vb - va) * TS, 540 + (ua + off - v.cu) * v.W, 960 + (va - v.cv) * v.W, (ub - ua) * v.W, (vb - va) * v.W);
      } c.restore(); };
    c.save(); c.beginPath(); addRings(c, LAND, v); c.fillStyle = '#7CC653'; c.fill(); c.clip(); c.imageSmoothingQuality = 'high';
    if (MF.colorCountries && CTRY) {   // every country its own colour (fill + a wide stroke of the same colour closes the
      const pal = PAL[MF.pal] || PAL.P1;  // 50m-vs-10m gaps; the land clip trims the overspill), then the relief over it
      c.lineJoin = 'round';
      CTRY.forEach((rs, k) => { c.beginPath(); addRings(c, rs, v, true, .8); c.fillStyle = c.strokeStyle = pal[k]; c.lineWidth = 6; c.stroke(); c.fill(); });
      texDraw(GRAY, .32, 'overlay');
    } else texDraw(TEX);
    if (MF.relief2 && REL) { texDraw(REL); if (MF.trees) trees(c, v, cam); }   // draft2 p.3: tree tufts read as green dot-rash on every close zoom → off (MAPF.trees to bring back)
    peaks(c, v);
    c.restore();
    // ice (Greenland, Antarctica): white with a cold blue fall-off
    c.beginPath(); addRings(c, ICE, v);
    g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#F8FCFF'); g.addColorStop(1, '#D9ECFA'); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(120,170,220,.6)'; c.lineWidth = 3; c.stroke();
    // borders (thin, only on the wider plans)
    if (cam.z < 8 && MF.colorCountries) {   // cartoon borders: a light cant on both sides + a thin dark line
      const ba = 1 - cl((cam.z - 6) / 2); c.beginPath(); addRings(c, BORD, v, false, 3);
      c.strokeStyle = `rgba(255,252,240,${.55 * ba})`; c.lineWidth = 4.2 + 1.5 * zs; c.stroke();
      c.strokeStyle = `rgba(40,30,50,${.62 * ba})`; c.lineWidth = 1.3 + .6 * zs; c.stroke();
    } else if (cam.z < 8) { c.beginPath(); addRings(c, BORD, v, false, 3); c.strokeStyle = `rgba(30,70,30,${.32 * (1 - cl((cam.z - 6) / 2))})`; c.lineWidth = 1.4 + zs; c.stroke(); }
    // the pair countries: flags
    const fa = o.flagA ?? 1;   // the dive fades the flags and outlines out (the place scene has none)
    // the dive fades the flags out through a pale wash (map_v2 fix 4.2: a half-transparent red flag over green land read
    // as brown on Alaska for 1–2 frames): fa 1→.5 the flag washes to pale, fa .5→0 the pale shape melts into the land
    if (o.pair && fa > 0) {
      const wash = fa >= .5 ? (1 - fa) * 2 : 1, al = fa >= .5 ? 1 : fa * 2;
      for (const f of FLAGS) {
        if (f.pair !== o.pair || (f.reveal && !o.revealed)) continue; c.beginPath(); if (!addRings(c, f.rings, v, true, .8)) continue;
        if (al >= 1) { c.fillStyle = f.col; c.fill('evenodd'); }
        if (wash > 0) { c.globalAlpha = al; c.fillStyle = `rgba(236,244,226,${al >= 1 ? wash * .9 : 1})`; c.fill('evenodd'); c.globalAlpha = 1; }
      }
    }
    // coast line: clear and dark
    c.beginPath(); addRings(c, LAND, v); c.strokeStyle = 'rgba(16,22,50,.75)'; c.lineWidth = 1.8 + 2.2 * zs; c.stroke();
    // slow cloud shadows drifting east over land and sea (anchored to the map, unit Mercator space); off on the dive zooms
    const sa = .13 * (1 - zl);
    if (sa > .01) for (let j = 0; j < 18; j++) {
      const h1 = hash(j * 9.1 + 2), h2 = hash(j * 4.3 + 7), R = .022 + .03 * hash(j * 2.7);
      const u = ((h1 + T * .0045) % 1), w = .14 + .62 * h2;
      for (const off of [-1, 0, 1]) {
        const x = 540 + (u + off - v.cu) * v.W, y = 960 + (w - v.cv) * v.W, r = R * v.W; if (x + 1.6 * r < 0 || x - 1.6 * r > 1080 || y + r < 0 || y - r > 1920) continue;
        c.save(); c.translate(x, y); c.scale(1.6, 1);
        const sg = c.createRadialGradient(0, 0, 0, 0, 0, r); sg.addColorStop(0, `rgba(10,30,70,${sa})`); sg.addColorStop(.6, `rgba(10,30,70,${sa * .7})`); sg.addColorStop(1, 'rgba(10,30,70,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore();
      }
    }
    // landmarks and the life on the map (d2/landmarks.js) — under the pair outlines, the balls and the text
    if (window.LMK && o.lmk !== false && !window.LMK_OFF) LMK.draw(c, v, o);
    if (o.sea && window.SEALIFE) SEALIFE.draw(c, v, o.sea, o.avoid || []);   // map_test seaLife: a dolphin / whale event
    // pair outlines (map_v2): ONE smooth contour per country, thick (7 px on screen at any zoom), long dashes with round
    // caps running ~50 px/s, a soft glow of the same colour and a dark shadow under it; one colour per country
    if (o.pair && fa > 0) {
      const ids = PAIRS[o.pair], T = o.T || 0;
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      for (const id of ids) {
        const pth = new Path2D(); addRings(pth, OUT2[id] || [], v, true, 4); if (o.pair === 4 && o.revealed) addRings(pth, OUT2[id + '_ant'] || [], v, true, 4);
        const col = OCOL[id];
        c.setLineDash([]); c.strokeStyle = col;
        c.globalAlpha = fa * .13; c.lineWidth = 24; c.stroke(pth); c.globalAlpha = fa * .22; c.lineWidth = 15; c.stroke(pth);
        c.setLineDash([38, 20]); c.lineDashOffset = -T * 50;
        c.save(); c.translate(1.5, 3.5); c.globalAlpha = fa * .55; c.strokeStyle = 'rgba(10,14,40,1)'; c.lineWidth = 10; c.stroke(pth); c.restore();
        c.globalAlpha = fa; c.strokeStyle = col; c.lineWidth = 7.5; c.stroke(pth);
        c.globalAlpha = fa * .55; c.strokeStyle = '#FFFFFF'; c.lineWidth = 2.2; c.save(); c.translate(-.8, -1.2); c.stroke(pth); c.restore();
      }
      c.restore(); c.setLineDash([]); c.globalAlpha = 1;
    }
    // water life: drifting wave strokes «~» and twinkling glints, anchored to the map (grid per zoom octave)
    const g8 = Lr.g8, GW = g8.canvas.width, md = g8.getImageData(0, 0, GW, g8.canvas.height).data;   // the wide glow layer = land + rim
    const water = (x, y) => x > 0 && y > 0 && x < 1080 && y < 1920 && md[((y / Lr.s8 | 0) * GW + (x / Lr.s8 | 0)) * 4 + 3] < 40;
    const z0 = Math.floor(cam.z), s0 = 2 ** (cam.z - z0), ox = v.cu * 512 * 2 ** z0, oy = v.cv * 512 * 2 ** z0, gc = 130;
    const fade = Math.min(cl((cam.z - z0) * 3), cl((z0 + 1 - cam.z) * 3) + .0);   // not used for alpha: octave switch hidden by drift
    const hx0 = Math.floor((ox - 540 / s0) / gc) - 1, hx1 = Math.floor((ox + 540 / s0) / gc) + 1, hy0 = Math.floor((oy - 960 / s0) / gc) - 1, hy1 = Math.floor((oy + 960 / s0) / gc) + 1;
    c.lineCap = 'round';
    for (let gx = hx0; gx <= hx1; gx++) for (let gy = hy0; gy <= hy1; gy++) {
      const h = hash(gx * 17.1 + gy * 3.7 + z0 * 1.3), sx = ((gx + h) * gc - ox) * s0 + 540 + T * 14, sy = ((gy + hash(gy * 7.7 + gx)) * gc - oy) * s0 + 960;
      if (h > .7 || !water(sx, sy)) continue;
      const a = .22 + .25 * Math.sin(T * 2.2 + h * 40), L2 = 9 + 9 * hash(h * 9);
      c.strokeStyle = `rgba(235,250,255,${a})`; c.lineWidth = 3;
      c.beginPath(); c.moveTo(sx - L2, sy); c.quadraticCurveTo(sx - L2 / 2, sy - 5, sx, sy); c.quadraticCurveTo(sx + L2 / 2, sy + 5, sx + L2, sy); c.stroke();
      const k = Math.max(0, Math.sin(T * (2.4 + h * 2) + h * 70)), s = 3 + 9 * k * k;
      if (h < .25 && s > 5) { const gx2 = sx + 30, gy2 = sy - 20; c.fillStyle = `rgba(255,255,240,${.8 * k})`; c.beginPath(); c.moveTo(gx2, gy2 - s); c.quadraticCurveTo(gx2, gy2, gx2 + s * .6, gy2); c.quadraticCurveTo(gx2, gy2, gx2, gy2 + s); c.quadraticCurveTo(gx2, gy2, gx2 - s * .6, gy2); c.quadraticCurveTo(gx2, gy2, gx2, gy2 - s); c.fill(); }
    }
    void fade;
    c.restore();
    return v;
  }
  return { load, draw, view, P, U, mYr, nearCountry, PAIRS, OCOL, OUT2, tex: () => TEX };
})();
