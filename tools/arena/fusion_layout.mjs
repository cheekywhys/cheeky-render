// tools/arena/fusion_layout.mjs — long_fusion_1: lays the WHOLE video out on the time axis from the real length of every voiced take.
//   node tools/arena/fusion_layout.mjs [--no-audio]
// in:  tools/arena/fusion_script.js (segments → phases → lines), out/long_fusion_1/voices/lines/<line id>.wav (post-processed takes)
// out: tools/arena/data/fusion_timing.json  — { end, segs: [{ kind|round, t0, t1, phases: [{ k, t0, t1, o, lines: [{ id, who, text, a, b }] }] }] }
//        (the scene draws from it; goes to the cloud with the code: tools/arena is whitelisted)
//      out/long_fusion_1/voices/voice.wav (48 kHz stereo, the whole video) + LINES.md (every line with its time, EN + RU — for the owner)
// Rules: inside a phase the lines follow each other with a gap (never two at once), a phase lasts max(min of its kind, lead + lines + tail);
// no line is sped up. A missing take gets an estimated length (0.075 s per character) and is listed.
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join } from 'node:path';
const V = 'out/long_fusion_1/voices', P = join(V, 'lines'), NOA = process.argv.includes('--no-audio');
const window = {}; new Function('window', readFileSync('tools/arena/fusion_script.js', 'utf8'))(window);
const S = window.FSCRIPT;
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const est = [], D = {};
for (const L of S.lines) { const f = join(P, `${L.id}.wav`); if (existsSync(f)) D[L.id] = dur(f); else { D[L.id] = Math.max(.5, L.say.length * .075); est.push(L.id); } }
// phase minimums that depend on options
const minOf = (k, o) => k === 'lever' && o.jam ? 5.0 : (k === 'count' || k === 'flash') && o.big ? S.KIND[k].min + 1.6 : S.KIND[k].min;
let t = 0; const segs = [], rows = [];
S.SEG.forEach((sg, si) => {
  const seg = { kind: sg.kind || 'round', round: sg.n || null, a: sg.a, b: sg.b, N: sg.N, name: sg.name, fast: !!sg.fast, error: !!sg.error, swap: !!sg.swap, refuse: sg.refuse || null, silent: !!sg.silent, meter: !!sg.meter, surf: !!sg.surf, race: !!sg.race, dance: !!sg.dance, t0: +t.toFixed(3), phases: [] };   // fix1 10.12: the new rounds' scenes
  sg.phases.forEach(([k, L, o = {}], pi) => {
    const t0 = t; let u = t0 + (o.lead ?? S.KIND[k].lead);   /* fix1: o.lead = room for an action before the first line (R6 race, R7 dance, R9 vuvuzela) */ const lines = [];
    L.forEach((l, li) => { const id = S.lines.find(q => q.seg === si && q.ph === pi && q.id.startsWith(`s${String(si).padStart(2, '0')}_p${String(pi).padStart(2, '0')}_${li}_`)).id;
      const a = u, b = a + D[id]; lines.push({ id, who: l[0], text: l[1], a: +a.toFixed(3), b: +b.toFixed(3) }); u = b + (o.quiet ? S.QUIET_GAP : S.GAP);
      rows.push(`| ${fmt(a)} | ${sg.n ? 'Р' + sg.n : sg.kind} | ${k} | ${l[0]} | ${l[1]} | ${l[2]} |`); });
    const t1 = Math.max(t0 + minOf(k, o), lines.length ? lines[lines.length - 1].b + (o.after ?? S.TAIL) : 0);   // o.after: room for an action after the last line (R12 USA pulls the lever)
    seg.phases.push({ k, t0: +t0.toFixed(3), t1: +t1.toFixed(3), o, lines }); t = t1; });
  seg.t1 = +t.toFixed(3); segs.push(seg); });
function fmt(s) { const m = Math.floor(s / 60); return `${m}:${(s - m * 60).toFixed(1).padStart(4, '0')}`; }
const END = Math.ceil(t * 30) / 30;   // whole frames at 30 (and so at 60)
mkdirSync('tools/arena/data', { recursive: true }); mkdirSync(V, { recursive: true });
writeFileSync('tools/arena/data/fusion_timing.json', JSON.stringify({ end: END, segs }));
writeFileSync('tools/arena/data/fusion_timing.js', `// written by tools/arena/fusion_layout.mjs — do not edit\nwindow.FTIMING = ${JSON.stringify({ end: END, segs })};\n`);   // the page loads it with <script> (file://)
// silences without a voice (the rule: ≤ ~5 s, except flashes / the quiet round)
const all = segs.flatMap(s => s.phases.flatMap(p => p.lines)).sort((x, y) => x.a - y.a); let gaps = [], last = 0;
for (const l of all) { if (l.a - last > 4) gaps.push([last, l.a]); last = Math.max(last, l.b); } if (END - last > 4) gaps.push([last, END]);
const speech = all.reduce((s, l) => s + l.b - l.a, 0);
writeFileSync(join(V, 'LINES.md'), `# long_fusion_1 — все реплики ролика (время = по реальной длине дублей), ${fmt(END)}\n` +
  `Реплик ${all.length}; речь ${speech.toFixed(0)} с из ${END.toFixed(0)} (${(100 * speech / END).toFixed(0)} %). Капс в тексте = выделение на экране; голосом капс читается строчными (правило 09.12).\n\n` +
  `| время | сегмент | фаза | кто | EN | RU |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
// chapters for the YouTube description (owner 09.12): 0:00 intro, then «Country + Country» per round, the final, the award
const NAME = { ID: 'Indonesia', MC: 'Monaco', TD: 'Chad', RO: 'Romania', IE: 'Ireland', CI: "Côte d'Ivoire", SI: 'Slovenia', SK: 'Slovakia', MY: 'Malaysia', LR: 'Liberia',
  CH: 'Switzerland', DK: 'Denmark', AU: 'Australia', NZ: 'New Zealand', NO: 'Norway', SE: 'Sweden', DE: 'Germany', NL: 'Netherlands', IN: 'India', NP: 'Nepal', JP: 'Japan', FI: 'Finland',
  MX: 'Mexico', IT: 'Italy', TR: 'Turkey', GR: 'Greece', US: 'USA', CA: 'Canada', BR: 'Brazil', AR: 'Argentina', GB: 'United Kingdom', FR: 'France',
  BT: 'Bhutan', KE: 'Kenya', PT: 'Portugal', LK: 'Sri Lanka', EG: 'Egypt', MN: 'Mongolia', KR: 'South Korea', JM: 'Jamaica', LB: 'Lebanon', ZA: 'South Africa', CY: 'Cyprus', PE: 'Peru' };
const yt = s => { const m = Math.floor(s / 60), x = Math.floor(s - m * 60); return `${m}:${String(x).padStart(2, '0')}`; };
const ch = segs.filter(s => s.kind !== 'end').map(s => s.kind === 'hook' ? `0:00 Intro` : s.kind === 'round' ? `${yt(s.t0)} ${s.round === 16 ? 'Final: ' : ''}${NAME[s.a]} + ${NAME[s.b]}` : s.kind === 'bow' ? `${yt(s.t0)} 16 New Countries` : `${yt(s.t0)} Best New Country`);
writeFileSync('out/long_fusion_1/chapters.txt', ch.join('\n') + '\n');
let msg = `layout:`;
msg = `layout: ${segs.length} segments, ${all.length} lines, end ${fmt(END)} (${END.toFixed(2)} s); speech ${(100 * speech / END).toFixed(0)} % of the time; ` +
  `pauses > 4 s without a voice: ${gaps.length ? gaps.map(g => `${fmt(g[0])}–${fmt(g[1])}`).join(', ') : 'none'}; estimated (no take): ${est.length ? est.join(', ') : 'none'}`;
if (!NOA) {   // voice.wav: groups of 24 lines placed with adelay, then the groups summed
  const tmp = join(V, '_mix'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  const have = all.filter(l => existsSync(join(P, `${l.id}.wav`))), parts = [];
  for (let g = 0; g < have.length; g += 24) { const grp = have.slice(g, g + 24), out = join(tmp, `g${g}.wav`);
    const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...grp.flatMap(l => ['-i', join(P, `${l.id}.wav`)]), '-filter_complex',
      grp.map((l, k) => `[${k}]aformat=sample_rates=48000:channel_layouts=stereo,adelay=${Math.round(l.a * 1000)}|${Math.round(l.a * 1000)}[v${k}]`).join(';') + ';' + grp.map((_, k) => `[v${k}]`).join('') +
      `amix=inputs=${grp.length}:normalize=0:duration=longest,apad,atrim=0:${END}[o]`, '-map', '[o]', '-t', String(END), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', out], { encoding: 'utf8', windowsHide: true });
    if (r.status) { console.log('ffmpeg group', g, r.stderr); process.exit(1); } parts.push(out); }
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...parts.flatMap(p => ['-i', p]), '-filter_complex', `${parts.map((_, k) => `[${k}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,alimiter=limit=0.891:level=0[o]`,
    '-map', '[o]', '-t', String(END), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', join(V, 'voice.wav')], { encoding: 'utf8', windowsHide: true });
  if (r.status) { console.log('ffmpeg sum', r.stderr); process.exit(1); }
  rmSync(tmp, { recursive: true, force: true }); msg += `\nvoice.wav ${END.toFixed(2)} s (${have.length} lines)`;
  const en = spawnSync(process.execPath, ['tools/arena/fusion_env.mjs'], { encoding: 'utf8', windowsHide: true }); msg += `\n${(en.stdout || en.stderr).trim()}`;   // mouths in time with the voice
}
console.log(msg);
