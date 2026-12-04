/* ===== تعديل حركة 2 — وضع الحركة الناعمة لكل الموقع =====
   كل الحركة في الملف ده بس، وبتشتغل بس لما html[data-motion2="1"] يكون موجود.
   الوضع العادي لا يتأثر نهائيًا، وإيقاف الوضع يشيل كل أثر فورًا.
   لحذف الميزة نهائيًا: احذف الملف وسطر السكربت من index.html وسطر SHELL من sw.js. */
(function(){
'use strict';
var KEY='quran-motion2.v1';
function $(id){return document.getElementById(id)}
function isOn(){try{return JSON.parse(localStorage.getItem(KEY))===true}catch(e){return false}}
function save(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}}
function reduced(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}

var CSS=''
/* الظهور التدريجي للأقسام والبطاقات */
+'html[data-motion2="1"] .m2r{opacity:0;transform:translateY(16px);transition:opacity .55s ease,transform .55s cubic-bezier(.22,.9,.3,1);transition-delay:var(--m2d,0ms);will-change:opacity,transform}'
+'html[data-motion2="1"] .m2r.m2in{opacity:1;transform:none;will-change:auto}'
/* لمسة الواجهة: العنوان يطفو بهدوء ووهج خفيف */
+'html[data-motion2="1"] .qr-title{animation:m2float 6.5s ease-in-out infinite}'
+'@keyframes m2float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}'
+'html[data-motion2="1"] .qr-head{position:relative;isolation:isolate}'
+'html[data-motion2="1"] .qr-head::after{content:"";position:absolute;inset:-24px -40px;z-index:-1;background:radial-gradient(55% 70% at 50% 30%,rgba(126,166,240,.18),transparent 72%);animation:m2glow 9s ease-in-out infinite;pointer-events:none}'
+'@keyframes m2glow{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}'
/* ضغطات ناعمة للأزرار والتنقل */
+'html[data-motion2="1"] .qr-tabs button{transition:transform .18s ease}'
+'html[data-motion2="1"] .qr-tabs button:active{transform:scale(.88)}'
+'html[data-motion2="1"] .qr-chip,html[data-motion2="1"] #grid button,html[data-motion2="1"] #reciters button,html[data-motion2="1"] .qr-mini{transition:transform .18s ease}'
+'html[data-motion2="1"] .qr-chip:active,html[data-motion2="1"] #grid button:active,html[data-motion2="1"] #reciters button:active,html[data-motion2="1"] .qr-mini:active{transform:scale(.95)}'
/* مرور سلس للبطاقات على الشاشات الكبيرة */
+'@media(hover:hover){html[data-motion2="1"] #grid button:hover,html[data-motion2="1"] #reciters button:hover{transform:translateY(-2px)}}'
/* تمرير سلس */
+'html[data-motion2="1"]{scroll-behavior:smooth}'
/* تقليل الحركة: لا حركة نهائيًا */
+'@media (prefers-reduced-motion:reduce){html[data-motion2="1"] .m2r{opacity:1!important;transform:none!important;transition:none!important}html[data-motion2="1"] .qr-title,html[data-motion2="1"] .qr-head::after{animation:none!important}html[data-motion2="1"]{scroll-behavior:auto}}'
+'#m2sec{margin:0 0 14px}'
+'#m2tog[aria-pressed="true"]{border-color:var(--acc,#7ea6f0);color:var(--acc,#7ea6f0)}';

var SEL=['.qr-sec','#player','#grid > *','#reciters > *','.qr-ay','#qres > *','#plsec > div','#favmarks > *','#khbox > *','#dkbox > *','#morebody > *'].join(',');
var io=null,scanT=null,staggerN=0,staggerT=0;

function tag(el){
  if(!el||el.nodeType!==1||el.classList.contains('m2r')||el.id==='m2sec'||el.id==='bksec')return;
  var now=Date.now();
  if(now-staggerT>650)staggerN=0;
  staggerT=now;
  el.style.setProperty('--m2d',((staggerN++)%8)*45+'ms');
  el.classList.add('m2r');
  if(io)io.observe(el);else el.classList.add('m2in');
}
function scan(){
  if(!isOn()||reduced())return;
  document.querySelectorAll(SEL).forEach(function(el){tag(el)});
}
function start(){
  if(io||reduced())return;
  io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('m2in');io.unobserve(e.target)}});
  },{threshold:.06,rootMargin:'0px 0px -6% 0px'});
  scan();
}
function stop(){
  if(io){io.disconnect();io=null}
  document.querySelectorAll('.m2r,.m2in').forEach(function(el){el.classList.remove('m2r','m2in');el.style.removeProperty('--m2d')});
}
function apply(on){
  save(on);
  document.documentElement.dataset.motion2=on?'1':'';
  if(!on)document.documentElement.removeAttribute('data-motion2');
  if(on){inject();start()}else stop();
  paintTog();
}
function inject(){
  if($('m2css'))return;
  var st=document.createElement('style');st.id='m2css';st.textContent=CSS;document.head.appendChild(st);
}
function paintTog(){
  var b=$('m2tog');if(!b)return;
  var on=isOn();
  b.setAttribute('aria-pressed',on?'true':'false');
  b.textContent=on?'شغّال ✓ — دوس للرجوع للعادي':'متوقف — دوس للتشغيل';
}
function build(){
  var host=$('morebody');if(!host||$('m2sec'))return;
  inject();
  var d=document.createElement('div');
  d.className='qr-sec';d.id='m2sec';
  d.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">تعديل حركة 2</h2></div>'
  +'<p class="qr-note">وضع حركة ناعم لكل الموقع: الأقسام والبطاقات والآيات تظهر بسلاسة وأنت بتنزل في الصفحة، ولمسة حركة هادية في الواجهة. التصميم العادي زي ما هو بالظبط — لو قلت «ارجع للعادي» بيرجع فورًا من الزرار ده من غير أي أثر.</p>'
  +'<div class="qr-actions"><button type="button" class="qr-chip" id="m2tog" aria-pressed="false"></button></div>';
  var bk=$('bksec');
  host.insertBefore(d,bk||host.firstChild);
  $('m2tog').onclick=function(){apply(!isOn())};
  paintTog();
}
function boot(){
  build();setTimeout(build,800);setInterval(build,1500);
  if(isOn()){document.documentElement.dataset.motion2='1';inject();start();paintTog()}
  /* مسح مستمر خفيف لأي عناصر جديدة تظهر في التبويبات */
  setInterval(function(){if(isOn())scan()},1400);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
