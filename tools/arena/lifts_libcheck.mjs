import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/fusion_probe.html')).href);
await p.addScriptTag({ path: resolve('tools/arena/lib/set4.js') }).catch(e => console.log('set4', e.message));
await new Promise(r => setTimeout(r, 1500));
const ids = 'JP BR CH CA MX IN KR TR EG KE ZA JM GR SE GB FR ES DE US CN AR NP SA VN PT UA BT MA PH NG MN LK'.split(' ');
const r = await p.evaluate(ids => ids.map(id => { const w = CLIB.ward[id] || {}; const o = {}; for (const th of Object.keys(w)) { const f = w[th](1); o[th] = { u: (f.under || []).length, o: (f.over || []).length, p: (f.props || []).length, busy: f.busy || '', lift: f.lift || 0 }; }
  return id + ' ' + (CLIB.NAME[id] || '??') + ' flag=' + !!FUA.FLAG[id] + ' ' + JSON.stringify(o); }), ids);
console.log(r.join('\n')); await b.close();
