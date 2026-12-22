// d2/tl_rec.mjs — renderer side of d2/timeline.js: collects what the page reported for every frame and writes timeline.json
// for tools/stoplist_check.mjs. Use in any renderer:
//   import { tlRecorder } from './tl_rec.mjs';
//   const tl = tlRecorder(FPS);  … per frame:  await tl.begin(page, OW / 1080);  draw the frame;  await tl.take(page);
//   tl.write(`${outDir}/timeline.json`, await page.evaluate('TL.meta()'));
// timeline.json: fps, frames, end (s, end of the last scene), cuts[] (frames), actions[] / effects[] ({start,end,name} in s),
// firstEvent (s), title {present, required}, texts[i] / faces[i] (boxes [x0,y0,x1,y1,label] per frame, 1080×1920),
// cameraScale[i], objects[i] ([{id, x, y, r, hero?}]), heroMotion[i] (px + px-equivalent of squash / rotation / look change of the hero ball vs the previous frame;
// null = no hero in the frame). Hero = the balls with a face whose radius is ≥ 0.6 × the biggest one in the frame.
// Viewer data (20.12, d2/timeline.js): objects[i] / balls[i] carry on (what it stands on, worked out by the engine), objects also a (deg) and holder;
// motion[i] {id: px} of non-hero balls and objects; cameraPos[i] (TL.cam pos); lastScene {start frame, actions[]}; intended (meta, from the task).
// (2b) h on objects / balls the scene placed with TL.place = world height of the bottom (tools/viewer_check.mjs: «висит» = in the air with h standing still).
import { writeFileSync } from 'node:fs';

// faceLog (09.12, stop-list p.10 ЛИЦА): { <ball id>: [[first frame, end frame (excl.), mouth, eyes, max radius], …] } — runs of frames where the ball
// is on screen (centre inside the reference frame ± r) with the same mouth and eye state; only balls whose drawing reports a mouth (FUF / FRA).
// size = the reference frame of the boxes: 1080×1920 (vertical, default) or { w: 1920, h: 1080 } (16:9 renderers).
export function tlRecorder(fps, size = { w: 1080, h: 1920 }) {
  const fr = [];
  return {
    begin: (page, ks) => page.evaluate(k => window.TL && TL.begin(k), ks),
    take: async page => { fr.push(await page.evaluate(() => window.TL ? TL.take() : null) || { texts: [], balls: [], objects: [], cam: 1 }); },
    write(path, meta = {}) {
      const heroes = fr.map(f => { const fb = f.balls.filter(b => b.face), mr = Math.max(0, ...fb.map(b => b.r)); return fb.filter(b => b.r >= .6 * mr); });
      const keyNum = k => String(k).split(',').map(Number).filter(v => !isNaN(v));
      const heroMotion = heroes.map((hs, i) => {
        if (!hs.length) return null; if (i === 0) return undefined;
        let m = 0; for (const h of hs) {
          const p = fr[i - 1].balls.find(b => b.id === h.id); if (!p) { m = Math.max(m, h.r); continue; }
          if (p.key === h.key) continue;
          const a = keyNum(h.key), b = keyNum(p.key); let d = Math.hypot(h.c[0] - p.c[0], h.c[1] - p.c[1]) + Math.abs(h.r - p.r);
          for (let j = 0; j < Math.min(a.length, b.length); j++) d += Math.abs(a[j] - b[j]) * (Math.abs(a[j]) < 5 ? h.r : 0);  // unitless parts × r
          m = Math.max(m, d || 1e-3);   // the key changed (e.g. the mouth) → not frozen
        }
        return +m.toFixed(3);
      });
      if (heroMotion.length > 1 && heroMotion[0] === undefined) heroMotion[0] = heroMotion[1];
      const cuts = (meta.cuts || []).map(t => Math.ceil(t * fps - 1e-6));   // the first frame of the new scene
      const out = {
        fps, frames: fr.length, end: meta.end ?? fr.length / fps, cuts, actions: meta.actions || [], effects: meta.effects || [],
        firstEvent: meta.firstEvent ?? null, title: meta.title || null, ...(meta.wide != null ? { wide: !!meta.wide } : {}),   // wide: the frame shape for the checks (19.12)
        texts: fr.map(f => f.texts), faces: heroes.map(hs => hs.map(h => [...h.face, h.id])),
        cameraScale: fr.map(f => f.cam), heroMotion,
        // objects[i]: the hero balls (hero: 1) + the action objects the scene reported with TL.obj — centre and radius, 1080×1920
        // (09.12) records carry n = draw order (d2/timeline.js): sorted by it, so a prop drawn UNDER a ball no longer counts as covering it
        objects: fr.map((f, i) => { const a = [...heroes[i].map(h => ({ id: h.id, x: h.c[0], y: h.c[1], r: h.r, hero: 1, ...(h.n != null ? { n: h.n } : {}), ...(h.on !== undefined ? { on: h.on } : {}), ...(h.h != null ? { h: h.h } : {}) })), ...(f.objects || [])];
          return a.every(o => o.n != null) ? a.sort((p, q) => p.n - q.n) : a; }),
      };
      // must_see / overlay registration (TL.box, TL.overlay, meta.mustSee) — written only when the scene uses them
      if (fr.some(f => f.boxes && f.boxes.length)) out.boxes = fr.map(f => f.boxes || []);
      if (fr.some(f => f.overlays && f.overlays.length)) out.overlays = fr.map(f => f.overlays || []);
      if (fr.some(f => f.marks)) out.marks = fr.map(f => f.marks || null);   // (21.12, precheck_2) coats of arms and country labels on the map; no field = the page gives none
      if (fr.some(f => f.own)) out.ownLand = fr.map(f => f.own || {});   // (22.12) new maps: own / foreign land under each ball (d2/own_land.js); no field = an old page
      if (meta.mustSee) out.mustSee = meta.mustSee;
      if (meta.scenes) out.scenes = meta.scenes.map(t => Math.ceil(t * fps - 1e-6));   // (12.12, seven_one_1) one-take camera: scene starts without a cut — stop-list p.3 counts these instead of cuts
      for (const k of ['events', 'dead', 'endScreen', 'music']) if (meta[k]) out[k] = meta[k];   // music: 'none' (19.12, ball_rig_probe_1) — a clip without music by the task: stop-list p.9 not applied   // (13.12, long stop-list p.7/p.9/p.10) written only when the scene gives them
      if (meta.speech) out.speech = meta.speech;   // [{who, start, end}] voice lines — stop-list p.10 (an open mouth only while speaking)
      // all balls with a face that are NOT heroes of the frame (small keeper behind a big kicker…) — must_see needs them too
      out.balls = fr.map((f, i) => f.balls.filter(b => b.face && !heroes[i].includes(b)).map(b => ({ id: b.id, x: b.c[0], y: b.c[1], r: b.r, face: b.face, ...(b.n != null ? { n: b.n } : {}), ...(b.on !== undefined ? { on: b.on } : {}), ...(b.h != null ? { h: b.h } : {}) })));
      // ---- viewer data (viewer_check_2a, 20.12) ----
      // motion[i] = { id: px } for every NON-hero ball and every object with a unique id in the frame: shift of the centre + radius change
      // + turn × r (objects, angle a) or the ball's key change (as heroMotion) vs frame i−1; an id new in the frame is left out (no previous)
      const uniq = l => { const c = {}; for (const o of l) c[o.id] = (c[o.id] || 0) + 1; return l.filter(o => c[o.id] === 1); };
      const mv = fr.map(f => { const m = {};
        for (const b of uniq(f.balls.filter(b => b.id != null))) m['ball:' + b.id] = { x: b.c[0], y: b.c[1], r: b.r, key: b.key };
        for (const o of uniq((f.objects || []).filter(o => o.id != null))) m[o.id] = { x: o.x, y: o.y, r: o.r, a: o.a ?? 0 };
        return m; });
      out.motion = mv.map((m, i) => { const o = {}; if (!i) return o; const p = mv[i - 1];
        for (const id in m) { const a = m[id], b = p[id]; if (!b) continue;
          if (id.startsWith('ball:')) { if (heroes[i].some(h => 'ball:' + h.id === id)) continue;
            let d = Math.hypot(a.x - b.x, a.y - b.y) + Math.abs(a.r - b.r); if (a.key !== b.key) { const ka = keyNum(a.key), kb = keyNum(b.key);
              for (let j = 0; j < Math.min(ka.length, kb.length); j++) d += Math.abs(ka[j] - kb[j]) * (Math.abs(ka[j]) < 5 ? a.r : 0); d = Math.max(d, 1e-3); }
            o[id.slice(5)] = +d.toFixed(3); }
          else { let da = Math.abs(a.a - b.a) % 360; if (da > 180) da = 360 - da; o[id] = +(Math.hypot(a.x - b.x, a.y - b.y) + Math.abs(a.r - b.r) + da * Math.PI / 180 * a.r).toFixed(3); } }
        return o; });
      if (fr.some(f => f.camPos)) out.cameraPos = fr.map(f => f.camPos || null);   // camera centre / turn per frame (TL.cam(scale, pos))
      { // the last scene and its actions (from scenes / cuts and meta.actions); actions: [] = the scene gave none
        const st = Math.max(0, ...out.cuts, ...(out.scenes || [])), s0 = st / fps, s1 = out.end;
        out.lastScene = { start: st, actions: out.actions.filter(a => a.end > s0 && a.start < s1).map(a => a.name) }; }
      if (meta.intended) out.intended = meta.intended;   // «задумано» — only from the task (the scene line), copied by the scene into its meta
      if (fr.some(f => f.balls.some(b => b.m != null))) {
        const log = {}, open = {};
        fr.forEach((f, i) => { const seen = new Set();
          for (const b of f.balls) { if (!b.face || b.m == null || seen.has(b.id)) continue;
            if (b.c[0] < -b.r || b.c[0] > size.w + b.r || b.c[1] < -b.r || b.c[1] > size.h + b.r) continue; seen.add(b.id);
            const L = log[b.id] = log[b.id] || [], s = open[b.id];
            if (s && s[1] === i && s[2] === b.m && s[3] === (b.e || '')) { s[1] = i + 1; s[4] = Math.max(s[4], Math.round(b.r)); }
            else { const n = [i, i + 1, b.m, b.e || '', Math.round(b.r)]; L.push(n); open[b.id] = n; } } });
        out.faceLog = log; out.faceSize = size; }
      writeFileSync(path, JSON.stringify(out));
      return out;
    },
  };
}
