(function(){
const R=window.RECITERS,S=window.SURAHS,$=id=>document.getElementById(id);
const pad=n=>String(n).padStart(3,'0'),ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
const url=(r,s)=>r.server+pad(s)+'.mp3';
const fmt=t=>{if(!isFinite(t))return'٠٠:٠٠';const m=Math.floor(t/60),s=Math.floor(t%60);return ar(String(m).padStart(2,'0'))+':'+ar(String(s).padStart(2,'0'))};
const norm=s=>s.replace(/[\u064B-\u0652\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/^ال/,'').trim();
const init=n=>n.replace(/^(الشيخ|عبد)\s*/,'').trim().charAt(0);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let repN=+store.get('quran-repeat.v1',0)||0,repLeft=0;let rq='',rlimit=24,favs=store.get('quran-favs.v1',[]),resume=store.get('quran-resume.v1',null),reciterId=(resume&&resume.reciter)||'alafasy',onlyFav=false,cur=null,lastSave=0,pendingSeek=0;
const audio=$('audio');
const rec=id=>R.find(r=>r.id===id),sur=id=>S.find(s=>s.id===id);
$('sub').textContent=ar(114)+' سورة بأصوات '+ar(R.length)+' قارئ. اختار قارئ، وابدأ من أي سورة.';
function play(rid,s,at){const r=rec(rid);cur={reciter:rid,surah:s};repLeft=repN;pendingSeek=at||0;audio.src=url(r,s);audio.load();audio.play().catch(()=>{});renderPlayer();renderGrid();$('player').scrollIntoView({behavior:'smooth',block:'start'});$('resume').innerHTML=''}
function step(d){if(!cur)return;const ids=rec(cur.reciter).surahs,i=ids.indexOf(cur.surah)+d;if(i>=0&&i<ids.length)play(cur.reciter,ids[i])}
function renderPlayer(){if(!cur)return;const r=rec(cur.reciter),s=sur(cur.surah);
$('pbody').innerHTML=`<div class="qr-now"><span class="qr-avatar qr-avatar-lg">${init(r.name)}</span><div><div class="qr-now-name">سورة ${esc(s.name)}</div><div class="qr-now-rec">${esc(r.name)}</div></div></div>
<input class="qr-seek" id="seek" type="range" min="0" max="0" step="1" value="0" aria-label="موضع التشغيل"><div class="qr-times"><span id="tc">٠٠:٠٠</span><span id="td">٠٠:٠٠</span></div>
<div class="qr-ctrls"><button type="button" class="qr-btn" id="next" aria-label="السورة التالية">⏮</button><button type="button" class="qr-btn" id="back" aria-label="رجوع ١٥ ثانية">−١٥</button><button type="button" class="qr-btn qr-play" id="pp" aria-label="تشغيل"></button><button type="button" class="qr-btn" id="fwd" aria-label="تقديم ١٥ ثانية">+١٥</button><button type="button" class="qr-btn" id="prev" aria-label="السورة السابقة">⏭</button></div>
<div class="qr-rep"><label class="qr-lab">تكرار السورة<select class="qr-sel" id="rep" aria-label="عدد مرات تكرار السورة">${[[0,'بدون تكرار'],[1,'مرة إضافية (٢ مرات)'],[2,'مرتين إضافيتين (٣ مرات)'],[3,'٣ مرات إضافية'],[5,'٥ مرات إضافية'],[10,'١٠ مرات إضافية'],[-1,'عدد آخر…']].map(o=>`<option value="${o[0]}"${(o[0]===repN||(o[0]===-1&&![0,1,2,3,5,10].includes(repN)))?' selected':''}>${o[1]}</option>`).join('')}</select></label><input class="qr-num-in" id="repn" type="number" inputmode="numeric" min="1" max="99" value="${repN||5}" aria-label="عدد مرات التكرار" ${[0,1,2,3,5,10].includes(repN)?'hidden':''}><p class="qr-tstat" id="repst" aria-live="polite"></p></div>
<button type="button" class="qr-dl qr-dlb" id="dlp">⬇ تحميل السورة (MP3)</button><p class="qr-err" id="err" role="alert" hidden></p>`;
$('seek').oninput=e=>{audio.currentTime=+e.target.value};$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
$('back').onclick=()=>{audio.currentTime=Math.max(0,audio.currentTime-15)};$('fwd').onclick=()=>{audio.currentTime=Math.min(audio.duration||0,audio.currentTime+15)};
$('pp').onclick=toggle;$('dlp').onclick=()=>downloadSurah(cur.reciter,cur.surah);$('rep').onchange=e=>{const v=+e.target.value;if(v===-1){$('repn').hidden=false;setRep(+$('repn').value||1)}else{$('repn').hidden=true;setRep(v)}};$('repn').oninput=e=>{setRep(Math.max(1,Math.min(99,+e.target.value||1)))};updRep();mediaMeta();syncPP();if(audio.duration)onMeta()}
function toggle(){if(!cur)return;if(audio.paused)audio.play().catch(()=>{});else audio.pause()}
function syncPP(){const b=$('pp');if(b){b.textContent=audio.paused?'▶':'❚❚';b.setAttribute('aria-label',audio.paused?'تشغيل':'إيقاف مؤقت')}renderGrid()}
function onMeta(){const k=$('seek');if(!k)return;k.max=audio.duration||0;$('td').textContent=fmt(audio.duration);if(pendingSeek){audio.currentTime=pendingSeek;pendingSeek=0}}
audio.addEventListener('loadedmetadata',onMeta);
audio.addEventListener('timeupdate',()=>{const k=$('seek');if(!k)return;k.value=audio.currentTime;$('tc').textContent=fmt(audio.currentTime);if(cur&&audio.currentTime-lastSave>5){lastSave=audio.currentTime;store.set('quran-resume.v1',{reciter:cur.reciter,surah:cur.surah,time:Math.floor(audio.currentTime)})}});
audio.addEventListener('play',syncPP);audio.addEventListener('pause',syncPP);audio.addEventListener('ended',()=>{if(repLeft>0){repLeft--;audio.currentTime=0;audio.play().catch(()=>{});updRep();return}step(1)});
audio.addEventListener('error',()=>{const e=$('err');if(e){e.textContent='تعذّر تحميل الصوت. جرّب سورة أو قارئ تاني.';e.hidden=false}});
function renderResume(){const el=$('resume');if(!resume||cur){el.innerHTML='';return}const s=sur(resume.surah),r=rec(resume.reciter);if(!s||!r)return;
el.innerHTML=`<button type="button" class="qr-resume" id="rbtn"><span class="qr-resume-k">كمّل من حيث وقفت</span><span class="qr-resume-v">سورة ${esc(s.name)} · ${esc(r.name)} · ${fmt(resume.time)}</span></button>`;
$('rbtn').onclick=()=>{reciterId=resume.reciter;renderAll();play(resume.reciter,resume.surah,resume.time)}}
function renderReciters(){const q=norm(rq);let all=onlyFav?R.filter(r=>favs.includes(r.id)):R;if(q)all=all.filter(r=>norm(r.name).includes(q));let list=all.slice(0,rlimit);const cr=rec(reciterId);if(!q&&!onlyFav&&cr&&!list.includes(cr))list=[cr,...list];$('rnone').hidden=all.length>0||(onlyFav&&!q);const mb=$('more');mb.hidden=all.length<=rlimit;mb.textContent='عرض المزيد ('+ar(all.length-rlimit)+')';$('favbtn').textContent='♥ المفضلة '+ar(favs.length);$('favbtn').className='qr-chip'+(onlyFav?' is-on':'');$('favbtn').setAttribute('aria-pressed',onlyFav);$('favempty').hidden=!(onlyFav&&!q&&all.length===0);
$('reciters').innerHTML=list.map(r=>{const f=favs.includes(r.id);return`<div class="qr-rec${r.id===reciterId?' is-on':''}"><button type="button" class="qr-rec-main" data-r="${r.id}" aria-pressed="${r.id===reciterId}"><span class="qr-avatar">${init(r.name)}</span><span class="qr-rec-name">${esc(r.name)}</span></button><button type="button" class="qr-heart${f?' is-on':''}" data-f="${r.id}" aria-pressed="${f}" aria-label="مفضلة: ${esc(r.name)}">${f?'♥':'♡'}</button></div>`}).join('')}
function renderGrid(){const r=rec(reciterId),q=norm($('search').value);const list=S.filter(s=>r.surahs.includes(s.id)&&(!q||norm(s.name).includes(q)||String(s.id)===q||ar(s.id)===q));
$('surahTitle').textContent='سور '+r.name;$('count').textContent=ar(list.length)+' سورة';$('note').hidden=r.surahs.length>=114;$('note').textContent='المتاح لـ'+r.name+' '+ar(r.surahs.length)+' سورة بس في المصدر.';$('none').hidden=list.length>0;
$('grid').innerHTML=list.map(s=>{const on=cur&&cur.reciter===r.id&&cur.surah===s.id;return`<div class="qr-card${on?' is-on':''}" style="--qr-h:${(s.id*37)%360}"><button type="button" class="qr-card-main" data-s="${s.id}" aria-label="تشغيل سورة ${esc(s.name)}"><span class="qr-num">${ar(s.id)}</span><span class="qr-card-name">${esc(s.name)}</span><span class="qr-card-meta">${s.makki?'مكية':'مدنية'}</span><span class="qr-card-play">${on&&!audio.paused?'❚❚':'▶'}</span></button><button type="button" class="qr-card-read" data-rd="${s.id}" aria-label="قراءة وتفسير سورة ${esc(s.name)}">قراءة</button><a class="qr-card-dl" href="${url(r,s.id)}" data-dl="${s.id}" target="_blank" rel="noopener" download aria-label="تحميل سورة ${esc(s.name)} MP3">↓</a></div>`}).join('')}
function renderAll(){renderReciters();renderGrid();renderResume()}
$('reciters').addEventListener('click',e=>{const m=e.target.closest('[data-r]'),f=e.target.closest('[data-f]');if(m){reciterId=m.dataset.r;renderReciters();renderGrid()}else if(f){const id=f.dataset.f;favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];store.set('quran-favs.v1',favs);renderReciters()}});
$('grid').addEventListener('click',e=>{const d=e.target.closest('[data-dl]');if(d){e.preventDefault();e.stopPropagation();downloadSurah(reciterId,+d.dataset.dl);return}const b=e.target.closest('[data-s]');if(!b)return;const s=+b.dataset.s;if(cur&&cur.reciter===reciterId&&cur.surah===s)toggle();else play(reciterId,s)});
$('rsearch').oninput=e=>{rq=e.target.value;rlimit=24;renderReciters()};$('more').onclick=()=>{rlimit+=48;renderReciters()};
function applyTheme(t){document.documentElement.dataset.theme=t;const b=$('theme');b.textContent=t==='dark'?'☀':'☾';b.setAttribute('aria-label',t==='dark'?'الوضع النهاري':'الوضع الليلي');const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#10201b':'#1f5b4d'}
$('theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';store.set('quran-theme.v1',t);applyTheme(t)};applyTheme(document.documentElement.dataset.theme==='dark'?'dark':'light');
$('favbtn').onclick=()=>{onlyFav=!onlyFav;renderReciters()};$('search').oninput=renderGrid;

function setRep(v){repN=v;repLeft=v;store.set('quran-repeat.v1',v);updRep()}
function updRep(){const e=$('repst');if(!e)return;e.textContent=repN?(repLeft>0?'متبقي '+ar(repLeft)+' تكرار بعد هذه المرة':'التكرار: '+ar(repN)+' مرة إضافية'):''}
let toastT=0;function toast(m,keep){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);if(!keep)toastT=setTimeout(()=>{t.hidden=true},4000)}
const safeName=s=>s.replace(/[\\/:*?"<>|]/g,'').trim();
let dling=false;
async function downloadSurah(rid,s){if(dling){toast('فيه تحميل شغال دلوقتي، استنى لحد ما يخلص.');return}const r=rec(rid),su=sur(s),u=url(r,s),name=safeName('سورة '+su.name+' - '+r.name)+'.mp3';dling=true;toast('بدأ تحميل سورة '+su.name+'…',true);
try{const res=await fetch(u);if(!res.ok)throw new Error(res.status);const total=+res.headers.get('content-length')||0;let blob;
if(res.body&&res.body.getReader){const rd2=res.body.getReader(),parts=[];let got=0;for(;;){const x=await rd2.read();if(x.done)break;parts.push(x.value);got+=x.value.length;if(total)toast('جاري التحميل '+ar(Math.round(got/total*100))+'٪ · سورة '+su.name,true)}blob=new Blob(parts,{type:'audio/mpeg'})}else blob=await res.blob();
const o=URL.createObjectURL(blob),l=document.createElement('a');l.href=o;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(o),60000);toast('تم تحميل سورة '+su.name+' ✓ (شوفه في التحميلات)')}
catch(e){toast('تعذّر التحميل المباشر، هفتح الملف في صفحة جديدة وتقدر تحفظه من هناك.');window.open(u,'_blank','noopener')}
dling=false}
/* ===== التحكم من الإشعارات وشاشة القفل ===== */
const MS='mediaSession'in navigator;
function actAudio(){return(ap&&!ay.paused)||(ap&&!audio.src)?ay:audio}
function mediaMeta(){if(!MS||!cur)return;try{const r=rec(cur.reciter),s=sur(cur.surah);navigator.mediaSession.metadata=new MediaMetadata({title:'سورة '+s.name,artist:r.name,album:'اسمع القرآن'})}catch(e){}}
function mediaAyah(s,n){if(!MS)return;try{navigator.mediaSession.metadata=new MediaMetadata({title:'سورة '+sur(s).name+' - آية '+ar(n),artist:'اسمع القرآن',album:'القرآن الكريم'})}catch(e){}}
if(MS){const H=(a,f)=>{try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}};
H('play',()=>{actAudio().play().catch(()=>{})});H('pause',()=>{actAudio().pause()});
H('previoustrack',()=>{if(!ap)step(-1)});H('nexttrack',()=>{if(!ap)step(1)});
H('seekbackward',d=>{const t=actAudio();t.currentTime=Math.max(0,t.currentTime-((d&&d.seekOffset)||15))});
H('seekforward',d=>{const t=actAudio();t.currentTime=Math.min(t.duration||0,t.currentTime+((d&&d.seekOffset)||15))});
H('seekto',d=>{if(d&&d.seekTime!=null)actAudio().currentTime=d.seekTime});
let lp=0;audio.addEventListener('timeupdate',()=>{const n=Date.now();if(n-lp<1000||!audio.duration)return;lp=n;try{navigator.mediaSession.setPositionState({duration:audio.duration,position:Math.min(audio.currentTime,audio.duration),playbackRate:audio.playbackRate||1})}catch(e){}});
audio.addEventListener('play',()=>{navigator.mediaSession.playbackState='playing'});audio.addEventListener('pause',()=>{navigator.mediaSession.playbackState='paused'})}
/* ===== قراءة + تفسير + بحث بالكلمة + صوت الآية + وضع المعلم ===== */
const EV='https://everyayah.com/data/',API='https://api.alquran.cloud/v1/';
const AR=[['alafasy','مشاري العفاسي','Alafasy_128kbps'],['abdulbasit','عبد الباسط عبد الصمد','Abdul_Basit_Murattal_192kbps'],['husary','محمود خليل الحصري','Husary_128kbps'],['minshawi','محمد صديق المنشاوي','Minshawy_Murattal_128kbps'],['maher','ماهر المعيقلي','MaherAlMuaiqly128kbps'],['sudais','عبد الرحمن السديس','Abdurrahmaan_As-Sudais_192kbps'],['saad','سعد الغامدي','Ghamadi_40kbps'],['yasser','ياسر الدوسري','Yasser_Ad-Dussary_128kbps'],['nasser','ناصر القطامي','Nasser_Alqatami_128kbps'],['shuraym','سعود الشريم','Saood_ash-Shuraym_128kbps'],['hudhaify','علي الحذيفي','Hudhaify_128kbps'],['ayyoub','محمد أيوب','Muhammad_Ayyoub_128kbps'],['shatri','أبو بكر الشاطري','Abu_Bakr_Ash-Shaatree_128kbps'],['ajmi','أحمد العجمي','Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net'],['rifai','هاني الرفاعي','Hani_Rifai_192kbps'],['budair','صلاح البدير','Salah_Al_Budair_128kbps']];
const TF=[['ar.muyassar','التفسير الميسر'],['ar.jalalayn','تفسير الجلالين'],['ar.waseet','التفسير الوسيط'],['ar.baghawi','تفسير البغوي'],['ar.qurtubi','تفسير القرطبي']];
const HUS='Husary_128kbps',KIDS='Minshawy_Teacher_128kbps';
const arec=id=>AR.find(x=>x[0]===id);
const FF=[['amiri','خط أميري (عادي)','"Amiri","Scheherazade New",serif'],['quran','خط المصحف (أميري قرآن)','"Amiri Quran","Amiri",serif'],['sch','شهرزاد (واضح للأطفال)','"Scheherazade New","Amiri",serif'],['naskh','نسخ بسيط','"Noto Naskh Arabic","Traditional Arabic",serif']];
let fs=store.get('quran-fs.v1',26),ff=store.get('quran-ff.v1','amiri');if(!(fs>=18&&fs<=64))fs=26;if(!FF.some(x=>x[0]===ff))ff='amiri';
function applyFont(){const el=document.documentElement;el.style.setProperty('--qr-fs',fs+'px');el.style.setProperty('--qr-ff',FF.find(x=>x[0]===ff)[2]);const l=document.getElementById('fslab');if(l)l.textContent=ar(fs)}
applyFont();
let ayR=store.get('quran-ayah-reciter.v1',null),tfId=store.get('quran-tafsir.v1','ar.muyassar'),spd=store.get('quran-speed.v1',1);
if(!arec(ayR))ayR=null;if(!TF.some(t=>t[0]===tfId))tfId='ar.muyassar';
const ay=new Audio();ay.preload='auto';
let rd=null,ap=null,tm=null,tmr=0,Q=null,qlim=30,qres=[];
const jc={};
function getJ(u){if(!jc[u])jc[u]=fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{delete jc[u];throw e});return jc[u]}
const stripB=(t,s,n)=>{t=t.replace(/\ufeff/g,'').trim();if(n===1&&s!==1&&s!==9)t=t.split(/\s+/).slice(4).join(' ');return t};
const nq=s=>s.replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').trim();
const aFolder=()=>(arec(ayR||(arec(reciterId)?reciterId:'alafasy'))||arec('alafasy'))[2];
const ayUrl=(f,s,n)=>EV+f+'/'+pad(s)+pad(n)+'.mp3';
function stopAyah(keepStat){ay.pause();clearTimeout(tmr);ap=null;if(!keepStat)tm=null;mark()}
function playAyah(s,n,mode,folder){if(!audio.paused)audio.pause();clearTimeout(tmr);ap={s,n,mode};const rt=(mode==='teach'&&tm&&tm.kind==='kids')?1:spd;ay.defaultPlaybackRate=rt;ay.src=ayUrl(folder||aFolder(),s,n);mediaAyah(s,n);ay.playbackRate=rt;ay.play().catch(()=>{});mark()}
function mark(){document.querySelectorAll('[data-ap],[data-sp]').forEach(b=>{let s,n;if(b.dataset.ap){s=rd&&rd.s;n=+b.dataset.ap}else{[s,n]=b.dataset.sp.split(':').map(Number)}const on=ap&&ap.s===s&&ap.n===n&&!ay.paused;b.textContent=on?'❚❚ إيقاف':'▶ استمع';b.setAttribute('aria-pressed',!!on)});
document.querySelectorAll('.qr-ay').forEach(a=>{a.classList.toggle('is-on',!!(rd&&ap&&ap.s===rd.s&&+a.dataset.n===ap.n))});
const st=$('tstat');if(st){st.textContent=tm?tm.msg||'':''}}
ay.addEventListener('ended',()=>{if(!ap)return;const {s,n,mode}=ap;if(mode==='one'){ap=null;mark();return}
const last=rd&&rd.s===s?rd.ayahs.length:0;
if(mode==='all'){if(n<last){playAyah(s,n+1,'all');focusAy(n+1)}else{ap=null;mark()}return}
if(mode==='teach'&&tm){if(tm.kind==='kids')return teachNext();tm.msg='ردد الآن بعد الشيخ…';mark();const gap=((ay.duration||4)/ay.playbackRate)*1200+1200;tmr=setTimeout(teachNext,gap)}});
ay.addEventListener('pause',mark);ay.addEventListener('play',()=>{mark();if(MS)navigator.mediaSession.playbackState='playing'});ay.addEventListener('pause',()=>{if(MS&&ap)navigator.mediaSession.playbackState='paused'});
ay.addEventListener('error',()=>{const st=$('tstat');if(st&&ap)st.textContent='تعذّر تحميل صوت الآية. جرّب قارئ تاني.';ap=null;mark()});
audio.addEventListener('play',()=>{if(ap||tm){stopAyah()}});
function focusAy(n){const el=document.getElementById('ay-'+n);if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}
function teachNext(){if(!tm||!rd)return;if(tm.k<tm.listen){tm.k++;tm.msg='اسمع الآية '+ar(tm.n)+(tm.listen>1?' (مرة '+ar(tm.k)+' من '+ar(tm.listen)+')':'');playAyah(rd.s,tm.n,'teach',tm.kind==='kids'?KIDS:HUS);focusAy(tm.n);return}
if(tm.n<tm.to){tm.n++;tm.k=0;return teachNext()}
tm.msg='خلّصنا. بارك الله فيك!';ap=null;mark();tm=null;setTimeout(()=>{const st=$('tstat');if(st&&!tm)st.textContent='خلّصنا. بارك الله فيك!'},0)}
function startTeach(from){if(!rd||!rd.ayahs)return;const N=rd.ayahs.length;let a=from||Math.max(1,Math.min(N,+$('tfrom').value||1)),b=Math.max(a,Math.min(N,+$('tto').value||N));if(from){$('tfrom').value=a;if(+$('tto').value<a)$('tto').value=N;b=Math.max(a,Math.min(N,+$('tto').value||N))}
stopAyah();tm={kind:$('tkind').value,n:a,to:b,k:0,listen:+$('tlisten').value||1,msg:''};teachNext()}
function ayHtml(a){return`<article class="qr-ay" id="ay-${a.n}" data-n="${a.n}"><div class="qr-ay-t">${esc(a.t)} <span class="qr-ay-no">﴿${ar(a.n)}﴾</span></div><div class="qr-ay-b"><button type="button" class="qr-mini" data-ap="${a.n}" aria-pressed="false">▶ استمع</button><button type="button" class="qr-mini" data-at="${a.n}" aria-expanded="false">تفسير</button><button type="button" class="qr-mini" data-ab="${a.n}">معلم من هنا</button><button type="button" class="qr-mini" data-sb="${a.n}" aria-expanded="false" hidden>سبب النزول</button><button type="button" class="qr-mini" data-bm="${a.n}" aria-pressed="false">🔖 علّم</button><button type="button" class="qr-mini" data-sh="${a.n}">مشاركة</button></div><div class="qr-ay-tf" id="tf-${a.n}" hidden></div><div class="qr-ay-tf qr-sbab" id="sb-${a.n}" hidden></div></article>`}
function selOpts(list,cur){return list.map(x=>`<option value="${x[0]}"${x[0]===cur?' selected':''}>${esc(x[1])}</option>`).join('')}
function openReader(s,focus){stopAyah();rd={s,ayahs:null,open:{},all:false};const su=sur(s),cur=ayR||(arec(reciterId)?reciterId:'alafasy');const el=$('reader');el.hidden=false;
el.innerHTML=`<div class="qr-row-h"><h2 class="qr-h2">قراءة سورة ${esc(su.name)}</h2><button type="button" class="qr-chip" id="rclose">إغلاق ✕</button></div>
<div class="qr-tools"><label class="qr-lab">قارئ الآيات<select class="qr-sel" id="ayrec">${AR.map(x=>`<option value="${x[0]}"${x[0]===cur?' selected':''}>${esc(x[1])}</option>`).join('')}</select></label>
<label class="qr-lab">التفسير<select class="qr-sel" id="tfsel">${selOpts(TF,tfId)}</select></label>
<label class="qr-lab">السرعة<select class="qr-sel" id="spd"><option value="1"${spd===1?' selected':''}>عادية</option><option value="0.75"${spd===0.75?' selected':''}>بطيئة ٠٫٧٥×</option><option value="0.6"${spd===0.6?' selected':''}>أبطأ ٠٫٦×</option></select></label></div>
<div class="qr-tools qr-fontrow"><div class="qr-lab">حجم الخط<div class="qr-fsr"><button type="button" class="qr-chip" id="fsm" aria-label="تصغير الخط">أ−</button><input type="range" id="fsr" min="18" max="64" step="2" value="${fs}" aria-label="حجم الخط"><button type="button" class="qr-chip" id="fsp" aria-label="تكبير الخط">أ+</button><span class="qr-fsl" id="fslab">${ar(fs)}</span></div></div><label class="qr-lab">نوع الخط<select class="qr-sel" id="ffsel">${FF.map(x=>`<option value="${x[0]}"${x[0]===ff?' selected':''}>${esc(x[1])}</option>`).join('')}</select></label></div>
<div class="qr-actions"><button type="button" class="qr-chip" id="playall">▶ تشغيل الآيات بالترتيب</button><button type="button" class="qr-chip" id="alltf" aria-pressed="false">عرض التفسير لكل الآيات</button><button type="button" class="qr-chip" id="teachbtn" aria-expanded="false">وضع المعلم للحفظ</button></div>
<div class="qr-teach" id="teachp" hidden><p class="qr-note">الشيخ يقرأ الآية وأنت تردد وراه. اختار طريقة الترديد وحدد الآيات.</p>
<div class="qr-tools"><label class="qr-lab">الطريقة<select class="qr-sel" id="tkind"><option value="hus">الحصري يقرأ، ثم وقفة للطفل يردد</option><option value="kids">المنشاوي مع أصوات الأطفال (الأطفال يرددون)</option></select></label>
<label class="qr-lab">من آية<input class="qr-num-in" id="tfrom" type="number" inputmode="numeric" min="1" value="1"></label><label class="qr-lab">إلى آية<input class="qr-num-in" id="tto" type="number" inputmode="numeric" min="1" value="1"></label>
<label class="qr-lab">مرات الاستماع<select class="qr-sel" id="tlisten"><option value="1">مرة</option><option value="2">مرتين</option><option value="3">٣ مرات</option></select></label></div>
<div class="qr-actions"><button type="button" class="qr-chip qr-go" id="tgo">ابدأ</button><button type="button" class="qr-chip" id="tstop">إيقاف</button></div><p class="qr-tstat" id="tstat" role="status" aria-live="polite"></p></div>
<p class="qr-err" id="rerr" role="alert" hidden></p><div class="qr-bsm" id="rbsm" hidden>بسم الله الرحمن الرحيم</div><div id="rbody" class="qr-rbody"><p class="qr-empty">جاري تحميل الآيات…</p></div>`;
el.scrollIntoView({behavior:'smooth',block:'start'});
getJ(API+'surah/'+s+'/quran-uthmani').then(d=>{if(!rd||rd.s!==s)return;rd.ayahs=d.data.ayahs.map(a=>({n:a.numberInSurah,t:stripB(a.text,s,a.numberInSurah)}));$('rbsm').hidden=(s===1||s===9);$('rbody').innerHTML=rd.ayahs.map(ayHtml).join('');$('tto').value=rd.ayahs.length;$('tfrom').max=$('tto').max=rd.ayahs.length;if(focus){const a=document.getElementById('ay-'+focus);if(a){a.scrollIntoView({block:'center'});a.classList.add('is-hit')}}mark();loadAsbab(s)}).catch(()=>{if(!rd||rd.s!==s)return;$('rbody').innerHTML='';const e=$('rerr');e.textContent='تعذّر تحميل نص السورة. تأكد من الاتصال وجرّب تاني.';e.hidden=false})}

const ASB='https://cdn.jsdelivr.net/gh/mostafaahmed97/asbab-al-nuzul-dataset@main/data/structured/json/';
const ac={};
function getAsb(s){if(!ac[s])ac[s]=fetch(ASB+String(s).padStart(3,'0')+'.json').then(r=>r.ok?r.json():[]).catch(e=>{delete ac[s];throw e});return ac[s]}
function asbFor(list,n){return list.filter(x=>x.ayahs.includes(n))}
function loadAsbab(s){getAsb(s).then(list=>{if(!rd||rd.s!==s||!list.length)return;rd.asb=list;document.querySelectorAll('[data-sb]').forEach(b=>{if(asbFor(list,+b.dataset.sb).length)b.hidden=false})}).catch(()=>{})}
function toggleAsb(n){const box=document.getElementById('sb-'+n),b=document.querySelector('[data-sb="'+n+'"]');if(!box||!rd||!rd.asb)return;if(!box.hidden){box.hidden=true;b.setAttribute('aria-expanded','false');return}
const items=asbFor(rd.asb,n);box.innerHTML='<div class="qr-tf-h">سبب النزول</div>'+items.map(x=>x.occasions.map(o=>esc(o)).join('\n\n— — —\n\n')).join('\n\n— — —\n\n')+'<div class="qr-src">المصدر: «صحيح أسباب النزول» لإبراهيم العلي</div>';box.hidden=false;b.setAttribute('aria-expanded','true')}
function closeReader(){stopAyah();rd=null;$('reader').hidden=true;$('reader').innerHTML=''}
async function showTf(n,force){const box=document.getElementById('tf-'+n);if(!box||!rd)return;const s=rd.s,ed=tfId;box.hidden=false;box.textContent='جاري تحميل التفسير…';
try{const d=await getJ(API+'surah/'+s+'/'+ed);if(!rd||rd.s!==s||ed!==tfId)return;const a=d.data.ayahs.find(x=>x.numberInSurah===n);box.innerHTML='<div class="qr-tf-h">'+esc((TF.find(t=>t[0]===ed)||[])[1]||'')+'</div>'+esc(a&&a.text?a.text:'لا يوجد تفسير منفصل لهذه الآية في هذا الكتاب.');rd.open[n]=1;const b=document.querySelector('[data-at="'+n+'"]');if(b)b.setAttribute('aria-expanded','true')}catch(e){box.textContent='تعذّر تحميل التفسير.'}}
function hideTf(n){const box=document.getElementById('tf-'+n);if(box){box.hidden=true}delete rd.open[n];const b=document.querySelector('[data-at="'+n+'"]');if(b)b.setAttribute('aria-expanded','false')}
$('reader').addEventListener('click',e=>{if(!rd)return;const t=e.target.closest('button');if(!t)return;
if(t.id==='rclose')return closeReader();
if(t.dataset.ap){const n=+t.dataset.ap;if(ap&&ap.n===n&&ap.s===rd.s&&!ay.paused)stopAyah();else{tm=null;playAyah(rd.s,n,'one')}return}
if(t.dataset.sb){toggleAsb(+t.dataset.sb);return}
if(t.dataset.at){const n=+t.dataset.at;if(rd.open[n])hideTf(n);else showTf(n);return}
if(t.dataset.ab){$('teachp').hidden=false;$('teachbtn').setAttribute('aria-expanded','true');startTeach(+t.dataset.ab);return}
if(t.id==='playall'){if(!rd.ayahs)return;if(ap&&ap.mode==='all'&&!ay.paused){stopAyah();t.textContent='▶ تشغيل الآيات بالترتيب'}else{tm=null;playAyah(rd.s,1,'all');focusAy(1);t.textContent='❚❚ إيقاف'}return}
if(t.id==='alltf'){if(!rd.ayahs)return;rd.all=!rd.all;t.setAttribute('aria-pressed',rd.all);t.textContent=rd.all?'إخفاء كل التفاسير':'عرض التفسير لكل الآيات';rd.ayahs.forEach(a=>rd.all?showTf(a.n):hideTf(a.n));return}
if(t.id==='teachbtn'){const p=$('teachp');p.hidden=!p.hidden;t.setAttribute('aria-expanded',!p.hidden);return}
if(t.id==='tgo')return startTeach();
if(t.id==='fsm'){setFs(fs-2);return}if(t.id==='fsp'){setFs(fs+2);return}
if(t.id==='tstop'){stopAyah();const st=$('tstat');if(st)st.textContent='';return}});
function setFs(v){fs=Math.max(18,Math.min(64,v));store.set('quran-fs.v1',fs);applyFont();const r=document.getElementById('fsr');if(r)r.value=fs}
$('reader').addEventListener('input',e=>{if(e.target.id==='fsr')setFs(+e.target.value)});
$('reader').addEventListener('change',e=>{const t=e.target;if(t.id==='ffsel'){ff=t.value;store.set('quran-ff.v1',ff);applyFont();return}if(t.id==='ayrec'){ayR=t.value;store.set('quran-ayah-reciter.v1',ayR)}
else if(t.id==='spd'){spd=+t.value;store.set('quran-speed.v1',spd);if(!(tm&&tm.kind==='kids'))ay.playbackRate=spd}
else if(t.id==='tfsel'){tfId=t.value;store.set('quran-tafsir.v1',tfId);if(rd){Object.keys(rd.open).forEach(n=>showTf(+n))}}});
$('grid').addEventListener('click',e=>{const b=e.target.closest('[data-rd]');if(b){e.stopPropagation();openReader(+b.dataset.rd)}},true);
/* بحث بالكلمة */
function loadQ(){return getJ(API+'quran/quran-simple-clean').then(d=>{if(Q)return Q;Q=[];d.data.surahs.forEach(su=>su.ayahs.forEach(a=>{const t=stripB(a.text,su.number,a.numberInSurah);Q.push({s:su.number,n:a.numberInSurah,t,w:t.split(/\s+/),nt:nq(t)})}));return Q})}
let qtimer=0,qseq=0;
function runQ(){const raw=$('qsearch').value,q=nq(raw),out=$('qres'),cnt=$('qcount');const seq=++qseq;if(q.length<2){qres=[];out.innerHTML='';cnt.textContent='';$('qmore').hidden=true;return}
cnt.textContent='جاري البحث…';loadQ().then(()=>{if(seq!==qseq)return;const whole=$('qwhole').getAttribute('aria-pressed')==='true';qres=Q.filter(x=>whole?(' '+x.nt+' ').includes(' '+q+' '):x.nt.includes(q));qlim=30;renderQ(q)}).catch(()=>{cnt.textContent='تعذّر تحميل نص القرآن للبحث. جرّب تاني.'})}
function hl(x,q){const toks=q.split(/\s+/);return x.w.map(w=>{const n=nq(w);return toks.some(k=>n.includes(k))?'<mark>'+esc(w)+'</mark>':esc(w)}).join(' ')}
function renderQ(q){const out=$('qres'),cnt=$('qcount');cnt.textContent=qres.length?'النتائج: '+ar(qres.length)+' آية':'مفيش نتيجة للكلمة دي.';
out.innerHTML=qres.slice(0,qlim).map(x=>`<article class="qr-hit"><div class="qr-hit-h">سورة ${esc(sur(x.s).name)} · آية ${ar(x.n)}</div><div class="qr-ay-t qr-hit-t">${hl(x,q)}</div><div class="qr-ay-b"><button type="button" class="qr-mini" data-sp="${x.s}:${x.n}" aria-pressed="false">▶ استمع</button><button type="button" class="qr-mini" data-go="${x.s}:${x.n}">افتح في السورة</button></div></article>`).join('');$('qmore').hidden=qres.length<=qlim;mark()}
$('qsearch').addEventListener('input',()=>{clearTimeout(qtimer);qtimer=setTimeout(runQ,250)});$('qsearch').addEventListener('focus',()=>{loadQ().catch(()=>{})},{once:true});
$('qwhole').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');b.classList.toggle('is-on');runQ()};
$('qmore').onclick=()=>{qlim+=30;renderQ(nq($('qsearch').value))};
$('qres').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.sp){const [s,n]=t.dataset.sp.split(':').map(Number);if(ap&&ap.s===s&&ap.n===n&&!ay.paused)stopAyah();else{tm=null;playAyah(s,n,'one')}}else if(t.dataset.go){const [s,n]=t.dataset.go.split(':').map(Number);openReader(s,n)}});

/* ===== شريط التبويبات ===== */
const TABS=['listen','read','search','teach','fav'];let tab='listen',lastSur=store.get('quran-last-surah.v1',1);
if(!sur(lastSur))lastSur=1;
$('rsur').innerHTML=S.map(s=>`<option value="${s.id}">${ar(s.id)}. ${esc(s.name)}</option>`).join('');
function setTab(t,noScroll){if(!TABS.includes(t))t='listen';tab=t;document.body.dataset.tab=t;
document.querySelectorAll('[data-tabs]').forEach(el=>el.classList.toggle('qr-off',!el.dataset.tabs.split(' ').includes(t)));
document.querySelectorAll('#tabs button').forEach(b=>{if(b.dataset.tab===t)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
$('rpick').hidden=!(t==='read'||t==='teach');onlyFav=(t==='fav');renderReciters();renderMarks();$('favbtn').style.display=t==='fav'?'none':'';
if(t==='read'||t==='teach'){$('rsur').value=lastSur;if(!rd)openReader(lastSur);else{const tp=$('teachp');if(tp&&t==='teach')tp.hidden=false}}
if(t==='search'&&!noScroll)setTimeout(()=>{try{$('qsearch').focus({preventScroll:true})}catch(e){}},50);
store.set('quran-tab.v1',t);if(!noScroll)window.scrollTo({top:0})}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(b)setTab(b.dataset.tab)});
$('rsur').addEventListener('change',()=>{lastSur=+$('rsur').value;store.set('quran-last-surah.v1',lastSur);openReader(lastSur);window.scrollTo({top:0})});
/* فتح السورة من الكروت أو نتائج البحث ينقل لتبويب القراءة */
const _open=openReader;
openReader=function(s,focus){lastSur=s;store.set('quran-last-surah.v1',s);if(tab!=='read'&&tab!=='teach'){tab='read';document.body.dataset.tab='read';document.querySelectorAll('[data-tabs]').forEach(el=>el.classList.toggle('qr-off',!el.dataset.tabs.split(' ').includes('read')));document.querySelectorAll('#tabs button').forEach(b=>{if(b.dataset.tab==='read')b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});store.set('quran-tab.v1','read')}
$('rpick').hidden=false;$('rsur').value=s;_open(s,focus);if(!focus)window.scrollTo({top:0})};
$('reader').addEventListener('click',e=>{const t=e.target.closest('[data-ab]');if(t&&tab!=='teach'){tab='teach';setTab('teach',true)}},true);


/* ===== علامات القراءة / كمّل من فين ===== */
let marks=store.get('quran-marks.v1',[]),last=store.get('quran-lastpos.v1',null);
const sn=(s,n)=>(sur(s)?sur(s).name:'')+' آية '+ar(n);
function saveLast(s,n){last={s,n};store.set('quran-lastpos.v1',last);renderMarks()}
function renderMarks(){const rr=$('rresume'),fm=$('favmarks');
rr.innerHTML=last?`<button type="button" class="qr-resume" data-go="${last.s}:${last.n}"><span class="qr-resume-t">كمّل من فين وقفت</span><span class="qr-resume-v">${esc(sn(last.s,last.n))}</span></button>`:'';
fm.hidden=false;fm.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">علامات القراءة</h2></div>'+(last?`<button type="button" class="qr-resume" data-go="${last.s}:${last.n}"><span class="qr-resume-t">آخر مكان وقفت عنده</span><span class="qr-resume-v">${esc(sn(last.s,last.n))}</span></button>`:'')+(marks.length?marks.map(m=>`<div class="qr-mk"><button type="button" class="qr-chip" data-go="${m.s}:${m.n}">${esc(sn(m.s,m.n))}</button><button type="button" class="qr-chip" data-unmk="${m.s}:${m.n}" aria-label="حذف العلامة">✕</button></div>`).join(''):'<p class="qr-empty">لسه مفيش علامات. دوس «🔖 علّم» جنب أي آية.</p>');
document.querySelectorAll('[data-bm]').forEach(b=>{const on=rd&&marks.some(m=>m.s===rd.s&&m.n===+b.dataset.bm);const tx=on?'🔖 معلّمة':'🔖 علّم';if(b.textContent!==tx)b.textContent=tx;b.setAttribute('aria-pressed',!!on)})}
function goAyah(s,n){openReader(s,n)}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]'),u=e.target.closest('[data-unmk]');
if(u){const [s,n]=u.dataset.unmk.split(':').map(Number);marks=marks.filter(m=>!(m.s===s&&m.n===n));store.set('quran-marks.v1',marks);renderMarks();return}
if(g&&(g.closest('#rresume')||g.closest('#favmarks'))){const [s,n]=g.dataset.go.split(':').map(Number);goAyah(s,n)}});
const _rd=$('reader');
_rd.addEventListener('click',e=>{if(!rd)return;const t=e.target.closest('button');if(!t)return;
if(t.dataset.bm){const n=+t.dataset.bm,i=marks.findIndex(m=>m.s===rd.s&&m.n===n);if(i>=0)marks.splice(i,1);else marks.push({s:rd.s,n});store.set('quran-marks.v1',marks);saveLast(rd.s,n);return}
if(t.dataset.sh){shareAyah(rd.s,+t.dataset.sh);return}
if(t.dataset.ap||t.dataset.at||t.dataset.ab)saveLast(rd.s,+(t.dataset.ap||t.dataset.at||t.dataset.ab))},true);
new MutationObserver(()=>{if(rd&&rd.ayahs)renderMarks()}).observe($('reader'),{childList:true,subtree:true});
/* ===== مؤقت النوم (يزيد ٣٠ دقيقة لحد ١٠ ساعات) ===== */
const SL_STEP=30,SL_MAX=600;let slEnd=0,slT=0,slTick=0;
const slMin=()=>slEnd?Math.max(0,Math.ceil((slEnd-Date.now())/60000)):0;
const slFmt=m=>{const h=Math.floor(m/60),mm=m%60;return(h?ar(h)+' س':'')+(h&&mm?' و':'')+(mm||!h?ar(mm)+' د':'')};
function slLabel(){const b=$('sleep'),m=slMin();b.textContent=m?'⏲ '+slFmt(m):'⏲ مؤقت';renderSl()}
function slFire(){clearTimeout(slT);clearInterval(slTick);slEnd=0;audio.pause();stopAyah();slLabel();toast('انتهى مؤقت النوم، تم إيقاف التشغيل.')}
function slArm(){clearTimeout(slT);clearInterval(slTick);if(!slEnd)return;slT=setTimeout(slFire,Math.max(0,slEnd-Date.now()));slTick=setInterval(()=>{if(Date.now()>=slEnd)slFire();else slLabel()},15000)}
function slAdd(){const now=Date.now(),cur=slEnd>now?slEnd:now,cap=now+SL_MAX*60000;let n=cur+SL_STEP*60000,msg='';if(n>cap){n=cap;msg='وصلت للحد الأقصى: ١٠ ساعات.'}slEnd=n;slArm();slLabel();if(msg){const e=$('slmsg');if(e)e.textContent=msg}}
function renderSl(){const p=$('slpanel');if(p.hidden)return;const m=slMin();p.innerHTML='<div class="qr-tf-h">مؤقت النوم</div><p class="qr-tstat">'+(m?'يتوقف التشغيل بعد '+slFmt(m):'المؤقت مقفول')+'</p><p class="qr-note" id="slmsg">كل ضغطة تزوّد ٣٠ دقيقة، والحد الأقصى ١٠ ساعات.</p><div class="qr-actions"><button type="button" class="qr-chip qr-go" id="sladd">+ ٣٠ دقيقة</button><button type="button" class="qr-chip" id="slcancel"'+(m?'':' disabled')+'>إلغاء المؤقت</button><button type="button" class="qr-chip" id="slclose">إغلاق</button></div>';
$('sladd').onclick=slAdd;$('slcancel').onclick=()=>{clearTimeout(slT);clearInterval(slTick);slEnd=0;slLabel()};$('slclose').onclick=()=>{p.hidden=true}}
$('sleep').onclick=()=>{const p=$('slpanel');p.hidden=!p.hidden;renderSl()};
document.addEventListener('visibilitychange',()=>{if(slEnd&&Date.now()>=slEnd)slFire()});
/* ===== مشاركة آية ===== */
function wrapAr(ctx,txt,maxW){const ws=txt.split(/\s+/),lines=[];let l='';ws.forEach(w=>{const t=l?l+' '+w:w;if(ctx.measureText(t).width>maxW&&l){lines.push(l);l=w}else l=t});if(l)lines.push(l);return lines}
function ayahImage(s,n,text){const W=1080,c=document.createElement('canvas');c.width=W;const x=c.getContext('2d');x.direction='rtl';
let fs=60,lines;const F=()=>fs+'px "Noto Naskh Arabic","Amiri",serif';
for(;;){x.font=F();lines=wrapAr(x,text,W-200);if(lines.length*fs*1.9<=W-420||fs<=30)break;fs-=4}
const H=Math.max(W,Math.round(lines.length*fs*1.9+420));c.height=H;x.direction='rtl';
const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1c4a3f');g.addColorStop(1,'#0e2b25');x.fillStyle=g;x.fillRect(0,0,W,H);
x.strokeStyle='#d9b35a';x.lineWidth=4;x.strokeRect(40,40,W-80,H-80);
x.textAlign='center';x.fillStyle='#d9b35a';x.font='44px "Noto Naskh Arabic",serif';x.fillText('بسم الله الرحمن الرحيم',W/2,140);
x.fillStyle='#fff';x.font=F();const y0=(H-lines.length*fs*1.9)/2+fs*0.6;lines.forEach((l,i)=>x.fillText(l,W/2,y0+i*fs*1.9));
x.fillStyle='#d9b35a';x.font='36px "Noto Naskh Arabic",serif';x.fillText('﴿ '+sur(s).name+' : '+ar(n)+' ﴾',W/2,H-110);x.fillStyle='#9fb8af';x.font='28px system-ui';x.fillText('iqraasma3.github.io',W/2,H-65);
return new Promise(r=>c.toBlob(r,'image/png'))}
async function shareAyah(s,n){const a=rd&&rd.ayahs&&rd.ayahs.find(x=>x.n===n);if(!a)return;const link=location.origin+location.pathname+'#ayah='+s+':'+n,text='﴿'+a.t+'﴾\n'+sur(s).name+' - آية '+ar(n)+'\n'+link;
try{const blob=await ayahImage(s,n,a.t),file=new File([blob],'ayah-'+s+'-'+n+'.png',{type:'image/png'});
if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text});return}
if(navigator.share){await navigator.share({text});return}
const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=file.name;l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);
try{await navigator.clipboard.writeText(text)}catch(e){}}catch(e){if(e&&e.name==='AbortError')return;try{await navigator.clipboard.writeText(text)}catch(_){}}}
/* ===== اختبار الحفظ ===== */
let qz=null;
function qzOn(){const q=$('quiz');q.hidden=!(rd&&rd.ayahs&&tab==='teach')}
new MutationObserver(qzOn).observe($('reader'),{childList:true,subtree:true});
$('tabs').addEventListener('click',()=>setTimeout(qzOn,0));
$('qznew').onclick=()=>{if(!rd||!rd.ayahs)return;const N=rd.ayahs.length;if(N<2){$('qzstat').textContent='السورة دي آية واحدة بس. اختار سورة أطول.';return}
const f=Math.max(1,Math.min(N-1,+$('tfrom').value||1)),t=Math.max(f+1,Math.min(N,+$('tto').value||N));if(t<=f){$('qzstat').textContent='اختار مدى فيه آيتين على الأقل.';return}
const i=f+Math.floor(Math.random()*(t-f));qz={s:rd.s,i};stopAyah();$('qzans').hidden=true;$('qzshow').disabled=false;$('qzstat').textContent='اسمع الآية '+ar(i)+' ثم أكمل الآية التالية من حفظك.';playAyah(rd.s,i,'quiz',HUS);focusAy(i)};
$('qzshow').onclick=()=>{if(!qz||!rd||rd.s!==qz.s)return;const a=rd.ayahs.find(x=>x.n===qz.i+1);if(!a)return;const b=$('qzans');b.hidden=false;b.innerHTML='<span class="qr-ay-no">﴿'+ar(a.n)+'﴾</span> '+esc(a.t);$('qzstat').textContent='هذه هي الآية التالية. اسمعها وراجع.';playAyah(rd.s,a.n,'quiz',HUS);focusAy(a.n)};
/* ===== رابط آية ===== */
function hashGo(){const m=location.hash.match(/^#ayah=(\d+):(\d+)$/);if(m&&sur(+m[1])){setTab('read',true);openReader(+m[1],+m[2]);return true}const th=location.hash.slice(1);if(TABS.includes(th)){setTab(th,true);return true}return false}
if(!hashGo()){const st=store.get('quran-tab.v1','listen');setTab(TABS.includes(st)&&st!=='fav'?st:'listen',true)}

/* ===== تثبيت التطبيق ===== */
let dip=null;const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function renderInstall(){const el=$('install');if(standalone()){el.hidden=true;return}el.hidden=false;
if(dip)el.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">ثبّت الموقع كتطبيق</h2></div><p class="qr-note">يظهر على الشاشة الرئيسية ويفتح بدون شريط المتصفح.</p><button type="button" class="qr-chip qr-go" id="instbtn">تثبيت التطبيق</button>';
else if(isIOS)el.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">ثبّت الموقع كتطبيق</h2></div><p class="qr-note">في Safari: دوس زر المشاركة ⬆ ثم «إضافة إلى الشاشة الرئيسية».</p>';
else el.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">ثبّت الموقع كتطبيق</h2></div><p class="qr-note">من قائمة المتصفح ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>';
const b=$('instbtn');if(b)b.onclick=async()=>{const e=dip;dip=null;e.prompt();try{await e.userChoice}catch(x){}renderInstall()}}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;renderInstall()});
addEventListener('appinstalled',()=>{dip=null;renderInstall();toast('تم تثبيت التطبيق ✓')});
renderInstall();
renderAll();
})();
