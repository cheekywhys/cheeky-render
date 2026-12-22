// d2/own_land.js — «НА ЧЬЕЙ ЗЕМЛЕ СТОИТ ШАР» для новых карт (towers_engine_1 часть 3, 22.12). Общие данные стран — контуры d2/tz_geodata.js (window.TZGEO), в сцену значения руками не вписываются.
// Страница карты подключает tz_geodata.js и этот файл и даёт только свою камеру и свои шары:
//   window.ownLand = OWNLAND.make({ balls: T => [{ id, x, y, r, air }], toLonLat: (T, x, y) => [долгота, широта] });   — id: ISO-2 (FR, ES …); экран 1080×1920, y — точка опоры
//   в кадре:  OWNLAND.record(window.ownLand, T)  → лента ownLand[i] = { FR: 1 своя, 0 чужая, null море / в воздухе } (TL.ownLand); её судит tools/viewer_check.mjs п.1 и п.8.
// window.ownLand судит tools/own_land_check.mjs (формат тот же, что у d2/danube.html). Страна по id не нашлась → ошибка в консоль и on: 'НЕТ ДАННЫХ' (шар краснеет), не молчание.
window.OWNLAND = (() => {
  const EN = new Intl.DisplayNames(['en'], { type: 'region' });
  // имена Natural Earth, которые отличаются от английских имён браузера
  const NE = { US: 'United States of America', CZ: 'Czechia', TR: 'Turkey', BA: 'Bosnia and Herz.', DO: 'Dominican Rep.', CF: 'Central African Rep.', CD: 'Dem. Rep. Congo', CG: 'Congo', GQ: 'Eq. Guinea', SS: 'S. Sudan', EH: 'W. Sahara', SZ: 'eSwatini', MK: 'Macedonia', CI: "Côte d'Ivoire", MM: 'Myanmar', PS: 'Palestine', SB: 'Solomon Is.', FK: 'Falkland Is.' };
  const key = {}, C = () => window.TZGEO.countries;
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'").toLowerCase();
  function keyOf(id) { if (id in key) return key[id]; let n = null; try { n = NE[id] || EN.of(id); } catch {} const k = n && Object.keys(C()).find(k => norm(C()[k].n) === norm(n)); if (!k) console.error(`FAIL own_land: страны «${id}» нет в TZGEO`); return key[id] = k || null; }
  const inside = (lo, la, P) => { let a = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) a = !a; } return a; };
  const at = (lo, la) => { for (const [k, o] of Object.entries(C())) if (o.r.some(r => inside(lo, la, r))) return k; return null; };   // код страны под точкой, null — море
  function make({ balls, toLonLat }) { return T => balls(T).map(b => { const own = keyOf(b.id), on = (x, y) => { const k = at(...toLonLat(T, x, y)); return !own ? 'НЕТ ДАННЫХ' : k == null ? 'sea' : k === own ? b.id : C()[k].n; };
    return { ...b, on: on(b.x, b.y - b.r * .15), mid: on(b.x, b.y - b.r), body: [[-.55, -.4], [.55, -.4], [-.35, -1], [.35, -1], [0, -1.2]].map(([u, v]) => on(b.x + u * b.r, b.y + v * b.r)) }; }); }
  const record = (fn, T) => { if (window.TL && TL.ownLand) TL.ownLand(Object.fromEntries(fn(T).map(b => [b.id, b.on === b.id ? 1 : b.on === 'sea' || b.air >= .15 * b.r ? null : 0]))); };
  return { make, record, at, keyOf };
})();
