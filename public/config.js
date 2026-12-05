/* Sunucu adresi.
   - Siteyi sunucudan açıyorsan (Render vb. tarayıcı/PWA) BOŞ bırak: otomatik aynı adres kullanılır.
   - APK / Capacitor / dosyadan açılan paket için buraya yayındaki sunucu adresini yaz (https ile, sonunda / olmadan):
       window.TURBO_SERVER = 'https://turbo-gp-kart-xxxx.onrender.com';
     (http:// yazma: Android 9+ düz http/ws bağlantısını engeller.) */
window.TURBO_SERVER = window.TURBO_SERVER || '';
