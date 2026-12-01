const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = __dirname;
const dataDir = path.resolve(process.env.DATA_DIR || path.join(root, 'data'));
const uploadDir = path.join(dataDir, 'photos');
const dbFile = path.join(dataDir, 'visitors.json');
const port = Number(process.env.PORT || 3000);
const maxBytes = 8 * 1024 * 1024;
const allowed = new Map([['image/jpeg', '.jpg'], ['image/png', '.png'], ['image/webp', '.webp']]);
fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(dbFile)) fs.writeFileSync(dbFile, '[]');
const read = () => JSON.parse(fs.readFileSync(dbFile, 'utf8'));
const write = rows => fs.writeFileSync(dbFile, JSON.stringify(rows, null, 2));
const send = (res, status, body, type = 'application/json; charset=utf-8') => { res.writeHead(status, { 'content-type': type, 'x-content-type-options': 'nosniff' }); res.end(type.startsWith('application/json') ? JSON.stringify(body) : body); };
const safeName = name => String(name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
const slug = name => name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const publicVisitor = row => ({ name: row.name, photos: row.photos.map(p => ({ url: `/photos/${p.file}`, addedAt: p.addedAt })) });

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'GET' && url.pathname === '/api/visitors') {
    const rows = read().filter(r => r.consent && r.photos.length).map(publicVisitor);
    res.setHeader('cache-control', 'no-store');
    return send(res, 200, rows);
  }
  if (req.method === 'POST' && url.pathname === '/api/uploads') {
    let raw = ''; req.on('data', chunk => { raw += chunk; if (raw.length > 110 * 1024 * 1024) req.destroy(); });
    req.on('end', () => {
      try {
        const body = JSON.parse(raw);
        const name = safeName(body.name);
        if (name.length < 1) return send(res, 400, { error: 'Enter a name.' });
        if (body.consent !== true) return send(res, 400, { error: 'Consent is required before sharing.' });
        if (!Array.isArray(body.photos) || body.photos.length < 1 || body.photos.length > 10) return send(res, 400, { error: 'Choose 1 to 10 photos.' });
        const photos = body.photos.map(item => {
          if (!allowed.has(item.type)) throw new Error('Use JPG, PNG, or WebP photos.');
          const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(item.data || '');
          if (!match || match[1] !== item.type) throw new Error('A photo could not be read. Please choose it again.');
          const bytes = Buffer.from(match[2], 'base64');
          if (!bytes.length || bytes.length > maxBytes) throw new Error('Each photo must be smaller than 8 MB.');
          const validSignature = item.type === 'image/png' ? bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) : item.type === 'image/jpeg' ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP';
          if (!validSignature) throw new Error('The selected file does not match its image type.');
          const file = `${crypto.randomUUID()}${allowed.get(item.type)}`;
          fs.writeFileSync(path.join(uploadDir, file), bytes, { flag: 'wx' });
          return { file, addedAt: new Date().toISOString() };
        });
        const rows = read();
        const key = slug(name);
        let visitor = rows.find(row => row.key === key);
        if (!visitor) { visitor = { key, name, consent: true, photos: [] }; rows.push(visitor); }
        visitor.name = name; visitor.consent = true; visitor.photos.push(...photos); write(rows);
        return send(res, 201, { ok: true, photoCount: visitor.photos.length });
      } catch (error) { return send(res, 400, { error: error.message || 'Invalid upload.' }); }
    });
    return;
  }
  if (req.method === 'GET' && url.pathname.startsWith('/photos/')) {
    const file = path.basename(url.pathname.slice('/photos/'.length));
    const full = path.join(uploadDir, file);
    if (!fs.existsSync(full)) return send(res, 404, { error: 'Photo not found.' });
    const ext = path.extname(full); const type = ext === '.jpg' ? 'image/jpeg' : ext === '.png' ? 'image/png' : 'image/webp';
    res.writeHead(200, { 'content-type': type, 'cache-control': 'public, max-age=3600', 'x-content-type-options': 'nosniff' });
    return fs.createReadStream(full).pipe(res);
  }
  const requested = url.pathname === '/' ? '/index.html' : url.pathname;
  const file = path.resolve(root, `.${requested}`);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, { error: 'Not found.' });
  const type = file.endsWith('.html') ? 'text/html; charset=utf-8' : file.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8';
  res.writeHead(200, { 'content-type': type, 'x-content-type-options': 'nosniff' }); fs.createReadStream(file).pipe(res);
});
server.listen(port, () => console.log(`Visitor slideshow listening at http://localhost:${port}`));
