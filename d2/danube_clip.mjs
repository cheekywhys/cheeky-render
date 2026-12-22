// d2/danube_clip.mjs — danube_1 «Дунай: одна уточка, 10 стран» settings for the common tools (d2/clip_render.mjs, d2/clip_shots.mjs).
// Render: node d2/danube_clip.mjs <outDir> <w> <fps>; key frames: node d2/danube_clip.mjs --shots <dir> 1080 0.3 1.2 3.0 5.0 7.5 10.5 13.0 15.5 16.8
// Inbox full mode: only through node tools/inbox/draft.mjs d2/danube_clip.mjs (the config is read as data: a flat literal, no computed values).
// Music (task: MONTAGEM ONE MORE GAME (Super Slowed) — DJ KVNXD from 0:22; beats music_lib/записи/one_more_game_beats.json: start 22.285 = on a beat).
// DUR = 17.098 (beat 37, d2/danube_scenes.js END).
import { render, isMain } from './clip_render.mjs';
const C = {
  clip: 'danube_1', page: 'd2/danube.html', end: 'DNB.END', tl: 'page', sheet: '8x4', shotsWidth: false, dur: 17.098,
  beats: 'music_lib/записи/one_more_game_beats.json',
};
export default C;
if (isMain(import.meta.url)) await render(C);
