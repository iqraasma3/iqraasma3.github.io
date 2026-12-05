(function(){
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,MR=window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia;
function norm(w){return w.replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه').replace(/[^\u0621-\u064A0-9]/g,'')}
function words(t){return t.split(/\s+/).filter(Boolean)}
function toAr(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function esc(s){return s.replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function same(a,b){if(a===b)return true;if(a.length>3&&b.length>3){return lev(a,b)<=1}return false}
function lev(a,b){var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){var prev=p[0];p[0]=i;for(j=1;j<=b.length;j++){var t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}return p[b.length]}
/* word-level edit-distance alignment; returns matched flags for ayah words */
function align(ayah,heard){var A=ayah.map(norm),H=heard.map(norm).filter(Boolean),n=A.length,m=H.length,D=[],i,j;
 for(i=0;i<=n;i++){D[i]=[];for(j=0;j<=m;j++)D[i][j]=i===0?j:j===0?i:0}
 for(i=1;i<=n;i++)for(j=1;j<=m;j++)D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(same(A[i-1],H[j-1])?0:1));
 var ok=new Array(n).fill(false);i=n;j=m;
 while(i>0&&j>0){if(same(A[i-1],H[j-1])&&D[i][j]===D[i-1][j-1]){ok[i-1]=true;i--;j--}else if(D[i][j]===D[i-1][j-1]+1){i--;j--}else if(D[i][j]===D[i-1][j]+1)i--;else j--}
 return ok}
function css(){if(document.getElementById('mqcss'))return;var s=document.createElement('style');s.id='mqcss';s.textContent='.mq-p{margin:10px 0;padding:12px;border:1px solid var(--ds-hairline,#ccc);border-radius:14px;background:var(--qr-card,#fff);direction:rtl;text-align:right}.mq-p h4{margin:0 0 8px}.mq-w{font-size:1.35em;line-height:2.2;margin:8px 0}.mq-w span{padding:1px 6px;border-radius:8px;margin:0 2px;display:inline-block}.mq-ok{background:#d7f2de;color:#14532d}.mq-no{background:#fbd5d5;color:#7f1d1d}html[data-theme=dark] .mq-ok{background:#1f5a38;color:#e6ffee}html[data-theme=dark] .mq-no{background:#6b2226;color:#ffeaea}.mq-acc{font-weight:700;font-size:1.1em}.mq-p audio{width:100%;margin:6px 0}.mq-i{color:var(--ds-ink-2,#666);margin:6px 0}.mq-warn{background:#fff4d6;color:#6a4b00;padding:8px;border-radius:10px;margin:6px 0}html[data-theme=dark] .mq-warn{background:#4a3b12;color:#ffe9a8}';document.head.appendChild(s)}
var cur=null;
function endWatch(s){try{clearInterval(s.iv)}catch(e){}try{s.ac&&s.ac.close()}catch(e){}s.ac=null}
function stopAll(){if(cur){cur.stopping=1;endWatch(cur);try{cur.rec&&cur.rec.stop()}catch(e){}try{cur.mr&&cur.mr.state!=='inactive'&&cur.mr.stop()}catch(e){}try{cur.stream&&cur.stream.getTracks().forEach(function(t){t.stop()})}catch(e){}cur=null}}
function panel(art){var p=art.querySelector('.mq-p');if(!p){p=document.createElement('div');p.className='mq-p';p.setAttribute('dir','rtl');art.appendChild(p)}return p}
function getMode(){try{return sessionStorage.getItem('mqmode')}catch(e){return null}}
function setMode(m){try{if(m)sessionStorage.setItem('mqmode',m);else sessionStorage.removeItem('mqmode')}catch(e){}}
function notice(art,btn){css();var p=panel(art);
 p.innerHTML='<h4>قبل ما تبدأ: خصوصية الصوت</h4><p>التعرّف على الصوت في المتصفح ممكن يرسل تسجيل تلاوتك إلى خدمة الشركة اللي صنعت المتصفح عشان تحوّله لنص. خيار التسجيل والاستماع بيفضل على جهازك بس.</p><div class="qr-actions"><button type="button" class="qr-chip qr-go" data-mqc="go">متابعة</button><button type="button" class="qr-chip" data-mqc="rec">تسجيل واستماع فقط (على جهازي)</button><button type="button" class="qr-chip" data-mqc="no">إلغاء</button></div><p class="qr-note">اختيارك بيتحفظ لحد ما تقفل المتصفح. تقدر تغيّره من نفس اللوحة.</p>';
 p.dataset.pend='1'}
function begin(art,btn){css();var p=panel(art);
 if(cur){var same_=cur.art===art;stopAll();resetBtns();if(same_)return}
 var mode=SR?getMode():'rec';
 if(!mode){notice(art,btn);return}
 run(art,btn,SR&&mode==='sr')}
var SIL=6000;
/* وقف تلقائي بعد ٦ ثواني سكوت: ما بيبدأ العدّ غير بعد ما الشخص يبدأ يتكلم */
function watch(st,p,stopFn){st.lastVoice=0;st.voiced=false;var ac=null,an=null,buf=null,floor=0,fr=0;
 st.heard=function(){st.lastVoice=Date.now();st.voiced=true};
 try{var AC=window.AudioContext||window.webkitAudioContext;if(AC&&st.stream){ac=new AC();if(ac.resume)ac.resume();var src=ac.createMediaStreamSource(st.stream);an=ac.createAnalyser();an.fftSize=1024;src.connect(an);buf=new Float32Array(an.fftSize);st.ac=ac}}catch(e){an=null}
 st.iv=setInterval(function(){if(cur!==st){endWatch(st);return}
  if(an){an.getFloatTimeDomainData(buf);var s=0,i;for(i=0;i<buf.length;i++)s+=buf[i]*buf[i];var rms=Math.sqrt(s/buf.length);fr++;
   if(fr<=5){floor=Math.min(0.04,Math.max(floor,rms))}else if(rms>Math.max(0.015,floor*2.5))st.heard()}
  var m=p.querySelector('#mqsil');if(!m)return;
  if(!st.voiced){m.textContent='مستني تبدأ كلامك...';return}
  var sil=Date.now()-st.lastVoice;
  if(sil>=SIL){endWatch(st);m.textContent='سكتّ ٦ ثواني، خلّصنا التسميع.';st.stopping=1;stopFn();return}
  m.textContent=sil>=2000?'سكوت '+toAr(Math.floor(sil/1000))+' ث، هيقف بعد '+toAr(Math.ceil((SIL-sil)/1000))+' ث':'بنسمعك...'},100)}
function run(art,btn,useSR){var p=panel(art);delete p.dataset.pend;
 var text=art.querySelector('.qr-ay-t').firstChild.textContent.trim(),aw=words(text),num=art.dataset.n;
 var st={art:art,btn:btn,transcript:'',chunks:[]};cur=st;btn.setAttribute('aria-pressed','true');btn.textContent='■ إيقاف';
 p.innerHTML='<h4>المقرئ الذكي · آية '+toAr(num)+'</h4><div class="mq-i" id="mqs">جاري تجهيز الميكروفون...</div><div class="mq-i" id="mqsil" role="status" aria-live="polite" style="font-weight:700"></div><div id="mqr"></div><p class="qr-note">ملحوظة: التعرّف على الصوت تقريبي وممكن يغلط، خصوصاً مع التشكيل واللهجات. استخدمه كمساعد مش كحكم نهائي.</p>'+(SR?'<p class="qr-note"><button type="button" class="qr-chip" data-mqc="reopen">خصوصية الصوت وتغيير الاختيار</button></p>':'');
 var status=p.querySelector('#mqs'),out=p.querySelector('#mqr');
 if(!SR)status.outerHTML='<div class="mq-warn">التعرّف على الصوت مش متاح في المتصفح ده (بعض متصفحات الأندرويد المدمجة). تقدر تسجّل صوتك وتسمعه جنب القارئ.</div>';
 function fin(){endWatch(st);var sl=p.querySelector('#mqsil');if(sl)sl.textContent='';btn.setAttribute('aria-pressed','false');btn.innerHTML=MICJS;if(cur===st)cur=null;
  var t=st.transcript.trim();
  var h='';
  if(useSR){if(t){var ok=align(aw,words(t)),g=ok.filter(Boolean).length,miss=aw.filter(function(_,i){return !ok[i]});
   h+='<div class="mq-acc">الدقة: '+toAr(Math.round(g*100/aw.length))+'٪ ('+toAr(g)+' من '+toAr(aw.length)+' كلمة)</div><div class="mq-w">'+aw.map(function(w,i){return '<span class="'+(ok[i]?'mq-ok':'mq-no')+'">'+esc(w)+'</span>'}).join(' ')+'</div>';
   h+=miss.length?'<div>الكلمات الناقصة بالترتيب: '+miss.map(function(w){return esc(w)}).join(' ، ')+'</div>':'<div>ما شاء الله، كل الكلمات اتطابقت.</div>';
   h+='<div class="mq-i">سمعنا: '+esc(t)+'</div>'}else h+='<div class="mq-warn">ما سمعتش كلام واضح. جرّب تاني وقرّب من الميكروفون.</div>'}
  out.innerHTML=h;var s=p.querySelector('#mqs');if(s&&useSR)s.remove();
  setTimeout(function(){if(st.chunks.length){var u=URL.createObjectURL(new Blob(st.chunks,{type:st.mime||'audio/webm'}));out.insertAdjacentHTML('beforeend','<div class="mq-i">تسجيلك:</div><audio controls src="'+u+'"></audio><button type="button" class="qr-chip" data-mqref="'+num+'">▶ استمع للقارئ</button>')}else if(!MR)out.insertAdjacentHTML('beforeend','<div class="mq-warn">التسجيل الصوتي مش متاح في المتصفح ده.</div>');out.insertAdjacentHTML('beforeend','')},250)}
 var started=0,finished=0;function done(){if(finished)return;finished=1;fin()}
 function startRec(stream){
  if(stream&&window.MediaRecorder){try{var mr=new MediaRecorder(stream);st.mr=mr;st.mime=mr.mimeType;mr.ondataavailable=function(e){if(e.data&&e.data.size)st.chunks.push(e.data)};mr.onstop=function(){stream.getTracks().forEach(function(t){t.stop()});if(!useSR)done()};mr.start()}catch(e){}}
  if(useSR){var r=new SR();st.rec=r;r.lang='ar-SA';r.continuous=true;r.interimResults=true;st.base='';
   r.onresult=function(e){var s=st.base||'';for(var i=0;i<e.results.length;i++)s+=e.results[i][0].transcript+' ';st.transcript=s;if(st.heard)st.heard();var m=p.querySelector('#mqs');if(m)m.textContent='سمعنا: '+s};
   r.onerror=function(e){if(e.error!=='no-speech'&&e.error!=='aborted')st.noRestart=1;var m=p.querySelector('#mqs');if(m)m.textContent=e.error==='not-allowed'||e.error==='service-not-allowed'?'مش مسموح باستخدام الميكروفون أو التعرّف على الصوت.':e.error==='no-speech'?'ما سمعتش صوت.':'حصل خطأ في التعرّف على الصوت ('+e.error+').'};
   r.onend=function(){if(!st.stopping&&!st.noRestart&&cur===st){st.base=st.transcript;setTimeout(function(){if(cur!==st||st.stopping)return;try{r.start()}catch(x){st.noRestart=1;endWatch(st);try{if(st.mr&&st.mr.state!=='inactive')st.mr.stop();else done()}catch(y){done()}}},150);return}if(st.mr&&st.mr.state!=='inactive')try{st.mr.stop()}catch(e){}else if(stream)stream.getTracks().forEach(function(t){t.stop()});done()};
   try{r.start();var m=p.querySelector('#mqs');if(m)m.textContent='اتفضل اتلُ الآية... 🎙 (بيقف لوحده لو سكتّ ٦ ثواني)';watch(st,p,function(){try{r.stop()}catch(e){}})}catch(e){done()}}
  else{var m2=p.querySelector('#mqs');if(m2)m2.textContent='بيسجّل... بيقف لوحده لو سكتّ ٦ ثواني، أو اضغط إيقاف.';watch(st,p,function(){try{if(st.mr&&st.mr.state!=='inactive')st.mr.stop();else done()}catch(e){done()}})}}
 st.stream=null;
 if(MR){navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){if(cur!==st){s.getTracks().forEach(function(t){t.stop()});return}st.stream=s;startRec(s)}).catch(function(){var m=p.querySelector('#mqs');if(m)m.textContent='مش مسموح باستخدام الميكروفون. فعّل الإذن من إعدادات المتصفح.';btn.setAttribute('aria-pressed','false');btn.innerHTML=MICJS;cur=null})}
 else if(useSR)startRec(null);
 else{var m3=p.querySelector('#mqs');if(m3)m3.textContent='التسجيل الصوتي مش متاح في المتصفح ده.';btn.setAttribute('aria-pressed','false');btn.innerHTML=MICJS;cur=null}}
var MICJS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3.2" width="6" height="10.4" rx="3"/><path d="M5.4 11.4a6.6 6.6 0 0013.2 0"/><path d="M12 18v3"/></svg>';
function resetBtns(){[].forEach.call(document.querySelectorAll('[data-mic]'),function(b){b.setAttribute('aria-pressed','false');b.innerHTML=MICJS})}
document.addEventListener('click',function(e){var r=e.target.closest('[data-mqref]');if(r){var a=r.closest('.qr-ay'),b=a&&a.querySelector('[data-ap]');if(b)b.click();return}
 var c=e.target.closest('[data-mqc]');if(c){var ca=c.closest('.qr-ay');if(!ca)return;var cb=ca.querySelector('[data-mic]'),v=c.dataset.mqc,cp=panel(ca);
  if(v==='reopen'){if(cur&&cur.art===ca){stopAll();resetBtns()}setMode(null);notice(ca,cb)}
  else if(v==='no'){cp.innerHTML='<div class="mq-i">تم الإلغاء. مفيش حاجة اشتغلت، والميكروفون ما اتفتحش.</div>';delete cp.dataset.pend;setMode(null)}
  else{setMode(v==='go'?'sr':'rec');if(cb)run(ca,cb,SR&&v==='go')}
  return}
 var b2=e.target.closest('[data-mic]');if(!b2)return;e.preventDefault();var art=b2.closest('.qr-ay');if(art)begin(art,b2)});
function inject(){[].forEach.call(document.querySelectorAll('.qr-ay .qr-ay-b'),function(bar){if(bar.querySelector('[data-mic]'))return;var b=document.createElement('button');b.type='button';b.className='qr-mini qr-ico';b.dataset.mic='1';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','سمّع');b.innerHTML=MICJS;b.title='سمّع: اتلُ الآية ويقيس حفظك';bar.appendChild(b)})}
var rdr=document.getElementById('reader');if(rdr){new MutationObserver(inject).observe(rdr,{childList:true,subtree:true});inject()}
window.qrAlign=align;window.qrNorm=norm;
})();
