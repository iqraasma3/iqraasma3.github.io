/* سبحة — tasbih counter. Standalone external file (CSP: script-src 'self'). */
(function () {
  var K = 'quran-tasbih.v1', TARGET = 9999, R = 46, C = 2 * Math.PI * R;
  var st = { n: 0 };
  try {
    var raw = JSON.parse(localStorage.getItem(K) || 'null');
    if (raw && typeof raw.n === 'number' && isFinite(raw.n) && raw.n >= 0) st.n = Math.min(TARGET, Math.floor(raw.n));
  } catch (e) {}
  function save() { try { localStorage.setItem(K, JSON.stringify({ n: st.n, t: TARGET })); } catch (e) {} }
  function ar(v) { var d = '٠١٢٣٤٥٦٧٨٩', s = '' + v, o = ''; for (var i = 0; i < s.length; i++) { var c = s.charAt(i); o += (c >= '0' && c <= '9') ? d.charAt(+c) : c; } return o; }
  function buzz(p) { try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(p); } catch (e) {} }

  var CSS = '' +
    '.qr-tas-wrap{margin:2px 0 12px}' +
    '.qr-tas-row{width:100%;box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:14px 15px;border-radius:var(--r-lg,20px);border:1px solid var(--g-brd,rgba(20,26,36,.09));background:var(--g-bg,rgba(255,255,255,.55));-webkit-backdrop-filter:blur(var(--g-blur,16px));backdrop-filter:blur(var(--g-blur,16px));color:var(--ink,#141a24);font:inherit;font-size:15px;text-align:right;box-shadow:var(--g-edge,inset 0 1px 0 rgba(255,255,255,.4)),var(--g-sh,0 10px 30px rgba(16,24,40,.13));cursor:pointer;transition:transform .12s ease}' +
    '.qr-tas-row:active{transform:scale(.99)}' +
    '.qr-tas-ico{width:34px;height:34px;flex:0 0 auto;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,var(--acc,#2f5fa8) 14%,transparent);color:var(--acc,#2f5fa8)}' +
    '.qr-tas-t{flex:1 1 auto;min-width:0;font-weight:600}' +
    '.qr-tas-m{flex:0 0 auto;font-size:12.5px;color:color-mix(in srgb,var(--ink,#141a24) 55%,transparent);font-variant-numeric:tabular-nums}' +
    '.qr-tas-chev{flex:0 0 auto;font-size:20px;line-height:1;color:color-mix(in srgb,var(--ink,#141a24) 32%,transparent)}' +
    '.qr-tas{position:fixed;inset:0;z-index:140;display:flex;flex-direction:column;background:radial-gradient(120% 70% at 50% 0%,color-mix(in srgb,var(--acc,#2f5fa8) 13%,transparent),transparent 68%),var(--bg,#f2f5fa);color:var(--ink,#141a24);padding:calc(8px + env(safe-area-inset-top)) 18px calc(16px + env(safe-area-inset-bottom))}' +
    '.qr-tas[hidden]{display:none}' +
    '.qr-tas-h{display:flex;align-items:center;gap:10px;min-height:44px}' +
    '.qr-tas-h b{flex:1 1 auto;font-size:17px;font-weight:600}' +
    '.qr-tas-x{width:38px;height:38px;flex:0 0 auto;border-radius:12px;border:1px solid var(--line,#e1e7f1);background:var(--surf2,#f7f9fd);color:var(--ink,#141a24);font-size:16px;display:grid;place-items:center;cursor:pointer}' +
    '.qr-tas-body{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:8px 0}' +
    '.qr-tas-ring{position:relative;width:min(76vw,308px);aspect-ratio:1/1;padding:0;border:0;border-radius:50%;background:none;display:grid;place-items:center;-webkit-tap-highlight-color:transparent;cursor:pointer;user-select:none}' +
    '.qr-tas-ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);overflow:visible}' +
    '.qr-tas-track{fill:none;stroke:color-mix(in srgb,var(--ink,#141a24) 11%,transparent);stroke-width:8}' +
    '.qr-tas-fill{fill:none;stroke:var(--acc,#2f5fa8);stroke-width:8;stroke-linecap:round;transition:stroke-dashoffset .28s ease}' +
    '.qr-tas-core{position:relative;width:calc(100% - 30px);height:calc(100% - 30px);border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:var(--g-bg2,rgba(255,255,255,.6));-webkit-backdrop-filter:blur(var(--g-blur,16px));backdrop-filter:blur(var(--g-blur,16px));border:1px solid var(--g-brd,rgba(20,26,36,.08));box-shadow:var(--g-edge,inset 0 1px 0 rgba(255,255,255,.4)),var(--g-sh,0 10px 30px rgba(16,24,40,.13));transition:transform .12s ease}' +
    '.qr-tas-ring:active .qr-tas-core{transform:scale(.975)}' +
    '.qr-tas-n{font-size:clamp(42px,15vw,66px);font-weight:700;line-height:1;font-variant-numeric:tabular-nums}' +
    '.qr-tas-sub{font-size:12.5px;color:color-mix(in srgb,var(--ink,#141a24) 55%,transparent)}' +
    '.qr-tas-hint{margin:0;font-size:12.5px;text-align:center;color:color-mix(in srgb,var(--ink,#141a24) 52%,transparent)}' +
    '.qr-tas-foot{display:flex;justify-content:center}' +
    '.qr-tas-conf{position:fixed;inset:0;z-index:150;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(6,10,16,.6)}' +
    '.qr-tas-conf[hidden]{display:none}' +
    '.qr-tas-cbox{background:var(--surf,#fff);color:var(--ink,#141a24);border:1px solid var(--line,#e1e7f1);border-radius:var(--r-lg,20px);box-shadow:var(--sh-2,0 8px 24px rgba(16,24,40,.08));padding:20px;max-width:340px;width:100%;text-align:center}' +
    '.qr-tas-cbox p{margin:0 0 14px;font-size:14.5px;line-height:1.6}' +
    '.qr-tas-cbox .qr-actions{justify-content:center;margin:0}' +
    '.qr-tas-ring{overflow:visible}' +
    '.qr-tas-pulse{position:absolute;inset:4%;border-radius:50%;pointer-events:none;opacity:0;will-change:transform,opacity;transform:translateZ(0);background:radial-gradient(circle at 50% 50%,transparent 57%,color-mix(in srgb,var(--acc,#2f5fa8) 88%,transparent) 70%,color-mix(in srgb,var(--acc,#2f5fa8) 48%,transparent) 78%,transparent 90%);animation:qrTasPulse .82s cubic-bezier(.2,.7,.25,1) forwards}' +
    '.qr-tas-pulse:after{content:"";position:absolute;inset:-9%;border-radius:50%;background:radial-gradient(circle at 50% 50%,transparent 70%,color-mix(in srgb,var(--acc,#2f5fa8) 30%,transparent) 82%,transparent 96%)}' +
    '@keyframes qrTasPulse{0%{transform:scale(.99);opacity:1}45%{opacity:.62}100%{transform:scale(1.27);opacity:0}}' +
    '.qr-tas-fill{transition:stroke-dashoffset .28s ease,stroke-width .16s ease,filter .16s ease}' +
    '.qr-tas-fill.is-hit{stroke-width:11.5;filter:drop-shadow(0 0 7px var(--acc,#2f5fa8))}' +
    '@media (prefers-reduced-motion: reduce){.qr-tas-pulse{display:none}.qr-tas-core{transition:none}.qr-tas-fill{transition:stroke-dashoffset .28s ease,stroke-width .16s ease,filter .16s ease}}';

  function css() {
    if (document.getElementById('tas-css')) return;
    var s = document.createElement('style'); s.id = 'tas-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  var ICO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="3.8" r="1.3" fill="currentColor" stroke="none"/><circle cx="17.8" cy="6.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="20.2" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="17.8" cy="17.8" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="20.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="6.2" cy="17.8" r="1.3" fill="currentColor" stroke="none"/><circle cx="3.8" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="6.2" cy="6.2" r="1.3" fill="currentColor" stroke="none"/></svg>';

  function rowHtml() {
    return '<button type="button" class="qr-tas-row" data-tasbih aria-label="فتح السبحة">' +
      '<span class="qr-tas-ico" aria-hidden="true">' + ICO + '</span>' +
      '<span class="qr-tas-t">سبحة</span>' +
      '<span class="qr-tas-m" id="tasm">' + ar(st.n) + ' / ' + ar(TARGET) + '</span>' +
      '<span class="qr-tas-chev" aria-hidden="true">›</span></button>';
  }

  var quiet = false;
  try { quiet = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  var hitT = 0;
  function brighten() {
    var f = document.querySelector('.qr-tas-fill'); if (!f) return;
    f.classList.add('is-hit');
    if (hitT) clearTimeout(hitT);
    hitT = setTimeout(function () { f.classList.remove('is-hit'); hitT = 0; }, 170);
  }
  function pulse() {
    brighten();
    if (quiet) return;
    var ring = document.querySelector('.qr-tas-ring'); if (!ring) return;
    var p = document.createElement('span'); p.className = 'qr-tas-pulse';
    ring.appendChild(p);
    p.addEventListener('animationend', function () { if (p.parentNode) p.parentNode.removeChild(p); });
    var all = ring.querySelectorAll('.qr-tas-pulse');
    while (all.length > 6) { if (all[0].parentNode) all[0].parentNode.removeChild(all[0]); all = ring.querySelectorAll('.qr-tas-pulse'); }
  }

  function paint() {
    var n = document.getElementById('tasn'); if (n) n.textContent = ar(st.n);
    var f = document.querySelector('.qr-tas-fill');
    if (f) { var p = Math.min(1, st.n / TARGET); f.style.strokeDashoffset = (C * (1 - p)).toFixed(2); }
    var m = document.getElementById('tasm'); if (m) m.textContent = ar(st.n) + ' / ' + ar(TARGET);
  }

  function build() {
    css();
    if (document.getElementById('taswin')) return;
    var w = document.createElement('div');
    w.className = 'qr-tas'; w.id = 'taswin'; w.hidden = true;
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'سبحة');
    w.innerHTML = '<div class="qr-tas-h"><button type="button" class="qr-tas-x" data-tasx aria-label="إغلاق">✕</button><b>سبحة</b></div>' +
      '<div class="qr-tas-body">' +
      '<button type="button" class="qr-tas-ring" data-tastap aria-label="اضغط للتسبيح">' +
      '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="qr-tas-track" cx="50" cy="50" r="' + R + '"></circle>' +
      '<circle class="qr-tas-fill" cx="50" cy="50" r="' + R + '" style="stroke-dasharray:' + C.toFixed(2) + ';stroke-dashoffset:' + C.toFixed(2) + '"></circle></svg>' +
      '<span class="qr-tas-core"><span class="qr-tas-n" id="tasn" role="status" aria-live="polite">٠</span>' +
      '<span class="qr-tas-sub">من ' + ar(TARGET) + '</span></span></button>' +
      '<p class="qr-tas-hint">دوس على الدايرة كل ما تسبّح</p></div>' +
      '<div class="qr-tas-foot"><button type="button" class="qr-chip" data-tasreset>تصفير</button></div>';
    document.body.appendChild(w);

    var c = document.createElement('div');
    c.className = 'qr-tas-conf'; c.id = 'tasconf'; c.hidden = true;
    c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', 'تأكيد التصفير');
    c.innerHTML = '<div class="qr-tas-cbox"><p>تصفير العداد؟ العدد هيرجع صفر.</p><div class="qr-actions">' +
      '<button type="button" class="qr-chip qr-go" data-tasyes>تصفير</button>' +
      '<button type="button" class="qr-chip" data-tasno>إلغاء</button></div></div>';
    document.body.appendChild(c);
    paint();
  }

  function open() {
    build();
    document.getElementById('taswin').hidden = false;
    document.body.style.overflow = 'hidden';
    paint();
  }
  function close() {
    var w = document.getElementById('taswin'); if (w) w.hidden = true;
    var c = document.getElementById('tasconf'); if (c) c.hidden = true;
    document.body.style.overflow = '';
  }
  function confirmReset() {
    build();
    document.getElementById('tasconf').hidden = false;
  }

  var lastM = '';
  function mount() {
    var ms = document.getElementById('moresec'); if (!ms) return;
    css();
    var r = document.getElementById('tasrow');
    if (!r) {
      r = document.createElement('div'); r.id = 'tasrow'; r.className = 'qr-tas-wrap';
      var mb = document.getElementById('morebody');
      if (mb && mb.parentNode === ms) ms.insertBefore(r, mb.nextSibling); else ms.appendChild(r);
      lastM = '';
    }
    var lk = document.getElementById('morelook');
    r.hidden = !!(lk && lk.hidden);
    var m = ar(st.n) + ' / ' + ar(TARGET);
    if (lastM !== m) { r.innerHTML = rowHtml(); lastM = m; }
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-tasbih]')) { e.preventDefault(); open(); return; }
    if (e.target.closest('[data-tastap]')) { pulse(); if (st.n < TARGET) { st.n++; save(); paint(); buzz(8); } else { buzz([12, 40, 12]); } return; }
    if (e.target.closest('[data-tasreset]')) { e.preventDefault(); confirmReset(); return; }
    if (e.target.closest('[data-tasyes]')) {
      st.n = 0; save(); paint(); lastM = ''; mount();
      document.getElementById('tasconf').hidden = true; buzz(14); return;
    }
    if (e.target.closest('[data-tasno]')) { document.getElementById('tasconf').hidden = true; return; }
    if (e.target.closest('[data-tasx]')) { e.preventDefault(); close(); return; }
    if (e.target.id === 'tasconf') { e.target.hidden = true; return; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var w = document.getElementById('taswin'); if (w && !w.hidden) close(); }
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-tab]')) setTimeout(mount, 120); }, true);
  window.__tasReady = 1;
  setInterval(mount, 800);
  mount();
})();

/* تحدي الحفظ — daily memorization goal. Local only (localStorage quran-hifzc.v1, covered by backup). */
(function () {
  var K = 'quran-hifzc.v1';
  var AYC = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  var TOTAL = 0; for (var q = 0; q < AYC.length; q++) TOTAL += AYC[q];
  function ar(v) { var d = '٠١٢٣٤٥٦٧٨٩', s = '' + v, o = ''; for (var i = 0; i < s.length; i++) { var c = s.charAt(i); o += (c >= '0' && c <= '9') ? d.charAt(+c) : c; } return o; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ds(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ds(new Date()); }
  function ago(n) { var d = new Date(); d.setDate(d.getDate() - n); return ds(d); }
  function load() { try { var o = JSON.parse(localStorage.getItem(K) || 'null'); if (o && o.s >= 1 && o.s <= 114 && o.a >= 1 && o.per >= 1) { o.log = o.log || {}; o.total = o.total || 0; return o; } } catch (e) {} return null; }
  function save(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function sname(s) { try { return window.SURAHS[s - 1].name; } catch (e) { return 'سورة ' + ar(s); } }
  var st = load(), sec = null, box = null;
  function range() { var e = Math.min(st.a + st.per - 1, AYC[st.s - 1]); return { a: st.a, e: e, n: e - st.a + 1 }; }
  function streak() { var n = 0, i = st.log[today()] ? 0 : 1; while (st.log[ago(i)]) { n++; i++; if (i > 3650) break; } return n; }
  function render() {
    if (!box) return;
    var h = '';
    if (!st) {
      var opts = ''; for (var i = 1; i <= 114; i++) opts += '<option value="' + i + '">' + ar(i) + ' · ' + sname(i) + '</option>';
      h = '<p class="qr-note">حدّد هدف يومي للحفظ (آية أو أكتر كل يوم)، وعلّم لما تخلّصه، والموقع يحسبلك الأيام المتتالية وتقدمك.</p>' +
        '<div class="qr-tools"><label class="qr-lab">أبدأ من سورة<select class="qr-sel" id="hcS">' + opts + '</select></label>' +
        '<label class="qr-lab">من آية رقم<input class="qr-num-in" id="hcA" type="number" min="1" value="1" inputmode="numeric"></label>' +
        '<label class="qr-lab">الهدف كل يوم<select class="qr-sel" id="hcP"><option value="1">آية واحدة</option><option value="3">٣ آيات</option><option value="5">٥ آيات</option><option value="10">١٠ آيات</option></select></label></div>' +
        '<div class="qr-actions"><button type="button" class="qr-chip qr-go" data-hc="start">ابدأ التحدي</button></div>';
    } else if (st.s > 114) {
      h = '<p class="qr-ans">ما شاء الله! خلّصت القرآن كله حفظ 🎉 تقبّل الله منك.</p><div class="qr-actions"><button type="button" class="qr-chip" data-hc="reset">ابدأ تحدي جديد</button></div>';
    } else {
      var r = range(), done = !!st.log[today()], pct = Math.min(100, Math.round(st.total / TOTAL * 100));
      var dots = ''; for (var k = 13; k >= 0; k--) { var on = !!st.log[ago(k)]; dots += '<i style="width:14px;height:14px;border-radius:5px;display:inline-block;background:' + (on ? 'var(--acc)' : 'var(--line2)') + '"></i>'; }
      h = '<p class="qr-ans" style="margin:6px 0">' + (done ? 'خلّصت هدف النهارده ✅. وردك بكرة:' : 'وردك النهارده:') + ' ' + sname(st.s) + ' · آية ' + ar(r.a) + (r.n > 1 ? ' إلى ' + ar(r.e) : '') + '</p>' +
        '<div class="qr-actions" style="flex-wrap:wrap">' +
        '<a class="qr-chip qr-go" href="?s=' + st.s + '&a=' + r.a + '" style="text-decoration:none;display:inline-flex;align-items:center">افتح للحفظ</a>' +
        (done ? '<button type="button" class="qr-chip" data-hc="undo">رجّع التعليم</button>' : '<button type="button" class="qr-chip qr-go" data-hc="done">حفظتها ✓</button>') +
        '</div>' +
        '<div class="qr-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' +
        '<p class="qr-tstat">حفظت ' + ar(st.total) + ' آية · ' + ar(streak()) + ' يوم متتالي</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:4px;margin:8px 0" aria-label="آخر ١٤ يوم">' + dots + '</div>' +
        '<div class="qr-actions"><button type="button" class="qr-chip" data-hc="reset">إعادة ضبط التحدي</button></div>';
    }
    box.innerHTML = h;
  }
  function onClick(e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-hc]') : null; if (!b) return;
    var a = b.getAttribute('data-hc');
    if (a === 'start') {
      var s = +document.getElementById('hcS').value || 1, x = Math.max(1, Math.min(AYC[s - 1], +document.getElementById('hcA').value || 1)), p = +document.getElementById('hcP').value || 1;
      st = { s: s, a: x, per: p, log: {}, total: 0, undo: null, start: today() };
    } else if (a === 'done' && st && !st.log[today()]) {
      var r = range(); st.undo = { s: st.s, a: st.a, n: r.n, d: today() }; st.log[today()] = r.n; st.total += r.n;
      var na = r.e + 1, ns = st.s; if (na > AYC[ns - 1]) { ns++; na = 1; } st.s = ns; st.a = na;
    } else if (a === 'undo' && st && st.undo && st.undo.d === today()) {
      st.s = st.undo.s; st.a = st.undo.a; st.total = Math.max(0, st.total - st.undo.n); delete st.log[today()]; st.undo = null;
    } else if (a === 'reset') {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'اضغط تاني للتأكيد'; return; } st = null; try { localStorage.removeItem(K); } catch (x) {}
      render(); return;
    }
    if (st) save(st); render();
  }
  function init() {
    var w = document.getElementById('wird'); if (!w || document.getElementById('hifzc')) return;
    sec = document.createElement('section'); sec.className = 'qr-sec'; sec.id = 'hifzc'; sec.setAttribute('data-tabs', 'wird'); sec.setAttribute('aria-label', 'تحدي الحفظ');
    sec.innerHTML = '<div class="qr-row-h"><h2 class="qr-h2">تحدي الحفظ اليومي</h2></div><div id="hcbox"></div>';
    w.parentNode.insertBefore(sec, w); box = sec.querySelector('#hcbox');
    sec.addEventListener('click', onClick); render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* أذكار اليوم — morning/evening athkar widget with in-app reminders. Data: window.HISN (hisn-data.js). Local only (quran-athkar.v1). */
(function () {
  var K = 'quran-athkar.v1';
  function ar(v) { var d = '٠١٢٣٤٥٦٧٨٩', s = '' + v, o = ''; for (var i = 0; i < s.length; i++) { var c = s.charAt(i); o += (c >= '0' && c <= '9') ? d.charAt(+c) : c; } return o; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { var o = null; try { o = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {} o = o || {}; if (!/^\d\d:\d\d$/.test(o.m || '')) o.m = '05:00'; if (!/^\d\d:\d\d$/.test(o.e || '')) o.e = '17:00'; o.log = o.log || {}; o.notif = o.notif ? 1 : 0; o.mute = (typeof o.mute === 'string') ? o.mute : ''; return o; }
  function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }
  var S = load(), sec = null, ov = null, run = null, timers = [];
  var NAMES = { m: 'أذكار الصباح', e: 'أذكار المساء' };
  function norm(s) { return String(s).replace(/[\u064B-\u0652\u0670\u0640]/g, ''); }
  function items(p) {
    var H = window.HISN || [], key = p === 'm' ? 'ذكار الصباح' : 'ذكار المساء';
    for (var i = 0; i < H.length; i++) if (norm(H[i].c).indexOf(key) >= 0) return H[i].a || [];
    return [];
  }
  function mins(t) { var x = t.split(':'); return +x[0] * 60 + +x[1]; }
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function done(p) { var l = S.log[today()]; return !!(l && l[p]); }
  function muted() { return S.mute === 'all' || S.mute === today(); }
  var mopen = false;
  function due(p) { return !muted() && !done(p) && nowMin() >= mins(S[p]); }
  function fmt(t) { var h = +t.split(':')[0], m = t.split(':')[1], ap = h >= 12 ? 'م' : 'ص'; h = h % 12 || 12; return ar(h) + ':' + ar(m) + ' ' + ap; }
  function css() {
    if (document.getElementById('adcss')) return; var s = document.createElement('style'); s.id = 'adcss';
    s.textContent = '.ad-r{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line2,#e8edf5)}.ad-r:first-of-type{border-top:0}.ad-r b{flex:1 1 auto;min-width:0}.ad-r small{display:block;font-weight:400;color:var(--ink2,#566);font-size:12px}' +
      '.ad-due{color:var(--acc)}.ad-set{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}.ad-set .qr-lab{flex:1 1 130px}' +
      '.ad-ov{position:fixed;inset:0;z-index:150;display:flex;flex-direction:column;background:var(--bg,#f2f5fa);color:var(--ink,#141a24);padding:calc(10px + env(safe-area-inset-top)) 16px calc(14px + env(safe-area-inset-bottom));box-sizing:border-box;overflow:hidden}.ad-ov[hidden]{display:none}' +
      '.ad-h{display:flex;align-items:center;gap:10px}.ad-h b{flex:1 1 auto;font-size:17px}.ad-x{width:40px;height:40px;border-radius:12px;border:1px solid var(--line,#e1e7f1);background:var(--surf2,#f7f9fd);color:var(--ink,#141a24);font-size:16px;cursor:pointer}' +
      '.ad-t{flex:1 1 auto;min-height:0;overflow-y:auto;margin:12px 0;padding:6px 2px;font-size:22px;line-height:2.1;text-align:center;overflow-wrap:anywhere}.ad-t small{display:block;font-size:12px;line-height:1.6;color:var(--ink2,#566);margin-top:10px}' +
      '.ad-b{display:flex;gap:10px;align-items:center}.ad-c{flex:1 1 auto;min-height:56px;border-radius:18px;border:0;background:var(--acc,#2f5fa8);color:var(--accInk,#fff);font-size:19px;font-weight:700;cursor:pointer}.ad-s{min-height:56px;padding:0 16px;border-radius:18px;border:1px solid var(--line,#e1e7f1);background:var(--surf2,#f7f9fd);color:var(--ink,#141a24);cursor:pointer}';
    document.head.appendChild(s);
  }
  function render() {
    if (!sec) return; var b = sec.querySelector('#adbox'); if (!b) return;
    var h = '';
    if (muted()) h += '<div class="ad-r"><b>🔕 التنبيه مكتوم<small>' + (S.mute === 'all' ? 'لحد ما تشغّله تاني' : 'لباقي النهارده') + '</small></b><button type="button" class="qr-chip qr-go" data-ad="mu">شغّل التنبيه</button></div>';
    else if (mopen) h += '<div class="ad-r" style="flex-wrap:wrap"><b>كتم التنبيه</b><button type="button" class="qr-chip" data-ad="mt">النهارده بس</button><button type="button" class="qr-chip" data-ad="ma">لحد ما أشغّله</button><button type="button" class="qr-chip" data-ad="mc">إلغاء</button></div>';
    else h += '<div class="ad-r"><b>التنبيه شغّال</b><button type="button" class="qr-chip" data-ad="mq">🔕 كتم التنبيه</button></div>';
    ['m', 'e'].forEach(function (p) {
      var d = done(p), dd = due(p);
      h += '<div class="ad-r"><b' + (dd ? ' class="ad-due"' : '') + '>' + NAMES[p] + (d ? ' ✅' : '') + '<small>' + (d ? 'خلّصتها النهارده' : (dd ? 'حان وقتها · الساعة ' + fmt(S[p]) : 'تذكير الساعة ' + fmt(S[p]))) + '</small></b>' +
        '<button type="button" class="qr-chip' + (d ? '' : ' qr-go') + '" data-ad="' + p + '">' + (d ? 'اقرأها تاني' : 'ابدأ') + '</button></div>';
    });
    var canN = typeof window.Notification === 'function';
    h += '<details class="ad-d"><summary class="qr-note" style="cursor:pointer;margin:6px 0">إعدادات التذكير</summary><div class="ad-set">' +
      '<label class="qr-lab">الصباح<input class="qr-num-in" type="time" id="adtm" value="' + S.m + '"></label>' +
      '<label class="qr-lab">المساء<input class="qr-num-in" type="time" id="adte" value="' + S.e + '"></label></div>' +
      '<p class="qr-note">التذكير بيظهر هنا فوق لما تفتح الموقع بعد الميعاد.' + (canN ? ' والتنبيه بالإشعار شغّال بس والموقع مفتوح.' : '') + '</p>' +
      (canN ? '<div class="qr-actions"><button type="button" class="qr-chip" data-ad="notif" aria-pressed="' + (S.notif ? 'true' : 'false') + '">' + (S.notif ? 'الإشعار شغّال ✓' : 'شغّل الإشعار') + '</button></div>' : '') + '</details>';
    var det = b.querySelector('details'), open = det && det.open;
    b.innerHTML = h; if (open) b.querySelector('details').open = true;
  }
  function overlay() {
    if (ov) return ov; ov = document.createElement('div'); ov.className = 'ad-ov'; ov.hidden = true; ov.setAttribute('dir', 'rtl'); ov.setAttribute('role', 'dialog');
    ov.innerHTML = '<div class="ad-h"><button type="button" class="ad-x" data-adx="x" aria-label="إغلاق">✕</button><b id="adhead"></b><span id="adprog" class="qr-count"></span></div><div class="qr-bar" role="progressbar"><i id="adbar" style="width:0%"></i></div><div class="ad-t" id="adtext"></div><div class="ad-b" id="adfoot"></div>';
    document.body.appendChild(ov); ov.addEventListener('click', ovClick); return ov;
  }
  function step() {
    var it = run.list[run.i], $ = function (id) { return ov.querySelector('#' + id); };
    $('adhead').textContent = NAMES[run.p]; $('adprog').textContent = ar(Math.min(run.i + 1, run.list.length)) + ' / ' + ar(run.list.length);
    $('adbar').style.width = Math.round(run.i / run.list.length * 100) + '%';
    if (!it) {
      $('adbar').style.width = '100%';
      $('adtext').innerHTML = '<p style="margin-top:20%">تقبّل الله منك 🤍<br>خلّصت ' + NAMES[run.p] + '.</p>';
      $('adfoot').innerHTML = '<button type="button" class="ad-c" data-adx="fin">تمّ</button>'; return;
    }
    $('adtext').innerHTML = esc(it.t) + (it.r ? '<small>' + esc(String(it.r).length > 140 ? String(it.r).slice(0, 140).replace(/\s+\S*$/, '') + '…' : String(it.r)) + '</small>' : '');
    $('adtext').scrollTop = 0;
    var left = run.left;
    $('adfoot').innerHTML = '<button type="button" class="ad-c" data-adx="tap">' + (left > 1 ? 'اضغط · باقي ' + ar(left) : 'تمّ ✓') + '</button><button type="button" class="ad-s" data-adx="skip">تخطّي</button>';
  }
  function ovClick(e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-adx]') : null; if (!b) return; var a = b.getAttribute('data-adx');
    if (a === 'x') { ov.hidden = true; run = null; return; }
    if (a === 'fin') { var t = today(); S.log[t] = S.log[t] || {}; S.log[t][run.p] = 1; trim(); save(); ov.hidden = true; run = null; render(); return; }
    if (!run) return;
    if (a === 'tap') { run.left--; if (run.left <= 0) { run.i++; run.left = run.list[run.i] ? (+run.list[run.i].n || 1) : 0; } }
    else if (a === 'skip') { run.i++; run.left = run.list[run.i] ? (+run.list[run.i].n || 1) : 0; }
    step();
  }
  function trim() { var ks = Object.keys(S.log).sort(); while (ks.length > 60) delete S.log[ks.shift()]; }
  function start(p) {
    if (!window.HISN) { var bt = document.querySelector('[data-ad="' + p + '"]'); if (bt) bt.textContent = '...'; window.__loadHisn(function () { if (!window.HISN) { render(); return; } start(p); }); return; }
    var l = items(p); if (!l.length) return; css(); overlay();
    run = { p: p, list: l, i: 0, left: +l[0].n || 1 }; ov.hidden = false; step();
  }
  function notify(p) {
    try {
      if (muted() || !S.notif || done(p) || typeof window.Notification !== 'function' || Notification.permission !== 'granted') return;
      var o = { body: 'حان وقت ' + NAMES[p] + '. افتح اسمع القرآن.', tag: 'ad-' + p + today(), icon: 'icon-192.png' };
      if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function (r) { r.showNotification(NAMES[p], o); }).catch(function () { try { new Notification(NAMES[p], o); } catch (e) {} });
      else new Notification(NAMES[p], o);
    } catch (e) {}
  }
  function sched() {
    timers.forEach(clearTimeout); timers = [];
    ['m', 'e'].forEach(function (p) {
      var d = mins(S[p]) - nowMin(); if (d <= 0 || d > 1440) return;
      timers.push(setTimeout(function () { notify(p); render(); }, d * 60000 - new Date().getSeconds() * 1000));
    });
  }
  function onClick(e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-ad]') : null; if (!b) return; var a = b.getAttribute('data-ad');
    if (a === 'm' || a === 'e') return start(a);
    if (a === 'mq') { mopen = true; return render(); }
    if (a === 'mc') { mopen = false; return render(); }
    if (a === 'mt' || a === 'ma') { S.mute = a === 'ma' ? 'all' : today(); mopen = false; save(); return render(); }
    if (a === 'mu') { S.mute = ''; save(); return render(); }
    if (a === 'notif') {
      if (S.notif) { S.notif = 0; save(); render(); return; }
      try { Notification.requestPermission().then(function (r) { S.notif = r === 'granted' ? 1 : 0; save(); render(); sched(); }); } catch (x) { Notification.requestPermission(function (r) { S.notif = r === 'granted' ? 1 : 0; save(); render(); sched(); }); }
    }
  }
  function init() {
    var anchor = document.getElementById('dayaya'); if (!anchor || document.getElementById('adhkd')) return;
    sec = document.createElement('section'); sec.className = 'qr-sec'; sec.id = 'adhkd'; sec.setAttribute('data-tabs', 'listen wird'); sec.setAttribute('aria-label', 'أذكار اليوم');
    sec.innerHTML = '<div class="qr-row-h"><h2 class="qr-h2">أذكار اليوم</h2></div><div id="adbox"></div>';
    anchor.parentNode.insertBefore(sec, anchor); css(); render(); sched();
    sec.addEventListener('click', onClick);
    sec.addEventListener('change', function (e) { var t = e.target; if (t && (t.id === 'adtm' || t.id === 'adte') && /^\d\d:\d\d$/.test(t.value)) { S[t.id === 'adtm' ? 'm' : 'e'] = t.value; save(); render(); sched(); } });
    setInterval(render, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* تحميل بيانات حصن المسلم عند الحاجة بس (كانت بتتحمّل مع كل فتحة) */
window.__loadHisn=function(cb){if(window.HISN){if(cb)cb();return}var q=window.__hq=window.__hq||[];if(cb)q.push(cb);if(window.__hl)return;window.__hl=1;var s=document.createElement('script');s.src='hisn-data.js?v=1';var fin=function(){var a=q.splice(0);window.__hl=0;a.forEach(function(f){try{f()}catch(e){}})};s.onload=fin;s.onerror=fin;document.head.appendChild(s)};
