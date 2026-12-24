// بيفتح سيو بعد ما الطبقة الـ native تجهز
SiouNative.ready.then(function () {
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); }); }
  return load('engine.js').then(function () { if (SiouNative.content) SiouEngine.addMonths(SiouNative.content.annual); return load('app.js'); });
}).then(function () {
  if (window.siouIntroDone) siouIntroDone();
  var i = document.getElementById('intro'); if (!i) return SiouNative.introDone();
  var t = setInterval(function () { if (/\bout\b/.test(i.className) || !i.parentNode) { clearInterval(t); SiouNative.introDone(); } }, 50);
});
