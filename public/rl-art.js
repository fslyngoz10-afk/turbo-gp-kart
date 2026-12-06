/* ============================================================
   ARABA FUTBOLU — görsel motor (stadyum, araçlar, top, efektler)
   Fizikle ilgisi yoktur; yalnızca çizim yapar. Tüm sprite'lar kod ile
   üretilir: yüksek çözünürlükte vektör çizilir, sonra piksel sanatına
   indirgenir (renk kuantizasyonu + 1px dış çizgi).
   ============================================================ */
(function (root) {
'use strict';
const TAU = Math.PI * 2;

/* ---------- yardımcılar ---------- */
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const hash = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177 | 0; return ((h ^ (h >> 16)) >>> 0) / 4294967295; };
const hex = c => { c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; };
const rgba = (r, g, b, a) => a === undefined ? `rgb(${r | 0},${g | 0},${b | 0})` : `rgba(${r | 0},${g | 0},${b | 0},${a})`;
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return rgba(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

/* Yüksek çözünürlüklü çizimi piksel sanatına çevirir (kutu süzgeci + kuantizasyon). */
function pixelize(hi, hr, w, h, step) {
  step = step || 14;
  const src = hi.getContext('2d').getImageData(0, 0, w * hr, h * hr).data;
  const [out, ox] = mk(w, h), img = ox.createImageData(w, h), d = img.data, W2 = w * hr, n = hr * hr;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let v = 0; v < hr; v++) for (let u = 0; u < hr; u++) {
      const k = ((j * hr + v) * W2 + (i * hr + u)) * 4, al = src[k + 3];
      r += src[k] * al; g += src[k + 1] * al; b += src[k + 2] * al; a += al;
    }
    if (a / n < 120) continue;
    const o = (j * w + i) * 4, q = v => clamp(Math.round(v / step) * step, 0, 255);
    d[o] = q(r / a); d[o + 1] = q(g / a); d[o + 2] = q(b / a); d[o + 3] = 255;
  }
  ox.putImageData(img, 0, 0);
  return out;
}
/* 1px koyu dış çizgi (4 komşuluk) */
function outline(c, col) {
  const w = c.width, h = c.height, x = c.getContext('2d'), img = x.getImageData(0, 0, w, h), d = img.data, rc = hex(col);
  const solid = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 200;
  const add = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (solid(i, j)) continue;
    if (solid(i - 1, j) || solid(i + 1, j) || solid(i, j - 1) || solid(i, j + 1)) add.push((j * w + i) * 4);
  }
  for (const o of add) { d[o] = rc[0]; d[o + 1] = rc[1]; d[o + 2] = rc[2]; d[o + 3] = 255; }
  x.putImageData(img, 0, 0);
  return c;
}
const polyPath = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };

/* ---------- takım paletleri ---------- */
const PAL = [
  { main: '#2f7bff', main2: '#2458d6', dark: '#122a7a', light: '#9fd0ff', glass: ['#e2f7ff', '#7cc4ee', '#245aa0'], neon: '#3a8bff', glow: [58, 139, 255],
    flame: ['#7a5cff', '#b69cff', '#5ee0ff', '#ffffff'], name: 'MAVİ' },
  { main: '#ff8a1c', main2: '#e06a00', dark: '#8a3a00', light: '#ffd890', glass: ['#fff2da', '#ffcf8a', '#a8581c'], neon: '#ffa62b', glow: [255, 166, 43],
    flame: ['#ff7a1a', '#ffd23a', '#ff4d2a', '#ffffff'], name: 'TURUNCU' }
];
/* araç gövdeleri (sprite 36x18, yüze sağa bakar). Her slot kendi modelini kullanır. */
const STY = [
  { n: 'wedge', accent: '#ffffff',
    body: [[1.2, 14.4], [0.9, 10.2], [2.6, 8.6], [9.5, 8.0], [13.2, 4.0], [21.6, 3.6], [26.6, 7.6], [34.4, 9.2], [35.4, 11.2], [35.0, 14.4]],
    win: [[14.0, 4.8], [21.2, 4.5], [24.6, 7.4], [11.4, 7.4]], pillar: 17.6, doors: [11.2, 24.2], spoiler: 'wing' },
  { n: 'coupe', accent: '#ffe040',
    body: [[1.4, 14.4], [1.0, 9.6], [5.0, 8.2], [8.6, 4.8], [18.4, 3.4], [22.6, 4.6], [27.4, 8.0], [34.8, 9.0], [35.6, 11.4], [35.0, 14.4]],
    win: [[9.8, 5.7], [18.0, 4.3], [22.0, 5.4], [25.6, 7.6], [9.0, 7.6]], pillar: 15.2, doors: [9.6, 24.6], spoiler: 'lip' },
  { n: 'hatch', accent: '#5ee0ff',
    body: [[1.6, 14.4], [1.2, 6.8], [3.0, 4.6], [19.0, 4.0], [23.0, 4.8], [27.0, 8.2], [34.2, 9.8], [35.4, 12.0], [35.0, 14.4]],
    win: [[4.2, 5.5], [18.6, 5.1], [22.2, 5.7], [25.4, 7.8], [3.8, 7.8]], pillar: 12.0, doors: [10.4, 24.0], spoiler: 'rack' },
  { n: 'muscle', accent: '#ff4fa0',
    body: [[1.2, 14.4], [1.0, 10.4], [3.6, 9.0], [10.0, 8.4], [12.4, 5.6], [22.8, 5.2], [27.4, 8.2], [35.0, 9.4], [35.8, 11.8], [35.2, 14.4]],
    win: [[13.2, 6.3], [22.4, 6.0], [25.8, 8.0], [11.6, 8.0]], pillar: 17.8, doors: [11.6, 24.4], spoiler: 'big' }
];
const WHEELS = [[9.0, 13.2], [27.2, 13.2]];

function create(cfg) {
  const W = cfg.W, PS = cfg.PS, OX = cfg.OX, VW = cfg.VW, VH = cfg.VH;
  const X = x => Math.round((x + OX) / PS), Y = y => Math.round(y / PS);
  const FLY = Y(W.FLOOR), CEILY = Y(W.CEIL), MTY = Y(W.MT), LX = X(0), RX = X(W.W), GD = Math.round(W.GOAL_D / PS);
  const CR = Math.round(W.CORNER / PS);
  const HALO = (() => {                         // yumuşak ışık sprite'ı
    const [c, g] = mk(96, 96); g.imageSmoothingEnabled = true;
    const gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 96, 96); return c;
  })();
  const tinted = (col) => { const [c, g] = mk(96, 96); g.drawImage(HALO, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 96, 96); return c; };
  const HALOS = { w: tinted('#fff4d0'), b: tinted('#3a8bff'), o: tinted('#ffa62b'), y: tinted('#ffd23a') };

  /* ================= ARAÇ SPRITE'LARI ================= */
  function carBody(si, ti) {
    const P = PAL[ti], S = STY[si], hr = 8, w = 36, h = 18;
    const [hi, g] = mk(w * hr, h * hr); g.imageSmoothingEnabled = true; g.scale(hr, hr);
    const gr = g.createLinearGradient(0, 3, 0, 15);
    gr.addColorStop(0, P.light); gr.addColorStop(.22, P.main); gr.addColorStop(.7, P.main2); gr.addColorStop(1, P.dark);
    polyPath(g, S.body); g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    g.fillStyle = 'rgba(0,0,16,.30)'; g.fillRect(0, 12.1, w, 4);                // alt gölge
    g.fillStyle = '#0d1226'; g.fillRect(0, 13.5, w, 1.6);                         // eşik
    g.fillStyle = S.accent; g.beginPath(); g.moveTo(2.5, 10.6); g.lineTo(34.6, 10.0); g.lineTo(35.2, 11.0); g.lineTo(2.5, 11.7); g.closePath(); g.fill();   // şerit
    g.fillStyle = 'rgba(0,0,16,.35)'; g.fillRect(2.5, 11.7, 32, .5);
    g.strokeStyle = 'rgba(8,10,24,.8)'; g.lineWidth = .35;                          // kapı çizgileri
    for (const dx of S.doors) { g.beginPath(); g.moveTo(dx, 8.3); g.lineTo(dx - .4, 13.4); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(S.doors[0] + 1.2, 9.0, 1.6, .5); g.fillRect(S.doors[1] + 1.2, 9.2, 1.6, .5);   // kulplar
    g.fillStyle = S.accent;                                                         // şimşek amblemi
    g.beginPath(); g.moveTo(17.3, 11.9); g.lineTo(19.8, 11.9); g.lineTo(18.6, 13.0); g.lineTo(20.2, 13.0); g.lineTo(17.3, 15.2); g.lineTo(18.1, 13.4); g.lineTo(16.6, 13.4); g.closePath(); g.globalAlpha = .0; g.fill(); g.globalAlpha = 1;
    // omuz ışığı
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .55; g.beginPath();
    const tp = S.body.slice(2, S.body.length - 2); tp.forEach((p, i) => i ? g.lineTo(p[0] + .2, p[1] + .55) : g.moveTo(p[0] + .2, p[1] + .55)); g.stroke();
    g.fillStyle = '#05070f';                                                        // tekerlek yuvaları
    for (const [wx, wy] of WHEELS) { g.beginPath(); g.arc(wx, wy, 5.15, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(2, 9.4, 30, .5);              // kaput/bagaj parlaması
    g.restore();
    // cam
    const gl = g.createLinearGradient(12, 4, 22, 8);
    gl.addColorStop(0, P.glass[0]); gl.addColorStop(.5, P.glass[1]); gl.addColorStop(1, P.glass[2]);
    polyPath(g, S.win); g.fillStyle = gl; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = .7; g.beginPath(); g.moveTo(S.win[0][0] + 2.2, S.win[0][1] + .3); g.lineTo(S.win[0][0] + 0.2, S.win[2] ? S.win[S.win.length - 1][1] - .2 : 7); g.stroke();
    g.strokeStyle = '#080b18'; g.lineWidth = .5; polyPath(g, S.win); g.stroke();
    g.beginPath(); g.moveTo(S.pillar, S.win[0][1] + .2); g.lineTo(S.pillar - .5, 7.4); g.stroke();
    // ışıklar
    g.fillStyle = '#fffbd6'; g.fillRect(33.4, 9.7, 2.0, 1.5);
    g.fillStyle = '#ffb347'; g.fillRect(33.4, 11.2, 2.0, .6);
    g.fillStyle = '#ff2e2e'; g.fillRect(0.9, 10.3, 1.5, 1.9);
    g.fillStyle = '#ff9a9a'; g.fillRect(1.1, 10.4, .7, .6);
    // ön tampon / spoyler
    g.fillStyle = '#0d1226'; g.fillRect(31.6, 13.2, 4.2, 1.2);
    g.fillStyle = '#9aa3bf'; g.fillRect(.8, 13.0, 1.6, .8);   // egzoz
    const sp = S.spoiler;
    if (sp === 'wing' || sp === 'big') {
      const wy = sp === 'big' ? 2.2 : 3.4, lw = sp === 'big' ? 7 : 6;
      g.fillStyle = '#0d1226'; g.fillRect(2.4, wy + 1, .9, 8.8 - wy - 1); g.fillRect(lw - 1.6, wy + 1, .9, 8.8 - wy - 1);
      g.fillStyle = P.dark; g.fillRect(.0, wy, lw + 1, 1.5);
      g.fillStyle = S.accent; g.fillRect(.0, wy, lw + 1, .6);
      g.fillStyle = P.main; g.fillRect(.0, wy - .6, 1, 2.4);
    } else if (sp === 'lip') {
      g.fillStyle = P.dark; g.fillRect(.6, 7.4, 4.6, 1.2); g.fillStyle = S.accent; g.fillRect(.6, 7.4, 4.6, .5);
    } else if (sp === 'rack') {
      g.fillStyle = '#0d1226'; g.fillRect(5.0, 3.3, 12, .6); g.fillRect(5.6, 3.8, .5, 1.1); g.fillRect(16, 3.8, .5, 1.1);
      g.fillStyle = S.accent; g.fillRect(8.4, 2.7, 5, .6);   // tavan lambası
    }
    return outline(pixelize(hi, hr, w, h, 12), '#070a16');
  }
  function wheelFrame(k, n) {
    const hr = 8, S = 10, [hi, g] = mk(S * hr, S * hr); g.imageSmoothingEnabled = true; g.scale(hr, hr);
    g.translate(5, 5);
    g.fillStyle = '#0a0c14'; g.beginPath(); g.arc(0, 0, 4.4, 0, TAU); g.fill();
    g.fillStyle = '#1b2030'; g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill();
    const gr = g.createRadialGradient(-.8, -.8, .2, 0, 0, 3.1); gr.addColorStop(0, '#f4f7ff'); gr.addColorStop(.6, '#aab3cf'); gr.addColorStop(1, '#5f6a8c');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 3.0, 0, TAU); g.fill();
    g.strokeStyle = '#2a3150'; g.lineWidth = 1.05; g.lineCap = 'butt';
    const a0 = k / n * (TAU / 5);
    for (let i = 0; i < 5; i++) { const a = a0 + i * TAU / 5; g.beginPath(); g.moveTo(Math.cos(a) * .8, Math.sin(a) * .8); g.lineTo(Math.cos(a) * 3.0, Math.sin(a) * 3.0); g.stroke(); }
    g.fillStyle = '#e8ecff'; g.beginPath(); g.arc(0, 0, .85, 0, TAU); g.fill();
    g.fillStyle = '#ffe040'; g.fillRect(-.3, -.3, .6, .6);
    return outline(pixelize(hi, hr, S, S, 14), '#070a16');
  }
  const BODY = STY.map((s, si) => PAL.map((p, ti) => carBody(si, ti)));
  const WHEEL = Array.from({ length: 8 }, (_, k) => wheelFrame(k, 8));
  const GLOW = PAL.map(p => { const [c, g] = mk(64, 20); g.imageSmoothingEnabled = true; const gr = g.createRadialGradient(32, 10, 0, 32, 10, 32); gr.addColorStop(0, rgba(p.glow[0], p.glow[1], p.glow[2], .65)); gr.addColorStop(1, rgba(p.glow[0], p.glow[1], p.glow[2], 0)); g.setTransform(1, 0, 0, .31, 0, 0); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; });

  /* ================= TOP ================= */
  const BALL = (() => {
    const hr = 8, S = 34, [hi, g] = mk(S * hr, S * hr); g.imageSmoothingEnabled = true; g.scale(hr, hr);
    const cx = 17, cy = 17, R = 15;
    const sg = g.createRadialGradient(cx - 5, cy - 6, 1, cx, cy, R); sg.addColorStop(0, '#ffffff'); sg.addColorStop(.55, '#e6eaf5'); sg.addColorStop(1, '#8d96b6');
    g.fillStyle = sg; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
    const pent = (px, py, r, rot, sx, sy) => { g.save(); g.translate(px, py); g.rotate(rot); g.scale(sx, sy); g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#161a2e'; g.fill(); g.restore(); };
    g.strokeStyle = '#9aa3c0'; g.lineWidth = .55;
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; g.beginPath(); g.moveTo(cx + Math.cos(a) * 4.4, cy + Math.sin(a) * 4.4); g.lineTo(cx + Math.cos(a) * 9.6, cy + Math.sin(a) * 9.6); g.stroke(); }
    pent(cx, cy, 4.6, 0, 1, 1);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + TAU / 10 + i * TAU / 5, d = 12.6; pent(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4.2, a + Math.PI / 2, .85, .55); }
    const sh = g.createRadialGradient(cx - 6, cy - 7, 3, cx + 2, cy + 3, R + 2); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.6, 'rgba(10,16,50,0)'); sh.addColorStop(1, 'rgba(10,16,50,.55)');
    g.fillStyle = sh; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(cx - 5.2, cy - 6.4, 2.6, 1.5, -.7, 0, TAU); g.fill();
    g.restore();
    return outline(pixelize(hi, hr, S, S, 12), '#070a16');
  })();

  /* ================= STADYUM (bir kez çizilir) ================= */
  const ADS = [['TURBO LİG', '#ffffff', '#1d4fd0'], ['NİTRO-X', '#111', '#ffd23a'], ['KARTÇI', '#fff', '#c8321e'], ['BOOST KOLA', '#fff', '#168a4a'], ['MEGA SİGORTA', '#fff', '#6a2fc4'], ['TURBO LİG', '#fff', '#e06a00'], ['ÇELİK LASTİK', '#111', '#34d0e8'], ['GOL! TV', '#fff', '#222a5a']];
  let adTex = null, adPeriod = 0;
  function buildAds() {
    const [c, g] = mk(1400, 14); g.imageSmoothingEnabled = false; g.textBaseline = 'middle'; g.font = 'bold 8px "Press Start 2P", ui-monospace, monospace';
    let x = 0, i = 0;
    while (x < 1400 - 20) {
      const [t, fg, bg] = ADS[i % ADS.length], w = Math.ceil(g.measureText(t).width) + 14;
      rect(g, x, 0, w, 14, bg); rect(g, x, 0, w, 2, 'rgba(255,255,255,.28)'); rect(g, x, 12, w, 2, 'rgba(0,0,0,.35)'); rect(g, x + w - 1, 0, 1, 14, '#05070f');
      g.fillStyle = fg; g.fillText(t, x + 7, 8); x += w; i++;
    }
    adPeriod = x; adTex = c;
  }

  const AISLE_X = []; for (let x = 62; x < VW - 20; x += 118) AISLE_X.push(x);
  const nearAisle = (x, pw) => AISLE_X.some(a => x + pw > a - 5 && x < a + 5);
  function stairs(g, y0, rows, rowH) {
    for (const a of AISLE_X) {
      rect(g, a - 4, y0, 9, rows * rowH, '#0a0f26');
      for (let r = 0; r < rows; r++) { rect(g, a - 4, y0 + r * rowH + rowH - 2, 9, 1, '#3a4a8a'); rect(g, a - 4, y0 + r * rowH + rowH - 1, 9, 1, '#05070f'); }
      rect(g, a - 4, y0, 1, rows * rowH, '#5a6aa8'); rect(g, a + 4, y0, 1, rows * rowH, '#5a6aa8');
    }
  }
  function vomitories(g, y1) {
    AISLE_X.forEach((a, i) => {
      if (i & 1) return; const y = y1 - 17;
      rect(g, a - 8, y - 3, 17, 20, '#05070f'); rect(g, a - 6, y, 13, 17, '#02030a');
      const gr = g.createLinearGradient(0, y, 0, y + 17); gr.addColorStop(0, 'rgba(255,190,90,.55)'); gr.addColorStop(1, 'rgba(255,190,90,.05)'); g.fillStyle = gr; g.fillRect(a - 5, y + 1, 11, 16);
      rect(g, a - 6, y, 13, 1, '#3a4a8a'); rect(g, a - 4, y - 7, 9, 4, '#0a3a1c'); rect(g, a - 3, y - 6, 7, 2, '#25d366'); rect(g, a - 1, y - 6, 3, 2, '#eafff1');
    });
  }
  function banners(g, y0) {
    for (const x of [140, 330, 560, 750]) {
      const u = x / VW, cols = u < .36 ? ['#3a8bff', '#173a8f'] : u > .64 ? ['#ffa62b', '#8a4400'] : ['#8a5be0', '#35216b'];
      rect(g, x - 8, y0, 16, 1, '#20285a'); rect(g, x - 7, y0 + 1, 14, 32, cols[1]);
      const gr = g.createLinearGradient(x - 7, 0, x + 7, 0); gr.addColorStop(0, cols[0]); gr.addColorStop(.5, cols[1]); gr.addColorStop(1, cols[0]); g.fillStyle = gr; g.fillRect(x - 7, y0 + 1, 14, 32);
      rect(g, x - 7, y0 + 33, 14, 3, '#ffe27a'); rect(g, x - 7, y0 + 14, 14, 1, 'rgba(255,255,255,.5)');
      g.fillStyle = '#fff'; g.fillRect(x - 1, y0 + 5, 3, 7); g.fillRect(x - 3, y0 + 7, 7, 3); rect(g, x - 7, y0 + 1, 1, 32, 'rgba(255,255,255,.25)');
    }
  }
  function crowd(g, y0, rows, rowH, pw, seed, headS) {
    for (let r = 0; r < rows; r++) {
      const y = y0 + r * rowH;
      rect(g, 0, y + rowH - 2, VW, 2, '#0a0f24'); rect(g, 0, y + rowH - 2, VW, 1, '#18214a');
      for (let x = 3; x < VW - 3; x += pw) {
        if (nearAisle(x, pw)) continue;
        const u = x / VW, rr = hash(x, y + seed), r2 = hash(y, x * 3 + seed), r3 = hash(x * 7, y * 5 + seed);
        let shirt;
        if (u < .36) shirt = ['#2c5fd6', '#3a7bff', '#1d3f9a', '#6aa6ff', '#e8ecff', '#1c2e6e'][(rr * 6) | 0];
        else if (u > .64) shirt = ['#e0731a', '#ff9a1f', '#a4500a', '#ffc46a', '#fff1d6', '#6a3208'][(rr * 6) | 0];
        else shirt = ['#5d3aa8', '#8a5be0', '#3b2e6b', '#b9a2f0', '#cfd5ee', '#2a2450'][(rr * 6) | 0];
        if (r3 < .09) { rect(g, x, y + rowH - 4, pw - 1, 2, '#1a2247'); continue; }            // boş koltuk
        const skin = ['#f2c6a0', '#d9a273', '#a8704a', '#70482c', '#f7d7b8'][(r2 * 5) | 0];
        const hairC = ['#1a110a', '#4a2c14', '#c8a040', '#9a2a1c', '#d8d8e0', '#0b0b14'][(hash(x, y) * 6) | 0];
        const bh = rowH - 3, up = r3 > .93;
        rect(g, x, y + rowH - 2 - bh + headS, pw - 1, bh - headS, shirt);                       // gövde
        rect(g, x, y + rowH - 2 - bh + headS, pw - 1, 1, mix(shirt, '#ffffff', .25));           // omuz ışığı
        const hx = x + ((pw - 1 - headS) >> 1), hy = y + rowH - 2 - bh;
        rect(g, hx, hy, headS, headS, skin); rect(g, hx, hy, headS, 1, hairC);
        if (up) { rect(g, x - 1, hy - 1, 1, 3, skin); rect(g, x + pw - 1, hy - 1, 1, 3, skin); } // kollar havada
        if (r3 > .84 && r3 < .9) rect(g, hx - 1, hy - 1, headS + 2, 1, shirt);                  // şapka
      }
    }
  }
  function shade(g, y0, y1, a0, a1, col) {
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, rgba(col[0], col[1], col[2], a0)); gr.addColorStop(1, rgba(col[0], col[1], col[2], a1));
    g.fillStyle = gr; g.fillRect(0, y0, VW, y1 - y0);
  }
  function roof(g) {
    const gr = g.createLinearGradient(0, 0, 0, 18); gr.addColorStop(0, '#04060e'); gr.addColorStop(1, '#141c3c'); g.fillStyle = gr; g.fillRect(0, 0, VW, 18);
    g.strokeStyle = '#27346a'; g.lineWidth = 1; g.beginPath();
    for (let x = 0; x < VW; x += 12) { g.moveTo(x + .5, 3); g.lineTo(x + 6.5, 13); g.lineTo(x + 12.5, 3); }
    g.stroke();
    rect(g, 0, 2, VW, 1, '#31417c'); rect(g, 0, 13, VW, 1, '#1c2650'); rect(g, 0, 14, VW, 4, '#080c1e'); rect(g, 0, 18, VW, 1, '#232f62');
    for (let x = 6; x < VW; x += 24) rect(g, x, 15, 2, 1, hash(x, 3) > .5 ? '#ffd23a' : '#5ee0ff');
  }
  function suites(g, y0, y1) {
    rect(g, 0, y0, VW, y1 - y0, '#070b1c'); rect(g, 0, y0, VW, 1, '#2a386f'); rect(g, 0, y1 - 1, VW, 1, '#2a386f');
    for (let x = 4; x < VW - 20; x += 22) {
      const wg = g.createLinearGradient(0, y0 + 3, 0, y1 - 3); wg.addColorStop(0, '#ffcf7a'); wg.addColorStop(1, '#a8661e');
      g.fillStyle = wg; g.fillRect(x, y0 + 4, 18, y1 - y0 - 8);
      rect(g, x, y0 + 4, 18, 1, 'rgba(255,255,255,.45)');
      for (let p = 0; p < 3; p++) { if (hash(x, p + 9) < .35) continue; const px = x + 2 + p * 6; rect(g, px, y1 - 10, 4, 5, '#2a1608'); rect(g, px + 1, y1 - 12, 2, 2, '#3a1d0a'); }
      rect(g, x + 8, y0 + 4, 1, y1 - y0 - 8, '#4a2a0c'); rect(g, x - 1, y0 + 3, 20, 1, '#0c1226');
    }
  }
  function floodRig(g, x, y) {
    rect(g, x - 1, 0, 2, y, '#1d2650'); rect(g, x - 14, y, 28, 9, '#0b1024'); rect(g, x - 14, y, 28, 1, '#38488a'); rect(g, x - 14, y + 8, 28, 1, '#05070f');
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { rect(g, x - 12 + i * 6.5, y + 1.5 + j * 3.6, 5, 3, '#fff7d0'); rect(g, x - 12 + i * 6.5, y + 1.5 + j * 3.6, 5, 1, '#ffffff'); }
  }
  function lightCones(g, xs) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const x of xs) {
      const gr = g.createLinearGradient(0, 18, 0, 250); gr.addColorStop(0, 'rgba(255,240,200,.11)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - 10, 18); g.lineTo(x + 10, 18); g.lineTo(x + 90, 250); g.lineTo(x - 90, 250); g.closePath(); g.fill();
      g.drawImage(HALOS.w, x - 40, -22, 80, 80);
    }
    g.restore();
  }
  function wallArea(g, y0) {
    const gr = g.createLinearGradient(0, y0, 0, FLY); gr.addColorStop(0, '#101b42'); gr.addColorStop(.6, '#0a1230'); gr.addColorStop(1, '#060a1c'); g.fillStyle = gr; g.fillRect(0, y0, VW, FLY - y0);
    for (let x = 0; x < VW; x += 40) { rect(g, x, y0, 1, FLY - y0, '#05081a'); rect(g, x + 1, y0, 1, FLY - y0, 'rgba(90,120,220,.18)'); }
    for (let y = y0 + 22; y < FLY - 14; y += 26) { rect(g, 0, y, VW, 1, 'rgba(5,8,26,.8)'); rect(g, 0, y + 1, VW, 1, 'rgba(90,120,220,.10)'); }
    g.save(); g.globalCompositeOperation = 'lighter';                                // cam yansımaları
    for (let x = -60; x < VW; x += 150) { g.fillStyle = 'rgba(120,160,255,.035)'; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 38, y0); g.lineTo(x + 8, FLY); g.lineTo(x - 30, FLY); g.closePath(); g.fill(); }
    g.restore();
    // paneller: altta hexagon desen
    for (let y = FLY - 52; y < FLY - 8; y += 6) for (let x = (y / 6 & 1) * 5; x < VW; x += 10) { rect(g, x, y, 4, 1, 'rgba(70,100,210,.16)'); }
    // takım neon şeritleri
    for (let i = 0; i < VW; i++) {
      const u = (i - LX) / (RX - LX), cl = clamp(u, 0, 1), s = clamp((cl - .42) / .16, 0, 1);
      const r = 60 + (255 - 60) * s, gg = 140 + (166 - 140) * s, b = 255 + (43 - 255) * s;
      rect(g, i, FLY - 18, 1, 2, rgba(r, gg, b)); rect(g, i, FLY - 20, 1, 2, rgba(r, gg, b, .25)); rect(g, i, FLY - 16, 1, 3, rgba(r * .5, gg * .5, b * .5, .5));
    }
    // merkez amblem
    const cx = Math.round(VW / 2), cy = Math.round(y0 + (FLY - y0) * .42);
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(HALOS.w, cx - 40, cy - 40, 80, 80); g.restore();
    for (let a = 0; a < 360; a += 3) { const t = a / 57.3; rect(g, Math.round(cx + Math.cos(t) * 21), Math.round(cy + Math.sin(t) * 21), 2, 2, '#c8a030'); rect(g, Math.round(cx + Math.cos(t) * 18), Math.round(cy + Math.sin(t) * 18), 1, 1, '#ffe27a'); }
    g.fillStyle = '#0a1230'; g.beginPath(); g.arc(cx, cy, 17, 0, TAU); g.fill();
    for (let j = -16; j <= 16; j++) for (let i = -16; i <= 16; i++) { const d = Math.hypot(i, j); if (d < 16.5 && d > 15) rect(g, cx + i, cy + j, 1, 1, i < 0 ? '#3a8bff' : '#ffa62b'); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy + 1, 7, 0, TAU); g.fill();       // top
    g.fillStyle = '#161a2e'; for (const [ox, oy] of [[0, 1, 2.6], [-4.5, -2], [4.5, -2], [-3, 5], [3, 5]]) { g.beginPath(); g.arc(cx + ox, cy + oy + (ox === 0 ? 0 : 1), ox === 0 ? 2.5 : 1.6, 0, TAU); g.fill(); }
    g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(cx + 2, cy - 14); g.lineTo(cx - 5, cy - 2); g.lineTo(cx - 1, cy - 2); g.lineTo(cx - 3, cy + 8); g.lineTo(cx + 5, cy - 5); g.lineTo(cx + 1, cy - 5); g.closePath(); g.fill();
  }
  function ceilingBeam(g) {
    rect(g, 0, CEILY - 5, VW, 5, '#0a1028'); rect(g, 0, CEILY - 5, VW, 1, '#3a4a8a'); rect(g, 0, CEILY, VW, 1, '#05070f');
    for (let x = 4; x < VW; x += 10) rect(g, x, CEILY - 3, 4, 1, (x / 10 & 1) ? '#5ee0ff' : '#2a3a78');
  }
  function sideWalls(g) {
    for (const left of [true, false]) {
      const x0 = left ? LX - 8 : RX, col = left ? '#3a8bff' : '#ffa62b';
      rect(g, x0, CEILY, 8, MTY - CEILY, '#0c1330');
      rect(g, left ? LX - 1 : RX, CEILY, 1, MTY - CEILY, col);
      rect(g, left ? LX - 2 : RX + 1, CEILY, 1, MTY - CEILY, rgba(...hex(col), .35));
      for (let y = CEILY + 6; y < MTY; y += 10) { rect(g, x0 + 1, y, 6, 1, '#1d2a5a'); rect(g, x0 + 1, y + 1, 6, 1, '#05081a'); }
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(left ? LX : LX, 0, left ? LX + 24 : RX - 24, 0);
      g.fillStyle = col; g.globalAlpha = .12; g.fillRect(left ? LX : RX - 14, CEILY, 14, MTY - CEILY); g.restore();
    }
  }
  function corners(g) {
    for (const left of [true, false]) {
      const cx = left ? X(W.CORNER) : X(W.W - W.CORNER), cy = Y(W.CEIL + W.CORNER), col = left ? '#3a8bff' : '#ffa62b', c1 = hex(col);
      const x0 = left ? LX - 8 : cx, x1 = left ? cx : RX + 8;
      for (let y = CEILY - 5; y <= cy; y++) for (let x = x0; x <= x1; x++) {
        if (left ? x >= cx : x <= cx) { if (y > cy) continue; }
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d <= CR - 14) continue;
        if (d > CR) {                                              // dış blok: panel dokusu
          const ang = Math.atan2(dy, dx), arc = Math.floor((d - CR) / 6), seam = Math.abs(((ang * 24 / Math.PI) % 1)) < .06;
          let c = '#0a1030'; if ((d - CR) % 6 < 1) c = '#18224e'; if (seam) c = '#05081a';
          if (hash(x, y) < .02) c = '#27346a';
          rect(g, x, y, 1, 1, c);
        } else if (d > CR - 1.5) rect(g, x, y, 1, 1, col);
        else if (d > CR - 3.5) rect(g, x, y, 1, 1, rgba(c1[0], c1[1], c1[2], .55));
        else if (d > CR - 5) rect(g, x, y, 1, 1, rgba(c1[0] * .4, c1[1] * .4, c1[2] * .4, .7));
        else { const a = .22 * (1 - (CR - d - 5) / 9); if (a > 0) { g.fillStyle = rgba(c1[0], c1[1], c1[2], a); g.fillRect(x, y, 1, 1); } }
      }
    }
  }
  function goal(g, left) {
    const col = left ? '#3a8bff' : '#ffa62b', cr = hex(col), dim = left ? '#14306e' : '#6b3500';
    const gx0 = left ? LX - GD : RX, gx1 = left ? LX : RX + GD, top = MTY, bot = FLY;
    // iç boşluk + arka duvar
    const bg = g.createLinearGradient(left ? gx0 : gx1, 0, left ? gx1 : gx0, 0); bg.addColorStop(0, left ? '#071a46' : '#3a1c04'); bg.addColorStop(1, left ? '#1a52c0' : '#c86a10');
    g.fillStyle = bg; g.fillRect(gx0, top, GD, bot - top);
    // ağ: derinlik çizgileri + kafes
    g.strokeStyle = 'rgba(235,245,255,.75)'; g.lineWidth = 1; g.beginPath();
    const inner = left ? gx0 + 6 : gx1 - 6, mouth = left ? gx1 : gx0;
    for (let k = 0; k <= 8; k++) { const yy = top + k * (bot - top) / 8, yi = top + 4 + k * (bot - top - 6) / 8; g.moveTo(mouth + .5, yy + .5); g.lineTo(inner + .5, yi + .5); }
    for (let k = 1; k < 6; k++) { const xx = mouth + (inner - mouth) * k / 6; g.moveTo(xx + .5, top + 4 * k / 6); g.lineTo(xx + .5, bot); }
    g.stroke();
    g.strokeStyle = 'rgba(235,245,255,.38)';
    g.beginPath(); for (let y = top + 6; y < bot; y += 5) { g.moveTo(gx0, y + .5); g.lineTo(gx1, y + .5); } for (let x = gx0 + 4; x < gx1; x += 5) { g.moveTo(x + .5, top); g.lineTo(x + .5, bot); } g.stroke();
    // kale kulesi (üst yapı)
    const tw = GD + 8, tx = left ? gx0 - 4 : gx0 - 0, tt = top - 22;
    rect(g, tx, tt, tw, 22, '#080d24'); rect(g, tx, tt, tw, 1, '#3a4a8a'); rect(g, tx, tt + 21, tw, 1, '#000');
    for (let i = 0; i < 4; i++) rect(g, tx + 4 + i * 8, tt + 4, 5, 12, dim), rect(g, tx + 5 + i * 8, tt + 5, 3, 10, col);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35; g.fillStyle = col; g.fillRect(tx + 2, tt + 17, tw - 4, 2); g.restore();
    // üst direk (köşegen kalın, parlak)
    const cbx = left ? gx0 : gx0 - 2;
    rect(g, cbx, top - 4, GD + 2, 5, '#0a0f24'); rect(g, cbx, top - 4, GD + 2, 1, '#e8eeff'); rect(g, cbx, top - 3, GD + 2, 2, col); rect(g, cbx, top - 1, GD + 2, 1, '#0a0f24');
    for (let x = cbx + 2; x < cbx + GD; x += 6) rect(g, x, top - 3, 3, 2, '#ffffff');
    // kale çizgisi parıltısı
    for (let k = 0; k < 18; k++) { g.globalAlpha = .28 * (1 - k / 18); rect(g, left ? LX + k : RX - k - 1, top, 1, bot - top, col); }
    g.globalAlpha = 1;
    // kale ağzı: kalın parlak direk + çizgi
    const mx = left ? LX - 3 : RX;
    rect(g, mx, top - 4, 4, bot - top + 4, '#05070f'); rect(g, mx + 1, top - 3, 2, bot - top + 3, '#ffffff'); rect(g, left ? mx - 1 : mx + 4, top - 4, 1, bot - top + 4, col);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 10; k++) { g.globalAlpha = .45 * (1 - k / 10); rect(g, left ? mx - k : mx + 4 + k, top - 4, 1, bot - top + 4, col); } g.restore();
    // kale tabelası
    const sw = 60, sx0 = left ? LX - 14 : RX - sw + 14, sy0 = top - 52;
    rect(g, sx0 + 8, sy0 + 18, 2, 12, '#1a2348'); rect(g, sx0 + sw - 10, sy0 + 18, 2, 12, '#1a2348');
    rect(g, sx0, sy0, sw, 18, '#05070f'); rect(g, sx0 + 1, sy0 + 1, sw - 2, 16, col); rect(g, sx0 + 1, sy0 + 1, sw - 2, 5, 'rgba(255,255,255,.35)'); rect(g, sx0, sy0 + 17, sw, 1, '#000');
    g.fillStyle = '#ffffff'; g.font = 'bold 7px "Press Start 2P", ui-monospace, monospace'; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillStyle = '#05070f'; g.fillText(left ? 'MAVİ KALE' : 'TURUNCU', sx0 + sw / 2 + 1, sy0 + 10); g.fillStyle = '#ffffff'; g.fillText(left ? 'MAVİ KALE' : 'TURUNCU', sx0 + sw / 2, sy0 + 9);
    g.textAlign = 'start';
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.drawImage(left ? HALOS.b : HALOS.o, sx0 - 12, sy0 - 14, sw + 24, 46); g.restore();
    // zemin parlaması
    rect(g, gx0, bot - 2, GD, 2, '#05070f'); rect(g, gx0, bot - 3, GD, 1, rgba(cr[0], cr[1], cr[2], .6));
  }
  function floorBand(g) {
    const fh = VH - FLY;
    for (let i = 0; i < VW; i++) {
      const s = (((i - LX) / 40) | 0) & 1; rect(g, i, FLY, 1, fh, s ? '#2c8238' : '#379a45');
    }
    for (let k = 0; k < 800; k++) { const x = (hash(k, 1) * VW) | 0, y = FLY + 2 + ((hash(k, 2) * (fh - 3)) | 0); rect(g, x, y, 1, 1, hash(k, 3) < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.10)'); }
    const gr = g.createLinearGradient(0, FLY, 0, VH); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(.35, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gr; g.fillRect(0, FLY, VW, fh);
    rect(g, 0, FLY, VW, 1, '#8ff09a'); rect(g, 0, FLY + 1, VW, 1, '#58c866');
    // alan çizgileri
    const L = 'rgba(255,255,255,.72)'; rect(g, X(W.W / 2), FLY + 2, 1, fh - 2, L);
    for (let a = 0; a <= 40; a++) { const t = a / 40 * Math.PI; rect(g, Math.round(X(W.W / 2) + Math.cos(t) * 40), Math.round(FLY + 3 + Math.sin(t) * 9), 1, 1, L); rect(g, Math.round(X(W.W / 2) - Math.cos(t) * 40), Math.round(FLY + 3 + Math.sin(t) * 9), 1, 1, L); }
    for (const left of [true, false]) {
      const bx = left ? LX : RX - 64; rect(g, bx, FLY + 3, 64, 1, L); rect(g, left ? LX + 63 : RX - 64, FLY + 3, 1, fh - 3, L);
      rect(g, left ? LX : RX - 28, FLY + 3, 28, 1, L); rect(g, left ? LX + 27 : RX - 28, FLY + 3, 1, fh - 3, L);
      for (let k = 0; k < 6; k++) { rect(g, left ? LX + 3 + k * 9 : RX - 6 - k * 9 - 4, FLY + 7, 5, 3, left ? '#2d70ff' : '#ff9a1f'); rect(g, left ? LX + 8 + k * 9 : RX - 11 - k * 9 - 4, FLY + 10, 4, 3, '#ffd23a'); }
    }
    // zemin üstü takım şeridi
    for (let i = 0; i < VW; i++) { const u = clamp((i - LX) / (RX - LX), 0, 1), s = clamp((u - .45) / .1, 0, 1); rect(g, i, FLY - 3, 1, 3, rgba(50 + 205 * s, 130 + 20 * s, 255 - 215 * s)); rect(g, i, FLY - 4, 1, 1, '#05070f'); }
    // zemin yansıması
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const x of [100, 240, 380, 510, 650, 790]) { g.globalAlpha = .12; g.drawImage(HALOS.w, x - 38, FLY - 6, 76, 22); }
    g.restore();
  }
  const SCR = [Math.round(VW * .2), Math.round(VW * .8)];
  function screenFrame(g, cx, col) {
    rect(g, cx - 1, 0, 2, 12, '#1a2348'); rect(g, cx - 35, 12, 70, 36, '#070a1c'); rect(g, cx - 35, 12, 70, 2, '#48599c'); rect(g, cx - 35, 47, 70, 2, '#000');
    rect(g, cx - 35, 12, 2, 36, '#2a3566'); rect(g, cx + 33, 12, 2, 36, '#05070f');
    for (let i = 0; i < 8; i++) rect(g, cx - 32 + i * 9, 49, 5, 1, col);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .22; g.drawImage(col === '#3a8bff' ? HALOS.b : HALOS.o, cx - 60, 2, 120, 70); g.restore();
  }
  function buildBG() {
    buildAds();
    const [c, g] = mk(VW, VH); g.imageSmoothingEnabled = false;
    rect(g, 0, 0, VW, VH, '#050816');
    const UT0 = 19, UT = 15, LT0 = 122;
    crowd(g, UT0, UT, 5, 4, 1, 2); stairs(g, UT0, UT, 5);
    shade(g, UT0, UT0 + UT * 5, .62, .22, [4, 7, 20]);
    banners(g, UT0);
    suites(g, 96, 120);
    crowd(g, LT0, 8, 8, 6, 5, 3); stairs(g, LT0, 8, 8); vomitories(g, LT0 + 64);
    shade(g, LT0, LT0 + 64, .5, .12, [4, 7, 20]);
    // ad bandı çerçevesi
    rect(g, 0, 186, VW, 1, '#2a3a7a'); rect(g, 0, 187, VW, 17, '#05070f'); rect(g, 0, 203, VW, 1, '#2a3a7a');
    wallArea(g, 204);
    // orta karartma (oyun alanı okunaklı kalsın)
    const vg = g.createLinearGradient(0, 0, VW, 0); vg.addColorStop(0, 'rgba(3,5,14,.0)'); vg.addColorStop(.22, 'rgba(3,5,14,.28)'); vg.addColorStop(.5, 'rgba(3,5,14,.5)'); vg.addColorStop(.78, 'rgba(3,5,14,.28)'); vg.addColorStop(1, 'rgba(3,5,14,0)');
    g.fillStyle = vg; g.fillRect(0, 19, VW, 185);
    roof(g);
    const rigs = [80, 230, 380, 510, 660, 810];
    lightCones(g, rigs); rigs.forEach(x => floodRig(g, x, 6));
    screenFrame(g, SCR[0], '#3a8bff'); screenFrame(g, SCR[1], '#ffa62b');
    ceilingBeam(g); sideWalls(g); corners(g); goal(g, true); goal(g, false); floorBand(g);
    return c;
  }
  const BG = buildBG();

  /* ================= DİNAMİK KATMAN ================= */
  const FLAGS = [];
  for (let i = 0; i < 70; i++) { const u = hash(i, 77), x = Math.round(8 + u * (VW - 16)), up = hash(i, 5) < .55; FLAGS.push({ x, y: up ? 44 + ((hash(i, 6) * 40) | 0) : 140 + ((hash(i, 6) * 40) | 0), ph: hash(i, 8) * 9, c: u < .36 ? '#5aa2ff' : u > .64 ? '#ffb23d' : '#d9b8ff' }); }
  const flashes = [];
  let flashT = 0;
  function drawFx(ctx, t, S) {
    // LED reklam bandı
    ctx.save(); ctx.beginPath(); ctx.rect(0, 188, VW, 14); ctx.clip();
    const off = Math.floor(t * 26) % adPeriod;
    for (let x = -off; x < VW; x += adPeriod) ctx.drawImage(adTex, x, 188);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 189; y < 202; y += 2) ctx.fillRect(0, y, VW, 1);
    if (S.goalFx > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .35 + .3 * Math.sin(t * 22); ctx.fillStyle = S.goalTeam ? '#ff9a1f' : '#3a8bff'; ctx.fillRect(0, 188, VW, 14); }
    ctx.restore();
    // yan ekranlar
    for (let k = 0; k < 2; k++) {
      const sx = SCR[k], col = k ? '#ffb23d' : '#7fb4ff', bar = k ? '#ff9a1f' : '#3a8bff';
      ctx.fillStyle = '#04060f'; ctx.fillRect(sx - 33, 15, 66, 32);
      ctx.save(); ctx.beginPath(); ctx.rect(sx - 33, 15, 66, 32); ctx.clip();
      ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      ctx.fillStyle = bar; ctx.fillRect(sx - 33, 15, 66, 3);
      if (S.playing) {
        ctx.font = 'bold 18px "Press Start 2P", ui-monospace, monospace'; ctx.fillStyle = col; ctx.fillText(String(S.score[k]), sx, 33);
        ctx.font = 'bold 6px "Press Start 2P", ui-monospace, monospace'; ctx.fillStyle = '#c8d4ff'; ctx.fillText(PAL[k].name, sx, 43);
      } else {
        ctx.font = 'bold 8px "Press Start 2P", ui-monospace, monospace'; ctx.fillStyle = col; ctx.fillText(k ? 'TURUNCU' : 'MAVİ', sx, 28);
        ctx.font = 'bold 6px "Press Start 2P", ui-monospace, monospace'; ctx.fillStyle = '#c8d4ff'; ctx.fillText('TAKIM', sx, 39);
      }
      ctx.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 16; y < 47; y += 2) ctx.fillRect(sx - 33, y, 66, 1);
      if (S.goalFx > 0 && (S.goalTeam | 0) === k) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 * Math.abs(Math.sin(t * 16)); ctx.fillStyle = bar; ctx.fillRect(sx - 33, 15, 66, 32); }
      ctx.restore();
    }
    // dalgalanan bayraklar
    for (const f of FLAGS) {
      const w = Math.sin(t * 5 + f.ph), hop = (S.goalFx > 0 ? Math.abs(Math.sin(t * 9 + f.ph)) * 3 : 0);
      const y = f.y - Math.round(hop);
      ctx.fillStyle = '#0a0e1c'; ctx.fillRect(f.x, y - 8, 1, 9);
      ctx.fillStyle = f.c; ctx.fillRect(f.x + 1, y - 8, 4, 2); ctx.fillRect(f.x + 1 + (w > .3 ? 1 : 0), y - 6, 3, 1); ctx.fillRect(f.x + 1 + (w < -.3 ? -1 : 0), y - 5, 2, 1);
    }
    // kamera flaşları
    flashT -= 1;
    if (flashT <= 0) { flashT = S.goalFx > 0 ? 1 : 5 + ((Math.random() * 10) | 0); flashes.push({ x: 10 + Math.random() * (VW - 20), y: 24 + Math.random() * 150, l: .12 }); }
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i]; f.l -= 1 / 60; if (f.l <= 0) { flashes.splice(i, 1); continue; }
      ctx.globalAlpha = f.l * 8; ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(f.x) - 1, Math.round(f.y), 3, 1); ctx.fillRect(Math.round(f.x), Math.round(f.y) - 1, 1, 3);
      ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(HALOS.w, Math.round(f.x) - 6, Math.round(f.y) - 6, 12, 12); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    // projektör parıltısı (hafif titreşim)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    [80, 230, 380, 510, 660, 810].forEach((x, i) => { ctx.globalAlpha = .12 + .05 * Math.sin(t * 2 + i); ctx.drawImage(HALOS.w, x - 34, -14, 68, 68); });
    // gol anında tribün ışık patlaması
    if (S.goalFx > 0) { ctx.globalAlpha = .13 * Math.abs(Math.sin(t * 12)); ctx.fillStyle = S.goalTeam ? '#ff9a1f' : '#3a8bff'; ctx.fillRect(0, 19, VW, 168); }
    ctx.restore();
    // cam duvar üzerinde gezinen parıltı
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.rect(LX, 204, RX - LX, FLY - 204); ctx.clip();
    const sh = ((t * 70) % (VW + 400)) - 200; const sg = ctx.createLinearGradient(sh - 40, 0, sh + 40, 0); sg.addColorStop(0, 'rgba(160,200,255,0)'); sg.addColorStop(.5, 'rgba(160,200,255,.07)'); sg.addColorStop(1, 'rgba(160,200,255,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(sh - 40, 204); ctx.lineTo(sh + 60, 204); ctx.lineTo(sh + 20, FLY); ctx.lineTo(sh - 80, FLY); ctx.closePath(); ctx.fill(); ctx.restore();
    // ışık huzmelerinde süzülen toz
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) { const bx = hash(i, 11) * VW, by = 30 + hash(i, 12) * 170; const x = (bx + Math.sin(t * .3 + i) * 12 + t * (3 + hash(i, 13) * 5)) % VW, y = by + Math.sin(t * .6 + i * 2) * 6; ctx.globalAlpha = .1 + .12 * Math.abs(Math.sin(t + i)); ctx.fillStyle = '#fff6d8'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
    ctx.restore();
    // kaleyi gösteren hareketli oklar
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const left of [true, false]) {
      const col = left ? '#7fb4ff' : '#ffb23d', dir = left ? -1 : 1, base = left ? LX + 30 : RX - 30, y = MTY + 22;
      for (let k = 0; k < 3; k++) { const ph = ((t * 1.6 + k * .33) % 1), x = base + dir * (ph * 26 - 6), a = Math.sin(ph * Math.PI);
        ctx.globalAlpha = .75 * a; ctx.fillStyle = col; for (let j = 0; j < 4; j++) { ctx.fillRect(Math.round(x + dir * j), y - 3 + j, 1, 1); ctx.fillRect(Math.round(x + dir * j), y + 3 - j, 1, 1); } }
    }
    ctx.restore();
    // kale ışıkları
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const left of [true, false]) { ctx.globalAlpha = .18 + .08 * Math.sin(t * 3 + (left ? 0 : 2)) + (S.goalFx > 0 ? .3 : 0); ctx.drawImage(left ? HALOS.b : HALOS.o, (left ? LX - GD - 14 : RX - 10), MTY - 26, GD + 24, 70); }
    ctx.restore();
  }

  /* ================= GÖRSEL DURUM / İZ / POST ================= */
  function carVis(c, dt) {
    const v = c._v || (c._v = { lean: 0, lv: 0, bob: 0, bv: 0, pvx: c.vx, pvy: c.vy, wasG: c.ground, gh: [], rib: [], gt: 0 });
    dt = clamp(dt, 1 / 240, .05);
    const fwd = ((c.vx - v.pvx) / dt) * (c.face || 1);
    const target = clamp(-fwd * 0.00007, -.15, .15) * (c.ground ? 1 : .25);
    v.lv += ((target - v.lean) * 150 - v.lv * 15) * dt; v.lean += v.lv * dt;
    if (!v.wasG && c.ground) v.bv += clamp(v.pvy * .012, 0, 8);
    v.bv += (-v.bob * 260 - v.bv * 13) * dt; v.bob += v.bv * dt;
    v.pvx = c.vx; v.pvy = c.vy; v.wasG = c.ground;
    const fast = Math.hypot(c.vx, c.vy) > 720 || c.flipT > 0 || c.boosting;
    v.gt += dt;
    if (v.gt > .028) { v.gt = 0; if (fast) { v.gh.push({ x: c.x, y: c.y, a: c.a, f: c.face }); if (v.gh.length > 6) v.gh.shift(); } else if (v.gh.length) v.gh.shift(); }
    if (c.boosting) { const ang = c.a + (c.face < 0 ? Math.PI : 0); v.rib.push({ x: c.x - Math.cos(ang) * 30, y: c.y - Math.sin(ang) * 30 + 4, l: 1 }); if (v.rib.length > 46) v.rib.shift(); }
    for (const r of v.rib) r.l -= dt * 2.0;
    while (v.rib.length && v.rib[0].l <= 0) v.rib.shift();
  }
  const DEC = mk(VW, VH); let decAcc = 0;
  function mark(x, y, w, col, a) { const g = DEC[1]; g.globalAlpha = a; g.fillStyle = col; g.fillRect(X(x), Y(y), w, 2); g.globalAlpha = 1; }
  function decalFade(dt) { decAcc += dt; if (decAcc > .25) { decAcc = 0; const g = DEC[1]; g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, FLY, VW, VH - FLY); g.globalCompositeOperation = 'source-over'; } }
  function clearDecals() { DEC[1].clearRect(0, 0, VW, VH); }
  const BLs = mk(Math.ceil(VW / 2), Math.ceil(VH / 2)), BLm = mk(Math.ceil(VW / 5), Math.ceil(VH / 5));
  const VIG = (() => { const [c, g] = mk(VW, VH); g.imageSmoothingEnabled = true; const gr = g.createRadialGradient(VW / 2, VH * .5, VH * .3, VW / 2, VH * .5, VW * .62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,12,.55)'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH); return c; })();
  function post(ctx) {
    BLs[1].imageSmoothingEnabled = true; BLs[1].drawImage(ctx.canvas, 0, 0, BLs[0].width, BLs[0].height);
    BLm[1].imageSmoothingEnabled = true; BLm[1].drawImage(BLs[0], 0, 0, BLm[0].width, BLm[0].height);
    BLm[1].globalCompositeOperation = 'multiply'; BLm[1].drawImage(BLm[0], 0, 0); BLm[1].globalCompositeOperation = 'source-over';
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .42; ctx.drawImage(BLm[0], 0, 0, VW, VH); ctx.restore();
    ctx.drawImage(VIG, 0, 0);
  }

  /* ================= ÇİZİM API ================= */
  function drawCar(ctx, c, o) {
    const ti = c.team, si = (c.slot | 0) % STY.length, v = c._v || { lean: 0, bob: 0, gh: [], rib: [] };
    const px = X(c.x) + (o.sx || 0), py = Y(c.y) + (o.sy || 0);
    // boost şeridi (süzülme izi)
    if (v.rib.length) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hal = ti ? HALOS.o : HALOS.b;
      v.rib.forEach((r, i) => { const k = clamp(r.l, 0, 1); ctx.globalAlpha = .5 * k; const sz = 6 + 14 * k; ctx.drawImage(hal, X(r.x) - sz / 2 + (o.sx || 0), Y(r.y) - sz / 2 + (o.sy || 0), sz, sz); });
      ctx.restore();
    }
    // hayalet (hız / flip izi)
    if (v.gh.length) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      v.gh.forEach((g, i) => { ctx.globalAlpha = .05 + .035 * i; ctx.save(); ctx.translate(X(g.x) + (o.sx || 0), Y(g.y) + (o.sy || 0)); ctx.rotate(g.a); if (g.f < 0) ctx.scale(-1, 1); ctx.drawImage(BODY[si][ti], -18, -9); ctx.restore(); });
      ctx.restore();
    }
    ctx.save(); ctx.translate(px, py + Math.round(v.bob * .5)); ctx.rotate(c.a);
    if (c.face < 0) ctx.scale(-1, 1);
    ctx.rotate(v.lean);
    // alt ışık + far
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o.me ? .85 : .6; ctx.drawImage(GLOW[ti], -32, 4); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .13; ctx.fillStyle = '#fff6c8';
    ctx.beginPath(); ctx.moveTo(17, 1); ctx.lineTo(54, -5); ctx.lineTo(54, 10); ctx.closePath(); ctx.fill(); ctx.restore();
    if (c.boosting) flame(ctx, o.t, ti, c);
    const sq = clamp(v.bob * .03, -.1, .2);
    ctx.save(); ctx.translate(0, 8); ctx.scale(1 + sq * .6, 1 - sq); ctx.translate(0, -8);
    ctx.drawImage(BODY[si][ti], -18, -9);
    ctx.restore();
    const wf = (Math.floor(Math.abs(c.wheel || 0) * 0.9) & 7) * ((c.wheel || 0) < 0 ? -1 : 1);
    const frame = WHEEL[((wf % 8) + 8) % 8];
    for (const [wx, wy] of WHEELS) ctx.drawImage(frame, Math.round(wx - 18 - 5), Math.round(wy - 9 - 5));
    // fren lambası
    const brk = c.ground && c.inp && ((c.inp.l && c.vx > 120 && c.face > 0) || (c.inp.r && c.vx < -120 && c.face < 0));
    if (brk) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .8; ctx.drawImage(HALOS.o, -30, -4, 22, 22); ctx.fillStyle = '#ff4040'; ctx.fillRect(-17, 1, 2, 3); ctx.restore(); }
    if (c.hitFx > 0) { ctx.globalAlpha = Math.min(1, c.hitFx * 6); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(BODY[si][ti], -18, -9); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  function flame(ctx, t, ti, c) {
    const P = PAL[ti], L = 11 + Math.random() * 7 + Math.sin(t * 60) * 2;
    ctx.save(); ctx.translate(-18, 4);
    ctx.globalCompositeOperation = 'lighter';
    const cols = [rgba(...hex(P.flame[0]), .55), rgba(...hex(P.flame[1]), .85), rgba(...hex(P.flame[3]), 1)];
    for (let k = 0; k < 3; k++) {
      const len = L * (1 - k * .28), hh = 4 - k * 1.2; ctx.fillStyle = cols[k];
      for (let i = 0; i < len; i++) { const w = hh * (1 - i / len) + (k === 0 ? .8 : 0); ctx.fillRect(-i - 1, Math.round(-w / 2 + Math.sin(i * .7 + t * 50) * .6), 1, Math.max(1, Math.round(w))); }
    }
    ctx.drawImage(HALOS[ti ? 'o' : 'b'], -L - 14, -14, 34, 28);
    ctx.restore();
  }
  function drawBall(ctx, x, y, a, o) {
    o = o || {};
    ctx.save(); ctx.translate(X(x) + (o.sx || 0), Y(y) + (o.sy || 0));
    const sqz = o.sq || 0;
    if (o.glow) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o.glowA || .5; ctx.drawImage(o.glow > 0 ? HALOS.o : HALOS.b, -28, -28, 56, 56); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    ctx.rotate(a || 0); if (sqz) ctx.scale(1 + sqz, 1 - sqz); ctx.drawImage(BALL, -17, -17); ctx.restore();
  }
  function drawTrail(ctx, trail, team) {
    if (!trail.length) return; const hal = team === 1 ? HALOS.o : team === 0 ? HALOS.b : HALOS.w;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    trail.forEach((p, i) => { const k = (i + 1) / trail.length; ctx.globalAlpha = .38 * k * k; const s = 10 + 22 * k; ctx.drawImage(hal, X(p.x) - s / 2, Y(p.y) - s / 2, s, s); });
    ctx.restore();
  }
  function drawPad(ctx, p, t) {
    const px = X(p.x), py = FLY, big = p.big, on = p.cd <= 0, w = big ? 13 : 8;
    ctx.fillStyle = '#05070f'; ctx.fillRect(px - w - 1, py - 1, w * 2 + 2, 3);
    ctx.fillStyle = on ? (big ? '#ffb02e' : '#ffd23a') : '#3a2e14'; ctx.fillRect(px - w, py - 1, w * 2, 1);
    ctx.fillStyle = on ? (big ? '#ff8a1c' : '#e8a818') : '#241c0c'; ctx.fillRect(px - w, py, w * 2, 1);
    if (on) {
      const pu = .5 + .5 * Math.sin(t * 5 + p.x);
      ctx.fillStyle = '#fff'; ctx.fillRect(px - 1, py - 1, 2, 1);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = .55 + .3 * pu; ctx.drawImage(HALOS.y, px - w - 8, py - 12, w * 2 + 16, 18);
      const bh = big ? 26 : 12; const gr = ctx.createLinearGradient(0, py, 0, py - bh); gr.addColorStop(0, 'rgba(255,200,60,.55)'); gr.addColorStop(1, 'rgba(255,200,60,0)');
      ctx.globalAlpha = .6 + .3 * pu; ctx.fillStyle = gr; ctx.fillRect(px - w + 2, py - bh, w * 2 - 4, bh);
      ctx.restore();
      // chevron'lar
      ctx.fillStyle = '#fff6c8'; for (let k = -1; k <= 1; k += 2) { const o = Math.floor(t * 6) % 3; ctx.fillRect(px + k * (3 + o) - (k > 0 ? 0 : 1), py - 3, 1, 1); }
    } else {
      const f = clamp(p.cd / (big ? 8 : 4), 0, 1); ctx.fillStyle = '#6a5a20'; ctx.fillRect(px - w, py - 3, Math.round(w * 2 * (1 - f)), 1);
    }
  }
  function drawShadow(ctx, x, y, wd) {
    const h = Math.max(0, W.FLOOR - y), a = Math.max(.1, .42 - h / 900), sw = Math.round(wd * (1 - Math.min(.5, h / 800)));
    ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(X(x) - (sw >> 1), FLY + 1, sw, 2); ctx.fillStyle = `rgba(0,0,0,${a * .6})`; ctx.fillRect(X(x) - (sw >> 1) - 2, FLY + 2, sw + 4, 1);
  }

  return { carVis, mark, decalFade, clearDecals, drawDecals: (ctx) => ctx.drawImage(DEC[0], 0, 0), post, BG, drawFx, drawCar, drawBall, drawTrail, drawPad, drawShadow, X, Y, FLY, PAL, HALOS, BODY, BALL, WHEEL, STY };
}
root.RLART = { create, PAL };
})(window);
