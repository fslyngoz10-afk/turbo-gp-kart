/* ============================================================
   TURBO GP KART — Online modülü (v14)
   - Liderlik tablosu (pist başına en hızlı yarış süresi / en hızlı tur)
   - Çok oyunculu odalar: hızlı eşleşme, oda kodu ile arkadaşla yarış
   game.js'in global durumunu (state, cars, MAPS ...) kullanır; sunucu: server.js
   Sunucu farklı bir adresteyse index.html'de:  <script>window.TURBO_SERVER='https://benim-sunucum.com'</script>
   ============================================================ */
(() => {
'use strict';
const FILE = location.protocol === 'file:';      // index.html çift tıklanarak açıldıysa yerel sunucuya bağlan
const NATIVE = FILE || /^(capacitor|ionic|app):$/.test(location.protocol) || ((location.hostname === 'localhost' || location.hostname === '127.0.0.1') && location.protocol === 'https:' && !location.port);   // APK WebView
const SERVER = (window.TURBO_SERVER || (FILE ? 'http://localhost:3000' : '')).replace(/\/$/, '');
const NOSRV = (NATIVE && !FILE && !window.TURBO_SERVER) ? 'Sunucu adresi ayarlı değil. APK içindeki config.js dosyasına yayındaki https sunucu adresi yazılmalı (apk/APK-YAP.md).' : FILE && !window.TURBO_SERVER ? 'Sunucu çalışmıyor. Klasördeki baslat.bat dosyasına çift tıkla (Mac/Linux: baslat.sh), pencere açık dursun, sonra TEKRAR DENE.' : 'Sunucuya ulaşılamadı. Sunucu açık mı / internet var mı? TEKRAR DENE.';
const WS_URL = (SERVER ? SERVER.replace(/^http/, 'ws') : (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host) + '/ws';
const LS_KEY = 'turboGpKartOnline';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cleanName = s => String(s || '').replace(/[^A-Za-z0-9ĞÜŞİÖÇğüşıöç _.\-]/g, '').trim().slice(0, 12);
const normA = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- oyuncu kimliği (tarayıcıda saklanır) ---------- */
let prof = { pid: '', name: '', skipName: false };
try { prof = Object.assign(prof, JSON.parse(localStorage.getItem(LS_KEY) || '{}')); } catch (e) {}
if (!/^[A-Za-z0-9_-]{8,40}$/.test(prof.pid)) {
  const a = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.random() * 256);
  prof.pid = [...a].map(b => b.toString(36).padStart(2, '0')).join('');
}
const saveProf = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(prof)); } catch (e) {} };
saveProf();

// Davet linki / oda kodu YOK: eşleşme yalnızca menüdeki ONLINE YARIŞ düğmesinden. Eski ?oda= linkleri yok sayılır ve adres çubuğundan silinir.
try { if (/[?&]oda=/.test(location.search)) history.replaceState(null, '', location.pathname); } catch (e) {}
const O = window.ONLINE = { diff: { name: 'ZOR+', spd: 1.06, rub: 2.0 }, active: false, modalOpen: false, slot: 0, roster: [], token: null };

/* ---------- ızgara / oyuncu eşleme (game.js reset() çağırır) ---------- */
// Yerel oyuncu hep cars[2]'dir; sunucu slotu ızgara yerini ve rengi belirler -> herkeste aynı yerleşim.
O.gridSlot = i => {
  if (i === 2) return O.slot;
  const k = [0, 1, 3, 4, 5].indexOf(i), free = [0, 1, 2, 3, 4, 5].filter(s => s !== O.slot);
  return free[k];
};
O.decorate = list => {
  list.forEach(c => {
    if (c.p) { c.nick = prof.name || 'SEN'; return; }
    const pl = O.roster.find(p => p.slot === c.ck);
    if (pl) { c.remote = true; c.nick = pl.name; c.net = null; }
  });
};
function makeBot(c) {                       // ayrılan oyuncunun aracını bota çevir
  c.remote = false; c.nick = ''; c.net = null;
  let m = 1e9; S.forEach((p, j) => { const d = Math.hypot(c.x - p[0], c.y - p[1]); if (d < m) { m = d; c.i = j; } });
  c.pp = (c.i - S0 + N) % N; c.rb = 1;
}
function deactivate() {
  O.active = false;
  if (typeof cars !== 'undefined') cars.forEach(c => { if (c.remote) makeBot(c); });
}
O.remoteStep = (c, dt) => {
  const s = c.net; if (!s) return;
  const age = Math.min(.3, (performance.now() - s.t) / 1000);
  const tx = s.x + s.vx * age, ty = s.y + s.vy * age;
  if (Math.hypot(tx - c.x, ty - c.y) > 150) { c.x = tx; c.y = ty; }
  else { const k = Math.min(1, 14 * dt); c.x += (tx - c.x) * k; c.y += (ty - c.y) * k; }
  c.a += normA(s.a - c.a) * Math.min(1, 16 * dt);
  c.v = s.v; c.z = s.z; c.gz = s.gz; c.air = !!s.air; c.lap = s.lap; c.tot = s.tot;
};

/* ---------- WebSocket ---------- */
let ws = null, wsOk = false, wsErr = '', room = null, pending = [], msg = '';
const wsSend = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
function connect(cb) {
  if (ws && ws.readyState === 1) { cb && cb(); return; }
  if (cb) pending.push(cb);
  if (ws && ws.readyState === 0) return;
  wsErr = '';
  try { ws = new WebSocket(WS_URL); } catch (e) { wsErr = NOSRV; render(); return; }
  const mine = ws;
  ws.onopen = () => { wsOk = true; wsSend({ t: 'hello', pid: prof.pid, name: prof.name || 'OYUNCU' }); wsSend({ t: 'f_cups', pts: cups.pts | 0 }); const q = pending; pending = []; q.forEach(f => f()); lobbyReady(); render(); };
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } onMsg(m); };
  ws.onerror = () => { if (mine === ws && !wsOk) { wsErr = NOSRV; render(); } };
  ws.onclose = () => {
    if (mine !== ws) return;
    const had = wsOk; wsOk = false; room = null; pending = [];
    if (O.active) { deactivate(); toast('Bağlantı koptu - yarış botlarla devam ediyor'); }
    if (had && !wsErr) wsErr = 'Bağlantı koptu';
    render();
  };
}
let autoQuick = false;
function tryAutoQuick() { if (autoQuick && wsOk && !room) { autoQuick = false; msg = ''; wsSend({ t: 'quick', map: MAPS[lob.map].id, laps: lob.laps }); } }
function lobbyReady() { tryAutoQuick(); }
function onMsg(m) {
  if (m.t && m.t.slice(0, 2) === 'f_') { onFriendMsg(m); return; }
  if (m.t === 'room') { room = m; O.slot = m.you; syncMap(m); if (friendRoom && !O.active) { friendRoom = false; if (view !== 'lobby' || !ov.classList.contains('on')) openOv('lobby'); } render(); }
  else if (m.t === 'err') { msg = m.msg; render(); }
  else if (m.t === 'left_room') { room = null; render(); }
  else if (m.t === 'start') startOnline(m);
  else if (m.t === 's') {
    const c = O.active && cars.find(x => x.remote && x.ck === m.i);
    if (c) c.net = { x: m.x, y: m.y, vx: m.vx, vy: m.vy, a: m.a, v: m.v, z: m.z, gz: m.gz, air: m.air, lap: m.lap, tot: m.tot, t: performance.now() };
  } else if (m.t === 'fin') {
    const c = O.active && cars.find(x => x.remote && x.ck === m.i);
    if (c && !c.fin) { c.fin = 1; c.ft = m.ft; c.bl = m.bl; }
  } else if (m.t === 'left') {
    const c = O.active && cars.find(x => x.remote && x.ck === m.slot);
    if (c) makeBot(c);
  }
}
// Menüdeyken oda ayarı (pist/tur) değişirse arka plandaki pisti de eşitle
function syncMap(r) {
  if (state !== 'menu' || O.active) return;
  const mi = MAPS.findIndex(x => x.id === r.map);
  if (mi >= 0 && (mi !== mapIdx || LAPS !== r.laps)) { LAPS = r.laps; selectMap(mi); state = 'menu'; resumeRace = false; }
}


/* ---------- KUPA SİSTEMİ ----------
   Her online yarışın sonunda bitiren HER oyuncu kupa kazanır:
   1. ALTIN (10) · 2. GÜMÜŞ (7) · 3. BRONZ (5) · 4-6. KATILIM kupası (3/2/1 puan).
   Kupalar tarayıcıda (oyuncu profiliyle) saklanır; pist bazında da tutulur. */
const CUP_KEY = 'turboGpKartCups';
const CUP_PTS = [10, 7, 5, 3, 2, 1];
const CUP_T = [
  { k: 'g', n: 'ALTIN KUPA', c: '#ffd23a' }, { k: 's', n: 'GÜMÜŞ KUPA', c: '#d5dbe6' },
  { k: 'b', n: 'BRONZ KUPA', c: '#d98a4a' }, { k: 'p', n: 'KATILIM KUPASI', c: '#7fd0ff' }
];
const cupTier = pos => CUP_T[Math.min(3, Math.max(0, pos - 1))];
let cups = { pts: 0, races: 0, g: 0, s: 0, b: 0, p: 0, maps: {}, hist: [] };
try { const j = JSON.parse(localStorage.getItem(CUP_KEY) || 'null'); if (j && typeof j === 'object') cups = Object.assign(cups, j); } catch (e) {}
const saveCups = () => { try { localStorage.setItem(CUP_KEY, JSON.stringify(cups)); } catch (e) {} };
O.cupTotal = () => cups.pts | 0;
function awardCup(arr, c, mapId) {
  const done = arr.filter(x => x.fin).sort((a, b) => a.ft - b.ft);
  const pos = Math.max(1, Math.min(6, done.indexOf(c) + 1 || 6));
  const t = cupTier(pos), pts = CUP_PTS[pos - 1];
  cups.pts += pts; cups.races++; cups[t.k]++;
  const m = cups.maps[mapId] || (cups.maps[mapId] = { g: 0, s: 0, b: 0, p: 0, pts: 0 });
  m[t.k]++; m.pts += pts;
  cups.hist.unshift({ m: mapId, pos, pts, t: Date.now() }); cups.hist.length = Math.min(cups.hist.length, 30);
  saveCups(); wsSend({ t: 'f_cups', pts: cups.pts | 0 });
  showCupPop(pos, t, pts);
  if (view === 'cups') render();
}
let cupT = 0;
const cupPop = document.createElement('div'); cupPop.id = 'olCup'; document.body.appendChild(cupPop);
function showCupPop(pos, t, pts) {
  cupPop.innerHTML = `<div class="cupIc" style="--cc:${t.c}">♛</div><div><b style="color:${t.c}">${t.n}!</b><span>${pos}. SIRA · +${pts} PUAN</span><span>TOPLAM: ${cups.pts} PUAN · ${cups.races} YARIŞ</span></div>`;
  cupPop.classList.add('on'); clearTimeout(cupT); cupT = setTimeout(() => cupPop.classList.remove('on'), 6000);
  const st = $('#olCupStat'); if (st) { st.classList.add('on'); $('#olCupV').textContent = '+' + pts; $('#olCupL').textContent = t.n + ' · TOPLAM ' + cups.pts; $('#olCupV').style.color = t.c; }
}
O.openCups = () => openOv('cups');
const cupRow = m => `<span style="color:#ffd23a">♛${m.g || 0}</span> <span style="color:#d5dbe6">♛${m.s || 0}</span> <span style="color:#d98a4a">♛${m.b || 0}</span> <span style="color:#7fd0ff">♛${m.p || 0}</span>`;
function cupsView() {
  let h = head('★ KUPALARIM');
  h += `<div class="olCupTop"><div><b>${cups.pts}</b><small>TOPLAM PUAN</small></div><div><b>${cups.races}</b><small>ONLINE YARIŞ</small></div><div>${cupRow(cups)}<small>ALTIN · GÜMÜŞ · BRONZ · KATILIM</small></div></div>`;
  h += '<div class="olNote">Her online yarışı bitirdiğinde kupa kazanırsın: 1. altın, 2. gümüş, 3. bronz, diğerleri katılım kupası.</div>';
  const rows = MAPS.map((mp, i) => ({ mp, i, m: cups.maps[mp.id] })).filter(r => r.m);
  h += rows.length ? `<div class="olTbl">${rows.map(r => `<div class="olTr"><span class="n">${r.i + 1}.</span><span>${esc(r.mp.name)}${r.mp.long ? ' <small style="color:var(--c)">UZUN</small>' : ''}</span><span class="t">${cupRow(r.m)} · ${r.m.pts}</span></div>`).join('')}</div>`
    : '<div class="olNote">Henüz kupan yok. ONLINE YARIŞ\'a katıl, ilk kupanı kazan!</div>';
  return h;
}


/* ---------- ARKADAŞ SİSTEMİ (sunucu: friends-server.js) ---------- */
let fr = { code: '', friends: [], incoming: [], note: '', err: '', inv: null, input: '' };
let friendRoom = false;
O.friendBadge = () => fr.incoming.length;
O.openFriends = () => { fr.err = ''; fr.note = ''; if (!prof.name) { askName(() => O.openFriends(), () => {}); return; } openOv('friends'); connect(() => wsSend({ t: 'f_get' })); };
const fSend = o => { fr.err = ''; fr.note = ''; wsSend(o); };
function onFriendMsg(m) {
  if (m.t === 'f_state') { fr.code = m.code; fr.friends = m.friends || []; fr.incoming = m.incoming || []; if (view === 'friends') render(); }
  else if (m.t === 'f_err') { fr.err = m.msg; fr.note = ''; if (view === 'friends') render(); else toast(m.msg); }
  else if (m.t === 'f_ok') { fr.note = m.msg; fr.err = ''; if (view === 'friends') render(); else toast(m.msg); }
  else if (m.t === 'f_invite') {
    if (m.game === 'rl') { toast(m.from.name + " seni ARABA FUTBOLU'na çağırıyor (futbol menüsünden kabul edebilirsin)"); return; }
    if (O.active) { toast(m.from.name + ' seni yarışa çağırıyor (yarış bitince arkadaş listesinden)'); return; }
    fr.inv = m; openOv('finv');
  }
}
function friendsView() {
  let h = head('☻ ARKADAŞLAR');
  h += `<div class="olNote">SENİN KODUN</div><div class="olRow"><b class="frCode" id="frCode">${esc(fr.code || '...')}</b><button class="olbtn" data-act="frCopy" tabindex="-1">KOPYALA</button></div>`;
  h += `<div class="olRow"><input id="frIn" class="olIn" maxlength="10" autocomplete="off" spellcheck="false" placeholder="KRT-XXXXXX" value="${esc(fr.input)}"><button class="olbtn pri" data-act="frAdd" tabindex="-1">EKLE</button></div>`;
  if (fr.err) h += `<div class="olErr">${esc(fr.err)}</div>`; else if (fr.note) h += `<div class="olNote" style="color:var(--g,#4ade80)">${esc(fr.note)}</div>`;
  if (!wsOk) h += '<div class="olNote">Sunucuya bağlanılıyor...</div>';
  if (fr.incoming.length) h += `<div class="olNote">GELEN İSTEKLER (${fr.incoming.length})</div><div class="olTbl">${fr.incoming.map(p => `<div class="olTr frR"><span class="n">+</span><span>${esc(p.name)}</span><span class="t"><button class="olbtn pri" data-act="frAcc" data-v="${p.code}" tabindex="-1">KABUL</button> <button class="olbtn red" data-act="frDec" data-v="${p.code}" tabindex="-1">RED</button></span></div>`).join('')}</div>`;
  h += `<div class="olNote">ARKADAŞLARIM (${fr.friends.length})</div>`;
  h += fr.friends.length ? `<div class="olTbl">${fr.friends.map(p => `<div class="olTr frR"><span class="n" style="color:${p.on ? '#4ade80' : '#64748b'}">●</span><span>${esc(p.name)} <small style="color:#94a3b8">♛ ${p.pts | 0}</small></span><span class="t">${p.on ? `<button class="olbtn pri" data-act="frInv" data-v="${p.code}" tabindex="-1">DAVET ET</button> ` : '<small style="color:#64748b">ÇEVRİMDIŞI</small> '}<button class="olbtn red" data-act="frDel" data-v="${p.code}" tabindex="-1">✕</button></span></div>`).join('')}</div>`
    : '<div class="olNote">Henüz arkadaşın yok. Kodunu paylaş veya arkadaşının kodunu gir.</div>';
  return h;
}
function invView() {
  const m = fr.inv; if (!m) return head('DAVET') ;
  const mp = MAPS.find(x => x.id === m.map);
  return head('☍ YARIŞ DAVETİ') + `<div class="olNote"><b style="color:var(--y)">${esc(m.from.name)}</b> seni yarışa çağırıyor<br>PİST: ${esc(mp ? mp.name : m.map)} · ${m.laps} TUR</div>
    <div class="olRow"><button class="olbtn pri" data-act="invYes" tabindex="-1">KATIL</button><button class="olbtn red" data-act="invNo" tabindex="-1">REDDET</button></div>`;
}

/* ---------- yarış başlat / bitir / skor gönder ---------- */
function startOnline(m) {
  O.roster = m.players; O.slot = m.slot; O.active = true;
  view = 'none'; closeOv();
  const mi = MAPS.findIndex(x => x.id === m.map);
  LAPS = m.laps;
  selectMap(mi >= 0 ? mi : 0);          // reset() online yerleşimle kurar
  state = 'ready'; resumeRace = false;
  begin();
}
O.onBegin = () => {
  O.token = null;
  const cs = $('#olCupStat'); if (cs) cs.classList.remove('on');
  const st = $('#olStat'); if (st) st.classList.remove('on');
  const map = MAPS[mapIdx].id, laps = LAPS;
  fetch(SERVER + '/api/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pid: prof.pid, map, laps }) })
    .then(r => r.ok ? r.json() : null).then(j => { if (j && j.token && state !== 'menu') O.token = j.token; }).catch(() => {});
};
O.onFinish = c => {
  if (O.active) { const arr = cars, mid = MAPS[mapIdx].id; setTimeout(() => awardCup(arr, c, mid), 1500); }   // uzak oyuncuların bitiş mesajları gelsin diye kısa bekle
  if (O.active) wsSend({ t: 'fin', ft: +c.ft.toFixed(3), bl: +(c.bl || 0).toFixed(3) });
  submitScore(c);
};
function submitScore(c) {
  const tk = O.token; if (!tk) return;           // sunucu yoksa sessizce atla
  O.token = null;
  const go = () => {
    setStat('...', 'ONLINE SIRA');
    fetch(SERVER + '/api/score', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pid: prof.pid, name: prof.name, token: tk, time: +c.ft.toFixed(3), bestLap: +(c.bl || 0).toFixed(3) }) })
      .then(r => r.json().then(j => ({ ok: r.ok, j }))).then(({ ok, j }) => {
        if (!ok || !j.race) { setStat('--', 'ONLINE SIRA (KAYDEDİLEMEDİ)'); return; }
        const r = j.race;
        setStat(r.rank + '. / ' + r.total, r.improved ? 'ONLINE SIRA · ★ YENİ DERECEN' : 'ONLINE SIRA · EN İYİN ' + fmt(r.time));
      }).catch(() => setStat('--', 'ONLINE SIRA (BAĞLANTI YOK)'));
  };
  if (prof.name) go();
  else if (!prof.skipName) askName(go, () => { prof.skipName = true; saveProf(); });
}
function setStat(v, l) {
  const st = $('#olStat'); if (!st) return;
  st.classList.add('on'); $('#olV').textContent = v; $('#olL').textContent = l;
}
O.again = () => {                       // sonuç ekranında "tekrar yarış": online ise yeni eşleşme ara
  if (!O.active) return false;
  wsSend({ t: 'leave' }); room = null; deactivate();
  closeOv(); reset(true); openMenu();
  autoQuick = true; openOv('lobby'); return true;
};
O.askLeave = () => openOv('leave');
function quitRace() {
  wsSend({ t: 'leave' }); room = null; deactivate();
  closeOv(); reset(true); openMenu();
}
// Menüye dönülürse online yarıştan ve odadan çık
setInterval(() => {
  if (O.active && state === 'menu') { wsSend({ t: 'leave' }); room = null; deactivate(); }
}, 250);
// Konum yayını (~15 Hz)
setInterval(() => {
  if (!O.active || !ws || ws.readyState !== 1) return;
  if (state !== 'race' && state !== 'count' && state !== 'done') return;
  const c = cars[2]; if (!c) return;
  const ca = Math.cos(c.a), sa = Math.sin(c.a);
  wsSend({ t: 's', x: c.x, y: c.y, a: normA(c.a), v: c.v, vx: ca * c.v - sa * (c.lat || 0), vy: sa * c.v + ca * (c.lat || 0),
    z: c.z || 0, gz: c.gz || 0, air: c.air ? 1 : 0, lap: c.lap, tot: c.tot });
}, 66);

/* ---------- arayüz ---------- */
const ov = document.createElement('div'); ov.id = 'olOv';
ov.innerHTML = '<div class="olBox px" id="olBox"></div>';
document.body.appendChild(ov);
const box = $('#olBox');
const tst = document.createElement('div'); tst.id = 'olToast'; document.body.appendChild(tst);
let tT = 0;
function toast(t) { tst.textContent = t; tst.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => tst.classList.remove('on'), 3500); }

// sonuç ekranına "online sıra" kutusu + liderlik düğmesi
(() => {
  const d = $('.dstats'); if (!d) return;
  const st = document.createElement('div'); st.className = 'stat olst'; st.id = 'olStat';
  st.innerHTML = '<div><div class="l" id="olL">ONLINE SIRA</div><div class="v" id="olV">--</div></div><button class="olbtn" id="olLb" tabindex="-1">LİDERLİK ▸</button>';
  d.appendChild(st);
  $('#olLb').onclick = () => O.openLeaderboard();
  const cs = document.createElement('div'); cs.className = 'stat olst olcup'; cs.id = 'olCupStat';
  cs.innerHTML = '<div><div class="l" id="olCupL">KUPA</div><div class="v" id="olCupV">--</div></div><button class="olbtn" id="olCupBtn" tabindex="-1">KUPALARIM ▸</button>';
  d.appendChild(cs);
  $('#olCupBtn').onclick = () => O.openCups();
})();

let view = 'lb', nameCb = null, nameCancel = null;
let lb = { map: 0, laps: 3, type: 'race', data: null, loading: false, err: '', req: 0 };
let lob = { map: 0, laps: 3 };

function openOv(v) {
  view = v; O.modalOpen = true; ov.classList.add('on'); msg = '';
  if (v === 'lobby') { lob.map = mapIdx; lob.laps = LAPS; if (!prof.name) { askName(() => openOv('lobby'), () => { autoQuick = false; }); return; } wsErr = ''; connect(lobbyReady); }
  if (v === 'lb') loadLb();
  render();
}
function closeOv() {
  if (view === 'lobby' && room && !O.active) { wsSend({ t: 'leave' }); room = null; }   // aramayı kapatınca eşleşme iptal olur
  if (view === 'lobby') autoQuick = false;
  O.modalOpen = false; ov.classList.remove('on');
}
O.openLobby = () => { autoQuick = true; openOv('lobby'); };
O.openLeaderboard = () => { lb.map = mapIdx; lb.laps = LAPS; openOv('lb'); };
function askName(ok, cancel) { nameCb = ok; nameCancel = cancel; view = 'name'; O.modalOpen = true; ov.classList.add('on'); render(); setTimeout(() => { const i = $('#olName'); if (i) { i.focus(); i.select(); } }, 30); }

const mapSel = (act, idx) => `<div class="olSel"><button data-act="${act}" data-v="-1" tabindex="-1">◀</button><b>${esc(MAPS[idx].name)}</b><button data-act="${act}" data-v="1" tabindex="-1">▶</button></div>`;
const lapSeg = (act, cur) => `<div class="olSeg">${LAP_OPTS.map(n => `<button data-act="${act}" data-v="${n}" tabindex="-1" class="${n === cur ? 'act' : ''}">${n}</button>`).join('')}</div>`;
const head = t => `<div class="olTtl"><h2>${t}</h2><button class="olX" data-act="close" tabindex="-1">✕ KAPAT</button></div>`;

function render() {
  if (!ov.classList.contains('on')) return;
  let h = '';
  if (view === 'name') {
    h = head('OYUNCU ADI') + `<div class="olNote">Liderlik tablosunda ve yarışlarda bu isimle görünürsün. (en çok 12 karakter)</div>
      <div class="olRow"><input id="olName" class="olIn nm" maxlength="12" autocomplete="off" spellcheck="false" placeholder="ADIN" value="${esc(prof.name)}"><button class="olbtn pri" data-act="saveName" tabindex="-1">KAYDET</button></div>`;
  } else if (view === 'cups') {
    h = cupsView();
  } else if (view === 'friends') {
    h = friendsView();
  } else if (view === 'finv') {
    h = invView();
  } else if (view === 'leave') {
    h = head('YARIŞTAN ÇIK?') + `<div class="olNote">Çıkarsan bu yarış senin için biter ve odadan ayrılırsın. Diğer oyuncular yarışmaya devam eder.</div>
      <div class="olRow"><button class="olbtn pri" data-act="close" tabindex="-1">YARIŞA DEVAM</button><button class="olbtn red" data-act="quit" tabindex="-1">ÇIK</button></div>`;
  } else if (view === 'lb') {
    h = head('♛ LİDERLİK TABLOSU') + mapSel('lbMap', lb.map) + `<div class="olTabs">
      <button class="olTab ${lb.type === 'race' ? 'act' : ''}" data-act="lbType" data-v="race" tabindex="-1">YARIŞ SÜRESİ</button>
      <button class="olTab ${lb.type === 'lap' ? 'act' : ''}" data-act="lbType" data-v="lap" tabindex="-1">EN HIZLI TUR</button>
      ${lb.type === 'race' ? lapSeg('lbLaps', lb.laps) : ''}</div>`;
    if (lb.err) h += `<div class="olErr">${esc(lb.err)}</div><div class="olRow"><button class="olbtn pri" data-act="lbRetry" tabindex="-1">TEKRAR DENE</button></div>`;
    else if (lb.loading && !lb.data) h += '<div class="olNote">Yükleniyor...</div>';
    else if (lb.data) {
      const d = lb.data;
      h += d.top.length ? `<div class="olTbl">${d.top.map(e => `<div class="olTr${e.me ? ' me' : ''}"><span class="n">${e.rank}.</span><span>${esc(e.name)}</span><span class="t">${fmt(e.time)}</span></div>`).join('')}</div>`
        : '<div class="olNote">Bu pistte henüz derece yok. İlk sen ol!</div>';
      if (d.you && d.you.rank > d.top.length) h += `<div class="olTbl"><div class="olTr me"><span class="n">${d.you.rank}.</span><span>${esc(d.you.name)}</span><span class="t">${fmt(d.you.time)}</span></div></div>`;
      h += `<div class="olNote">${d.total} oyuncu · ${d.type === 'lap' ? 'her oyuncunun en hızlı turu' : 'her oyuncunun en iyi yarış süresi'}</div>`;
    }
    h += `<div class="olRow"><button class="olbtn" data-act="rename" tabindex="-1">ADIM: ${esc(prof.name || '—')} ✎</button></div>`;
  } else if (view === 'lobby') {
    h = head('☍ ONLINE YARIŞ');
    const stTxt = wsOk ? '<b>● BAĞLI</b>' : (wsErr ? '<b class="bad">● ÇEVRİMDIŞI</b>' : '<b class="bad">● BAĞLANIYOR...</b>');
    h += `<div class="olSt">${stTxt} · ${esc(prof.name)}</div>`;
    if (wsErr) h += `<div class="olErr">${esc(wsErr)}</div><div class="olRow"><button class="olbtn pri" data-act="retry" tabindex="-1">TEKRAR DENE</button></div>`;
    else if (wsOk && !room) {
      h += `<div class="olNote" style="color:var(--y)">⚡ EŞLEŞME BAŞLATILIYOR...</div>`;
      if (msg) h += `<div class="olRow"><button class="olbtn pri" data-act="search" tabindex="-1">TEKRAR ARA</button></div>`;
    } else if (room) {
      const mi = Math.max(0, MAPS.findIndex(x => x.id === room.map));
      const real = room.players.length;
      h += `<div class="olNote" style="margin:0;color:var(--y)">⚡ ${real > 1 ? 'RAKİP BULUNDU!' : 'RAKİP ARANIYOR...'}</div>`;
      h += '<div class="olTbl">' + [0, 1, 2, 3, 4, 5].map(s => {
        const p = room.players.find(x => x.slot === s), col = (CARS[s] || CARS[0])[0];
        return p ? `<div class="olPl${p.slot === room.you ? ' me' : ''}"><i style="background:${col}"></i><span>${esc(p.name)}</span><span class="olTag">${p.slot === room.you ? 'SEN' : 'OYUNCU'}</span></div>`
          : `<div class="olPl empty"><i style="background:#1b2447"></i><span>— boş (zorlu bot gelecek) —</span></div>`;
      }).join('') + '</div>';
      h += `<div class="olNote">PİST: ${esc(MAPS[mi].name)} · ${room.laps} TUR</div>`;
      if (room.autoIn > 0) h += `<div class="olNote" style="color:var(--y)">Yarış başlıyor: <b id="olAuto">${room.autoIn}</b> sn</div>`;
      h += `<div class="olNote">Rakip gelmezse boş yerler ZORLU botlarla dolar ve yarış kendiliğinden başlar.</div>
        <div class="olRow"><button class="olbtn pri" data-act="go" tabindex="-1">▶ HEMEN BAŞLAT</button><button class="olbtn red" data-act="leaveRoom" tabindex="-1">İPTAL</button></div>`;
    }
    if (msg && !(wsOk && !room)) h += `<div class="olErr">${esc(msg)}</div>`;
    else if (msg) h += `<div class="olErr">${esc(msg)}</div>`;
  }
  const keep = view === 'friends' && document.activeElement && document.activeElement.id === 'frIn';
  if (view === 'friends') { const i0 = $('#frIn'); if (i0) fr.input = i0.value; }
  box.innerHTML = h;
  if (keep) { const i1 = $('#frIn'); if (i1) { i1.focus(); i1.setSelectionRange(i1.value.length, i1.value.length); } }
}

box.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v;
  const wrap = (i, d) => ((i + d) % MAPS.length + MAPS.length) % MAPS.length;
  if (a === 'close') { closeOv(); }
  else if (a === 'saveName') saveName();
  else if (a === 'rename') askName(() => openOv('lb'), () => openOv('lb'));
  else if (a === 'quit') quitRace();
  else if (a === 'frAdd') { const i = $('#frIn'), c = i ? i.value.trim().toUpperCase() : ''; if (c) { fr.input = ''; fSend({ t: 'f_add', code: c }); render(); } }
  else if (a === 'frAcc') fSend({ t: 'f_accept', code: v });
  else if (a === 'frDec') fSend({ t: 'f_decline', code: v });
  else if (a === 'frDel') fSend({ t: 'f_remove', code: v });
  else if (a === 'frInv') { friendRoom = true; fSend({ t: 'f_invite', code: v, map: MAPS[mapIdx].id, laps: LAPS }); }
  else if (a === 'frCopy') { try { navigator.clipboard.writeText(fr.code); fr.note = 'Kod kopyalandı'; } catch (e) { fr.note = 'Kodu elle kopyala: ' + fr.code; } render(); }
  else if (a === 'invYes') { friendRoom = true; wsSend({ t: 'f_inv_accept' }); fr.inv = null; autoQuick = false; openOv('lobby'); }
  else if (a === 'invNo') { wsSend({ t: 'f_inv_decline' }); fr.inv = null; closeOv(); }
  else if (a === 'lbRetry') { loadLb(); render(); }
  else if (a === 'lbMap') { lb.map = wrap(lb.map, +v); loadLb(); render(); }
  else if (a === 'lbLaps') { lb.laps = +v; loadLb(); render(); }
  else if (a === 'lbType') { lb.type = v; loadLb(); render(); }
  else if (a === 'retry') { wsErr = ''; ws = null; autoQuick = true; connect(); render(); }
  else if (a === 'search') { msg = ''; autoQuick = true; tryAutoQuick(); render(); }
  else if (a === 'go') wsSend({ t: 'go' });
  else if (a === 'leaveRoom') { autoQuick = false; wsSend({ t: 'leave' }); room = null; closeOv(); }
});
function saveName() {
  const i = $('#olName'), n = cleanName(i ? i.value : '');
  if (!n) { i && i.focus(); return; }
  prof.name = n; prof.skipName = false; saveProf();
  wsSend({ t: 'name', name: n });
  const cb = nameCb; nameCb = null; nameCancel = null;
  if (cb) cb(); else closeOv();
}
function cancelName() {
  const cb = nameCancel; nameCb = null; nameCancel = null;
  if (cb) cb(); closeOv();
}
// giriş alanlarında Enter / Esc (oyunun tuş yöneticisi input'tayken devre dışı)
ov.addEventListener('keydown', e => {
  if (!(e.target && e.target.tagName === 'INPUT')) return;
  if (e.key === 'Escape') { if (view === 'name') cancelName(); else closeOv(); }
  else if (e.key === 'Enter') {
    if (view === 'name') saveName();
    else if (view === 'friends') { const b = $('[data-act="frAdd"]'); b && b.click(); }
  }
});
// game.js, panel açıkken tuşları buraya yönlendirir
O.key = e => {
  if (e.repeat) return;
  const c = e.code;
  if (c === 'Escape') { if (view === 'name') cancelName(); else if (view === 'leave') closeOv(); else closeOv(); e.preventDefault(); return; }
  if (view === 'lb') {
    if (c === 'ArrowLeft' || c === 'ArrowRight') { lb.map = (lb.map + (c === 'ArrowRight' ? 1 : -1) + MAPS.length) % MAPS.length; loadLb(); render(); }
    else if (c === 'ArrowUp' || c === 'ArrowDown') { const i = LAP_OPTS.indexOf(lb.laps); lb.laps = LAP_OPTS[(i + (c === 'ArrowDown' ? 1 : -1) + LAP_OPTS.length) % LAP_OPTS.length]; if (lb.type === 'race') { loadLb(); render(); } }
    else if (c === 'Tab') { e.preventDefault(); lb.type = lb.type === 'race' ? 'lap' : 'race'; loadLb(); render(); }
  } else if (view === 'lobby' && c === 'Enter' && room) {
    wsSend({ t: 'go' });
  } else if (view === 'leave' && (c === 'Enter' || c === 'Space')) { e.preventDefault(); closeOv(); }
  if (c.startsWith('Arrow') || c === 'Space') e.preventDefault();
};

async function loadLb() {
  const my = ++lb.req;
  lb.loading = true; lb.err = '';
  try {
    const url = `${SERVER}/api/leaderboard?type=${lb.type}&map=${encodeURIComponent(MAPS[lb.map].id)}&laps=${lb.laps}&pid=${encodeURIComponent(prof.pid)}`;
    const r = await fetch(url); if (!r.ok) throw 0;
    const j = await r.json(); if (my !== lb.req) return;
    lb.data = j;
  } catch (e) { if (my !== lb.req) return; lb.data = null; lb.err = NOSRV; }
  lb.loading = false;
  if (view === 'lb') render();
}


// ekran uyumasın (telefon)
let wl = null;
async function keepAwake() { try { if (navigator.wakeLock && !wl && document.visibilityState === 'visible') { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } } catch (e) { wl = null; } }
setInterval(() => { if (state === 'count' || state === 'race') keepAwake(); else if (wl && state === 'menu') { try { wl.release(); } catch (e) {} wl = null; } }, 2000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (state === 'count' || state === 'race')) keepAwake(); });

// oda geri sayımını saniyede bir tazele (sunucu 5 sn'de bir gönderir)
setInterval(() => { if (room && room.autoIn > 0 && view === 'lobby' && ov.classList.contains('on')) { room.autoIn--; const e = $('#olAuto'); if (e && room.autoIn > 0) e.textContent = room.autoIn; else render(); } }, 1000);   // paneli her saniye yeniden çizme: basılan düğme kaybolmasın
})();
