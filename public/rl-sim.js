/* ============================================================
   ARABA FUTBOLU — ortak fizik (sunucu + istemci aynı kodu kullanır)
   Rocket League Sideswipe tarzı: yandan görünüm 2D, zıpla, havada dön,
   boost, top, kaleler. Dünya birimi = piksel (oyun 1 birim = 1 px).
   y aşağı doğru artar. Zemin y = FLOOR.
   ============================================================ */
(function (root) {
'use strict';
const W = {
  W: 1600, H: 640, FLOOR: 600, CEIL: 20,       // saha iç ölçüleri
  GOAL_H: 200, GOAL_D: 70,                      // kale ağzı yüksekliği / derinliği (zemin seviyesinde)
  CORNER: 110,                                  // köşe eğimi yarıçapı
  G: 1250,                                      // yerçekimi
  CAR_W: 62, CAR_H: 30, CAR_R: 20,              // araç gövdesi (daire yaklaşımı için yarıçap)
  BALL_R: 30,
  CAR_COLLIDE: false,                           // araç-araç çarpışması kapalı
  DT: 1 / 60
};
W.MB = W.FLOOR;                     // kale ağzı alt çizgisi (zemin)
W.MT = W.MB - W.GOAL_H;             // kale üst direği
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hypot = Math.hypot;

function newCar(slot, team) {
  const left = team === 0;
  return {
    slot, team, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, dir: left ? 1 : -1,
    ground: true, jumps: 2, jumpHeld: false, boost: 33, boosting: false, flipT: 0, demo: 0,
    inp: { l: 0, r: 0, u: 0, d: 0, jump: 0, boost: 0 }, face: left ? 1 : -1, wheel: 0
  };
}
function spawn(car, idx, kickoff) {
  const left = car.team === 0, off = [260, 470, 150][idx % 3];
  car.x = W.W / 2 + (left ? -off : off);
  car.y = W.FLOOR - W.CAR_H / 2 - 1;
  car.vx = car.vy = 0; car.a = 0; car.va = 0; car.ground = true; car.jumps = 2; car.flipT = 0;
  car.face = left ? 1 : -1; car.boost = 33; car.demo = 0;
}
function newWorld(teamsSlots) {      // teamsSlots: [[slots takım0],[slots takım1]]
  const w = { t: 0, cars: [], ball: { x: W.W / 2, y: W.H / 2 - 40, vx: 0, vy: 0, a: 0, va: 0 }, score: [0, 0], pads: [], freeze: 0, lastTouch: -1, goalFx: 0 };
  teamsSlots.forEach((slots, team) => slots.forEach((slot, idx) => { const c = newCar(slot, team); spawn(c, idx); w.cars.push(c); }));
  // boost kutuları (küçük 12 + büyük 6)
  const small = [[330, 0], [560, 0], [800, 0], [1040, 0], [1270, 0], [800, 1]];
  const big = [[90, 0], [1510, 0]];
  small.forEach(([x]) => w.pads.push({ x, y: W.FLOOR - 16, big: 0, cd: 0 }));
  big.forEach(([x]) => w.pads.push({ x, y: W.FLOOR - 22, big: 1, cd: 0 }));
  return w;
}
function resetKickoff(w) {
  const idxByTeam = [0, 0];
  w.cars.forEach(c => { spawn(c, idxByTeam[c.team]++); c.inp = { l: 0, r: 0, u: 0, d: 0, jump: 0, boost: 0 }; });
  w.ball = { x: W.W / 2, y: W.H / 2 - 40, vx: 0, vy: 0, a: 0, va: 0 };
  w.pads.forEach(p => p.cd = 0);
  w.lastTouch = -1;
}

/* zeminin köşe eğimi: duvar-zemin birleşiminde yuvarlatılmış köşe. Verilen noktanın
   duvar/zeminden uzaklığı ve normali (içeri doğru) döner. Basit yaklaşım: dairesel çeyrek köşeler. */
function wallCollide(p, r, bounce) {
  // p: {x,y,vx,vy}; r yarıçap. Dönüş: çarpma normali veya null
  let hit = null;
  const L = 0, R = W.W, T = W.CEIL, B = W.FLOOR, C = W.CORNER;
  // köşe daireleri (zemin köşeleri ve tavan köşeleri)
  const corners = [                        // yalnızca tavan köşeleri eğimli; zemin-duvar köşesi kale için açık
    { cx: L + C, cy: T + C, sx: -1, sy: -1 }, { cx: R - C, cy: T + C, sx: 1, sy: -1 }
  ];
  for (const k of corners) {
    const inQuad = (k.sx < 0 ? p.x < k.cx : p.x > k.cx) && (k.sy > 0 ? p.y > k.cy : p.y < k.cy);
    if (!inQuad) continue;
    const dx = p.x - k.cx, dy = p.y - k.cy, d = hypot(dx, dy);
    const lim = C - r;
    if (d > lim && d > 0) {
      const nx = -dx / d, ny = -dy / d, pen = d - lim;
      p.x += nx * pen; p.y += ny * pen;
      const vn = p.vx * nx + p.vy * ny;
      if (vn < 0) { p.vx -= (1 + bounce) * vn * nx; p.vy -= (1 + bounce) * vn * ny; }
      hit = { nx, ny };
    }
  }
  return hit;
}

function stepCar(w, c, dt) {
  const i = c.inp;
  const mid = W.CAR_H / 2;
  const onFloor = c.y >= W.FLOOR - mid - 0.5 && Math.abs(c.vy) < 40;
  // yüzeye temas: zemin, tavan veya duvar kenarı; araç yüzeyde "sürebilir"
  let surf = null;                                   // {nx,ny}
  if (c.y >= W.FLOOR - mid - 1) surf = { nx: 0, ny: -1 };
  else if (c.y <= W.CEIL + mid + 1) surf = { nx: 0, ny: 1 };
  else if (c.x <= mid + 1 && c.y < W.MT) surf = { nx: 1, ny: 0 };
  else if (c.x >= W.W - mid - 1 && c.y < W.MT) surf = { nx: -1, ny: 0 };
  const wasGround = c.ground;
  c.ground = !!surf;
  if (c.ground) { c.jumps = 2; c.flipT = 0; }
  else if (wasGround && c.jumps === 2) c.jumps = 1;   // yüzeyden düşünce 1 zıplama hakkı kalır

  const dirIn = (i.r ? 1 : 0) - (i.l ? 1 : 0);
  const accel = 1500, maxRun = 560, boostAcc = 1900, maxBoost = 820;

  // zıplama: basılı tut = yüksek zıplama, havada tekrar bas = flip (yön + hız darbesi)
  if (i.jump && !c.jumpHeld) {
    if (c.ground && surf) {
      c.vx += surf.nx * 560; c.vy += surf.ny * 560; c.ground = false; c.jumps = 1;
    } else if (c.jumps > 0) {
      c.jumps--; c.flipT = 0.35;
      if (dirIn) { c.vx = c.vx * 0.3 + dirIn * 760; c.vy = Math.min(c.vy, 0) * 0.5 - 120; c.va = dirIn * 16; }
      else { c.vy = -520; }
    }
  }
  c.jumpHeld = !!i.jump;
  if (c.flipT > 0) c.flipT -= dt;

  if (c.ground && surf) {
    // yüzeyde sürüş: yüzeye teğet yönde hızlan
    const tx = -surf.ny, ty = surf.nx;                 // teğet
    let vt = c.vx * tx + c.vy * ty;
    const want = dirIn * maxRun;
    if (dirIn) { vt += clamp(want - vt, -accel * dt, accel * dt) * (Math.sign(vt) !== Math.sign(want) && vt ? 1.8 : 1); c.face = dirIn; }
    else vt *= Math.pow(0.02, dt);                      // sürtünme
    if (i.boost && c.boost > 0) { const d = c.face; vt += d * boostAcc * 0.5 * dt * 1; }
    vt = clamp(vt, -maxBoost, maxBoost);
    c.vx = tx * vt; c.vy = ty * vt;
    // yüzeye yapıştır
    c.vx -= surf.nx * 20 * 0; // (yüzeye dik hız sıfır)
    c.a += (Math.atan2(ty * (vt >= 0 ? 1 : -1), tx * (vt >= 0 ? 1 : -1)) - c.a) * 0;   // yer açısı aşağıda ayarlanır
    const target = surf.ny === -1 ? 0 : surf.ny === 1 ? Math.PI : surf.nx === 1 ? -Math.PI / 2 : Math.PI / 2;
    let da = Math.atan2(Math.sin(target - c.a), Math.cos(target - c.a));
    c.a += da * Math.min(1, (Math.abs(da) > 0.6 ? 30 : 14) * dt); c.va = 0;
    c.wheel += vt * dt * 0.06;
  } else {
    // havada
    c.vy += W.G * dt;
    if (dirIn && !c.flipT) { c.va += dirIn * 14 * dt; c.face = dirIn; }
    // havada yukarı/aşağı tuşları: burun yönü
    c.va += ((i.d ? 1 : 0) - (i.u ? 1 : 0)) * 0;       // (2D'de tek eksen: yön tuşları dönüş)
    c.va = clamp(c.va, -9, 9);
    c.va *= Math.pow(0.35, dt);
    c.a += c.va * dt;
    // yer çekimi dışında havada hafif sürtünme
    c.vx *= Math.pow(0.9, dt);
  }

  // boost
  c.boosting = false;
  if (i.boost && c.boost > 0) {
    c.boosting = true; c.boost = Math.max(0, c.boost - 33 * dt);
    if (!c.ground) {
      // havada boost: burnun gösterdiği yöne itme
      const ang = c.a + (c.face < 0 ? Math.PI : 0);
      c.vx += Math.cos(ang) * 1700 * dt; c.vy += Math.sin(ang) * 1700 * dt - W.G * dt * 0.72;
      const sp = hypot(c.vx, c.vy); if (sp > 1050) { c.vx *= 1050 / sp; c.vy *= 1050 / sp; }
    }
  }

  c.x += c.vx * dt; c.y += c.vy * dt;
  if (c.a > Math.PI) c.a -= 2 * Math.PI; else if (c.a < -Math.PI) c.a += 2 * Math.PI;

  // sınırlar: zemin / tavan / duvarlar (kale ağzı açık)
  const floorY = W.FLOOR - mid;
  if (c.y > floorY) { c.y = floorY; if (c.vy > 0) c.vy = 0; }
  if (c.y < W.CEIL + mid) { c.y = W.CEIL + mid; if (c.vy < 0) c.vy = c.vy * -0.1; }
  const minX = mid, maxX = W.W - mid;
  if (c.x < minX) { c.x = minX; if (c.vx < 0) c.vx = 0; }
  if (c.x > maxX) { c.x = maxX; if (c.vx > 0) c.vx = 0; }
  // köşe eğimi (araç da duvarda sürebilsin)
  const hit = wallCollide(c, mid * 0.9, 0);
  if (hit) { c.ground = true; c.jumps = 2; const sx = hit.nx, sy = hit.ny; c.a += (Math.atan2(sx, -sy) - c.a) * Math.min(1, 10 * dt); }
}

function stepBall(w, dt) {
  const b = w.ball;
  b.vy += W.G * 0.62 * dt;                                // top biraz hafif
  b.vx *= Math.pow(0.985, dt * 60); b.vy *= Math.pow(0.995, dt * 60);
  b.x += b.vx * dt; b.y += b.vy * dt;
  b.a += b.va * dt; b.va *= Math.pow(0.6, dt);
  const r = W.BALL_R, B = W.FLOOR, MT = W.MT, MB = W.MB;
  const mouth = b.y > MT + 2;                              // kale ağzı hizası (zeminde)
  const inPocket = b.x < r || b.x > W.W - r;              // duvar çizgisine yakın / kale içinde
  // zemin
  if (b.y > B - r) { b.y = B - r; if (b.vy > 0) b.vy *= -0.62; b.vx *= Math.pow(0.7, dt); b.va = b.vx / r; if (Math.abs(b.vy) < 25) b.vy = 0; }
  // tavan
  if (b.y < W.CEIL + r) { b.y = W.CEIL + r; if (b.vy < 0) b.vy *= -0.6; }
  if (b.x < r || b.x > W.W - r) {
    const left = b.x < r;
    if (!mouth) {
      // duvar (kale ağzı dışında)
      if (left) { b.x = r; if (b.vx < 0) b.vx *= -0.7; } else { b.x = W.W - r; if (b.vx > 0) b.vx *= -0.7; }
    } else {
      // kale cebi: zemin (MB), tavan (MT) ve arka duvar
      if (b.y > MB - r) { b.y = MB - r; if (b.vy > 0) b.vy *= -0.4; b.vx *= Math.pow(0.7, dt); }
      if (b.y < MT + r) { b.y = MT + r; if (b.vy < 0) b.vy *= -0.4; }
      if (b.x < -W.GOAL_D + r) { b.x = -W.GOAL_D + r; if (b.vx < 0) b.vx *= -0.35; }
      if (b.x > W.W + W.GOAL_D - r) { b.x = W.W + W.GOAL_D - r; if (b.vx > 0) b.vx *= -0.35; }
    }
  }
  // köşe eğimleri (cepte uygulanmaz)
  if (!(inPocket && mouth)) wallCollide(b, r, 0.55);
  // üst direk (kale çubuğu): yuvarlak uç
  for (const px of [0, W.W]) {
    const py = MT, dx = b.x - px, dy = b.y - py, d = hypot(dx, dy);
    if (d < r && d > 0.01) {
      const nx = dx / d, ny = dy / d; b.x = px + nx * r; b.y = py + ny * r;
      const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; }
    }
  }
  const sp = hypot(b.vx, b.vy); if (sp > 1500) { b.vx *= 1500 / sp; b.vy *= 1500 / sp; }
}

// araç-top çarpışması: araç kapsül (yatay kutuya yakın iki daire) -> top
function carBall(w, c) {
  const b = w.ball, r = W.BALL_R;
  const cs = Math.cos(c.a), sn = Math.sin(c.a);
  // araç ekseni boyunca iki daire merkezi
  const half = W.CAR_W / 2 - W.CAR_H / 2 + 4;
  const rad = W.CAR_H / 2 + 5;
  for (const sgn of [-1, 0, 1]) {
    const px = c.x + cs * half * sgn, py = c.y + sn * half * sgn;
    const dx = b.x - px, dy = b.y - py, d = hypot(dx, dy), minD = r + rad;
    if (d < minD && d > 0.001) {
      const nx = dx / d, ny = dy / d;
      b.x += nx * (minD - d); b.y += ny * (minD - d);
      const rvx = b.vx - c.vx, rvy = b.vy - c.vy, vn = rvx * nx + rvy * ny;
      if (vn < 0) {
        const kick = 1.0 + 0.55 + (c.flipT > 0 ? 0.35 : 0) + (c.boosting ? 0.1 : 0);
        b.vx -= kick * vn * nx; b.vy -= kick * vn * ny;
        // aracın hızının bir kısmı topa geçer
        b.vx += c.vx * 0.22; b.vy += c.vy * 0.22;
        if (c.flipT > 0) { b.vx += (c.face || 1) * 160 * (c.flipT / 0.35); }
        b.va += (c.vx * ny - c.vy * nx) * 0.002 * 60 * 0.01;
        w.lastTouch = c.slot;
        c.hitFx = 0.15;
      }
      return;
    }
  }
}

function carCar(w) {
  const cs = w.cars;
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    const a = cs[i], b = cs[j];
    const dx = b.x - a.x, dy = b.y - a.y, d = hypot(dx, dy), md = 40;
    if (d < md && d > 0.001) {
      const nx = dx / d, ny = dy / d, pen = (md - d) / 2;
      a.x -= nx * pen; a.y -= ny * pen; b.x += nx * pen; b.y += ny * pen;
      const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rv < 0) { const j2 = rv * 0.55; a.vx += j2 * nx; a.vy += j2 * ny; b.vx -= j2 * nx; b.vy -= j2 * ny; }
    }
  }
}

function step(w, dt) {
  dt = dt || W.DT;
  w.t += dt;
  if (w.freeze > 0) {                       // gol sonrası kısa dondurma: topu serbest bırak ama araçlar sabit
    w.freeze -= dt;
    w.ball.vy += W.G * 0.62 * dt * 0.3; w.ball.x += w.ball.vx * dt * 0.3; w.ball.y += w.ball.vy * dt * 0.3;
    if (w.freeze <= 0) { resetKickoff(w); w.freezeEnd = true; }
    return null;
  }
  for (const c of w.cars) stepCar(w, c, dt);
  if (W.CAR_COLLIDE) carCar(w);          // araçlar birbirinin içinden geçer (çarpışma kapalı)
  stepBall(w, dt);
  for (const c of w.cars) carBall(w, c);
  // boost kutuları
  for (const p of w.pads) {
    if (p.cd > 0) { p.cd -= dt; continue; }
    for (const c of w.cars) if (c.boost < 100 && Math.abs(c.x - p.x) < 36 && Math.abs(c.y - p.y) < 40) {
      c.boost = Math.min(100, c.boost + (p.big ? 100 : 12)); p.cd = p.big ? 8 : 4; break;
    }
  }
  // gol kontrolü: top tamamen kale çizgisinin dışına çıktı
  const b = w.ball;
  if (b.y > W.MT) {
    if (b.x < -W.BALL_R * 0.4) { w.score[1]++; w.freeze = 2.2; w.goalFx = 1; return { team: 1, by: w.lastTouch }; }
    if (b.x > W.W + W.BALL_R * 0.4) { w.score[0]++; w.freeze = 2.2; w.goalFx = 0; return { team: 0, by: w.lastTouch }; }
  }
  return null;
}

// Hafif anlık görüntü (ağ) ------------------------------------------------
const r1 = v => Math.round(v * 10) / 10;
function snapshot(w) {
  return {
    t: r1(w.t), s: w.score,
    b: [r1(w.ball.x), r1(w.ball.y), r1(w.ball.vx), r1(w.ball.vy), r1(w.ball.a)],
    c: w.cars.map(c => [c.slot, r1(c.x), r1(c.y), r1(c.vx), r1(c.vy), Math.round(c.a * 100) / 100, Math.round(c.va * 10) / 10,
      (c.ground ? 1 : 0) | (c.boosting ? 2 : 0) | (c.face < 0 ? 4 : 0), Math.round(c.boost), c.jumps, c.jumpHeld ? 1 : 0, Math.round(c.flipT * 100) / 100,
      c.inp.l | (c.inp.r << 1) | (c.inp.u << 2) | (c.inp.d << 3) | (c.inp.jump << 4) | (c.inp.boost << 5)]),
    p: w.pads.map(p => p.cd > 0 ? 1 : 0), f: Math.round(w.freeze * 10) / 10
  };
}
const packInp = i => (i.l ? 1 : 0) | (i.r ? 2 : 0) | (i.u ? 4 : 0) | (i.d ? 8 : 0) | (i.jump ? 16 : 0) | (i.boost ? 32 : 0);
const unpackInp = n => ({ l: n & 1 ? 1 : 0, r: n & 2 ? 1 : 0, u: n & 4 ? 1 : 0, d: n & 8 ? 1 : 0, jump: n & 16 ? 1 : 0, boost: n & 32 ? 1 : 0 });

/* ---------------- bot yapay zekâsı (sunucu ve çevrimdışı mod) ---------------- */
function botInput(w, c) {
  const b = w.ball, att = c.team === 0 ? 1 : -1;
  const inp = { l: 0, r: 0, u: 0, d: 0, jump: 0, boost: 0 };
  const mates = w.cars.filter(x => x.team === c.team);
  // roller: takımda topa en yakın olan hücum eder, diğeri kaleyi tutar
  const myD = Math.hypot(b.x - c.x, b.y - c.y);
  const closest = mates.every(m => m === c || Math.hypot(b.x - m.x, b.y - m.y) >= myD - 40);
  const ownGoalX = c.team === 0 ? 0 : W.W;
  let tx;
  const behind = (b.x - c.x) * att < -30;
  if (mates.length > 1 && !closest) tx = ownGoalX + att * 300 + (b.x - ownGoalX) * 0.2;
  else if (behind) tx = b.x - att * 180;
  else tx = b.x - att * 55;
  // top havadaysa altına gir
  if (b.y < W.FLOOR - 130 && Math.abs(b.x - c.x) < 260 && !behind) tx = b.x - att * 25 + b.vx * 0.2;
  const dx = tx - c.x;
  if (dx > 18) inp.r = 1; else if (dx < -18) inp.l = 1;
  const bdx = b.x - c.x, bdy = b.y - c.y;
  if (Math.abs(dx) > 380 && c.boost > 15 && c.ground) inp.boost = 1;
  if (c.ground) {
    if (Math.abs(bdx) < 150 && bdy < -50 && bdy > -330 && !behind) inp.jump = 1;
    else if (Math.abs(bdx) < 100 && bdy > -50 && Math.abs(bdy) < 70 && Math.random() < 0.02) inp.jump = 1;
  } else {
    // havada: topa doğru dön / flip
    const dirT = bdx > 0 ? 1 : -1;
    if (Math.abs(bdx) < 190 && Math.abs(bdy) < 130) { if (c.jumps > 0 && !c.jumpHeld) { inp.jump = 1; inp.r = dirT > 0 ? 1 : 0; inp.l = dirT < 0 ? 1 : 0; } }
    else { inp.l = dirT < 0 ? 1 : 0; inp.r = dirT > 0 ? 1 : 0; }
    if (c.boost > 20 && bdy < -120 && Math.abs(bdx) < 260) inp.boost = 1;
    if (c.vy > 300 && c.y > W.FLOOR - 160) { inp.l = inp.r = 0; }
  }
  // bot zekâ düzeyi: biraz hata payı
  if (Math.random() < 0.012) { inp.jump = 0; }
  return inp;
}

const API = { W, botInput, newWorld, resetKickoff, step, snapshot, packInp, unpackInp, clamp };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.RLSIM = API;
})(typeof window !== 'undefined' ? window : globalThis);
