/* ===== مؤشر الموجة في المشغل الصغير — بيقرا الصوت الحقيقي من الـ audio =====
   بيشتغل على #qmini .qr-mp-wave (٥ شرطات). لو الصوت اتفتح، بيترسم من تحليل
   الترددات الحقيقية. لو المتصفح رفض يقرا الصوت (CORS) بيرجع لحركة هادية
   ومش بيوقف التشغيل. كل حاجة جوه try/catch عشان ما توقفش التطبيق أبدًا. */
(function () {
  'use strict';
  try {
    var A = document.getElementById('audio');
    if (!A) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;

    /* لازم crossOrigin قبل أي تحميل، ومصادر الموقع كلها بترجع ACAO * */
    try { A.crossOrigin = 'anonymous'; } catch (e) {}

    var ctx = null, an = null, buf = null, raf = 0, failed = false, zeroSince = 0;
    var retried = false;

    var st = document.createElement('style');
    st.id = 'vizstyle';
    st.textContent = '.qr-mp-wave.viz-live i{animation:none!important}';
    document.head.appendChild(st);

    function ensureCtx() {
      if (ctx || failed) return !!ctx;
      try {
        ctx = new AC();
        var src = ctx.createMediaElementSource(A);
        an = ctx.createAnalyser();
        an.fftSize = 128;
        an.smoothingTimeConstant = 0.78;
        src.connect(an);
        an.connect(ctx.destination);
        buf = new Uint8Array(an.frequencyBinCount);
        return true;
      } catch (e) {
        ctx = null; an = null; failed = true;
        try { window.__vizState = 'audio-tap-failed'; } catch (e2) {}
        return false;
      }
    }

    function bars() {
      var w = document.querySelector('#qmini .qr-mp-wave') || document.querySelector('.qr-mp-wave');
      if (!w) return null;
      return w;
    }

    function idle(w, its, t) {
      w.classList.remove('viz-live');
      for (var i = 0; i < its.length; i++) {
        var v = 0.22 + 0.16 * (1 + Math.sin(t / 620 + i * 0.9)) / 2;
        its[i].style.transform = 'scaleY(' + v.toFixed(3) + ')';
        its[i].style.opacity = '0.55';
      }
    }

    function live(w, its) {
      w.classList.add('viz-live');
      var n = an.frequencyBinCount;
      an.getByteFrequencyData(buf);
      /* خمس نطاقات منخفض→عالي، من غير آخر ربع الطيف (غالبًا فاضي) */
      var top = Math.max(8, Math.floor(n * 0.72));
      var total = 0;
      for (var b = 0; b < 5; b++) {
        var s = Math.floor(b * top / 5), e = Math.floor((b + 1) * top / 5);
        var sum = 0, cnt = 0;
        for (var i = s; i < e; i++) { sum += buf[i]; cnt++; }
        var val = cnt ? sum / cnt : 0;
        total += val;
        var h = 0.16 + Math.min(1, val / 150) * 0.84;
        its[b].style.transform = 'scaleY(' + h.toFixed(3) + ')';
        its[b].style.opacity = String(0.45 + Math.min(1, val / 170) * 0.55);
      }
      return total;
    }

    function frame() {
      raf = 0;
      var w = bars();
      if (!w) { raf = requestAnimationFrame(frame); return; }
      var its = w.querySelectorAll('i');
      if (!its.length) { raf = requestAnimationFrame(frame); return; }
      var t = Date.now();

      if (A.paused || A.ended || failed) {
        idle(w, its, t);
        if (failed) { try { window.__vizState = window.__vizState || 'cors-blocked'; } catch (e) {} }
        raf = requestAnimationFrame(frame);
        return;
      }

      if (!ensureCtx()) { idle(w, its, t); raf = requestAnimationFrame(frame); return; }
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }

      var total = live(w, its);
      if (total > 0) { zeroSince = 0; window.__vizState = 'live'; }
      else {
        if (!zeroSince) zeroSince = t;
        else if (t - zeroSince > 1800) {
          failed = true;
          window.__vizState = 'cors-blocked';
        }
      }
      raf = requestAnimationFrame(frame);
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    A.addEventListener('play', function () {
      zeroSince = 0;
      if (!failed) ensureCtx();
      if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      kick();
    }, true);
    A.addEventListener('pause', kick, true);
    A.addEventListener('ended', kick, true);

    /* لو crossOrigin خرّب التحميل على مصدر مش بيسمح، نرجّع التشغيل زي ما كان */
    A.addEventListener('error', function () {
      if (retried || A.crossOrigin !== 'anonymous') return;
      retried = true;
      try {
        A.crossOrigin = null;
        failed = true;
        window.__vizState = 'cors-retry-plain';
        var u = A.src;
        if (u) { A.src = u; A.load(); A.play().catch(function () {}); }
      } catch (e) {}
    }, true);

    setInterval(function () { if (!raf) kick(); }, 1200);
    kick();
  } catch (e) {}
})();
