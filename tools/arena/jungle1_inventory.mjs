// tools/arena/jungle1_inventory.mjs — long_jungle_1 REWORK, stage 1 (owner 19.12): the INVENTORY — every object of the island as it is drawn NOW, nothing redrawn.
//   Island objects: window.isl (the island alone, no heroes), the camera on the object. Live things (crates, beasts, traps, transport, finds, ult weapons):
//   window.shot at the moment they are on screen, with the camera moved onto them (a hook on P.CB.cam). Each cell 520×520 + the function's name.
//   node tools/arena/jungle1_inventory.mjs → out/long_jungle_1/rework/inventory.jpg (+ inventory_list.txt)
import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { mkdirSync, writeFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core'); const OUT = 'out/long_jungle_1/rework'; mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const ONLY = process.env.ONLY || '', DUMP = process.env.DUMP || '';   // DUMP=dir ONLY=regex: each matching cell as an 800×800 PNG (stage 2: «было / стало»)
const res = await p.evaluate(async ONLY => {
  const P = JUNG.P(), W = P.W, GC = JUNG.GC, R = 55, cos = Math.cos, sin = Math.sin, hyp = Math.hypot, I = JISL;
  const CB = P.CB, orig = CB.cam; CB.cam = (s, c) => window.CAMO || (orig ? orig.call(CB, s, c) : c);
  const T = base => JUNG.V(W(base)), at = (id, base) => { const q = JUNG.pos(id, W(base)); return { x: q.x, y: q.y - (q.air || 0) - 60 }; };
  const mid = (a, b2) => ({ x: (a.x + b2.x) / 2, y: (a.y + b2.y) / 2 });
  const L = I.inRect(0, 0, I.WW, I.WH), K = k => L.filter(o => o.k === k).sort((a, b2) => b2.r - a.r);
  const C = [];   // [group, label, mode, {x, y, S, base}]
  const obj = (lab, o, S, dy) => C.push(['ОСТРОВ', lab, 'isl', { x: o.x, y: o.y + (dy ?? -(o.h || 0) * .5), S }]);
  const sz = o => Math.max(2.5 * o.r, 1.5 * ((o.h || 0) + o.r));
  obj('JISL.temple · храм', K('temple')[0], 1500, -260);
  obj('JISL.pedestal · постамент', K('pedestal')[0], 320, -40);
  obj('JISL.pile · ящики+бочки+мешки', K('pile')[0], 520, -40);
  const seen = new Set(); for (const o of K('tree')) { if (seen.has(o.sp) || seen.size >= 3) continue; seen.add(o.sp); obj(`JISL.crown · дерево (sp ${o.sp})`, o, sz(o)); }
  { const o = K('tree').find(o => o.vine); if (o) obj('JISL.crown · дерево с лианой', o, sz(o)); }
  obj('JISL.palm · пальма', K('palm')[0], sz(K('palm')[0]));
  { const o = K('palm').sort((a, b2) => Math.abs(b2.lean) - Math.abs(a.lean))[0]; obj('JISL.palm · пальма с наклоном', o, sz(o)); }
  for (const k of ['pine', 'deadtree', 'snag', 'bamboo', 'reeds', 'bush', 'crystal']) { const o = K(k)[0]; obj(`JISL.${k === 'pine' ? 'pine · ель' : k === 'deadtree' ? 'deadtree · сухое дерево' : k === 'snag' ? 'snag · коряга' : k === 'bamboo' ? 'bamboo · бамбук' : k === 'reeds' ? 'reeds · камыш' : k === 'bush' ? 'bush · куст' : 'crystal · кристалл'}`, o, Math.max(260, sz(o))); }
  { const o = K('bush').find(o => o.fl); if (o) obj('JISL.bush · куст с цветами', o, Math.max(260, sz(o))); }
  obj('JISL.cave · пещера', K('cave')[0], 700, -60);
  obj('JISL.peak · скала-вершина', K('peak')[0], sz(K('peak')[0]) * .9, -K('peak')[0].h * .45);
  obj('JISL.fall · водопад + озеро', { x: I.FALL.x + 80, y: I.FALL.y - 60 }, 1100, 0);
  obj('JISL.ship · корабль (обломки)', K('ship')[0], 1400, -80);
  const zone = (lab, x, y, S) => C.push(['ЗЕМЛЯ', lab, 'isl', { x, y, S }]);
  zone('JISL.ground · река (liveWater)', I.RIVER[3][0], I.RIVER[3][1], 900);
  zone('JISL.drawRavine · ущелье', I.RAVINE[1][0], I.RAVINE[1][1], 1000);
  zone('JISL.drawPaths · тропы', 6600, 3000, 900);
  zone('JISL.drawPaving · площадь у храма', 5400, 3650, 900);
  zone('JISL.drawDecor · поляна боя (камни, цветы)', 6380, 3720, 800);
  zone('JISL.ground · пляж + море', 9900, 4500, 1100);
  zone('JISL.ground · болото (SWAMP)', 2400, 4450, 1000);
  zone('JISL.ground · горы (MOUNTAINS)', 2700, 1550, 1300);
  zone('JISL.ground · пещеры (CAVES)', 8100, 1350, 1100);
  zone('JISL.ground · бамбуковая роща', 5150, 4850, 1000);
  const live = (g, lab, base, c, S) => C.push([g, lab, 'shot', { base, ...c, S }]);
  const SAND = { x: 2650, y: 4350 }, SNARE = { x: 2950, y: 4120 }, CROC = { x: 6800, y: 2330 }, BR = { x: 6750, y: 2360 }, CR1 = { x: 9150, y: 4560 }, C2 = { x: GC.x + 1650 * cos(.35), y: GC.y + 1650 * sin(.35) };
  const PEC = { x: GC.x + 3050 * cos(-.198), y: GC.y + 3050 * sin(-.198) };
  live('ЛОВУШКИ', 'J1A.log · бревно-мост', 150, BR, 700);
  live('ЛОВУШКИ', 'JART.quicksand · зыбучий песок', 180, SAND, 600);
  live('ЛОВУШКИ', 'JART.quicksand+Front · в песке тонут', 205, SAND, 600);
  live('ЛОВУШКИ', 'JART.snareLoop · петля (взведена)', 88, SNARE, 500);
  live('ЛОВУШКИ', 'JART.snare · петля сработала', 97, { x: SNARE.x, y: SNARE.y - 250 }, 700);
  live('ЛОВУШКИ', 'J1A.caveWall · тупик пещеры', 310, { x: PEC.x + 70, y: PEC.y - 80 }, 700);
  live('ЯЩИКИ', 'J1A.crate · столб света', 125, { x: CR1.x, y: CR1.y - 250 }, 900);
  live('ЯЩИКИ', 'J1A.plane · самолёт снабжения', 128, { x: CR1.x, y: CR1.y - 900 }, 1500);
  live('ЯЩИКИ', 'J1A.crate · ящик на парашюте', 129, { x: CR1.x, y: CR1.y - 300 }, 900);
  live('ЯЩИКИ', 'J1A.crate · ящик приземлился', 138, { x: CR1.x, y: CR1.y - 40 }, 500);
  live('ЯЩИКИ', 'J1A.crate · ящик открыт', 147, { x: CR1.x, y: CR1.y - 40 }, 500);
  live('ЯЩИКИ', 'J1A.crate · ящик 2 на парашюте', 352.5, { x: C2.x, y: C2.y - 300 }, 900);
  live('ДЕРЕВЬЯ-ОРУЖИЕ', 'J1A.bigPalm · большая пальма (ZA)', 135, { x: 9330, y: 4170 }, 900);
  live('ДЕРЕВЬЯ-ОРУЖИЕ', 'J1A.bigPalm · пальма трясётся (ID)', 156.8, { x: 8330, y: 3760 }, 900);
  live('ЗВЕРИ', 'jaguar · ягуар крадётся', 104, { x: 5570, y: 4610 }, 700);
  live('ЗВЕРИ', 'jaguar · ягуар прыгает', 106.5, at('CO', 106.5), 800);
  live('ЗВЕРИ', 'croc · крокодил ждёт', 150, CROC, 600);
  live('ЗВЕРИ', 'croc · крокодил хватает', 185.6, CROC, 700);
  live('ЗВЕРИ', 'JART.swarm · пчёлы', 298, { x: 4560, y: 1990 }, 700);
  live('ЗВЕРИ', 'JART.guardian · Страж', 240, { x: 5350, y: 3150 }, 1000);
  live('ТРАНСПОРТ', 'JART.heli · вертолёт + лестница', 456, null, 0);
  live('ТРАНСПОРТ', 'JART.jetpackOn · реактивный ранец DE', 254, at('DE', 254), 600);
  live('ТРАНСПОРТ', 'survival bike · велосипед NL', 186, at('NL', 186), 500);
  for (const [base, key, id] of [[73, 'clover', 'IE'], [80.8, 'boomerang', 'CN'], [95.6, 'leaves', 'VN'], [112.2, 'energy', 'CO'], [117.6, 'springs', 'PH'], [145.6, 'rocket', 'GB'], [157.6, 'coconuts', 'ID'],
    [212.8, 'crystal', 'IE'], [248.8, 'jetpack', 'DE'], [278.4, 'medkit', 'KE'], [295.6, 'hive', 'KR'], [303.6, 'staff', 'RU'], [357.0, 'ice', 'ES']]) { const q = at(id, base + .7); live('НАХОДКИ', `J1A.pop · находка «${key}» (${id})`, base + .7, { x: q.x - (key === 'coconuts' ? 120 : 0), y: q.y - 150 }, key === 'boomerang' ? 1000 : 700); }
  live('СНАРЯДЫ', 'J1A.rocket · ракеты GB', 152.3, mid(at('GB', 152.3), { x: 8850, y: 4380 }), 1300);
  live('СНАРЯДЫ', 'J1A.boom · взрыв', 152.95, { x: 8850, y: 4380 }, 700);
  live('СНАРЯДЫ', 'J1A.coconut · кокосы ID', 427.6, mid(at('ID', 427.6), at('GB', 427.6)), 1100);
  live('СНАРЯДЫ', 'J1A.iceBurst · ледяной взрыв', 358.6, { x: C2.x - 60, y: C2.y - 40 }, 700);
  live('СНАРЯДЫ', 'JART.iceBlock · ледяной куб', 362, at('VN', 362), 500);
  live('СНАРЯДЫ', 'JART.chain · молния посоха', 309.1, mid(at('RU', 309.1), at('TR', 309.1)), 800);
  live('СНАРЯДЫ', 'JART.tornado · смерч', 271, { x: 7440, y: 3210 }, 800);
  live('СНАРЯДЫ', 'J1A.coin · монеты', 76, at('SA', 76), 500);
  live('СНАРЯДЫ', 'J1A.medal · медаль', 370.6, { x: 5180, y: 2540 }, 600);
  live('СНАРЯДЫ', 'J1A.pieces · обломки кулака', 238.7, { x: 5350, y: 3300 }, 600);
  for (const [id, base, key, tg, d] of [['IE', 224.2, 'pot', null, 1.8], ['GR', 235.4, 'zeus', null, 1.4], ['DE', 250.9, 'turbo', null, .9], ['KE', 265.2, 'dust', 'PL', 1.4], ['PH', 268.6, 'typhoon', 'CO', 1.4],
    ['RU', 294.6, 'roar', null, 1.3], ['TR', 306.2, 'oil', 'RU', 2.2], ['VN', 353.8, 'traps', 'ES', 1.5], ['KR', 366.4, 'triple', 'RU', 1.4], ['ES', 375.0, 'bull', 'PL', 1.6], ['PL', 383.3, 'hussars', 'ID', 1.2],
    ['CN', 394.8, 'dragon', 'RU', 1.3], ['GB', 432.0, 'rain', 'ID', 1.8], ['ID', 434.3, 'volcano', 'GB', 1.6]]) { const b0 = base + d * .55, a = at(id, b0), t = tg ? at(tg, b0) : a, m = mid(a, t);
    live('УЛЬТЫ', `ULTFX.${key} · ульта ${id}`, b0, m, Math.max(900, hyp(a.x - t.x, a.y - t.y) + 650)); }
  // ---- render
  const out = document.getElementById('out'), CW = 520, LH = 46, NC = 8, NR = Math.ceil(C.length / NC);
  const sh = document.createElement('canvas'); sh.width = NC * CW; sh.height = NR * (CW + LH); const g = sh.getContext('2d'); g.fillStyle = '#15151A'; g.fillRect(0, 0, sh.width, sh.height);
  const list = [], dump = [];
  for (const [i, [grp, lab, mode, o]] of C.entries()) { if (ONLY && !new RegExp(ONLY).test(lab)) continue; const cx = (i % NC) * CW, cy = Math.floor(i / NC) * (CW + LH);
    let src = [420, 0, 1080, 1080];
    if (mode === 'isl') { window.isl({ x: o.x, y: o.y, z: Math.min(3, 800 / o.S), t: 3, w: 1920 }); src = [560, 140, 800, 800]; }
    else { window.CAMO = o.S ? { x: o.x, y: o.y, z: Math.min(3, 800 / o.S) } : null; window.shot({ t: T(o.base), w: 1920 }); window.CAMO = null; if (o.S) src = [560, 140, 800, 800]; }
    g.drawImage(out, ...src, cx, cy, CW, CW); if (ONLY) { const d = document.createElement('canvas'); d.width = d.height = 800; d.getContext('2d').drawImage(out, ...src, 0, 0, 800, 800); dump.push([String(i + 1).padStart(2, '0') + '_' + lab.split(' · ')[0].replace(/[^\w]+/g, '_'), d.toDataURL('image/png')]); }
    g.fillStyle = '#000'; g.fillRect(cx, cy + CW, CW, LH); g.fillStyle = '#FFE680'; g.font = 'bold 17px Arial'; g.fillText(`${i + 1}. ${grp}`, cx + 8, cy + CW + 18); g.fillStyle = '#FFF'; g.font = 'bold 18px Arial'; g.fillText(lab, cx + 8, cy + CW + 40);
    g.strokeStyle = '#444'; g.lineWidth = 2; g.strokeRect(cx + 1, cy + 1, CW - 2, CW + LH - 2);
    const tv = mode === 'shot' ? T(o.base) : null; list.push(`${i + 1}\t${grp}\t${lab}\t${mode}${tv != null ? `\t${Math.floor(tv / 60)}:${(tv % 60).toFixed(1).padStart(4, '0')}` : ''}`); }
  CB.cam = orig; return { url: ONLY ? '' : sh.toDataURL('image/jpeg', .86), list, n: C.length, dump };
}, ONLY);
if (ONLY) { mkdirSync(DUMP, { recursive: true }); for (const [n, u] of res.dump) writeFileSync(`${DUMP}/${n}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log('dumped', res.dump.length, DUMP); await b.close(); process.exit(0); }
writeFileSync(`${OUT}/inventory.jpg`, Buffer.from(res.url.split(',')[1], 'base64')); writeFileSync(`${OUT}/inventory_list.txt`, res.list.join('\n'), 'utf8');
console.log('cells', res.n); await b.close();
