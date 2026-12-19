// tools/arena/jungle1_final_keys.mjs — long_jungle_1: full-size key frames of every scene FROM THE MP4 (owner's final check, 18.12)
// moments = the jungle1_keys.mjs list (times from out/long_jungle_1/audio_plan.json) → <dir>/keys_full/NN_name_m-ss.png (1920×1080, as in the video)
//   node tools/arena/jungle1_final_keys.mjs [mp4] [outDir]
import { readFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs'; import { join } from 'node:path'; import { spawnSync } from 'node:child_process';
const MP4 = process.argv[2] || 'out/long_jungle_1/final/final.mp4', D = join(process.argv[3] || 'out/long_jungle_1/final', 'keys_full');
const A = JSON.parse(readFileSync('out/long_jungle_1/audio_plan.json', 'utf8')); mkdirSync(D, { recursive: true }); for (const f of readdirSync(D)) unlinkSync(join(D, f));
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
  ['coconut vs rockets', L('J1_ID_fight') + 3.5], ['GB in gas tea', L('J1_GB_cup') + 1], ['reflected rocket', O('GB') - .3], ['heli ladder', L('J1_ID_finally')], ['champion window', L('J1_E_champ') + 1], ['pull-back', A.END - 2]];
let bad = 0;
for (const [i, [n, t]] of K.entries()) { const mm = `${Math.floor(t / 60)}-${(t % 60).toFixed(1).padStart(4, '0')}`, f = join(D, `${String(i).padStart(2, '0')}_${n.replace(/[^a-z0-9]+/gi, '_')}_${mm}.png`);
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', t.toFixed(3), '-i', MP4, '-frames:v', '1', f], { encoding: 'utf8', windowsHide: true }); if (r.status) { bad++; console.log('FAIL', n, r.stderr.slice(0, 200)); } }
console.log(`${K.length - bad}/${K.length} key frames → ${D}`); process.exit(bad ? 1 : 0);
