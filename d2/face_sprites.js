// d2/face_sprites.js — FACES FROM PICTURES (faces_lib_1, 19.12; started in gemini_faces_probe_1). Needs: fu_face.js (FUF.ball), ball_rig.js (RIG),
// faces_lib/parts/manifest.js (window.FACES_LIB, written by tools/faces_lib_cut.py). Our ball, outline, highlight and exact flag stay ours (FUF.ball, b.noFace);
// this file only puts the Gemini-drawn eyes+brows and mouth on it. Old code faces (FUF / RIG.FACE / emo10) are untouched — old clips keep them.
//   await FSPR.ready()                     load every part of the library (+ its light halo); call once before drawing
//   FSPR.EMOS                              ['shock','laugh','anger','horror','smirk','cry','calm','smile']; FSPR.VARS[emo] = variants (calm/smile: 1)
//   FSPR.face(c, b, emo, v, o)             the face of emotion emo, variant v on ball b (same frame as FUF.ball: b.y = ground point, centre r above)
//        o.eyes / o.mouth — part names that replace the emotion's (blink / talk give them); o.look [lx, ly] −1…1 (the face shifts toward the look);
//        o.halo (default .3, was .55 until 19.12) — light underlay under the lines so drips / wrinkles read on dark flag parts; 0 = off
//        (19.12) the face is WRAPPED on the sphere: look → head turn (o.yaw/o.pitch rad override, max ±40°/±26°; from look ±17°/±7°), o.jolt 0…1 brows jump, o.flat = old sticker
//   FSPR.ball(c, b, emo, v, o)             FUF.ball without its own face + FSPR.face
//   FSPR.emote(t, keys)                    keys [[t0, emo, v], …] → { emo, v, u, s }: the picture switches at once («click»), s = RIG.click(u) (≈ −10 % squash,
//                                          give it to the body: Object.assign(b, RIG.vol(s)))
//   FSPR.blink(t, seed, o)                 calm eyes: blink every 2–4 s (open → half → closed → half → open, 0.16 s), now and then a look left / right / up
//                                          → { eyes: part name, look }; o.noLook — blink only
//   FSPR.talk(t, env, o)                   mouth part from a loudness envelope {fps, v[]} (RIG.talk): silent → o.rest ('talk_rest'), shut → 'talk_M',
//                                          small → 'talk_ajar', open → the vowels A / O / I / L in turn by syllable (no speech recognition)
//   FSPR.faceImg / FSPR.ballImg (c, b, E, M, o) — the probe call with two Image objects (d2/gemini_faces.html)
//   LIVE EYES (19.12): o.eyes = 'eyes_white_normal|wide|angry' → FSPR puts the pupils in: o.gaze [gx, gy] (FSPR.gaze(b, x, y) → toward a point),
//                      o.pupil size (1; ≈ .45 = shock), o.pupilKind 'big'. FSPR.saccade(t, seed) — small eye jumps to add to the gaze.
const FSPR = (() => {
  const TAU = Math.PI * 2, L = window.FACES_LIB || { base: '', parts: {} }, IMG = {}, HALO = {};
  const EMOS = ['shock', 'laugh', 'anger', 'horror', 'smirk', 'cry', 'calm', 'smile'];
  const VARS = { shock: 3, laugh: 3, anger: 3, horror: 3, smirk: 3, cry: 3, calm: 1, smile: 1 };
  const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('face part missing: ' + src)); i.src = src; });
  // the halo: the part's silhouette grown by ≈1.8 % of its width, light cream — drawn under the part
  function haloOf(img) {
    const p = Math.max(3, Math.round(img.width * .018)), cv = document.createElement('canvas'); cv.width = img.width + 2 * p; cv.height = img.height + 2 * p;
    const g = cv.getContext('2d'); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; g.drawImage(img, p + Math.cos(a) * p, p + Math.sin(a) * p); }
    g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgb(255,250,236)'; g.fillRect(0, 0, cv.width, cv.height); cv.pad = p; return cv; }
  let READY = null;
  const ready = () => READY || (READY = Promise.all(Object.keys(L.parts).map(n => load(L.base + n + '.png').then(i => { IMG[n] = i; HALO[n] = haloOf(i); }))));
  const has = n => !!IMG[n];
  // sizes (in r): probe parts fill their picture, so they get a fixed width; free sheets keep their relative size (a pucker is small) via frac
  const FREE = n => L.parts[n] && !L.parts[n].paid;
  const FR = n => (L.parts[n] || {}).frac || 1;
  function sizeOf(n, kind) {
    if (kind === 'eyes') return FREE(n) ? 1.25 * FR(n) / FR('idle_open') : 1.3;
    if (n.startsWith('talk_') || FREE(n)) return .7 * FR(n) / FR('talk_A') * (n === 'talk_rest' ? 1.3 : 1);   // owner 19.12: rest mouth ×1.3
    return .8; }
  const partsOf = (emo, v = 1) => emo === 'calm' ? ['idle_open', 'talk_rest'] : emo === 'smile' ? ['idle_open', 'talk_smile'] : [`${emo}_${v}_eyes`, `${emo}_${v}_mouth`];
  const fit = (img, w, maxH) => { let h = w * img.height / img.width; if (h > maxH) { w *= maxH / h; h = maxH; } return [w, h]; };
  function put(c, name, x, y, w, h, halo) {
    if (halo > 0) { const H = HALO[name], s = w / IMG[name].width; c.save(); c.globalAlpha *= halo; c.drawImage(H, x - H.pad * s, y - H.pad * s, H.width * s, H.height * s); c.restore(); }
    c.drawImage(IMG[name], x, y, w, h); }
  // ===== the face on the SPHERE (owner 19.12): the flat face is drawn into a texture, then wrapped onto the ball — a head turn (yaw / pitch)
  // moves it over the sphere, it narrows toward the limb (the far eye thinner, the near one bigger), mouth and brows bend with the curvature;
  // squash comes from the ball transform. FSPR.sphere(c, src, R, yaw, pitch, {mirror}) wraps any square picture of the disc (the Moon's craters:
  // mirror = the back half repeats the front, so a turned surface never has a hole).
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // per pixel (exact, no mesh seams): every screen pixel of the disc → the sphere point → back through the turn → the picture (bilinear, alpha-weighted)
  const SRCDATA = new WeakMap(); let OUT = null;
  function sphere(c, src, R, yaw, pitch, o = {}) {
    const m = c.getTransform(), k = Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)), D = Math.max(8, Math.min(2048, Math.ceil(2 * R * k)));
    const W = o.w || src.width, H = o.h || src.height, fold = !!o.fold, mirror = !!o.mirror || fold;
    let sd = o.live === false || fold ? SRCDATA.get(src) : null;   // a fixed picture (the Moon surface) is read once
    if (!sd || sd.width !== W) { sd = src.getContext ? src.getContext('2d').getImageData(0, 0, W, H) : (() => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.drawImage(src, 0, 0, W, H); return g.getImageData(0, 0, W, H); })();
      if (fold || o.live === false) SRCDATA.set(src, sd); }
    if (!OUT) OUT = document.createElement('canvas'); if (OUT.width < D) { OUT.width = D; OUT.height = D; }
    const og = OUT.getContext('2d'), od = og.createImageData(D, D), S = sd.data, Q = od.data;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), F = Math.PI / 3, G = 7 * Math.PI / 18;
    for (let j = 0; j < D; j++) { const y = (j + .5) / D * 2 - 1, y2 = y * y;
      for (let i = 0; i < D; i++) { const x = (i + .5) / D * 2 - 1, d = x * x + y2; if (d >= 1) continue;
        const z = Math.sqrt(1 - d), y1 = y * cp - z * sp, z1 = y * sp + z * cp, x0 = x * cy - z1 * sy, z0 = x * sy + z1 * cy;
        if (!mirror && z0 < 0) continue;
        let u = x0, v = y1;
        if (fold) { let lo = Math.atan2(x0, z0), la = Math.asin(y1 < -1 ? -1 : y1 > 1 ? 1 : y1);
          if (lo > F) lo = 2 * F - lo; else if (lo < -F) lo = -2 * F - lo; if (la > G) la = 2 * G - la; else if (la < -G) la = -2 * G - la;
          u = Math.cos(la) * Math.sin(lo); v = Math.sin(la); }
        const fx = (u + 1) / 2 * W - .5, fy = (v + 1) / 2 * H - .5, x1 = Math.floor(fx), y1i = Math.floor(fy), ax = fx - x1, ay = fy - y1i;
        let r = 0, g = 0, b = 0, a = 0;
        for (let q = 0; q < 4; q++) { const xx = x1 + (q & 1), yy = y1i + (q >> 1); if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const w = ((q & 1) ? ax : 1 - ax) * ((q >> 1) ? ay : 1 - ay), p = (yy * W + xx) * 4, al = S[p + 3] * w; r += S[p] * al; g += S[p + 1] * al; b += S[p + 2] * al; a += al; }
        if (a <= 0) continue; const p = (j * D + i) * 4; Q[p] = r / a; Q[p + 1] = g / a; Q[p + 2] = b / a; Q[p + 3] = a; } }
    og.putImageData(od, 0, 0); c.drawImage(OUT, 0, 0, D, D, -R, -R, 2 * R, 2 * R); }  let FT = null;
  // the layout shared by the library and the probe call. o.flat — the old flat sticker (look shifts it); default: the sphere, look → a head turn
  // (o.yaw / o.pitch in radians override; yaw ±.7 = ±40°, pitch ±.45); o.jolt 0…1 — brows jump (the eyes part up and taller, on hits)
  function layout(c, b, E, M, ew0, mw0, o, draw) {
    const r = b.r, look = o.look || [0, 0], flat = !!o.flat;
    const yaw = flat ? 0 : clamp(o.yaw ?? look[0] * .3, -.7, .7), pitch = flat ? 0 : clamp(o.pitch ?? look[1] * .12, -.45, .45);   // a ball's look: ±17° / ±7°
    const dx = flat ? look[0] * .14 * r : 0, dy = flat ? look[1] * .07 * r : 0, jo = o.jolt || 0;
    c.save(); c.translate(b.x, b.y - (b.air || 0)); if (b.rot) c.rotate(b.rot); c.scale(b.sx || 1, b.sy || 1); c.translate(0, -r);
    c.beginPath(); c.arc(0, 0, r * .94, 0, TAU); c.clip();                                   // never over our outline
    let g = c, Sz = 0;
    if (!flat) { const m = c.getTransform(); Sz = Math.min(2048, Math.ceil(2 * r * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) * 1.15));
      if (!FT) FT = document.createElement('canvas'); if (FT.width < Sz) { FT.width = Sz; FT.height = Sz; }
      g = FT.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, Sz, Sz); g.setTransform(Sz / (2 * r), 0, 0, Sz / (2 * r), Sz / 2, Sz / 2); }
    { const fo = b.faceOff || (window.FUA && FUA.FACEOFF && FUA.FACEOFF[b.id]); if (fo) g.translate(fo[0] * r, fo[1] * r); }   // 19.12: off the flag's emblem (ES, PT …), as FUF.ball does
    const [ew, eh] = fit(E, ew0 * r, .82 * r), ecy = (o.eyeY ?? -.2) * r + dy;
    { const h2 = eh * (1 + .15 * jo); draw(g, 0, dx - ew / 2, ecy + eh / 2 - h2 - .06 * r * jo, ew, h2); }
    const top = Math.max(ecy + eh / 2 - .04 * r, .14 * r + dy * .5), maxB = (o.mouthMaxB ?? .84) * r;
    const [mw, mh] = fit(M, mw0 * r, Math.max(.2 * r, maxB - top));
    // small talk mouths sit a little lower than the gap under the eyes (where a mouth is), not glued to the eyes
    const y = mh < .25 * r ? Math.max(top, .3 * r - mh / 2) : top;
    draw(g, 1, dx * .8 - mw / 2, y, mw, mh);
    if (!flat) sphere(c, FT, r, yaw, pitch, { w: Sz, h: Sz });
    c.restore(); }  // ===== LIVE EYES (korea_germany_2018_1, 19.12): eyes_white_<normal|wide|angry> = whites + brows without pupils; FSPR puts the pupils in.
  //   o.gaze [gx, gy] −1…1 — where the pupils look (FSPR.gaze gives it from a target point); o.pupil — size (1 normal, ≈ .45 a shock pin-point,
  //   change it smoothly = the pupils shrink); o.pupilKind 'normal' | 'big' (the big one with highlights). Pupils stay inside the white (source-atop).
  const EC = {};
  function liveEyes(en, o) {
    const W = IMG[en], P = IMG[o.pupilKind === 'big' ? 'pupil_big' : 'pupil_normal'], ey = (L.parts[en] || {}).eyes;
    if (!ey || !P) return W;
    const cv = EC[en] || (EC[en] = document.createElement('canvas')); cv.width = W.width; cv.height = W.height;
    const g = cv.getContext('2d'); g.drawImage(W, 0, 0); g.globalCompositeOperation = 'source-atop';
    const gz = o.gaze || [0, 0], k = clamp(o.pupil ?? 1, .25, 1.6), pw = P.width / (P.width - 12);   // the sprite has a 6 px margin
    for (const [cx, cy, rx0, ry0] of ey) { const rx = rx0 * W.width, ry = ry0 * W.height, pr = .5 * Math.min(rx, ry) * k;
      const x = cx * W.width + gz[0] * Math.max(0, rx - pr * .95), y = cy * W.height + gz[1] * Math.max(0, ry - pr * .95);
      g.drawImage(P, x - pr * pw, y - pr * pw, 2 * pr * pw, 2 * pr * pw); }
    g.globalCompositeOperation = 'source-over'; return cv; }
  // the look toward a point (scene px) from ball b's face centre: direction, length = distance / (1.6 r), at most 1
  function gaze(b, tx, ty) { const cx = b.x, cy = b.y - (b.air || 0) - b.r, dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / (1.6 * b.r));
    return [dx / d * m, dy / d * m]; }
  // small quick eye jumps (alive while looking at one thing): ±.12, a new spot every 0.35–0.8 s
  function saccade(t, seed = 1) { let t0 = 0, i = 0; while (i < 999) { const d = .35 + .45 * RIG.hash(seed * 7.1 + i); if (t0 + d > t) break; t0 += d; i++; }
    return [(RIG.hash(seed * 3.3 + i) - .5) * .24, (RIG.hash(seed * 5.9 + i) - .5) * .16]; }
  function face(c, b, emo = 'calm', v = 1, o = {}) {
    const [e0, m0] = partsOf(emo, v), en = o.eyes || e0, mn = o.mouth || m0, halo = o.halo ?? .3;   // owner 19.12: .55 → .3
    if (!has(en) || !has(mn)) throw new Error(`face part not loaded: ${!has(en) ? en : mn} (await FSPR.ready())`);
    const E = en.startsWith('eyes_white_') ? liveEyes(en, o) : IMG[en];
    layout(c, b, E, IMG[mn], sizeOf(en, 'eyes'), sizeOf(mn, 'mouth'), o, (g, k, x, y, w, h) => {
      if (k || E === IMG[en]) return put(g, k ? mn : en, x, y, w, h, halo);
      if (halo > 0) { const H = HALO[en], s = w / IMG[en].width; g.save(); g.globalAlpha *= halo; g.drawImage(H, x - H.pad * s, y - H.pad * s, H.width * s, H.height * s); g.restore(); }
      g.drawImage(E, x, y, w, h); }); }
  function ball(c, b, emo, v, o = {}) { b.noFace = true; b.tlMouth = o.mouth || emo + '_' + v + '_mouth'; b.tlEyes = o.eyes || emo + '_' + v + '_eyes'; FUF.ball(c, b); face(c, b, emo, v, o); }   // tlMouth/tlEyes: the picture face's names → timeline faceLog (stop-list p.10, 19.12)
  function emote(t, keys) {
    let cur = keys[0]; for (const k of keys) if (t >= k[0]) cur = k;
    const u = t - cur[0], first = cur === keys[0] && cur[0] <= 0;               // the face the clip starts with does not «click»
    return { emo: cur[1], v: cur[2] ?? 1, u, s: first ? 0 : RIG.click(u) }; }
  function blink(t, seed = 1, o = {}) {
    const h = k => RIG.hash(seed * 13.7 + k);
    // blinks: gaps 2–4 s
    let tb = .6 + 1.4 * h(0), eyes = 'idle_open';
    for (let i = 1; tb < t + 1 && i < 400; i++) { const u = t - tb; if (u >= 0 && u < .16) { eyes = u < .04 || u >= .12 ? 'idle_half' : 'idle_closed'; break; } tb += 2 + 2 * h(i); }
    let look = [0, 0];
    if (!o.noLook && eyes === 'idle_open') {                                     // a look every 3–5 s for 0.6–1.1 s
      let tl = 1.5 + 2 * h(50);
      for (let i = 1; tl < t + 2 && i < 400; i++) { const d = .6 + .5 * h(100 + i); if (t >= tl && t < tl + d) { const w = ['idle_left', 'idle_right', 'idle_up'][Math.floor(h(200 + i) * 3)]; eyes = w; look = w === 'idle_left' ? [-.5, 0] : w === 'idle_right' ? [.5, 0] : [0, -.5]; break; } tl += 3 + 2 * h(300 + i); }
    }
    return { eyes, look }; }
  const VOW = ['talk_A', 'talk_O', 'talk_I', 'talk_A', 'talk_L', 'talk_O', 'talk_I'];
  function talk(t, env, o = {}) {
    const a = RIG.talk(env, t); if (a < 0) return o.rest || 'talk_rest';
    if (a < .15) return 'talk_M'; if (a < .4) return 'talk_ajar';
    let n = 0, prev = 0; const i1 = Math.min(env.v.length - 1, Math.floor(t * env.fps));   // syllable = each rise above .4
    for (let i = 0; i <= i1; i++) { const up = env.v[i] >= .4; if (up && !prev) n++; prev = up; }
    return VOW[(n - 1 + VOW.length) % VOW.length]; }
  // the probe call (two Image objects, no library)
  function faceImg(c, b, E, M, o = {}) { layout(c, b, E, M, o.eyeW ?? 1.3, o.mouthW ?? .8, o, (g, k, x, y, w, h) => g.drawImage(k ? M : E, x, y, w, h)); }
  function ballImg(c, b, E, M, o = {}) { b.noFace = true; FUF.ball(c, b); faceImg(c, b, E, M, o); }
  // one part alone, centred at (x, y), w px wide (keeps its aspect), with its halo (o.halo, default .3) — e.g. the eyes on a splat (space_moon_jump_1)
  function part(c, name, x, y, w, o = {}) { if (!has(name)) throw new Error('face part not loaded: ' + name); const h = w * IMG[name].height / IMG[name].width; put(c, name, x - w / 2, y - h / 2, w, h, o.halo ?? .3); }
  return { EMOS, VARS, ready, has, partsOf, face, ball, emote, blink, talk, faceImg, ballImg, load, IMG, part, sphere, gaze, saccade };
})();
