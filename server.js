'use strict';
/* ============================================================
   TURBO GP KART — Online sunucu
   - Statik dosyalar (public/)
   - Liderlik tablosu (REST):  /api/start, /api/score, /api/leaderboard
   - Çok oyunculu odalar (WebSocket): /ws
   Çalıştır:  npm install && npm start   →  http://localhost:3000
   ============================================================ */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const Friends = require('./friends-server');
const RL = require('./rl-server')();           // araba futbolu (Sideswipe tarzı)

const PORT = +process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'leaderboard.json');
const SECRET = process.env.SECRET || crypto.randomBytes(32).toString('hex');   // yeniden başlayınca açık tokenlar geçersiz olur (sorun değil)
const PUBLIC = path.join(__dirname, 'public');

// Pist kimliği -> kabaca çevrim uzunluğu (kontrol noktaları poligonu). Olası en düşük tur süresini hesaplamak için.
const MAPS = { sahil: 3425, orman: 3799, sokak: 3631, kanyon: 3690, dag: 4294, liman: 4269, volkan: 4147, maraton: 8209, colultra: 9144, metropol: 8161, buzul: 8726 };
const MAP_IDS = Object.keys(MAPS);
const LAP_OPTS = [1, 2, 3, 5, 7];
const MAX_SPEED = 330;                                   // turbo dahil üst sınır (px/sn) — cömert tutuldu
const minLap = id => MAPS[id] * 0.8 / MAX_SPEED;         // spline poligondan kısa olabilir: %20 pay
const MAX_PLAYERS = 6;
const MAX_CONN_IP = +process.env.MAX_CONN_IP || 60;   // aynı IP'den (mobil operatör/Wi-Fi paylaşımı) en fazla bağlantı

/* ---------------- yardımcılar ---------------- */
const now = () => Date.now();
const cleanName = s => String(s || '').replace(/[^A-Za-z0-9ĞÜŞİÖÇğüşıöç _.\-]/g, '').trim().slice(0, 12) || 'OYUNCU';
const cleanPid = s => /^[A-Za-z0-9_-]{8,40}$/.test(String(s || '')) ? String(s) : null;
const num = (v, lo, hi, d = 0) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
const r2 = v => Math.round(v * 100) / 100;

/* ---------------- kalıcı depo ---------------- */
let db = { race: {}, lap: {} };       // race["sahil_3"][pid] = {n,t,d}   lap["sahil"][pid] = {n,t,d}
try { db = Object.assign(db, JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))); } catch (e) {}
let dirty = false;
function save() {
  if (!dirty) return; dirty = false;
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    const tmp = DATA_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db));
    fs.renameSync(tmp, DATA_FILE);
  } catch (e) { console.error('kayıt hatası', e.message); dirty = true; }
}
setInterval(save, 5000).unref();
process.on('SIGINT', () => { save(); process.exit(0); });
process.on('SIGTERM', () => { save(); process.exit(0); });

function board(kind, key) {
  const t = (db[kind] || {})[key] || {};
  return Object.entries(t).map(([pid, e]) => ({ pid, n: e.n, t: e.t, d: e.d })).sort((a, b) => a.t - b.t);
}
function submit(kind, key, pid, name, time) {
  const t = db[kind][key] || (db[kind][key] = {});
  const old = t[pid];
  let improved = false;
  if (!old || time < old.t) { t[pid] = { n: name, t: time, d: now() }; improved = true; dirty = true; }
  else if (old.n !== name) { old.n = name; dirty = true; }
  const list = board(kind, key);
  const rank = list.findIndex(e => e.pid === pid) + 1;
  return { rank, total: list.length, time: t[pid].t, improved };
}

/* ---------------- yarış token'ı (sahte süre engeli) ---------------- */
const sign = body => crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
const usedNonces = new Map();                                     // nonce -> bitiş zamanı
setInterval(() => { const n = now(); for (const [k, v] of usedNonces) if (v < n) usedNonces.delete(k); }, 60000).unref();
function makeToken(pid, map, laps) {
  const body = Buffer.from(JSON.stringify({ p: pid, m: map, l: laps, t: now(), n: crypto.randomBytes(8).toString('hex') })).toString('base64url');
  return body + '.' + sign(body);
}
function readToken(tok) {
  const [body, sig] = String(tok || '').split('.');
  if (!body || !sig) return null;
  const good = sign(body);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try { return JSON.parse(Buffer.from(body, 'base64url').toString()); } catch (e) { return null; }
}

/* ---------------- hız sınırı ---------------- */
const hits = new Map();
function limited(ip, max = 40, windowMs = 60000) {
  const n = now(); let h = hits.get(ip);
  if (!h || h.r < n) { h = { r: n + windowMs, c: 0 }; hits.set(ip, h); }
  return ++h.c > max;
}
setInterval(() => { const n = now(); for (const [k, v] of hits) if (v.r < n) hits.delete(k); }, 60000).unref();

/* ---------------- HTTP ---------------- */
const MIME = { '.webmanifest': 'application/manifest+json', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.json': 'application/json' };
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify(obj)); };
function readBody(req, cb) {
  let s = '';
  req.on('data', c => { s += c; if (s.length > 4096) req.destroy(); });
  req.on('end', () => { try { cb(JSON.parse(s || '{}')); } catch (e) { cb(null); } });
}
const ipOf = req => (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '?';

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const ip = ipOf(req);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Allow-Headers': 'Content-Type' });
    return res.end();
  }

  if (url.pathname === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }); return res.end('ok'); }

  if (url.pathname === '/api/leaderboard' && req.method === 'GET') {
    const type = url.searchParams.get('type') === 'lap' ? 'lap' : 'race';
    const map = url.searchParams.get('map');
    const laps = +url.searchParams.get('laps');
    if (!MAPS[map]) return json(res, 400, { error: 'pist' });
    if (type === 'race' && !LAP_OPTS.includes(laps)) return json(res, 400, { error: 'tur' });
    const key = type === 'lap' ? map : map + '_' + laps;
    const list = board(type, key);
    const pid = cleanPid(url.searchParams.get('pid'));
    const idx = pid ? list.findIndex(e => e.pid === pid) : -1;
    return json(res, 200, {
      type, map, laps: type === 'race' ? laps : null, total: list.length,
      top: list.slice(0, 15).map((e, i) => ({ rank: i + 1, name: e.n, time: r2(e.t), me: e.pid === pid })),
      you: idx >= 0 ? { rank: idx + 1, name: list[idx].n, time: r2(list[idx].t) } : null
    });
  }

  if (url.pathname === '/api/start' && req.method === 'POST') {
    if (limited(ip, 120)) return json(res, 429, { error: 'çok sık' });
    return readBody(req, b => {
      const pid = b && cleanPid(b.pid);
      if (!pid || !MAPS[b.map] || !LAP_OPTS.includes(+b.laps)) return json(res, 400, { error: 'geçersiz' });
      json(res, 200, { token: makeToken(pid, b.map, +b.laps) });
    });
  }

  if (url.pathname === '/api/score' && req.method === 'POST') {
    if (limited(ip, 60)) return json(res, 429, { error: 'çok sık' });
    return readBody(req, b => {
      const tk = b && readToken(b.token), pid = b && cleanPid(b.pid);
      if (!tk || !pid || tk.p !== pid) return json(res, 400, { error: 'token' });
      if (usedNonces.has(tk.n)) return json(res, 400, { error: 'kullanılmış' });
      const time = +b.time, bestLap = +b.bestLap;
      const elapsed = (now() - tk.t) / 1000;
      // yarış süresi gerçek geçen süreden uzun olamaz (3 sn geri sayım - 2 sn ağ payı) ve fiziksel alt sınırın altında olamaz
      if (!Number.isFinite(time) || time < minLap(tk.m) * tk.l || time > 3600) return json(res, 400, { error: 'süre' });
      if (elapsed < time + 1 || elapsed > 7200) return json(res, 400, { error: 'zaman' });
      usedNonces.set(tk.n, now() + 7200000);
      const name = cleanName(b.name);
      const out = { race: submit('race', tk.m + '_' + tk.l, pid, name, time) };
      if (Number.isFinite(bestLap) && bestLap >= minLap(tk.m) && bestLap <= time + 0.01) out.lap = submit('lap', tk.m, pid, name, bestLap);
      json(res, 200, out);
    });
  }

  // statik dosyalar (yalnızca public/)
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
});

/* ---------------- WebSocket: odalar ---------------- */
// Arkadaş sistemi: davet kabul edilince iki arkadaş özel bir odaya alınır (eşleşmeye kapalı), kısa süre sonra otomatik başlar
const fr = Friends({
  file: path.join(path.dirname(DATA_FILE), 'friends.json'),
  onInviteAccept: (a, b, o) => {
    if (!a.ws.pid || !b.ws.pid) return;
    if (a.ws.room) leave(a.ws);
    if (b.ws.room) leave(b.ws);
    if (o.game === 'rl') {                                   // araba futbolu daveti
      RL.friendMatch(a.ws, b.ws, o.mode, { a: { code: a.code, name: a.name }, b: { code: b.code, name: b.name } });
      return;
    }
    RL.onClose(a.ws); RL.onClose(b.ws);                      // futbol aramasındaysa bırak
    const map = MAPS[o.map] ? o.map : 'sahil', laps = LAP_OPTS.includes(+o.laps) ? +o.laps : 3;
    const r = makeRoom(true, map, laps); r.friend = true;
    addPlayer(r, a.ws); addPlayer(r, b.ws);
    r.autoAt = now() + 4000; r.autoTimer = setTimeout(() => startRace(r), 4000);
    pushRoom(r);
  }
});
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 2048 });
const rooms = new Map();
const connsByIp = new Map();

function code4() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    let c = ''; for (let i = 0; i < 4; i++) c += A[crypto.randomInt(A.length)];
    if (!rooms.has(c)) return c;
  }
}
const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
const players = r => [...r.players.values()].sort((a, b) => a.slot - b.slot);
function bcast(r, o, except) { for (const p of r.players.values()) if (p.ws !== except) send(p.ws, o); }
function roomInfo(r) {
  return {
    t: 'room', pub: r.pub, host: r.host, map: r.map, laps: r.laps, state: r.state,
    autoIn: r.autoAt ? Math.max(0, Math.ceil((r.autoAt - now()) / 1000)) : 0,
    players: players(r).map(p => ({ slot: p.slot, name: p.name, pid: p.pid, host: p.pid === r.host }))
  };
}
function pushRoom(r) {
  const info = roomInfo(r);
  for (const p of r.players.values()) send(p.ws, { ...info, you: p.slot });
}
function freeSlot(r) { const used = new Set([...r.players.values()].map(p => p.slot)); for (let i = 0; i < MAX_PLAYERS; i++) if (!used.has(i)) return i; return -1; }

function makeRoom(pub, map, laps) {
  const r = { code: code4(), pub, host: null, map, laps, state: 'lobby', players: new Map(), autoAt: 0, autoTimer: null, startedAt: 0, firstFin: 0, endTimer: null };
  rooms.set(r.code, r);
  return r;
}
function addPlayer(r, ws) {
  const slot = freeSlot(r);
  if (slot < 0) return false;
  r.players.set(ws, { ws, pid: ws.pid, name: ws.name, slot, fin: false, ft: 0, last: 0 });
  ws.room = r;
  if (!r.host) r.host = ws.pid;
  return true;
}
const SEARCH_MS = 8000;      // hızlı eşleşmede ilk oyuncu rakip beklerken geçen süre; dolunca kalan yerler botla dolar
function scheduleAuto(r, joined) {
  if (!r.pub || r.state !== 'lobby') return;
  const n = r.players.size;
  if (n < 1) { clearTimeout(r.autoTimer); r.autoAt = 0; return; }
  let target = r.autoAt;
  if (n >= MAX_PLAYERS) target = now() + 3000;
  else if (!r.autoAt) target = now() + SEARCH_MS;
  else if (joined) target = Math.max(r.autoAt, now() + 6000);   // yeni gelen de hazırlanabilsin
  if (target === r.autoAt && r.autoTimer) return;
  clearTimeout(r.autoTimer);
  r.autoAt = target;
  r.autoTimer = setTimeout(() => startRace(r), Math.max(0, target - now()));
}
function leave(ws) {
  const r = ws.room; if (!r) return;
  ws.room = null;
  const p = r.players.get(ws);
  r.players.delete(ws);
  if (!r.players.size) { clearTimeout(r.autoTimer); clearTimeout(r.endTimer); clearTimeout(r.hardTimer); rooms.delete(r.code); return; }
  if (r.host === ws.pid) r.host = players(r)[0].pid;
  if (p) bcast(r, { t: 'left', slot: p.slot });
  if (r.state === 'racing' && [...r.players.values()].every(q => q.fin)) endRace(r);
  scheduleAuto(r);
  pushRoom(r);
}
function startRace(r) {
  clearTimeout(r.autoTimer); r.autoAt = 0;
  if (r.state !== 'lobby' || r.players.size < 1 || !r.pub) return;   // yalnızca eşleşme odaları; tek kişi + botlar başlayabilir
  r.state = 'racing'; r.startedAt = now(); r.firstFin = 0;
  clearTimeout(r.hardTimer); r.hardTimer = setTimeout(() => endRace(r), 20 * 60 * 1000);
  for (const p of r.players.values()) { p.fin = false; p.ft = 0; }
  const roster = players(r).map(p => ({ slot: p.slot, name: p.name }));
  for (const p of r.players.values()) send(p.ws, { t: 'start', map: r.map, laps: r.laps, slot: p.slot, players: roster });
}
function endRace(r) {
  clearTimeout(r.endTimer); clearTimeout(r.hardTimer);
  if (r.state !== 'racing') return;
  r.state = 'lobby';
  const results = players(r).filter(p => p.fin).sort((a, b) => a.ft - b.ft).map(p => ({ name: p.name, time: p.ft }));
  bcast(r, { t: 'end', results });
  r.pub = false;                     // biten hızlı eşleşme odası artık eşleşmeye açık değil (yeni yarış = yeni eşleşme)
  r.autoAt = 0;
  pushRoom(r);
}

wss.on('connection', (ws, req) => {
  const ip = ipOf(req);
  const c = (connsByIp.get(ip) || 0) + 1;
  if (c > MAX_CONN_IP) { connsByIp.set(ip, c - 1); ws.close(1013, 'çok bağlantı'); return; }
  connsByIp.set(ip, c);
  ws.pid = null; ws.name = 'OYUNCU'; ws.room = null; ws.alive = true; ws.msgs = 0; ws.win = now();
  ws.on('pong', () => { ws.alive = true; });

  ws.on('message', raw => {
    // mesaj hız sınırı (~40/sn)
    const t = now();
    if (t - ws.win > 1000) { ws.win = t; ws.msgs = 0; }
    if (++ws.msgs > 40) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    if (fr.handle(ws, m)) return;       // arkadaş mesajları (f_*); 'hello' burada işlenmez, aşağıdan devam eder

    if (m.t === 'hello') {
      const pid = cleanPid(m.pid); if (!pid) return;
      ws.pid = pid; ws.name = cleanName(m.name);
      return send(ws, { t: 'welcome', name: ws.name });
    }
    if (!ws.pid) return;

    if (m.t === 'rl_find' && ws.room) leave(ws);          // yarış odasındaysa önce çık
    if (RL.handle(ws, m)) return;                         // araba futbolu mesajları (rl_*)

    if (m.t === 'name') {
      ws.name = cleanName(m.name);
      const p = ws.room && ws.room.players.get(ws); if (p) { p.name = ws.name; pushRoom(ws.room); }
      return;
    }
    if (m.t === 'quick') {
      if (ws.rl) return;
      // Tek giriş yolu: menüden "ONLINE YARIŞ". Oda kodu / link / özel oda YOK.
      if (ws.room) leave(ws);
      const map = MAPS[m.map] ? m.map : 'sahil', laps = LAP_OPTS.includes(+m.laps) ? +m.laps : 3;
      const open = x => x.pub && !x.friend && x.state === 'lobby' && x.players.size < MAX_PLAYERS;
      let r = null;
      for (const x of rooms.values()) if (open(x) && x.map === map && x.laps === laps) { r = x; break; }   // önce aynı pist + tur
      if (!r) for (const x of rooms.values()) if (open(x)) { r = x; break; }                              // yoksa açık herhangi bir oda (az oyuncuda bekletmesin)
      if (!r) { if (rooms.size > 500) return send(ws, { t: 'err', msg: 'Sunucu dolu' }); r = makeRoom(true, map, laps); }
      addPlayer(r, ws); scheduleAuto(r, r.players.size > 1); pushRoom(r);
      return;
    }
    const r = ws.room; if (!r) return;
    const me = r.players.get(ws); if (!me) return;

    if (m.t === 'leave') { leave(ws); return send(ws, { t: 'left_room' }); }

    if (m.t === 'go' && r.host === ws.pid && r.pub) return startRace(r);

    if (m.t === 's' && r.state === 'racing') {            // konum paketi -> diğerlerine
      if (t - me.last < 30) return; me.last = t;
      const o = { t: 's', i: me.slot };
      for (const k of ['x', 'y', 'vx', 'vy']) o[k] = r2(num(m[k], -20000, 20000));
      o.a = r2(num(m.a, -100, 100)); o.v = r2(num(m.v, -500, 500));
      o.z = r2(num(m.z, -50, 400)); o.gz = r2(num(m.gz, -50, 400)); o.air = m.air ? 1 : 0;
      o.lap = num(m.lap, -2, 20) | 0; o.tot = r2(num(m.tot, -1e6, 1e6));
      bcast(r, o, ws);
      return;
    }
    if (m.t === 'fin' && r.state === 'racing' && !me.fin) {
      const ft = +m.ft, el = (t - r.startedAt) / 1000;
      if (!Number.isFinite(ft) || ft < minLap(r.map) * r.laps || ft > el) return;      // gerçek geçen süreden kısa olmalı
      me.fin = true; me.ft = r2(ft);
      bcast(r, { t: 'fin', i: me.slot, ft: me.ft, bl: r2(num(m.bl, 0, 3600)) }, ws);
      if (!r.firstFin) { r.firstFin = t; r.endTimer = setTimeout(() => endRace(r), 45000); }
      if ([...r.players.values()].every(q => q.fin)) endRace(r);
    }
  });

  ws.on('close', () => {
    connsByIp.set(ip, Math.max(0, (connsByIp.get(ip) || 1) - 1));
    fr.onClose(ws);
    RL.onClose(ws);
    leave(ws);
  });
  ws.on('error', () => {});
});

// ölü bağlantıları temizle + oda geri sayımı güncellemesi
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; try { ws.ping(); } catch (e) {} }
  for (const r of rooms.values()) if (r.autoAt && r.state === 'lobby') pushRoom(r);
}, 5000).unref();

server.on('error', e => {
  if (e.code === 'EADDRINUSE') console.error('\nHATA: ' + PORT + ' numaralı port başka bir programda açık. Önceki siyah pencereyi kapat ya da farklı port dene (Windows: set PORT=3001 && node server.js).');
  else console.error('Sunucu hatası:', e.message);
  process.exit(1);
});
server.listen(PORT, '0.0.0.0', () => {
  console.log('\nTurbo GP Kart sunucusu çalışıyor.');
  console.log('  Bu bilgisayarda : http://localhost:' + PORT);
  const lan = [];
  for (const list of Object.values(require('os').networkInterfaces()))
    for (const i of list || []) if (i.family === 'IPv4' && !i.internal) lan.push(i.address);
  lan.forEach(a => console.log('  Aynı Wi-Fi\'daki telefon/arkadaş : http://' + a + ':' + PORT));
  if (!lan.length) console.log('  (Ağ bağlantısı bulunamadı; yalnızca bu bilgisayarda oynanır.)');
  console.log('  İnternetten oynamak için: README.md → "Yayına alma" (Render) bölümüne bak.\n');
});
