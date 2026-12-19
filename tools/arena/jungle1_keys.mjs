// tools/arena/jungle1_keys.mjs — long_jungle_1 self-check sheets: key frames of the page (jungle1.html) at moments named by a line, an out or a video time
// (times from out/long_jungle_1/audio_plan.json, tools/arena/jungle1_positions.mjs) → out/long_jungle_1/keys/sheet_N.jpg (16 frames 640×360 each) + the PNGs.
//   node tools/arena/jungle1_keys.mjs [only-substring]   (also prints the hero size on screen per frame, % of the frame height)
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync, readFileSync, readdirSync, unlinkSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
const D = 'out/long_jungle_1/keys', A = JSON.parse(readFileSync('out/long_jungle_1/audio_plan.json', 'utf8')), ONLY = process.argv[2]; mkdirSync(D, { recursive: true });
if (!ONLY) for (const f of readdirSync(D)) unlinkSync(join(D, f));
const L = id => A.lines.find(l => l.id === id).start + .4, O = id => A.outs.find(o => o.id === id).t;
const K = [['welcome window', L('J1_E_welcome') + .8], ['pedestals KR', L('J1_KR_back')], ['fly-over island', 21], ['countdown 2', 25.2], ['KE first', L('J1_KE_tooslow')], ['CH blade', L('J1_CH_blade')],
  ['CH out', O('CH') + .3], ['CU homerun', L('J1_CU_homerun')], ['MA out', O('MA') + .2], ['ID mine', L('J1_ID_mine')], ['split 1', L('J1_CN_boom') + .6], ['MN snare', O('MN') - 1.5],
  ['jaguar leap', L('J1_CO_watch') + 3.4], ['jaguar fight', L('J1_CO_watch') + 6], ['CO kitty', L('J1_CO_kitty')], ['PH jump', L('J1_PH_jump') + 1.6], ['crate pillar+plane', L('J1_E_drop') + 4.6],
  ['crate lands', L('J1_PT_sea') + 2.5], ['PT out', O('PT') + .2], ['ZA palm', O('ZA') - .6], ['GB rocket icon', L('J1_GB_tea') - .4], ['volley', L('J1_GB_was') + 1.2], ['ID coconuts', L('J1_ID_coco')],
  ['gas window', L('J1_E_gas')], ['gas wide', L('J1_E_circle')], ['NL croc', O('NL') - .5], ['KE in gas', L('J1_KE_cough') - .8], ['SA quicksand', L('J1_SA_help')], ['TR coin', L('J1_TR_gold')],
  ['IE crystal', L('J1_IE_again')], ['Guardian rises', L('J1_E_awake') + 3], ['IE out', O('IE') - .2], ['GR sparta', L('J1_GR_sparta') + 1], ['Guardian walks', L('J1_CN_rock')], ['DE jetpack', L('J1_DE_eng')],
  ['split 2', L('J1_PH_surprise') + .5], ['tornado', O('PH') - .5], ['KE medkit', L('J1_KE_better')], ['alliance', L('J1_KR_team')], ['bees', L('J1_KR_bees')], ['Guardian crumbles', L('J1_KR_bees') + 6.2],
  ['TR bolt', O('TR') + .1], ['PE dead end', L('J1_PE_wrong') + 1], ['DE falls', L('J1_DE_notnow') + 1], ['crate 2', L('J1_ES_mine') + 2], ['VN frozen', O('VN') - 2], ['KR bolt', O('KR') + .2],
  ['ES grenade shot', L('J1_GB_nice') - .8], ['PL thrown', O('PL') + .3], ['CN kung fu', L('J1_CN_kungfu')], ['KE out', O('KE') + .2], ['RU reflected', O('RU') - .2], ['final face-off', L('J1_GB_chap')],
  ['coconut vs rockets', L('J1_ID_fight') + 3.5], ['GB in gas tea', L('J1_GB_cup') + 1], ['reflected rocket', O('GB') - .3], ['heli ladder', L('J1_ID_finally')], ['champion window', L('J1_E_champ') + 1], ['pull-back', A.END - 2]]
  .filter(([n]) => !ONLY || n.includes(ONLY));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => { if (/FAIL|Error/.test(m.text())) console.log('PAGE', m.text()); });
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const files = [], names = [];
for (const [i, [n, t]] of K.entries()) { const r = await p.evaluate(o => window.shot(o), { t, w: 1280 }); const f = join(D, `${String(i).padStart(2, '0')}_${n.replace(/[^a-z0-9]+/gi, '_')}.png`);
  writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); const mm = `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`; names.push(`${n} ${mm}`);
  const hs = (r.faces || []).filter(q => q.id !== 'EARTH').map(q => `${q.id}${(2 * q.r / 720 * 100).toFixed(0)}`); console.log(`${mm} ${n}: ${Math.round(r.ms)} ms; heroes ${hs.join(' ')}`); }
await b.close();
for (let s = 0; s * 16 < files.length; s++) { const F = files.slice(s * 16, s * 16 + 16), N = names.slice(s * 16, s * 16 + 16), a = ['-y', '-v', 'error'], C = 4, w = 640, h = 360; F.forEach(f => a.push('-i', f));
  a.push('-filter_complex', F.map((_, i) => `[${i}]scale=${w}:${h},drawtext=fontfile=d2/fonts/ariblk.ttf:text='${N[i].replace(/:/g, '\\:')}':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6[s${i}]`).join(';') + ';' +
    F.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${F.length}:layout=${F.map((_, i) => `${(i % C) * w}_${Math.floor(i / C) * h}`).join('|')}:fill=black[o]`, '-map', '[o]', '-q:v', '3', join(D, `sheet_${s + 1}${ONLY ? '_part' : ''}.jpg`));
  const r = spawnSync('ffmpeg', a, { encoding: 'utf8' }); console.log(`sheet_${s + 1}`, r.stderr || 'ok'); }
