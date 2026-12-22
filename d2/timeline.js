// d2/timeline.js — the shared timeline recorder for the stop-list check (tools/stoplist_check.mjs, CHANNEL_RULES §0).
// Any scene page loads it right after art.js and calls TL.setCanvas(<the output canvas>) (drawing on other canvases — measuring
// copies, offscreen layers — is then not recorded). Shared drawing code reports into it on its own:
//   ART.txt                        → TL.text (bbox of every caption / header name, skipped when globalAlpha < .05)
//   ART.ball, FUF.ball, FRA.ball, LIFE.ball → TL.ball (screen centre, radius, face bbox, a state key for «is the hero moving»;
//     FUF / FRA also the kind of mouth and the eye state (brow + wide / happy / dizzy / squint, blinks not counted) → stop-list p.10 ЛИЦА)
// The scene itself: TL.cam(scale) once per frame (camera zoom, must stay ≥ 1.00); TL.obj(c, id, x, y, r) for every object of an
// action the viewer must make out (flying symbols, props: centre + radius in the current transform — stop-list p.4 speed / visibility);
// TL.setMeta({ end, cuts:[s], actions:[{start,end,name}], effects:[{start,end,name}], firstEvent, title:{present,required},
//   mustSee:[{id, from, to, minSize?}] }) — the must_see list of the storyboard (tools/must_see_check.mjs reads it from timeline.json);
// TL.box(c, id, x0,y0,x1,y1) per frame for every must_see object that is not a ball / TL.obj; TL.overlay(…) for badges, bubbles, boards.
// The renderer (d2/tl_rec.mjs) calls TL.begin(ks) before drawing a frame and TL.take() after it, then writes timeline.json.
// All boxes are in 1080×1920 video coordinates whatever the output width (ks = output width / 1080).
// VIEWER DATA (viewer_check_2a, 20.12) — the engine works out what every object stands on (field on), from the data the scene draws with:
//   TL.surface(c, kind, path2D)      a land / water area in the CURRENT transform (shared maps call it: d2/map_style.js land(); map A only in the copy
//                                    viewer_cases/tz/); kind 'obj:<id>' = a ship / bridge / wall to stand on — <id> must also be drawn as TL.obj (tools/viewer_check.mjs)
//   TL.setProject(P)                 3D scenes: P(x, d, h) → [sx, sy, …] the scene's own projection (before the canvas transform)
//   TL.place(c, id, {x, d, h, R})    3D scenes: where the object id of this frame stands in the world (h = height of its bottom, R = half-height),
//                                    from the SAME variables its drawing uses; TL also projects it (P + canvas transform) → the proof that it is the drawn one
//   TL.ground(kind, [[x, d], …])     3D scenes: a world ground polygon (the one the scene fills: pitch, floor, island)
//   TL.obj(c, id, x, y, r, {holder}) holder = who holds / wears it (from the task, by hand); the angle a (deg) comes from the transform by itself
//   TL.cam(scale, {x, y, h, rot, tilt, roll}) camera centre and turn (any of them) → cameraPos
// on (balls and objects): 'land' | 'water' | 'air' | 'hero:<id>' | 'obj:<id>' (stands on / is held by) | 'ground' (on the ground, surface unknown) | null = no data.
// h (2b): placed objects also carry h = the world height of their bottom (TL.place) — a hanging thing keeps h, a jump / a flight changes it.
// MAP MARKS (precheck_2, 21.12) — the screen boxes of the COATS OF ARMS and COUNTRY LABELS on a map → marks[i] in timeline.json (null = the page gave none
// in this frame, [] = the map was drawn and no coat is in sight). For layer 2: «a ball's body covers the neighbour's coat / label» (notes/precheck/SLOY2.md).
//   TL.mapFlags(c, draw)             runs draw() = the code that fills the countries; every FUA.FLAG[id] called inside (after c.clip(country)) whose flag carries
//                                    a coat (CREST) gives { kind: 'crest', id, box, vis }: box = the part inside the country and the screen, vis = its share of the coat.
//                                    Map B: MAPSTYLE.land() calls it by itself. Map A has no shared drawing: a NEW page wraps its country fill by hand.
//   TL.label(c, country, s, x0,y0,x1,y1)  a label of a country / its place, local box in the current transform (both maps: a new page calls it next to ART.txt).
// Changes no drawing: it only looks at the clip paths and the flag rectangles while a renderer records (TL.begin … TL.take).
window.TL = (() => {
  // where the coat is on the flag as drawn on a map (no o.ball): [centre x / width, centre y / height, x0, y0, x1, y1 from the centre / HEIGHT] — notes/precheck/crest_measure.mjs
  const CREST = { MD: [.5, .5, -.227, -.253, .227, .168], RS: [.3571, .5, -.236, -.508, .236, .317], HR: [.5, .3, -.136, -.082, .136, .296], SK: [.33, .5, -.204, -.277, .204, .302],
    SI: [.25, .36, -.155, -.213, .155, .232], ES: [.3333, .5, -.216, -.262, .216, .182], PT: [.4, .5, -.27, -.27, .27, .27], MX: [.5, .5, -.287, -.224, .286, .307],
    EG: [.5, .5, -.17, -.126, .17, .143], VA: [.75, .5, -.158, -.363, .152, .191] };
  let ks = 1, fr = null, meta = {}, canvas = null, project = null, probe = null;
  const on = c => fr && (!canvas || c.canvas === canvas);
  const R2 = v => +v.toFixed(2);
  const inPoly = (x, y, P) => { let a = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) a = !a; } return a; };
  // what stands where (called once per frame in take): world rule when the scene placed the object, else the screen rule (foot point)
  function support(f) {
    const items = [...f.balls.map(b => ({ rec: b, id: b.id, x: b.c[0], y: b.c[1], r: b.r, ball: 1 })), ...f.objects.map(o => ({ rec: o, id: o.id, x: o.x, y: o.y, r: o.r, holder: o.holder }))];
    const isBall = id => f.balls.some(b => b.id === id), ref = id => (isBall(id) ? 'hero:' : 'obj:') + id;
    const P = f.places, G = f.grounds, S = f.surfaces;
    const inSurf = (X, Y, kind) => S.some(s => { if (s.kind !== kind) return false; if (!probe) probe = document.createElement('canvas').getContext('2d');
      probe.setTransform(s.m); return probe.isPointInPath(s.path, X * ks, Y * ks); });
    for (const it of items) {
      let v = null;
      if (it.holder != null) v = ref(it.holder);
      else if (P[it.id]) { const w = P[it.id];
        if (w.h <= Math.max(.05, .15 * w.R)) { const g = G.filter(g => inPoly(w.x, w.d, g.poly)); v = g.length ? g[g.length - 1].kind : G.length ? 'air' : 'ground'; }
        else { const q = Object.values(P).find(q => q !== w && Math.abs(w.h - (q.h + 2 * q.R)) <= .5 * Math.min(w.R, q.R) && Math.hypot(w.x - q.x, w.d - q.d) <= .8 * Math.max(w.R, q.R));
          v = q ? ref(q.id) : 'air'; } }
      else if (S.length) { const fx = it.x, fy = it.y + it.r;   // the screen rule only where the drawing gave land (maps); a 3D scene without TL.place → null (no data), not a guess
        // (2b) on a map a ball stands on another BALL only; icons / clocks / labels (TL.obj) are not supports — a ship / bridge is TL.surface(c, 'obj:<id>')
        const q = items.find(q => q.ball && q !== it && q.id !== it.id && q.holder !== it.id && q.y > it.y && Math.hypot(fx - q.x, fy - q.y) <= q.r);
        const so = q ? null : S.find(s => /^obj:/.test(s.kind) && inSurf(fx, fy, s.kind));   // (2b) a ship / bridge / wall the scene registered as TL.surface(c, 'obj:<id>', path)
        // (2b) a ball stands on its base, not on one point: land under the foot or under either edge of the base (±0.4 r) or just below it (+0.2 r) = 'land' (a ball on the coast)
        // (2c) …but the viewer judges the whole base: 10 points across it (−0.6…+0.6 r, at the foot and 0.15 r below, where the shadow lies);
        // land = at least half of them (lf = the land share, recorded). «Portugal on water» (space_moon_jump_1): the foot on Cape Sagres, the base over the sea.
        let nl = 0; for (const dx of [-.6, -.3, 0, .3, .6]) for (const dy of [0, .15]) if (inSurf(fx + dx * it.r, fy + dy * it.r, 'land')) nl++;
        const lf = nl / 10, onLand = lf >= .5; if (S.some(s => s.kind === 'land')) it.rec.lf = lf;
        if (q) v = ref(q.id); else if (so) v = so.kind; else v = onLand ? 'land' : inSurf(fx, fy, 'water') || !S.some(s => s.kind === 'water') ? 'water' : 'air'; }
      it.rec.on = v; if (P[it.id]) it.rec.h = P[it.id].h; }   // (2b) h = the world height of its bottom (TL.place) — «висит» vs «летит» under a moving 3D camera
  }
  const box = (c, x0, y0, x1, y1) => {
    const m = c.getTransform(), P = (x, y) => [(m.a * x + m.c * y + m.e) / ks, (m.b * x + m.d * y + m.f) / ks];
    const p = [P(x0, y0), P(x1, y0), P(x0, y1), P(x1, y1)], xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(v => Math.round(v));
  };
  const pt = (c, x, y) => { const m = c.getTransform(); return [(m.a * x + m.c * y + m.e) / ks, (m.b * x + m.d * y + m.f) / ks, Math.hypot(m.a, m.b) / ks]; };
  // the visible part of a local rectangle: a 14 × 14 grid of its points tested against the screen and every clip path in force (clips: [[Path2D, matrix, rule]])
  function visiblePart(m, x0, y0, x1, y1, clips) {
    if (!probe) probe = document.createElement('canvas').getContext('2d');
    const N = 14, pts = []; let n = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = x0 + (i + .5) / N * (x1 - x0), y = y0 + (j + .5) / N * (y1 - y0), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f;
      if (X < 0 || Y < 0 || X > 1080 * ks || Y > 1920 * ks) continue;
      let ok = true; for (const [p, pm, rule] of clips) { probe.setTransform(pm); if (!probe.isPointInPath(p, X, Y, rule || 'nonzero')) { ok = false; break; } }
      if (ok) { n++; pts.push([i, j]); } }
    if (!n) return null;
    const is = pts.map(q => q[0]), js = pts.map(q => q[1]), fx = i => x0 + i / N * (x1 - x0), fy = j => y0 + j / N * (y1 - y0);
    return { r: [fx(Math.min(...is)), fy(Math.min(...js)), fx(Math.max(...is) + 1), fy(Math.max(...js) + 1)], vis: +(n / (N * N)).toFixed(2) };
  }
  function mapFlags(c, draw) {
    if (!on(c)) return draw();
    fr.marks ||= []; const U = window.FUA; if (!U || !U.FLAG || c.__tlMap) return draw();
    const real = U.FLAG, clips = [], stack = [], own = ['clip', 'save', 'restore'].filter(k => Object.prototype.hasOwnProperty.call(c, k)); if (own.length) return draw();   // somebody else wraps this context: do not interfere
    let blind = 0;   // clip() without a Path2D (the current path) cannot be read back → the coat is taken whole, vis = null
    const P = Object.getPrototypeOf(c);
    c.__tlMap = 1;
    c.save = () => { stack.push([clips.length, blind]); P.save.call(c); };
    c.restore = () => { if (stack.length) { const [n, b] = stack.pop(); clips.length = n; blind = b; } P.restore.call(c); };
    c.clip = (...a) => { if (a[0] instanceof Path2D) clips.push([a[0], c.getTransform(), a[1]]); else blind++; P.clip.apply(c, a); };
    U.FLAG = new Proxy(real, { get: (o, id) => { const f = o[id], K = CREST[id]; if (!K || typeof f !== 'function') return f;
      return (c2, x, y, w, h, op) => {
        if (c2 === c && !(op && op.ball)) { const X = x + K[0] * w, Y = y + K[1] * h, m = c.getTransform(), v = visiblePart(m, X + K[2] * h, Y + K[3] * h, X + K[4] * h, Y + K[5] * h, clips);
          if (v) fr.marks.push({ kind: 'crest', id, box: box(c, ...v.r), vis: blind ? null : v.vis }); }
        return f(c2, x, y, w, h, op); }; } });
    try { return draw(); } finally { U.FLAG = real; delete c.save; delete c.restore; delete c.clip; delete c.__tlMap; }
  }
  return {
    CREST, mapFlags,
    label(c, id, s, x0, y0, x1, y1) { if (on(c) && c.globalAlpha >= .05) (fr.marks ||= []).push({ kind: 'label', id: String(id), s: String(s), box: box(c, x0, y0, x1, y1), vis: 1 }); },
    setCanvas(cv) { canvas = cv; },
    begin(k = 1) { ks = k; fr = { texts: [], balls: [], objects: [], boxes: [], overlays: [], cam: 1, n: 0, places: {}, grounds: [], surfaces: [] }; },
    take() { const f = fr; fr = null; if (!f) return f; support(f);
      const pl = Object.keys(f.places).length ? f.places : null; delete f.places; delete f.grounds; delete f.surfaces; if (pl) f.placed = pl; return f; },
    setMeta(o) { meta = o; }, meta: () => meta,
    cam(s, pos) { if (!fr) return; fr.cam = +s.toFixed(4); if (pos) { const p = {}; for (const k in pos) if (pos[k] != null) p[k] = +(+pos[k]).toFixed(3); fr.camPos = p; } },
    setProject(P) { project = P; },
    place(c, id, w) { if (!on(c) || id == null) return; const o = { id: String(id), x: R2(w.x), d: R2(w.d), h: R2(w.h), R: R2(w.R) };
      if (project) { const q = project(w.x, w.d, w.h + w.R), [X, Y] = pt(c, q[0], q[1]); o.sx = R2(X); o.sy = R2(Y); }   // where the drawing should be (proof)
      fr.places[o.id] = o; },
    ground(kind, poly) { if (fr) fr.grounds.push({ kind, poly }); },
    ownLand(m) { if (fr) fr.own = m; },   // (22.12) whose land each ball stands on: { id: 1 own | 0 foreign | null sea / air } — d2/own_land.js, new maps
    surface(c, kind, path) { if (on(c)) fr.surfaces.push({ kind, path, m: c.getTransform() }); },
    // a text drawn in the current transform, local box (x0,y0)-(x1,y1)
    text(c, s, x0, y0, x1, y1) { if (on(c) && c.globalAlpha >= .05) fr.texts.push([...box(c, x0, y0, x1, y1), String(s)]); },
    // an action object (flying symbol / prop): centre (x, y) and radius r in the current transform
    // n = draw order inside the frame (balls and objects share the counter; tl_rec sorts objects by it — 09.12)
    // (20.12) a = the turn of the current transform (deg, by itself); o.holder = who holds / wears it (from the task)
    obj(c, id, x, y, r, o) { if (!on(c) || c.globalAlpha < .05) return; const [X, Y, s] = pt(c, x, y), m = c.getTransform();
      fr.objects.push({ id, x: +X.toFixed(1), y: +Y.toFixed(1), r: +(r * s).toFixed(1), n: fr.n++, a: +(Math.atan2(m.b, m.a) * 180 / Math.PI).toFixed(1), ...(o && o.holder != null ? { holder: String(o.holder) } : {}) }); },
    // must_see registration (tools/must_see_check.mjs): the bbox of an object the viewer must see — local box (x0,y0)-(x1,y1)
    // in the current transform; call in draw order (a later box counts as covering an earlier one). id = the must_see id.
    box(c, id, x0, y0, x1, y1) { if (on(c) && c.globalAlpha >= .05) fr.boxes.push([...box(c, x0, y0, x1, y1), String(id), fr.n++]); },   // [5] = draw order (10.12: a board behind a ball no longer counts as covering it)
    // anything laid OVER the picture that is not ART.txt (badge, speech bubble, scoreboard, icon) — tools/overlay_check.mjs
    overlay(c, id, x0, y0, x1, y1) { if (on(c) && c.globalAlpha >= .05) fr.overlays.push([...box(c, x0, y0, x1, y1), String(id)]); },
    // a ball: call with the transform at the ball centre (local units = r); face = draw a face; key = everything that moves it
    ball(c, o) {
      if (!on(c)) return; const [cx, cy, s] = pt(c, 0, 0);
      fr.balls.push({ id: o.id, c: [+cx.toFixed(2), +cy.toFixed(2)], r: +(o.r * s).toFixed(2), face: o.face ? box(c, -.58 * o.r, -.46 * o.r, .58 * o.r, .66 * o.r) : null, key: o.key, n: fr.n++,
        ...(o.mouth != null ? { m: String(o.mouth) } : {}), ...(o.eyes != null ? { e: String(o.eyes) } : {}) });   // stop-list p.10 ЛИЦА (09.12): kind of mouth + eye state
    },
  };
})();
