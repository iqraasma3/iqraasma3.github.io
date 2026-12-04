/* ===== النسخ الاحتياطي والاسترجاع — كل بيانات التطبيق المحلية ===== */
(function(){
'use strict';
var GP='IQRA1.',JP='IQRAJ.';
function $(id){return document.getElementById(id)}
function collect(){var d={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);d[k]=localStorage.getItem(k)}return{app:'iqra-backup',v:1,ts:new Date().toISOString(),data:d}}
function b64u(bytes){var s='';for(var i=0;i<bytes.length;i+=8192){s+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192))}return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function unb64u(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var bin=atob(s),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
async function encode(obj){
  var json=JSON.stringify(obj);
  try{
    var buf=await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
    return GP+b64u(new Uint8Array(buf));
  }catch(e){
    try{return JP+b64u(new TextEncoder().encode(json))}catch(e2){return ''}
  }
}
async function decode(txt){
  txt=(txt||'').trim();
  if(!txt)throw new Error('empty');
  if(txt.charAt(0)==='{'){return JSON.parse(txt)}
  if(txt.indexOf(GP)===0){
    var u=unb64u(txt.slice(GP.length));
    var out=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    return JSON.parse(out);
  }
  if(txt.indexOf(JP)===0){
    var u2=unb64u(txt.slice(JP.length));
    return JSON.parse(new TextDecoder().decode(u2));
  }
  throw new Error('bad');
}
function valid(o){return o&&o.app==='iqra-backup'&&o.data&&typeof o.data==='object'}
function apply(o){localStorage.clear();Object.keys(o.data).forEach(function(k){try{localStorage.setItem(k,String(o.data[k]))}catch(e){}})}
function toast(msg){var t=$('bktoast');if(!t)return;t.textContent=msg;t.classList.add('on');clearTimeout(t._x);t._x=setTimeout(function(){t.classList.remove('on')},2600)}
function fmtDate(iso){try{var d=new Date(iso);return d.toLocaleDateString('ar-EG',{year:'numeric',month:'long',day:'numeric'})+' - '+d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'})}catch(e){return iso}}
function download(){
  var o=collect(),json=JSON.stringify(o,null,1);
  var a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  a.download='iqra-backup-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},5000);
  toast('اتحمّل الملف ✓ احتفظ بيه في أي مكان آمن');
}
async function showCode(){
  var box=$('bkcode');box.value='جاري تجهيز الكود…';
  var c=await encode(collect());
  if(!c){box.value='تعذّر تجهيز الكود على المتصفح ده. استخدم تحميل الملف بدلًا منه.';return}
  box.value=c;
  try{await navigator.clipboard.writeText(c);toast('اتنسخ الكود ✓ ابعته لنفسك واتساب أو احفظه في نوتة')}
  catch(e){box.focus();box.select();toast('الكود جاهز — حدّده وانسخه')}
}
async function startRestore(txt){
  var o;
  try{o=await decode(txt)}catch(e){toast('الكود أو الملف ده مش نسخة صحيحة من التطبيق');return}
  if(!valid(o)){toast('الكود أو الملف ده مش نسخة صحيحة من التطبيق');return}
  var n=Object.keys(o.data).length;
  $('bkmsg').textContent='هترجع نسخة محفوظة بتاريخ '+fmtDate(o.ts)+' ('+n+' إعداد محفوظ). أي بيانات موجودة على الجهاز ده حاليًا هتتبدل بالنسخة دي. متأكد؟';
  $('bkconfirm').hidden=false;
  $('bkyes').onclick=function(){try{apply(o)}catch(e){toast('حصل خطأ أثناء الاسترجاع');return}$('bkconfirm').hidden=true;toast('تم الاسترجاع ✓ بيتحمّل التطبيق من الأول…');setTimeout(function(){location.reload()},1200)};
  $('bkno').onclick=function(){$('bkconfirm').hidden=true};
}
function pickFile(){
  var inp=$('bkfile');inp.value='';inp.click();
}
function onFile(ev){
  var f=ev.target.files&&ev.target.files[0];if(!f)return;
  var r=new FileReader();
  r.onload=function(){startRestore(String(r.result||''))};
  r.onerror=function(){toast('تعذّر قراءة الملف')};
  r.readAsText(f);
}
function build(){
  var host=$('morebody');if(!host||$('bksec'))return;
  var st=document.createElement('style');
  st.textContent='#bksec{margin:0 0 14px}#bksec .qr-note{margin:6px 0 10px}'
  +'#bkcode,#bkpaste{width:100%;box-sizing:border-box;min-height:74px;border-radius:14px;border:1px solid var(--g-brd,rgba(20,26,36,.12));background:var(--g-bg,rgba(255,255,255,.5));color:var(--ink,#141a24);font-family:monospace;font-size:11px;padding:10px;direction:ltr;text-align:left;resize:vertical}'
  +'#bksec .qr-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}'
  +'#bkconfirm{position:fixed;inset:0;z-index:99;background:rgba(8,12,22,.55);display:flex;align-items:flex-end;justify-content:center}'
  +'#bkconfirm[hidden]{display:none}'
  +'#bkconfirm .bksheet{width:100%;max-width:520px;background:var(--surf,#fff);color:var(--ink,#141a24);border-radius:22px 22px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 40px rgba(0,0,0,.25)}'
  +'#bkconfirm .bkt{font-weight:700;font-size:16px;margin-bottom:8px}'
  +'#bkmsg{font-size:14px;line-height:1.7;opacity:.85}'
  +'#bkconfirm .qr-actions{margin-top:14px;display:flex;gap:8px}'
  +'#bktoast{position:fixed;left:50%;bottom:calc(80px + env(safe-area-inset-bottom,0px));transform:translateX(-50%) translateY(20px);background:var(--surf,#1a202a);color:var(--ink,#e9eef6);border:1px solid var(--line,#2b3543);padding:10px 18px;border-radius:99px;font-size:13.5px;opacity:0;pointer-events:none;transition:all .25s;z-index:100;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:86%;text-align:center}'
  +'#bktoast.on{opacity:1;transform:translateX(-50%) translateY(0)}';
  document.head.appendChild(st);
  var d=document.createElement('div');
  d.className='qr-sec';
  d.id='bksec';
  d.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">النسخ الاحتياطي</h2></div>'
  +'<p class="qr-note">كل حاجة بتحفظها هنا — المفضلة، القوائم، تثبيت القرّاء، خطة الختمة وتقدمها، آخر مكان وقفت عنده، والإعدادات — متسجلة على جهازك بس. اعمل نسخة واحتفظ بيها برا الموبايل، وارجّعها على أي جهاز تاني في خطوة واحدة. مفيش حسابات ولا تسجيل دخول.</p>'
  +'<div class="qr-actions"><button type="button" class="qr-chip qr-go" id="bkdl">تحميل ملف النسخة</button><button type="button" class="qr-chip" id="bkcopy">نسخ الكود</button></div>'
  +'<textarea id="bkcode" readonly hidden aria-label="كود النسخة الاحتياطية"></textarea>'
  +'<div class="qr-row-h qr-h2b"><h2 class="qr-h2">استرجاع نسخة</h2></div>'
  +'<p class="qr-note">عندك كود أو ملف نسخة قديم؟ الصق الكود هنا أو اختار الملف، والتطبيق هيرجّع كل حاجة زي ما كانت.</p>'
  +'<textarea id="bkpaste" placeholder="الصق كود النسخة هنا…" aria-label="لصق كود النسخة"></textarea>'
  +'<div class="qr-actions"><button type="button" class="qr-chip qr-go" id="bkgo">استرجاع من الكود</button><button type="button" class="qr-chip" id="bkpick">اختيار ملف النسخة</button></div>'
  +'<input type="file" id="bkfile" accept=".json,application/json,text/plain" hidden>';
  host.insertBefore(d,host.firstChild);
  var cf=document.createElement('div');
  cf.id='bkconfirm';cf.hidden=true;
  cf.innerHTML='<div class="bksheet"><div class="bkt">تأكيد الاسترجاع</div><p id="bkmsg"></p><div class="qr-actions"><button type="button" class="qr-chip qr-go" id="bkyes">استرجاع</button><button type="button" class="qr-chip" id="bkno">إلغاء</button></div></div>';
  document.body.appendChild(cf);
  var ts=document.createElement('div');ts.id='bktoast';ts.setAttribute('role','status');document.body.appendChild(ts);
  $('bkdl').onclick=download;
  $('bkcopy').onclick=function(){var b=$('bkcode');b.hidden=false;showCode()};
  $('bkgo').onclick=function(){startRestore($('bkpaste').value)};
  $('bkpick').onclick=pickFile;
  $('bkfile').addEventListener('change',onFile);
}
var tries=0;
function boot(){if(build.done)return;var h=$('morebody');if(h){build();build.done=true}else if(tries++<40)setTimeout(boot,250)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setTimeout(boot,600);setTimeout(boot,1800);
})();
