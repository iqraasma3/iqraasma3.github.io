/* ===== وضع التدبر — آية واحدة على الشاشة، بهدوء، مع الصوت =====
   بيقرا الآيات من قارئ السورة نفسه (.qr-ay) وبيشغّل صوت الآية من مشغل
   التطبيق، وبيتقدّم لوحده لما الصوت يخلص. خروج بزرار واضح.
   كل حاجة جوه try/catch، ولو أي جزء فشل التطبيق بيفضل شغال عادي. */
(function () {
  'use strict';

  /* --- نلتقط عنصر الصوت اللي التطبيق بيعمله بـ new Audio() قبل تحميل app.js --- */
  try {
    var OrigAudio = window.Audio;
    if (OrigAudio && !window.__iqAudioSeen) {
      window.__iqAudioSeen = [];
      window.Audio = function () {
        var el = new OrigAudio();
        try { window.__iqAudioSeen.push(el); window.__iqAudioLast = el; } catch (e) {}
        return el;
      };
      window.Audio.prototype = OrigAudio.prototype;
    }
  } catch (e) {}

  var ST = {
    on: false, i: 0, list: [], surah: '', folder: '', el: null, my: null,
    raf: 0, wrap: null, muted: false
  };

  function $(id) { return document.getElementById(id); }
  function pad3(n) { return String(n).padStart(3, '0'); }
  function arNum(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  function cards() {
    return [].slice.call(document.querySelectorAll('.qr-ay'));
  }

  function collect() {
    var out = [];
    cards().forEach(function (c) {
      var t = c.querySelector('.qr-ay-t');
      if (!t) return;
      var clone = t.cloneNode(true);
      var no = clone.querySelector('.qr-ay-no');
      if (no) no.remove();
      var txt = (clone.textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt) return;
      out.push({ n: +c.getAttribute('data-n'), t: txt });
    });
    return out;
  }

  function surahName() {
    var hs = document.querySelectorAll('.qr-h2');
    for (var i = 0; i < hs.length; i++) {
      var t = (hs[i].textContent || '').trim();
      var m = t.match(/سورة\s+(.+)$/);
      if (m && m[1].trim()) return m[1].trim();
    }
    var el = document.querySelector('.qr-rd-name, .qr-hd-t b, .qr-now-name');
    return el ? (el.textContent || '').trim() : '';
  }

  /* أول تشغيل بيمرّ على مشغل التطبيق عشان نعرف مجلد القارئ، وبعدها نشغّل إحنا */
  function learnFolder(n) {
    var btn = document.querySelector('[data-ap="' + n + '"]');
    if (!btn) return '';
    try { btn.click(); } catch (e) {}
    var el = window.__iqAudioLast || null;
    var src = el && el.src ? el.src : '';
    var m = src.match(/^(https:\/\/everyayah\.com\/data\/[^/]+\/)/);
    if (el) { try { el.pause(); } catch (e) {} }
    return m ? m[1] : '';
  }

  function play() {
    var a = ST.list[ST.i];
    if (!a) return;
    if (!ST.my) {
      ST.my = new window.Audio(); ST.my.preload = 'auto';
      ST.my.addEventListener('ended', function () { if (ST.on) go(1, true); });
    }
    if (!ST.folder) ST.folder = learnFolder(a.n) || 'https://everyayah.com/data/Alafasy_128kbps/';
    var url = ST.folder + pad3(ST.surahNum) + pad3(a.n) + '.mp3';
    if (ST.my.src !== url) { ST.my.src = url; }
    ST.my.play().catch(function () {});
  }

  function pause() { try { if (ST.my) ST.my.pause(); } catch (e) {} }

  function stopAll() {
    pause();
    var el = window.__iqAudioLast;
    if (el) { try { el.pause(); } catch (e) {} }
  }

  function render() {
    if (!ST.wrap) return;
    var a = ST.list[ST.i];
    if (!a) return;
    var tx = ST.wrap.querySelector('.td-txt');
    tx.textContent = a.t;
    tx.classList.toggle('td-long', a.t.length > 240 && a.t.length <= 600);
    tx.classList.toggle('td-xlong', a.t.length > 600);
    ST.wrap.querySelector('.td-no').textContent = '﴿' + arNum(a.n) + '﴾';
    ST.wrap.querySelector('.td-meta').textContent = ST.surah + ' · آية ' + arNum(a.n) + ' من ' + arNum(ST.list.length);
  }

  function go(d, fromAudio) {
    var n = ST.i + d;
    if (n < 0) n = 0;
    if (n > ST.list.length - 1) n = ST.list.length - 1;
    if (n === ST.i && !fromAudio) return;
    ST.i = n;
    render();
    if (!ST.paused) play();
  }

  function surahNumNow() {
    var n = 0;
    try { n = +localStorage.getItem('quran-last-surah.v1') || 0; } catch (e) {}
    if (!n) { try { n = +(JSON.parse(localStorage.getItem('quran-lastpos.v1') || '{}').s || 0); } catch (e) {} }
    return n || 1;
  }

  function enter() {
    if (ST.on) return;
    ST.list = collect();
    if (!ST.list.length) return;
    ST.surah = surahName();
    ST.surahNum = surahNumNow();
    var cur = document.querySelector('.qr-ay.is-on');
    var cn = cur ? +cur.getAttribute('data-n') : 0;
    ST.i = 0;
    if (cn) { for (var k = 0; k < ST.list.length; k++) { if (ST.list[k].n === cn) { ST.i = k; break; } } }
    ST.folder = '';
    ST.on = true;
    build();
    document.documentElement.classList.add('td-on');
    render();
    play();
  }

  function exit() {
    ST.on = false;
    stopAll();
    if (ST.wrap && ST.wrap.parentNode) ST.wrap.parentNode.removeChild(ST.wrap);
    ST.wrap = null;
    document.documentElement.classList.remove('td-on');
  }

  function build() {
    var w = document.createElement('div');
    w.className = 'td-wrap';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    w.setAttribute('aria-label', 'وضع التدبر');
    w.innerHTML =
      '<button type="button" class="td-x" aria-label="خروج من وضع التدبر">✕</button>' +
      '<div class="td-mid">' +
        '<div class="td-no"></div>' +
        '<div class="td-txt"></div>' +
      '</div>' +
      '<div class="td-bar">' +
        '<button type="button" class="td-b td-prev" aria-label="الآية السابقة">‹</button>' +
        '<button type="button" class="td-b td-play" aria-label="تشغيل أو إيقاف">⏸</button>' +
        '<button type="button" class="td-b td-next" aria-label="الآية التالية">›</button>' +
      '</div>' +
      '<div class="td-meta"></div>';
    document.body.appendChild(w);
    ST.wrap = w;

    w.querySelector('.td-x').onclick = function (e) { e.stopPropagation(); exit(); };
    w.querySelector('.td-prev').onclick = function (e) { e.stopPropagation(); go(-1); };
    w.querySelector('.td-next').onclick = function (e) { e.stopPropagation(); go(1); };
    var pb = w.querySelector('.td-play');
    pb.onclick = function (e) {
      e.stopPropagation();
      if (ST.my && !ST.my.paused) { pause(); ST.paused = true; pb.textContent = '▶'; }
      else { ST.paused = false; pb.textContent = '⏸'; play(); }
    };

    /* سحب يمين/شمال للتنقل */
    var x0 = null;
    w.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    w.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
    }, { passive: true });

    /* دوسة على النص = تشغيل/إيقاف */
    w.querySelector('.td-mid').addEventListener('click', function () { pb.click(); });
  }

  function hookAudio() {
    var el = window.__iqAudioLast;
    if (!el || el.__tdHooked) return;
    el.__tdHooked = 1;
    el.addEventListener('ended', function () { if (ST.on) go(1, true); });
  }

  function style() {
    if ($('tdstyle')) return;
    var s = document.createElement('style');
    s.id = 'tdstyle';
    s.textContent = [
      '.td-wrap{position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;align-items:center;justify-content:center;',
      'background:radial-gradient(120% 80% at 50% 0%,#16233a 0%,#0b1220 55%,#080d16 100%);color:#f3eee2;',
      'padding:calc(18px + env(safe-area-inset-top,0px)) 20px calc(22px + env(safe-area-inset-bottom,0px));',
      'font-family:"Amiri",serif;opacity:0;animation:tdIn .35s ease forwards}',
      '@keyframes tdIn{to{opacity:1}}',
      '.td-x{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:14px;background:rgba(255,255,255,.06);',
      'border:1px solid rgba(212,183,124,.28);color:#e9dfc7;width:40px;height:40px;border-radius:50%;font-size:16px;line-height:1}',
      '.td-mid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;width:100%;max-width:620px;gap:18px;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:54px 2px 6px}',
      '.td-no{font-size:clamp(15px,4.2vw,20px);color:#d4b77c;letter-spacing:.02em}',
      '.td-txt{font-size:clamp(28px,9.2vw,58px);line-height:1.95;color:#f6f1e5;text-shadow:0 1px 0 rgba(0,0,0,.25);margin:auto 0}',
      '.td-txt.td-long{font-size:clamp(19px,5.6vw,30px);line-height:1.85}',
      '.td-txt.td-xlong{font-size:clamp(16px,4.6vw,24px);line-height:1.8}',
      '.td-bar{display:flex;align-items:center;gap:14px;margin-top:8px}',
      '.td-b{width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.05);border:1px solid rgba(212,183,124,.35);',
      'color:#e9dfc7;font-size:20px;line-height:1;display:flex;align-items:center;justify-content:center}',
      '.td-play{width:60px;height:60px;background:rgba(212,183,124,.14);border-color:rgba(212,183,124,.55);font-size:16px}',
      '.td-meta{margin-top:14px;font-family:system-ui,sans-serif;font-size:12.5px;color:rgba(233,223,199,.62)}',
      '.td-fab{position:fixed;left:12px;bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:55;',
      'background:linear-gradient(180deg,#1a2740,#131c2c);color:#e9dfc7;border:1px solid rgba(212,183,124,.4);',
      'border-radius:999px;padding:9px 15px;font-family:system-ui,sans-serif;font-size:13px;box-shadow:0 8px 22px rgba(8,13,22,.35)}',
      'html.td-on,html.td-on body{overflow:hidden}'
    ].join('');
    document.head.appendChild(s);
  }

  function fab() {
    var onReader = cards().length > 0;
    var b = $('tdfab');
    if (!onReader) { if (b && b.parentNode) b.parentNode.removeChild(b); return; }
    if (b) return;
    style();
    b = document.createElement('button');
    b.type = 'button';
    b.id = 'tdfab';
    b.className = 'td-fab';
    b.textContent = 'وضع التدبر';
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); enter(); };
    document.body.appendChild(b);
  }

  function boot() {
    style();
    fab();
    setInterval(fab, 1200);
    setInterval(hookAudio, 800);
    document.addEventListener('keydown', function (e) {
      if (!ST.on) return;
      if (e.key === 'Escape') exit();
      else if (e.key === 'ArrowLeft') go(1);
      else if (e.key === 'ArrowRight') go(-1);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
