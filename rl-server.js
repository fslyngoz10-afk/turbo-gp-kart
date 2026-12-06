'use strict';
/* ============================================================
   ARABA FUTBOLU (Sideswipe tarzı) — sunucu tarafı
   - Eşleşme: 1v1 veya 2v2. İlk oyuncu ~8 sn rakip bekler, kalan yerler botla dolar.
   - Sunucu fiziği yönetir (public/rl-sim.js ile aynı kod), 30 Hz anlık görüntü yayınlar.
   - Mesajlar (istemci -> sunucu):  rl_find {mode:1|2}, rl_in {i:bitmask}, rl_leave, rl_go
   - Mesajlar (sunucu -> istemci):  rl_room, rl_start, rl_snap, rl_goal, rl_end, rl_left
   ============================================================ */
const SIM = require('./public/rl-sim.js');
const { W } = SIM;

const SEARCH_MS = 8000, COUNT_S = 3.2, MATCH_S = +process.env.RL_MATCH_S || 180, END_S = +process.env.RL_END_S || 6;
const now = () => Date.now();
const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };

module.exports = function RocketServer() {
  const rooms = new Set();
  const dtFix = SIM.W.DT;

  function makeRoom(mode, priv) {
    const r = { mode, priv: !!priv, state: 'lobby', players: new Map(), bots: [], autoAt: 0, autoTimer: null, world: null, acc: 0, last: now(),
      clock: MATCH_S, count: 0, overtime: false, snapN: 0, endAt: 0, slots: [] };
    rooms.add(r); return r;
  }
  const perTeam = r => r.mode;                      // 1v1 => 1, 2v2 => 2
  const maxP = r => r.mode * 2;
  const humans = r => [...r.players.values()];
  function teamOf(r, slot) { return slot % 2; }     // slot çift = takım 0 (sol/mavi), tek = takım 1 (turuncu)
  function freeSlot(r) {
    const used = new Set(humans(r).map(p => p.slot));
    // takımları dengele: önce az olan takıma
    const cnt = [0, 0]; humans(r).forEach(p => cnt[p.slot % 2]++);
    const order = cnt[0] <= cnt[1] ? [0, 1] : [1, 0];
    for (const t of order) for (let k = 0; k < r.mode; k++) { const s = t + k * 2; if (!used.has(s)) return s; }
    return -1;
  }
  function info(r) {
    return { t: 'rl_room', mode: r.mode, priv: r.priv ? 1 : 0, state: r.state, autoIn: r.autoAt ? Math.max(0, Math.ceil((r.autoAt - now()) / 1000)) : 0,
      players: humans(r).map(p => ({ slot: p.slot, name: p.name })) };
  }
  function push(r) { for (const p of r.players.values()) send(p.ws, { ...info(r), you: p.slot }); }

  function leave(ws) {
    const r = ws.rl; if (!r) return;
    ws.rl = null; r.players.delete(ws);
    if (!r.players.size) { clearTimeout(r.autoTimer); rooms.delete(r); return; }
    if (r.priv && r.state === 'lobby') {                       // arkadaş odası: biri çıkarsa oda dağılır
      clearTimeout(r.autoTimer); rooms.delete(r);
      for (const p of r.players.values()) { p.ws.rl = null; send(p.ws, { t: 'rl_left_room', friend: 1 }); }
      r.players.clear(); return;
    }
    if (r.state === 'lobby') { schedule(r); push(r); return; }
    // maç sürerken ayrılan yerine bot geçer
    const slot = [...Array(maxP(r)).keys()].find(s => !humans(r).some(p => p.slot === s));
    for (const p of r.players.values()) send(p.ws, { t: 'rl_left', slot });
    if (slot != null && !r.bots.includes(slot)) r.bots.push(slot);
  }
  function schedule(r) {
    if (r.state !== 'lobby') return;
    if (r.priv) return;                                        // arkadaş odasının süresi sabit
    const n = r.players.size;
    clearTimeout(r.autoTimer);
    if (n < 1) { r.autoAt = 0; return; }
    if (n >= maxP(r)) r.autoAt = now() + 2500;
    else if (!r.autoAt) r.autoAt = now() + SEARCH_MS;
    else r.autoAt = Math.max(r.autoAt, now() + 3500);
    r.autoTimer = setTimeout(() => begin(r), Math.max(0, r.autoAt - now()));
  }
  function begin(r) {
    clearTimeout(r.autoTimer); r.autoAt = 0;
    if (r.state !== 'lobby' || !r.players.size) return;
    const taken = new Set(humans(r).map(p => p.slot));
    r.bots = [];
    for (let s = 0; s < maxP(r); s++) if (!taken.has(s)) r.bots.push(s);
    const t0 = [], t1 = [];
    for (let s = 0; s < maxP(r); s++) (s % 2 ? t1 : t0).push(s);
    r.world = SIM.newWorld([t0, t1]);
    r.clock = MATCH_S; r.overtime = false; r.state = 'count'; r.count = COUNT_S; r.acc = 0; r.last = now();
    const roster = [];
    for (let s = 0; s < maxP(r); s++) {
      const h = humans(r).find(p => p.slot === s);
      roster.push({ slot: s, name: h ? h.name : BOT_NAMES[s % BOT_NAMES.length], bot: h ? 0 : 1 });
    }
    r.roster = roster;
    for (const p of r.players.values()) send(p.ws, { t: 'rl_start', mode: r.mode, you: p.slot, roster, time: MATCH_S, friend: p.friend || null });
  }
  const BOT_NAMES = ['ROBO-A', 'ROBO-B', 'ROBO-C', 'ROBO-D'];


  /* ---------------- ana döngü ---------------- */
  function tickRoom(r) {
    const t = now();
    let el = Math.min(0.1, (t - r.last) / 1000); r.last = t; r.acc += el;
    const w = r.world; if (!w) return;
    while (r.acc >= dtFix) {
      r.acc -= dtFix;
      if (r.state === 'count') {
        r.count -= dtFix; if (r.count <= 0) { r.state = 'play'; }
        continue;
      }
      if (r.state === 'over') { if (t > r.endAt) { close(r); return; } continue; }
      // botlar
      for (const s of r.bots) { const c = w.cars.find(x => x.slot === s); if (c) c.inp = SIM.botInput(w, c); }
      const g = SIM.step(w, dtFix);
      if (w.freezeEnd) { w.freezeEnd = false; r.state = 'count'; r.count = 2.4; for (const p of r.players.values()) send(p.ws, { t: 'rl_kick' }); }
      if (r.state === 'play' && w.freeze <= 0) {
        r.clock -= dtFix;
        if (r.clock <= 0) {
          if (w.score[0] === w.score[1]) { r.overtime = true; r.clock = 0; }
          else { finish(r); return; }
        }
      }
      if (g) {
        for (const p of r.players.values()) send(p.ws, { t: 'rl_goal', team: g.team, by: g.by, score: w.score });
        if (r.overtime) { finish(r); return; }          // altın gol
      }
    }
    r.snapN++;
    if (r.snapN % 2 === 0) {
      const s = SIM.snapshot(w); s.t = 'rl_snap'; s.clk = Math.max(0, Math.ceil(r.clock)); s.ot = r.overtime ? 1 : 0; s.st = r.state === 'count' ? 1 : r.state === 'over' ? 2 : 0; s.cd = Math.max(0, Math.round(r.count * 10) / 10);
      s.w = w.t;
      const str = JSON.stringify(s);
      for (const p of r.players.values()) if (p.ws.readyState === 1) p.ws.send(str);
    }
  }
  function finish(r) {
    const w = r.world;
    r.state = 'over'; r.endAt = now() + END_S * 1000;
    const winner = w.score[0] === w.score[1] ? -1 : w.score[0] > w.score[1] ? 0 : 1;
    for (const p of r.players.values()) send(p.ws, { t: 'rl_end', score: w.score, winner, you: p.slot });
  }
  function close(r) {
    for (const p of r.players.values()) p.ws.rl = null;
    r.players.clear(); clearTimeout(r.autoTimer); rooms.delete(r);
  }
  setInterval(() => { for (const r of rooms) if (r.world && r.state !== 'lobby') tickRoom(r); }, 1000 / 60).unref();
  setInterval(() => { for (const r of rooms) if (r.state === 'lobby') push(r); }, 1000).unref();

  return {
    handle(ws, m) {
      if (typeof m.t !== 'string' || m.t.slice(0, 3) !== 'rl_') return false;
      if (!ws.pid) return true;
      if (m.t === 'rl_find') {
        if (ws.rl) leave(ws);
        if (ws.room && ws.leaveRace) ws.leaveRace();          // yarış odasındaysa çık
        const mode = +m.mode === 1 ? 1 : 2;
        let r = null;
        for (const x of rooms) if (!x.priv && x.state === 'lobby' && x.mode === mode && x.players.size < maxP(x)) { r = x; break; }
        if (!r) { if (rooms.size > 300) return send(ws, { t: 'rl_err', msg: 'Sunucu dolu' }), true; r = makeRoom(mode); }
        const slot = freeSlot(r); if (slot < 0) return true;
        r.players.set(ws, { ws, slot, name: ws.name });
        ws.rl = r; schedule(r); push(r);
        return true;
      }
      if (m.t === 'rl_ping') { send(ws, { t: 'rl_pong', c: +m.c || 0 }); return true; }
      const r = ws.rl; if (!r) return true;
      if (m.t === 'rl_leave') { leave(ws); send(ws, { t: 'rl_left_room' }); return true; }
      if (m.t === 'rl_go' && r.state === 'lobby') { begin(r); return true; }
      if (m.t === 'rl_in' && r.world) {
        const p = r.players.get(ws); if (!p) return true;
        const c = r.world.cars.find(x => x.slot === p.slot); if (!c) return true;
        if (r.state === 'play' || r.state === 'count') c.inp = SIM.unpackInp(+m.i | 0);
        return true;
      }
      return true;
    },
    // Arkadaş maçı: a ve b yabancı eşleşmeye kapalı özel odaya alınır, 4 sn sonra başlar.
    // mode 2 => ikisi AYNI takım (2 bota karşı) · mode 1 => 1v1 düello
    friendMatch(a, b, mode, meta) {
      mode = +mode === 1 ? 1 : 2; meta = meta || {};
      leave(a); leave(b);
      if (a.readyState !== 1 || b.readyState !== 1) return false;
      const r = makeRoom(mode, true);
      r.players.set(a, { ws: a, slot: 0, name: a.name, friend: meta.b || null });
      r.players.set(b, { ws: b, slot: mode === 2 ? 2 : 1, name: b.name, friend: meta.a || null });
      a.rl = b.rl = r;
      r.autoAt = now() + 4000; r.autoTimer = setTimeout(() => begin(r), 4000);
      push(r); return true;
    },
    onClose(ws) { leave(ws); },
    stats: () => rooms.size
  };
};
