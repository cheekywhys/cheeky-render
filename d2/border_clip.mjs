// d2/border_clip.mjs — border_france_1 «FRANCE'S LONGEST BORDER IS WITH…?» settings for the common tools (d2/clip_render.mjs, d2/clip_shots.mjs).
// Render: node d2/border_clip.mjs <outDir> <w> <fps>; key frames: node d2/border_clip.mjs --shots <dir> 1080 0.6 3.8 7.7 11.5 14.9 17.2
// Inbox full mode: only through node tools/inbox/draft.mjs d2/border_clip.mjs (the config is read as data: a flat literal, no computed values).
// Music (owner: GGEZ - Kaien Sugar M.Sasuke.mp3 from 0:06, вшивается): the cut wav + beats.json are not built yet → the draft is silent;
// music / beats paths are added after tools/beat_grid runs on the track.
import { render, isMain } from './clip_render.mjs';
const C = {
  clip: 'border_france_1', page: 'd2/border.html', end: 'BFR.END', tl: 'page', sheet: '8x4', shotsWidth: false,
};
export default C;
if (isMain(import.meta.url)) await render(C);
