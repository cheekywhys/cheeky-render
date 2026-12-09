// d2/tl_rec.mjs — renderer side of d2/timeline.js: collects what the page reported for every frame and writes timeline.json
// for tools/stoplist_check.mjs. Use in any renderer:
//   import { tlRecorder } from './tl_rec.mjs';
//   const tl = tlRecorder(FPS);  … per frame:  await tl.begin(page, OW / 1080);  draw the frame;  await tl.take(page);
//   tl.write(`${outDir}/timeline.json`, await page.evaluate('TL.meta()'));
// timeline.json: fps, frames, end (s, end of the last scene), cuts[] (frames), actions[] / effects[] ({start,end,name} in s),
// firstEvent (s), title {present, required}, texts[i] / faces[i] (boxes [x0,y0,x1,y1,label] per frame, 1080×1920),
// cameraScale[i], objects[i] ([{id, x, y, r, hero?}]), heroMotion[i] (px + px-equivalent of squash / rotation / look change of the hero ball vs the previous frame;
// null = no hero in the frame). Hero = the balls with a face whose radius is ≥ 0.6 × the biggest one in the frame.
import { writeFileSync } from 'node:fs';

export function tlRecorder(fps) {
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
        firstEvent: meta.firstEvent ?? null, title: meta.title || null,
        texts: fr.map(f => f.texts), faces: heroes.map(hs => hs.map(h => [...h.face, h.id])),
        cameraScale: fr.map(f => f.cam), heroMotion,
        // objects[i]: the hero balls (hero: 1) + the action objects the scene reported with TL.obj — centre and radius, 1080×1920
        // (09.12) records carry n = draw order (d2/timeline.js): sorted by it, so a prop drawn UNDER a ball no longer counts as covering it
        objects: fr.map((f, i) => { const a = [...heroes[i].map(h => ({ id: h.id, x: h.c[0], y: h.c[1], r: h.r, hero: 1, ...(h.n != null ? { n: h.n } : {}) })), ...(f.objects || [])];
          return a.every(o => o.n != null) ? a.sort((p, q) => p.n - q.n) : a; }),
      };
      // must_see / overlay registration (TL.box, TL.overlay, meta.mustSee) — written only when the scene uses them
      if (fr.some(f => f.boxes && f.boxes.length)) out.boxes = fr.map(f => f.boxes || []);
      if (fr.some(f => f.overlays && f.overlays.length)) out.overlays = fr.map(f => f.overlays || []);
      if (meta.mustSee) out.mustSee = meta.mustSee;
      // all balls with a face that are NOT heroes of the frame (small keeper behind a big kicker…) — must_see needs them too
      out.balls = fr.map((f, i) => f.balls.filter(b => b.face && !heroes[i].includes(b)).map(b => ({ id: b.id, x: b.c[0], y: b.c[1], r: b.r, face: b.face })));
      writeFileSync(path, JSON.stringify(out));
      return out;
    },
  };
}
