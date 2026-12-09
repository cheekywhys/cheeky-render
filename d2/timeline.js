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
window.TL = (() => {
  let ks = 1, fr = null, meta = {}, canvas = null;
  const on = c => fr && (!canvas || c.canvas === canvas);
  const box = (c, x0, y0, x1, y1) => {
    const m = c.getTransform(), P = (x, y) => [(m.a * x + m.c * y + m.e) / ks, (m.b * x + m.d * y + m.f) / ks];
    const p = [P(x0, y0), P(x1, y0), P(x0, y1), P(x1, y1)], xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(v => Math.round(v));
  };
  const pt = (c, x, y) => { const m = c.getTransform(); return [(m.a * x + m.c * y + m.e) / ks, (m.b * x + m.d * y + m.f) / ks, Math.hypot(m.a, m.b) / ks]; };
  return {
    setCanvas(cv) { canvas = cv; },
    begin(k = 1) { ks = k; fr = { texts: [], balls: [], objects: [], boxes: [], overlays: [], cam: 1, n: 0 }; },
    take() { const f = fr; fr = null; return f; },
    setMeta(o) { meta = o; }, meta: () => meta,
    cam(s) { if (fr) fr.cam = +s.toFixed(4); },
    // a text drawn in the current transform, local box (x0,y0)-(x1,y1)
    text(c, s, x0, y0, x1, y1) { if (on(c) && c.globalAlpha >= .05) fr.texts.push([...box(c, x0, y0, x1, y1), String(s)]); },
    // an action object (flying symbol / prop): centre (x, y) and radius r in the current transform
    // n = draw order inside the frame (balls and objects share the counter; tl_rec sorts objects by it — 09.12)
    obj(c, id, x, y, r) { if (!on(c) || c.globalAlpha < .05) return; const [X, Y, s] = pt(c, x, y); fr.objects.push({ id, x: +X.toFixed(1), y: +Y.toFixed(1), r: +(r * s).toFixed(1), n: fr.n++ }); },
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
