// tools/arena/fusion_lines_v2.mjs — long_fusion_1_v2 STOP 1: LINES of the whole video (EN / RU, who, Gemini voice) from tools/arena/fusion_script.js,
// the voice table, script checks (removed countries, ERROR once, repeated lines, «again», Earth's search phrase twice in a row, one voice for two
// speakers of one scene) and the Gemini request estimate (2 voices per request, ≤ 10 lines per request; CROWD = 2 requests per 10 distinct chants).
//   node tools/arena/fusion_lines_v2.mjs   → out/long_fusion_1/LINES_v2.md (+ prints the checks)
import { readFileSync, writeFileSync } from 'node:fs';
const window = {}; new Function('window', readFileSync('tools/arena/fusion_script.js', 'utf8'))(window);
const { SEG, lines } = window.FSCRIPT, V = JSON.parse(readFileSync('tools/arena/fusion_voices_gemini.json', 'utf8'));
const MARK = { 1: 'С', 2: 'Ср', 3: 'Сл', 4: 'С', 5: 'Ср', 6: 'Сл', 7: 'С', 8: 'С', 9: 'Сл', 10: 'Ср', 11: 'Ср', 12: 'С', 13: 'Сл', 14: 'С', 15: 'Ср', 16: 'С' };
const NEW = new Set([2, 5, 6, 7, 9, 13]), GONE = ['SI', 'SK', 'MX', 'IT', 'AU', 'NZ', 'IE', 'CI', 'MY', 'LR', 'TD', 'RO', 'SLOVAKENIA', 'MEXITALY', 'AUSZEALAND', 'IVORLAND', 'MALIBERIA', 'CHADMANIA', 'Slovakenia', 'Mexitaly', 'Auszealand', 'Ivorland', 'Maliberia', 'Chadmania'];
const voiceOf = w => w === 'CROWD' ? 'хор: ' + V.CROWD.join(' + ') : V[w] || '??';
const out = ['# LINES long_fusion_1 v2 (10.12) — весь ролик, EN (в ролик) / RU (для владельца) / голос Gemini', '',
  'Порядок и метки (С — сильный, Ср — средний, Сл — слабый); НОВАЯ — новая пара. Без пометки «v2» реплики прежние. Звёздочка * — новая или изменённая реплика v2.', ''];
const OLD = readFileSync('tools/arena/_order2_backup/fusion_script.js', 'utf8');
SEG.forEach((s, si) => {
  const head = s.kind ? s.kind.toUpperCase() : `Раунд ${s.n} (${MARK[s.n]}) ${s.a}+${s.b} → ${s.name}${NEW.has(s.n) ? ' — НОВАЯ' : ''}${s.fast ? ' — быстрый' : ''}`;
  out.push(`## ${head}`, '', '| фаза | кто | EN | RU | голос |', '|---|---|---|---|---|');
  s.phases.forEach(([k, L]) => { if (!L.length) { out.push(`| ${k} | — | (без слов) | | |`); return; }
    L.forEach(l => { const star = OLD.includes(`'${l[1].replace(/'/g, "\\'")}'`) || OLD.includes(`"${l[1]}"`) ? '' : '*'; out.push(`| ${k} | ${l[0]} | ${star}${l[1]} | ${l[2]} | ${voiceOf(l[0])} |`); }); });
  out.push('');
});
// ---------- checks ----------
const chk = [];
const txt = lines.map(l => `${l.who} ${l.text}`).join('\n');
const gone = GONE.filter(g => g.length === 2 ? lines.some(l => l.who === g) : new RegExp(`\\b${g}\\b`).test(txt)); chk.push(`Убранные страны в репликах: ${gone.length ? 'КРАСНОЕ ' + gone.join(', ') : 'нет — OK'}`);
const err = SEG.filter(s => s.error).length, errPh = lines.filter(l => l.k === 'error').length; chk.push(`ERROR-раундов: ${err} (${SEG.find(s => s.error)?.a}+${SEG.find(s => s.error)?.b}) — ${err === 1 ? 'OK' : 'КРАСНОЕ'}`);
const STOCK = /^(Three! Two! One!|Let's fuse!|Pulling!|Into the capsules!|Spotlight!|Ooooh!|Woooo!)$/;
const rep = {}; for (const l of lines) if (!STOCK.test(l.text) && l.who !== 'CROWD' || /Ha-ha|again/i.test(l.text)) (rep[l.text] = rep[l.text] || []).push(l.who);
const dup = Object.entries(rep).filter(([, w]) => w.length > 1 && !/Skål/.test(w));
chk.push(`Повторы реплик (кроме служебных «Three! Two! One!», «Let's fuse!», «Pulling!», «Into the capsules!», «Spotlight!», «Ooooh!», «Woooo!»): ${dup.length ? dup.map(([t, w]) => `«${t}» ×${w.length}`).join('; ') : 'нет'}`);
chk.push(`«again» в тексте: ${lines.filter(l => /again/i.test(l.text)).map(l => `${l.who} «${l.text}»`).join(', ') || 'нет'}`);
chk.push(`Смех зала: ${lines.filter(l => /Ha-ha/.test(l.text)).map(l => `«${l.text}» (раунд ${SEG[l.seg].n})`).join(', ')}`);
const srch = SEG.filter(s => s.n).map(s => { const p = s.phases.find(([k]) => k === 'search'); return [s.n, p && p[1][0] ? p[1][0][1] : '(быстрый, без прожектора)']; });
const twice = srch.filter((x, i) => i && x[1] === srch[i - 1][1] && !x[1].startsWith('('));
chk.push(`Фраза поиска Земли подряд дважды: ${twice.length ? 'КРАСНОЕ ' + twice.map(x => x[0]).join(',') : 'нет — OK'} (${srch.map(x => `${x[0]}: ${x[1]}`).join(' · ')})`);
const clash = []; SEG.forEach(s => { const by = {}; for (const [, L] of s.phases) for (const l of L) if (l[0] !== 'CROWD') { const v = V[l[0]]; (by[v] = by[v] || new Set()).add(l[0]); }
  for (const [v, w] of Object.entries(by)) if (w.size > 1) clash.push(`${s.kind || 'R' + s.n}: ${v} = ${[...w].join('/')}`); });
chk.push(`Один голос у двух говорящих одной сцены: ${clash.length ? 'КРАСНОЕ ' + clash.join('; ') : 'нет — OK'}`);
const seatsUsed = Object.entries(V).filter(([k]) => /^[A-Z]{2}$/.test(k) && k !== 'N1'), cnt = {}; for (const [, v] of seatsUsed) cnt[v] = (cnt[v] || 0) + 1;
chk.push(`Голоса стран: ${new Set(seatsUsed.map(x => x[1])).size} разных на ${seatsUsed.length} стран; повторно: ${Object.entries(cnt).filter(([, n]) => n > 1).map(([v]) => v + ' (' + seatsUsed.filter(x => x[1] === v).map(x => x[0]).join('+') + ')').join(', ')}; Algenib: ${Object.entries(V).some(([k, v]) => k !== '_' && JSON.stringify(v).includes('Algenib')) ? 'КРАСНОЕ' : 'нет'}`);
// ---------- request estimate ----------
let req = 0; const per = [];
SEG.forEach(s => { const by = {}; for (const [, L] of s.phases) for (const l of L) if (l[0] !== 'CROWD') by[V[l[0]]] = (by[V[l[0]]] || 0) + 1;
  const vs = Object.entries(by).sort((a, b) => b[1] - a[1]); let n = 0; for (let i = 0; i < vs.length; i += 2) n += Math.ceil((vs[i][1] + (vs[i + 1] ? vs[i + 1][1] : 0)) / 10); req += n; per.push(`${s.kind || 'R' + s.n}:${n}`); });
const chants = [...new Set(lines.filter(l => l.who === 'CROWD').map(l => l.text))], crowdReq = Math.ceil(chants.length / 10) * 2; req += crowdReq;
const voiced = lines.length, redo = Math.ceil(req * .3);
chk.push(`Реплик с голосом: ${voiced} (страны/дети/Земля ${lines.filter(l => l.who !== 'CROWD').length}, хор ${lines.filter(l => l.who === 'CROWD').length}, разных выкриков хора ${chants.length}).`);
chk.push(`Запросы Gemini: основные ${req} (сцены ${per.join(' ')}; хор ${crowdReq}) + переозвучки (≤2 на проблемную реплику, оценка ~30 %) ≈ ${redo} → всего ≈ ${req + redo}. Лимит 100/день на модель: ${req + redo > 90 ? 'больше 90 → нужна вторая модель (3.1-flash-tts / 2.5-flash-tts)' : 'в пределах 90 — одна модель'}.`);
out.push('## Проверки сценария', '', ...chk.map(c => '- ' + c), '');
writeFileSync('out/long_fusion_1/LINES_v2.md', out.join('\n'));
console.log(chk.join('\n'));
