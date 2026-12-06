/* TURBO GP KART — Arkadaş sistemi (sunucu modülü)
   Mevcut ws sunucusuna 3 satırla eklenir (aşağıdaki KURULUM'a bak). Veri friends.json dosyasında tutulur.

   KURULUM (server.js içinde):
     const Friends = require('./friends-server');
     const fr = Friends({ file: './friends.json', onInviteAccept: (a, b, opt) => { ...a ve b'yi aynı odaya al... } });
     wss.on('connection', ws => {
       ws.on('message', raw => { let m; try { m = JSON.parse(raw); } catch (e) { return; }
         if (fr.handle(ws, m)) return;          // f_* mesajlarını bu modül işler ('hello' da buradan geçer, işlenmeye devam eder)
         ...mevcut kodun...
       });
       ws.on('close', () => { fr.onClose(ws); ...mevcut kodun... });
     });
   onInviteAccept: davet kabul edilince çağrılır; a/b = { ws, pid, name }, opt = { game:'kart', map, laps } veya { game:'rl', mode:1|2 }.
   Burada kendi oda kodunla ikisini aynı odaya koyup mevcut 'room' mesajını yollamalısın. */
'use strict';
const fs = require('fs'), crypto = require('crypto');
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const MAX_FRIENDS = 50, MAX_REQ = 30, RATE_MS = 600;

module.exports = function Friends(opt = {}) {
  const file = opt.file || './friends.json';
  let db = { users: {}, friends: {}, reqs: {} };       // users[pid]={code,name,pts}  friends[pid]=[pid]  reqs[toPid]=[fromPid]
  try { db = Object.assign(db, JSON.parse(fs.readFileSync(file, 'utf8'))); } catch (e) {}
  const byCode = {}; for (const [p, u] of Object.entries(db.users)) byCode[u.code] = p;
  const live = new Map();                              // pid -> ws (çevrimiçi)
  let t = 0; const save = () => { clearTimeout(t); t = setTimeout(() => { try { fs.mkdirSync(require('path').dirname(file), { recursive: true }); fs.writeFileSync(file + '.tmp', JSON.stringify(db)); fs.renameSync(file + '.tmp', file); } catch (e) {} }, 400); };
  const send = (ws, o) => { try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch (e) {} };
  const clean = s => String(s || '').replace(/[^A-Za-z0-9ĞÜŞİÖÇğüşıöç _.\-]/g, '').trim().slice(0, 12);
  const mkCode = pid => {
    let h = crypto.createHash('sha256').update('krt:' + pid).digest(), c;
    for (let k = 0; ; k++) {
      c = 'KRT-'; for (let i = 0; i < 6; i++) c += ALPHA[h[(i + k) % h.length] % ALPHA.length];
      if (!byCode[c] || byCode[c] === pid) return c;
      h = crypto.createHash('sha256').update(h).digest();
    }
  };
  const user = (pid, name) => {
    let u = db.users[pid];
    if (!u) { u = db.users[pid] = { code: mkCode(pid), name: name || 'OYUNCU', pts: 0 }; byCode[u.code] = pid; }
    if (name && u.name !== name) u.name = name;
    return u;
  };
  const view = pid => { const u = db.users[pid]; return { code: u.code, name: u.name, pts: u.pts | 0, on: live.has(pid) }; };
  const state = pid => ({ t: 'f_state', code: user(pid).code,
    friends: (db.friends[pid] || []).filter(p => db.users[p]).map(view).sort((a, b) => b.on - a.on || a.name.localeCompare(b.name)),
    incoming: (db.reqs[pid] || []).filter(p => db.users[p]).map(view) });
  const push = pid => { const w = live.get(pid); if (w) send(w, state(pid)); };
  const link = (a, b) => { for (const [x, y] of [[a, b], [b, a]]) { const l = db.friends[x] || (db.friends[x] = []); if (!l.includes(y)) l.push(y); } };
  const dropReq = (to, from) => { db.reqs[to] = (db.reqs[to] || []).filter(p => p !== from); };
  const notifyFriends = pid => (db.friends[pid] || []).forEach(push);

  function handle(ws, m) {
    if (!m || typeof m.t !== 'string') return false;
    if (m.t === 'hello') {                              // kimliği al, mevcut sunucu da işlemeye devam etsin
      if (typeof m.pid !== 'string' || !/^[A-Za-z0-9_-]{8,40}$/.test(m.pid)) return false;
      const old = live.get(m.pid); ws.fpid = m.pid;
      user(m.pid, clean(m.name)); live.set(m.pid, ws); save();
      push(m.pid); notifyFriends(m.pid);
      return false;
    }
    if (m.t === 'name') {                               // oyun içinde isim değişti -> arkadaş listelerine yansıt
      const p = ws.fpid, n = clean(m.name);
      if (p && live.get(p) === ws && n && db.users[p] && db.users[p].name !== n) { db.users[p].name = n; save(); push(p); notifyFriends(p); }
      return false;
    }
    if (m.t.slice(0, 2) !== 'f_') return false;
    const me = ws.fpid; if (!me || live.get(me) !== ws) { send(ws, { t: 'f_err', msg: 'Önce bağlanman gerekiyor' }); return true; }
    const now = Date.now(); if (now - (ws.fLast || 0) < RATE_MS && m.t !== 'f_get' && m.t !== 'f_cups') { send(ws, { t: 'f_err', msg: 'Çok hızlısın, biraz bekle' }); return true; } ws.fLast = now;
    const other = () => { const c = String(m.code || '').toUpperCase().trim(), p = byCode[c]; return p ? { pid: p, u: db.users[p] } : null; };
    switch (m.t) {
      case 'f_get': send(ws, state(me)); break;
      case 'f_cups': { const v = Math.max(0, Math.min(1e6, m.pts | 0)); if (v !== db.users[me].pts) { db.users[me].pts = v; save(); notifyFriends(me); } break; }
      case 'f_add': {
        const o = other(); if (!o) return send(ws, { t: 'f_err', msg: 'Bu kodla oyuncu bulunamadı' }), true;
        if (o.pid === me) return send(ws, { t: 'f_err', msg: 'Kendini ekleyemezsin' }), true;
        const mine = db.friends[me] || [];
        if (mine.includes(o.pid)) return send(ws, { t: 'f_err', msg: 'Zaten arkadaşsınız' }), true;
        if (mine.length >= MAX_FRIENDS) return send(ws, { t: 'f_err', msg: 'Arkadaş listen dolu' }), true;
        if ((db.reqs[me] || []).includes(o.pid)) { dropReq(me, o.pid); link(me, o.pid); }       // karşı taraf zaten istek atmıştı -> direkt arkadaş
        else {
          const r = db.reqs[o.pid] || (db.reqs[o.pid] = []);
          if (r.includes(me)) return send(ws, { t: 'f_err', msg: 'İstek zaten gönderildi' }), true;
          if (r.length >= MAX_REQ) return send(ws, { t: 'f_err', msg: 'Bu oyuncunun istek kutusu dolu' }), true;
          r.push(me);
        }
        send(ws, { t: 'f_ok', msg: 'İstek gönderildi: ' + o.u.name }); save(); push(me); push(o.pid); break;
      }
      case 'f_accept': {
        const o = other(); if (!o || !(db.reqs[me] || []).includes(o.pid)) return send(ws, { t: 'f_err', msg: 'İstek bulunamadı' }), true;
        if ((db.friends[me] || []).length >= MAX_FRIENDS) return send(ws, { t: 'f_err', msg: 'Arkadaş listen dolu' }), true;
        dropReq(me, o.pid); link(me, o.pid); save(); push(me); push(o.pid); break;
      }
      case 'f_decline': { const o = other(); if (o) { dropReq(me, o.pid); save(); push(me); } break; }
      case 'f_remove': { const o = other(); if (o) { db.friends[me] = (db.friends[me] || []).filter(p => p !== o.pid); db.friends[o.pid] = (db.friends[o.pid] || []).filter(p => p !== me); save(); push(me); push(o.pid); } break; }
      case 'f_invite': {
        const o = other(); if (!o || !(db.friends[me] || []).includes(o.pid)) return send(ws, { t: 'f_err', msg: 'Önce arkadaş olmalısınız' }), true;
        const w = live.get(o.pid); if (!w) return send(ws, { t: 'f_err', msg: o.u.name + ' çevrimdışı' }), true;
        const game = m.game === 'rl' ? 'rl' : 'kart';                                       // kart yarışı | araba futbolu
        const inv = game === 'rl' ? { game, mode: +m.mode === 1 ? 1 : 2 }
          : { game, map: String(m.map || '').slice(0, 20), laps: [1, 2, 3, 5, 7].includes(m.laps) ? m.laps : 3 };
        w.fInv = Object.assign({ from: me, at: now }, inv); ws.fInvSent = o.pid;
        send(w, Object.assign({ t: 'f_invite', from: view(me) }, inv));
        send(ws, { t: 'f_ok', msg: 'Davet gönderildi: ' + o.u.name }); break;
      }
      case 'f_inv_accept': {
        const inv = ws.fInv; ws.fInv = null;
        if (!inv || now - inv.at > 60000) return send(ws, { t: 'f_err', msg: 'Davetin süresi dolmuş' }), true;
        const w = live.get(inv.from); if (!w) return send(ws, { t: 'f_err', msg: 'Davet eden oyuncu ayrıldı' }), true;
        if (opt.onInviteAccept) opt.onInviteAccept({ ws: w, pid: inv.from, name: db.users[inv.from].name, code: db.users[inv.from].code }, { ws, pid: me, name: db.users[me].name, code: db.users[me].code }, inv);
        else send(ws, { t: 'f_err', msg: 'Sunucuda davet odası bağlanmamış (onInviteAccept)' });
        break;
      }
      case 'f_inv_decline': { const inv = ws.fInv; ws.fInv = null; const w = inv && live.get(inv.from); if (w) send(w, { t: 'f_ok', msg: db.users[me].name + ' daveti reddetti' }); break; }
    }
    return true;
  }
  function onClose(ws) { const p = ws.fpid; if (p && live.get(p) === ws) { live.delete(p); notifyFriends(p); } }
  return { handle, onClose, state, db };
};
