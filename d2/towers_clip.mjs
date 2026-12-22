// d2/towers_clip.mjs — «Башни» на новом движке шара (towers_engine_1): Италия, Англия, Египет подряд рывками камеры. Настройки для d2/clip_render.mjs.
// Render: node d2/towers_clip.mjs <outDir> <w> <fps>; кадры: node d2/towers_clip.mjs --shots <dir> 1080 0.5 1.5 …
import { render, isMain } from './clip_render.mjs';
const C = {
  clip: 'towers_engine_1', page: 'd2/towers.html', end: 'TOWERS.END', tl: '1080', sheet: '8x2', dur: 7.7,
  notLoop: true,   // проба, не петля (tools/checks_lib.loopProbe): действует при статусе test, на финале finish краснеет
};
export default C;
if (isMain(import.meta.url)) await render(C);
