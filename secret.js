(function(){try{
var H='4e6af4980e38d38c632d5549216e73ea171d4dc24a97dec96799d0e315aca649';
var ICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.4"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/></svg>';
var ICD='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5.4" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.6" cy="12" r="1.4"/></svg>';
var st=document.createElement('style');
st.textContent='.sx-mz{display:flex;align-items:center;gap:8px;margin:18px auto 4px;background:none;border:1px dashed rgba(212,183,124,.22);color:#b9ad8f;border-radius:999px;padding:7px 16px;font:inherit;font-size:12.5px;opacity:.75}.sx-mz svg{width:16px;height:16px}.sx-box{margin-top:8px}.sx-box[hidden]{display:none}'+
'.sx-wrap{position:fixed;inset:0;z-index:210;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(120% 80% at 50% 0%,#16233a 0%,#0b1220 55%,#080d16 100%);color:#f3eee2;padding:20px;font-family:"Amiri",serif;direction:rtl}'+
'.sx-x{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:14px;background:rgba(255,255,255,.06);border:1px solid rgba(212,183,124,.28);color:#e9dfc7;width:40px;height:40px;border-radius:50%;font-size:16px;line-height:1}'+
'.sx-card{width:100%;max-width:360px;text-align:center;background:rgba(255,255,255,.05);border:1px solid rgba(212,183,124,.28);border-radius:20px;padding:28px 20px;backdrop-filter:blur(6px)}'+
'.sx-ic{color:#d9b45a;width:44px;height:44px;margin:0 auto 10px}.sx-ic svg{width:44px;height:44px}'+
'.sx-card h2{margin:0 0 6px;font-size:24px;color:#d9b45a;font-weight:700}.sx-card p{margin:0 0 16px;color:#cfc6ae;font-size:15px}'+
'.sx-in{width:100%;box-sizing:border-box;background:rgba(0,0,0,.28);border:1px solid rgba(212,183,124,.35);border-radius:12px;color:#f6f1e5;padding:12px;font-size:18px;text-align:center;direction:ltr;font-family:inherit}'+
'.sx-go{display:block;width:100%;margin-top:12px;background:linear-gradient(#d9b45a,#b8923a);color:#101826;border:0;border-radius:12px;padding:12px;font:inherit;font-size:17px;font-weight:700;text-decoration:none;box-sizing:border-box}'+
'.sx-err{min-height:22px;margin-top:10px;color:#e8a29a;font-size:14px}.sx-lock{background:none;border:0;color:#b9ad8f;margin-top:12px;font:inherit;font-size:13px;text-decoration:underline}';
document.head.appendChild(st);
function sha(s){var b=new TextEncoder().encode(s);return crypto.subtle.digest('SHA-256',b).then(function(d){return[].map.call(new Uint8Array(d),function(x){return('0'+x.toString(16)).slice(-2)}).join('')})}
function un(){try{return sessionStorage.getItem('iq-sx')==='1'}catch(e){return false}}
var w=null;
function close(){if(w){w.remove();w=null}if(location.hash==='#secret')try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function open(){if(w)return;w=document.createElement('div');w.className='sx-wrap';w.setAttribute('role','dialog');
 function draw(){
  if(un()){w.innerHTML='<button class="sx-x" type="button" aria-label="خروج">✕</button><div class="sx-card"><div class="sx-ic">'+ICK+'</div><h2>اتفتحت</h2><p>اللعبة جاهزة.</p><a class="sx-go" id="sxgo" href="/tower/">افتح لعبة برج</a><button class="sx-lock" id="sxlock" type="button">قفل تاني</button></div>';
   w.querySelector('#sxlock').onclick=function(){try{sessionStorage.removeItem('iq-sx')}catch(e){}draw()}}
  else{w.innerHTML='<button class="sx-x" type="button" aria-label="خروج">✕</button><form class="sx-card" id="sxf" autocomplete="off"><div class="sx-ic">'+ICK+'</div><h2>سرية</h2><p>اكتب كلمة السر.</p><input class="sx-in" id="sxp" type="password" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="كلمة السر"><button class="sx-go" type="submit">فتح</button><div class="sx-err" id="sxe" role="alert"></div></form>';
   var f=w.querySelector('#sxf'),i=w.querySelector('#sxp'),e=w.querySelector('#sxe');
   f.onsubmit=function(ev){ev.preventDefault();sha(i.value.trim().toLowerCase()).then(function(h){if(h===H){try{sessionStorage.setItem('iq-sx','1')}catch(x){}draw()}else{e.textContent='كلمة السر غلط، جرّب تاني.';i.value='';i.focus()}})};
   setTimeout(function(){try{i.focus()}catch(x){}},50)}
  w.querySelector('.sx-x').onclick=close}
 draw();document.body.appendChild(w)}
function inject(){var b=document.getElementById('morebody');if(!b||b.querySelector('.sx-mz')||b.querySelector('.qr-mhead')||!b.querySelector('.qr-mgrid'))return;
 var d=document.createElement('div');d.innerHTML='<button type="button" class="sx-mz" aria-expanded="false">'+ICD+'<span>مزيد</span></button><div class="sx-box" hidden><button type="button" class="qr-mcard"><span class="qr-mi" aria-hidden="true">'+ICK+'</span><span class="qr-mt"><b>سرية</b></span></button></div>';
 var t=d.querySelector('.sx-mz'),bx=d.querySelector('.sx-box');t.onclick=function(){bx.hidden=!bx.hidden;t.setAttribute('aria-expanded',String(!bx.hidden))};bx.firstChild.onclick=open;
 b.appendChild(d)}
var mo=null,tm=0;
function arm(){var b=document.getElementById('morebody');if(!b){setTimeout(arm,800);return}inject();mo=new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(inject,60)});mo.observe(b,{childList:true})}
arm();
window.addEventListener('hashchange',function(){if(location.hash==='#secret')open()});
if(location.hash==='#secret')setTimeout(open,600);
}catch(e){}})();
