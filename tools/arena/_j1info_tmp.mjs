import puppeteer from 'puppeteer-core'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const r = await p.evaluate((ex) => { const P = JUNG.P(), O = JUNG.OUT, f = v => { const m = Math.floor(v / 60); return `${m}:${(v - m * 60).toFixed(1).padStart(4, '0')}`; };
  return { LEN: f(JUNG.LEN), cut: (P.CUT || []).map(q => [q.name, f(q.v0), q.d]), outs: Object.entries(O).map(([id, o]) => `${id} ${f(JUNG.V(o.s))}`).join(' | '),
    lines: JUNG.LINES.filter(l => /PE_wrong|E_peru|RU_share|DE_notnow/.test(l.id)).map(l => `${l.id} ${f(l.v)}-${f(l.e)}`), x: ex ? eval(ex) : null }; }, process.argv[2] || '');
console.log(JSON.stringify(r, null, 1)); await b.close();
