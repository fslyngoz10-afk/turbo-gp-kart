/* ============================================================
   TURBO GP KART — Araç modelleri (voxel / piksel)
   Her araç küçük küplerden (voxel) kurulur; game.js bunları 32 açıdan
   izometrik piksel sprite'a çevirir. Eksenler: +x = ön, y = genişlik, z = yukarı.
   Renk anahtarları:
     b  gövde        dk koyu gövde      h  vurgu rengi (şerit / kanat)
     w  lastik       hb jant            ex egzoz        wh beyaz
     gs cam          gh cam parlaması   ch krom         bk siyah
     rl arka lamba   hl far             am sarı sinyal  ca karbon
     sk/st/hs/gl     sürücü (ten / tulum / kask / eldiven)
   ============================================================ */
(function (G) {
'use strict';

const VEH = [];

function builder(m) {
  const B = (a, b, c, d, e, f, k) => {
    for (let x = a; x < b; x++) for (let y = c; y < d; y++) for (let z = e; z < f; z++) m.set(x + ',' + y + ',' + z, k);
  };
  const X = (a, b, c, d, e, f) => {
    for (let x = a; x < b; x++) for (let y = c; y < d; y++) for (let z = e; z < f; z++) m.delete(x + ',' + y + ',' + z);
  };
  const S = (a, b, c, d, e, f, k) => { B(a, b, c, d, e, f, k); B(a, b, -d, -c, e, f, k); };     // sağ + sol (ayna)
  const SX = (a, b, c, d, e, f) => { X(a, b, c, d, e, f); X(a, b, -d, -c, e, f); };
  // tekerlek: xc merkez (x), d çap, y0..y1 genişlik (iki yana ayna). o: {tire, hub, ring, hubr}
  const W = (xc, d, y0, y1, o) => {
    o = o || {};
    const r = d / 2, tire = o.tire || 'w', hub = o.hub || 'hb', ring = o.ring || null, hr = r * (o.hubr || .5);
    for (let z = 0; z < d; z++) {
      const dz = z + .5 - r;
      for (let x = Math.floor(xc - r) - 1; x <= Math.ceil(xc + r); x++) {
        const dx = x + .5 - xc, q = dx * dx + dz * dz;
        if (q > r * r + .01) continue;
        const dist = Math.sqrt(q);
        for (let y = y0; y < y1; y++) {
          let k = tire;
          if (y === y1 - 1) {
            if (dist <= hr) k = hub;
            else if (ring && dist >= r * .6 && dist <= r * .88) k = ring;
          }
          m.set(x + ',' + y + ',' + z, k);
          m.set(x + ',' + (-y - 1) + ',' + z, k);
        }
      }
    }
  };
  return { B, X, S, SX, W };
}

function add(id, name, desc, h, fn) { VEH.push({ id, name, desc, h, fn, _m: null }); }

/* ---------------------------------------------------------------- 0 · KART */
add('kart', 'KART', 'Klasik go-kart', 17, (o) => {
  const { B } = o;
  B(-10, 10, -4, 4, 1, 2, 'dk');
  B(-10, -4, -7, -4, 0, 5, 'w'); B(-10, -4, 4, 7, 0, 5, 'w'); B(5, 9, -7, -4, 0, 4, 'w'); B(5, 9, 4, 7, 0, 4, 'w');
  B(-8, -6, -7, -6, 1, 4, 'hb'); B(-8, -6, 6, 7, 1, 4, 'hb'); B(6, 8, -7, -6, 1, 3, 'hb'); B(6, 8, 6, 7, 1, 3, 'hb');
  B(-9, -1, -4, 4, 2, 5, 'b'); B(-1, 4, -4, 4, 2, 4, 'b'); B(4, 10, -3, 3, 2, 4, 'b'); B(-3, 4, -5, -4, 2, 4, 'b'); B(-3, 4, 4, 5, 2, 4, 'b');
  B(10, 12, -5, 5, 1, 3, 'dk'); B(9, 10, -2, 2, 3, 4, 'wh');
  B(-9, -1, -1, 1, 4, 5, 'hs'); B(4, 9, -1, 1, 3, 4, 'hs');
  B(-8, -4, -2, 2, 5, 8, 'dk'); B(-11, -9, -3, -2, 2, 4, 'ex'); B(-11, -9, 2, 3, 2, 4, 'ex');
  B(-10, -9, -3, -2, 5, 8, 'dk'); B(-10, -9, 2, 3, 5, 8, 'dk');
  B(-12, -8, -7, 7, 8, 9, 'b'); B(-12, -8, -7, -6, 7, 11, 'dk'); B(-12, -8, 6, 7, 7, 11, 'dk');
  B(-7, -5, -3, 3, 4, 11, 'dk'); B(-5, -1, -3, 3, 5, 11, 'st'); B(-5, -1, -4, 4, 9, 11, 'st');
  B(-1, 3, -4, -3, 8, 10, 'st'); B(-1, 3, 3, 4, 8, 10, 'st');
  B(3, 4, -4, -3, 8, 10, 'gl'); B(3, 4, 3, 4, 8, 10, 'gl'); B(3, 4, -1, 1, 5, 9, 'dk'); B(4, 5, -4, 4, 8, 10, 'dk');
  B(-4, -2, -1, 1, 11, 12, 'sk'); B(-5, 0, -3, 3, 11, 16, 'h'); B(-4, -1, -2, 2, 16, 17, 'h');
  B(-5, 0, -1, 1, 15, 16, 'hs'); B(-4, -1, -1, 1, 16, 17, 'hs');
  B(0, 1, -2, 2, 11, 12, 'h'); B(0, 1, -2, 2, 12, 14, 'vz'); B(0, 1, 1, 2, 13, 14, 'vl');
});

/* ---------------------------------------------------------------- 1 · SÜPER SPOR */
add('spor', 'SPOR', 'Alçak süper spor coupe', 12, (o) => {
  const { B, X, S, SX, W } = o;
  B(-12, 12, -5, 5, 1, 2, 'bk');                   // zemin
  B(-13, 5, -6, 6, 2, 5, 'b');                     // arka + orta gövde
  S(-12, -5, 4, 6, 5, 6, 'b');                     // arka kalçalar
  B(5, 9, -6, 6, 2, 4, 'b');                       // kaput
  B(9, 13, -5, 5, 2, 3, 'b');                      // burun (kama)
  S(5, 11, 4, 6, 4, 5, 'b');                       // ön çamurluk kabarması
  // motor kapağı (karbon ızgara)
  B(-11, -5, -3, 3, 5, 6, 'ca');
  B(-10, -6, -2, 2, 5, 6, 'bk'); B(-9, -7, -1, 1, 5, 6, 'ca');
  // kabin: kademeli, dar, eğimli
  B(-6, 4, -4, 4, 5, 6, 'gs');
  B(5, 7, -4, 4, 4, 5, 'gs');
  B(4, 5, -4, 4, 5, 6, 'gs');
  B(-5, 3, -3, 3, 6, 7, 'gs');
  B(-4, 2, -3, 3, 7, 8, 'b');
  B(-9, -6, -4, 4, 5, 6, 'gs');                    // arka cam eğimi
  S(-5, 3, 3, 4, 5, 7, 'dk');                      // kapı çerçevesi
  S(-1, 0, 3, 4, 5, 7, 'dk');
  S(-3, 2, 3, 4, 6, 7, 'gh');                      // yan cam parlaması
  // yan hava girişleri, etek
  S(-8, -4, 5, 6, 3, 5, 'bk');
  S(-3, 4, 5, 6, 2, 3, 'bk');
  // şerit
  B(-13, -11, -1, 1, 4, 5, 'h'); B(-13, -5, -1, 1, 5, 6, 'h');
  B(-4, 2, -1, 1, 7, 8, 'h'); B(5, 9, -1, 1, 3, 4, 'h'); B(9, 13, -1, 1, 2, 3, 'h');
  // arka: stop çubuğu, egzoz, kanat
  B(-13, -12, -5, 5, 3, 4, 'rl');
  S(-13, -12, 1, 3, 2, 3, 'ex');
  B(-13, -12, -4, 4, 2, 3, 'bk');
  S(-12, -10, 4, 5, 6, 8, 'dk');
  B(-13, -9, -6, 6, 8, 9, 'h');
  S(-13, -9, 6, 7, 7, 10, 'dk');
  // ön: splitter, far, hava girişi
  B(9, 13, -6, 6, 1, 2, 'bk');
  S(12, 13, 2, 5, 2, 3, 'hl');
  B(12, 13, -2, 2, 2, 3, 'bk');
  // tekerlekler
  W(-8, 6, 5, 7, { ring: 'bk', hub: 'ch' });
  W(8, 5, 5, 7, { ring: 'bk', hub: 'ch' });
});

/* ---------------------------------------------------------------- 2 · FORMULA */
add('formula', 'FORMULA', 'Açık tekerlekli yarış aracı', 13, (o) => {
  const { B, X, S, SX, W } = o;
  // ana gövde (monokok)
  B(-9, 9, -2, 2, 1, 3, 'b');
  B(-9, -1, -2, 2, 3, 4, 'b');
  B(9, 13, -1, 1, 2, 3, 'b');                      // burun
  B(11, 13, -1, 1, 2, 3, 'h');
  // yan kasalar (sidepod)
  S(-5, 4, 2, 5, 1, 4, 'b');
  S(4, 6, 2, 5, 1, 3, 'b');
  S(4, 5, 2, 5, 3, 4, 'bk');                       // hava girişi
  S(-5, 4, 4, 5, 3, 4, 'h');                       // üst vurgu çizgisi
  // sürücü: kokpit, kask, halo
  B(-2, 3, -1, 1, 3, 4, 'bk');
  B(-2, 1, -1, 1, 4, 6, 'h');                      // kask
  B(1, 2, -1, 1, 4, 5, 'vl');                      // vizör
  B(-1, 3, -1, 1, 6, 7, 'bk');                     // halo
  S(2, 3, 1, 2, 4, 7, 'bk');
  B(3, 4, -1, 1, 4, 6, 'bk');
  // motor kapağı + hava kutusu
  B(-9, -2, -1, 1, 4, 6, 'b');
  B(-4, -2, -1, 1, 6, 8, 'b'); B(-2, -1, -1, 1, 6, 8, 'bk');
  B(-9, -7, -1, 1, 6, 7, 'b');                     // yüzgeç
  // arka kanat
  B(-13, -10, -5, 5, 6, 7, 'h');
  B(-13, -11, -5, 5, 8, 9, 'h');
  S(-13, -10, 4, 5, 3, 9, 'dk');
  B(-11, -9, -1, 1, 3, 6, 'dk');
  B(-13, -12, -1, 1, 3, 5, 'rl');                  // yağmur lambası
  S(-12, -10, 1, 2, 3, 4, 'ex');
  // ön kanat
  B(11, 13, -6, 6, 1, 2, 'h');
  S(11, 13, 5, 6, 1, 3, 'dk');
  B(11, 13, -1, 1, 1, 2, 'bk');
  // salıncaklar
  S(6, 9, 2, 5, 2, 3, 'dk');
  S(-8, -6, 2, 4, 2, 3, 'dk');
  // tekerlekler
  W(8, 5, 4, 7, { hub: 'hb' });
  W(-8, 6, 4, 7, { hub: 'hb' });
});

/* ---------------------------------------------------------------- 3 · RALLİ */
add('ralli', 'RALLİ', 'Ralli hatchback', 14, (o) => {
  const { B, X, S, SX, W } = o;
  B(-11, 11, -5, 5, 1, 2, 'dk');
  B(-11, 5, -6, 6, 2, 5, 'b');
  B(5, 12, -6, 6, 2, 4, 'b');
  // kabin
  B(-8, 4, -5, 5, 5, 8, 'gs');
  B(-9, -8, -5, 5, 5, 8, 'b');
  S(-8, 4, 5, 6, 5, 8, 'gs');
  S(-8, -7, 4, 6, 5, 8, 'b'); S(3, 5, 4, 6, 5, 7, 'b');
  B(-7, 3, -4, 4, 8, 9, 'h');                      // çatı rengi
  B(4, 6, -5, 5, 4, 6, 'gs');                      // ön cam eğimi
  S(-1, 0, 5, 6, 5, 8, 'dk');
  // kaput
  B(5, 9, -6, 6, 3, 4, 'b');
  B(6, 10, -2, 2, 4, 5, 'bk');                     // hava girişi
  B(5, 12, -1, 1, 3, 4, 'h');
  // şerit + kapı numarası
  S(-8, 4, 5, 6, 3, 4, 'h');
  S(-2, 2, 5, 6, 4, 5, 'wh');
  // çatı lambaları
  B(0, 3, -4, 4, 9, 10, 'bk');
  S(3, 4, 1, 4, 9, 10, 'hl');
  B(3, 4, -1, 1, 9, 10, 'hl');
  // büyük arka kanat
  S(-11, -9, 4, 5, 5, 8, 'dk');
  B(-12, -8, -6, 6, 8, 9, 'h');
  S(-12, -8, 6, 7, 7, 10, 'dk');
  // ışıklar
  S(-11, -10, 3, 6, 3, 5, 'rl');
  S(11, 12, 3, 6, 2, 4, 'hl');
  B(11, 12, -2, 2, 2, 3, 'bk');
  B(11, 12, -1, 1, 3, 4, 'am');
  S(-12, -11, 2, 4, 1, 3, 'ex');
  // çamurluk genişlikleri + tekerlekler
  S(-10, -4, 5, 7, 5, 6, 'bk');
  S(4, 10, 5, 7, 5, 6, 'bk');
  W(-7, 5, 5, 7, { ring: 'bk', hub: 'hb' });
  W(7, 5, 5, 7, { ring: 'bk', hub: 'hb' });
});

/* ---------------------------------------------------------------- 4 · KASLI */
add('kasli', 'KASLI', 'Güçlü kaslı araba', 13, (o) => {
  const { B, X, S, SX, W } = o;
  B(-12, 12, -5, 5, 1, 2, 'dk');
  B(-13, 12, -6, 6, 2, 5, 'b');
  // arka çamurluk kalçası
  S(-11, -4, 4, 6, 5, 6, 'b');
  // kabin (geride, alçak)
  B(-8, 1, -5, 5, 5, 8, 'gs');
  B(-7, 0, -4, 4, 8, 9, 'b');
  B(1, 4, -5, 5, 5, 6, 'gs');
  B(1, 3, -4, 4, 6, 7, 'gs');
  B(-10, -8, -5, 5, 5, 6, 'gs');
  S(-8, 1, 5, 6, 5, 8, 'gs');
  S(-3, -2, 5, 6, 5, 8, 'dk');
  S(-8, -7, 4, 6, 5, 8, 'b');
  // kaput çıkıntısı
  B(4, 9, -2, 2, 5, 6, 'bk');
  B(5, 8, -1, 1, 6, 7, 'bk');
  // yarış şeritleri (kaput, çatı, bagaj)
  S(-13, -10, 1, 3, 4, 5, 'h'); S(-10, -8, 1, 3, 4, 5, 'h');
  S(4, 12, 1, 3, 4, 5, 'h');
  S(-7, 0, 1, 3, 8, 9, 'h');
  // krom tampon + ızgara
  B(12, 13, -6, 6, 2, 3, 'ch');
  B(11, 12, -3, 3, 3, 5, 'bk');
  B(11, 12, -3, 3, 3, 4, 'ch');
  S(11, 12, 3, 5, 3, 5, 'hl');
  B(-13, -12, -6, 6, 2, 3, 'ch');
  B(-13, -12, -5, 5, 3, 4, 'rl');
  S(-13, -12, 2, 4, 1, 2, 'ex');
  // krom yan şerit
  S(-4, 4, 5, 6, 3, 4, 'ch');
  // tekerlekler
  W(-8, 6, 5, 7, { ring: 'bk', hub: 'ch' });
  W(8, 5, 5, 7, { ring: 'bk', hub: 'ch' });
});

/* ---------------------------------------------------------------- 5 · BUGGY */
add('buggy', 'BUGGY', 'Arazi buggy', 15, (o) => {
  const { B, X, S, SX, W } = o;
  // şasi + gövde
  B(-9, 9, -3, 3, 1, 2, 'dk');
  B(-8, 8, -3, 3, 2, 4, 'b');
  B(5, 12, -3, 3, 2, 4, 'b');
  B(8, 12, -3, 3, 4, 5, 'b');
  B(-12, -7, -3, 3, 2, 4, 'dk');                   // motor bloğu
  B(-11, -8, -2, 2, 4, 6, 'ex');
  B(-11, -8, -1, 1, 6, 7, 'ch');
  // koltuk + sürücü
  B(-5, -3, -2, 2, 4, 7, 'bk');
  B(-4, -1, -2, 2, 4, 7, 'st');
  B(-4, 0, -2, 2, 7, 10, 'hs');
  B(0, 1, -1, 1, 8, 9, 'vl');
  B(-3, 0, -2, 2, 9, 10, 'hs');
  B(0, 3, -3, -2, 5, 6, 'gl'); B(0, 3, 2, 3, 5, 6, 'gl');
  B(2, 3, -2, 2, 5, 7, 'bk');                      // direksiyon
  // koruma kafesi
  S(-6, -5, 2, 3, 4, 11, 'dk');
  S(3, 4, 2, 3, 4, 9, 'dk');
  S(-6, 4, 2, 3, 10, 11, 'dk');
  B(-6, -5, -3, 3, 10, 11, 'dk');
  B(3, 4, -3, 3, 8, 9, 'dk');
  S(3, 5, 2, 3, 8, 9, 'dk');
  // farlar + tampon
  S(12, 13, 1, 3, 3, 4, 'hl');
  B(11, 12, -4, 4, 2, 3, 'bk');
  B(11, 13, -1, 1, 2, 3, 'bk');
  B(-12, -11, -2, 2, 5, 6, 'rl');
  // süspansiyon
  S(7, 9, 3, 4, 2, 3, 'dk');
  S(-9, -7, 3, 4, 2, 3, 'dk');
  // büyük tekerlekler
  W(8, 6, 4, 7, { ring: 'dk', hub: 'hb' });
  W(-8, 8, 4, 7, { ring: 'dk', hub: 'hb' });
});

/* ---------------------------------------------------------------- 6 · RETRO */
add('retro', 'RETRO', 'Kanatlı klasik coupe', 13, (o) => {
  const { B, X, S, SX, W } = o;
  B(-11, 11, -5, 5, 1, 2, 'dk');
  B(-11, 11, -5, 5, 2, 5, 'b');
  // büyük çamurluklar
  S(5, 11, 4, 7, 4, 6, 'b');
  S(-11, -3, 4, 7, 4, 6, 'b');
  S(5, 11, 5, 7, 2, 4, 'b');
  S(-11, -3, 5, 7, 2, 4, 'b');
  // kanatçıklar
  S(-12, -9, 4, 6, 6, 9, 'b');
  S(-12, -11, 4, 6, 7, 8, 'rl');
  // kabin (yuvarlak)
  B(-7, 3, -4, 4, 5, 8, 'gs');
  B(-6, 2, -3, 3, 8, 9, 'h');
  B(-8, -7, -4, 4, 5, 7, 'gs');
  B(3, 5, -4, 4, 5, 7, 'gs');
  B(5, 6, -4, 4, 5, 6, 'gs');
  S(-7, 3, 4, 5, 5, 8, 'gs');
  S(-1, 0, 4, 5, 5, 8, 'ch');
  S(3, 4, 4, 5, 5, 8, 'ch');
  // gövde ikinci renk şeridi
  S(-3, 5, 5, 6, 3, 4, 'ch');
  B(-11, -6, -3, 3, 5, 6, 'b');
  // krom ızgara, tamponlar, farlar
  B(10, 11, -3, 3, 2, 5, 'ch');
  B(10, 11, -2, 2, 3, 4, 'bk');
  S(10, 11, 3, 5, 3, 5, 'hl');
  B(11, 12, -6, 6, 2, 3, 'ch');
  B(-12, -11, -6, 6, 2, 3, 'ch');
  S(-11, -10, 3, 5, 3, 4, 'rl');
  // kaput ortası krom çizgi + süs
  B(5, 10, -1, 1, 5, 6, 'h');
  B(9, 10, -1, 1, 6, 7, 'ch');
  // beyaz yanaklı lastikler
  W(-7, 5, 5, 7, { ring: 'wh', hub: 'ch' });
  W(7, 5, 5, 7, { ring: 'wh', hub: 'ch' });
});

/* ---------------------------------------------------------------- yardımcılar */
function vmodel(i) {
  const v = VEH[i] || VEH[0];
  if (!v._m) { v._m = new Map(); v.fn(builder(v._m)); }
  return v._m;
}

G.VEH = VEH;
G.vmodel = vmodel;
if (typeof module !== 'undefined' && module.exports) module.exports = { VEH, vmodel };
})(typeof window !== 'undefined' ? window : globalThis);
