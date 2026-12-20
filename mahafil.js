/* محافل خارجية — ابتهالات وقراءات المحافل
   البيانات في mahafil-data.json (مصادر مفتوحة: archive.org). */
(function () {
  var IC = {
    mih: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.4 19.6V9.2c0-1 .8-1.8 1.8-1.8h2.2c1 0 1.8.8 1.8 1.8v10.4"/><path d="M13.8 19.6V7.4c0-1 .8-1.8 1.8-1.8h2.2c1 0 1.8.8 1.8 1.8v12.2"/><path d="M3 19.6h18"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8c-.7-.5-1.6 0-1.6.8z"/></svg>',
    paus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><rect x="7" y="5.4" width="3.6" height="13.2" rx="1.3"/><rect x="13.4" y="5.4" width="3.6" height="13.2" rx="1.3"/></svg>'
  };
  var CSS = [
    '.mh-wrap{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;background:var(--bg,#f6f7fb)}',
    '.mh-h{display:flex;align-items:center;gap:10px;padding:14px 14px 10px;border-bottom:1px solid var(--g-brd,rgba(20,26,36,.09))}',
    '.mh-h b{font-size:16px;color:var(--ink,#141a24);flex:1;min-width:0}',
    '.mh-x{width:34px;height:34px;flex:0 0 auto;border-radius:50%;border:1px solid var(--g-brd,rgba(20,26,36,.09));background:var(--g-bg,rgba(255,255,255,.55));color:var(--ink,#141a24);font:inherit;font-size:15px;line-height:1;cursor:pointer}',
    '.mh-tabs{display:flex;gap:8px;padding:12px 14px 6px;flex-wrap:wrap}',
    '.mh-tab{flex:1 1 auto;min-width:0;padding:10px 12px;border-radius:999px;border:1px solid var(--g-brd,rgba(20,26,36,.09));background:var(--g-bg,rgba(255,255,255,.55));color:var(--ink,#141a24);font:inherit;font-size:14px;cursor:pointer}',
    '.mh-tab[aria-pressed="true"]{border-color:var(--gold,#c8a24a);color:var(--gold,#c8a24a);font-weight:700}',
    '.mh-note{padding:12px 16px 6px;font-size:13px;color:var(--gold,#c8a24a);font-weight:700}',
    '.mh-list{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 12px 24px;display:flex;flex-direction:column;gap:8px}',
    '.mh-it{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:11px 13px;border-radius:16px;border:1px solid var(--g-brd,rgba(20,26,36,.09));background:var(--g-bg,rgba(255,255,255,.55));-webkit-backdrop-filter:blur(var(--g-blur,16px));backdrop-filter:blur(var(--g-blur,16px));color:var(--ink,#141a24);font:inherit;font-size:14px;text-align:right;cursor:pointer}',
    '.mh-it.on{border-color:var(--gold,#c8a24a)}',
    '.mh-tt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
    '.mh-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.mh-s{font-size:11px;color:var(--gold,#c8a24a);opacity:.95}',
    '.mh-d{flex:0 0 auto;font-size:12px;color:var(--muted,#6b7280);font-variant-numeric:tabular-nums}',
    '.mh-p{flex:0 0 auto;width:26px;height:26px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:var(--g-bg,rgba(20,26,36,.06));color:var(--gold,#c8a24a)}',
    '.mh-empty{padding:18px 16px;font-size:13px;color:var(--muted,#6b7280)}'
  ].join('');
  function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function ar(v){ var d='٠١٢٣٤٥٦٧٨٩', s=''+v, o=''; for (var i=0;i<s.length;i++){ var c=s.charAt(i); o += (c>='0'&&c<='9')?d.charAt(+c):c; } return o; }
  function dur(sec){ if(!sec) return ''; var t=Math.floor(sec), h=Math.floor(t/3600), m=Math.floor(t%3600/60), ss=t%60; if(h) return ar(h)+':'+ar(('0'+m).slice(-2))+' س'; return ar(m)+':'+ar(('0'+ss).slice(-2)); }
  function css(){ if(document.getElementById('mh-css')) return; var s=document.createElement('style'); s.id='mh-css'; s.textContent=CSS; document.head.appendChild(s); }
  var DATA=null, loading=false, au=null, curEl=null, curKey='', curTab='ibt';
  function load(cb){
    if(DATA) return cb();
    if(loading) return;
    loading=true;
    fetch('mahafil-data.json',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(j){ DATA=j; loading=false; cb(); }).catch(function(){ loading=false; var l=document.getElementById('m2mah-list'); if(l) l.innerHTML='<p class="mh-empty">مش قادر أحمّل التسجيلات. جرّب تاني.</p>'; });
  }
  function stop(){ if(au){ try{au.pause();}catch(e){} au=null; } if(curEl){ var i=curEl.querySelector('.mh-p'); if(i) i.innerHTML=IC.play; curEl.classList.remove('on'); } curEl=null; curKey=''; }
  function toggle(el,key,url){
    if(curEl===el && au && !au.paused){ au.pause(); el.querySelector('.mh-p').innerHTML=IC.play; return; }
    if(curEl===el && au && au.paused && curKey===key){ au.play(); el.querySelector('.mh-p').innerHTML=IC.paus; return; }
    stop();
    au=new Audio(url); au.preload='auto';
    au.addEventListener('ended',function(){ stop(); });
    au.addEventListener('error',function(){ stop(); });
    var p=au.play(); if(p&&p.catch) p.catch(function(){ stop(); });
    curEl=el; curKey=key; el.classList.add('on'); el.querySelector('.mh-p').innerHTML=IC.paus;
  }
  function listHtml(tab){
    if(!DATA) return '<p class="mh-empty">بحمّل التسجيلات…</p>';
    var out='';
    DATA.reciters.forEach(function(r,ri){
      var arr = tab==='ibt'? r.ibt : r.maj;
      if(!arr || !arr.length) return;
      out += '<div class="mh-note">'+esc(r.name)+' — '+ar(arr.length)+' '+(tab==='ibt'?'ابتهال':'تسجيل')+'</div>';
      arr.forEach(function(x,i){
        out += '<button type="button" class="mh-it" data-mhgo="'+tab+':'+ri+':'+i+'"><span class="mh-tt"><span class="mh-t">'+esc(x.t)+'</span>'+(x.p?'<span class="mh-s">'+esc(x.p)+'</span>':'')+'</span><span class="mh-d">'+dur(x.d)+'</span><span class="mh-p" aria-hidden="true">'+IC.play+'</span></button>';
      });
    });
    return out || '<p class="mh-empty">مفيش تسجيلات هنا لسه.</p>';
  }
  function setTab(tab){
    var d=document.getElementById('m2mah'); if(!d) return;
    curTab=tab; stop();
    d.querySelectorAll('[data-mhtab]').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-mhtab')===tab?'true':'false'); });
    var l=document.getElementById('m2mah-list'); if(l) l.innerHTML=listHtml(tab);
    load(function(){ var l2=document.getElementById('m2mah-list'); if(l2 && curTab===tab) l2.innerHTML=listHtml(tab); });
  }
  function openDlg(tab){
    css();
    var d=document.getElementById('m2mah');
    if(!d){
      d=document.createElement('div'); d.className='mh-wrap'; d.id='m2mah'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','محافل خارجية');
      d.innerHTML='<div class="mh-h"><b>محافل خارجية</b><button type="button" class="mh-x" data-mhx aria-label="إغلاق">✕</button></div>'+
        '<div class="mh-tabs"><button type="button" class="mh-tab" data-mhtab="ibt" aria-pressed="false">ابتهالات</button><button type="button" class="mh-tab" data-mhtab="maj" aria-pressed="false">قراءات المحافل</button></div>'+
        '<div class="mh-list" id="m2mah-list"></div>';
      document.body.appendChild(d);
    }
    d.hidden=false; document.body.style.overflow='hidden';
    setTab(tab||'ibt');
  }
  function closeDlg(){ stop(); var d=document.getElementById('m2mah'); if(d) d.hidden=true; document.body.style.overflow=''; }
  function row(){
    return '<button type="button" class="qr-m2-row" data-m2mah style="margin-top:8px"><span class="qr-m2-ico" aria-hidden="true">'+IC.mih+'</span><span class="qr-m2-t">محافل خارجية<span class="qr-m2-s">ابتهالات وقراءات المحافل</span></span><span class="qr-m2-chev" aria-hidden="true">›</span></button>';
  }
  var tries=0;
  function mount(){
    var w=document.getElementById('m2rows');
    if(!w){ if(++tries<120) setTimeout(mount,500); return; }
    if(w.querySelector('[data-m2mah]')) return;
    w.insertAdjacentHTML('beforeend', row());
  }
  document.addEventListener('click', function(e){
    if(e.target.closest('[data-m2mah]')){ e.preventDefault(); openDlg('ibt'); return; }
    if(e.target.closest('[data-mhx]')){ e.preventDefault(); closeDlg(); return; }
    var tb=e.target.closest('[data-mhtab]'); if(tb){ e.preventDefault(); setTab(tb.getAttribute('data-mhtab')); return; }
    var go=e.target.closest('[data-mhgo]');
    if(go){
      e.preventDefault();
      var v=go.getAttribute('data-mhgo').split(':'), tab=v[0], ri=+v[1], i=+v[2];
      var r=DATA && DATA.reciters[ri]; if(!r) return;
      var x=(tab==='ibt'?r.ibt:r.maj)[i];
      if(x) toggle(go, tab+':'+ri+':'+i, x.u);
      return;
    }
  }, true);
  document.addEventListener('keydown', function(e){ if(e.key==='Escape'){ var d=document.getElementById('m2mah'); if(d && !d.hidden) closeDlg(); } });
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.__mhReady=1;
})();
