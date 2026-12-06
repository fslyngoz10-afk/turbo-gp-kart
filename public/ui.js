/* ============================================================
   TURBO GP KART — Animasyonlu Arayüz (v13)
   game.js'in global durumunu (state, cars, MAPS ...) okuyup DOM'u günceller.
   Oyun mantığı değişmez; menü eylemleri game.js'teki fonksiyonları çağırır.
   ============================================================ */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const setTxt = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } };
const setHTML = (e, t) => { if (e._h !== t) { e._h = t; e.innerHTML = t; } };
const setCls = (e, c, on) => { if (e._c === undefined) e._c = {}; if (e._c[c] !== !!on) { e._c[c] = !!on; e.classList.toggle(c, !!on); } };
const restart = (e, cls) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
const body = document.body;

/* ---------- piksel kart (SVG) ---------- */
const KART_ROWS = [
  '.............oooo.....',
  '............ohhhhho...',
  '............ohhvvvo...',
  '............ohhhhho...',
  '............obbbbo....',
  '..oo.ooooooobbbbboooo.',
  '.oeeoobbbbbbbbbbbbbbbo',
  '.oeoobddddddddddbbbbbo',
  '..oooodddddddddddddddo'
];
function kartSVG(body, dk, helm) {
  const col = { o: '#14110f', b: body, d: dk, h: helm, v: '#8fd0ff', e: '#9a9aa8' };
  let r = '';
  KART_ROWS.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.') { x++; continue; }
      let w = 1; while (row[x + w] === ch) w++;
      r += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${col[ch]}"/>`;
      x += w;
    }
  });
  r += `<rect x="6" y="5" width="9" height="1" fill="rgba(255,255,255,.35)"/>`;
  const wheel = cx => `<g transform="translate(${cx} 11.5)"><g class="wh"><rect x="-2.5" y="-3.5" width="5" height="7" fill="#14110f"/><rect x="-3.5" y="-2.5" width="7" height="5" fill="#14110f"/><rect x="-2.5" y="-2.5" width="5" height="5" fill="#3a3a48"/><rect x="-1.5" y="-1.5" width="3" height="3" fill="#a9a9b8"/><rect x="-.5" y="-.5" width="1" height="1" fill="#14110f"/><rect x="-.5" y="-3" width="1" height="1" fill="#e8e8f0"/><rect x="2" y="-.5" width="1" height="1" fill="#6a6a78"/></g></g>`;
  return `<svg class="kart" viewBox="0 0 23 15">${r}${wheel(5.5)}${wheel(17.5)}</svg>`;
}
const carDef = i => CARS[i] || CARS[0];
// vm = 0 → animasyonlu klasik kart (SVG); diğer araçlar voxel modelden yandan çizilir
const vehHTML = (vm, body, dk, helm, ck) => (vm | 0) === 0 ? kartSVG(body, dk, helm)
  : `<img class="kart" alt="" draggable="false" src="${vside(vm | 0, body, dk, helm, ck)}">`;
const kartOf = c => vehHTML(c.vm, c.body, c.dk, c.helm, c.ck != null ? c.ck : c.idx);
const kartIdx = (i, vm) => { const d = carDef(i); return vehHTML(vm | 0, d[0], d[1], d[2], i); };
const nameOf = c => c.p ? 'SEN' : (c.nick || 'RAKİP ' + (c.idx < 2 ? c.idx + 1 : c.idx));
const rank = () => [...cars].sort((a, b) => (b.fin ? 1e9 - b.ft : b.tot) - (a.fin ? 1e9 - a.ft : a.tot));
const starsHTML = (n, max = 5) => `<span class="stars">${Array.from({ length: max }, (_, i) => `<i class="star${i < n ? ' on' : ''}" style="--k:${i}"></i>`).join('')}</span>`;

/* ---------- ses / tam ekran ---------- */
function snd() { SFX.toggle(); saveSettings(); }
function updSndBtns() {
  ['bSnd', 'mSnd'].forEach(id => {
    const b = document.getElementById(id); if (!b) return;
    setTxt($('span', b), SFX.on ? '♪ SES AÇIK' : '♪ SES KAPALI');
    setCls(b, 'off', !SFX.on);
  });
}
function fs() {
  const d = document, r = d.documentElement;
  try { if (d.fullscreenElement) d.exitFullscreen(); else if (r.requestFullscreen) r.requestFullscreen(); } catch (e) {}
}
// düğmeler odak almasın (Enter/Boşluk çifte tetiklenmesin)
document.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });

/* =================================================================
   ANA MENÜ
   ================================================================= */
const menuEl = $('#menu'), mlist = $('#mlist');
(function buildLogo() {
  const lg = $('#logo');
  lg.innerHTML = '<span class="t1">' + [...'TURBO'].map((c, i) => `<span class="ch" style="--i:${i}">${c}</span>`).join('') + '</span>' +
    '<span class="t2">GP <em>KART</em></span>' +
    '<i class="spark" style="left:2%;top:8%;animation-delay:.2s"></i><i class="spark" style="left:46%;top:-6%;animation-delay:1.1s"></i><i class="spark" style="left:88%;top:30%;animation-delay:1.7s"></i>';
})();
(function buildParade() {
  const p = $('#parade'), d = [9.5, 8.2, 7.4, 10.8, 8.9, 7.9];
  CARS.forEach((c, i) => {
    const e = document.createElement('div');
    e.className = 'pk';
    e.style.cssText = `--d:${d[i % d.length]}s;--dl:${-i * 1.9}s;bottom:${.5 + (i % 2) * 1.35}em;z-index:${i % 2 ? 1 : 2}`;
    e.innerHTML = `<i></i><i></i><i></i><div class="kb">${kartIdx(i, (i + 1) % VEH.length)}</div>`;
    p.appendChild(e);
  });
})();

let menuSig = '';
function itemHTML(it) {
  if (it.id === 'resume') return '<span class="ic">▶</span><span class="lb">DEVAM ET</span><span class="go"><i>›</i><i>›</i><i>›</i></span>';
  if (it.id === 'start') return `<span class="ic">${resumeRace ? '↻' : '▶'}</span><span class="lb">${it.label}</span><span class="go"><i>›</i><i>›</i><i>›</i></span>`;
  if (it.id === 'online') return '<span class="ic">☍</span><span class="lb">ONLINE YARIŞ</span><span class="vl" style="color:var(--c)">RAKİP BUL</span>';
  if (it.id === 'rocket') return '<span class="ic">⚽</span><span class="lb">ARABA FUTBOLU</span><span class="vl" style="color:#ffb23d">YENİ · ONLINE</span>';
  if (it.id === 'lb') return '<span class="ic">♛</span><span class="lb">LİDERLİK TABLOSU</span><span class="vl" style="color:var(--y)">EN HIZLILAR</span>';
  if (it.id === 'friends') return `<span class="ic">☻</span><span class="lb">ARKADAŞLAR</span><span class="vl" style="color:${/İSTEK/.test(it.val) ? '#4ade80' : 'var(--c)'}">${it.val}</span>`;
  if (it.id === 'cups') return `<span class="ic">★</span><span class="lb">KUPALARIM</span><span class="vl" style="color:var(--y)">${it.val}</span>`;
  if (it.id === 'veh') return `<span class="ic">◈</span><span class="lb">ARAÇ</span><span class="vl"><span class="vpv">${kartOf(cars[2])}</span><button class="arr" data-dir="-1" tabindex="-1">◀</button><span style="color:#ffe040;min-width:5.4em;text-align:center">${it.val}</span><button class="arr" data-dir="1" tabindex="-1">▶</button></span>`;
  if (it.id === 'map') return `<span class="ic">⚑</span><span class="lb">PİST</span><span class="vl"><button class="arr" data-dir="-1" tabindex="-1">◀</button><span>${it.val}</span><button class="arr" data-dir="1" tabindex="-1">▶</button></span>`;
  if (it.id === 'diff') {
    const colr = ['#3ddc6a', '#ffe040', '#ff5a4f'][diffIdx] || '#fff';
    return `<span class="ic">☠</span><span class="lb">BOT ZORLUĞU</span><span class="vl"><button class="arr" data-dir="-1" tabindex="-1">◀</button><span style="color:${colr};min-width:5.4em;text-align:center">${it.val}</span><button class="arr" data-dir="1" tabindex="-1">▶</button></span>`;
  }
  if (it.id === 'laps') return `<span class="ic">↺</span><span class="lb">TUR SAYISI</span><span class="seg">${LAP_OPTS.map((n, j) => `<button data-set="${j}" tabindex="-1" class="${n === LAPS ? 'act' : ''}">${n}</button>`).join('')}</span>`;
  if (it.id === 'steer') {
    return `<span class="ic">◀▶</span><span class="lb">DİREKSİYON</span><span class="vl"><button class="arr" data-dir="-1" tabindex="-1">◀</button><span style="color:${steerMode ? '#ff9f2a' : '#5ee0ff'};min-width:5.4em;text-align:center">${it.val}</span><button class="arr" data-dir="1" tabindex="-1">▶</button></span>`;
  }
  if (it.id === 'ctl') {
    const man = ctlMode === 1;
    return `<span class="ic">✥</span><span class="lb">KONTROL</span><span class="vl"><button class="arr" data-dir="-1" tabindex="-1">◀</button><span style="color:${man ? '#ff9f2a' : '#5ee0ff'};min-width:5.4em;text-align:center">${it.val}</span><button class="arr" data-dir="1" tabindex="-1">▶</button></span>`;
  }
  if (it.id === 'help') return `<span class="ic">?</span><span class="lb">KONTROLLER</span><span class="vl">${showHelp ? 'GİZLE ▲' : 'GÖSTER ▼'}</span>`;
  return it.label || '';
}
function renderMenu() {
  const items = menuItems();
  const ids = items.map(i => i.id).join(',');
  if (ids !== menuSig) {
    menuSig = ids;
    mlist.innerHTML = items.map((it, i) =>
      `<button class="mi${it.id === 'resume' || (it.id === 'start' && !resumeRace) ? ' primary' : ''}" data-id="${it.id}" tabindex="-1" style="--i:${i}"></button>`).join('');
  }
  const rows = $$('.mi', mlist);
  items.forEach((it, i) => {
    const r = rows[i]; if (!r) return;
    setHTML(r, itemHTML(it));
    setCls(r, 'sel', i === menuSel);
    setCls(r, 'primary', it.id === 'resume' || (it.id === 'start' && !resumeRace));
    setCls(r, 'feat', it.id === 'rocket');
  });
  setCls($('#mhelp'), 'on', showHelp);
  renderTrackCard();
}
mlist.addEventListener('click', e => {
  const row = e.target.closest('.mi'); if (!row) return;
  const id = row.dataset.id, items = menuItems(), i = items.findIndex(x => x.id === id);
  if (i < 0) return;
  menuSel = i; SFX.tick();
  const a = e.target.closest('[data-dir]'), s = e.target.closest('[data-set]');
  if (a) menuAdjust(+a.dataset.dir);
  else if (s) setOpt(id, +s.dataset.set);
  else menuActivate();
});
mlist.addEventListener('mouseover', e => {
  const row = e.target.closest('.mi'); if (!row) return;
  const i = menuItems().findIndex(x => x.id === row.dataset.id);
  if (i >= 0 && i !== menuSel) { menuSel = i; }
});
function setOpt(id, j) {
  if (id === 'diff') diffIdx = j; else if (id === 'laps') LAPS = LAP_OPTS[j]; else return;
  reset(true); state = 'menu'; resumeRace = false;
  menuSel = Math.max(0, menuItems().findIndex(x => x.id === id)); saveSettings();
}
function setMap(i) {
  selectMap(i); state = 'menu'; resumeRace = false;
  menuSel = Math.max(0, menuItems().findIndex(x => x.id === 'map')); saveSettings();
}

/* ---------- pist kartı ---------- */
function trackSVG(mp, uid) {
  const th = mp.theme, P = mp.points, n = P.length;
  const iso = p => [p[0] - p[1], (p[0] + p[1]) * .5];
  const Q = P.map(iso);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  Q.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
  const VW = 160, VH = 100, pad = 14, sc = Math.min((VW - pad * 2) / (x1 - x0), (VH - pad * 2) / (y1 - y0));
  const ox = (VW - (x1 - x0) * sc) / 2 - x0 * sc, oy = (VH - (y1 - y0) * sc) / 2 - y0 * sc;
  const T = Q.map(q => [q[0] * sc + ox, q[1] * sc + oy]);
  let d = `M${T[0][0].toFixed(1)} ${T[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = T[(i + n - 1) % n], p1 = T[i], p2 = T[(i + 1) % n], p3 = T[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  d += 'Z';
  const g = th.groundBase || '#3a3', a = th.tileA || g, b = th.tileB || g;
  const start = T.reduce((m, q, i) => Math.hypot(P[i][0], P[i][1]) < Math.hypot(P[m][0], P[m][1]) ? i : m, 0);
  return `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice">
    <defs><pattern id="pt${uid}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${a}"/><rect width="4" height="4" fill="${b}"/><rect x="4" y="4" width="4" height="4" fill="${b}"/></pattern></defs>
    <rect width="${VW}" height="${VH}" fill="url(#pt${uid})"/>
    <rect x="${VW * .78}" width="${VW * .22}" height="${VH}" fill="${th.water || '#28c'}" opacity=".85"/>
    <rect x="${VW * .78 - 3}" width="3" height="${VH}" fill="${th.sand || '#ec8'}"/>
    <path d="${d}" fill="none" stroke="${th.roadShadow || '#000'}" stroke-width="10.5" stroke-linejoin="round" transform="translate(0 1.4)"/>
    <path d="${d}" fill="none" stroke="${th.curbOutA || '#fff'}" stroke-width="9.6" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"><animate attributeName="stroke-dashoffset" from="100" to="0" dur="1.1s" fill="freeze"/></path>
    <path d="${d}" fill="none" stroke="${th.curbOutB || '#e72'}" stroke-width="9.6" stroke-linejoin="round" stroke-dasharray="2.2 2.2" opacity=".95"/>
    <path d="${d}" fill="none" stroke="${th.asphalt || '#778'}" stroke-width="7" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width=".8" stroke-dasharray="3 3.5"><animate attributeName="stroke-dashoffset" from="0" to="-13" dur=".8s" repeatCount="indefinite"/></path>
    <g transform="translate(${T[start][0].toFixed(1)} ${T[start][1].toFixed(1)})"><rect x="-1" y="-5" width="2" height="10" fill="#fff"/><rect x="-1" y="-5" width="2" height="2.5" fill="#111"/><rect x="-1" y="0" width="2" height="2.5" fill="#111"/></g>
    <g><rect x="-2.2" y="-2.2" width="4.4" height="4.4" fill="#ff3b30" stroke="#000" stroke-width=".8"/><animateMotion dur="4.5s" repeatCount="indefinite" path="${d}"/></g>
  </svg>`;
}
const tview = $('#tview'), tname = $('#tname'), tsub = $('#tsub'), tmeta = $('#tmeta'), tdots = $('#tdots');
let shownMap = -1, shownLaps = -1, slideSeq = 0;
function renderTrackCard() {
  if (shownMap === mapIdx && shownLaps === LAPS) return;
  const dir = shownMap < 0 ? 1 : ((mapIdx - shownMap + MAPS.length) % MAPS.length > MAPS.length / 2 ? -1 : 1);
  const mapChanged = shownMap !== mapIdx;
  shownMap = mapIdx; shownLaps = LAPS;
  const mp = MAPS[mapIdx];
  if (mapChanged) {
    $$('.slide', tview).forEach(s => s.remove());
    const s = document.createElement('div');
    s.className = 'slide' + (dir < 0 ? ' L' : '');
    s.innerHTML = trackSVG(mp, ++slideSeq) + '<div class="scan"></div>';
    tview.insertBefore(s, tview.firstChild);
    tname.style.animation = 'none'; void tname.offsetWidth; tname.style.animation = 'slideR .45s var(--ease-out) both';
    tsub.style.animation = 'none'; void tsub.offsetWidth; tsub.style.animation = 'slideR .5s .05s var(--ease-out) both';
  }
  tname.textContent = mp.name;
  tsub.textContent = mp.subtitle;
  setTxt($('#tno'), (mapIdx + 1) + '/' + MAPS.length);
  const ramp = /Rampalı/i.test(mp.subtitle || '');
  tmeta.innerHTML = `<span class="tag">ZORLUK ${starsHTML(mp.ai.stars)}</span><span class="tag">↺ ${LAPS} TUR</span>${ramp ? '<span class="tag ramp">⚡ RAMPALI</span>' : ''}`;
  tdots.innerHTML = MAPS.map((m, i) => `<button class="${i === mapIdx ? 'act' : ''}" data-i="${i}" tabindex="-1" aria-label="${m.name}"></button>`).join('');
}
tdots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SFX.tick(); setMap(+b.dataset.i); } });
$('#tPrev').onclick = () => { SFX.tick(); setMap(mapIdx - 1); };
$('#tNext').onclick = () => { SFX.tick(); setMap(mapIdx + 1); };
$('#mSnd').onclick = snd; $('#mFs').onclick = fs;
// kaydırmalı dokunma ile pist değişimi
(() => { let sx = null; tview.addEventListener('pointerdown', e => { sx = e.clientX; });
  tview.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 30) { SFX.tick(); setMap(mapIdx + (dx < 0 ? 1 : -1)); } });
})();

/* =================================================================
   YARIŞ ÖNCESİ EKRANI
   ================================================================= */
const readyEl = $('#ready');
let rShown = '';
function renderReady() {
  const sig = mapIdx + '|' + LAPS;
  if (sig === rShown) return; rShown = sig;
  const mp = MAPS[mapIdx];
  setTxt($('#rName'), mp.name);
  setTxt($('#rSub'), mp.subtitle + ' · ' + LAPS + ' TUR');
  setHTML($('#rStars'), starsHTML(mp.ai.stars));
  $('#rBanner').style.setProperty('--bn', mp.theme.banner || '#ffe040');
  $('#rBanner').style.animation = 'none'; void $('#rBanner').offsetWidth; $('#rBanner').style.animation = '';
}
$('#rStart').onclick = () => { if (state === 'ready') begin(); };
$('#rPrev').onclick = () => { if (state === 'ready') { SFX.tick(); selectMap(mapIdx - 1); saveSettings(); } };
$('#rNext').onclick = () => { if (state === 'ready') { SFX.tick(); selectMap(mapIdx + 1); saveSettings(); } };
$('#rMenu').onclick = () => { SFX.tick(); openMenu(); };

/* =================================================================
   HUD
   ================================================================= */
const hud = $('#hud'), fx = $('#fx');
const E = {
  pos: $('#pos'), lapTxt: $('#lapTxt'), lapFill: $('#lapBar i'), lapSeg: $('#lapSeg'), board: $('#board'),
  time: $('#time'), best: $('#best'), bestRow: $('#bestRow'), alert: $('#alert'),
  drift: $('#drift'), dName: $('#dName'), dLv: $('#dLv'), dBar: $('#dBar'), dFill: $('#dBar i'), dM1: $('#dM1'),
  turbo: $('#turbo'), spd: $('#spd'), gear: $('#gear'), gearB: $('#gear b'),
  gArc: $('#gArc'), gTrack: $('#gTrack'), gRpm: $('#gRpm'), gDot: $('#gDot'), gTicks: $('#gTicks'),
  lines: $('#fx .lines'), glow: $('#fx .glow'), hit: $('#fx .hit'), flash: $('#fx .flash'),
  toast: $('#lapToast'), ovt: $('#ovt'), mm: $('#mm'), mmTag: $('#mmTag')
};
// gösterge geometrisi
const GCX = 62.5, GCY = 60, GR = 44, A0 = 150, SWEEP = 240, GLEN = GR * SWEEP * Math.PI / 180;
const pol = (r, a) => [GCX + r * Math.cos(a * Math.PI / 180), GCY + r * Math.sin(a * Math.PI / 180)];
const arcD = r => { const s = pol(r, A0), e = pol(r, A0 + SWEEP - .01); return `M${s[0].toFixed(2)} ${s[1].toFixed(2)}A${r} ${r} 0 1 1 ${e[0].toFixed(2)} ${e[1].toFixed(2)}`; };
E.gTrack.setAttribute('d', arcD(GR)); E.gArc.setAttribute('d', arcD(GR)); E.gRpm.setAttribute('d', arcD(GR - 8));
E.gArc.style.strokeDasharray = `0 ${GLEN}`;
E.gRpm.style.strokeDasharray = `0 ${GLEN}`;
(() => { let t = ''; for (let i = 0; i <= 8; i++) { const a = A0 + i * SWEEP / 8, p = pol(GR + 6.5, a), q = pol(GR + 3.5, a); t += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/>`; } E.gTicks.innerHTML = t; })();

// sıralama tablosu
let boardBuilt = '';
function buildBoard() {
  const sig = cars.map(c => c.idx + c.body).join();
  if (sig === boardBuilt) return; boardBuilt = sig;
  E.board.innerHTML = cars.map(c => `<div class="row${c.p ? ' me' : ''}" data-i="${c.idx}"><span class="n"></span><span class="chip" style="background:${c.body}"></span><span class="nm">${nameOf(c)}</span><span class="fn"></span></div>`).join('');
}
function buildSeg() {
  const s = 'x' + LAPS; if (E.lapSeg._s === s) return; E.lapSeg._s = s;
  E.lapSeg.innerHTML = '<s></s>'.repeat(LAPS);
}

// minimap
const mmg = E.mm.getContext('2d');
let mmCache = null, mmMap = -1;
function drawMini(pl) {
  if (mmMap !== mapIdx || !mmCache) {
    mmMap = mapIdx;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    S.forEach(p => { const u = p[0] - p[1], v = (p[0] + p[1]) * .5; a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); d = Math.max(d, v); });
    const pad = 16, W2 = 320, H2 = 180, s = Math.min((W2 - pad * 2) / (b - a), (H2 - pad * 2) / (d - c));
    mmCache = { s, ox: (W2 - (b - a) * s) / 2 - a * s, oy: (H2 - (d - c) * s) / 2 - c * s };
    setTxt(E.mmTag, MAPS[mapIdx].name);
  }
  const f = (x, y) => [(x - y) * mmCache.s + mmCache.ox, (x + y) * .5 * mmCache.s + mmCache.oy];
  mmg.clearRect(0, 0, 320, 180);
  mmg.lineJoin = 'round'; mmg.lineCap = 'round';
  const path = () => { mmg.beginPath(); S.forEach((p, i) => { const q = f(p[0], p[1]); i ? mmg.lineTo(q[0], q[1]) : mmg.moveTo(q[0], q[1]); }); mmg.closePath(); };
  path(); mmg.strokeStyle = '#05070f'; mmg.lineWidth = 12; mmg.stroke();
  path(); mmg.strokeStyle = '#8d9bc7'; mmg.lineWidth = 8; mmg.stroke();
  path(); mmg.strokeStyle = '#2b3768'; mmg.lineWidth = 4; mmg.stroke();
  // başlangıç çizgisi
  const sp = f(LP[0], LP[1]); mmg.fillStyle = '#fff'; mmg.fillRect(sp[0] - 2, sp[1] - 7, 4, 14); mmg.fillStyle = '#111'; mmg.fillRect(sp[0] - 2, sp[1] - 7, 4, 4); mmg.fillRect(sp[0] - 2, sp[1] + 1, 4, 4);
  RAMPS.forEach(r => { const q = f(r.x, r.y); mmg.fillStyle = '#ffe040'; mmg.strokeStyle = '#000'; mmg.lineWidth = 1.5; mmg.fillRect(q[0] - 3, q[1] - 3, 6, 6); mmg.strokeRect(q[0] - 3, q[1] - 3, 6, 6); });
  cars.forEach(c => { if (c === pl) return; const q = f(c.x, c.y); mmg.fillStyle = c.body; mmg.strokeStyle = '#000'; mmg.lineWidth = 2; mmg.beginPath(); mmg.arc(q[0], q[1], 4.2, 0, 7); mmg.fill(); mmg.stroke(); });
  const q = f(pl.x, pl.y), pulse = 6 + Math.sin(T * 8) * 1.6;
  mmg.strokeStyle = 'rgba(255,224,64,.85)'; mmg.lineWidth = 2; mmg.beginPath(); mmg.arc(q[0], q[1], pulse + 3, 0, 7); mmg.stroke();
  mmg.fillStyle = pl.body; mmg.strokeStyle = '#000'; mmg.lineWidth = 2.5; mmg.beginPath(); mmg.arc(q[0], q[1], pulse - 1, 0, 7); mmg.fill(); mmg.stroke();
}

// durum takibi
let prevState = '', prevPos = 0, prevLap = -1, prevLs = 0, lastCnt = -1, prevShake = 0, ovtAt = 0, toastTO = 0, posTO = 0;
function toastOvt(txt, cls) {
  const now = performance.now(); if (now - ovtAt < 350) return; ovtAt = now;
  const s = document.createElement('span'); s.className = cls; s.textContent = txt; E.ovt.innerHTML = ''; E.ovt.appendChild(s);
  setTimeout(() => { if (s.parentNode) s.remove(); }, 1500);
}
function showLapToast(lap, lt) {
  const rec = best > 0 && Math.abs(lt - best) < .002;
  E.toast.classList.toggle('rec', rec);
  $('.a', E.toast).textContent = 'TUR ' + (lap - 1) + ' TAMAM';
  $('.b', E.toast).textContent = fmt(lt);
  $('.c', E.toast).textContent = rec ? '★ EN İYİ TUR! ★' : (best > 0 ? '+' + (lt - best).toFixed(2) + ' sn' : '');
  E.toast.classList.add('on'); clearTimeout(toastTO); toastTO = setTimeout(() => E.toast.classList.remove('on'), 2600);
  restart(E.flash, 'go');
}

function updHUD() {
  const pl = cars[2]; if (!pl) return;
  buildBoard(); buildSeg();
  const rk = rank(), pos = rk.indexOf(pl) + 1, racing = state === 'race';

  // sıra
  if (pos !== prevPos) {
    E.pos.innerHTML = pos + '<small>/' + cars.length + '</small>';
    if (prevPos && racing) {
      E.pos.classList.remove('up', 'down'); E.pos.classList.add(pos < prevPos ? 'up' : 'down'); restart(E.pos, 'pop');
      clearTimeout(posTO); posTO = setTimeout(() => E.pos.classList.remove('up', 'down'), 1400);
      toastOvt(pos < prevPos ? '▲ GEÇTİN!' : '▼ GEÇİLDİN', pos < prevPos ? 'good' : 'bad');
    }
    prevPos = pos;
  }
  // sıralama listesi
  rk.forEach((c, i) => {
    const r = E.board.children[c.idx] || $(`.row[data-i="${c.idx}"]`, E.board); if (!r) return;
    if (r._r !== i) { r._r = i; r.style.setProperty('--r', i); setTxt(r.firstChild, String(i + 1)); }
    setTxt(r.lastChild, c.fin ? 'FIN' : '');
  });
  // tur
  const lap = clamp(pl.lap, 1, LAPS);
  setHTML(E.lapTxt, `TUR <b>${lap}</b>/${LAPS}`);
  const frac = pl.fin ? 1 : pl.lap < 1 ? 0 : ((pl.lap - 1) + pl.pp / N) / LAPS;
  E.lapFill.style.width = (clamp(frac, 0, 1) * 100).toFixed(1) + '%';
  if (pl.lap !== prevLap) {
    if (prevLap >= 1 && pl.lap > prevLap && pl.lap > 1 && pl.lap <= LAPS && racing) showLapToast(pl.lap, pl.ls - prevLs);
    prevLap = pl.lap; prevLs = pl.ls;
  }
  // süre
  setTxt(E.time, fmt(state === 'done' ? pl.ft : rt));
  setTxt(E.best, best ? fmt(best) : '--'); setCls(E.bestRow, 'on', !!best);
  // gösterge
  const vv = Math.hypot(pl.v, pl.lat || 0), kmh = Math.round(vv * .6), ratio = clamp(Math.abs(pl.v) / (pl.max * 1.05), 0, 1);
  setTxt(E.spd, String(kmh));
  const boosted = pl.bt > 0;
  const colr = boosted ? '#5ee0ff' : ratio < .6 ? '#3ddc6a' : ratio < .85 ? '#ffe040' : '#ff4030';
  E.gArc.style.strokeDasharray = `${(GLEN * ratio).toFixed(1)} ${GLEN}`; if (E.gArc._k !== colr) { E.gArc._k = colr; E.gArc.style.stroke = colr; }
  E.gRpm.style.strokeDasharray = `${(GLEN * clamp(pl.rpm == null ? .2 : pl.rpm, 0, 1)).toFixed(1)} ${GLEN}`;
  const dp = pol(GR, A0 + SWEEP * ratio); E.gDot.setAttribute('x', (dp[0] - 2.5).toFixed(1)); E.gDot.setAttribute('y', (dp[1] - 2.5).toFixed(1));
  setTxt(E.gearB, String((pl.gear | 0) + 1)); setCls(E.gear, 'shift', pl.shiftT > 0);

  // uyarılar (öncelik sırası)
  let al = '';
  if (racing && pl.d > TW / 2 + 3) al = '<span class="red">PİST DIŞI!</span>';
  else if (racing && pl.air) al = '<span class="yel">HAVADA!</span>';
  else if (racing && pl.jumpT > 0) al = `<span class="cyn">ATLAYIŞ ${Math.round(pl.jumpD * .6)} m</span>`;
  else if (racing && pl.v < -1) al = '<span class="org">GERİ</span>';
  setHTML(E.alert, al);
  // drift / turbo
  const lv = pl.dc >= DL2 ? 2 : pl.dc >= DL1 ? 1 : 0, drifting = racing && pl.dft;
  setCls(E.drift, 'on', !!drifting);
  if (drifting) {
    setTxt(E.dName, lv === 2 ? 'DRİFT · MAX!' : 'DRİFT'); setTxt(E.dLv, 'SEVİYE ' + lv);
    E.dFill.style.width = (clamp(pl.dc / DL2, 0, 1) * 100).toFixed(1) + '%';
    E.dM1.style.left = (DL1 / DL2 * 100) + '%';
    setCls(E.dBar, 'l1', lv === 1); setCls(E.dBar, 'l2', lv === 2); setCls(E.drift, 'l2', lv === 2);
  }
  setCls(E.turbo, 'on', racing && !drifting && boosted);
  // ekran efektleri
  const lines = racing ? clamp((vv - 115) / 120, 0, 1) * .5 + (boosted ? .5 : 0) : 0;
  const lo = lines.toFixed(2); if (E.lines._o !== lo) { E.lines._o = lo; E.lines.style.opacity = lo; }
  const glowOn = racing && (boosted || (drifting && lv > 0));
  setCls(E.glow, 'on', glowOn);
  if (glowOn) { const gc = boosted ? 'rgba(255,160,32,.7)' : lv === 2 ? 'rgba(255,140,30,.7)' : 'rgba(60,160,255,.7)'; if (E.glow._g !== gc) { E.glow._g = gc; E.glow.style.setProperty('--gc', gc); } }
  if (shake > 3 && prevShake <= 3 && racing) restart(E.hit, 'on');
  prevShake = shake;
  drawMini(pl);
}

/* ---------- geri sayım ---------- */
const cntEl = $('#count'), big = $('#bigNum'), lights = $$('#lights i'), ring = $('#ring'), stripe = $('#goStripe');
function updCount() {
  if (state === 'count') {
    const n = Math.min(3, Math.floor(cd) + 1), num = 3 - Math.floor(cd);
    setCls(cntEl, 'on', true); setCls(cntEl, 'go', false);
    lights.forEach((l, i) => { l.className = i < n ? 'r' : ''; });
    if (lastCnt !== num) {
      lastCnt = num; big.className = 'n' + num; big.textContent = num; void big.offsetWidth; big.classList.add('tick');
      restart(ring, 'on');
    }
  } else if (state === 'race' && goT < 1.3) {
    if (lastCnt !== 0) {
      lastCnt = 0; big.className = 'go'; big.textContent = 'GO!'; void big.offsetWidth; big.classList.add('goanim');
      restart(ring, 'on'); restart(stripe, 'on'); restart(E.flash, 'go');
    }
    lights.forEach(l => { l.className = 'g'; });
    setCls(cntEl, 'on', false); setCls(cntEl, 'go', true);
  } else {
    setCls(cntEl, 'on', false); setCls(cntEl, 'go', false);
    if (state !== 'race') lastCnt = -1;
  }
}

/* =================================================================
   SONUÇ EKRANI + PODYUM + KONFETİ
   ================================================================= */
const doneEl = $('#done'), podium = $('#podium'), rlist = $('#rlist');
let doneBuilt = false, doneSig = '';
const recKey = () => (MAPS[mapIdx].id || mapIdx) + '_' + LAPS + '_' + diffIdx;
function loadRec() { try { return JSON.parse(localStorage.getItem('turboGpKartRec') || '{}'); } catch (e) { return {}; } }
function saveRec(o) { try { localStorage.setItem('turboGpKartRec', JSON.stringify(o)); } catch (e) {} }

function buildDone() {
  const pl = cars[2], rk = rank(), pos = rk.indexOf(pl) + 1;
  doneBuilt = true; doneSig = '';
  setTxt($('#dTrack'), MAPS[mapIdx].name + ' · ' + LAPS + ' TUR');
  const dp = $('#dPlace'); dp.className = pos <= 3 ? 'p' + pos : 'px'; dp.innerHTML = pos + '<small>.</small>'; dp.style.animation = 'none'; void dp.offsetWidth; dp.style.animation = '';
  setTxt($('#dMsg'), ['', 'ŞAMPİYON! ★', 'HARİKA YARIŞ!', 'PODYUMDASIN!'][pos] || (pos >= 6 ? 'SON SIRA... REVANŞ?' : 'BİTİRDİN! BİR DAHAKİ SEFERE!'));
  // podyum (2 - 1 - 3)
  podium.innerHTML = [[2, 'p2', .5, .9], [1, 'p1', .2, .6], [3, 'p3', .8, 1.2]].map(([r, cls, kd, bd]) =>
    `<div class="pcol ${cls}" data-r="${r}"><div class="nm" style="--kd:${bd + .9}s"></div><div class="pk2" style="--kd:${bd + .55}s"><div class="kb"></div></div><div class="blk" style="--bd:${bd - .4}s">${r}<div class="tm"></div></div></div>`).join('');
  // rekor
  const key = recKey(), rec = loadRec(), old = rec[key];
  const sRec = $('#sRec'); sRec.classList.add('on');
  if (!old || pl.ft < old - .0005) {
    setTxt($('#sRecL'), old ? 'ESKİ REKOR ' + fmt(old) : 'İLK DERECEN'); setTxt($('#sRecV'), fmt(pl.ft)); setTxt($('#sRecB'), old ? '★ YENİ REKOR!' : '★ KAYDEDİLDİ');
    rec[key] = pl.ft; saveRec(rec);
  } else { setTxt($('#sRecL'), 'PİST REKORU'); setTxt($('#sRecV'), fmt(old)); setTxt($('#sRecB'), '+' + (pl.ft - old).toFixed(2) + ' sn'); $('#sRecB').style.animation = 'none'; }
  if (pos <= 3) startConfetti(pos === 1 ? 1 : .55);
}
function updDone() {
  if (!doneBuilt) buildDone();
  const pl = cars[2], rk = rank();
  const sig = rk.map(c => c.idx + ':' + (c.fin ? c.ft.toFixed(2) : '-')).join();
  setTxt($('#sTime'), fmt(pl.ft)); setTxt($('#sBest'), best ? fmt(best) : '--');
  if (sig === doneSig) return; doneSig = sig;
  // tablo (satırlar yalnız ilk kurulumda animasyonla girer)
  if (!rlist.children.length) rlist.innerHTML = rk.map((c, i) => `<div class="rr" style="--i:${i}"><span class="n"></span><span class="chip"></span><span class="nm"></span><span class="t"></span></div>`).join('');
  rk.forEach((c, i) => {
    const r = rlist.children[i]; if (!r) return;
    setCls(r, 'me', c.p);
    setTxt(r.children[0], (i + 1) + '.'); r.children[1].style.background = c.body; setTxt(r.children[2], nameOf(c));
    const t = r.children[3]; setTxt(t, c.fin ? fmt(c.ft) : 'YARIŞIYOR'); setCls(t, 'wait', !c.fin);
  });
  // podyum
  $$('.pcol', podium).forEach(col => {
    const c = rk[+col.dataset.r - 1]; if (!c) return;
    const kb = $('.kb', col), nm = $('.nm', col), tm = $('.tm', col);
    if (col._i !== c.idx) { col._i = c.idx; kb.innerHTML = kartOf(c); }
    setTxt(nm, nameOf(c)); setCls(nm, 'me', c.p); setTxt(tm, c.fin ? fmt(c.ft) : '...');
  });
}
$('#dAgain').onclick = () => { SFX.tick(); if (window.ONLINE && ONLINE.again()) return; reset(true); begin(); };
$('#dMenu').onclick = () => { SFX.tick(); openMenu(); };

// konfeti
const cf = $('#confetti'), cfg = cf.getContext('2d'); let cfParts = [], cfRun = false, cfT0 = 0, cfAmt = 1;
function sizeConfetti() { const r = devicePixelRatio > 1 ? 1 : 1; cf.width = innerWidth * r; cf.height = innerHeight * r; }
addEventListener('resize', sizeConfetti); sizeConfetti();
const CF_COL = ['#ffe040', '#ff8a1f', '#ff3b30', '#5ee0ff', '#3ddc6a', '#ff4fa3', '#ffffff', '#9b6bff'];
function spawnConfetti(n, burst) {
  for (let i = 0; i < n; i++) {
    const s = 5 + Math.floor(Math.random() * 3) * 2;
    cfParts.push(burst ? { x: innerWidth * (.2 + Math.random() * .6), y: innerHeight * .35, vx: (Math.random() - .5) * 700, vy: -300 - Math.random() * 500, s, c: CF_COL[i % CF_COL.length], ph: Math.random() * 9 }
      : { x: Math.random() * innerWidth, y: -10, vx: (Math.random() - .5) * 60, vy: 80 + Math.random() * 160, s, c: CF_COL[i % CF_COL.length], ph: Math.random() * 9 });
  }
}
function startConfetti(amt) { cfParts = []; cfRun = true; cfT0 = performance.now(); cfAmt = amt; spawnConfetti(Math.round(120 * amt), true); }
let cfLast = 0;
function stepConfetti(now) {
  const dt = Math.min(.05, (now - cfLast) / 1000 || .016); cfLast = now;
  if (!cfRun) return;
  if (now - cfT0 < 7000 && cfParts.length < 260 * cfAmt) spawnConfetti(Math.ceil(2 * cfAmt), false);
  cfg.clearRect(0, 0, cf.width, cf.height);
  cfParts.forEach(p => {
    p.vy += 520 * dt; p.vx *= (1 - .6 * dt); p.vy = Math.min(p.vy, 260 + (p.vy < 0 ? 900 : 0)); p.x += (p.vx + Math.sin(now / 300 + p.ph) * 40) * dt; p.y += p.vy * dt;
    cfg.fillStyle = p.c; cfg.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    cfg.fillStyle = 'rgba(0,0,0,.25)'; cfg.fillRect(Math.round(p.x), Math.round(p.y) + p.s - 2, p.s, 2);
  });
  cfParts = cfParts.filter(p => p.y < innerHeight + 20);
  if (!cfParts.length && now - cfT0 > 7000) { cfRun = false; cfg.clearRect(0, 0, cf.width, cf.height); }
}

/* =================================================================
   ANA DÖNGÜ
   ================================================================= */
function screens() {
  body.dataset.st = state;
  setCls(menuEl, 'on', state === 'menu');
  setCls(readyEl, 'on', state === 'ready');
  setCls(doneEl, 'on', state === 'done');
  setCls(hud, 'on', state === 'ready' || state === 'count' || state === 'race' || (state === 'menu' && resumeRace));
  if (state !== 'done') { doneBuilt = false; if (cfRun) { cfRun = false; cfg.clearRect(0, 0, cf.width, cf.height); } }
  if (state === 'ready') { prevPos = 0; prevLap = -1; prevLs = 0; }
}
let hudT = 0;   // telefonda HUD ~15 kez/sn güncellenir (her karede değil): oyun daha akıcı çalışır
function frame(now) {
  const changed = state !== prevState;
  if (changed) { screens(); prevState = state; hudT = 0; }
  if (state === 'menu') renderMenu();
  if (state === 'ready') renderReady();
  if (state === 'done') updDone();
  const hudGap = document.documentElement.classList.contains('touch') ? 66 : 0;
  if (now - hudT >= hudGap) {
    hudT = now;
    if (cars.length && state !== 'menu' && state !== 'done') updHUD();
    else if (state === 'menu' && resumeRace && cars.length) updHUD();
  }
  updCount();
  updSndBtns();
  stepConfetti(now);
  requestAnimationFrame(frame);
}
$('#bMenu').onclick = () => { SFX.tick(); if (window.ONLINE && ONLINE.active && state !== 'done') { ONLINE.askLeave(); return; } openMenu(); };
$('#bSnd').onclick = snd;
$$('#pad button').forEach(b => b.addEventListener('contextmenu', e => e.preventDefault()));
screens(); prevState = state;
requestAnimationFrame(frame);
})();
