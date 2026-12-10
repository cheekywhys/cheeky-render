// tools/arena/keys_fusion_v2.js — STOP 1 of long_fusion_1_v2 (10.12): ONE sheet of large frames — the 12 new countries (theme 'show'),
// the 6 new fused flags (A + B = new) and the 6 new newcomer balls; plus a check frame of the stands with the new seating (stands_v2).
// Page tools/arena/fusion_v2.html; driver: node tools/arena/keys.mjs tools/arena/fusion_v2.html out/long_fusion_1/v2_keys 1 sheet_v2 stands_v2
window.KEYS2 = (() => {
  const { TAU, hash } = FRA, sin = Math.sin;
  const F = FUS, H = KEYS.H, { grad, rgrad } = CLIB.U;
  const NEW12 = ['BT', 'KE', 'PT', 'LK', 'EG', 'MN', 'KR', 'JM', 'LB', 'ZA', 'CY', 'PE'];
  const NEWF = ['BHUTENYA', 'PORTULANKA', 'EGYGOLIA', 'JAMAIKOREA', 'LEBAFRICA', 'CYPERU'];
  const backdrop = (c, W, Hh) => { c.fillStyle = grad(c, 0, 0, 0, Hh, [[0, '#2A0C4A'], [.5, '#1A0836'], [1, '#2A0C4A']]); c.fillRect(0, 0, W, Hh);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const x = hash(i * 3.1) * W, y = hash(i * 7.3) * Hh; c.fillStyle = `rgba(255,200,255,${.05 + .1 * hash(i)})`; c.beginPath(); c.arc(x, y, 2 + 4 * hash(i * 2), 0, TAU); c.fill(); } c.restore(); };
  const pool = (c, x, y, w) => { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x, y, 0, w, [[0, 'rgba(255,220,255,.35)'], [1, 'rgba(255,220,255,0)']]); c.beginPath(); c.ellipse(x, y, w, w * .28, 0, 0, TAU); c.fill(); c.restore(); };
  const flagAt = (c, id, x, y, h) => { const asp = FUA.ASP[id] || 1.5, w = h * asp; c.save(); FUA.FLAG[id](c, x - w / 2, y - h / 2, w, h, { t: 2 }); c.restore(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 2; c.strokeRect(x - w / 2, y - h / 2, w, h); };
  const KF = {
    sheet_v2(c, s) { H.screen(c, s); backdrop(c, 1920, 2700);
      ARA.label(c, 'LONG_FUSION_1 v2 — 12 NEW COUNTRIES', 960, 52, 44, { fill: '#FFE14A' });
      NEW12.forEach((id, i) => { const x = 240 + (i % 4) * 480, gy = 430 + Math.floor(i / 4) * 450, r = 100, th = id === 'MN' || id === 'EG' ? 'ride' : 'show', o = CLIB.outfit(id, 3 + i * .37, th), lift = o.lift || 0;
        pool(c, x, gy, 170); CLIB.theme = th; H.ball(c, id, x, gy, r, 3 + i * .37, { look: [0, .1], b: { air: lift * r } }); CLIB.theme = 'show';
        flagAt(c, id, x - 150, gy + 40, 34); ARA.label(c, CLIB.NAME[id], x + 30, gy + 40, 26); });
      ARA.label(c, '6 NEW FUSIONS: A + B = NEW COUNTRY', 960, 1440, 44, { fill: '#FFE14A' });
      NEWF.forEach((nm, i) => { const f = F.BYID[F.IDOF[nm]], x0 = 30 + (i % 3) * 630, y0 = 1490 + Math.floor(i / 3) * 600, cx = x0 + 300;
        c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.roundRect(x0, y0, 600, 580, 22); c.fill();
        flagAt(c, f.a, cx - 190, y0 + 60, 64); ARA.label(c, '+', cx, y0 + 60, 50); flagAt(c, f.b, cx + 190, y0 + 60, 64);
        ARA.label(c, CLIB.NAME[f.a], cx - 190, y0 + 112, 18); ARA.label(c, CLIB.NAME[f.b], cx + 190, y0 + 112, 18);
        flagAt(c, f.id, cx - 125, y0 + 280, 150);
        pool(c, cx + 175, y0 + 420, 110); H.ball(c, f.id, cx + 175, y0 + 420, 92, 4 + i * .5, { look: [-.2, .1], mouth: 'smileT', gal: 1 });
        ARA.label(c, `${F.FUSED.indexOf(f) + 1}. ${f.name}`, cx, y0 + 520, 34, { fill: '#FFE14A' }); ARA.label(c, f.fact[0], cx, y0 + 558, 20); }); },
    stands_v2(c, s) { const t = 5; H.screen(c, s); F.bg(c, t); H.gallery(c, t, 0); H.stands(c, t, { mood: 'calm', focus: [960, 600] }); H.earthAtPodium(c, t, { mouth: 'grinT' });
      ARA.label(c, 'STANDS v2 — new countries on the seats of the removed ones', 960, 1030, 30, { fill: '#FFE14A' }); },
  };
  const size = n => n === 'sheet_v2' ? [1920, 2700] : [1920, 1080];
  return { KEYS: [], THUMBS: Object.keys(KF), size, draw: (c, n, s) => KF[n](c, s) };
})();
