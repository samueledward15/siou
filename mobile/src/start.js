// بيفتح سيو بعد ما الطبقة الـ native تجهز
SiouNative.ready.then(function () {
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); }); }
  return load('engine.js').then(function () { if (SiouNative.content) SiouEngine.addMonths(SiouNative.content.annual); return load('app.js'); });
}).then(function () {
  // الانترو بيفضل لحد ما الخطوط تجهز (٣ ثواني بالكتير)
  var fonts = document.fonts ? Promise.all(['700 20px "Reem Kufi"', '400 16px "IBM Plex Sans Arabic"', '700 16px "IBM Plex Sans Arabic"', '400 20px "Amiri"'].map(function (f) { return document.fonts.load(f, 'سيو'); })) : Promise.resolve();
  return Promise.race([fonts, new Promise(function (r) { setTimeout(r, 3000); })]).catch(function () {});
}).then(function () {
  if (window.siouIntroDone) siouIntroDone();
  var i = document.getElementById('intro'); if (!i) return SiouNative.introDone();
  var t = setInterval(function () { if (/\bout\b/.test(i.className) || !i.parentNode) { clearInterval(t); SiouNative.introDone(); } }, 50);
});
