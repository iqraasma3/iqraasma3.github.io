/* المزيد: إذاعة القرآن الكريم من القاهرة + أخطاء تلاوة القرآن + حصن المسلم
   External file (CSP: script-src 'self'). Data for حصن المسلم lives in hisn-data.js (window.HISN). */
(function () {
  var RADIO = 'https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eDj2EPG1TJSZ96I3501GHL8PEQn19iEPIDOufl8yq2RY/a_8zddwpw4qxwk.m3u8';
  var RADIO_ALT = 'https://stream.radiojar.com/8s5u5tpdtwzuv';
  var MIST = 'https://www.mp3quran.net/ar/recitation-mistakes';
  var STATION = 'إذاعة القرآن الكريم من القاهرة';

  function ar(v) { var d = '٠١٢٣٤٥٦٧٨٩', s = '' + v, o = ''; for (var i = 0; i < s.length; i++) { var c = s.charAt(i); o += (c >= '0' && c <= '9') ? d.charAt(+c) : c; } return o; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s).replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim(); }

  var CSS = '' +
    '.qr-m2-wrap{margin:0 0 12px}' +
    '.qr-m2-row{width:100%;box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:14px 15px;border-radius:var(--r-lg,20px);border:1px solid var(--g-brd,rgba(20,26,36,.09));background:var(--g-bg,rgba(255,255,255,.55));-webkit-backdrop-filter:blur(var(--g-blur,16px));backdrop-filter:blur(var(--g-blur,16px));color:var(--ink,#141a24);font:inherit;font-size:15px;text-align:right;box-shadow:var(--g-edge,inset 0 1px 0 rgba(255,255,255,.4)),var(--g-sh,0 10px 30px rgba(16,24,40,.13));cursor:pointer;transition:transform .12s ease;text-decoration:none}' +
    '.qr-m2-row:active{transform:scale(.99)}' +
    '.qr-m2-ico{width:34px;height:34px;flex:0 0 auto;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,var(--acc,#2f5fa8) 14%,transparent);color:var(--acc,#2f5fa8)}' +
    '.qr-m2-t{flex:1 1 auto;min-width:0;font-weight:600;line-height:1.35}' +
    '.qr-m2-s{display:block;font-weight:400;font-size:12px;margin-top:3px;color:color-mix(in srgb,var(--ink,#141a24) 55%,transparent)}' +
    '.qr-m2-chev{flex:0 0 auto;font-size:20px;line-height:1;color:color-mix(in srgb,var(--ink,#141a24) 32%,transparent)}' +
    '.qr-m2{position:fixed;inset:0;z-index:141;display:flex;flex-direction:column;background:radial-gradient(120% 70% at 50% 0%,color-mix(in srgb,var(--acc,#2f5fa8) 12%,transparent),transparent 68%),var(--bg,#f2f5fa);color:var(--ink,#141a24);padding:calc(8px + env(safe-area-inset-top)) 16px calc(12px + env(safe-area-inset-bottom))}' +
    '.qr-m2[hidden]{display:none}' +
    '.qr-m2-h{display:flex;align-items:center;gap:10px;min-height:44px;flex:0 0 auto}' +
    '.qr-m2-h b{flex:1 1 auto;font-size:17px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.qr-m2-x{width:38px;height:38px;flex:0 0 auto;border-radius:12px;border:1px solid var(--line,#e1e7f1);background:var(--surf2,#f7f9fd);color:var(--ink,#141a24);font-size:16px;display:grid;place-items:center;cursor:pointer}' +
    '.qr-m2-body{flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;padding:6px 0 8px}' +
    '.qr-rd-card{display:flex;flex-direction:column;align-items:center;gap:16px;padding:26px 18px 22px;border-radius:24px;border:1px solid var(--g-brd,rgba(20,26,36,.09));background:var(--g-bg,rgba(255,255,255,.55));-webkit-backdrop-filter:blur(var(--g-blur,16px));backdrop-filter:blur(var(--g-blur,16px));box-shadow:var(--g-edge,inset 0 1px 0 rgba(255,255,255,.4)),var(--g-sh,0 10px 30px rgba(16,24,40,.13));text-align:center}' +
    '.qr-rd-badge{display:inline-flex;align-items:center;gap:7px;font-size:12px;padding:5px 11px;border-radius:999px;background:color-mix(in srgb,var(--acc,#2f5fa8) 14%,transparent);color:var(--acc,#2f5fa8)}' +
    '.qr-rd-dot{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.45}' +
    '.qr-rd-on .qr-rd-dot{opacity:1;animation:qrRdPulse 1.6s ease-in-out infinite}' +
    '@keyframes qrRdPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.8)}}' +
    '.qr-rd-name{font-size:20px;font-weight:700;line-height:1.5}' +
    '.qr-rd-sub{font-size:12.5px;color:color-mix(in srgb,var(--ink,#141a24) 55%,transparent)}' +
    '.qr-rd-play{width:96px;height:96px;border-radius:50%;border:0;display:grid;place-items:center;cursor:pointer;color:var(--accInk,#fff);background:var(--acc,#2f5fa8);box-shadow:0 10px 26px color-mix(in srgb,var(--acc,#2f5fa8) 38%,transparent);transition:transform .12s ease}' +
    '.qr-rd-play:active{transform:scale(.96)}' +
    '.qr-rd-play svg{width:40px;height:40px}' +
    '.qr-rd-play.is-loading{opacity:.75}' +
    '.qr-rd-time{font-size:13px;font-variant-numeric:tabular-nums;color:color-mix(in srgb,var(--ink,#141a24) 60%,transparent);min-height:18px}' +
    '.qr-rd-src{font-size:11.5px;line-height:1.7;color:color-mix(in srgb,var(--ink,#141a24) 48%,transparent)}' +
    '.qr-rd-src a{color:var(--acc,#2f5fa8)}' +
    '.qr-hs-search{width:100%;box-sizing:border-box;padding:11px 14px;border-radius:14px;border:1px solid var(--line,#e1e7f1);background:var(--surf2,#f7f9fd);color:var(--ink,#141a24);font:inherit;font-size:14px;margin:4px 0 10px}' +
    '.qr-hs-ch{width:100%;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:13px 14px;margin:0 0 8px;border-radius:16px;border:1px solid var(--g-brd,rgba(20,26,36,.09));background:var(--g-bg,rgba(255,255,255,.55));color:var(--ink,#141a24);font:inherit;font-size:14.5px;text-align:right;cursor:pointer}' +
    '.qr-hs-ch:active{transform:scale(.995)}' +
    '.qr-hs-num{flex:0 0 auto;width:26px;height:26px;border-radius:9px;display:grid;place-items:center;font-size:12px;background:color-mix(in srgb,var(--acc,#2f5fa8) 13%,transparent);color:var(--acc,#2f5fa8);font-variant-numeric:tabular-nums}' +
    '.qr-hs-ct{flex:1 1 auto;min-width:0;line-height:1.5}' +
    '.qr-hs-item{border-radius:18px;border:1px solid var(--g-brd,rgba(20,26,36,.09));background:var(--g-bg,rgba(255,255,255,.55));padding:14px 15px;margin:0 0 10px}' +
    '.qr-hs-text{font-size:16px;line-height:2.05;margin:0;white-space:pre-wrap;word-break:break-word}' +
    '.qr-hs-meta{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}' +
    '.qr-hs-badge{font-size:11.5px;padding:3px 9px;border-radius:999px;background:color-mix(in srgb,var(--acc,#2f5fa8) 13%,transparent);color:var(--acc,#2f5fa8)}' +
    '.qr-hs-ref{font-size:11.5px;line-height:1.7;color:color-mix(in srgb,var(--ink,#141a24) 50%,transparent)}' +
    '.qr-hs-src{margin:16px 0 6px;font-size:11.5px;line-height:1.9;color:color-mix(in srgb,var(--ink,#141a24) 50%,transparent);border-top:1px solid color-mix(in srgb,var(--ink,#141a24) 10%,transparent);padding-top:12px}' +
    '.qr-hs-src b{display:block;color:var(--ink,#141a24);font-size:12.5px;margin-bottom:4px}';

  function css() {
    if (document.getElementById('m2-css')) return;
    var s = document.createElement('style'); s.id = 'm2-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  var IC = {
    radio: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="11" rx="2.4"/><path d="M7 9V6.2M16.5 3.5 8 6"/><circle cx="8.2" cy="14.4" r="1.5"/><path d="M13 12.6h4.6M13 16.2h4.6"/></svg>',
    mist: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2 2.8 19.4h18.4z"/><path d="M12 9.4v4.2"/><circle cx="12" cy="16.6" r=".9" fill="currentColor" stroke="none"/></svg>',
    hisn: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4 4.6 6.2v5.4c0 4.4 3.1 7.6 7.4 9 4.3-1.4 7.4-4.6 7.4-9V6.2z"/><path d="M9.2 12.1l2 2 3.6-3.8"/></svg>',
    ext: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7.5A1.5 1.5 0 0 1 5 6h4.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8c-.7-.5-1.6 0-1.6.8z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>'
  };

  /* ---------- rows ---------- */
  function rowsHtml() {
    return '<a class="qr-m2-row" href="' + MIST + '" target="_blank" rel="noopener" data-m2mist>' +
        '<span class="qr-m2-ico" aria-hidden="true">' + IC.mist + '</span>' +
        '<span class="qr-m2-t">أخطاء تلاوة القرآن<span class="qr-m2-s">قائمة الأخطاء الشائعة على موقع mp3quran</span></span>' +
        '<span class="qr-m2-chev" aria-hidden="true">' + IC.ext + '</span></a>' +
      '<button type="button" class="qr-m2-row" data-m2hisn style="margin-top:8px">' +
        '<span class="qr-m2-ico" aria-hidden="true">' + IC.hisn + '</span>' +
        '<span class="qr-m2-t">حصن المسلم<span class="qr-m2-s">أذكار الكتاب والسنة كاملة</span></span>' +
        '<span class="qr-m2-chev" aria-hidden="true">›</span></button>' +
      '<button type="button" class="qr-m2-row" data-m2radio style="margin-top:8px">' +
        '<span class="qr-m2-ico" aria-hidden="true">' + IC.radio + '</span>' +
        '<span class="qr-m2-t">' + STATION + '<span class="qr-m2-s">بث مباشر</span></span>' +
        '<span class="qr-m2-chev" aria-hidden="true">›</span></button>';
  }

  /* ---------- screens ---------- */
  function screen(id, title) {
    var el = document.getElementById(id);
    if (el) return el;
    el = document.createElement('div');
    el.className = 'qr-m2'; el.id = id; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title);
    el.innerHTML = '<div class="qr-m2-h"><button type="button" class="qr-m2-x" data-m2back aria-label="رجوع" hidden><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<b>' + title + '</b><button type="button" class="qr-m2-x" data-m2x aria-label="إغلاق">✕</button></div>' +
      '<div class="qr-m2-body" id="' + id + '-body"></div>';
    document.body.appendChild(el);
    return el;
  }
  function open(id) {
    css();
    var el = document.getElementById(id);
    if (!el) el = screen(id, id === 'm2radio' ? 'الإذاعة' : 'حصن المسلم');
    if (!el) return null;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    return el;
  }
  function closeAll() {
    ['m2radio', 'm2hisn'].forEach(function (id) { var el = document.getElementById(id); if (el) el.hidden = true; });
    document.body.style.overflow = '';
    stopRadio();
  }

  /* ---------- radio ---------- */
  var ra = null, rTimer = 0, rStart = 0, rState = 'idle', rTriedAlt = false;
  function radioEl() {
    if (ra) return ra;
    ra = new Audio();
    ra.preload = 'auto';
    ra.addEventListener('playing', function () { rState = 'playing'; paintRadio(); });
    ra.addEventListener('waiting', function () { if (rState === 'playing') { rState = 'loading'; paintRadio(); } });
    ra.addEventListener('error', function () {
      if (!rTriedAlt) { rTriedAlt = true; ra.src = RADIO_ALT; ra.load(); var p = ra.play(); if (p && p.catch) p.catch(function () { rState = 'error'; paintRadio(); }); return; }
      rState = 'error'; paintRadio();
    });
    return ra;
  }
  function startRadio() {
    var a = radioEl();
    var main = document.getElementById('audio');
    if (main) { try { main.pause(); } catch (e) {} }
    rTriedAlt = false; rState = 'loading';
    a.src = RADIO; a.load();
    var p = a.play();
    if (p && p.catch) p.catch(function () { if (rState !== 'playing') { rState = 'error'; paintRadio(); } });
    rStart = Date.now();
    if (rTimer) clearInterval(rTimer);
    rTimer = setInterval(paintRadio, 1000);
    paintRadio();
  }
  function stopRadio() {
    if (ra) { try { ra.pause(); } catch (e) {} }
    rState = 'idle';
    if (rTimer) { clearInterval(rTimer); rTimer = 0; }
  }
  function mmss(ms) { var t = Math.floor(ms / 1000), m = Math.floor(t / 60), s = t % 60; return ar((m < 10 ? '0' : '') + m) + ':' + ar((s < 10 ? '0' : '') + s); }
  function paintRadio() {
    var b = document.getElementById('m2radio-body');
    if (!b) return;
    var on = rState === 'playing' || rState === 'loading';
    var card = b.querySelector('.qr-rd-card');
    if (!card) return;
    card.className = 'qr-rd-card' + (rState === 'playing' ? ' qr-rd-on' : '');
    var badge = card.querySelector('.qr-rd-badge');
    if (badge) badge.innerHTML = '<span class="qr-rd-dot"></span>' + (rState === 'playing' ? 'بيبث الآن' : (rState === 'loading' ? 'بيتصل…' : (rState === 'error' ? 'البث مش متاح' : 'بث مباشر')));
    var btn = card.querySelector('.qr-rd-play');
    if (btn) { btn.innerHTML = on ? IC.stop : IC.play; btn.setAttribute('aria-label', on ? 'إيقاف البث' : 'تشغيل البث'); btn.className = 'qr-rd-play' + (rState === 'loading' ? ' is-loading' : ''); }
    var tm = card.querySelector('.qr-rd-time');
    if (tm) tm.textContent = rState === 'playing' ? 'بتبث من ' + mmss(Date.now() - rStart) : (rState === 'error' ? 'جرّب تاني بعد شوية' : '');
  }
  function radioBody() {
    var b = document.getElementById('m2radio-body');
    b.innerHTML = '<div class="qr-rd-card"><span class="qr-rd-badge"><span class="qr-rd-dot"></span>بث مباشر</span>' +
      '<div class="qr-rd-name">' + STATION + '</div>' +
      '<div class="qr-rd-sub">بث مباشر على مدار الساعة</div>' +
      '<button type="button" class="qr-rd-play" data-rdplay aria-label="تشغيل البث">' + IC.play + '</button>' +
      '<div class="qr-rd-time"></div>' +
      '<div class="qr-rd-src">المصدر: <a href="https://misrquran.gov.eg/" target="_blank" rel="noopener">إذاعة القرآن الكريم — misrquran.gov.eg</a></div></div>';
  }

  /* ---------- hisn al-muslim ---------- */
  var hsChapter = -1, hsQuery = '';
  function hsData() { return window.HISN || []; }
  function hsListHtml() {
    var data = hsData();
    var q = norm(hsQuery);
    var html = '', shown = 0;
    data.forEach(function (ch, i) {
      if (q && norm(ch.c).indexOf(q) < 0) return;
      shown++;
      html += '<button type="button" class="qr-hs-ch" data-hs-ch="' + i + '"><span class="qr-hs-num">' + ar(i + 1) + '</span><span class="qr-hs-ct">' + esc(ch.c) + '</span><span class="qr-m2-chev" aria-hidden="true">›</span></button>';
    });
    if (!shown) html = '<p class="qr-hs-ref">مفيش باب بالاسم ده.</p>';
    return html;
  }
  function hisnList() {
    var data = hsData();
    var b = document.getElementById('m2hisn-body');
    if (!data.length) { b.innerHTML = '<p class="qr-hs-ref">بيتم تجهيز الأذكار…</p>'; return; }
    b.innerHTML = '<input class="qr-hs-search" id="hss" type="search" placeholder="ابحث في الأبواب" aria-label="بحث في أبواب حصن المسلم" value="' + esc(hsQuery) + '">' +
      '<div id="hslist">' + hsListHtml() + '</div>' +
      '<div class="qr-hs-src"><b>حصن المسلم من أذكار الكتاب والسنة</b>تأليف د. سعيد بن علي بن وهف القحطاني — النص من الكتاب (طبعة دار العاصمة)، منقول من ملف مفتوح المصدر: asellam/HisnElMuslim برخصة MIT. كل ذكر معاه تخريجه زي ما في الكتاب.</div>';
    b.scrollTop = 0;
  }
  function hisnChapter(i) {
    var data = hsData();
    var ch = data[i];
    if (!ch) return;
    hsChapter = i;
    var b = document.getElementById('m2hisn-body');
    var html = '<h2 class="qr-h2" style="margin:2px 0 12px;font-size:16px">' + esc(ch.c) + '</h2>';
    ch.a.forEach(function (it) {
      html += '<div class="qr-hs-item"><p class="qr-hs-text">' + esc(it.t) + '</p><div class="qr-hs-meta">' +
        (it.n && +it.n > 1 ? '<span class="qr-hs-badge">× ' + ar(it.n) + '</span>' : '') +
        (it.r ? '<span class="qr-hs-ref">' + esc(it.r) + '</span>' : '') + '</div></div>';
    });
    b.innerHTML = html;
    b.scrollTop = 0;
    var back = document.querySelector('#m2hisn [data-m2back]');
    if (back) back.hidden = false;
    var title = document.querySelector('#m2hisn .qr-m2-h b');
    if (title) title.textContent = 'حصن المسلم';
  }
  function hisnHome() {
    hsChapter = -1;
    var back = document.querySelector('#m2hisn [data-m2back]');
    if (back) back.hidden = true;
    hisnList();
  }

  /* ---------- mount rows in المزيد ---------- */
  function mount() {
    var ms = document.getElementById('moresec');
    if (!ms) return;
    css();
    var w = document.getElementById('m2rows');
    if (!w) {
      w = document.createElement('div'); w.id = 'm2rows'; w.className = 'qr-m2-wrap';
      var anchor = document.getElementById('tasrow') || document.getElementById('morebody');
      if (anchor && anchor.parentNode === ms) ms.insertBefore(w, anchor.nextSibling); else ms.appendChild(w);
      w.innerHTML = rowsHtml();
    }
    var lk = document.getElementById('morelook');
    w.hidden = !!(lk && lk.hidden);
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-m2radio]')) {
      e.preventDefault();
      var el = open('m2radio');
      if (el) { radioBody(); paintRadio(); }
      return;
    }
    if (e.target.closest('[data-m2hisn]')) {
      e.preventDefault();
      var h = open('m2hisn');
      if (h) hisnHome();
      return;
    }
    if (e.target.closest('[data-m2x]')) { e.preventDefault(); closeAll(); return; }
    if (e.target.closest('[data-m2back]')) { e.preventDefault(); hisnHome(); return; }
    if (e.target.closest('[data-rdplay]')) {
      e.preventDefault();
      if (rState === 'playing' || rState === 'loading') stopRadio(); else startRadio();
      paintRadio();
      return;
    }
    var ch = e.target.closest('[data-hs-ch]');
    if (ch) { e.preventDefault(); hisnChapter(+ch.getAttribute('data-hs-ch')); return; }
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'hss') { hsQuery = e.target.value; var l = document.getElementById('hslist'); if (l) l.innerHTML = hsListHtml(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var h = document.getElementById('m2hisn');
    if (h && !h.hidden && hsChapter >= 0) { hisnHome(); return; }
    var r = document.getElementById('m2radio');
    if (r && !r.hidden) { closeAll(); return; }
    if (h && !h.hidden) closeAll();
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-tab]')) setTimeout(mount, 130); }, true);
  window.__m2Ready = 1;
  setInterval(mount, 900);
  mount();
})();
