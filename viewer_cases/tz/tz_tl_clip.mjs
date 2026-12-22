// inbox_3b: проба полного режима сторожа (20.12)
// viewer_cases/tz/tz_tl_clip.mjs — dry run of the COPY of time_zones_1 for the viewer checks (viewer_check_2b, 20.12).
//   node viewer_cases/tz/tz_tl_clip.mjs <outDir> 540 30 --timeline-only   → <outDir>/timeline.json with the land support (on)
// The published d2/tz_scenes.js is back as before 2a (snapshot 41a3bfd); this copy viewer_cases/tz/tz_tl_scenes.js = the 2a version
// (one line: TL.surface(c, 'land', LAND) after the land fill). Run from the project folder.
import { render, isMain } from '../../d2/clip_render.mjs';
const C = { clip: 'time_zones_1_tl', page: 'viewer_cases/tz/tz_tl.html', end: 'TZS.END', tl: 'page', sheet: '8x4' };
export default C;
if (isMain(import.meta.url)) await render(C);
