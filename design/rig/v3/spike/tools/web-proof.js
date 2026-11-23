#!/usr/bin/env node
/* Stage B spike: play a built .riv in Chromium with the real web runtime (@rive-app/canvas, pinned in
   package.json), drive the "Bird" view model, and screenshot frames. Run from design/rig/v3/spike:
     npm install && node tools/web-proof.js [path/to.riv]          (default build/spike.riv)
   Without a .riv it still loads the runtime and its WASM and reports the time that took.
   A .riv only exists after `rive . --publish`, which needs `rive login` (see RML-NOTES.md). */
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');

const dir = path.resolve(__dirname, '..');
const riv = path.resolve(dir, process.argv[2] || 'build/spike.riv');
const pkg = path.join(dir, 'node_modules/@rive-app/canvas');
const shots = path.join(dir, 'shots');

const page = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#F6F1E4">
<canvas id="c" width="240" height="320"></canvas>
<script src="/rive/rive.js"></script>
<script>
window.boot = async (hasRiv) => {
  const t0 = performance.now();
  rive.RuntimeLoader.setWasmUrl('/rive/rive.wasm');
  await rive.RuntimeLoader.awaitInstance();
  const wasmMs = performance.now() - t0;
  if (!hasRiv) return { wasmMs };
  return await new Promise((ok, no) => {
    const r = new rive.Rive({ src: '/file.riv', canvas: document.getElementById('c'), artboard: 'T05_Bird',
      stateMachines: 'Bird', autoplay: true, autoBind: true,
      onLoad: () => { window.r = r; ok({ wasmMs, loadMs: performance.now() - t0, vm: !!r.viewModelInstance }); },
      onLoadError: e => no(String(e)) });
  });
};
window.set = (o) => { const vm = window.r.viewModelInstance;
  for (const k in o) { const v = o[k];
    if (k === 'hop') vm.trigger(k).trigger();
    else if (typeof v === 'boolean') vm.boolean(k).value = v;
    else if (typeof v === 'string') vm.color(k).value = parseInt(v, 16) | 0;
    else vm.number(k).value = v; } };
</script>`;

const server = http.createServer((q, s) => {
  const u = q.url.split('?')[0];
  const send = (f, t) => fs.existsSync(f) ? (s.writeHead(200, { 'content-type': t }), fs.createReadStream(f).pipe(s)) : (s.writeHead(404), s.end());
  if (u === '/') { s.writeHead(200, { 'content-type': 'text/html' }); s.end(page); }
  else if (u === '/file.riv') send(riv, 'application/octet-stream');
  else if (u.startsWith('/rive/')) send(path.join(pkg, path.basename(u)), u.endsWith('.wasm') ? 'application/wasm' : 'text/javascript');
  else { s.writeHead(404); s.end(); }
});

(async () => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const port = server.address().port, hasRiv = fs.existsSync(riv);
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 240, height: 320 } });
  p.on('pageerror', e => console.error('page error:', e.message));
  await p.goto('http://127.0.0.1:' + port + '/');
  const res = await p.evaluate(h => window.boot(h), hasRiv);
  console.log('runtime:', JSON.stringify(res));
  if (!hasRiv) console.log('no .riv at ' + path.relative(dir, riv) + ': runtime and WASM load fine; a .riv needs `rive . --publish` (rive login)');
  else {
    fs.mkdirSync(shots, { recursive: true });
    const shot = async (name, data, ms) => { if (data) await p.evaluate(d => window.set(d), data); await p.waitForTimeout(ms); await p.screenshot({ path: path.join(shots, 'web-' + name + '.png') }); };
    await shot('a-happy', null, 300);
    await shot('b-cheer', { mood: 1 }, 400);
    await shot('c-hop', { hop: true }, 370);
    await shot('d-colors', { body: 'FF3B3F8C', belly: 'FF2A2A3A', beak: 'FFE36B9A' }, 100);
    console.log('wrote shots/web-*.png');
  }
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
