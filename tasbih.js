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
    '.qr-tas-pulse{position:absolute;inset:4%;border-radius:50%;pointer-events:none;opacity:0;will-change:transform,opacity;transform:translateZ(0);background:radial-gradient(circle at 50% 50%,transparent 55%,color-mix(in srgb,var(--acc,#2f5fa8) 62%,transparent) 72%,color-mix(in srgb,var(--acc,#2f5fa8) 34%,transparent) 80%,transparent 93%);animation:qrTasPulse .92s cubic-bezier(.18,.72,.26,1) forwards}' +
    '.qr-tas-pulse:after{content:"";position:absolute;inset:-14%;border-radius:50%;background:radial-gradient(circle at 50% 50%,transparent 66%,color-mix(in srgb,var(--acc,#2f5fa8) 26%,transparent) 79%,transparent 96%)}' +
    '@keyframes qrTasPulse{0%{transform:scale(.99);opacity:.95}45%{opacity:.55}100%{transform:scale(1.42);opacity:0}}' +
    '.qr-tas-fill{transition:stroke-dashoffset .28s ease,stroke-width .16s ease,filter .16s ease}' +
    '.qr-tas-fill.is-hit{stroke-width:11.5;filter:drop-shadow(0 0 8px color-mix(in srgb,var(--acc,#2f5fa8) 72%,transparent))}' +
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
