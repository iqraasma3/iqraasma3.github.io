/* مشاركة الآية كفيديو ستوري عمودي بصوت القارئ */
(function(){
var W=1080,H=1920;
var FONT='"Amiri Quran","Amiri","Scheherazade New","Noto Naskh Arabic","Traditional Arabic",serif';
var UI='system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif';
var STY=window.qrShareStyles||[{id:'grad',name:'متدرّج',g:['#1f6b58','#0b2c26'],ink:'#ffffff',acc:'#e3c46f',sub:'#a9c4ba',frame:'#e3c46f'}];
var ARD='٠١٢٣٤٥٦٧٨٩';
function ar(n){return String(n).replace(/\d/g,function(d){return ARD[+d]})}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

var modal=null,cv=null,ctx=null,info=null,st=STY[1]||STY[0],reciter=null,lines=null,fsz=60,state=0,raf=0,mr=null,chunks=[],resultUrl=null,resultMime='',audioEl=null,ac=null,MAXDUR=60;

function folders(){
  try{ if(typeof AR!=='undefined'&&AR&&AR.length)return AR }catch(e){}
  return [['alafasy','مشاريع العفاسي','Alafasy_128kbps'],['husary','محمود خليل الحصري','Husary_128kbps'],['abdulbasit','عبد الباسط عبد الصمد','Abdul_Basit_Murattal_192kbps']];
}
function curFolder(){return (reciter||folders()[0])[2]}
function ayahUrl(s,n){var f=curFolder();return 'https://everyayah.com/data/'+f+'/'+('00'+s).slice(-3)+('00'+n).slice(-3)+'.mp3'}

/* ---------- رسم الإطار ---------- */
function wrap(c,txt,maxW){var ws=String(txt).split(/\s+/),out=[],l='';ws.forEach(function(w){var t=l?l+' '+w:w;if(c.measureText(t).width>maxW&&l){out.push(l);l=w}else l=t});if(l)out.push(l);return out}
function layout(){
  if(!ctx||!info)return;
  var aw=W-230,ah=H-700,best=null,i;
  /* الأفضل: سطر واحد لو النص قصير */
  for(i=120;i>=40;i-=2){
    ctx.font=i+'px '+FONT;
    if(ctx.measureText(info.text).width<=aw){best={size:i,lines:[info.text]};break}
  }
  if(!best){
    for(i=120;i>=34;i-=2){
      ctx.font=i+'px '+FONT;
      var L=wrap(ctx,info.text,aw);
      if(L.length*i*1.9<=ah){best={size:i,lines:L};break}
    }
  }
  if(!best){ctx.font='34px '+FONT;best={size:34,lines:wrap(ctx,info.text,aw)}}
  fsz=best.size;lines=best.lines;
}
function draw(progress,fade){
  if(!ctx||!info)return;
  var x=ctx;
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.direction='rtl';x.textAlign='center';x.textBaseline='alphabetic';
  if(st.g){var g=x.createLinearGradient(0,0,W*0.4,H);g.addColorStop(0,st.g[0]);g.addColorStop(1,st.g[1]);x.fillStyle=g}else x.fillStyle=st.bg||'#0b1f1a';
  x.fillRect(0,0,W,H);
  if(st.stars){x.save();x.fillStyle=st.frame;for(var si=0;si<120;si++){var sx=(si*271+37)%W,sy=(si*457+91)%H,sr=1+(si%3);x.globalAlpha=.15+.5*(((si*37)%100)/100);x.beginPath();x.arc(sx,sy,sr,0,7);x.fill()}x.restore()}
  if(st.pat){x.save();x.strokeStyle=st.frame;x.globalAlpha=.07;x.lineWidth=2;for(var j=0;j*150<H+150;j++)for(var i=0;i*150<W+150;i++){var cx2=i*150+(j%2?75:0),cy2=j*150;x.beginPath();x.arc(cx2,cy2,40,0,7);x.stroke()}x.restore()}
  if(st.mosque){x.save();x.fillStyle='rgba(8,14,26,.45)';var by=H-120;x.fillRect(0,by,W,H-by);var dm=function(cx,rad){x.beginPath();x.arc(cx,by,rad,Math.PI,0);x.fill()};dm(280,40);dm(540,54);dm(800,36);x.restore()}
  /* إطار زخرفي */
  x.strokeStyle=st.frame;x.globalAlpha=.75;x.lineWidth=4;x.strokeRect(46,46,W-92,H-92);x.lineWidth=1.5;x.strokeRect(66,66,W-132,H-132);x.globalAlpha=1;
  /* توهّج خفيف خلف النص */
  var rg=x.createRadialGradient(W/2,H*0.5,80,W/2,H*0.5,520);
  rg.addColorStop(0,'rgba(255,255,255,'+(0.05+0.03*Math.sin(progress*Math.PI*2))+')');rg.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=rg;x.fillRect(0,0,W,H);
  /* الهيدر */
  x.fillStyle=st.acc;x.globalAlpha=.9*fade;x.font='600 34px '+UI;x.direction='ltr';x.fillText('اسمع القرآن',W/2,150);x.direction='rtl';
  x.globalAlpha=.55*fade;x.font='28px '+FONT;x.fillText('iqraasma3.github.io',W/2,196);x.globalAlpha=1;
  /* الآية */
  x.globalAlpha=fade;x.fillStyle=st.ink;x.font=fsz+'px '+FONT;
  var lh=fsz*1.9,total=lines.length*lh,top=H*0.46-total/2+lh*0.62;
  for(var i=0;i<lines.length;i++)x.fillText(lines[i],W/2,top+i*lh);
  x.globalAlpha=1;
  /* اسم السورة ورقم الآية */
  x.fillStyle=st.acc;x.globalAlpha=fade;x.font='46px '+FONT;
  x.fillText('﴿ سورة '+info.name+' · آية '+ar(info.n)+' ﴾',W/2,H-300);
  x.globalAlpha=1;
  /* شريط التقدم */
  var bw=W-260,bx=(W-bw)/2,byy=H-190;
  x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.roundRect?x.roundRect(bx,byy,bw,10,5):x.rect(bx,byy,bw,10);x.fill();
  x.fillStyle=st.acc;x.beginPath();var w2=Math.max(0,Math.min(1,progress))*bw;x.roundRect?x.roundRect(bx,byy,w2,10,5):x.rect(bx,byy,w2,10);x.fill();
  /* توقيع */
  x.fillStyle=st.sub;x.globalAlpha=.85;x.font='26px '+UI;x.direction='ltr';x.fillText('iqraasma3 · اسمع القرآن',W/2,H-130);x.direction='rtl';x.globalAlpha=1;
}
function preview(){
  layout();draw(0,1);
}

/* ---------- الواجهة ---------- */
function css(){
  if(document.getElementById('stycss'))return;
  var s=document.createElement('style');s.id='stycss';
  s.textContent='.st-m{position:fixed;inset:0;z-index:9999;background:rgba(4,8,14,.86);display:flex;align-items:center;justify-content:center;padding:10px}'+
  '.st-m[hidden]{display:none}.st-b{background:var(--qr-card,#121a24);color:inherit;border-radius:18px;padding:14px;width:100%;max-width:460px;max-height:100%;overflow:auto}'+
  '.st-b canvas,.st-b video{width:100%;max-height:46vh;object-fit:contain;border-radius:12px;display:block;margin:0 auto 8px;background:#000}'+
  '.st-r{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}.st-r button[aria-pressed=true]{outline:2px solid var(--qr-green,#1f5b4d);font-weight:700}'+
  '.st-h{font-size:15px;font-weight:700;text-align:center;margin:0 0 8px}.st-sel{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:6px 0}'+
  '.st-bar{height:8px;border-radius:99px;background:rgba(140,160,190,.25);overflow:hidden;margin:8px 0}.st-bar i{display:block;height:100%;width:0;background:var(--qr-green,#1f5b4d);transition:width .2s}';
  document.head.appendChild(s);
}
function open(i){
  if(!i||!i.text){return}
  info=i;css();
  if(!modal){
    modal=document.createElement('div');modal.className='st-m';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
    modal.innerHTML='<div class="st-b"><p class="st-h">فيديو ستوري للآية</p><canvas width="1080" height="1920"></canvas>'+
      '<div class="st-sel"><label class="qr-lab">القارئ<select class="qr-sel" id="strecc"></select></label></div>'+
      '<div class="st-r" id="ststy"></div>'+
      '<div class="st-bar"><i id="stprog"></i></div>'+
      '<div class="st-r"><button type="button" class="qr-chip qr-go" id="stgo">اصنع الفيديو</button><button type="button" class="qr-chip" id="stx">إغلاق</button></div>'+
      '<div class="st-r" id="stout" hidden><button type="button" class="qr-chip qr-go" id="stdl">تحميل الفيديو</button><button type="button" class="qr-chip qr-go" id="stsh">مشاركة</button></div>'+
      '<p class="qr-note" id="stmsg" style="margin:6px 0 0"></p></div>';
    document.body.appendChild(modal);
    cv=modal.querySelector('canvas');ctx=cv.getContext('2d');
    var rs=modal.querySelector('#strecc');
    rs.innerHTML=folders().map(function(f){return '<option value="'+esc(f[2])+'">'+esc(f[1])+'</option>'}).join('');
    rs.value=curFolder();
    rs.addEventListener('change',function(){reciter=folders().filter(function(f){return f[2]===rs.value})[0]||null});
    var stb=modal.querySelector('#ststy');
    STY.forEach(function(s){var b=document.createElement('button');b.type='button';b.className='qr-chip';b.textContent=s.name;b.dataset.id=s.id;b.setAttribute('aria-pressed',s===st);stb.appendChild(b)});
    stb.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;st=STY.filter(function(x){return x.id===b.dataset.id})[0];[].forEach.call(stb.children,function(c){c.setAttribute('aria-pressed',c===b)});var ov=modal.querySelector('video');if(ov){ov.remove();cv.style.display='';modal.querySelector('#stout').hidden=true;msg('')}if(state===0)preview()});
    modal.querySelector('#stx').onclick=function(){if(state===2)stopRec();modal.hidden=true};
    modal.querySelector('#stgo').onclick=make;
    modal.querySelector('#stdl').onclick=download;
    modal.querySelector('#stsh').onclick=share;
    modal.addEventListener('click',function(e){if(e.target===modal)modal.hidden=true});
    addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden){if(state===2)stopRec();modal.hidden=true}});
  }
  reciter=null;
  modal.querySelector('#strecc').value=curFolder();
  modal.querySelector('#stmsg').textContent='';
  modal.querySelector('#stout').hidden=true;
  modal.querySelector('#stgo').disabled=false;
  modal.querySelector('#stgo').textContent='اصنع الفيديو';
  modal.querySelector('#stprog').style.width='0';
  modal.hidden=false;
  preview();
}

/* ---------- التسجيل ---------- */
function pickMime(){
  var cands=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  if(!window.MediaRecorder)return '';
  for(var i=0;i<cands.length;i++){try{if(MediaRecorder.isTypeSupported(cands[i]))return cands[i]}catch(e){}}
  return '';
}
function msg(t){var m=modal&&modal.querySelector('#stmsg');if(m)m.textContent=t||''}
function make(){
  if(state===2){stopRec();return}
  var mime=pickMime();
  if(!mime){msg('المتصفح ده مش بيدعم تسجيل الفيديو. افتح الموقع في كروم على الكمبيوتر أو الموبايل وجرّب.');return}
  var cs=cv.captureStream&&cv.captureStream(30);
  if(!cs){msg('المتصفح ده مش بيدعم تسجيل الفيديو من الصفحة.');return}
  try{var auds=document.querySelectorAll('audio');for(var ai=0;ai<auds.length;ai++)auds[ai].pause()}catch(e){}
  msg('جاري تحضير الصوت…');
  var go=modal.querySelector('#stgo');go.disabled=true;
  audioEl=document.createElement('audio');audioEl.crossOrigin='anonymous';audioEl.preload='auto';audioEl.src=ayahUrl(info.s,info.n);
  var fail=function(){msg('تعذّر تحميل صوت الآية. اتأكد من الاتصال وجرّب تاني.');go.disabled=false;state=0};
  audioEl.onerror=fail;
  var ready=function(){
    var dur=isFinite(audioEl.duration)&&audioEl.duration>0?audioEl.duration:6;
    var cap=Math.min(dur+0.35,MAXDUR);
    var AC=window.AudioContext||window.webkitAudioContext;
    var stream=cs;
    if(AC){
      try{
        ac=ac||new AC();
        if(ac.state==='suspended')ac.resume();
        var src=ac.createMediaElementSource(audioEl);
        var dest=ac.createMediaStreamDestination();
        var gain=ac.createGain();gain.gain.value=1;
        src.connect(gain);gain.connect(dest);gain.connect(ac.destination);
        dest.stream.getAudioTracks().forEach(function(t){stream.addTrack(t)});
      }catch(e){}
    }
    try{mr=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3000000,audioBitsPerSecond:128000})}catch(e){mr=null}
    if(!mr){msg('تعذّر بدء التسجيل في المتصفح ده.');go.disabled=false;state=0;return}
    chunks=[];resultUrl=null;resultMime=mime;
    mr.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
    mr.onstop=finish;
    var t0=performance.now();
    state=2;go.disabled=false;go.textContent='إيقاف التسجيل';
    modal.querySelector('#stout').hidden=true;
    mr.start(200);
    var play=audioEl.play();
    if(play&&play.catch)play.catch(function(){msg('المتصفح منع تشغيل الصوت. دوس «اصنع الفيديو» تاني.')});
    var tick=function(){
      var el=(performance.now()-t0)/1000;
      var pr=Math.min(1,el/cap);
      draw(pr,Math.min(1,el/0.7));
      modal.querySelector('#stprog').style.width=(pr*100).toFixed(0)+'%';
      msg('بنسجّل الفيديو… '+Math.round(pr*100)+'%');
      if(el>=cap){stopRec();return}
      raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);
    if(dur+0.35>MAXDUR)msg('الآية أطول من '+MAXDUR+' ثانية، فالفيديو هيتقصّر عند '+MAXDUR+' ثانية.');
  };
  if(audioEl.readyState>=1){ready()}else{audioEl.onloadedmetadata=ready;audioEl.load()}
}
function stopRec(){
  cancelAnimationFrame(raf);raf=0;
  try{if(audioEl)audioEl.pause()}catch(e){}
  try{if(mr&&mr.state!=='inactive')mr.stop()}catch(e){}
  state=3;
}
function finish(){
  state=4;
  var go=modal.querySelector('#stgo');if(go){go.disabled=false;go.textContent='اصنع الفيديو تاني'}
  if(!chunks.length){msg('التسجيل فشل. جرّب تاني.');return}
  var type=resultMime.split(';')[0];
  var blob=new Blob(chunks,{type:type});
  if(resultUrl)URL.revokeObjectURL(resultUrl);
  resultUrl=URL.createObjectURL(blob);
  var old=modal.querySelector('video');if(old)old.remove();
  var v=document.createElement('video');v.src=resultUrl;v.controls=true;v.playsInline=true;v.preload='metadata';
  cv.parentNode.insertBefore(v,cv.nextSibling);
  cv.style.display='none';
  modal.querySelector('#stout').hidden=false;
  var ext=type.indexOf('mp4')>-1?'mp4':'webm';
  msg((ext==='mp4'?'الفيديو جاهز (MP4) — جاهز للواتساب والستوري.':'الفيديو جاهز (WebM). لو الواتساب رفضه، حوّله من أي تطبيق تحويل أو جرّب من كروم على الكمبيوتر.')+' الحجم: '+(blob.size/1048576).toFixed(1)+' ميجا');
  modal._blob=blob;modal._ext=ext;
  state=0;
}
function fname(){return 'ayah-'+info.s+'-'+info.n+'.'+(modal._ext||'mp4')}
function download(){
  if(!resultUrl)return;
  var a=document.createElement('a');a.href=resultUrl;a.download=fname();document.body.appendChild(a);a.click();a.remove();
}
function share(){
  if(!modal._blob)return;
  var f=null;try{f=new File([modal._blob],fname(),{type:modal._blob.type})}catch(e){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){
    navigator.share({files:[f],title:'اسمع القرآن',text:'سورة '+info.name+' · آية '+info.n}).catch(function(e){if(!e||e.name!=='AbortError')download()});
  }else{download();msg('المتصفح ده مش بيدعم المشاركة المباشرة، فالفيديو اتحمّل في التليفون.')}
}
window.qrStoryVideo=open;

/* زر الفيديو في أدوات الآية داخل صفحة القراءة */
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-vid]');if(!b)return;
  e.preventDefault();e.stopPropagation();
  var a=b.closest('.qr-ay');if(!a)return;
  var tEl=a.querySelector('.qr-ay-t');
  var txt=tEl?(tEl.firstChild?tEl.firstChild.textContent:'').trim():'';
  open({s:+b.dataset.s,n:+b.dataset.vid,name:b.dataset.name,text:txt});
},true);

/* إضافة زر الفيديو لأدوات كل آية داخل صفحة القراءة */
var FILM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.4" y="5.6" width="12.2" height="12.8" rx="2.4"/><path d="M15.6 10.4l5-2.9v9l-5-2.9z"/></svg>';
function addFilmBtns(){
  var rows=document.querySelectorAll('#reader .qr-ay-b');
  for(var i=0;i<rows.length;i++){
    var row=rows[i];
    if(row.querySelector('[data-vid]'))continue;
    var img=row.querySelector('[data-img]');if(!img)continue;
    var b=document.createElement('button');
    b.type='button';b.className='qr-mini qr-ico';
    b.setAttribute('data-vid',img.getAttribute('data-img'));
    b.setAttribute('data-s',img.getAttribute('data-s'));
    b.setAttribute('data-name',img.getAttribute('data-name'));
    b.setAttribute('aria-label','فيديو ستوري');b.title='فيديو ستوري';b.innerHTML=FILM;
    row.appendChild(b);
  }
}
(function(){
  var r=document.getElementById('reader');if(!r)return;
  try{new MutationObserver(addFilmBtns).observe(r,{childList:true,subtree:true})}catch(e){}
  addFilmBtns();
})();
})();
