// tools/arena/fusion_order_times.mjs — long_fusion_1_order: the moments to look at (from tools/arena/data/fusion_timing.json) →
//   prints «t=caption;…» for review_pack --at and a plain list of times for render_fusion_full --shots.
//   node tools/arena/fusion_order_times.mjs [--shots]
import { readFileSync } from 'node:fs';
const TM = JSON.parse(readFileSync('tools/arena/data/fusion_timing.json', 'utf8')), R = n => TM.segs.find(s => s.round === n), P = (S, k) => S.phases.find(p => p.k === k);
const out = [['0', 'хук 0 с'], ['1', 'хук 1 с'], ['5', 'хук 5 с']];
const add = (t, c) => out.push([(+t).toFixed(2), c]);
add(P(R(1), 'birth').t0 + 1.4, 'рождение Nepindia (1)');
for (const [a, b] of [[1, 2], [4, 5], [5, 6], [7, 8], [8, 9]]) add(R(b).t0 + .6, `стык ${a}→${b}`);
const s2 = R(2); add(P(s2, 'pickA').t0 + .5, 'SI+SK: Slovenia!'); add(P(s2, 'pickB').t0 + .5, 'SI+SK: Slovakia!'); add(P(s2, 'stage').t0 + 1, 'SI+SK: горы');
const s7 = R(7); add(P(s7, 'stage').t0 + 1, 'IE+CI: реплики'); add(P(s7, 'caps').t1 - .3, 'IE+CI: без swap');
const s5 = R(5), l5 = P(s5, 'lever'); add(l5.t0 + 1.6, 'AU+NZ: рычаг сразу');
const s13 = R(13), l13 = P(s13, 'lever'); add(l13.t0 + 1.6, 'NO+SE: рычаг сразу'); add(P(s13, 'back').t0 + 1, 'NO+SE: Skål');
const s15 = R(15); add(P(s15, 'both').t0 + .8, 'TD+RO: начало'); add(P(s15, 'flash').t0 - .5, 'TD+RO: без ERROR');
const s12 = R(12), l12 = P(s12, 'lever'), Lb = l12.lines[l12.lines.length - 1].b, pT = Lb + .75;
add(Lb - .4, 'US+CA: US говорит'); add(Lb + .2, 'US+CA: выпрыгнул'); add(pT - .1, 'US+CA: висит'); add(pT + .3, 'US+CA: потянул'); add(pT + .8, 'US+CA: назад');
const s11 = R(11), er = P(s11, 'error'); add(er.t0 + 1, 'ERROR ID+MC (11)');
add(P(R(8), 'birth').t0 + 1.4, 'рождение Japland (8)');
add(P(R(16), 'search').t0 + 1, 'галерея после 15');
const bow = TM.segs.find(s => s.kind === 'bow'); add(bow.t0 + 5, 'поклон 16 новых');
const aw = TM.segs.find(s => s.kind === 'award'); add(P(aw, 'award3').t0 + 2, 'награда 3'); add(P(aw, 'award2').t0 + 2, 'награда 2'); add(P(aw, 'award1').t0 + 2.5, 'награда 1');
console.log(process.argv.includes('--shots') ? out.map(o => o[0]).join(' ') : out.map(o => `${o[0]}=${o[1]}`).join(';'));
