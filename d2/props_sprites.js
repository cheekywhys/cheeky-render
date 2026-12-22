// d2/props_sprites.js — PROPS FROM PICTURES (korea_germany_2018_1, 19.12). Needs props_lib/parts/manifest.js (window.PROPS_LIB, written by
// tools/props_lib_cut.py). Names: <sheet>_<name>, e.g. football_1_ball, football_2_var_screen, effects_emotion_steam_L (props_lib/INDEX.md).
//   await PSPR.ready()                         load every prop picture; once before drawing
//   PSPR.draw(c, name, x, y, w, o)             the prop centred at (x, y), w px wide (keeps its aspect); o.rot (rad), o.alpha, o.flip (mirror),
//                                              o.ax / o.ay — anchor 0…1 (default .5 / .5), o.sy — extra vertical squash; o.id → TL.obj (must_see)
//   PSPR.h(name, w)                            height of the prop drawn w wide
//   PSPR.IMG[name]                             the Image
const PSPR = (() => {
  const L = window.PROPS_LIB || { base: '', parts: {} }, IMG = {};
  const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('prop missing: ' + src)); i.src = src; });
  let READY = null;
  const ready = (names = Object.keys(L.parts)) => READY || (READY = Promise.all(names.map(n => load(L.base + n + '.png').then(i => { IMG[n] = i; }))));
  const h = (n, w) => w * IMG[n].height / IMG[n].width;
  function draw(c, n, x, y, w, o = {}) {
    const im = IMG[n]; if (!im) throw new Error('prop not loaded: ' + n);
    const H = h(n, w) * (o.sy || 1);
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1); if (o.alpha != null) c.globalAlpha *= o.alpha;
    c.drawImage(im, -w * (o.ax ?? .5), -H * (o.ay ?? .5), w, H);
    if (o.id && window.TL) TL.obj(c, o.id, w * (.5 - (o.ax ?? .5)), H * (.5 - (o.ay ?? .5)), Math.max(w, H) / 2, o.holder != null ? { holder: o.holder } : undefined);   // o.holder (20.12): who holds / wears it
    c.restore(); }
  return { ready, draw, h, IMG, L };
})();
