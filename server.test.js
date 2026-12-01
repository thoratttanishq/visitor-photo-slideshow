const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createServer } = require('node:net');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

let child; let base; let temp;
before(async () => {
  temp = fs.mkdtempSync(path.join(os.tmpdir(), 'gather-test-'));
  const probe = createServer();
  const port = await new Promise(resolve => probe.listen(0, '127.0.0.1', () => { const n = probe.address().port; probe.close(() => resolve(n)); }));
  base = `http://127.0.0.1:${port}`;
  child = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT: String(port), DATA_DIR: temp }, stdio: 'ignore' });
  for (let n = 0; n < 50; n++) { try { if ((await fetch(`${base}/api/visitors`)).ok) return; } catch {} await new Promise(r => setTimeout(r, 50)); }
  throw new Error('Server did not start');
});
after(() => { child?.kill(); fs.rmSync(temp, { recursive: true, force: true }); });
const pngStub = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), Buffer.from('sample image')]);
const photo = { type: 'image/png', data: `data:image/png;base64,${pngStub.toString('base64')}` };
async function upload(name, consent = true, photos = [photo]) {
  const response = await fetch(`${base}/api/uploads`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, consent, photos }) });
  return { response, body: await response.json() };
}
test('requires a non-empty name and explicit consent', async () => {
  assert.equal((await upload('   ')).response.status, 400);
  assert.match((await upload('A Visitor', false)).body.error, /Consent/);
});
test('rejects unsupported types, oversized images, and batches above ten', async () => {
  assert.equal((await upload('Visitor', true, [{ type: 'image/gif', data: 'data:image/gif;base64,YQ==' }])).response.status, 400);
  assert.match((await upload('Visitor', true, [{ type: 'image/png', data: 'data:image/png;base64,YQ==' }])).body.error, /match its image type/);
  const large = { type: 'image/png', data: `data:image/png;base64,${Buffer.alloc(8 * 1024 * 1024 + 1).toString('base64')}` };
  assert.equal((await upload('Visitor', true, [large])).response.status, 400);
  assert.equal((await upload('Visitor', true, Array(11).fill(photo))).response.status, 400);
});
test('matches repeat visitors by normalized name and preserves both photos', async () => {
  assert.equal((await upload('Ada Lovelace')).response.status, 201);
  assert.equal((await upload('  ADA   LOVELACE ')).response.status, 201);
  const visitors = await (await fetch(`${base}/api/visitors`)).json();
  assert.equal(visitors.length, 1);
  assert.equal(visitors[0].photos.length, 2);
  assert.match((await fetch(`${base}${visitors[0].photos[0].url}`)).headers.get('content-type'), /image\/png/);
  assert.equal((await fetch(`${base}/api/visitors`)).headers.get('cache-control'), 'no-store');
});
test('serves the app shell and rejects missing or traversal paths', async () => {
  assert.match(await (await fetch(`${base}/`)).text(), /Gather/);
  assert.equal((await fetch(`${base}/not-a-file`)).status, 404);
  assert.equal((await fetch(`${base}/photos/..%2Fvisitors.json`)).status, 404);
});
test('accepts separate concurrent visitor uploads', async () => {
  const results = await Promise.all([upload('Mira'), upload('Sam')]);
  assert.deepEqual(results.map(item => item.response.status), [201, 201]);
  assert.equal((await (await fetch(`${base}/api/visitors`)).json()).length, 3);
});
