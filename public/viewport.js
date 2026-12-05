/* Turbo GP Kart — ekran döndürme / dokunmatik yardımcısı (v19)
   Neden var?
   - Telefon yan çevrilince tarayıcı ekran ölçüsünü birkaç kez art arda değiştirir (özellikle iOS ve
     adres çubuğu olan Android). CSS'teki 100dvh her seferinde sahneyi yeniden boyutlandırıp titretiyordu.
     Burada ölçü tek yerden, sakinleşince alınır ve --vw / --vh değişkenlerine yazılır.
   - Döndürme sırasında ağır animasyonlar durdurulur (html.rot), bitince geri açılır.
   - Dokunmatik cihaz algısı: html.touch (joystick + butonlar bununla görünür).
   - Döndürme / arka plana atma / odak kaybı olursa basılı kalan joystick ve butonlar bırakılır
     ('turbo-release' olayı) — araç kendi kendine gaz/direksiyon basılı kalmasın. */
(() => {
  const root = document.documentElement;
  const mm = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
  const ua = navigator.userAgent || '';

  /* ---- dokunmatik algısı ---- */
  const isTouch = mm('(pointer:coarse)')
    || (mm('(any-pointer:coarse)') && !mm('(any-hover:hover) and (any-pointer:fine)'))
    || (navigator.maxTouchPoints > 0 && (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)
        || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)));   // iPadOS "masaüstü" kimliği
  const smallTouch = ('ontouchstart' in window) && Math.min(screen.width || 9999, screen.height || 9999) <= 900;   // küçük ekran + dokunuş = telefon/tablet
  window.TURBO_VIEW = 19;
  if (isTouch || smallTouch) root.classList.add('touch');
  addEventListener('touchstart', () => root.classList.add('touch'), { once: true, passive: true, capture: true });

  /* ---- ölçü (px) -> --vw / --vh ---- */
  let lw = 0, lh = 0, rotTimer = 0, pollTimer = 0, raf = 0;
  const typing = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
  function measure(force) {
    if (!force && typing()) return;                    // klavye açıkken (isim yazarken) sahneyi ezme
    const w = innerWidth, h = innerHeight;
    if (!w || !h || (w === lw && h === lh)) return;
    lw = w; lh = h;
    root.style.setProperty('--vw', (w / 100) + 'px');
    root.style.setProperty('--vh', (h / 100) + 'px');
  }
  function release() { try { dispatchEvent(new Event('turbo-release')); } catch (e) {} }

  function onResize() {
    root.classList.add('rot');
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; measure(); });
    clearTimeout(rotTimer);
    rotTimer = setTimeout(() => { measure(); root.classList.remove('rot'); }, 350);   // ölçü oturunca animasyonlar geri gelir
  }
  function onOrient() {
    release();
    onResize();
    // iOS orientationchange sonrası innerWidth/innerHeight'ı geç günceller: kısa süre yokla
    clearInterval(pollTimer);
    let n = 0;
    pollTimer = setInterval(() => { measure(); if (++n > 14) clearInterval(pollTimer); }, 60);
  }

  measure(true);
  addEventListener('resize', onResize, { passive: true });
  addEventListener('orientationchange', onOrient, { passive: true });
  try { screen.orientation && screen.orientation.addEventListener('change', onOrient); } catch (e) {}
  addEventListener('pageshow', () => measure(true));
  addEventListener('blur', release);
  addEventListener('pagehide', release);
  document.addEventListener('visibilitychange', () => { if (document.hidden) release(); else measure(true); });
  document.addEventListener('focusout', () => setTimeout(() => measure(), 250));    // klavye kapandı -> ölçüyü yenile
  document.addEventListener('contextmenu', e => { if (root.classList.contains('touch') && !/^(INPUT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) e.preventDefault(); });

  /* ---- kontrol ekranı: adresin sonuna ?debug ekle (örn. .../?debug) ---- */
  if (/[?&]debug\b/.test(location.search)) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:rgba(0,0,0,.8);color:#7CFF7C;font:11px/1.35 monospace;padding:5px 7px;pointer-events:none;white-space:pre';
    const upd = () => {
      const pad = document.getElementById('pad');
      d.textContent = 'viewport.js v' + window.TURBO_VIEW + '\n' +
        'html: ' + root.className + '\n' +
        'coarse=' + mm('(pointer:coarse)') + ' any-coarse=' + mm('(any-pointer:coarse)') + ' hover=' + mm('(hover:hover)') + '\n' +
        'maxTouch=' + navigator.maxTouchPoints + ' ontouch=' + ('ontouchstart' in window) + '\n' +
        'inner=' + innerWidth + 'x' + innerHeight + ' dpr=' + devicePixelRatio + '\n' +
        'pad=' + (pad ? getComputedStyle(pad).display + '/' + getComputedStyle(pad).visibility : 'YOK') + ' st=' + document.body.dataset.st;
    };
    document.addEventListener('DOMContentLoaded', () => { document.body.appendChild(d); upd(); setInterval(upd, 500); });
  }
})();
