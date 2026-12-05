(function(){
var K='quran-guide.v2';
function ls(){try{return localStorage}catch(e){return null}}
var ABOUT='<h2>عن التطبيق</h2><p>اسمع القرآن: استماع لتلاوات القرآن الكريم كاملة (١١٤ سورة) بأصوات عدد من القرّاء، وقراءة مع تفسير، وبحث بالكلمة، وورد وأذكار. مجاني بالكامل.</p>'+
'<h3>سياسة الخصوصية</h3><ul><li>مفيش حسابات ولا تسجيل دخول.</li><li>التطبيق لا يجمع ولا يخزّن ولا يبيع أي بيانات شخصية، ولا فيه إعلانات ولا أدوات تتبع.</li><li>المفضلة والقوائم والورد والإعدادات وآخر مكان وقفت عنده محفوظة على جهازك بس.</li><li>لتشغيل الصوت وعرض النص والخطوط، متصفحك بيتصل بمواقع خارجية (مذكورة تحت). المواقع دي بتشوف عنوان الاتصال (IP) زي أي موقع، وليها سياساتها الخاصة.</li><li>الموقع مستضاف على GitHub Pages.</li></ul>'+
'<h3>المصادر والحقوق</h3><ul><li>صوت السور: <a href="https://mp3quran.net" target="_blank" rel="noopener">mp3quran.net</a>، وثلاثة قرّاء (الشحات محمد أنور، أحمد عبد الرازق نصر، كامل يوسف البهتيمي) من <a href="https://archive.org" target="_blank" rel="noopener">archive.org</a></li><li>صوت الآيات: <a href="https://everyayah.com" target="_blank" rel="noopener">everyayah.com</a></li><li>نص القرآن والتفاسير (الميسر، الجلالين، القرطبي، البغوي، الوسيط): <a href="https://alquran.cloud" target="_blank" rel="noopener">alquran.cloud</a></li><li>الخطوط: Google Fonts (أميري وشهرزاد).</li></ul><p>حقوق التلاوات والتفاسير محفوظة لأصحابها، والتطبيق بيعرضها من المصادر دي بس ومش بيدّعي ملكيتها. لو أنت صاحب حق وعايز تعديل، تواصل معنا من أزرار الدعم الفني.</p>';
var GUIDE=[['🎧','استماع','اختار سورة وهتشتغل على طول. غيّر القارئ (وهتشوف عدد سوره) وضبط السرعة، وفي الأعلى مؤقت النوم.'],['📖','قراءة','التفسير تحت كل آية ومعاه مصدره. شغّل الآيات بالترتيب والآية اللي بتتقرا بتتلوّن، وكبّر الخط، وجرّب اختبار الحفظ، ونزّل السورة تسمعها أوفلاين.'],['🔎','بحث','دوّر بكلمة واحدة في القرآن وكتب الحديث (البخاري ومسلم) وشرحها.'],['♥','المفضلة','احفظ السور والآيات وكوّن قوائم تشغيل، وعلامات القراءة بتفضل محفوظة.'],['🌙','ورد','خطة ختمة بأيام تختارها، وأذكار الصباح والمساء، ودعاء الختم.'],['⋯','المزيد','الأحاديث بالشرح، والأربعون النووية، وحديث اليوم، وقصص الأنبياء والصحابة. وفيه الألوان وحجم الخط وزر "تحديث التطبيق".']];
function modal(id,html){var m=document.getElementById(id);if(!m){m=document.createElement('div');m.id=id;m.className='qr-supmsg qr-xmsg';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');document.body.appendChild(m);m.addEventListener('click',function(x){if(x.target===m||x.target.closest('[data-xclose]'))m.hidden=true})}
m.innerHTML='<div class="qr-supbox qr-xbox">'+html+'<button type="button" class="qr-chip qr-go" data-xclose>تمام</button></div>';m.hidden=false;var b=m.querySelector('[data-xclose]');if(b)b.focus();return m}
function about(){modal('xabout',ABOUT)}
function guide(){var h='<h2>أهلاً بيك 👋</h2><p>جولة سريعة في التطبيق:</p><ul class="qr-xg">';GUIDE.forEach(function(g){h+='<li><span aria-hidden="true">'+g[0]+'</span><div><b>'+g[1]+'</b><br>'+g[2]+'</div></li>'});h+='</ul>';modal('xguide',h);var s=ls();if(s)try{s.setItem(K,'1')}catch(e){}}
document.addEventListener('click',function(e){var a=e.target.closest('[data-x]');if(!a)return;e.preventDefault();if(a.dataset.x==='about')about();else guide()});
addEventListener('keydown',function(e){if(e.key==='Escape'){document.querySelectorAll('.qr-xmsg').forEach(function(m){m.hidden=true})}});
document.addEventListener('DOMContentLoaded',function(){var f=document.querySelector('.qr-foot');if(f){var p=document.createElement('p');p.className='qr-foot2';p.innerHTML='<button type="button" class="qr-chip" data-x="about">عن التطبيق والخصوصية</button> <button type="button" class="qr-chip" data-x="guide">دليل الاستخدام</button>';f.parentNode.insertBefore(p,f)}
var s=ls();var seen=null;try{seen=s&&s.getItem(K)}catch(e){}if(!seen)setTimeout(guide,800)});
})();

/* ===== سورة الوقت + سجل الاستماع (محلي بس على الجهاز) =====
   مفاتيح التخزين: quran-listen-log.v1  (الدقايق والسجل). بيدخل في النسخة الاحتياطية لأنها بتاخد كل localStorage. */
(function(){
'use strict';
var KEY='quran-listen-log.v1',RK='quran-resume.v1';
function $(id){return document.getElementById(id)}
function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lget(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function lset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function dkey(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function R(){return window.RECITERS||[]}
function S(){return window.SURAHS||[]}
function surName(id){var s=S().find(function(x){return x.id===id});return s?s.name:''}
function recById(id){return R().find(function(r){return r.id===id})}
function load(){var o=lget(KEY,null);if(!o||typeof o!=='object')o={};if(!o.d||typeof o.d!=='object')o.d={};if(!Array.isArray(o.r))o.r=[];return o}
function save(o){var ks=Object.keys(o.d).sort();while(ks.length>90){delete o.d[ks.shift()]}o.r=o.r.slice(0,10);lset(KEY,o)}

var css='#waqt .qr-wq{display:flex;align-items:center;gap:10px;justify-content:space-between;background:var(--surf2);border:1px solid var(--line);border-radius:var(--r-md);padding:12px 14px;margin-top:10px}'
+'#waqt .qr-wq-t{font-weight:700;color:var(--ink)}#waqt .qr-wq-s{font-size:12.5px;color:var(--ink2);margin-top:3px;line-height:1.6}'
+'#waqt .qr-wq-b,#lhist .qr-lh-b{display:flex;gap:8px;flex-shrink:0}'
+'#lhist .qr-lh-stats{display:flex;gap:10px;margin-top:10px}#lhist .qr-lh-st{flex:1;background:var(--surf2);border:1px solid var(--line);border-radius:var(--r-md);padding:10px 12px}'
+'#lhist .qr-lh-n{font-size:22px;font-weight:800;color:var(--acc)}#lhist .qr-lh-l{font-size:12px;color:var(--ink2);margin-top:2px}'
+'#lhist .qr-lh-row{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:10px 0;border-top:1px solid var(--line)}'
+'#lhist .qr-lh-row:first-of-type{border-top:0}#lhist .qr-lh-rt{font-weight:700;color:var(--ink)}#lhist .qr-lh-rs{font-size:12px;color:var(--ink2);margin-top:2px}'
+'#lhist .qr-lh-sub{font-size:12.5px;font-weight:700;color:var(--acc);margin:14px 2px 2px}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---------- سورة الوقت ---------- */
function suggestions(){
  var d=new Date(),h=d.getHours(),out=[];
  if(d.getDay()===5)out.push({s:18,why:'النهاردة الجمعة، والسنة قراءة سورة الكهف فيها.'});
  if(h>=21||h<4)out.push({s:67,why:'قبل النوم، سورة الملك.'});
  return out;
}
function recFor(s){
  var rs=lget(RK,null),rid=rs&&rs.reciter,r=rid&&recById(rid);
  if(r&&Array.isArray(r.surahs)&&r.surahs.indexOf(s)>-1)return r.id;
  var a=recById('alafasy');if(a&&a.surahs&&a.surahs.indexOf(s)>-1)return a.id;
  var any=R().find(function(x){return x.surahs&&x.surahs.indexOf(s)>-1});return any?any.id:null;
}
function paintWaqt(){
  var el=$('waqt');if(!el)return;var l=suggestions();
  if(!l.length){el.hidden=true;el.innerHTML='';return}
  el.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">سورة الوقت</h2></div>'+l.map(function(x){
    return '<div class="qr-wq"><div><div class="qr-wq-t">سورة '+esc(surName(x.s))+'</div><div class="qr-wq-s">'+esc(x.why)+'</div></div>'
    +'<div class="qr-wq-b"><button type="button" class="qr-chip" data-wqp="'+x.s+'">استمع</button><button type="button" class="qr-chip" data-wqr="'+x.s+'">اقرأ</button></div></div>'}).join('');
  el.hidden=false;
}
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-wqp],[data-wqr],[data-lhp],[data-lhclear]');if(!t)return;
  if(t.dataset.wqp){var s=+t.dataset.wqp,rid=recFor(s);if(rid&&window.__qr)window.__qr.play(rid,s)}
  else if(t.dataset.wqr||t.dataset.lhr){var s2=+(t.dataset.wqr||t.dataset.lhr);var b=document.querySelector('[data-rd="'+s2+'"]');if(b)b.click();else location.href='?s='+s2}
  else if(t.dataset.lhp){var p=t.dataset.lhp.split('|');var rr=recById(p[0]);if(rr&&window.__qr)window.__qr.play(p[0],+p[1])}
  else if(t.dataset.lhclear!==undefined){if(confirm('تمسح سجل الاستماع من الجهاز ده؟')){lset(KEY,{d:{},r:[]});paintHist()}}
});

/* ---------- سجل الاستماع ---------- */
var au=$('audio'),prev=null,curKey=null,keySecs=0,lastPaint=0,pending=0;
function parse(src){
  if(!src||src.indexOf('http')!==0)return null;
  var rs=R();
  for(var i=0;i<rs.length;i++){var r=rs[i];if(!r.server||src.indexOf(r.server)!==0)continue;
    var f=src.slice(r.server.length),sid=0;
    if(r.files){for(var k in r.files){if(encodeURIComponent(r.files[k])===f){sid=+k;break}}}
    if(!sid){var m=/^(\d{3})\.mp3/.exec(f);if(m)sid=+m[1]}
    if(sid)return {rc:r.id,s:sid}}
  return null;
}
function flush(){if(!pending)return;var o=load(),k=dkey();o.d[k]=(o.d[k]||0)+pending;pending=0;save(o)}
function remember(info){
  var o=load();o.r=o.r.filter(function(x){return !(x.rc===info.rc&&x.s===info.s)});
  o.r.unshift({rc:info.rc,s:info.s,t:Date.now()});save(o);
}
if(au){
  au.addEventListener('timeupdate',function(){
    if(au.paused){prev=null;return}
    var c=au.currentTime;
    if(prev!==null){var d=c-prev;if(d>0&&d<3){pending+=d;
      var info=parse(au.src);var key=info?info.rc+'|'+info.s:null;
      if(key!==curKey){curKey=key;keySecs=0}
      keySecs+=d;
      if(info&&keySecs>=10&&keySecs-d<10)remember(info);
    }}
    prev=c;
    var n=Date.now();if(n-lastPaint>15000){lastPaint=n;flush();paintHist()}
  });
  ['pause','ended','seeking','emptied','loadstart'].forEach(function(ev){au.addEventListener(ev,function(){prev=null;if(ev==='pause'||ev==='ended'){flush();paintHist()}})});
  au.addEventListener('play',function(){prev=null});
}
window.addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',function(){if(document.hidden)flush()});

function mins(sec){return Math.floor(sec/60)}
function ago(t){
  var d=new Date(t),n=new Date(),a=dkey(d),b=dkey(n);
  var hm=d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'});
  if(a===b)return 'النهاردة '+hm;
  var y=new Date(n.getTime()-864e5);if(a===dkey(y))return 'إمبارح '+hm;
  return d.toLocaleDateString('ar-EG',{day:'numeric',month:'long'});
}
function paintHist(){
  var el=$('lhist');if(!el)return;
  var o=load(),today=(o.d[dkey()]||0)+pending,week=0;
  for(var i=0;i<7;i++){var dd=new Date(Date.now()-i*864e5);week+=o.d[dkey(dd)]||0}
  week+=pending;
  if(!o.r.length&&!today&&!week){el.hidden=true;el.innerHTML='';return}
  var rows=o.r.slice(0,5).map(function(x){var r=recById(x.rc);if(!r||!surName(x.s))return '';
    return '<div class="qr-lh-row"><div><div class="qr-lh-rt">سورة '+esc(surName(x.s))+'</div><div class="qr-lh-rs">'+esc(r.name)+' · '+esc(ago(x.t))+'</div></div>'
    +'<button type="button" class="qr-chip" data-lhp="'+esc(x.rc)+'|'+x.s+'">استمع</button></div>'}).join('');
  el.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">سجل الاستماع</h2></div>'
  +'<div class="qr-lh-stats"><div class="qr-lh-st"><div class="qr-lh-n">'+ar(mins(today))+'</div><div class="qr-lh-l">دقيقة النهاردة</div></div>'
  +'<div class="qr-lh-st"><div class="qr-lh-n">'+ar(mins(week))+'</div><div class="qr-lh-l">دقيقة آخر ٧ أيام</div></div></div>'
  +(rows?'<div class="qr-lh-sub">آخر اللي سمعته</div>'+rows:'')
  +'<div style="margin-top:10px"><button type="button" class="qr-chip" data-lhclear>مسح السجل</button></div>'
  +'<p class="qr-note" style="margin-top:8px">محفوظ على جهازك بس، وبيدخل في النسخة الاحتياطية. بيحسب سماع السور بس، مش الإذاعة ولا الآيات المفردة.</p>';
  el.hidden=false;
}
function init(){paintWaqt();paintHist()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
setInterval(paintWaqt,600000);window.__waqtPaint=function(){paintWaqt();paintHist()};document.addEventListener('visibilitychange',function(){if(!document.hidden)paintWaqt()});
})();
