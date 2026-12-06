(function(){try{var c=navigator.connection||{},m=/Android (\d+)/.exec(navigator.userAgent||''),low=(m&&+m[1]<=9)||(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||c.saveData||/2g|3g/.test(c.effectiveType||''),f=localStorage.getItem('quran-lite.v1');if(f==='1'||(f===null&&low))document.documentElement.classList.add('qr-lite')}catch(e){}})();
(function(){
const R=window.RECITERS,S=window.SURAHS,$=id=>document.getElementById(id);
const pad=n=>String(n).padStart(3,'0'),ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
const url=(r,s)=>r.server+(r.files&&r.files[s]?encodeURIComponent(r.files[s]):pad(s)+'.mp3');
const fmt=t=>{if(!isFinite(t))return'٠٠:٠٠';const m=Math.floor(t/60),s=Math.floor(t%60);return ar(String(m).padStart(2,'0'))+':'+ar(String(s).padStart(2,'0'))};
const norm=s=>s.replace(/[\u064B-\u0652\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/^ال/,'').trim();
const skey=n=>n.replace(/^الشيخ\s*/,'').trim();const init=n=>skey(n).charAt(0).replace(/[أإآٱ]/,'ا');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let repN=+store.get('quran-repeat.v1',0)||0,repLeft=0;let rq='',rlimit=24,favs=store.get('quran-favs.v1',[]),pins=store.get('quran-pins.v1',[]),resume=store.get('quran-resume.v1',null),reciterId=(resume&&resume.reciter)||'alafasy',onlyFav=false,cur=null,lastSave=0,pendingSeek=0;
const audio=$('audio');
const rec=id=>R.find(r=>r.id===id),sur=id=>S.find(s=>s.id===id);
$('sub').textContent=ar(114)+' سورة بأصوات '+ar(R.length)+' قارئ. اختار قارئ، وابدأ من أي سورة.';
function play(rid,s,at){const r=rec(rid);cur={reciter:rid,surah:s};repLeft=repN;pendingSeek=at||0;audio.src=url(r,s);audio.load();audio.play().catch(()=>{});renderPlayer();renderGrid();$('player').scrollIntoView({behavior:'smooth',block:'start'});$('resume').innerHTML=''}
function step(d){if(!cur)return;const r=rec(cur.reciter),ids=r.surahs,i=ids.indexOf(cur.surah)+d;if(i<0||i>=ids.length){toast(d>0?'دي آخر سورة متاحة لـ'+r.name:'دي أول سورة متاحة لـ'+r.name);return}play(cur.reciter,ids[i])}
function shufflePlay(){if(!cur)return;const r=rec(cur.reciter),ids=r.surahs.filter(x=>x!==cur.surah);if(!ids.length){toast('مفيش سورة تانية متاحة لـ'+r.name);return}play(cur.reciter,ids[Math.floor(Math.random()*ids.length)])}
function closePlayer(){try{audio.pause()}catch(e){}audio.removeAttribute('src');audio.load();cur=null;$('pbody').innerHTML='<p class="qr-idle">اختار سورة من تحت عشان تبدأ التشغيل.</p>';renderGrid();if(MS){try{navigator.mediaSession.playbackState='none'}catch(e){}}}
function renderPlayer(){if(!cur)return;const r=rec(cur.reciter),s=sur(cur.surah);
$('pbody').innerHTML=`<div class="qr-now"><span class="qr-avatar qr-avatar-lg">${init(r.name)}</span><div><div class="qr-now-name">سورة ${esc(s.name)}</div><div class="qr-now-rec">${esc(r.name)}</div></div></div>
<input class="qr-seek" id="seek" type="range" min="0" max="0" step="1" value="0" aria-label="موضع التشغيل"><div class="qr-times"><span id="tc">٠٠:٠٠</span><span id="td">٠٠:٠٠</span></div>
<div class="qr-ctrls"><button type="button" class="qr-btn" id="next" aria-label="السورة التالية">${ico('next')}</button><button type="button" class="qr-btn" id="back" aria-label="رجوع ١٥ ثانية">−١٥</button><button type="button" class="qr-btn qr-play" id="pp" aria-label="تشغيل"></button><button type="button" class="qr-btn" id="fwd" aria-label="تقديم ١٥ ثانية">+١٥</button><button type="button" class="qr-btn" id="prev" aria-label="السورة السابقة">${ico('prev')}</button></div>
<div class="qr-rep"><label class="qr-lab">تكرار السورة<select class="qr-sel" id="rep" aria-label="عدد مرات تكرار السورة">${[[0,'بدون تكرار'],[1,'مرة إضافية (٢ مرات)'],[2,'مرتين إضافيتين (٣ مرات)'],[3,'٣ مرات إضافية'],[5,'٥ مرات إضافية'],[10,'١٠ مرات إضافية'],[-1,'عدد آخر…']].map(o=>`<option value="${o[0]}"${(o[0]===repN||(o[0]===-1&&![0,1,2,3,5,10].includes(repN)))?' selected':''}>${o[1]}</option>`).join('')}</select></label><input class="qr-num-in" id="repn" type="number" inputmode="numeric" min="1" max="99" value="${repN||5}" aria-label="عدد مرات التكرار" ${[0,1,2,3,5,10].includes(repN)?'hidden':''}><p class="qr-tstat" id="repst" aria-live="polite"></p></div>
<div class="qr-actions"><button type="button" class="qr-chip" id="autob" aria-pressed="${autoRec}">${ico('shuffle')} قارئ مختلف لكل سورة</button><select class="qr-sel" id="autosrc" aria-label="مصدر القرّاء"><option value="all"${autoSrc==='all'?' selected':''}>من كل القرّاء</option><option value="fav"${autoSrc==='fav'?' selected':''}>من المفضلة</option></select><button type="button" class="qr-chip" id="pladd">${ico('add')} أضف لقائمة</button><button type="button" class="qr-chip" id="shuf">${ico('shuffle')} عشوائي</button><button type="button" class="qr-chip" id="psh">${ico('share')} مشاركة السورة</button><button type="button" class="qr-chip" id="tgo">${ico('share')} نسمع سوا</button><button type="button" class="qr-chip" id="ssb">🌙 نوم ذكي</button><button type="button" class="qr-chip" id="px">${ico('x')} إغلاق</button></div><button type="button" class="qr-dl qr-dlb" id="dlp">${ico('dl')} تحميل السورة (MP3)</button><p class="qr-err" id="err" role="alert" hidden></p>`;
$('seek').oninput=e=>{audio.currentTime=+e.target.value};$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
$('back').onclick=()=>{audio.currentTime=Math.max(0,audio.currentTime-15)};$('fwd').onclick=()=>{audio.currentTime=Math.min(audio.duration||0,audio.currentTime+15)};
$('pp').onclick=toggle;$('shuf').onclick=shufflePlay;$('psh').onclick=shareSurah;$('px').onclick=closePlayer;$('dlp').onclick=()=>{if(window.__m2dlStart)window.__m2dlStart(cur.reciter,cur.surah);else downloadSurah(cur.reciter,cur.surah)};$('rep').onchange=e=>{const v=+e.target.value;if(v===-1){$('repn').hidden=false;setRep(+$('repn').value||1)}else{$('repn').hidden=true;setRep(v)}};$('repn').oninput=e=>{setRep(Math.max(1,Math.min(99,+e.target.value||1)))};updRep();mediaMeta();syncPP();if(audio.duration)onMeta();if(window.__m2dlMark)window.__m2dlMark('dlp',cur.reciter,cur.surah)}
function toggle(){if(!cur)return;if(audio.paused)audio.play().catch(()=>{});else audio.pause()}
function syncPP(){const b=$('pp');if(b){b.innerHTML=audio.paused?ico('play'):ico('pause');b.setAttribute('aria-label',audio.paused?'تشغيل':'إيقاف مؤقت')}renderGrid()}
function onMeta(){const k=$('seek');if(!k)return;k.max=audio.duration||0;$('td').textContent=fmt(audio.duration);if(pendingSeek){audio.currentTime=pendingSeek;pendingSeek=0}}
audio.addEventListener('loadedmetadata',onMeta);
audio.addEventListener('timeupdate',()=>{const k=$('seek');if(!k)return;k.value=audio.currentTime;$('tc').textContent=fmt(audio.currentTime);if(cur&&audio.currentTime-lastSave>5){lastSave=audio.currentTime;store.set('quran-resume.v1',{reciter:cur.reciter,surah:cur.surah,time:Math.floor(audio.currentTime)})}});
audio.addEventListener('play',syncPP);audio.addEventListener('pause',syncPP);audio.addEventListener('ended',()=>{if(repLeft>0){repLeft--;audio.currentTime=0;audio.play().catch(()=>{});updRep();return}if(plRun){plNext();return}step(1)});
audio.addEventListener('error',()=>{const e=$('err');if(e){e.textContent='تعذّر تحميل الصوت. جرّب سورة أو قارئ تاني.';e.hidden=false}});
function renderResume(){const el=$('resume');if(cur){el.innerHTML='';return}const sa=store.get('quran-sleep-ayah.v1',null);let ah='';if(sa&&sur(sa.s))ah=`<button type="button" class="qr-resume" id="rayb"><span class="qr-resume-k">كمّل من الآية</span><span class="qr-resume-v">سورة ${esc(sur(sa.s).name)} · آية ${ar(sa.n)}</span></button>`;
if(!resume){el.innerHTML=ah;wireAy(sa);return}const s=sur(resume.surah),r=rec(resume.reciter);if(!s||!r){el.innerHTML=ah;wireAy(sa);return}
el.innerHTML=ah+`<button type="button" class="qr-resume" id="rbtn"><span class="qr-resume-k">كمّل من حيث وقفت</span><span class="qr-resume-v">سورة ${esc(s.name)} · ${esc(r.name)} · ${fmt(resume.time)}</span></button>`;
$('rbtn').onclick=()=>{reciterId=resume.reciter;renderAll();play(resume.reciter,resume.surah,resume.time)};wireAy(sa)}
function wireAy(sa){const b=$('rayb');if(b&&sa)b.onclick=()=>{store.set('quran-sleep-ayah.v1',null);$('resume').innerHTML='';setTab('read',true);openReader(sa.s,sa.n)}}
function renderReciters(){const q=norm(rq);let all=onlyFav?R.filter(r=>favs.includes(r.id)):R;if(q)all=all.filter(r=>norm(r.name).includes(q));all=all.slice().sort((a,b)=>skey(a.name).localeCompare(skey(b.name),'ar'));let list=all.slice(0,rlimit);const cr=rec(reciterId),pinTop=!q&&!onlyFav&&cr&&!list.includes(cr);$('rnone').hidden=all.length>0||(onlyFav&&!q);const mb=$('more');mb.hidden=all.length<=rlimit;mb.textContent='عرض المزيد ('+ar(all.length-rlimit)+')';$('favbtn').textContent='♥ المفضلة '+ar(favs.length);$('favbtn').className='qr-chip'+(onlyFav?' is-on':'');$('favbtn').setAttribute('aria-pressed',onlyFav);$('favempty').hidden=!(onlyFav&&!q&&all.length===0);
const row=r=>{const f=favs.includes(r.id),p=pins.includes(r.id);return`<div class="qr-rec${r.id===reciterId?' is-on':''}"><button type="button" class="qr-rec-main" data-r="${r.id}" aria-pressed="${r.id===reciterId}"><span class="qr-avatar">${init(r.name)}</span><span class="qr-rec-name">${esc(r.name)}</span><span class="qr-rec-n" style="display:block;font-size:11px;opacity:.65;margin-top:2px">${ar(r.surahs.length)} سورة</span></button><button type="button" class="qr-pin${p?' is-on':''}" data-p="${r.id}" aria-pressed="${p}" aria-label="تثبيت: ${esc(r.name)}">${ico('star')}</button><button type="button" class="qr-heart${f?' is-on':''}" data-f="${r.id}" aria-pressed="${f}" aria-label="مفضلة: ${esc(r.name)}">${f?'♥':'♡'}</button></div>`};
const fl=r=>init(r.name);
if(q){$('reciters').innerHTML=list.map(row).join('');return}
let h=pinTop?row(cr):'';
const pinL=list.filter(r=>pins.includes(r.id)),restL=list.filter(r=>!pins.includes(r.id));
if(pinL.length)h+='<div class="qr-sec-h">'+ico('star')+'</div>'+pinL.map(row).join('');
let lastL='';restL.forEach(r=>{const L=fl(r);if(L!==lastL){lastL=L;h+='<div class="qr-sec-h">'+esc(L)+'</div>'}h+=row(r)});
$('reciters').innerHTML=h}
function renderGrid(){const r=rec(reciterId),q=norm($('search').value);const list=S.filter(s=>r.surahs.includes(s.id)&&(!q||norm(s.name).includes(q)||String(s.id)===q||ar(s.id)===q));
$('surahTitle').textContent='سور '+r.name;$('count').textContent=ar(list.length)+' سورة';$('note').hidden=r.surahs.length>=114;$('note').textContent='المتاح لـ'+r.name+' '+ar(r.surahs.length)+' سورة بس في المصدر.';$('none').hidden=list.length>0;
$('grid').innerHTML=list.map(s=>{const on=cur&&cur.reciter===r.id&&cur.surah===s.id;return`<div class="qr-card${on?' is-on':''}" style="--qr-h:${(s.id*37)%360}"><button type="button" class="qr-card-main" data-s="${s.id}" aria-label="تشغيل سورة ${esc(s.name)}"><span class="qr-num">${ar(s.id)}</span><span class="qr-card-name">${esc(s.name)}</span><span class="qr-card-meta">${s.makki?'مكية':'مدنية'}</span><span class="qr-card-play">${ico(on&&!audio.paused?'pause':'play')}</span></button><button type="button" class="qr-card-read" data-rd="${s.id}" aria-label="قراءة وتفسير سورة ${esc(s.name)}">قراءة</button><a class="qr-card-dl" href="${url(r,s.id)}" data-dl="${s.id}" target="_blank" rel="noopener" download aria-label="تحميل سورة ${esc(s.name)} MP3">${ico('dl')}</a></div>`}).join('')}
function renderAll(){renderReciters();renderGrid();renderResume()}
$('reciters').addEventListener('click',e=>{const m=e.target.closest('[data-r]'),f=e.target.closest('[data-f]'),pp=e.target.closest('[data-p]');if(m){reciterId=m.dataset.r;renderReciters();renderGrid()}else if(pp){const id=pp.dataset.p;pins=pins.includes(id)?pins.filter(x=>x!==id):[...pins,id];store.set('quran-pins.v1',pins);renderReciters();const _p=$('reciters').querySelector('[data-p="'+id+'"]');if(_p)_p.classList.add('qr-pulse');buzz(10)}else if(f){const id=f.dataset.f;favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];store.set('quran-favs.v1',favs);renderReciters();const _h=$('reciters').querySelector('[data-f="'+id+'"]');if(_h)_h.classList.add('qr-pulse');buzz(10)}});
$('grid').addEventListener('click',e=>{const d=e.target.closest('[data-dl]');if(d){e.preventDefault();e.stopPropagation();downloadSurah(reciterId,+d.dataset.dl);return}const b=e.target.closest('[data-s]');if(!b)return;const s=+b.dataset.s;if(cur&&cur.reciter===reciterId&&cur.surah===s)toggle();else play(reciterId,s)});
$('rsearch').oninput=e=>{rq=e.target.value;rlimit=24;renderReciters()};$('more').onclick=()=>{rlimit+=48;renderReciters()};
function applyTheme(t){document.documentElement.dataset.theme=t;const b=$('theme');b.textContent=t==='dark'?'☀':'☾';b.setAttribute('aria-label',t==='dark'?'الوضع النهاري':'الوضع الليلي');const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#0c1016':'#1c2c44'}
$('theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';store.set('quran-theme.v1',t);applyTheme(t)};applyTheme(document.documentElement.dataset.theme==='dark'?'dark':'light');
$('favbtn').onclick=()=>{onlyFav=!onlyFav;renderReciters()};$('search').oninput=renderGrid;

function setRep(v){repN=v;repLeft=v;store.set('quran-repeat.v1',v);updRep()}
function updRep(){const e=$('repst');if(!e)return;e.textContent=repN?(repLeft>0?'متبقي '+ar(repLeft)+' تكرار بعد هذه المرة':'التكرار: '+ar(repN)+' مرة إضافية'):''}
let toastT=0;function toast(m,keep){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);if(!keep)toastT=setTimeout(()=>{t.hidden=true},4000)}
const safeName=s=>s.replace(/[\\/:*?"<>|]/g,'').trim();
let dling=false;
async function downloadSurah(rid,s){if(dling){toast('فيه تحميل شغال دلوقتي، استنى لحد ما يخلص.');return}const r=rec(rid),su=sur(s),u=url(r,s),name=safeName('سورة '+su.name+' - '+r.name)+'.mp3';dling=true;toast('بدأ تحميل سورة '+su.name+'…',true);
try{const res=await fetch(u);if(!res.ok)throw new Error(res.status);const total=+res.headers.get('content-length')||0;let blob;
if(res.body&&res.body.getReader){const rd2=res.body.getReader(),parts=[];let got=0;for(;;){const x=await rd2.read();if(x.done)break;parts.push(x.value);got+=x.value.length;if(total){toast('جاري التحميل '+ar(Math.round(got/total*100))+'٪ · سورة '+su.name,true);dlFill(s,got/total)}}blob=new Blob(parts,{type:'audio/mpeg'})}else blob=await res.blob();
const o=URL.createObjectURL(blob),l=document.createElement('a');l.href=o;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(o),60000);toast('تم تحميل سورة '+su.name+' ✓ (شوفه في التحميلات)')}
catch(e){toast('تعذّر التحميل المباشر، هفتح الملف في صفحة جديدة وتقدر تحفظه من هناك.');window.open(u,'_blank','noopener')}
dling=false;dlFill(s,0)}
/* ===== التحكم من الإشعارات وشاشة القفل ===== */
const MS='mediaSession'in navigator;
function actAudio(){return(ap&&!ay.paused)||(ap&&!audio.src)?ay:audio}
const MSART=[{src:'1-soft-192.png',sizes:'192x192',type:'image/png'},{src:'2-soft-512.png',sizes:'512x512',type:'image/png'}];
function mediaMeta(){if(!MS||!cur)return;try{const r=rec(cur.reciter),s=sur(cur.surah);navigator.mediaSession.metadata=new MediaMetadata({title:'سورة '+s.name,artist:r.name,album:'اسمع القرآن',artwork:MSART})}catch(e){}}
function mediaAyah(s,n){if(!MS)return;try{navigator.mediaSession.metadata=new MediaMetadata({title:'سورة '+sur(s).name+' - آية '+ar(n),artist:'اسمع القرآن',album:'القرآن الكريم',artwork:MSART})}catch(e){}}
if(MS){const H=(a,f)=>{try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}};
H('play',()=>{actAudio().play().catch(()=>{})});H('pause',()=>{actAudio().pause()});
H('previoustrack',()=>{if(!ap)step(-1)});H('nexttrack',()=>{if(!ap)step(1)});
H('seekbackward',d=>{const t=actAudio();t.currentTime=Math.max(0,t.currentTime-((d&&d.seekOffset)||15))});
H('seekforward',d=>{const t=actAudio();t.currentTime=Math.min(t.duration||0,t.currentTime+((d&&d.seekOffset)||15))});
H('seekto',d=>{if(d&&d.seekTime!=null)actAudio().currentTime=d.seekTime});
H('stop',()=>{try{if(ap)stopAyah();else if(window.__qr)window.__qr.close()}catch(e){}try{navigator.mediaSession.playbackState='none'}catch(e){}});
let lp=0;audio.addEventListener('timeupdate',()=>{const n=Date.now();if(n-lp<1000||!audio.duration)return;lp=n;try{navigator.mediaSession.setPositionState({duration:audio.duration,position:Math.min(audio.currentTime,audio.duration),playbackRate:audio.playbackRate||1})}catch(e){}});
audio.addEventListener('play',()=>{navigator.mediaSession.playbackState='playing'});audio.addEventListener('pause',()=>{navigator.mediaSession.playbackState='paused'})}
/* ===== قراءة + تفسير + بحث بالكلمة + صوت الآية + وضع المعلم ===== */
const EV='https://everyayah.com/data/',API='https://api.alquran.cloud/v1/';
const AR=[['alafasy','مشاري العفاسي','Alafasy_128kbps'],['abdulbasit','عبد الباسط عبد الصمد','Abdul_Basit_Murattal_192kbps'],['husary','محمود خليل الحصري','Husary_128kbps'],['minshawi','محمد صديق المنشاوي','Minshawy_Murattal_128kbps'],['maher','ماهر المعيقلي','MaherAlMuaiqly128kbps'],['sudais','عبد الرحمن السديس','Abdurrahmaan_As-Sudais_192kbps'],['saad','سعد الغامدي','Ghamadi_40kbps'],['yasser','ياسر الدوسري','Yasser_Ad-Dussary_128kbps'],['nasser','ناصر القطامي','Nasser_Alqatami_128kbps'],['shuraym','سعود الشريم','Saood_ash-Shuraym_128kbps'],['hudhaify','علي الحذيفي','Hudhaify_128kbps'],['ayyoub','محمد أيوب','Muhammad_Ayyoub_128kbps'],['shatri','أبو بكر الشاطري','Abu_Bakr_Ash-Shaatree_128kbps'],['ajmi','أحمد العجمي','Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net'],['rifai','هاني الرفاعي','Hani_Rifai_192kbps'],['budair','صلاح البدير','Salah_Al_Budair_128kbps']];
const TF=[['ar.muyassar','التفسير الميسر'],['ar.jalalayn','تفسير الجلالين'],['ar.waseet','التفسير الوسيط'],['ar.baghawi','تفسير البغوي'],['ar.qurtubi','تفسير القرطبي'],['sp:ar-tafsir-al-tabari','تفسير الطبري · جامع البيان'],['sp:ar-tafsir-ibn-kathir','تفسير ابن كثير'],['sp:ar-tafseer-al-qurtubi','تفسير القرطبي (كامل)'],['sp:ar-tafsir-al-baghawi','تفسير البغوي (كامل)'],['sp:ar-tafsir-al-wasit','الوسيط للواحدي'],['sp:al-wajiz-wahidi','الوجيز للواحدي'],['sp:al-basit','البسيط للواحدي'],['sp:tafsir-al-razi','مفاتيح الغيب للرازي'],['sp:tafsir-al-baydawi','أنوار التنزيل للبيضاوي'],['sp:tafsir-al-nasafi','مدارك التنزيل للنسفي'],['sp:al-muharrar-al-wajiz-ibn-atiyyah','المحرر الوجيز لابن عطية'],['sp:tafsir-ibn-juzay','التسهيل لعلوم التنزيل لابن جزي'],['sp:al-bahr-al-muhit','البحر المحيط لأبي حيان'],['sp:ar-tafsir-al-tha-alibi','الكشف والبيان للثعلبي'],['sp:tafsir-al-mawardi','النكت والعيون للماوردي'],['sp:tafsir-al-samarqandi','بحر العلوم للسمرقندي'],['sp:tafsir-al-sam-ani','تفسير السمعاني'],['sp:tafsir-ibn-al-jawzi','زاد المسير لابن الجوزي'],['sp:tafsir-ibn-al-qayyim','تفسير ابن القيم'],['sp:al-durr-al-manthur','الدر المنثور للسيوطي'],['sp:fath-al-qadir-al-shawkani','فتح القدير للشوكاني'],['sp:tafsir-al-alusi','روح المعاني للألوسي'],['sp:al-kashshaf-al-zamakhshari','الكشاف للزمخشري'],['sp:tafsir-abi-al-su-ood','إرشاد العقل السليم لأبي السعود'],['sp:al-dur-al-masun-lil-samin-al-halabi','الدر المصون للسمين الحلبي'],['sp:nazam-al-durar-al-biqa-i','نظم الدرر للبقاعي'],['sp:al-lubab-fi-ulum-al-kitab','اللباب في علوم الكتاب'],['sp:fath-al-bayan-li-al-qanuji','فتح البيان لصديق خان'],['sp:tafsir-ibn-abi-hatim','تفسير ابن أبي حاتم'],['sp:tafsir-ibn-abi-zamanin','تفسير ابن أبي زمنين'],['sp:ar-tafseer-tanwir-al-miqbas','تنوير المقباس'],['en.sahih','ترجمة المعاني · English (Saheeh International)'],['fr.hamidullah','ترجمة المعاني · Français (Hamidullah)'],['es.cortes','ترجمة المعاني · Español (Cortés)'],['tr.diyanet','ترجمة المعاني · Türkçe (Diyanet)'],['ur.jalandhry','ترجمة المعاني · اردو (جالندھری)'],['id.indonesian','ترجمة المعاني · Indonesia (Kemenag)'],['de.bubenheim','ترجمة المعاني · Deutsch (Bubenheim & Elyas)'],['ru.kuliev','ترجمة المعاني · Русский (Кулиев)'],['bn.bengali','ترجمة المعاني · বাংলা (মুহিউদ্দীন খান)'],['fa.makarem','ترجمة المعاني · فارسی (مکارم شیرازی)'],['ms.basmeih','ترجمة المعاني · Melayu (Basmeih)'],['hi.hindi','ترجمة المعاني · हिन्दी (फ़ारूक़ ख़ान)'],['zh.jian','ترجمة المعاني · 中文 (马坚)'],['ml.abdulhameed','ترجمة المعاني · മലയാളം (അബ്ദുൽ ഹമീദ്)'],['ta.tamil','ترجمة المعاني · தமிழ் (Jan Turst)'],['sw.barwani','ترجمة المعاني · Kiswahili (Al-Barwani)'],['so.abduh','ترجمة المعاني · Somali (Abduh)'],['ha.gumi','ترجمة المعاني · Hausa (Gumi)'],['ug.saleh','ترجمة المعاني · ئۇيغۇر (Saleh)'],['sq.nahi','ترجمة المعاني · Shqip (Nahi)'],['bs.korkut','ترجمة المعاني · Bosanski (Korkut)'],['nl.keyzer','ترجمة المعاني · Nederlands (Keyzer)'],['it.piccardo','ترجمة المعاني · Italiano (Piccardo)'],['pt.elhayek','ترجمة المعاني · Português (El-Hayek)'],['sv.bernstrom','ترجمة المعاني · Svenska (Bernström)'],['th.thai','ترجمة المعاني · ไทย (King Fahad)'],['ja.japanese','ترجمة المعاني · 日本語'],['ko.korean','ترجمة المعاني · 한국어'],['az.mammadaliyev','ترجمة المعاني · Azərbaycan (Məmmədəliyev)'],['cs.hrbek','ترجمة المعاني · Čeština (Hrbek)'],['pl.bielawskiego','ترجمة المعاني · Polski (Bielawski)'],['ro.grigore','ترجمة المعاني · Română (Grigore)'],['no.berg','ترجمة المعاني · Norsk (Berg)']];
const HUS='Husary_128kbps',KIDS='Minshawy_Teacher_128kbps';
const arec=id=>AR.find(x=>x[0]===id);
const FF=[['amiri','خط أميري (عادي)','"Amiri","Scheherazade New",serif'],['quran','خط المصحف (أميري قرآن)','"Amiri Quran","Amiri",serif'],['sch','شهرزاد (واضح للأطفال)','"Scheherazade New","Amiri",serif'],['naskh','نسخ بسيط','"Noto Naskh Arabic","Traditional Arabic",serif']];
let fs=store.get('quran-fs.v1',26),ff=store.get('quran-ff.v1','amiri');if(!(fs>=18&&fs<=64))fs=26;if(!FF.some(x=>x[0]===ff))ff='amiri';
function applyFont(){const el=document.documentElement;el.style.setProperty('--qr-fs',fs+'px');el.style.setProperty('--qr-ff',FF.find(x=>x[0]===ff)[2]);const l=document.getElementById('fslab');if(l)l.textContent=ar(fs)}
applyFont();
let ayR=store.get('quran-ayah-reciter.v1',null),tfId=store.get('quran-tafsir.v1','ar.muyassar'),spd=store.get('quran-speed.v1',1);
if(!arec(ayR))ayR=null;if(!TF.some(t=>t[0]===tfId))tfId='ar.muyassar';
const ay=new Audio();ay.preload='auto';var ayRep=+store.get('quran-ayrep.v1',0)||0,ayLeft=0;
let rd=null,ap=null,tm=null,tmr=0,Q=null,qlim=30,qres=[];
const jc={};
function getJ(u){if(!jc[u])jc[u]=fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{delete jc[u];throw e});return jc[u]}
const stripB=(t,s,n)=>{t=t.replace(/\ufeff/g,'').trim();if(n===1&&s!==1&&s!==9)t=t.split(/\s+/).slice(4).join(' ');return t};
const nq=s=>s.replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').trim();
const aFolder=()=>(arec(ayR||(arec(reciterId)?reciterId:'alafasy'))||arec('alafasy'))[2];
const ayUrl=(f,s,n)=>EV+f+'/'+pad(s)+pad(n)+'.mp3';
function stopAyah(keepStat){ay.pause();clearTimeout(tmr);ap=null;if(!keepStat)tm=null;mark()}
function playAyah(s,n,mode,folder){if(mode==='one'||mode==='all')ayLeft=ayRep;if(!audio.paused)audio.pause();clearTimeout(tmr);ap={s,n,mode};const rt=(mode==='teach'&&tm&&tm.kind==='kids')?1:spd;ay.defaultPlaybackRate=rt;ay.src=ayUrl(folder||aFolder(),s,n);mediaAyah(s,n);ay.playbackRate=rt;ay.play().catch(()=>{});mark()}
function mark(){document.querySelectorAll('[data-ap],[data-sp]').forEach(b=>{let s,n;if(b.dataset.ap){s=rd&&rd.s;n=+b.dataset.ap}else{[s,n]=b.dataset.sp.split(':').map(Number)}const on=ap&&ap.s===s&&ap.n===n&&!ay.paused;b.setAttribute('aria-pressed',!!on);if(b.classList.contains('qr-ico')){if(b.dataset.ap)b.innerHTML=ico(on?'pause':'play')}else{b.innerHTML=on?ico('pause')+' إيقاف':ico('play')+' استمع'}});
document.querySelectorAll('.qr-ay').forEach(a=>{a.classList.toggle('is-on',!!(rd&&ap&&ap.s===rd.s&&+a.dataset.n===ap.n))});
const st=$('tstat');if(st){st.textContent=tm?tm.msg||'':''}const pa=$('playall');if(pa)pa.innerHTML=(ap&&ap.mode==='all'&&!ay.paused)?ico('pause')+' إيقاف':ico('play')+' تشغيل الآيات بالترتيب'}
ay.addEventListener('ended',()=>{if(!ap)return;const {s,n,mode}=ap;if((mode==='one'||mode==='all')&&ayRep!==0&&ayLeft!==0&&!plRun){if(ayLeft>0)ayLeft--;ay.currentTime=0;ay.play().catch(function(){});return}if(mode==='one'){ap=null;mark();return}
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
function startTeach(from){if(!rd||!rd.ayahs)return;const N=rd.ayahs.length;let a=from||Math.max(1,Math.min(N,+$('qzfrom').value||1)),b=Math.max(a,Math.min(N,+$('qzto').value||N));if(from){$('qzfrom').value=a;if(+$('qzto').value<a)$('qzto').value=N;b=Math.max(a,Math.min(N,+$('qzto').value||N))}
stopAyah();tm={kind:$('tkind').value,n:a,to:b,k:0,listen:+$('tlisten').value||1,msg:''};teachNext()}
const ICO={pause:'<rect x="8" y="5" width="3.2" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="12.8" y="5" width="3.2" height="14" rx="1.2" fill="currentColor" stroke="none"/>',play:'<path d="M8 5.2l10.5 6.8L8 18.8z" fill="currentColor" stroke="none"/>',book:'<path d="M12 6.6S9.8 4.6 4.6 4.6v12.9c5.2 0 7.4 2 7.4 2s2.2-2 7.4-2V4.6c-5.2 0-7.4 2-7.4 2z"/><path d="M12 6.6v12.9"/>',add:'<path d="M4 7h9.5M4 12h6.5M4 17h6.5"/><path d="M17.5 11.5v6M14.5 14.5h6"/>',share:'<circle cx="17.6" cy="6.2" r="2.3"/><circle cx="6.4" cy="12" r="2.3"/><circle cx="17.6" cy="17.8" r="2.3"/><path d="M8.4 10.9l6.9-3.3M8.4 13.1l6.9 3.3"/>',img:'<rect x="3.6" y="5.2" width="16.8" height="13.6" rx="2.6"/><circle cx="8.9" cy="10" r="1.5"/><path d="M4.8 16.8l4-4 2.8 2.8 2.9-2.3 4.4 3.7"/>',bookmark:'<path d="M7 4.6h10v15.2l-5-3.4-5 3.4z"/>',asbab:'<path d="M6 4.8h9.5a2 2 0 012 2v12.4H8a2 2 0 01-2-2z"/><path d="M6 15.2h11.5"/>',open:'<path d="M5 12h12"/><path d="M12 6.5L17.5 12 12 17.5"/>',next:'<path d="M6.5 5v14"/><path d="M18.5 5.5L9.8 12l8.7 6.5z" fill="currentColor" stroke="none"/>',prev:'<path d="M17.5 5v14"/><path d="M5.5 5.5l8.7 6.5-8.7 6.5z" fill="currentColor" stroke="none"/>',shuffle:'<path d="M16 3.5h5v5"/><path d="M4 20L21 3.5"/><path d="M21 15.5v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',dl:'<path d="M12 4v11"/><path d="M7.5 11.5L12 16l4.5-4.5"/><path d="M5 20h14"/>',stop:'<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none"/>',up:'<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>',down:'<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',star:'<path d="M12 3.4l2.6 5.3 5.8.9-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.9z"/>'};
function ico(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICO[n]||'')+'</svg>'}
function ayHtml(a){const nm=esc(sur(rd.s).name);return`<article class="qr-ay" id="ay-${a.n}" data-n="${a.n}"><div class="qr-ay-t">${esc(a.t)} <span class="qr-ay-no">﴿${ar(a.n)}﴾</span></div><div class="qr-ay-b"><button type="button" class="qr-mini qr-ico" data-ap="${a.n}" aria-pressed="false" aria-label="استمع" title="استمع">${ico('play')}</button><button type="button" class="qr-mini qr-ico" data-at="${a.n}" aria-expanded="false" aria-label="تفسير" title="تفسير">${ico('book')}</button><button type="button" class="qr-mini qr-ico" data-pla="${a.n}" aria-label="أضف لقائمة" title="أضف لقائمة">${ico('add')}</button><button type="button" class="qr-mini qr-ico" data-sb="${a.n}" aria-expanded="false" hidden aria-label="سبب النزول" title="سبب النزول">${ico('asbab')}</button><button type="button" class="qr-mini qr-ico" data-bm="${a.n}" aria-pressed="false" aria-label="علّم" title="علّم">${ico('bookmark')}</button><button type="button" class="qr-mini qr-ico" data-sh="${a.n}" aria-label="مشاركة" title="مشاركة">${ico('share')}</button><button type="button" class="qr-mini qr-ico" data-img="${a.n}" data-s="${rd.s}" data-name="${nm}" aria-label="صورة" title="صورة">${ico('img')}</button></div><div class="qr-ay-tf" id="tf-${a.n}" hidden></div><div class="qr-ay-tf qr-sbab" id="sb-${a.n}" hidden></div></article>`}
function selOpts(list,cur){return list.map(x=>`<option value="${x[0]}"${x[0]===cur?' selected':''}>${esc(x[1])}</option>`).join('')}
function openReader(s,focus){stopAyah();rd={s,ayahs:null,open:{},all:false};const su=sur(s),cur=ayR||(arec(reciterId)?reciterId:'alafasy');const el=$('reader');el.hidden=false;el.classList.toggle('qr-hz',window.__hzOn===true);
el.innerHTML=`<div class="qr-row-h"><h2 class="qr-h2">قراءة سورة ${esc(su.name)}</h2><button type="button" class="qr-chip" id="rclose">إغلاق ${ico('x')}</button></div>
<div class="qr-tools"><label class="qr-lab">قارئ الآيات<select class="qr-sel" id="ayrec">${AR.map(x=>`<option value="${x[0]}"${x[0]===cur?' selected':''}>${esc(x[1])}</option>`).join('')}</select></label>
<label class="qr-lab">التفسير والترجمة<select class="qr-sel" id="tfsel">${selOpts(TF,tfId)}</select></label>
<label class="qr-lab">السرعة<select class="qr-sel" id="spd"><option value="1"${spd===1?' selected':''}>عادية</option><option value="0.75"${spd===0.75?' selected':''}>بطيئة ٠٫٧٥×</option><option value="0.6"${spd===0.6?' selected':''}>أبطأ ٠٫٦×</option></select></label></div>
<div class="qr-tools qr-fontrow"><div class="qr-lab">حجم الخط<div class="qr-fsr"><button type="button" class="qr-chip" id="fsm" aria-label="تصغير الخط">أ−</button><input type="range" id="fsr" min="18" max="64" step="2" value="${fs}" aria-label="حجم الخط"><button type="button" class="qr-chip" id="fsp" aria-label="تكبير الخط">أ+</button><span class="qr-fsl" id="fslab">${ar(fs)}</span></div></div><label class="qr-lab">نوع الخط<select class="qr-sel" id="ffsel">${FF.map(x=>`<option value="${x[0]}"${x[0]===ff?' selected':''}>${esc(x[1])}</option>`).join('')}</select></label></div>
<div class="qr-actions"><button type="button" class="qr-chip" id="playall">${ico('play')} تشغيل الآيات بالترتيب</button><button type="button" class="qr-chip" id="alltf" aria-pressed="false">عرض التفسير لكل الآيات</button><button type="button" class="qr-chip" id="hztog" aria-pressed="false">${ico('eye')} وضع الحفظ</button></div><div class="qr-hzctl" id="hzctl" hidden><button type="button" class="qr-chip" id="hzprev">→ السابق</button><button type="button" class="qr-chip" id="hznext">التالي ←</button><button type="button" class="qr-chip" id="hzall">اكشف الكل</button><span class="qr-hzstat" id="hzstat">اضغط على الآية عشان تظهر</span></div>
<div class="qr-tools"><label class="qr-lab">تكرار كل آية (للحفظ)<select class="qr-sel" id="ayrep" aria-label="تكرار الآية">${selOpts([[0,"بدون تكرار"],[2,"٣ مرات"],[4,"٥ مرات"],[9,"١٠ مرات"],[-1,"بلا نهاية"]],ayRep)}</select></label></div>
<div id="roff" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0"><button type="button" class="qr-chip" id="dlbtn">⬇ تحميل السورة للاستماع أوفلاين</button><span class="qr-fsl" id="dlnote"></span></div>
<p class="qr-note qr-hint">المس أي آية عشان تظهر أدواتها، واضغط مطوّل على أي أيقونة عشان تعرف وظيفتها.</p>

<p class="qr-err" id="rerr" role="alert" hidden></p><div class="qr-bsm" id="rbsm" hidden>بسم الله الرحمن الرحيم</div><div id="rbody" class="qr-rbody"><p class="qr-empty">جاري تحميل الآيات…</p></div>`;
el.scrollIntoView({behavior:'smooth',block:'start'});
getJ(API+'surah/'+s+'/quran-uthmani').then(d=>{if(!rd||rd.s!==s)return;rd.ayahs=d.data.ayahs.map(a=>({n:a.numberInSurah,t:stripB(a.text,s,a.numberInSurah)}));$('rbsm').hidden=(s===1||s===9);$('rbody').innerHTML=rd.ayahs.map(ayHtml).join('');$('qzto').value=rd.ayahs.length;$('qzfrom').value=1;$('qzfrom').max=$('qzto').max=rd.ayahs.length;if(focus){const a=document.getElementById('ay-'+focus);if(a){a.scrollIntoView({block:'center'});a.classList.add('is-hit')}}mark();offPaint();loadAsbab(s)}).catch(()=>{if(!rd||rd.s!==s)return;$('rbody').innerHTML='';const e=$('rerr');e.textContent='تعذّر تحميل نص السورة. تأكد من الاتصال وجرّب تاني.';e.hidden=false})}

const ASB='https://cdn.jsdelivr.net/gh/mostafaahmed97/asbab-al-nuzul-dataset@8657704d68fcd9043c8fbf1b7206962e925fd15b/data/structured/json/';
const ac={};
function getAsb(s){if(!ac[s])ac[s]=fetch(ASB+String(s).padStart(3,'0')+'.json').then(r=>r.ok?r.json():[]).catch(e=>{delete ac[s];throw e});return ac[s]}
function asbFor(list,n){return list.filter(x=>x.ayahs.includes(n))}
function loadAsbab(s){getAsb(s).then(list=>{if(!rd||rd.s!==s||!list.length)return;rd.asb=list;document.querySelectorAll('[data-sb]').forEach(b=>{if(asbFor(list,+b.dataset.sb).length)b.hidden=false})}).catch(()=>{})}
function toggleAsb(n){const box=document.getElementById('sb-'+n),b=document.querySelector('[data-sb="'+n+'"]');if(!box||!rd||!rd.asb)return;if(!box.hidden){box.hidden=true;b.setAttribute('aria-expanded','false');return}
const items=asbFor(rd.asb,n);box.innerHTML='<div class="qr-tf-h">سبب النزول</div>'+items.map(x=>x.occasions.map(o=>esc(o)).join('\n\n— — —\n\n')).join('\n\n— — —\n\n')+'<div class="qr-src">المصدر: «صحيح أسباب النزول» لإبراهيم العلي</div>';box.hidden=false;b.setAttribute('aria-expanded','true')}
function closeReader(){stopAyah();rd=null;$('reader').hidden=true;$('reader').innerHTML=''}
async function showTf(n,force){const box=document.getElementById('tf-'+n);if(!box||!rd)return;const s=rd.s,ed=tfId;box.hidden=false;box.textContent='جاري تحميل التفسير…';
if(ed.indexOf('sp:')===0){const slug=ed.slice(3),nm=(TF.find(t=>t[0]===ed)||[])[1]||'';try{const r=await fetch('https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1.2.3/tafsir/'+slug+'/'+s+'/'+n+'.json');if(!r.ok)throw 0;const j=await r.json();if(!rd||rd.s!==s||ed!==tfId)return;const src='<div class="qr-tf-src" style="margin-top:8px;font-size:12px;color:#8fa3c4;line-height:1.7">المصدر: '+esc(nm)+' — نصّ تراثي من tafsir_api (quran.com / QUL) · '+esc(sur(s).name)+' آية '+ar(n)+' <a href="https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1.2.3/tafsir/'+slug+'/'+s+'/'+n+'.json" target="_blank" rel="noopener" style="color:#9cc4ff">تحقق ↗</a></div>';box.innerHTML='<div class="qr-tf-h">'+esc(nm)+'</div><div class="qr-tf-txt">'+esc(j.text||'')+'</div>'+src;rd.open[n]=1;const b=document.querySelector('[data-at="'+n+'"]');if(b)b.setAttribute('aria-expanded','true')}catch(e){box.textContent='مفيش نص لهذه الآية في هذا التفسير.'}return}
try{const d=await getJ(API+'surah/'+s+'/'+ed);if(!rd||rd.s!==s||ed!==tfId)return;const a=d.data.ayahs.find(x=>x.numberInSurah===n);const _nm=(TF.find(t=>t[0]===ed)||[])[1]||'';const _src='<div class="qr-tf-src" style="margin-top:8px;font-size:12px;color:#8fa3c4;line-height:1.7">المصدر: '+esc(_nm)+' — alquran.cloud · '+esc(sur(s).name)+' آية '+ar(n)+' <a href="https://api.alquran.cloud/v1/ayah/'+s+':'+n+'/'+ed+'" target="_blank" rel="noopener" style="color:#9cc4ff">تحقق ↗</a></div>';const _tr=!/^ar\./.test(ed);const _tx=esc(a&&a.text?a.text:(_tr?'مفيش ترجمة لهذه الآية.':'لا يوجد تفسير منفصل لهذه الآية في هذا الكتاب.'));box.innerHTML='<div class="qr-tf-h">'+esc(_nm)+'</div>'+(_tr?'<div dir="'+(ed.indexOf('ur.')===0?'rtl':'ltr')+'" lang="'+ed.slice(0,2)+'" style="text-align:'+(ed.indexOf('ur.')===0?'right':'left')+'">'+_tx+'</div>'+_src.replace('alquran.cloud','Tanzil.net عبر alquran.cloud').replace(' <a ',' <a href="https://tanzil.net/trans/" target="_blank" rel="noopener" style="color:#9cc4ff">Tanzil ↗</a> <a '):_tx+_src);rd.open[n]=1;const b=document.querySelector('[data-at="'+n+'"]');if(b)b.setAttribute('aria-expanded','true')}catch(e){box.textContent='تعذّر تحميل التفسير.'}}
function hideTf(n){const box=document.getElementById('tf-'+n);if(box){box.hidden=true}delete rd.open[n];const b=document.querySelector('[data-at="'+n+'"]');if(b)b.setAttribute('aria-expanded','false')}
$('reader').addEventListener('click',e=>{if(!rd)return;const t=e.target.closest('button');if(!t)return;
if(t.id==='rclose')return closeReader();
if(t.dataset.ap){const n=+t.dataset.ap;if(ap&&ap.n===n&&ap.s===rd.s&&!ay.paused)stopAyah();else{tm=null;playAyah(rd.s,n,'one')}return}
if(t.dataset.sb){toggleAsb(+t.dataset.sb);return}
if(t.dataset.at){const n=+t.dataset.at;if(rd.open[n])hideTf(n);else showTf(n);return}
if(t.dataset.ab){$('teachp').hidden=false;$('teachbtn').setAttribute('aria-expanded','true');startTeach(+t.dataset.ab);return}
if(t.id==='playall'){if(!rd.ayahs)return;if(ap&&ap.mode==='all'&&!ay.paused){stopAyah();t.innerHTML=ico('play')+' تشغيل الآيات بالترتيب'}else{tm=null;playAyah(rd.s,1,'all');focusAy(1);t.innerHTML=ico('pause')+' إيقاف'}return}
if(t.id==='alltf'){if(!rd.ayahs)return;rd.all=!rd.all;t.setAttribute('aria-pressed',rd.all);t.textContent=rd.all?'إخفاء كل التفاسير':'عرض التفسير لكل الآيات';rd.ayahs.forEach(a=>rd.all?showTf(a.n):hideTf(a.n));return}
if(t.id==='teachbtn'){const p=$('teachp');p.hidden=!p.hidden;t.setAttribute('aria-expanded',!p.hidden);return}
if(t.id==='tgo')return startTeach();
if(t.id==='fsm'){setFs(fs-2);return}if(t.id==='fsp'){setFs(fs+2);return}
if(t.id==='tstop'){stopAyah();const st=$('tstat');if(st)st.textContent='';return}});
function setFs(v){fs=Math.max(18,Math.min(64,v));store.set('quran-fs.v1',fs);applyFont();const r=document.getElementById('fsr');if(r)r.value=fs}
$('reader').addEventListener('input',e=>{if(e.target.id==='fsr')setFs(+e.target.value)});
$('reader').addEventListener('change',e=>{const t=e.target;if(t.id==='ayrep'){ayRep=+t.value;ayLeft=ayRep;store.set('quran-ayrep.v1',ayRep);toast(ayRep===0?'من غير تكرار للآيات.':(ayRep<0?'الآية هتتكرر لحد ما توقفها.':'كل آية هتتشغّل '+ar(ayRep+1)+' مرات.'));return}if(t.id==='ffsel'){ff=t.value;store.set('quran-ff.v1',ff);applyFont();return}if(t.id==='ayrec'){ayR=t.value;store.set('quran-ayah-reciter.v1',ayR);offPaint()}
else if(t.id==='spd'){spd=+t.value;store.set('quran-speed.v1',spd);if(!(tm&&tm.kind==='kids'))ay.playbackRate=spd}
else if(t.id==='tfsel'){tfId=t.value;store.set('quran-tafsir.v1',tfId);if(rd){Object.keys(rd.open).forEach(n=>showTf(+n))}}});
$('grid').addEventListener('click',e=>{const b=e.target.closest('[data-rd]');if(b){e.stopPropagation();openReader(+b.dataset.rd)}},true);
/* بحث بالكلمة */
function loadQ(){return getJ(API+'quran/quran-simple-clean').then(d=>{if(Q)return Q;Q=[];d.data.surahs.forEach(su=>su.ayahs.forEach(a=>{const t=stripB(a.text,su.number,a.numberInSurah);Q.push({s:su.number,n:a.numberInSurah,t,w:t.split(/\s+/),nt:nq(t)})}));return Q})}
let qtimer=0,qseq=0;

/* ---- unified search: Quran + hadith (Bukhari/Muslim) + sharh ---- */
const UNI={files:['3-morebukhari-1.js','4-morebukhari-2.js','5-morebukhari-3.js','6-morebukhari-4.js','7-morebukhari-5.js','8-moremuslim-1.js','9-moremuslim-2.js','10-moremuslim-3.js','11-moremuslim-4.js','12-moremuslim-5.js'],sharh:['sharh-bukhari.js','sharh-muslim.js'],loaded:{},done:0,busy:0,res:null,fail:0,pending:null};
const uniTotal=()=>UNI.files.length+UNI.sharh.length;
const uniNeed=()=>UNI.done<uniTotal();
const bookName=b=>b==='bukhari'?'صحيح البخاري':'صحيح مسلم';
function uniProgress(){const c=$('qcount');if(c&&uniNeed())c.textContent='بندوّر في الأحاديث والشرح… ('+ar(UNI.done)+' من '+ar(uniTotal())+')'}
function uniCount(){const c=$('qcount');if(!c)return;c.textContent=qres.length?'النتائج: '+ar(qres.length)+' آية':'مفيش آية فيها الكلمة دي.'}
function uniLoad(){
 if(!uniNeed()||UNI.busy)return;
 UNI.busy=1;uniProgress();
 for(let i=0;i<uniTotal();i++){
  if(UNI.loaded[i])continue;
  const f=i<UNI.files.length?UNI.files[i]:UNI.sharh[i-UNI.files.length];
  const sc=document.createElement('script');sc.src=f;sc.async=true;
  const fin=function(ok){if(UNI.loaded[i])return;UNI.loaded[i]=ok?1:2;UNI.done++;if(!ok)UNI.fail++;uniProgress();
   if(UNI.done>=uniTotal()){UNI.busy=0;uniCount()}
   if(UNI.pending)uniRun(UNI.pending.q,UNI.pending.seq);
  };
  sc.onload=function(){fin(1)};
  sc.onerror=function(){fin(0)};
  document.head.appendChild(sc);
 }
}
function uniSearchNow(q){
 const k=nq(q),had=[],shr=[];
 for(const f of UNI.files){
  const arr=(window.MP||{})[f]||(window.MP||{})[f.replace(/^\d+-/,'')]||[];
  const bk=f.indexOf('bukhari')>-1?'bukhari':'muslim';
  for(let i=0;i<arr.length;i++){const it=arr[i];if(nq(it[1]).indexOf(k)>-1){had.push({b:bk,n:it[0],t:it[1]});if(had.length>=300)break}}
 }
 const maps=[['bukhari',window.SHB||{}],['muslim',window.SHM||{}]];
 for(const m of maps){const bk=m[0],mp=m[1];let c=0;for(const kk in mp){if(nq(mp[kk]).indexOf(k)>-1){shr.push({b:bk,n:+kk,t:mp[kk]});if(++c>=200)break}}}
 return {had:had,shr:shr,q:q};
}
function uniRun(q,seq){
 const k=nq(q);
 if(k.length<3){UNI.pending=null;uniPaint(q);return}
 UNI.pending={q:q,seq:seq};
 if(seq!==qseq)return;
 UNI.res=uniSearchNow(q);
 uniPaint(q);
 if(uniNeed())uniLoad();
}
function uniPaint(q){
 const out=$('qres');if(!out)return;
 if(!UNI.res||UNI.res.q!==q)return;
 const had=UNI.res.had,shr=UNI.res.shr,loading=uniNeed();
 let h='';
 h+='<div class="qr-tf-h" style="margin-top:18px">الأحاديث ('+ar(had.length)+(loading?' — لسه بيحمّل':'')+')</div>';
 h+=had.length?had.slice(0,20).map(function(x){return '<article class="qr-hit"><div class="qr-hit-h">'+esc(bookName(x.b))+' · حديث '+ar(x.n)+'</div><div class="qr-hit-t">'+esc(x.t.length>240?x.t.slice(0,240)+'…':x.t)+'</div></article>'}).join(''):'<p class="qr-note">'+(loading?'بندوّر في الأحاديث…':'مفيش حديث فيه الكلمة دي.')+'</p>';
 h+='<div class="qr-tf-h" style="margin-top:18px">الشرح ('+ar(shr.length)+(loading?' — لسه بيحمّل':'')+')</div>';
 h+=shr.length?shr.slice(0,10).map(function(x){return '<article class="qr-hit"><div class="qr-hit-h">شرح '+esc(bookName(x.b))+' · حديث '+ar(x.n)+'</div><div class="qr-hit-t">'+esc(x.t.length>240?x.t.slice(0,240)+'…':x.t)+'</div></article>'}).join(''):'<p class="qr-note">'+(loading?'بندوّر في الشرح…':'مفيش شرح فيه الكلمة دي.')+'</p>';
 h+='<p class="qr-hd-day" style="margin-top:14px">الأحاديث: صحيح البخاري وصحيح مسلم (hadith-json) · الشرح: الموسوعة الحديثية — الدرر السنية (hadeethenc.com).</p>';
 out.insertAdjacentHTML('beforeend',h);
}
function runQ(){const raw=$('qsearch').value,q=nq(raw),out=$('qres'),cnt=$('qcount');const seq=++qseq;if(q.length<2){qres=[];out.innerHTML='';cnt.textContent='';$('qmore').hidden=true;return}
cnt.textContent='جاري البحث…';loadQ().then(()=>{if(seq!==qseq)return;const whole=$('qwhole').getAttribute('aria-pressed')==='true';qres=Q.filter(x=>whole?(' '+x.nt+' ').includes(' '+q+' '):x.nt.includes(q));qlim=30;renderQ(q);uniRun(q,seq)}).catch(()=>{cnt.textContent='تعذّر تحميل نص القرآن للبحث. جرّب تاني.'})}
function hl(x,q){const toks=q.split(/\s+/);return x.w.map(w=>{const n=nq(w);return toks.some(k=>n.includes(k))?'<mark>'+esc(w)+'</mark>':esc(w)}).join(' ')}
function renderQ(q){const out=$('qres'),cnt=$('qcount');cnt.textContent=qres.length?'النتائج: '+ar(qres.length)+' آية':'مفيش آية فيها الكلمة دي.';
out.innerHTML=qres.slice(0,qlim).map(x=>`<article class="qr-hit"><div class="qr-hit-h">سورة ${esc(sur(x.s).name)} · آية ${ar(x.n)}</div><div class="qr-ay-t qr-hit-t">${hl(x,q)}</div><div class="qr-ay-b is-open"><button type="button" class="qr-mini qr-ico" data-sp="${x.s}:${x.n}" aria-pressed="false" aria-label="استمع" title="استمع">${ico('play')}</button><button type="button" class="qr-mini qr-ico" data-go="${x.s}:${x.n}" aria-label="افتح في السورة" title="افتح في السورة">${ico('open')}</button></div></article>`).join('');$('qmore').hidden=qres.length<=qlim;mark();uniPaint(nq($('qsearch').value))}
$('qsearch').addEventListener('input',()=>{clearTimeout(qtimer);qtimer=setTimeout(runQ,250)});$('qsearch').addEventListener('focus',()=>{loadQ().catch(()=>{})},{once:true});
$('qwhole').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');b.classList.toggle('is-on');runQ()};
$('qmore').onclick=()=>{qlim+=30;renderQ(nq($('qsearch').value))};
/* بحث داخل التفسير الميسر */
let TFQ=null,tfqLim=20,tfqRes=[],tfqSeq=0;
function loadTFQ(){if(TFQ)return Promise.resolve(TFQ);return getJ(API+'quran/ar.muyassar').then(d=>{if(TFQ)return TFQ;TFQ=[];d.data.surahs.forEach(su=>su.ayahs.forEach(x=>{const t=(x.text||'').trim();TFQ.push({s:su.number,n:x.numberInSurah,t,nt:nq(t)})}));return TFQ})}
function tfqSnip(x,q){const toks=q.split(/\s+/).filter(Boolean),w=x.t.split(/\s+/);let i=w.findIndex(z=>{const n=nq(z);return toks.some(k=>n.includes(k))});if(i<0)i=0;const a=Math.max(0,i-12),b=Math.min(w.length,i+22);return(a>0?'… ':'')+w.slice(a,b).map(z=>{const n=nq(z);return toks.some(k=>n.includes(k))?'<mark>'+esc(z)+'</mark>':esc(z)}).join(' ')+(b<w.length?' …':'')}
function tfqPaint(q){const box=$('qtf');if(!box)return;if(!q||q.length<2){box.innerHTML='';return}
box.innerHTML='<div class="qr-tf-h" style="margin-top:18px">التفسير الميسر ('+ar(tfqRes.length)+' آية)</div>'+(tfqRes.length?tfqRes.slice(0,tfqLim).map(x=>'<article class="qr-hit"><div class="qr-hit-h">تفسير سورة '+esc(sur(x.s).name)+' · آية '+ar(x.n)+'</div><div class="qr-hit-t" style="font-size:17px">'+tfqSnip(x,q)+'</div><div class="qr-ay-b is-open" style="display:flex"><button type="button" class="qr-mini qr-ico" data-tfgo="'+x.s+':'+x.n+'" aria-label="افتح في السورة" title="افتح في السورة">'+ico('open')+'</button></div></article>').join('')+(tfqRes.length>tfqLim?'<div class="qr-morewrap"><button type="button" class="qr-chip" id="tfqmore">عرض المزيد من التفسير</button></div>':''):'<p class="qr-note">مفيش تفسير فيه الكلمة دي.</p>')+'<p class="qr-hd-day" style="margin-top:14px">المصدر: التفسير الميسر (مجمع الملك فهد) — alquran.cloud. بيتحمّل مرة واحدة أول بحث (حوالي ٣ ميجا) وبعدها بيشتغل من غير نت.</p>'}
function tfqRun(){const q=nq($('qsearch').value),seq=++tfqSeq,box=$('qtf');if(!box)return;if(q.length<2){box.innerHTML='';return}
box.innerHTML='<p class="qr-note">بندوّر في التفسير…</p>';loadTFQ().then(()=>{if(seq!==tfqSeq)return;const whole=$('qwhole').getAttribute('aria-pressed')==='true';tfqRes=TFQ.filter(x=>whole?(' '+x.nt+' ').includes(' '+q+' '):x.nt.includes(q));tfqLim=20;tfqPaint(q)}).catch(()=>{if(seq===tfqSeq)box.innerHTML='<p class="qr-note">تعذّر تحميل التفسير للبحث. جرّب تاني.</p>'})}
$('qsearch').addEventListener('input',()=>{clearTimeout(tfqT);tfqT=setTimeout(tfqRun,300)});let tfqT=0;
$('qwhole').addEventListener('click',()=>setTimeout(tfqRun,0));
$('qtf').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.id==='tfqmore'){tfqLim+=20;tfqPaint(nq($('qsearch').value))}else if(t.dataset.tfgo){const [s,n]=t.dataset.tfgo.split(':').map(Number);openReader(s,n)}});

$('qres').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.sp){const [s,n]=t.dataset.sp.split(':').map(Number);if(ap&&ap.s===s&&ap.n===n&&!ay.paused)stopAyah();else{tm=null;playAyah(s,n,'one')}}else if(t.dataset.go){const [s,n]=t.dataset.go.split(':').map(Number);openReader(s,n)}});

/* ---- تمييز الآية أثناء التلاوة ---- */
(function(){const st=document.createElement('style');st.id='followcss';st.textContent='.qr-ay{transition:background .25s,border-color .25s,box-shadow .25s}.qr-ay.is-on{background:color-mix(in srgb,var(--gold,#d9b45a) 16%,transparent);border-color:var(--gold,#d9b45a);box-shadow:0 0 0 2px color-mix(in srgb,var(--gold,#d9b45a) 45%,transparent)}.qr-ay.is-on .qr-ay-t{color:var(--gold,#d9b45a)}';document.head.appendChild(st)})();
/* ---- تحميل السورة للاستماع أوفلاين ---- */
const OK_OFF='quran-offline.v1',OAC='qr-audio-v1';
const OFF={busy:null,pct:0};
function offMap(){try{return JSON.parse(localStorage.getItem(OK_OFF)||'{}')||{}}catch(e){return {}}}
function offSave(m){try{localStorage.setItem(OK_OFF,JSON.stringify(m))}catch(e){}}
function mb(b){return (b/1048576).toFixed(1).replace('.',',')}
function offKey(){return rd?rd.s+':'+aFolder():''}
function offPaint(){
 const btn=$('dlbtn'),note=$('dlnote');if(!btn||!rd)return;
 const k=offKey(),cur=offMap()[k];
 if(OFF.busy===k){btn.disabled=true;btn.textContent='⏳ بينزّل… '+ar(OFF.pct)+'%';note.textContent='سيب الصفحة مفتوحة لحد ما يخلص.';return}
 btn.disabled=false;
 if(cur){btn.textContent='✓ متاحة أوفلاين · '+mb(cur.b)+' ميجا';note.textContent='دوس عشان تمسح التحميل.'}
 else{btn.textContent='⬇ تحميل السورة للاستماع أوفلاين';note.textContent='الحجم يظهر قبل التحميل.'}
}
async function offDl(){
 if(!rd||!rd.ayahs)return;
 if(!('caches' in window)){const n=$('dlnote');if(n)n.textContent='المتصفح ده مش بيدعم الحفظ أوفلاين.';return}
 const s=rd.s,f=aFolder(),k=s+':'+f,N=rd.ayahs.length,m=offMap();
 if(OFF.busy===k)return;
 if(m[k]){
  try{const c=await caches.open(OAC);for(let n=1;n<=N;n++){try{await c.delete(ayUrl(f,s,n))}catch(e){}}delete m[k];offSave(m)}catch(e){}
  offPaint();return;
 }
 OFF.busy=k;OFF.pct=0;offPaint();
 let bytes=0;
 try{
  const c=await caches.open(OAC);
  for(let n=1;n<=N;n++){
   const u=ayUrl(f,s,n);
   if(!rd||rd.s!==s)break;
   let hit=null;try{hit=await c.match(u)}catch(e){}
   if(hit){try{bytes+=(await hit.clone().blob()).size}catch(e){}}
   else{
    try{const r=await fetch(u,{cache:'no-store'});if(r.ok){const b=await r.clone().blob();bytes+=b.size;await c.put(u,new Response(b,{headers:{'Content-Type':'audio/mpeg'}}))}}catch(e){}
   }
   OFF.pct=Math.round(n*100/N);if(n%4===0||n===N)offPaint();
  }
  if(bytes>0){m[k]={b:bytes,n:N,folder:f,t:Date.now()};offSave(m)}
 }catch(e){}
 OFF.busy=null;offPaint();
}
document.addEventListener('click',e=>{const t=e.target;if(t&&t.id==='dlbtn'){offDl()}});

/* ===== شريط التبويبات ===== */
const TABS=['listen','read','search','fav','wird','more'];let tab='listen',lastSur=store.get('quran-last-surah.v1',1);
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
fm.hidden=false;fm.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">علامات القراءة</h2></div>'+(last?`<button type="button" class="qr-resume" data-go="${last.s}:${last.n}"><span class="qr-resume-t">آخر مكان وقفت عنده</span><span class="qr-resume-v">${esc(sn(last.s,last.n))}</span></button>`:'')+(marks.length?marks.map(m=>`<div class="qr-mk"><button type="button" class="qr-chip" data-go="${m.s}:${m.n}">${esc(sn(m.s,m.n))}</button><button type="button" class="qr-chip" data-unmk="${m.s}:${m.n}" aria-label="حذف العلامة">${ico('x')}</button></div>`).join(''):'<p class="qr-empty">لسه مفيش علامات. دوس «🔖 علّم» جنب أي آية.</p>');
document.querySelectorAll('[data-bm]').forEach(b=>{const on=rd&&marks.some(m=>m.s===rd.s&&m.n===+b.dataset.bm);b.setAttribute('aria-pressed',!!on);b.setAttribute('aria-label',on?'معلّمة':'علّم');b.title=on?'معلّمة':'علّم'})}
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
/* ===== نوم ذكي: مؤقت منفصل، الصوت يقل تدريجي قبل الوقف، والمكان يتحفظ ===== */
function slUnfade(){try{audio.volume=1;ay.volume=1}catch(e){}}
function slSave(){let m='';try{if(ap&&!ay.paused){store.set('quran-sleep-ayah.v1',{s:ap.s,n:ap.n});m='وقفنا عند آية '+ar(ap.n)+' من سورة '+sur(ap.s).name+'، هتلاقيها «كمّل من الآية» الصبح.'}
 else if(cur&&!audio.paused){const o={reciter:cur.reciter,surah:cur.surah,time:Math.floor(audio.currentTime)};resume=o;store.set('quran-resume.v1',o);m='وقفنا عند سورة '+sur(cur.surah).name+' '+fmt(o.time)+'، هتلاقيها «كمّل من حيث وقفت» الصبح.'}}catch(e){}return m}
let ssEnd=0,ssT=0,ssTick=0,ssFT=0,ssFrom=0,ssLen=0,ssOpen=false,ssCfg=Object.assign({min:30,fade:60},store.get('quran-smartsleep.v1',null)||{});
const ssBox=document.createElement('div');ssBox.className='qr-tgbar';ssBox.id='ssbox';ssBox.hidden=true;ssBox.setAttribute('role','dialog');ssBox.setAttribute('aria-label','نوم ذكي');document.body.appendChild(ssBox);
function ssLeft(){return ssEnd?Math.max(0,Math.ceil((ssEnd-Date.now())/1000)):0}
function ssFmt(s){const m=Math.floor(s/60),x=s%60;return m>=60?slFmt(Math.ceil(s/60)):ar(m)+':'+ar(String(x).padStart(2,'0'))}
function ssRender(){if(!ssOpen&&!ssEnd){ssBox.hidden=true;return}ssBox.hidden=false;
 const mins=[[15,'١٥ دقيقة'],[30,'٣٠ دقيقة'],[45,'٤٥ دقيقة'],[60,'ساعة'],[90,'ساعة ونص'],[120,'ساعتين'],[180,'٣ ساعات'],[240,'٤ ساعات'],[360,'٦ ساعات']],fd=[[15,'١٥ ثانية'],[60,'دقيقة'],[180,'٣ دقايق'],[300,'٥ دقايق']];
 if(ssEnd){const l=ssLeft(),f=ssFT?'الصوت بيقل دلوقتي…':'الصوت هيبدأ يقل بعد '+ssFmt(Math.max(0,l-ssCfg.fade));ssBox.innerHTML='<b>نوم ذكي شغّال</b><div class="tg-s">هيقف بعد '+ssFmt(l)+'. '+f+' وبيحفظ مكانك للصبح.</div><div class="tg-r"><button type="button" class="qr-chip" data-ss="cancel">إلغاء</button><button type="button" class="qr-chip" data-ss="close">إغلاق</button></div>';return}
 ssBox.innerHTML='<b>نوم ذكي</b><div class="tg-s">يقفل بعد المدة اللي تختارها، والصوت يقل واحدة واحدة قبل الوقف، ومكانك يتحفظ. ده منفصل عن مؤقت النوم العادي.</div><div class="tg-r"><label class="qr-lab">المدة<select class="qr-sel" id="ssmin">'+selOpts(mins,ssCfg.min)+'</select></label><label class="qr-lab">مدة نزول الصوت<select class="qr-sel" id="ssfade">'+selOpts(fd,ssCfg.fade)+'</select></label></div><div class="tg-r"><button type="button" class="qr-chip" style="border-color:var(--gold,#d9b45a)" data-ss="go">ابدأ</button><button type="button" class="qr-chip" data-ss="close">إغلاق</button></div>'}
function ssStop(){clearTimeout(ssT);clearInterval(ssTick);clearInterval(ssFT);ssT=ssTick=ssFT=0;ssEnd=0}
function ssFire(){const m=slSave();ssStop();audio.pause();stopAyah();slUnfade();ssOpen=false;ssRender();renderResume();toast('انتهى النوم الذكي. '+(m||'تم إيقاف التشغيل.'))}
function ssFadeStart(){if(ssFT||!ssEnd)return;ssFrom=Date.now();ssLen=Math.max(1000,Math.min(ssCfg.fade*1000,ssEnd-ssFrom));
 const step=()=>{if(!ssEnd){clearInterval(ssFT);ssFT=0;slUnfade();return}const f=Math.max(0,1-(Date.now()-ssFrom)/ssLen);try{audio.volume=f;ay.volume=f}catch(e){}if(f<=0||Date.now()>=ssEnd)ssFire()};step();if(ssEnd)ssFT=setInterval(step,250)}
function ssCheck(){if(!ssEnd)return;if(Date.now()>=ssEnd){ssFire();return}if(ssEnd-Date.now()<=ssCfg.fade*1000)ssFadeStart();ssRender()}
function ssStart(){ssStop();slUnfade();ssEnd=Date.now()+ssCfg.min*60000;store.set('quran-smartsleep.v1',ssCfg);ssT=setTimeout(ssFadeStart,Math.max(0,ssEnd-Date.now()-ssCfg.fade*1000));ssTick=setInterval(ssCheck,5000);ssRender()}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#ssb,[data-ss]');if(!t)return;
 if(t.id==='ssb'){ssOpen=!ssOpen;ssRender();return}
 const a=t.getAttribute('data-ss');if(a==='go')ssStart();else if(a==='cancel'){ssStop();slUnfade();ssRender();toast('اتلغى النوم الذكي.')}else if(a==='close'){ssOpen=false;ssRender()}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='ssmin'){ssCfg.min=+t.value}else if(t.id==='ssfade'){ssCfg.fade=+t.value}});
document.addEventListener('visibilitychange',()=>{if(ssEnd)ssCheck()});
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
async function shareAyah(s,n){const a=rd&&rd.ayahs&&rd.ayahs.find(x=>x.n===n);if(!a)return;const rid=(ayR&&arec(ayR))?ayR:(arec(reciterId)?reciterId:'alafasy'),link=qlink(s,rid,n),text='﴿'+a.t+'﴾\n'+sur(s).name+' - آية '+ar(n)+'\n'+link;
try{const blob=await ayahImage(s,n,a.t),file=new File([blob],'ayah-'+s+'-'+n+'.png',{type:'image/png'});
if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text});return}
if(navigator.share){await navigator.share({text});return}
const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=file.name;l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);
try{await navigator.clipboard.writeText(text)}catch(e){}}catch(e){if(e&&e.name==='AbortError')return;try{await navigator.clipboard.writeText(text)}catch(_){}}}
/* ===== اختبار الحفظ ===== */
let qz=null;
function qzOn(){const q=$('quiz');q.hidden=!(rd&&rd.ayahs&&tab==='read')}
new MutationObserver(qzOn).observe($('reader'),{childList:true,subtree:true});
$('tabs').addEventListener('click',()=>setTimeout(qzOn,0));
$('qznew').onclick=()=>{if(!rd||!rd.ayahs)return;const N=rd.ayahs.length;if(N<2){$('qzstat').textContent='السورة دي آية واحدة بس. اختار سورة أطول.';return}
const f=Math.max(1,Math.min(N-1,+$('qzfrom').value||1)),t=Math.max(f+1,Math.min(N,+$('qzto').value||N));if(t<=f){$('qzstat').textContent='اختار مدى فيه آيتين على الأقل.';return}
const i=f+Math.floor(Math.random()*(t-f));qz={s:rd.s,i};stopAyah();$('qzans').hidden=true;$('qzshow').disabled=false;$('qzstat').textContent='اسمع الآية '+ar(i)+' ثم أكمل الآية التالية من حفظك.';playAyah(rd.s,i,'quiz',HUS);focusAy(i)};
$('qzshow').onclick=()=>{if(!qz||!rd||rd.s!==qz.s)return;const a=rd.ayahs.find(x=>x.n===qz.i+1);if(!a)return;const b=$('qzans');b.hidden=false;b.innerHTML='<span class="qr-ay-no">﴿'+ar(a.n)+'﴾</span> '+esc(a.t);$('qzstat').textContent='هذه هي الآية التالية. اسمعها وراجع.';playAyah(rd.s,a.n,'quiz',HUS);focusAy(a.n)};
/* ===== مشاركة رابط السورة والآية ===== */
function qlink(s,r,a){return location.origin+location.pathname+'?s='+s+(r?'&r='+encodeURIComponent(r):'')+(a?'&a='+a:'')}
async function shareText(text,title){try{if(navigator.share){await navigator.share({title:title||'اسمع القرآن',text:text});return}await navigator.clipboard.writeText(text);toast('اتنسخ الرابط ✓')}catch(e){if(e&&e.name==='AbortError')return;try{await navigator.clipboard.writeText(text);toast('اتنسخ الرابط ✓')}catch(_){toast('المتصفح ده مش بيدعم المشاركة')}}}
function shareSurah(){if(!cur)return;shareText('اسمع سورة '+sur(cur.surah).name+' بصوت '+rec(cur.reciter).name+'\n'+qlink(cur.surah,cur.reciter,0))}

/* ===== آية اليوم ===== */
/* عدد آيات كل سورة من ١ لـ ١١٤ — المصدر: https://api.alquran.cloud/v1/surah (المجموع ٦٢٣٦ آية) */
const DAYCNT=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
function dayRef(){let i=Math.floor(Date.now()/864e5)%6236;if(i<0)i+=6236;let s=1;while(i>=DAYCNT[s-1]){i-=DAYCNT[s-1];s++}return {s:s,n:i+1}}
async function renderDayAyah(){const el=$('dayaya');if(!el)return;const d=dayRef();
 try{
  const a=await getJ(API+'ayah/'+d.s+':'+d.n+'/quran-uthmani');
  const t=await getJ(API+'ayah/'+d.s+':'+d.n+'/ar.muyassar');
  const txt=stripB(String(a&&a.data&&a.data.text||''),d.s,d.n);
  if(!txt)return;const tf=String(t&&t.data&&t.data.text||'');
  el.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">آية اليوم</h2><button type="button" class="qr-chip" id="dys">'+ico('share')+' مشاركة</button></div>'+
   '<button type="button" class="qr-daycard" id="dyc"><span class="qr-day-t">﴿ '+esc(txt)+' ﴾ <span class="qr-ay-no">﴿'+ar(d.n)+'﴾</span></span>'+
   (tf?'<span class="qr-day-tf">'+esc(tf)+'</span>':'')+
   '<span class="qr-day-src">سورة '+esc(sur(d.s).name)+' · آية '+ar(d.n)+' — التفسير الميسّر · alquran.cloud</span></button>';
  el.hidden=false;
  $('dyc').onclick=()=>{setTab('read',true);openReader(d.s,d.n)};
  $('dys').onclick=e=>{e.stopPropagation();const rid=(ayR&&arec(ayR))?ayR:(arec(reciterId)?reciterId:'alafasy');shareText('﴿ '+txt+' ﴾\n'+sur(d.s).name+' - آية '+ar(d.n)+'\n'+qlink(d.s,rid,d.n))};
 }catch(e){el.hidden=true}}
renderDayAyah();

/* ===== رابط آية ===== */
function hashGo(){const m=location.hash.match(/^#ayah=(\d+):(\d+)$/);if(m&&sur(+m[1])){setTab('read',true);openReader(+m[1],+m[2]);return true}const th=location.hash.slice(1);if(TABS.includes(th)){setTab(th,true);return true}return false}
function qGo(){try{const q=new URLSearchParams(location.search),s=+q.get('s')||0,r=q.get('r')||'',a=+q.get('a')||0;
 if(!s||!sur(s))return false;const ok=r&&rec(r);if(ok)reciterId=r;
 const tt=+q.get('t')||0;if(tt&&a<=0){setTab('listen',true);window.__tgPending={s:s,r:ok?r:reciterId,t:tt};try{history.replaceState(null,'',location.pathname)}catch(e){}if(window.__tgOpen)window.__tgOpen();return true}
 if(a>0){setTab('read',true);openReader(s,a)}
 else{setTab('listen',true);play(ok?r:reciterId,s);setTimeout(()=>{const c=document.querySelector('#grid [data-s="'+s+'"]');if(c){c.classList.add('qr-pulse');c.scrollIntoView({block:'center',behavior:'smooth'})}},400)}
 try{history.replaceState(null,'',location.pathname)}catch(e){}
 return true}catch(e){return false}}
function qHas(){try{const s=+new URLSearchParams(location.search).get('s')||0;return !!s&&!!sur(s)}catch(e){return false}}
if(!hashGo()){if(qHas()){setTimeout(()=>{try{qGo()}catch(e){}},60)}else{const st=store.get('quran-tab.v1','listen');setTab(TABS.includes(st)&&!['fav','wird','more'].includes(st)?st:'listen',true)}}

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
/* ===== الإصدار ٥: قوائم التشغيل، الورد، الأذكار، قارئ تلقائي، الشكل، التحديث ===== */
const APP_V='r10';
const AYC=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const AYT=AYC.reduce((a,b)=>a+b,0),CUM=[];AYC.reduce((a,c,i)=>(CUM[i]=a+c),0);
function g2sn(g){let i=0;while(i<113&&CUM[i]<g)i++;return{s:i+1,n:g-(i?CUM[i-1]:0)}}
const uid=()=>'l'+Date.now().toString(36)+Math.floor(Math.random()*46656).toString(36);
/* ---- قارئ مختلف لكل سورة ---- */
let autoRec=!!store.get('quran-autorec.v1',false),autoSrc=store.get('quran-autosrc.v1','all');
function autoPool(t){let p=R.filter(r=>r.surahs.includes(t));if(autoSrc==='fav'){const f=p.filter(r=>favs.includes(r.id));if(f.length)p=f}return p}
const _step=step;step=function(d){if(!cur||!autoRec)return _step(d);const t=cur.surah+d;if(t<1||t>114)return;const pool=autoPool(t),c=pool.filter(r=>r.id!==cur.reciter),p=c.length?c:pool;if(!p.length)return;const r=p[Math.floor(Math.random()*p.length)];reciterId=r.id;play(r.id,t);renderReciters()};
/* ---- قوائم التشغيل ---- */
let lists=store.get('quran-lists.v1',[]);if(!Array.isArray(lists))lists=[];
let plRun=null,plSelf=false,plOpen=null,plPend=null;
const saveL=()=>store.set('quran-lists.v1',lists);
const _play=play;play=function(a,b,c){if(!plSelf)plRun=null;return _play(a,b,c)};
const _playAyah=playAyah;playAyah=function(s,n,m,f){if(!plSelf)plRun=null;return _playAyah(s,n,m,f)};
function itLabel(it){if(it.k==='s'){const r=rec(it.r);return 'سورة '+(sur(it.s)?sur(it.s).name:'')+' · '+(r?r.name:'')}const a=AR.find(x=>x[2]===it.f);return 'سورة '+sur(it.s).name+' آية '+ar(it.n)+' · '+(a?a[1]:'')}
function plPlay(id,i){const L=lists.find(x=>x.id===id);if(!L)return;while(i<L.items.length){const it=L.items[i];if(it.k==='s'?(rec(it.r)&&rec(it.r).surahs.includes(it.s)):true)break;i++}
if(i>=L.items.length){plRun=null;toast(L.items.length?'انتهت القائمة.':'القائمة فاضية.');renderPl();return}
const it=L.items[i];plSelf=true;try{plRun={id,i,t:it};if(it.k==='s'){reciterId=it.r;_play(it.r,it.s);renderReciters()}else{audio.pause();_playAyah(it.s,it.n,'one',it.f)}}finally{plSelf=false}renderPl()}
function plNext(){if(!plRun)return;const id=plRun.id,i=plRun.i+1;plPlay(id,i)}
function plStop(){plRun=null;audio.pause();stopAyah();renderPl()}
ay.addEventListener('ended',()=>{if(plRun&&plRun.t&&plRun.t.k==='a'&&!ap)plNext()});
function plEdit(L){return '<div class="qr-pl-items">'+(L.items.length?L.items.map((it,i)=>`<div class="qr-pl-it"><span class="qr-pl-n">${ar(i+1)}. ${esc(itLabel(it))}</span><span class="qr-pl-b"><button type="button" class="qr-mini" data-pa="from" data-id="${L.id}" data-i="${i}" aria-label="شغّل من هنا">${ico('play')}</button><button type="button" class="qr-mini" data-pa="up" data-id="${L.id}" data-i="${i}" aria-label="لفوق">${ico('up')}</button><button type="button" class="qr-mini" data-pa="down" data-id="${L.id}" data-i="${i}" aria-label="لتحت">${ico('down')}</button><button type="button" class="qr-mini" data-pa="rm" data-id="${L.id}" data-i="${i}" aria-label="احذف">${ico('x')}</button></span></div>`).join(''):'<p class="qr-empty">القائمة فاضية.</p>')+'</div><div class="qr-tools"><label class="qr-lab">سورة<select class="qr-sel" id="pls">'+S.map(s=>`<option value="${s.id}">${ar(s.id)}. ${esc(s.name)}</option>`).join('')+'</select></label><label class="qr-lab">القارئ<select class="qr-sel" id="plr">'+R.map(r=>`<option value="${r.id}"${r.id===reciterId?' selected':''}>${esc(r.name)}</option>`).join('')+`</select></label></div><div class="qr-actions"><button type="button" class="qr-chip qr-go" data-pa="addsur" data-id="${L.id}">＋ أضف السورة</button><button type="button" class="qr-chip" data-pa="ren" data-id="${L.id}">تغيير الاسم</button><button type="button" class="qr-chip" data-pa="del" data-id="${L.id}">حذف القائمة</button></div>`}
function renderPl(){const el=$('plsec');if(!el)return;const keep=$('plname')?$('plname').value:'';
el.innerHTML='<div class="qr-row-h"><h2 class="qr-h2">قوائم التشغيل</h2></div><p class="qr-note">اجمع سور أو آيات في قائمة واسمعها ورا بعض. لإضافة آية دوس «＋ قائمة» تحت الآية في القراءة، ولإضافة سورة دوس «＋ أضف لقائمة» في المشغّل.</p><div class="qr-plnew"><input class="qr-search" id="plname" placeholder="اسم قائمة جديدة" aria-label="اسم القائمة"><button type="button" class="qr-chip qr-go" data-pa="new">إنشاء</button></div>'+
(lists.length?lists.map(L=>{const run=plRun&&plRun.id===L.id,open=plOpen===L.id;return `<div class="qr-pl${run?' is-on':''}"><div class="qr-pl-h"><b>${esc(L.name)}</b><span class="qr-count">${ar(L.items.length)} عنصر</span></div><div class="qr-actions">${run?`<button type="button" class="qr-chip qr-go" data-pa="stop" data-id="${L.id}">${ico('stop')} إيقاف القائمة</button>`:`<button type="button" class="qr-chip qr-go" data-pa="play" data-id="${L.id}">${ico('play')} تشغيل</button>`}<button type="button" class="qr-chip" data-pa="open" data-id="${L.id}" aria-expanded="${open}">${open?'إخفاء':'تعديل'}</button></div>${run&&L.items[plRun.i]?`<p class="qr-tstat">يشغّل الآن: ${esc(itLabel(L.items[plRun.i]))}</p>`:''}${open?plEdit(L):''}</div>`}).join(''):'<p class="qr-empty">لسه مفيش قوائم. اكتب اسم واضغط إنشاء.</p>');
if($('plname'))$('plname').value=keep}
function plAdd(L,it){L.items.push(it);saveL();toast('تمت الإضافة إلى «'+L.name+'»');renderPl()}
$('plsec').addEventListener('click',e=>{const b=e.target.closest('[data-pa]');if(!b)return;const a=b.dataset.pa,L=lists.find(x=>x.id===b.dataset.id),i=+b.dataset.i;
if(a==='new'){const n=$('plname').value.trim();if(!n){toast('اكتب اسم القائمة الأول.');return}const l={id:uid(),name:n,items:[]};lists.push(l);plOpen=l.id;saveL();renderPl();return}
if(!L)return;
if(a==='play')plPlay(L.id,0);else if(a==='from')plPlay(L.id,i);else if(a==='stop')plStop();
else if(a==='open'){plOpen=plOpen===L.id?null:L.id;renderPl()}
else if(a==='up'&&i>0){[L.items[i-1],L.items[i]]=[L.items[i],L.items[i-1]];if(plRun&&plRun.id===L.id)plRun=null;saveL();renderPl()}
else if(a==='down'&&i<L.items.length-1){[L.items[i+1],L.items[i]]=[L.items[i],L.items[i+1]];if(plRun&&plRun.id===L.id)plRun=null;saveL();renderPl()}
else if(a==='rm'){L.items.splice(i,1);if(plRun&&plRun.id===L.id)plRun=null;saveL();renderPl()}
else if(a==='addsur'){const s=+$('pls').value,r=$('plr').value;if(!rec(r).surahs.includes(s)){toast('القارئ ده مالوش السورة دي في المصدر.');return}const sc=$('pls').value;plAdd(L,{k:'s',r,s});if($('pls'))$('pls').value=sc}
else if(a==='ren'){qrPrompt('اسم القائمة',L.name,n=>{L.name=n;saveL();renderPl()})}
else if(a==='del'){qrAsk('تحذف القائمة «'+L.name+'»؟','امسح',()=>{lists=lists.filter(x=>x!==L);if(plRun&&plRun.id===L.id)plRun=null;if(plOpen===L.id)plOpen=null;saveL();renderPl()})}});
function openPlPick(it){plPend=it;let p=$('plpick');if(!p){p=document.createElement('div');p.id='plpick';p.className='qr-sheet';document.body.appendChild(p);
p.addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(!b){if(e.target===p)p.hidden=true;return}const k=b.dataset.pk;if(k==='__x'){p.hidden=true;return}
let L;if(k==='__new'){const n=$('pknew').value.trim();if(!n){toast('اكتب اسم القائمة الجديدة.');return}L={id:uid(),name:n,items:[]};lists.push(L)}else L=lists.find(x=>x.id===k);
if(L&&plPend){p.hidden=true;plAdd(L,plPend);plPend=null}})}
p.innerHTML='<div class="qr-sheet-i" role="dialog" aria-label="أضف إلى قائمة"><div class="qr-tf-h">أضف إلى قائمة</div><p class="qr-note">'+esc(itLabel(it))+'</p>'+(lists.length?'<div class="qr-actions">'+lists.map(L=>`<button type="button" class="qr-chip" data-pk="${L.id}">${esc(L.name)}</button>`).join('')+'</div>':'')+'<input class="qr-search" id="pknew" placeholder="أو اكتب اسم قائمة جديدة"><div class="qr-actions"><button type="button" class="qr-chip qr-go" data-pk="__new">إنشاء وإضافة</button><button type="button" class="qr-chip" data-pk="__x">إلغاء</button></div></div>';p.hidden=false}
$('pbody').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
if(t.id==='autob'){autoRec=!autoRec;store.set('quran-autorec.v1',autoRec);t.setAttribute('aria-pressed',autoRec);toast(autoRec?'تمام: كل سورة جاية بقارئ مختلف.':'اتقفل القارئ التلقائي.')}
else if(t.id==='pladd'&&cur)openPlPick({k:'s',r:cur.reciter,s:cur.surah})});
$('pbody').addEventListener('change',e=>{if(e.target.id==='autosrc'){autoSrc=e.target.value;store.set('quran-autosrc.v1',autoSrc)}});
$('reader').addEventListener('click',e=>{const t=e.target.closest('[data-pla]');if(t&&rd)openPlPick({k:'a',s:rd.s,n:+t.dataset.pla,f:aFolder()})});

/* ---- حوارات داخلية بدل confirm/prompt الأصلية (بتتجاهل في وضع التطبيق) ---- */
function qrSheet(id,label,html){let p=$(id);if(!p){p=document.createElement('div');p.id=id;p.className='qr-sheet';document.body.appendChild(p)}p.innerHTML='<div class="qr-sheet-i" role="dialog" aria-label="'+esc(label)+'">'+html+'</div>';p.hidden=false;return p}
function qrAsk(msg,okLabel,onOk){const p=qrSheet('qrask','تأكيد','<div class="qr-tf-h">تأكيد</div><p class="qr-note">'+esc(msg)+'</p><div class="qr-actions"><button type="button" class="qr-chip qr-go" id="qraskok">'+esc(okLabel)+'</button><button type="button" class="qr-chip" id="qraskx">إلغاء</button></div>');
$('qraskok').onclick=()=>{p.hidden=true;onOk()};$('qraskx').onclick=()=>{p.hidden=true}}
function qrPrompt(title,initial,onOk){const p=qrSheet('qrprompt',title,'<div class="qr-tf-h">'+esc(title)+'</div><input class="qr-search" id="qrpin" value="'+esc(initial)+'" aria-label="'+esc(title)+'"><div class="qr-actions"><button type="button" class="qr-chip qr-go" id="qrpinok">حفظ</button><button type="button" class="qr-chip" id="qrpinx">إلغاء</button></div>');
const _qi=$('qrpin');try{_qi.focus();_qi.select()}catch(e){}
$('qrpinok').onclick=()=>{const n=(_qi.value||'').trim();if(!n)return;p.hidden=true;onOk(n)};$('qrpinx').onclick=()=>{p.hidden=true}}
/* ---- خطة الختمة ---- */
let kh=store.get('quran-khatma.v1',null);
const dayStr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dayNum=s=>{const[a,b,c]=s.split('-').map(Number);return Math.round(Date.UTC(a,b-1,c)/864e5)};
const khRange=i=>{const a=Math.floor(i*AYT/kh.days)+1,b=Math.floor((i+1)*AYT/kh.days);return[a,b]};
const khSave=()=>store.set('quran-khatma.v1',kh);
function khWird(i){const[a,b]=khRange(i),x=g2sn(a),y=g2sn(b);return{a,b,x,y,cnt:b-a+1,txt:(x.s===y.s?'سورة '+sur(x.s).name+' من آية '+ar(x.n)+' إلى آية '+ar(y.n):'من سورة '+sur(x.s).name+' آية '+ar(x.n)+' إلى سورة '+sur(y.s).name+' آية '+ar(y.n))}}
function renderKh(){const el=$('khbox');if(!el)return;
if(!kh){el.innerHTML='<p class="qr-note">اختار تخلّص الختمة في كام يوم، والموقع يقسّم القرآن (٦٢٣٦ آية) على الأيام، ويطلعلك ورد كل يوم وتتابع تقدمك.</p><div class="qr-tools"><label class="qr-lab">مدة الختمة<select class="qr-sel" id="khd">'+[7,10,15,20,30,40,60,90].map(d=>`<option value="${d}"${d===30?' selected':''}>${ar(d)} يوم</option>`).join('')+'<option value="0">عدد آخر…</option></select></label><label class="qr-lab" id="khcw" hidden>عدد الأيام<input class="qr-num-in" id="khc" type="number" inputmode="numeric" min="1" max="365" value="30"></label></div><button type="button" class="qr-chip qr-go" id="khgo">ابدأ الخطة من النهارده</button>';return}
const done=kh.done||[],nd=done.length,cd=done.reduce((s,i)=>s+khWird(i).cnt,0),pct=Math.round(cd/AYT*100);
let nxt=0;while(nxt<kh.days&&done.includes(nxt))nxt++;
const elapsed=Math.max(0,dayNum(dayStr(new Date()))-dayNum(kh.start))+1,late=Math.max(0,Math.min(kh.days,elapsed)-nd);
let h=`<div class="qr-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div><p class="qr-tstat">تقدمك: ${ar(pct)}٪ · ${ar(nd)} من ${ar(kh.days)} يوم</p>`;
if(nxt>=kh.days)h+='<p class="qr-ans">ما شاء الله! خلّصت الختمة 🎉 تقبّل الله منك. شوف «دعاء الختم» تحت.</p><div class="qr-actions"><button type="button" class="qr-chip qr-go" data-kh="dua">دعاء الختم</button><button type="button" class="qr-chip" data-kh="reset">ابدأ ختمة جديدة</button></div>';
else{const w=khWird(nxt);h+=`<div class="qr-ans"><b>ورد اليوم (يوم ${ar(nxt+1)})</b><br>${esc(w.txt)}<br><span class="qr-count">${ar(w.cnt)} آية تقريباً</span></div>${late>1?`<p class="qr-note">متأخر ${ar(late)} يوم عن الخطة. كمّل بهدوء، أو ابدأ خطة جديدة بمدة أطول.</p>`:''}<div class="qr-actions"><button type="button" class="qr-chip qr-go" data-kh="open">افتح في القراءة</button><button type="button" class="qr-chip qr-go" data-kh="done">تم ✓ خلّصت الورد</button></div><div class="qr-actions">${nd?'<button type="button" class="qr-chip" data-kh="undo">تراجع عن آخر يوم</button>':''}<button type="button" class="qr-chip" data-kh="reset">إلغاء الخطة</button></div>`}
el.innerHTML=h}
$('wird').addEventListener('click',e=>{const b=e.target.closest('[data-kh]');if(b){const a=b.dataset.kh;
if(a==='open'){let n=0;while(kh.done.includes(n))n++;const w=khWird(n);openReader(w.x.s,w.x.n)}
else if(a==='done'){let n=0;while(kh.done.includes(n))n++;kh.done.push(n);khSave();renderKh();if(n+1>=kh.days)toast('ما شاء الله، خلّصت الختمة!')}
else if(a==='undo'){kh.done.pop();khSave();renderKh()}
else if(a==='reset'){qrAsk('تلغي الخطة الحالية وتمسح التقدم؟','إلغاء الخطة',()=>{kh=null;store.set('quran-khatma.v1',null);renderKh()})}
else if(a==='dua'){dkMode='d';renderDk();$('dkbox').scrollIntoView({behavior:'smooth'})}return}
if(e.target.id==='khgo'){let d=+$('khd').value;if(!d)d=+$('khc').value;d=Math.max(1,Math.min(365,Math.floor(d)||30));kh={days:d,start:dayStr(new Date()),done:[]};khSave();renderKh()}});
$('wird').addEventListener('change',e=>{if(e.target.id==='khd')$('khcw').hidden=e.target.value!=='0'});
/* ---- الأذكار ودعاء الختم ---- */
const DUA=[{t:'اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ، وَاجْعَلْهُ لِي إِمَاماً وَنُوراً وَهُدًى وَرَحْمَةً. اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ، وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ، وَارْزُقْنِي تِلاَوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ، وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ.',c:1,n:'دعاء مشهور عند ختم القرآن. ما فيش نص ثابت صحيح لدعاء الختم، فده دعاء مأثور شائع.'},
{t:'اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ اسْمٍ هُوَ لَكَ، سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَداً مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الْغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلاَءَ حُزْنِي، وَذَهَابَ هَمِّي.',c:1,n:'رواه أحمد وابن حبان من حديث ابن مسعود رضي الله عنه.'},
{t:'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ.',c:1,n:'كفارة المجلس، تُقال في آخر المجلس (رواه الترمذي).'}];
let dkMode=new Date().getHours()<12?'m':'e',dkState=store.get('quran-adhkar.v1',{}),dkToday=dayStr(new Date());
if(dkState.d!==dkToday)dkState={d:dkToday,m:{},e:{}};
function dkItems(){if(dkMode==='d')return DUA.map((x,i)=>Object.assign({i},x));return(window.ADHKAR||[]).map((x,i)=>Object.assign({i},x)).filter(x=>x.k==='b'||x.k===dkMode)}
function renderDk(){const el=$('dkbox');if(!el)return;const items=dkItems();
el.innerHTML=`<div class="qr-actions"><button type="button" class="qr-chip" data-dm="m" aria-pressed="${dkMode==='m'}">☀ الصباح</button><button type="button" class="qr-chip" data-dm="e" aria-pressed="${dkMode==='e'}">🌙 المساء</button><button type="button" class="qr-chip" data-dm="d" aria-pressed="${dkMode==='d'}">🤲 دعاء الختم</button></div>`+(dkMode==='d'?'<p class="qr-note">يُستحب الدعاء عند ختم القرآن.</p>':'<p class="qr-note">دوس على الذكر لعدّ التكرار. العدّ بيتصفّر كل يوم. '+(dkMode==='e'?'بعض الأذكار فيها صيغة المساء بين أقواس.':'بعض الأذكار فيها صيغة المساء بين أقواس، للمساء.')+'</p>')+
items.map(x=>{const key=dkMode==='d'?'d'+x.i:x.i,used=(dkState[dkMode]||{})[key]||0,left=Math.max(0,x.c-used),fin=left===0;
return`<article class="qr-dk${fin?' is-done':''}"><div class="qr-ay-t">${esc(x.t)}</div>${x.n?`<p class="qr-note">${esc(x.n)}</p>`:''}${dkMode==='d'?'':`<button type="button" class="qr-chip${fin?'':' qr-go'}" data-dk="${key}" data-c="${x.c}" aria-label="عدّ">${fin?'✓ تم':(x.c>1?'اضغط للعد · متبقي '+ar(left):'اضغط لما تخلّص')}</button>`}</article>`}).join('')+(dkMode==='d'?'':'<div class="qr-actions"><button type="button" class="qr-chip" data-dk="__reset">إعادة العدّ من الأول</button></div>')}
$('dkbox').addEventListener('click',e=>{const m=e.target.closest('[data-dm]');if(m){dkMode=m.dataset.dm;renderDk();return}const b=e.target.closest('[data-dk]');if(!b)return;
if(b.dataset.dk==='__reset'){dkState[dkMode]={};store.set('quran-adhkar.v1',dkState);renderDk();return}
const k=b.dataset.dk,c=+b.dataset.c;dkState[dkMode]=dkState[dkMode]||{};const u=dkState[dkMode][k]||0;if(u<c){dkState[dkMode][k]=u+1;store.set('quran-adhkar.v1',dkState);renderDk()}});
/* ---- الشكل: ألوان مخصصة ---- */
const DEF={light:{a:'#2f5fa8',b:'#f2f5fa',t:'#141a24'},dark:{a:'#7ea6f0',b:'#10141b',t:'#e9eef6'}};
const PRE=[['default','كحلي',null],['blue','أزرق',{light:{a:'#1f6feb',b:'#f3f7ff',t:'#101828'},dark:{a:'#7db3ff',b:'#0b1017',t:'#e6edf7'}}],['purple','بنفسجي',{light:{a:'#6d4ab8',b:'#f7f5ff',t:'#181322'},dark:{a:'#b99cf0',b:'#120f1a',t:'#ece6f7'}}],['gold','ذهبي',{light:{a:'#8a5a1f',b:'#fdf8ef',t:'#241c12'},dark:{a:'#e0b25f',b:'#161208',t:'#f3eadb'}}],['rose','وردي',{light:{a:'#a83a62',b:'#fdf6f8',t:'#241419'},dark:{a:'#f08ab0',b:'#160f13',t:'#f7e6ed'}}],['black','أسود صافي',{light:{a:'#2f5fa8',b:'#ffffff',t:'#0b0f16'},dark:{a:'#9fc0ff',b:'#000000',t:'#f2f5f9'}}],['emerald','أخضر زمردي',{light:{a:'#0f7a55',b:'#f0f8f4',t:'#10201a'},dark:{a:'#34d399',b:'#06201a',t:'#e6f5ee'}}]];
let look=store.get('quran-look.v1',null);
const hx=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mixc=(p,q,w)=>{const a=hx(p),b=hx(q);return toHex(a.map((v,i)=>v*(1-w)+b[i]*w))};
const lum=h=>{const v=hx(h).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const contrast=(p,q)=>{const a=lum(p),b=lum(q);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
const curMode=()=>document.documentElement.dataset.theme==='dark'?'dark':'light';
const effC=m=>(look&&look[m])||DEF[m];
function lookCss(m,c){const a=c.a,b=c.b,t=c.t,dk=m==='dark',P='html[data-theme='+m+']';
const surf=dk?mixc(b,'#ffffff',.055):mixc(b,'#ffffff',.72);
const surf2=dk?mixc(b,'#ffffff',.025):mixc(b,'#000000',.025);
const line=mixc(b,t,dk?.155:.10), line2=mixc(b,t,dk?.105:.055);
const ink2=mixc(t,b,dk?.40:.44), ink3=mixc(t,b,dk?.56:.62);
const accSoft=mixc(surf,a,dk?.24:.10);
const accInk=dk?'#0e141d':'#ffffff';
const hA=dk?mixc(a,'#000000',.64):a, hB=dk?mixc(a,'#000000',.36):mixc(a,'#000000',.32);
return `${P}{--bg:${b};--bg2:${mixc(b,t,.03)};--surf:${surf};--surf2:${surf2};--line:${line};--line2:${line2};--ink:${t};--ink2:${ink2};--ink3:${ink3};--acc:${a};--accSoft:${accSoft};--accInk:${accInk};--hdr:linear-gradient(150deg,${hA},${hB})}${P} body{background:${b};color:${t}}`}
function applyLook(){let css='';if(look){css=lookCss('light',effC('light'))+lookCss('dark',effC('dark'))}
let st=document.getElementById('qr-look');if(!st){st=document.createElement('style');st.id='qr-look';document.head.appendChild(st)}st.textContent=css;try{if(css)localStorage.setItem('quran-look-css.v1',css);else localStorage.removeItem('quran-look-css.v1')}catch(e){}
const m=document.querySelector('meta[name=theme-color]');if(m){const c=effC(curMode());m.content=curMode()==='dark'?mixc(c.a,'#000000',.62):c.a}}
const _applyTheme=applyTheme;applyTheme=function(t){_applyTheme(t);applyLook();if($('look'))renderLook()};
function setCol(k,v){const m=curMode();look=look||{};look.preset='custom';look[m]=Object.assign({},effC(m),{[k]:v});look[m==='dark'?'light':'dark']=look[m==='dark'?'light':'dark']||Object.assign({},DEF[m==='dark'?'light':'dark']);store.set('quran-look.v1',look);applyLook()}
function renderLook(){const el=$('look');if(!el)return;const m=curMode(),c=effC(m),ratio=contrast(c.b,c.t);el.innerHTML=`<div class="qr-row-h"><h2 class="qr-h2">الشكل</h2></div><p class="qr-note">غيّر ألوان الواجهة. التغيير بيتحفظ على جهازك ويشتغل في الوضع النهاري والليلي.</p>
<div class="qr-actions"><button type="button" class="qr-chip" data-lk="mode">${m==='dark'?'☀ الوضع النهاري':'☾ الوضع الليلي'}</button></div>
<div class="qr-tf-h">ألوان جاهزة</div><div class="qr-actions">${PRE.map(p=>{const cc=(p[2]||DEF)[m];return`<button type="button" class="qr-chip qr-pre" data-pre="${p[0]}" aria-pressed="${(look?look.preset:'default')===p[0]||(!look&&p[0]==='default')}"><i class="qr-dot" style="background:${cc.a}"></i><i class="qr-dot" style="background:${cc.b}"></i>${p[1]}</button>`}).join('')}</div>
<div class="qr-tf-h">ألوان مخصصة (${m==='dark'?'الوضع الليلي':'الوضع النهاري'})</div><div class="qr-tools"><label class="qr-lab">اللون الأساسي<input class="qr-col" type="color" data-col="a" value="${c.a}"></label><label class="qr-lab">الخلفية<input class="qr-col" type="color" data-col="b" value="${c.b}"></label><label class="qr-lab">النص<input class="qr-col" type="color" data-col="t" value="${c.t}"></label></div>
<p class="qr-err" id="lkwarn" ${ratio>=3.5?'hidden':''}>التباين بين الخلفية والنص ضعيف وممكن القراءة تتعب.</p>
<div class="qr-actions"><button type="button" class="qr-chip" data-lk="reset">↺ استعادة الافتراضي</button></div>
<div class="qr-tf-h">التطبيق</div><p class="qr-note">الإصدار ${APP_V}. لو نزل تحديث جديد ومش ظاهر عندك، دوس الزر ده. هيمسح الكاش ويجيب أحدث نسخة، ومفضلتك وإعداداتك وقوائمك بتفضل زي ما هي.</p><div class="qr-actions"><button type="button" class="qr-chip qr-go" data-upd>⟳ تحديث التطبيق</button></div>`}
$('look').addEventListener('click',e=>{const b=e.target.closest('[data-pre],[data-lk]');if(!b)return;
if(b.dataset.pre){const p=PRE.find(x=>x[0]===b.dataset.pre);if(!p[2]){look=null;store.set('quran-look.v1',null)}else{look={preset:p[0],light:p[2].light,dark:p[2].dark};store.set('quran-look.v1',look)}applyLook();renderLook();return}
if(b.dataset.lk==='mode'){$('theme').click();return}
if(b.dataset.lk==='reset'){look=null;store.set('quran-look.v1',null);applyLook();renderLook();toast('رجعنا للألوان الافتراضية ✓')}});
$('look').addEventListener('input',e=>{const k=e.target.dataset.col;if(k){setCol(k,e.target.value);const c=effC(curMode()),w=$('lkwarn');if(w)w.hidden=contrast(c.b,c.t)>=3.5}});
$('look').addEventListener('change',e=>{if(e.target.dataset.col)renderLook()});
/* ---- تحديث التطبيق ---- */
let updating=false;
async function updateApp(){if(updating)return;updating=true;toast('جاري تحديث التطبيق…',true);
try{if('serviceWorker'in navigator){const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs){try{await r.unregister()}catch(e){}}}
if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}}catch(e){}
try{await Promise.all(['./','index.html','style.css','app.js','data.js','adhkar.js','manifest.webmanifest','sw.js'].map(f=>fetch(f,{cache:'reload'}).catch(()=>{})))}catch(e){}
toast('تم التحديث ✓ جاري إعادة التشغيل…',true);setTimeout(()=>location.reload(),600)}
document.addEventListener('click',e=>{if(e.target.closest('[data-upd]'))updateApp()});
/* ---- التبويبات الجديدة ---- */
const _setTab=setTab;setTab=function(t,ns){_setTab(t,ns);if(t==='fav')renderPl();else if(t==='wird'){renderKh();renderDk()}else if(t==='more')renderLook()};
if(!TABS.includes(tab)){setTab('listen',true)}
applyLook();renderPl();renderKh();renderDk();renderLook();
if(tab==='fav'||tab==='wird'||tab==='more')_setTab(tab,true);
renderAll();
window.__qr={step:function(d){try{step(d)}catch(e){}},shuffle:function(){try{shufflePlay()}catch(e){}},close:function(){try{closePlayer()}catch(e){}},ico:ico,play:function(r,s,at){try{play(r,s,at)}catch(e){}},stop:function(){try{audio.pause()}catch(e){}},tg:{cur:function(){return cur},link:qlink,share:shareText,sname:function(s){return sur(s).name},rname:function(r){return rec(r).name},url:function(r,s){return url(rec(r),s)},ok:function(r,s){return !!(rec(r)&&sur(s))},toast:toast}};
})();

/* ---- بطاقات الآيات: اختيار البطاقة + تلميح الضغط المطوّل ---- */
(function(){
var tipEl=null,tmr=0,ht=0;
var tipBtn=null;
function tipShow(b){if(!b)return;if(!tipEl){tipEl=document.createElement('div');tipEl.className='qr-tip';document.body.appendChild(tipEl)}
var tx=b.getAttribute('aria-label')||b.title||'';if(!tx)return;tipEl.textContent=tx;tipEl.classList.add('is-on');
if(tipBtn&&tipBtn!==b)tipBtn.classList.remove('is-hot');tipBtn=b;b.classList.add('is-hot');
var r=b.getBoundingClientRect(),w=tipEl.offsetWidth,h=tipEl.offsetHeight;
tipEl.style.left=Math.max(8,Math.min((window.innerWidth||360)-w-8,r.left+r.width/2-w/2))+'px';
tipEl.style.top=(r.bottom+h+8>(window.innerHeight||640)?Math.max(8,r.top-h-8):r.bottom+8)+'px'}
function tipHide(){clearTimeout(ht);ht=setTimeout(function(){if(tipEl)tipEl.classList.remove('is-on');if(tipBtn){tipBtn.classList.remove('is-hot');tipBtn=null}},650)}
document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('.qr-ico');if(!b)return;clearTimeout(tmr);tmr=setTimeout(function(){tipShow(b);try{if(navigator.vibrate)navigator.vibrate(8)}catch(_){}},380)},{passive:true});
['pointerup','pointercancel','pointerleave','scroll'].forEach(function(ev){document.addEventListener(ev,function(){clearTimeout(tmr);tipHide()},{passive:true})});
document.addEventListener('click',function(e){var card=e.target.closest&&e.target.closest('.qr-ay');if(!card)return;if(e.target.closest('button'))return;
var was=card.classList.contains('is-sel');document.querySelectorAll('.qr-ay.is-sel').forEach(function(c){c.classList.remove('is-sel')});if(!was)card.classList.add('is-sel')},true);
})();
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
/* ===== المزيد: مركز الأقسام (المزيد ← مجموعة ← قسم) ===== */
const MI={
 sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6"/>',
 book:'<path d="M4 5.2A2.2 2.2 0 016.2 3H11v16H6.2A2.2 2.2 0 004 21z"/><path d="M20 5.2A2.2 2.2 0 0017.8 3H13v16h4.8A2.2 2.2 0 0120 21z"/>',
 scroll:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h6M9 16h6"/>',
 star:'<path d="M12 3.5l2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.6l5.9-.8z"/>',
 mosque:'<path d="M4 20v-6.2c0-1.6 1.4-2.6 3-3.2V20"/><path d="M20 20v-6.2c0-1.6-1.4-2.6-3-3.2V20"/><path d="M10 20v-8h4v8"/><path d="M12 3.4c1.2 1.4 2 2.3 2 3.4H10c0-1.1.8-2 2-3.4z"/>',
 users:'<circle cx="9" cy="8.4" r="3.1"/><path d="M3.4 20c0-3 2.5-5 5.6-5s5.6 2 5.6 5"/><path d="M16.4 6.2a3 3 0 010 5.9M18 20c0-2.4-.8-4-2-5"/>',
 heart:'<path d="M12 19.2s-7.2-4.5-7.2-9.2A4.1 4.1 0 0112 7.2a4.1 4.1 0 017.2 2.8c0 4.7-7.2 9.2-7.2 9.2z"/>',
 scale:'<path d="M12 4v16"/><path d="M7 20h10"/><path d="M4 9h16"/><path d="M4 9l-2 5a3.2 3.2 0 006.4 0z"/><path d="M20 9l2 5a3.2 3.2 0 01-6.4 0z"/>',
 lamp:'<path d="M9 4h6l1.4 6H7.6z"/><path d="M12 10v4"/><path d="M8.6 17.4h6.8l.8 2.6H7.8z"/><path d="M12 2.2v1.4"/>',
 feather:'<path d="M20 4.4c-6.4 0-10.6 4.2-10.6 10.6v3.2h3.2C19 18.2 20 12 20 4.4z"/><path d="M4 20l7-7"/>',
 gem:'<path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18"/><path d="M9.5 9L12 21l2.5-12"/>',
 back:'<path d="M14.5 5.5L8 12l6.5 6.5"/>'
};
const MORE_GROUPS=[
 {id:'ahadith',t:'الأحاديث',d:'أحاديث صحيحة مع الشرح والتخريج ودرجة الحديث',ic:'book',items:[
   {id:'hadithenc',t:'موسوعة الأحاديث النبوية',d:'أحاديث صحيحة مع الشرح والتخريج ودرجة الحديث',ic:'book'},
   {id:'t40',t:'الأربعون النووية',d:'عرض الأحاديث وحفظها واختبار المستخدم فيها',ic:'scroll'},
   {id:'sharh',t:'شرح الأحاديث',d:'شرح مبسط لكل حديث',ic:'feather'},
   {id:'bukhari',t:'صحيح البخاري',d:'كل أحاديث الكتاب بالنص ومصدرها',ic:'book'},
   {id:'muslim',t:'صحيح مسلم',d:'كل أحاديث الكتاب بالنص ومصدرها',ic:'book'}]},
 {id:'qisas',t:'القصص',d:'قصص الأنبياء وقصص الصحابة',ic:'star',items:[
   {id:'anbiya',t:'قصص الأنبياء',d:'قصص مرتبة ومقسمة',ic:'star'},
   {id:'sahaba',t:'قصص الصحابة',d:'مكتبة لشخصيات الصحابة',ic:'users'}]},
 {id:'sira',t:'السيرة النبوية',d:'كتب السيرة والشمائل من المصادر التراثية',ic:'mosque',grid:1,items:[]},
 {id:'topics',t:'تصفح الآيات حسب الموضوع',d:'آيات مصنفة بالموضوع، تفتح على طول في المصحف',ic:'gem',topics:1,items:[]},
 {id:'shelf',t:'المكتبة الكلاسيكية',d:'كتب تراثية محققة في الحديث والفقه والتفسير والرقائق',ic:'scroll',shelf:1,items:[]},
 {id:'library',t:'المكتبة',d:'كتب وفتاوى وأسماء الله الحسنى',ic:'lamp',items:[
   {id:'libbooks',t:'المكتبة الإسلامية',d:'كتب العقيدة والفقه والتفسير والحديث',ic:'lamp'},
   {id:'asma',t:'أسماء الله الحسنى',d:'الأسماء ومعانيها وشروحاتها',ic:'heart'},
   {id:'fatawa',t:'موسوعة الفتاوى',d:'فتاوى مصنفة حسب الموضوع مع مصادرها',ic:'scale'}]}
];
const MORE_TODAY={id:'today',t:'حديث اليوم',d:'حديث صحيح مع شرحه ومصدره',ic:'sun'};
const MORE_READY={shelf:1,topics:1,asma:1,libbooks:1,sira:1,today:1,hadithenc:1,t40:1,sharh:1,anbiya:1,sahaba:1,bukhari:1,muslim:1};
let moreView={v:'hub'};
const mIcon=id=>'<span class="qr-mi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(MI[id]||MI.book)+'</svg></span>';
const mBack=()=>'<button type="button" class="qr-ico" id="mback" aria-label="رجوع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+MI.back+'</svg></button>';
function mRow(o,attr,lead){return '<button type="button" class="qr-mcard'+(lead?' is-lead':'')+'" '+attr+'="'+o.id+'">'+mIcon(o.ic)+
 '<span class="qr-mt"><b>'+o.t+'</b><span>'+o.d+'</span></span>'+((MORE_READY[o.id]||o.items)?'':'<span class="qr-soon">قريبًا</span>')+'</button>'}
function hDay(){const arr=(window.MORE_DATA&&MORE_DATA.hadith&&MORE_DATA.hadith.items)||[];if(!arr.length)return null;
 const d=new Date();const day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
 return arr[((day%arr.length)+arr.length)%arr.length]}
function hView(item){const h=item||hDay();if(!h)return '<div class="qr-soonbox"><b>حديث اليوم</b><p>مفيش بيانات محمّلة.</p></div>';
 return '<div class="qr-hd"><div class="qr-hd-t">'+h.t+'</div>'+
 '<div class="qr-hd-row"><span class="qr-grade">'+h.g+'</span>'+(h.a?'<span class="qr-count">'+h.a+'</span>':'')+'</div>'+
 '<div class="qr-hd-e"><div class="qr-tf-h">الشرح</div>'+h.e+'</div>'+
 '<div class="qr-hd-src">المصدر: '+h.r+'<br><a href="'+h.u+'" target="_blank" rel="noopener">الموسوعة الحديثية — hadeethenc.com ↗</a></div></div>'+
 (item?'':'<p class="qr-hd-day">بيتغير كل يوم، ومش بيتكرر قبل ما الدورة تخلص.</p>')}
let mhQuery='',mhCat='',mhLimit=20;
function mhEsc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function mhNorm(t){return String(t).replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي')}
function mhRows(){
 const all=window.MORE_DATA?.hadith?.items||[];
 const q=mhNorm(mhQuery.trim());
 const rows=all.filter(h=>(!mhCat||h.c===mhCat)&&(!q||mhNorm(h.t+' '+h.e).includes(q)));
 return '<p class="qr-note" role="status">'+rows.length+' حديث من أصل '+all.length+'</p><div class="qr-mgrid">'+rows.slice(0,mhLimit).map(h=>'<button type="button" class="qr-mcard qr-hlist" data-mh="'+h.id+'"><span class="qr-mt"><b>'+mhEsc(h.t.length>115?h.t.slice(0,115)+'…':h.t)+'</b><span>'+mhEsc(h.c)+' · '+mhEsc(h.g)+'</span></span></button>').join('')+'</div>'+(rows.length>mhLimit?'<button type="button" class="qr-chip" id="mhmore">عرض المزيد</button>':'')+(rows.length?'':'<p class="qr-empty">مفيش أحاديث مطابقة للبحث.</p>')}
function mhList(){const all=window.MORE_DATA?.hadith?.items||[],cats=[...new Set(all.map(h=>h.c))];
 return '<p class="qr-note">مجموعة أولية من ١٣٤ حديثًا صحيحًا من الموسوعة الحديثية، بالنص والشرح والتخريج. ليست كامل الموسوعة.</p><input class="qr-search" id="mhsearch" type="search" aria-label="ابحث في الأحاديث" placeholder="ابحث في نص الحديث أو الشرح" value="'+mhEsc(mhQuery)+'"><label class="qr-lab">التصنيف<select class="qr-sel" id="mhcat"><option value="">كل التصنيفات</option>'+cats.map(c=>'<option'+(mhCat===c?' selected':'')+'>'+mhEsc(c)+'</option>').join('')+'</select></label><div id="mhresults">'+mhRows()+'</div>'}

/* ---- الأربعون النووية: عرض + حفظ واختبار ---- */
let n40Mode='list',n40Idx=-1,n40Reveal=false;
function n40(){return (window.MORE40&&MORE40.items)||[]}
function n40Open(){const a=n40();if(!a.length)return null;if(!Number.isFinite(n40Idx)||n40Idx<0||n40Idx>=a.length)n40Idx=Math.floor(Math.random()*a.length);return a[n40Idx]||a[0]}
function n40List(){
 const arr=n40();if(!arr.length)return '<div class="qr-soonbox"><b>الأربعون النووية</b><p>مفيش بيانات محمّلة.</p></div>';
 if(n40Mode==='drill'){
  const h=n40Open();if(!h)return '<p class="qr-note">مفيش بيانات محمّلة.</p>';
 const words=String(h.t||'').split(' '),cut=Math.min(14,Math.max(6,Math.round(words.length*0.34)));
  const head=words.slice(0,cut).join(' '),rest=words.slice(cut).join(' ');
  return '<p class="qr-note">اقرأ أول الحديث، وكمّل من حفظك، وبعدين اكشف التكملة.</p>'+
   '<div class="qr-hd"><div class="qr-hd-row"><span class="qr-count">الحديث '+ar(Math.max(1,n40().indexOf(h)+1))+' من '+ar(arr.length)+'</span></div>'+
   '<div class="qr-hd-t">'+esc(head)+' …</div>'+
   (n40Reveal?'<div class="qr-hd-e">'+esc(rest)+'</div>':'')+
   '</div>'+
   '<div class="qr-mrow"><button type="button" class="qr-chip'+(n40Reveal?'':' is-on')+'" id="n40reveal">'+(n40Reveal?'إخفاء التكملة':'أظهر التكملة')+'</button>'+
   '<button type="button" class="qr-chip" id="n40next">حديث آخر</button>'+
   '<button type="button" class="qr-chip" id="n40full">الحديث كامل</button></div>';
 }
 return '<p class="qr-note">الأربعون النووية كاملة بالنص من مصدرها، وتقدر تحفظها وتختبر نفسك.</p>'+
  '<div class="qr-mrow"><button type="button" class="qr-chip is-on" id="n40mode" data-mode="list">عرض</button><button type="button" class="qr-chip" id="n40mode" data-mode="drill">حفظ واختبار</button></div>'+
  '<div class="qr-mgrid">'+arr.map(h=>'<button type="button" class="qr-mcard qr-hlist" data-n40="'+h.n+'"><span class="qr-mt"><b>'+ar(h.n)+'. '+esc(h.t.length>110?h.t.slice(0,110)+'…':h.t)+'</b></span></button>').join('')+'</div>';
}
function n40Item(n){
 const h=n40().filter(x=>x.n===n)[0];if(!h)return '<div class="qr-soonbox"><b>الحديث</b><p>مش موجود.</p></div>';
 return '<div class="qr-hd"><div class="qr-hd-t">'+esc(h.t)+'</div>'+
  '<div class="qr-hd-src">المصدر: الأربعون النووية للإمام النووي — الحديث '+ar(h.n)+'<br><a href="https://sunnah.com/nawawi40:'+h.n+'" target="_blank" rel="noopener">sunnah.com/nawawi40:'+h.n+' ↗</a></div></div>'+
  '<p class="qr-hd-day">النص من مجموعة hadith-json المفتوحة (المأخوذة عن sunnah.com)، مش مكتوب يدويًا.</p>';
}
/* ---- شرح الأحاديث: نفس المصدر، عرض الشرح أولًا ---- */
let shQuery='',shLimit=15;
function shRows(){
 const all=(window.MORE_DATA&&MORE_DATA.hadith&&MORE_DATA.hadith.items)||[],q=mhNorm(shQuery.trim());
 const rows=all.filter(h=>!q||mhNorm(h.e+' '+h.t).includes(q));
 return '<p class="qr-note" role="status">'+rows.length+' شرحًا من أصل '+all.length+'</p><div class="qr-mgrid">'+rows.slice(0,shLimit).map(h=>'<button type="button" class="qr-mcard qr-hlist" data-mh="'+h.id+'"><span class="qr-mt"><b>'+esc(h.e.length>120?h.e.slice(0,120)+'…':h.e)+'</b><span>'+esc(h.c)+'</span></span></button>').join('')+'</div>'+(rows.length>shLimit?'<button type="button" class="qr-chip" id="shmore">عرض المزيد</button>':'')+(rows.length?'':'<p class="qr-empty">مفيش شرح مطابق للبحث.</p>');
}
function shList(){
 const all=(window.MORE_DATA&&MORE_DATA.hadith&&MORE_DATA.hadith.items)||[];
 return '<p class="qr-note">شروح مبسطة للأحاديث من الموسوعة الحديثية، من '+all.length+' حديثًا صحيحًا.</p><input class="qr-search" id="shsearch" type="search" aria-label="ابحث في الشروح" placeholder="ابحث في الشرح أو نص الحديث" value="'+esc(shQuery)+'"><div id="shresults">'+shRows()+'</div>';
}

/* ---- القصص: قصص الأنبياء وقصص الصحابة (ويكي مصدر) ---- */
function mLoad(flag,file){if(window[flag])return true;if(document.querySelector('script[data-q="'+file+'"]'))return false;
 var sc=document.createElement('script');sc.src=file;sc.dataset.q=file;sc.onload=function(){try{renderMore()}catch(e){}};
 document.head.appendChild(sc);return false}
function qSoon(t){return '<div class="qr-soonbox"><b>'+t+'</b><p>بيتم تحميل النصوص من المصدر…</p></div>'}
function qaList(){
 if(!mLoad('MOREQASAS','moreqasas.js?v=15'))return qSoon('قصص الأنبياء');
 const ps=MOREQASAS.prophets||[];
 return '<p class="qr-note">'+ps.length+' نبيًا، نصوص من «قصص الأنبياء» لابن كثير عبر ويكي مصدر.</p>'+
  '<div class="qr-mgrid">'+ps.map(function(p){return '<button type="button" class="qr-mcard" data-qp="'+p.id+'"><span class="qr-mt"><b>'+esc(p.t)+'</b><span>'+p.items.length+' فصلًا</span></span></button>'}).join('')+'</div>';
}
function qaOne(id){
 const p=(MOREQASAS.prophets||[]).filter(function(x){return x.id===id})[0];
 if(!p)return '<div class="qr-soonbox"><b>القصة</b><p>مش موجودة.</p></div>';
 return p.items.map(function(it){return '<div class="qr-hd"><div class="qr-hd-row"><span class="qr-count">'+esc(it.h)+'</span></div>'+
  '<div class="qr-hd-t" style="font-size:15px;line-height:2.05">'+esc(it.t)+'</div>'+
  '<div class="qr-hd-src"><a href="'+it.src+'" target="_blank" rel="noopener">ويكي مصدر ↗</a></div></div>'}).join('')+
  '<p class="qr-hd-day">النص مقتطف من المصدر أعلاه، والبقية على رابطه.</p>';
}
function saList(){
 if(!mLoad('MORESAHABA','moresahaba.js?v=15'))return qSoon('قصص الصحابة');
 const ss=MORESAHABA.sahaba||[];
 return '<p class="qr-note">'+ss.length+' من الصحابة، تراجم من «سير أعلام النبلاء» للذهبي عبر ويكي مصدر.</p>'+
  '<div class="qr-mgrid">'+ss.map(function(x){return '<button type="button" class="qr-mcard" data-qs="'+x.id+'"><span class="qr-mt"><b>'+esc(x.t)+'</b><span>ترجمة</span></span></button>'}).join('')+'</div>';
}
function saOne(id){
 const x=(MORESAHABA.sahaba||[]).filter(function(y){return y.id===id})[0];
 if(!x)return '<div class="qr-soonbox"><b>الترجمة</b><p>مش موجودة.</p></div>';
 return '<div class="qr-hd"><div class="qr-hd-t" style="font-size:15px;line-height:2.05">'+esc(x.x)+'</div>'+
  '<div class="qr-hd-src">'+esc(MORESAHABA.srcS||'')+'<br><a href="'+x.src+'" target="_blank" rel="noopener">ويكي مصدر ↗</a></div></div>'+
  '<p class="qr-hd-day">النص مقتطف من الترجمة، والبقية على رابط المصدر.</p>';
}

/* ---- صحيح البخاري وصحيح مسلم: تحميل بالأجزاء + بحث ---- */
const BPAGE=20,BOOKS={bukhari:{c:{},run:{},all:false,busy:false},muslim:{c:{},run:{},all:false,busy:false}};
let bView={b:null,page:0,q:'',loading:false};let bSearchFocus=false;
const BOOKS_META={bukhari:{name:'صحيح البخاري',src:'https://sunnah.com/bukhari',total:7095,chunk:1500,chunks:[{f:'3-morebukhari-1.js'},{f:'4-morebukhari-2.js'},{f:'5-morebukhari-3.js'},{f:'6-morebukhari-4.js'},{f:'7-morebukhari-5.js'}]},muslim:{name:'صحيح مسلم',src:'https://sunnah.com/muslim',total:7309,chunk:1500,chunks:[{f:'8-moremuslim-1.js'},{f:'9-moremuslim-2.js'},{f:'10-moremuslim-3.js'},{f:'11-moremuslim-4.js'},{f:'12-moremuslim-5.js'}]}};
function bookMeta(id){return BOOKS_META[id]}
function bookChunkFile(id,i){const m=bookMeta(id);if(!m||!m.chunks[i])return null;return m.chunks[i].f}
function bookLoadChunk(id,i,cb){
 const st=BOOKS[id];if(st.c[i]){cb&&cb();return true}
 const f=bookChunkFile(id,i);if(!f)return false;
 if(st.run[i])return false;st.run[i]=1;
 const sc=document.createElement('script');sc.src=f+'?v=18';
 sc.onload=function(){const mp=window.MP||{};const part=mp[f]||mp[f.replace(/^\d+-/,'')]||[];st.c[i]=part;st.run[i]=0;cb&&cb()};
 sc.onerror=function(){st.run[i]=0;cb&&cb()};
 document.head.appendChild(sc);return false;
}
const SHARH={bukhari:{f:'sharh-bukhari.js',g:'SHB',ready:0,run:0},muslim:{f:'sharh-muslim.js',g:'SHM',ready:0,run:0}};
function sharhLoad(id,cb){const s=SHARH[id];if(!s||s.ready||s.run)return;s.run=1;const sc=document.createElement('script');sc.src=s.f+'?v=20';
 sc.onload=function(){s.ready=1;s.run=0;cb&&cb()};sc.onerror=function(){s.run=0};document.head.appendChild(sc)}
function sharhOf(id,n){const s=SHARH[id];if(!s||!s.ready)return null;const o=window[s.g]||{};return o[n]||null}
function bookCount(id){const m=bookMeta(id);return m?m.total:0}
function bookSlice(id,from,to){
 const m=bookMeta(id),st=BOOKS[id],out=[];
 for(let i=0;i<m.chunks.length;i++){
  const start=i*m.chunk,end=start+m.chunk;
  if(end<=from)continue;if(start>=to)break;
  const part=st.c[i];if(!part)break;
  for(let k=0;k<part.length;k++){const pos=start+k;if(pos>=from&&pos<to)out.push(part[k])}
 }
 return out
}
function bookLoadedCount(id){const m=bookMeta(id),st=BOOKS[id];let n=0;for(let i=0;i<m.chunks.length;i++){if(st.c[i])n+=st.c[i].length;else break}return n}
function bookEnsure(id,upto,cb){
 const m=bookMeta(id);if(!m)return true;
 const need=Math.min(m.chunks.length,Math.floor(upto/m.chunk)+1);
 let pending=0,missing=false;
 for(let i=0;i<need;i++){if(!BOOKS[id].c[i]){missing=true;bookLoadChunk(id,i,cb)}}
 return !missing;
}
function bookList(id){
 const m=bookMeta(id);if(!m)return qSoon('بيتم تجهيز الكتاب');
 const st=BOOKS[id];
 const box='<input class="qr-search" id="bsearch" type="search" aria-label="ابحث في الكتاب" placeholder="ابحث في '+esc(m.name)+'" value="'+esc(bView.q)+'">';
 if(bView.q){
  if(!st.all){
   if(!st.busy){st.busy=true;let i=0;const step=function(){if(i>=m.chunks.length){st.all=true;st.busy=false;renderMore();return}
     bookLoadChunk(id,i,function(){i++;step()})};step()}
   const done=bookLoadedCount(id);
   return box+'<p class="qr-note" role="status">بندوّر في الكتاب كله… ('+ar(done)+' من '+ar(m.total)+')</p>'+'<div class="qr-mgrid">'+bookRowsAll(id).join('')+'</div>';
  }
  const rows=bookRowsAll(id);
  return box+'<p class="qr-note" role="status">'+ar(rows.length)+' نتيجة في '+esc(m.name)+'</p>'+(rows.length?'<div class="qr-mgrid">'+rows.join('')+'</div>':'<p class="qr-empty">مفيش حديث مطابق.</p>');
 }
 const from=0,to=(bView.page+1)*BPAGE;
 const ready=bookEnsure(id,to,renderMore);
 const items=bookSlice(id,from,to);
 const more=to<m.total;
 return '<p class="qr-note">'+esc(m.name)+' — '+ar(m.total)+' حديثًا بالنص. '+(st.all?'':'بيتحمّل على أجزاء.')+'</p>'+box+
  (items.length?'<div class="qr-mgrid">'+items.map(function(it){return bookRow(id,it)}).join('')+'</div>':(ready?'':'<p class="qr-note">بيتم تحميل الأحاديث…</p>'))+
  (more&&ready?'<button type="button" class="qr-chip" id="bmore">عرض المزيد ('+ar(Math.min(BPAGE,m.total-to))+' من '+ar(m.total)+')</button>':'');
}
function bookRow(id,it){return '<button type="button" class="qr-mcard qr-hlist" data-bk="'+id+'" data-bn="'+it[0]+'"><span class="qr-mt"><b>'+ar(it[0])+'. '+esc(it[1].length>120?it[1].slice(0,120)+'…':it[1])+'</b></span></button>'}
function bookRowsAll(id){
 const m=bookMeta(id),st=BOOKS[id],q=mhNorm(bView.q.trim()),out=[];
 for(let i=0;i<m.chunks.length;i++){const part=st.c[i];if(!part)continue;
  for(const it of part){if(mhNorm(it[1]).includes(q))out.push(bookRow(id,it));if(out.length>=60)return out}}
 return out;
}
function bookItem(id,n){
 const m=bookMeta(id);const st=BOOKS[id];
 let found=null;
 for(let i=0;i<m.chunks.length;i++){const part=st.c[i];if(!part)continue;for(const it of part){if(it[0]===n){found=it;break}}if(found)break}
 if(!found)return '<div class="qr-soonbox"><b>الحديث</b><p>بيتم تحميله…</p></div>';
 sharhLoad(id,renderMore);
 const shv=sharhOf(id,n);
 return '<div class="qr-hd"><div class="qr-hd-t">'+esc(found[1])+'</div>'+
  '<div class="qr-hd-src">المصدر: '+esc(m.name)+' — الحديث '+ar(n)+'<br><a href="'+m.src+':'+n+'" target="_blank" rel="noopener">'+m.src.replace('https://','')+':'+n+' ↗</a></div></div>'+
  (shv?'<div class="qr-hd-e"><div class="qr-tf-h">الشرح</div>'+esc(shv)+'<p class="qr-hd-day" style="margin-top:10px">الشرح من الموسوعة الحديثية — الدرر السنية (hadeethenc.com).</p></div>'
   :(SHARH[id].ready?'<p class="qr-note">لا يوجد شرح متاح لهذا الحديث.</p>':'<p class="qr-note">بيتم تحميل الشرح…</p>'))+
  '<p class="qr-hd-day">النص من مجموعة hadith-json المفتوحة (المأخوذة عن sunnah.com).</p>';
}

/* ---- font size control (A- / A+) for reading surfaces ---- */
var FS_STEPS=[13,15,17.5,20,23.5];
function fsGet(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
function fsPut(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var fsState={hadith:fsGet('more-fs-hadith.v1',1),qisas:fsGet('more-fs-qisas.v1',1)};
function fsKey(){if(!moreView)return 'hadith';if(moreView.g==='qisas'||moreView.v==='prop'||moreView.v==='sah')return 'qisas';return 'hadith'}
function fsNow(){var k=fsKey(),v=fsState[k];if(!(v>=0&&v<FS_STEPS.length))v=1;return v}
function fsApply(){var el=document.getElementById('moresec');if(el)el.setAttribute('data-fs',String(fsNow()))}
function fsSet(d){var k=fsKey(),v=fsNow()+d;if(v<0)v=0;if(v>FS_STEPS.length-1)v=FS_STEPS.length-1;fsState[k]=v;fsPut('more-fs-'+k+'.v1',v);fsApply()}
function fsBar(){
 var v=fsNow(),lbl=['أصغر','صغير','متوسط','كبير','أكبر'][v]||'صغير';
 return '<div class="qr-fsbar" role="group" aria-label="تكبير الخط">'+
  '<span class="qr-fsbar-l">حجم الخط</span>'+
  '<button type="button" class="qr-fsbtn" id="fsminus" aria-label="تصغير الخط"'+(v===0?' disabled':'')+'>أ&minus;</button>'+
  '<span class="qr-fsbar-v">'+lbl+'</span>'+
  '<button type="button" class="qr-fsbtn" id="fsplus" aria-label="تكبير الخط"'+(v===FS_STEPS.length-1?' disabled':'')+'>أ+</button>'+
  '</div>';
}
(function(){
 var css=''+
  '.qr-fsbar{display:flex;align-items:center;gap:8px;margin:10px 0 6px;flex-wrap:wrap}'+
  '.qr-fsbar-l{font-size:12px;color:#8fa3c4}'+
  '.qr-fsbar-v{font-size:12px;color:#cfe0ff;min-width:44px;text-align:center}'+
  '.qr-fsbtn{font-family:inherit;font-size:15px;line-height:1;padding:7px 12px;border-radius:10px;border:1px solid rgba(120,160,220,.45);background:rgba(30,48,78,.75);color:#e8f1ff;cursor:pointer}'+
  '.qr-fsbtn:disabled{opacity:.38;cursor:default}'+
  '.qr-fsbtn:active{transform:translateY(1px)}'+
  '#moresec[data-fs="0"] .qr-hd-t,#moresec[data-fs="0"] .qr-hd-e{font-size:13px!important;line-height:1.95!important}'+
  '#moresec[data-fs="1"] .qr-hd-t,#moresec[data-fs="1"] .qr-hd-e{font-size:15px!important;line-height:2.05!important}'+
  '#moresec[data-fs="2"] .qr-hd-t,#moresec[data-fs="2"] .qr-hd-e{font-size:17.5px!important;line-height:2.1!important}'+
  '#moresec[data-fs="3"] .qr-hd-t,#moresec[data-fs="3"] .qr-hd-e{font-size:20px!important;line-height:2.15!important}'+
  '#moresec[data-fs="4"] .qr-hd-t,#moresec[data-fs="4"] .qr-hd-e{font-size:23.5px!important;line-height:2.2!important}'+
  '#moresec .qr-hd-t,#moresec .qr-hd-e{overflow-wrap:anywhere;word-break:break-word;max-width:100%}';
 var el=document.getElementById('qr-fscss');
 if(!el){el=document.createElement('style');el.id='qr-fscss';document.head.appendChild(el)}
 el.textContent=css;
})();

function buzz(ms){try{if(navigator.vibrate)navigator.vibrate(ms||8)}catch(e){}}
function dlFill(s,p){const b=document.querySelector('.qr-card-dl[data-dl="'+s+'"]');if(b){b.style.setProperty('--p',p||0);b.classList.toggle('is-dling',(p||0)>0&&p<1)}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-tab],.qr-chip,.qr-btn,.qr-card-main,.qr-rec-main,.qr-mcard,.qr-heart,.qr-mini,.qr-mres');if(t)buzz(8)},true);
/* ===== وضع الحفظ ===== */
(function(){
 function g(){try{return JSON.parse(localStorage.getItem('quran-hz.v1'))===true}catch(e){return false}}
 function sg(v){try{localStorage.setItem('quran-hz.v1',JSON.stringify(v))}catch(e){}}
 var HI=0;
 window.__m2stopApp=function(){try{if(window.__qr)window.__qr.stop()}catch(e){}};
 window.__m2playApp=function(rid,sid){try{if(window.__qr)window.__qr.play(rid,sid)}catch(e){}};
 window.__hzOn=g();
 function ays(){return Array.prototype.slice.call(document.querySelectorAll('#reader .qr-ay'))}
 function sync(){var b=document.getElementById('hztog');if(b){b.setAttribute('aria-pressed',window.__hzOn);b.classList.toggle('is-on',window.__hzOn)}var c=document.getElementById('hzctl');if(c)c.hidden=!window.__hzOn;var r=document.getElementById('reader');if(r)r.classList.toggle('qr-hz',window.__hzOn);if(!window.__hzOn)ays().forEach(function(a){a.classList.remove('is-rv')})}
 function go(d){var a=ays();if(!a.length)return;HI=Math.max(0,Math.min(a.length-1,(HI||0)+d));a.forEach(function(x,i){x.classList.toggle('is-rv',i===HI)});a[HI].scrollIntoView({behavior:'smooth',block:'center'});var st=document.getElementById('hzstat');if(st)st.textContent='الآية '+(HI+1)+' من '+a.length}
 document.addEventListener('click',function(e){
  var tt=e.target.closest?e.target.closest('#reader .qr-ay-t'):null;
  if(tt&&window.__hzOn){var card=tt.closest('.qr-ay');if(card)card.classList.toggle('is-rv');return}
  var id=e.target.id;
  if(id==='hztog'){window.__hzOn=!window.__hzOn;sg(window.__hzOn);sync();if(window.__hzOn){var a=ays();HI=0;a.forEach(function(x,i){x.classList.toggle('is-rv',i===0)});if(a[0])a[0].scrollIntoView({behavior:'smooth',block:'center'})}return}
  if(id==='hznext'){go(1);return}
  if(id==='hzprev'){go(-1);return}
  if(id==='hzall'){var a2=ays();var all=a2.every(function(x){return x.classList.contains('is-rv')});a2.forEach(function(x){x.classList.toggle('is-rv',!all)});return}
 });
 window.__hzSync=sync;
})();
/* ===== مشغّل مصغّر ===== */
(function(){
 const au=document.getElementById('audio');if(!au)return;
 const Q=window.__qr||{},qico=Q.ico||function(){return''};
 const bar=document.createElement('div');bar.id='qmini';bar.className='qr-mp';
 bar.innerHTML='<span class="qr-mp-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><button type="button" class="qr-mp-main" id="qmmain"><span class="qr-mp-t" id="qmt"></span><span class="qr-mp-s" id="qms"></span></button><span class="qr-mp-c"><button type="button" class="qr-mp-b" id="qmn" aria-label="السورة التالية">'+qico('next')+'</button><button type="button" class="qr-mp-pp" id="qmpp" aria-label="تشغيل أو إيقاف">'+qico('play')+'</button><button type="button" class="qr-mp-b" id="qmpv" aria-label="السورة السابقة">'+qico('prev')+'</button><button type="button" class="qr-mp-b" id="qmsh" aria-label="تشغيل عشوائي">'+qico('shuffle')+'</button><button type="button" class="qr-mp-b" id="qmx" aria-label="إغلاق">'+qico('x')+'</button></span><i class="qr-mp-bar"><b id="qmb"></b></i>';
 document.body.appendChild(bar);
 const q=function(id){return document.getElementById(id)};
 function names(){const b=document.getElementById('pbody');if(!b)return['',''];const n=b.querySelector('.qr-now-name'),r=b.querySelector('.qr-now-rec');return[n?n.textContent.trim():'',r?r.textContent.trim():'']}
 function upd(){const nm=names();if(!nm[0]){bar.classList.remove('is-on');return}if(q('qmt'))q('qmt').textContent=nm[0];if(q('qms'))q('qms').textContent=nm[1];const d=au.duration||0;if(q('qmb'))q('qmb').style.transform='scaleX('+(d?Math.min(1,au.currentTime/d):0)+')';bar.classList.toggle('is-play',!au.paused);if(q('qmpp'))q('qmpp').innerHTML=au.paused?qico('play'):qico('pause')}
 function vis(){const p=document.getElementById('player');const has=!!(au.currentSrc||au.src);const rr=p?p.getBoundingClientRect():null;const out=!p||rr.bottom<=2||rr.top>window.innerHeight;if(has&&out){bar.classList.add('is-on');upd()}else{bar.classList.remove('is-on')}}
 window.addEventListener('scroll',vis,{passive:true});
 ['play','pause','timeupdate','loadedmetadata','ended'].forEach(function(ev){au.addEventListener(ev,vis)});
 q('qmmain').onclick=function(){const p=document.getElementById('player');if(p)p.scrollIntoView({behavior:'smooth',block:'start'})};
 q('qmpp').onclick=function(e){e.stopPropagation();if(au.paused){au.play().catch(function(){})}else{au.pause()}vis()};
 q('qmn').onclick=function(e){e.stopPropagation();if(Q.step)Q.step(1)};
 q('qmpv').onclick=function(e){e.stopPropagation();if(Q.step)Q.step(-1)};
 q('qmsh').onclick=function(e){e.stopPropagation();if(Q.shuffle)Q.shuffle()};
 q('qmx').onclick=function(e){e.stopPropagation();if(Q.close)Q.close();vis()};
 setInterval(vis,1200);vis();
})();
function loadMoreData(){mLoad('MORE_DATA','more.js?v=29');mLoad('MORE40','more40.js?v=32')}
setTimeout(function(){try{var c=navigator.connection||{};if(c.saveData||/2g|3g/.test(c.effectiveType||''))return;if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.controller.postMessage('warm')}catch(e){}},20000);
function moreBody(){
 if(moreView.v!=='hub'&&!window.MORE_DATA){loadMoreData();return '<div class="qr-soonbox"><b>المزيد</b><p>بيتم تحميل المحتوى…</p></div>'}

 if(moreView.v==='hub'){
  return '<div class="qr-row-h"><h2 class="qr-h2">المزيد</h2></div>'+
   '<div class="qr-mgrid">'+mRow(MORE_TODAY,'data-ms',1)+'</div>'+mResume()+
   '<div class="qr-tf-h">المكتبة الإسلامية</div>'+
   '<div class="qr-mgrid">'+MORE_GROUPS.map(function(g){return mRow(g,'data-mg')}).join('')+'</div>'}
 const g=MORE_GROUPS.filter(function(x){return x.id===moreView.g})[0]||MORE_GROUPS[0];
 if(moreView.v==='group'){
  if(g.grid)return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+g.t+'</h2></div>'+seerahGrid();
  if(g.shelf)return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+g.t+'</h2></div>'+shelfView();
  if(g.topics)return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+g.t+'</h2></div>'+topicsView();
  return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+g.t+'</h2></div>'+
   '<p class="qr-note">'+g.d+'</p>'+
   '<div class="qr-mgrid">'+g.items.map(function(it){return mRow(it,'data-ms')}).join('')+'</div>'}
 if(moreView.v==='scat')return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+esc(((LX.scats||[])[moreView.i]||{}).c||'الكتب')+'</h2></div>'+shelfCatView(moreView.i);
 if(moreView.v==='asmaone'||moreView.v==='lbl'||moreView.v==='lbk')return lxView();
 if(moreView.v==='item'){const h=(window.MORE_DATA?.hadith?.items||[]).find(h=>h.id===moreView.h);return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">الحديث وشرحه</h2></div>'+fsBar()+hView(h)}
 if(moreView.v==='prop')return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+esc(((MOREQASAS.prophets||[]).filter(function(x){return x.id===moreView.p})[0]||{}).t||'قصة')+'</h2></div>'+fsBar()+qaOne(moreView.p);
 if(moreView.v==='sah')return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+esc(((MORESAHABA.sahaba||[]).filter(function(x){return x.id===moreView.s2})[0]||{}).t||'ترجمة')+'</h2></div>'+fsBar()+saOne(moreView.s2);
 if(moreView.v==='bk')return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+esc((bookMeta(moreView.b)||{}).name||'الكتاب')+' — '+ar(moreView.n)+'</h2></div>'+fsBar()+bookItem(moreView.b,moreView.n);
 if(moreView.v==='n40'){const nn=Number(moreView.n);if(!Number.isFinite(nn)||nn<=0){moreView={v:'sec',g:'ahadith',s:'t40'};return moreBody()}
  return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">الحديث '+ar(nn)+'</h2></div>'+fsBar()+n40Item(nn)}
 if(moreView.v==='topic')return topicView(moreView.i);
 if(moreView.v==='today')return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">حديث اليوم</h2></div>'+fsBar()+hView();
 const s=g.items.filter(function(x){return x.id===moreView.s})[0]||g.items[0];
 const head='<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+s.t+'</h2></div>';
 if(s.id==='asma')return head+asmaList();
 if(s.id==='libbooks')return head+lbBooks();
 if(s.id==='sira')return head+lxList('sira_ibn_hisham',true);
 if(s.id==='shamail')return head+'<div class="qr-soonbox"><b>شمائل الرسول ﷺ</b><p>لسه ما لقيتش نص كتاب الشمائل المحمدية متاح للتحميل بمصدر موثّق، ومش هكتبه من الذاكرة. هيتفتح أول ما يتوفر نصه بمصدره.</p></div>';
 if(s.id==='fatawa')return head+'<div class="qr-soonbox"><b>موسوعة الفتاوى</b><p>لسه ما لقيتش مجموعة فتاوى مصنّفة بالموضوع ومصرّح بإعادة نشرها بمصدرها، ومش هكتب فتاوى من الذاكرة. هتتفتح أول ما يتوفر مصدر موثّق.</p></div>';
 if(s.id==='hadithenc')return head+mhList();
 if(s.id==='t40')return head+n40List();
 if(s.id==='sharh')return head+shList();
 if(s.id==='anbiya')return head+qaList();
 if(s.id==='sahaba')return head+saList();
 if(s.id==='bukhari'||s.id==='muslim'){if(!bookMeta(s.id))return head+qSoon('بيتم تجهيز الكتاب');bView.b=s.id;if(!BOOKS[s.id].started){BOOKS[s.id].started=1;bView.page=0;bView.q=''}return head+bookList(s.id)}
 return head+'<div class="qr-soonbox"><b>'+s.t+'</b><p>'+s.d+'</p><p style="margin-top:10px">القسم لسه بيتجهز، وهيتفتح بمصادره أول ما يخلص.</p></div>'}
function topicsLoad(){mLoad('MORE40','more40.js?v=32')}
/* أيقونات ذهبية خطية (Lucide, MIT) — 26px بنفس مساحة الإيموجي، لون ذهبي */
var GIC={"flame": "<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\" />", "trees": "<path d=\"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z\" /> <path d=\"M7 16v6\" /> <path d=\"M13 19v3\" /> <path d=\"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5\" />", "sunrise": "<path d=\"M12 2v8\" /> <path d=\"m4.93 10.93 1.41 1.41\" /> <path d=\"M2 18h2\" /> <path d=\"M20 18h2\" /> <path d=\"m19.07 10.93-1.41 1.41\" /> <path d=\"M22 22H2\" /> <path d=\"m8 6 4-4 4 4\" /> <path d=\"M16 18a4 4 0 0 0-8 0\" />", "heart-handshake": "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" /> <path d=\"M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66\" /> <path d=\"m18 15-2-2\" /> <path d=\"m15 18-2-2\" />", "hand-heart": "<path d=\"M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16\" /> <path d=\"m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\" /> <path d=\"m2 15 6 6\" /> <path d=\"M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z\" />", "wheat": "<path d=\"M2 22 16 8\" /> <path d=\"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z\" /> <path d=\"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" />", "sprout": "<path d=\"M7 20h10\" /> <path d=\"M10 20c5.5-2.5.8-6.4 3-10\" /> <path d=\"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z\" /> <path d=\"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z\" />", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />", "heart-pulse": "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" /> <path d=\"M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\" />", "link": "<path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\" /> <path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\" />", "heart": "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" />", "lamp": "<path d=\"M8 2h8l4 10H4L8 2Z\" /> <path d=\"M12 12v6\" /> <path d=\"M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z\" />", "trophy": "<path d=\"M6 9H4.5a2.5 2.5 0 0 1 0-5H6\" /> <path d=\"M18 9h1.5a2.5 2.5 0 0 0 0-5H18\" /> <path d=\"M4 22h16\" /> <path d=\"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22\" /> <path d=\"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22\" /> <path d=\"M18 2H6v7a6 6 0 0 0 12 0V2Z\" />", "users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <path d=\"M16 3.13a4 4 0 0 1 0 7.75\" />", "bird": "<path d=\"M16 7h.01\" /> <path d=\"M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20\" /> <path d=\"m20 7 2 .5-2 .5\" /> <path d=\"M10 18v3\" /> <path d=\"M14 17.75V21\" /> <path d=\"M7 18a6 6 0 0 0 3.84-10.61\" />", "coins": "<circle cx=\"8\" cy=\"8\" r=\"6\" /> <path d=\"M18.09 10.37A6 6 0 1 1 10.34 18\" /> <path d=\"M7 6h1v4\" /> <path d=\"m16.71 13.88.7.71-2.82 2.82\" />", "flower": "<circle cx=\"12\" cy=\"12\" r=\"3\" /> <path d=\"M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5\" /> <path d=\"M12 7.5V9\" /> <path d=\"M7.5 12H9\" /> <path d=\"M16.5 12H15\" /> <path d=\"M12 16.5V15\" /> <path d=\"m8 8 1.88 1.88\" /> <path d=\"M14.12 9.88 16 8\" /> <path d=\"m8 16 1.88-1.88\" /> <path d=\"M14.12 14.12 16 16\" />", "anchor": "<path d=\"M12 22V8\" /> <path d=\"M5 12H2a10 10 0 0 0 20 0h-3\" /> <circle cx=\"12\" cy=\"5\" r=\"3\" />", "leaf": "<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\" /> <path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\" />", "book-open": "<path d=\"M12 7v14\" /> <path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\" />", "sparkles": "<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\" /> <path d=\"M20 3v4\" /> <path d=\"M22 5h-4\" /> <path d=\"M4 17v2\" /> <path d=\"M5 18H3\" />", "book": "<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\" />", "crown": "<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\" /> <path d=\"M5 21h14\" />", "shield": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />", "circle-dashed": "<path d=\"M10.1 2.182a10 10 0 0 1 3.8 0\" /> <path d=\"M13.9 21.818a10 10 0 0 1-3.8 0\" /> <path d=\"M17.609 3.721a10 10 0 0 1 2.69 2.7\" /> <path d=\"M2.182 13.9a10 10 0 0 1 0-3.8\" /> <path d=\"M20.279 17.609a10 10 0 0 1-2.7 2.69\" /> <path d=\"M21.818 10.1a10 10 0 0 1 0 3.8\" /> <path d=\"M3.721 6.391a10 10 0 0 1 2.7-2.69\" /> <path d=\"M6.391 20.279a10 10 0 0 1-2.69-2.7\" />", "scroll": "<path d=\"M19 17V5a2 2 0 0 0-2-2H4\" /> <path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />", "landmark": "<line x1=\"3\" x2=\"21\" y1=\"22\" y2=\"22\" /> <line x1=\"6\" x2=\"6\" y1=\"18\" y2=\"11\" /> <line x1=\"10\" x2=\"10\" y1=\"18\" y2=\"11\" /> <line x1=\"14\" x2=\"14\" y1=\"18\" y2=\"11\" /> <line x1=\"18\" x2=\"18\" y1=\"18\" y2=\"11\" /> <polygon points=\"12 2 20 7 4 7\" />", "moon": "<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\" />", "gem": "<path d=\"M6 3h12l4 6-10 13L2 9Z\" /> <path d=\"M11 3 8 9l4 13 4-13-3-6\" /> <path d=\"M2 9h20\" />", "library": "<path d=\"m16 6 4 14\" /> <path d=\"M12 6v14\" /> <path d=\"M8 8v12\" /> <path d=\"M4 4v16\" />"};
var TIC={"🔥": "flame", "🏞️": "trees", "🌅": "sunrise", "💍": "heart-handshake", "🤲": "hand-heart", "🌾": "wheat", "🌱": "sprout", "☀️": "sun", "💚": "heart-pulse", "🔗": "link", "❤️": "heart", "🕯️": "lamp", "🏆": "trophy", "👨‍👩‍👧": "users", "🕊️": "bird", "🪙": "coins", "🌷": "flower", "⚓": "anchor", "🍂": "leaf", "📖": "book-open", "💫": "sparkles", "📗": "book", "👑": "crown", "🤍": "hand-heart", "🛡️": "shield", "📿": "circle-dashed"};
var SIC={"sira_ibn_hisham": "scroll", "zad_almaad": "sprout", "bidaya": "landmark", "shamail": "moon", "dalail": "sparkles", "uyun": "book", "shafa": "gem", "tabaqat": "library"};
function gic(n){var p=GIC[n];if(!p)return '';return '<svg class="qr-gic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
function gicOr(n,g){return GIC[n]?gic(n):g}
function topicsView(){
 if(!window.QTOPICS){topicsLoad();
  return '<div class="qr-soonbox"><b>تصفح الآيات حسب الموضوع</b><p>بيتم تحميل المواضيع…</p></div>'}
 var T=window.QTOPICS,cards=T.map(function(t,i){
  return '<button type="button" class="qr-sgc" data-tp="'+i+'">'+gicOr(TIC[t.e],t.e)+''+
   '<span class="qr-sgc-t">'+esc(t.t)+'</span><span class="qr-sgc-n">'+ar(t.a.length)+(t.c>t.a.length?'+':'')+' آية</span></button>'}).join('');
 return '<p class="qr-note">'+ar(T.length)+' موضوعًا، والعدد اللي تحت كل موضوع محسوب من نص المصحف عندنا.</p>'+
  '<div class="qr-sgrid">'+cards+'</div>'+
  '<p class="qr-src" style="margin-top:12px">دوس على أي موضوع تشوف آياته، ودوس على أي آية تفتحها في المصحف.</p>';
}
function topicView(i){
 var T=window.QTOPICS;if(!T)return topicsView();
 var t=T[i];if(!t)return topicsView();
 var rows=t.a.map(function(x){
  return '<button type="button" class="qr-mcard" data-ay="'+x[1]+'" data-s="'+x[0]+'">'+
   '<span class="qr-mi" style="font-size:17px">'+t.e+'</span>'+
   '<span class="qr-mt"><b>سورة '+esc((window.QSURA&&QSURA[x[0]-1])||x[0])+' — آية '+ar(x[1])+'</b><span>'+esc(x[2])+'…</span></span></button>'}).join('');
 return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+t.e+' '+esc(t.t)+'</h2></div>'+
  '<p class="qr-note">'+(t.c>t.a.length?ar(t.a.length)+'+ آية من '+ar(t.c):ar(t.a.length)+' آية')+'. دوس على أي آية تفتحها في المصحف.</p>'+
  '<div class="qr-mgrid">'+rows+'</div>';
}
function shelfLoad(){
 if(LX.scats||LX.srun)return;
 LX.srun=1;
 lxJson('3-shelf-index.json?v=2',function(j){LX.scats=j;LX.srun=0;LX.serr=0;renderMore()},function(){LX.srun=0;LX.serr=1;renderMore()});
}
function shelfCatLoad(i){
 LX.spool=LX.spool||[];LX.catd=LX.catd||{};LX.catr=LX.catr||{};
 if(LX.catd[i]||LX.catr[i])return;
 var c=(LX.scats||[])[i];if(!c)return;
 LX.catr[i]=1;
 lxJson(c.f,function(j){LX.catd[i]=j;LX.spool=LX.spool.concat(j);LX.catr[i]=0;renderMore()},function(){LX.catr[i]=0;LX.cate=1;renderMore()});
}
function shelfView(){
 shelfLoad();
 if(LX.serr)return lxFail();
 if(!LX.scats)return lxLoading('المكتبة الكلاسيكية');
 var cats=LX.scats,tb=0,tp=0;
 cats.forEach(function(c){tb+=c.n;tp+=c.p});
 var cards=cats.map(function(c,i){
  return '<button type="button" class="qr-sgc" data-sc="'+i+'"><span class="qr-sgc-e" aria-hidden="true">'+(c.e||'\u{1F4DA}')+'</span>'+
   '<span class="qr-sgc-t">'+esc(c.c)+'</span><span class="qr-sgc-n">'+ar(c.n)+' كتاب'+(c.p?' \u00b7 '+ar(c.p)+' صفحة':' \u00b7 روابط')+'</span></button>'}).join('');
 return '<p class="qr-note">'+ar(tb)+' كتاب\u064bا في '+ar(cats.length)+' أبواب. اللي عليه «رابط خارجي» بيفتح على المكتبة الشاملة، واللي من غير رابط نصه من متن قديم من غير تحقيق حديث.</p>'+
  '<div class="qr-sgrid">'+cards+'</div>'+
  '<p class="qr-src" style="margin-top:12px">المعروض هنا نص متن قديم من غير تحقيق حديث، والمصدر مذكور داخل الكتاب. الكتب المحققة حديثًا بنحط رابطها بس.</p>';
}
function shelfCatView(i){
 shelfCatLoad(i);
 var c=(LX.scats||[])[i]||{c:'',n:0,p:0};
 var books=(LX.catd||{})[i];
 if(!books)return LX.cate?lxFail():lxLoading(c.c||'الكتب');
 var cards=books.map(function(b){
  if(b.lk)return lxLinkCard(b.t,b.e||'\u{1F4D7}',b.u);
  return '<button type="button" class="qr-sgc" data-lb="'+b.s+'"><span class="qr-sgc-e" aria-hidden="true">'+(b.e||'\u{1F4D7}')+'</span>'+
   '<span class="qr-sgc-t">'+esc(b.t)+'</span><span class="qr-sgc-n">'+ar(b.ch.length)+' صفحة</span></button>'}).join('');
 return '<p class="qr-note">'+ar(books.length)+' كتاب\u064bا في \u00ab'+esc(c.c)+'\u00bb.</p>'+
  '<div class="qr-sgrid">'+cards+'</div>';
}
var SEERAH=[['sira_ibn_hisham','\u{1F4DC}','https://shamela.ws/book/23833','السيرة النبوية لابن هشام'],['zad_almaad','\u{1F33F}','https://shamela.ws/book/21713','زاد المعاد'],['bidaya','\u{1F3DB}\uFE0F'],['shamail','\u{1F319}','https://shamela.ws/book/13037','الشمائل المحمدية'],['dalail','\u2728','https://shamela.ws/book/7478','دلائل النبوة للبيهقي'],['uyun','\u{1F4D7}','https://shamela.ws/book/23653','عيون الأثر'],['shafa','\u{1F48E}','https://shamela.ws/book/1753','الشفا بتعريف حقوق المصطفى'],['tabaqat','\u{1F4DA}','https://shamela.ws/book/1686','الطبقات الكبرى']];
var LXLINKS=[['الشفا بتعريف حقوق المصطفى','\u{1F48E}','https://shamela.ws/book/1753'],['الأذكار للنووي','\u{1F4FF}','https://shamela.ws/book/1956'],['الكلم الطيب','\u{1F33C}','https://shamela.ws/book/21578'],['الوابل الصيب','\u{1F327}\uFE0F','https://shamela.ws/book/216']];
function lxLinkCard(t,e,u,n){return '<a class="qr-sgc qr-sgl" href="'+esc(u)+'" target="_blank" rel="noopener"><span class="qr-sgc-e" aria-hidden="true">'+gicOr(n,e)+'</span><span class="qr-sgc-t">'+esc(t)+'</span><span class="qr-sgc-n">رابط خارجي \u2197 الشاملة</span></a>'}
function seerahGrid(){
 lxEnsureIdx();
 var idx=LX.idx||[],cards=SEERAH.map(function(x){
  if(x[2])return lxLinkCard(x[3],x[1],x[2],SIC[x[0]]);
  var b=idx.filter(function(y){return y.s===x[0]})[0];
  var n=b&&b.ch?b.ch.length:0;
  return '<button type="button" class="qr-sgc" data-lb="'+x[0]+'">'+gicOr(SIC[x[0]],x[1])+''+
   '<span class="qr-sgc-t">'+esc(b?b.t:'البداية والنهاية')+'</span>'+
   '<span class="qr-sgc-n">'+(n?ar(n)+' باب':'\u2026')+'</span></button>'}).join('');
 return '<p class="qr-note">'+ar(SEERAH.length)+' كتب سيرة. الكتب اللي عليها «رابط خارجي» بتفتح على المكتبة الشاملة، لأن طبعاتها محققة حديثًا ومش بنعرضها هنا.</p>'+
  '<div class="qr-sgrid">'+cards+'</div>'+
  '<p class="qr-src" style="margin-top:12px">اللي بيتعرض هنا نص متن قديم من غير تحقيق حديث، والمصدر والطبعة مذكوران داخل الكتاب.</p>';
}
function renderMore(){try{mSaveLast()}catch(_){}const b=document.getElementById('morebody'),lk=document.getElementById('morelook');
 if(!b)return;b.innerHTML=moreBody();fsApply();
 if(moreView.v!=='hub'){var _m=document.getElementById('m2sec'),_b2=document.getElementById('bksec');if(_m)_m.remove();if(_b2)_b2.remove()}
 if(!window.__hubObs){window.__hubObs=new MutationObserver(function(){if(moreView.v==='hub')return;var _x=document.getElementById('m2sec'),_y=document.getElementById('bksec');if(_x)_x.remove();if(_y)_y.remove()});window.__hubObs.observe(b,{childList:true})}if(lk)lk.hidden=moreView.v!=='hub';
 if(bSearchFocus){const bi=document.getElementById('bsearch');if(bi){bi.focus();try{bi.setSelectionRange(bi.value.length,bi.value.length)}catch(_){}}}}
(function(){
 var ms=document.getElementById('moresec');if(!ms)return;
 ms.addEventListener('click',function(e){
  bSearchFocus=false;
  if(e.target.closest('#fsminus')){fsSet(-1);renderMore();return}
  if(e.target.closest('#fsplus')){fsSet(1);renderMore();return}
  var hi=e.target.closest('[data-mh]');if(hi){moreView={v:'item',h:hi.dataset.mh,bv:{v:'sec',g:'ahadith',s:moreView.s||'hadithenc'}};renderMore();window.scrollTo({top:0});return}
  var qp=e.target.closest('[data-qp]');if(qp){moreView={v:'prop',p:qp.dataset.qp};renderMore();window.scrollTo({top:0});return}
  var qs=e.target.closest('[data-qs]');if(qs){moreView={v:'sah',s2:qs.dataset.qs};renderMore();window.scrollTo({top:0});return}
  var bk=e.target.closest('[data-bk]');if(bk){moreView={v:'bk',b:bk.dataset.bk,n:+bk.dataset.bn};renderMore();window.scrollTo({top:0});return}
  if(e.target.closest('#bmore')){bView.page+=1;renderMore();return}
  var n4=e.target.closest('[data-n40]');if(n4){const nn=Number(n4.dataset.n);if(!Number.isFinite(nn))return;moreView={v:'n40',n:nn};renderMore();window.scrollTo({top:0});return}
  if(e.target.closest('#n40next')){const a=n40();n40Idx=a.length?Math.floor(Math.random()*a.length):0;n40Reveal=false;renderMore();return}
  if(e.target.closest('#n40reveal')){n40Reveal=!n40Reveal;renderMore();return}
  if(e.target.closest('#n40full')){const h=n40Open();if(!h)return;moreView={v:'n40',n:Number(h.n)};renderMore();window.scrollTo({top:0});return}
  var nm=e.target.closest('#n40mode');if(nm){n40Mode=nm.dataset.mode;if(n40Mode==='drill'){n40Idx=Math.floor(Math.random()*n40().length);n40Reveal=false}renderMore();return}
  if(e.target.closest('#shmore')){shLimit+=15;document.getElementById('shresults').innerHTML=shRows();return}
  if(e.target.closest('#mhmore')){mhLimit+=20;document.getElementById('mhresults').innerHTML=mhRows();return}
  var back=e.target.closest('#mback');
  if(back){
   if(moreView.v==='item')moreView=moreView.bv||{v:'sec',g:'ahadith',s:'hadithenc'};
   else if(moreView.v==='n40')moreView={v:'sec',g:'ahadith',s:'t40'};
   else if(moreView.v==='topic')moreView={v:'group',g:'topics'};
   else if(moreView.v==='prop')moreView={v:'sec',g:'qisas',s:'anbiya'};
   else if(moreView.v==='sah')moreView={v:'sec',g:'qisas',s:'sahaba'};
   else if(moreView.v==='bk')moreView={v:'sec',g:'ahadith',s:moreView.b};
   else if(moreView.v==='sec')moreView={v:'group',g:moreView.g};
   else moreView={v:'hub'};
   renderMore();window.scrollTo({top:0});return}
  var g=e.target.closest('[data-mg]');
  if(g){moreView={v:'group',g:g.dataset.mg};renderMore();window.scrollTo({top:0});return}
  var tp=e.target.closest('[data-tp]');
  if(tp){moreView={v:'topic',i:+tp.dataset.tp};renderMore();window.scrollTo({top:0});return}
  var ay=e.target.closest('[data-ay]');
  if(ay){location.href='?s='+ay.dataset.s+'&a='+ay.dataset.ay;return}
  var s=e.target.closest('[data-ms]');
  if(s){
   if(s.dataset.ms==='today')moreView={v:'today'};
   else moreView={v:'sec',g:moreView.g,s:s.dataset.ms};
   renderMore();window.scrollTo({top:0})}
 });
 ms.addEventListener('input',function(e){if(e.target.id==='bsearch'){bView.q=e.target.value;bView.page=0;BOOKS[bView.b].all=false;BOOKS[bView.b].busy=false;bSearchFocus=true;renderMore()}if(e.target.id==='mhsearch'){mhQuery=e.target.value;mhLimit=20;document.getElementById('mhresults').innerHTML=mhRows()}if(e.target.id==='shsearch'){shQuery=e.target.value;shLimit=15;document.getElementById('shresults').innerHTML=shRows()}});
 ms.addEventListener('change',function(e){if(e.target.id==='mhcat'){mhCat=e.target.value;mhLimit=20;document.getElementById('mhresults').innerHTML=mhRows()}});
 var tb=document.getElementById('tabs');
 if(tb)tb.addEventListener('click',function(e){
  var b=e.target.closest('button[data-tab]');if(!b)return;
  if(b.dataset.tab!=='more'){moreView={v:'hub'};return}
  setTimeout(function(){moreView={v:'hub'};renderMore()},0);
 },true);
 if(document.body.dataset.tab==='more')renderMore();
})();
/* ---- library / sira / asma (sourced text, loaded on demand) ---- */
var LXF={bidaya:['8-bidaya-p1.json','22-15-lib-bidaya-2.json','23-16-lib-bidaya-3.json','24-17-lib-bidaya-4.json','25-18-lib-bidaya-5.json','26-19-lib-bidaya-6.json','27-20-lib-bidaya-7.json','28-21-lib-bidaya-8.json','29-22-lib-bidaya-9.json','30-23-lib-bidaya-10.json'],jalalayn:['46-ja1.json','35-37-shelf-jalalayn-2.json']};
var LX={idx:null,sidx:null,srun:0,serr:0,scats:null,spool:null,catd:{},catr:{},cate:0,run:0,err:0,parts:{},q:'',lim:40,cl:6000,asma:null,arun:0,aerr:0,aq:''};
function lxJson(f,ok,bad){fetch(f.indexOf('?')<0?f+'?v=1':f).then(function(r){if(!r.ok)throw 0;return r.json()}).then(ok).catch(bad)}
function lxEnsureIdx(){if(LX.idx||LX.run)return;LX.run=1;lxJson('9-2-lib-index.json',function(j){LX.idx=j;LX.run=0;LX.err=0;renderMore()},function(){LX.run=0;LX.err=1;renderMore()})}
function lxNCh(b){var n=0,l=null;for(var i=0;i<b.ch.length;i++){if(b.ch[i][0]!==l){n++;l=b.ch[i][0]}}return n}
function lxBook(s){return (LX.idx||[]).concat(LX.spool||[]).filter(function(b){return b.s===s})[0]}
function lxPart(s,k){var key=s+':'+k;if(LX.parts[key])return LX.parts[key];if(LX['r'+key])return null;LX['r'+key]=1;
 lxJson(LXF[s][k],function(j){LX.parts[key]=j.c;LX['r'+key]=0;renderMore()},function(){LX['r'+key]=0;LX['e'+key]=1;renderMore()});return null}
function lxLoading(t){return '<div class="qr-soonbox"><b>'+t+'</b><p>بيتم تحميل النص من المصدر…</p></div>'}
function lxFail(){return '<div class="qr-soonbox"><b>تعذّر التحميل</b><p>اتأكد من الاتصال وجرّب تاني.</p></div>'}
function lxCur(){return moreView.v==='lbl'?moreView.s:'sira_ibn_hisham'}
function lxRows(s){var b=lxBook(s);if(!b)return '';var q=mhNorm(LX.q.trim()),out=[],total=0;
 var _last='';for(var i=0;i<b.ch.length;i++){var t=b.ch[i][0];if(!q&&t===_last)continue;_last=t;if(q&&mhNorm(t).indexOf(q)<0)continue;total++;
  if(out.length<LX.lim)out.push('<button type="button" class="qr-mcard qr-hlist" data-lc="'+i+'" data-ls="'+s+'"><span class="qr-mt"><b>'+esc(t)+'</b></span></button>')}
 return (q?'<p class="qr-note" role="status">'+ar(total)+' نتيجة</p>':'')+(out.length?'<div class="qr-mgrid">'+out.join('')+'</div>':'<p class="qr-empty">مفيش عنوان مطابق.</p>')+
  (total>out.length?'<button type="button" class="qr-chip" id="lmore">عرض المزيد ('+ar(Math.min(40,total-out.length))+' من '+ar(total-out.length)+')</button>':'')}
function lxSrc(b){return '<div class="qr-hd-src">المصدر: '+esc(b.t)+' — '+esc(b.a)+'<br>'+(b.ed?'الطبعة: '+esc(b.ed)+'<br>':'')+'<a href="'+esc(b.u)+'" target="_blank" rel="noopener">المكتبة الشاملة — '+esc(b.u.replace('https://',''))+' ↗</a><br>'+'المتن في الملك العام. النص الرقمي مأخوذ من المكتبة الشاملة بدون تحقيق أو حواشي حديثة.'+'<br>'+((b.sh||b.s==='shamail'||b.s==='shafa'||b.s==='tabaqat')?'النص من مجموعة Shamela4 المفتوحة: <a href="https://huggingface.co/datasets/AuthenticIlm/Shamela4_Full_DB" target="_blank" rel="noopener">huggingface.co/datasets/AuthenticIlm/Shamela4_Full_DB ↗</a>':'النص من مكتبة «يوسف» المفتوحة: <a href="https://huggingface.co/datasets/Ahm20/yousuf-library" target="_blank" rel="noopener">huggingface.co/datasets/Ahm20/yousuf-library ↗</a>')+'</div>'}
function lxList(s,isSira){lxEnsureIdx();if(LX.err)return lxFail();var b=lxBook(s);if(!b)return lxLoading(isSira?'السيرة النبوية':'الكتاب');
 return '<p class="qr-note">'+esc(b.t)+' — '+esc(b.a)+'. '+ar(b.ch.length)+' صفحة. العناوين من فهرس المكتبة الشاملة.</p>'+
  '<input class="qr-search" id="lsearch" type="search" aria-label="ابحث في العناوين" placeholder="ابحث في عناوين الكتاب" value="'+esc(LX.q)+'">'+
  '<div id="lresults">'+lxRows(s)+'</div>'+lxSrc(b)}
function lbBooks(){lxEnsureIdx();if(LX.err)return lxFail();if(!LX.idx)return lxLoading('المكتبة الإسلامية');
 var rows=LX.idx.filter(function(b){return b.s==='bidaya'}).map(function(b){return '<button type="button" class="qr-mcard qr-hlist" data-lb="'+b.s+'"><span class="qr-mt"><b>'+esc(b.t)+'</b><span>'+esc(b.a)+' — '+ar(lxNCh(b))+' عنوانًا</span></span></button>'}).join('')+'</div><div class="qr-sgrid" style="margin-top:10px">'+LXLINKS.map(function(x){return lxLinkCard(x[0],x[1],x[2])}).join('');
 return '<p class="qr-note">كتب بنصها الكامل (متون قديمة من غير تحقيق حديث)، والباقي روابط خارجية على المكتبة الشاملة.</p><div class="qr-mgrid">'+rows+'</div>'}
function lxCut(t,n){if(t.length<=n)return t;var k=t.indexOf('\n',n);return k<0?t:t.slice(0,k)}
function lxChapter(){var s=moreView.s,i=moreView.i;lxEnsureIdx();if(LX.err)return lxFail();var b=lxBook(s);if(!b)return lxLoading('الكتاب');
 var ch=b.ch[i];if(!ch)return lxFail();var k=ch[1],part=lxPart(s,k);
 if(!part)return LX['e'+s+':'+k]?lxFail():lxLoading(ch[0]);
 var row=part[i-b.st[k]];if(!row)return lxFail();var txt=row[1]||'',shown=lxCut(txt,LX.cl),more=shown.length<txt.length;
 var body=shown.split(/\n+/).map(function(p){return p.trim()?'<p>'+esc(p)+'</p>':''}).join('');
 var nav='<div class="qr-lnav">'+(i>0?'<button type="button" class="qr-chip" data-lc="'+(i-1)+'" data-ls="'+s+'">‹ السابق</button>':'<span></span>')+(i<b.ch.length-1?'<button type="button" class="qr-chip" data-lc="'+(i+1)+'" data-ls="'+s+'">التالي ›</button>':'<span></span>')+'</div>';
 return fsBar()+'<div class="qr-hd"><div class="qr-hd-t qr-lbody"><b>'+esc(ch[0])+'</b>'+(row[0]?'<div class="qr-note">الجزء/الصفحة: '+esc(row[0])+'</div>':'')+'<div class="qr-note">النص بالصفحات كما في الطبعة. العنوان من فهرس المكتبة الشاملة وممكن يبدأ في وسط الصفحة، فأول الصفحة ممكن يكون من الموضع اللي قبله.</div>'+body+'</div>'+
  (more?'<button type="button" class="qr-chip" id="lcmore">كمّل القراءة</button>':'')+lxSrc(b)+'</div>'+nav}
function asmaEnsure(){if(LX.asma||LX.arun)return;LX.arun=1;lxJson('1-asma.json',function(j){LX.asma=j;LX.arun=0;LX.aerr=0;renderMore()},function(){LX.arun=0;LX.aerr=1;renderMore()})}
function asmaRows(){var q=mhNorm(LX.aq.trim()),out=[];(LX.asma||[]).forEach(function(a){if(q&&mhNorm(a.n+' '+a.m).indexOf(q)<0)return;
 out.push('<button type="button" class="qr-mcard qr-hlist" data-an="'+a.i+'"><span class="qr-mt"><b>'+ar(a.i)+'. '+esc(a.n)+'</b><span>'+esc(a.m)+'</span></span></button>')});
 return out.length?'<div class="qr-mgrid">'+out.join('')+'</div>':'<p class="qr-empty">مفيش اسم مطابق.</p>'}
function asmaList(){asmaEnsure();if(LX.aerr)return lxFail();if(!LX.asma)return lxLoading('أسماء الله الحسنى');
 return '<p class="qr-note">٩٩ اسمًا بمعانيها وشرحها وأدلتها من الكتاب والسنة. المصدر: «شرح أسماء الله الحسنى في ضوء الكتاب والسنة» للدكتور سعيد بن علي بن وهف القحطاني.</p>'+
  '<input class="qr-search" id="asearch" type="search" aria-label="ابحث في الأسماء" placeholder="ابحث في الأسماء ومعانيها" value="'+esc(LX.aq)+'"><div id="aresults">'+asmaRows()+'</div>'}
function asmaOne(){asmaEnsure();if(LX.aerr)return lxFail();if(!LX.asma)return lxLoading('الاسم');
 var a=LX.asma.filter(function(x){return x.i===moreView.n})[0];if(!a)return lxFail();
 var ev=function(arr,h){return arr.length?'<div class="qr-tf-h">'+h+'</div>'+arr.map(function(q){return '<p>'+esc(q[0])+'<br><span class="qr-note">'+esc(q[1])+'</span></p>'}).join(''):''};
 var ex=a.e.split(/\n+/).map(function(p){return p.trim()?'<p>'+esc(p)+'</p>':''}).join('');
 return fsBar()+'<div class="qr-hd"><div class="qr-hd-t"><b>'+esc(a.n)+'</b></div><div class="qr-note">'+esc(a.m)+'</div>'+
  '<div class="qr-hd-e">'+ex+ev(a.q,'من القرآن')+ev(a.h,'من السنة')+
  (a.st.length?'<div class="qr-tf-h">أقوال أهل العلم</div><p>'+a.st.map(esc).join('، ')+'</p>':'')+
  (a.r.length?'<div class="qr-tf-h">أسماء مرتبطة</div><p>'+a.r.map(esc).join('، ')+'</p>':'')+'</div>'+
  '<div class="qr-hd-src">المصدر: شرح أسماء الله الحسنى في ضوء الكتاب والسنة — د. سعيد بن علي بن وهف القحطاني، ص '+ar(a.p)+(a.so.length?'<br>'+a.so.map(esc).join('<br>'):'')+
  '<br><a href="'+esc(a.u)+'" target="_blank" rel="noopener">المكتبة الشاملة ↗</a><br>قاعدة البيانات المفتوحة: <a href="https://github.com/rn0x/Names_Of_Allah_Json" target="_blank" rel="noopener">github.com/rn0x/Names_Of_Allah_Json ↗</a> (MIT)</div></div>'}
function lxView(){var v=moreView.v;
 if(v==='asmaone')return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">الاسم وشرحه</h2></div>'+asmaOne();
 if(v==='lbl'){var b=lxBook(moreView.s);return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+esc(b?b.t:'الكتاب')+'</h2></div>'+lxList(moreView.s)}
 var b2=lxBook(moreView.s);return '<div class="qr-mhead">'+mBack()+'<h2 class="qr-h2">'+esc(b2?b2.t:'الكتاب')+'</h2></div>'+lxChapter()}
(function(){var st=document.createElement('style');st.textContent='.qr-lbody p,.qr-hd-e p{margin:0 0 .8em}.qr-lnav{display:flex;justify-content:space-between;gap:8px;margin:12px 0}.qr-lbody{white-space:normal}';document.head.appendChild(st);var st2=document.createElement('style');st2.textContent='a.qr-sgl{text-decoration:none}a.qr-sgl .qr-sgc-n{background:rgba(233,201,126,.12);border-color:rgba(233,201,126,.3);color:#e9c97e}';document.head.appendChild(st2);
 var ms=document.getElementById('moresec');if(!ms)return;
 ms.addEventListener('click',function(e){
  var an=e.target.closest('[data-an]');if(an){moreView={v:'asmaone',n:+an.dataset.an};renderMore();window.scrollTo({top:0});return}
  var sc=e.target.closest('[data-sc]');if(sc){moreView={v:'scat',i:+sc.dataset.sc};renderMore();window.scrollTo({top:0});return}
  var lb=e.target.closest('[data-lb]');if(lb){LX.q='';LX.lim=40;moreView={v:'lbl',s:lb.dataset.lb,bv:(moreView.v==='scat'?{v:'scat',i:moreView.i}:moreView.bv)};renderMore();window.scrollTo({top:0});return}
  var lc=e.target.closest('[data-lc]');if(lc){var bv=moreView.v==='lbk'?moreView.bv:Object.assign({},moreView);LX.cl=6000;moreView={v:'lbk',s:lc.dataset.ls,i:+lc.dataset.lc,bv:bv};renderMore();window.scrollTo({top:0});return}
  if(e.target.closest('#lmore')){LX.lim+=40;var r=document.getElementById('lresults');if(r)r.innerHTML=lxRows(lxCur());return}
  if(e.target.closest('#lcmore')){LX.cl+=6000;renderMore();return}
  var bk=e.target.closest('#mback');if(!bk)return;
  if(moreView.v==='lbk'){e.stopImmediatePropagation();moreView=moreView.bv||{v:'hub'};renderMore();window.scrollTo({top:0});return}
  if(moreView.v==='scat'){e.stopImmediatePropagation();moreView={v:'group',g:'shelf'};renderMore();window.scrollTo({top:0});return}
  if(moreView.v==='lbl'){e.stopImmediatePropagation();moreView=moreView.bv||{v:'sec',g:'library',s:'libbooks'};renderMore();window.scrollTo({top:0});return}
  if(moreView.v==='asmaone'){e.stopImmediatePropagation();moreView={v:'sec',g:'library',s:'asma'};renderMore();window.scrollTo({top:0});return}
 },true);
 ms.addEventListener('input',function(e){
  if(e.target.id==='lsearch'){LX.q=e.target.value;LX.lim=40;var r=document.getElementById('lresults');if(r)r.innerHTML=lxRows(lxCur())}
  if(e.target.id==='asearch'){LX.aq=e.target.value;var a=document.getElementById('aresults');if(a)a.innerHTML=asmaRows()}});
})();

/* ---- resume in المزيد (books, hadith, library, asma) ---- */
var MRES_OK={bk:1,lbk:1,n40:1,prop:1,sah:1,asmaone:1,item:1};
function mLabel(v){try{
 if(v.v==='bk'){var m=bookMeta(v.b);return (m?m.name:'الكتاب')+' — حديث '+ar(v.n)}
 if(v.v==='lbk'){var b=lxBook(v.s),c=b&&b.ch[v.i];return b?b.t+(c?' — '+c[0]:''):''}
 if(v.v==='n40')return 'الأربعون النووية — حديث '+ar(v.n);
 if(v.v==='asmaone'){var a=(LX.asma||[]).filter(function(x){return x.i===v.n})[0];return 'أسماء الله الحسنى — '+(a?a.n:ar(v.n))}
 if(v.v==='prop'){var p=((MOREQASAS.prophets||[]).filter(function(x){return x.id===v.p})[0]||{}).t;return p?'قصص الأنبياء — '+p:''}
 if(v.v==='sah'){var q=((MORESAHABA.sahaba||[]).filter(function(x){return x.id===v.s2})[0]||{}).t;return q?'قصص الصحابة — '+q:''}
 if(v.v==='item'){var h=(window.MORE_DATA&&MORE_DATA.hadith&&MORE_DATA.hadith.items||[]).filter(function(x){return x.id===v.h})[0];return h?'الأحاديث — '+String(h.t).slice(0,60):''}
 }catch(e){}return ''}
function mSaveLast(){if(!MRES_OK[moreView.v])return;var l=mLabel(moreView);if(!l)return;try{localStorage.setItem('more-last.v1',JSON.stringify({mv:moreView,l:l}))}catch(e){}}
function mLast(){try{var o=JSON.parse(localStorage.getItem('more-last.v1')||'null');return o&&o.mv&&o.l?o:null}catch(e){return null}}
function mResume(){var o=mLast();if(!o)return '';return '<button type="button" class="qr-resume" data-mres="1"><span class="qr-resume-k">كمّل من حيث وقفت</span><span class="qr-resume-v">'+esc(o.l)+'</span></button>'}
(function(){var ms=document.getElementById('moresec');if(!ms)return;
 ms.addEventListener('click',function(e){var r=e.target.closest('[data-mres]');if(!r)return;var o=mLast();if(!o)return;e.stopImmediatePropagation();
  moreView=o.mv;if(moreView.v==='bk'){var st=BOOKS[moreView.b];if(st&&!st.started)st.started=1;bookEnsure(moreView.b,moreView.n,renderMore)}
  renderMore();window.scrollTo({top:0})},true)})();

})();

try{if(window.__splashDone)window.__splashDone()}catch(e){}
/* أيقونات ذهبية في كل الواجهة: الإيموجي النص بيتحول لأيقونة SVG، ولو مفيش أيقونة بيفضل الإيموجي */
var GIC2={"flame": "<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\" />", "trees": "<path d=\"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z\" /> <path d=\"M7 16v6\" /> <path d=\"M13 19v3\" /> <path d=\"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5\" />", "sunrise": "<path d=\"M12 2v8\" /> <path d=\"m4.93 10.93 1.41 1.41\" /> <path d=\"M2 18h2\" /> <path d=\"M20 18h2\" /> <path d=\"m19.07 10.93-1.41 1.41\" /> <path d=\"M22 22H2\" /> <path d=\"m8 6 4-4 4 4\" /> <path d=\"M16 18a4 4 0 0 0-8 0\" />", "heart-handshake": "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" /> <path d=\"M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66\" /> <path d=\"m18 15-2-2\" /> <path d=\"m15 18-2-2\" />", "hand-heart": "<path d=\"M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16\" /> <path d=\"m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\" /> <path d=\"m2 15 6 6\" /> <path d=\"M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z\" />", "wheat": "<path d=\"M2 22 16 8\" /> <path d=\"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z\" /> <path d=\"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" />", "sprout": "<path d=\"M7 20h10\" /> <path d=\"M10 20c5.5-2.5.8-6.4 3-10\" /> <path d=\"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z\" /> <path d=\"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z\" />", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />", "heart-pulse": "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" /> <path d=\"M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\" />", "link": "<path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\" /> <path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\" />", "heart": "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" />", "lamp": "<path d=\"M8 2h8l4 10H4L8 2Z\" /> <path d=\"M12 12v6\" /> <path d=\"M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z\" />", "trophy": "<path d=\"M6 9H4.5a2.5 2.5 0 0 1 0-5H6\" /> <path d=\"M18 9h1.5a2.5 2.5 0 0 0 0-5H18\" /> <path d=\"M4 22h16\" /> <path d=\"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22\" /> <path d=\"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22\" /> <path d=\"M18 2H6v7a6 6 0 0 0 12 0V2Z\" />", "users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <path d=\"M16 3.13a4 4 0 0 1 0 7.75\" />", "bird": "<path d=\"M16 7h.01\" /> <path d=\"M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20\" /> <path d=\"m20 7 2 .5-2 .5\" /> <path d=\"M10 18v3\" /> <path d=\"M14 17.75V21\" /> <path d=\"M7 18a6 6 0 0 0 3.84-10.61\" />", "coins": "<circle cx=\"8\" cy=\"8\" r=\"6\" /> <path d=\"M18.09 10.37A6 6 0 1 1 10.34 18\" /> <path d=\"M7 6h1v4\" /> <path d=\"m16.71 13.88.7.71-2.82 2.82\" />", "flower": "<circle cx=\"12\" cy=\"12\" r=\"3\" /> <path d=\"M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5\" /> <path d=\"M12 7.5V9\" /> <path d=\"M7.5 12H9\" /> <path d=\"M16.5 12H15\" /> <path d=\"M12 16.5V15\" /> <path d=\"m8 8 1.88 1.88\" /> <path d=\"M14.12 9.88 16 8\" /> <path d=\"m8 16 1.88-1.88\" /> <path d=\"M14.12 14.12 16 16\" />", "anchor": "<path d=\"M12 22V8\" /> <path d=\"M5 12H2a10 10 0 0 0 20 0h-3\" /> <circle cx=\"12\" cy=\"5\" r=\"3\" />", "leaf": "<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\" /> <path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\" />", "book-open": "<path d=\"M12 7v14\" /> <path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\" />", "sparkles": "<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\" /> <path d=\"M20 3v4\" /> <path d=\"M22 5h-4\" /> <path d=\"M4 17v2\" /> <path d=\"M5 18H3\" />", "book": "<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\" />", "crown": "<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\" /> <path d=\"M5 21h14\" />", "shield": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />", "circle-dashed": "<path d=\"M10.1 2.182a10 10 0 0 1 3.8 0\" /> <path d=\"M13.9 21.818a10 10 0 0 1-3.8 0\" /> <path d=\"M17.609 3.721a10 10 0 0 1 2.69 2.7\" /> <path d=\"M2.182 13.9a10 10 0 0 1 0-3.8\" /> <path d=\"M20.279 17.609a10 10 0 0 1-2.7 2.69\" /> <path d=\"M21.818 10.1a10 10 0 0 1 0 3.8\" /> <path d=\"M3.721 6.391a10 10 0 0 1 2.7-2.69\" /> <path d=\"M6.391 20.279a10 10 0 0 1-2.69-2.7\" />", "scroll": "<path d=\"M19 17V5a2 2 0 0 0-2-2H4\" /> <path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />", "landmark": "<line x1=\"3\" x2=\"21\" y1=\"22\" y2=\"22\" /> <line x1=\"6\" x2=\"6\" y1=\"18\" y2=\"11\" /> <line x1=\"10\" x2=\"10\" y1=\"18\" y2=\"11\" /> <line x1=\"14\" x2=\"14\" y1=\"18\" y2=\"11\" /> <line x1=\"18\" x2=\"18\" y1=\"18\" y2=\"11\" /> <polygon points=\"12 2 20 7 4 7\" />", "moon": "<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\" />", "gem": "<path d=\"M6 3h12l4 6-10 13L2 9Z\" /> <path d=\"M11 3 8 9l4 13 4-13-3-6\" /> <path d=\"M2 9h20\" />", "library": "<path d=\"m16 6 4 14\" /> <path d=\"M12 6v14\" /> <path d=\"M8 8v12\" /> <path d=\"M4 4v16\" />", "check": "<path d=\"M20 6 9 17l-5-5\" />", "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m9 12 2 2 4-4\" />", "arrow-up-right": "<path d=\"M7 7h10v10\" /> <path d=\"M7 17 17 7\" />", "x": "<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />", "moon-star": "<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9\" /> <path d=\"M20 3v4\" /> <path d=\"M22 5h-4\" />", "party-popper": "<path d=\"M5.8 11.3 2 22l10.7-3.79\" /> <path d=\"M4 3h.01\" /> <path d=\"M22 8h.01\" /> <path d=\"M15 2h.01\" /> <path d=\"M22 20h.01\" /> <path d=\"m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10\" /> <path d=\"m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17\" /> <path d=\"m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7\" /> <path d=\"M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z\" />", "bell-off": "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /> <path d=\"M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742\" /> <path d=\"m2 2 20 20\" /> <path d=\"M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05\" />", "bookmark": "<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\" />", "headphones": "<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\" />", "search": "<circle cx=\"11\" cy=\"11\" r=\"8\" /> <path d=\"m21 21-4.3-4.3\" />", "hand": "<path d=\"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2\" /> <path d=\"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2\" /> <path d=\"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8\" /> <path d=\"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\" />", "mic": "<path d=\"M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z\" /> <path d=\"M19 10v2a7 7 0 0 1-14 0v-2\" /> <line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\" />", "medal": "<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\" /> <path d=\"M11 12 5.12 2.2\" /> <path d=\"m13 12 5.88-9.8\" /> <path d=\"M8 7h8\" /> <circle cx=\"12\" cy=\"17\" r=\"5\" /> <path d=\"M12 18v-2h-.5\" />", "droplet": "<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\" />", "badge": "<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\" />", "building-2": "<path d=\"M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z\" /> <path d=\"M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2\" /> <path d=\"M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2\" /> <path d=\"M10 6h4\" /> <path d=\"M10 10h4\" /> <path d=\"M10 14h4\" /> <path d=\"M10 18h4\" />", "star": "<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\" />"};
var E2I={"✓": "check", "✅": "circle-check", "↗": "arrow-up-right", "☀": "sun", "☀️": "sun", "🌙": "moon", "☾": "moon-star", "♥": "heart", "♡": "heart", "🤲": "hand-heart", "🤍": "hand-heart", "📖": "book-open", "🔕": "bell-off", "🔖": "bookmark", "🎧": "headphones", "🔎": "search", "👋": "hand", "🎙": "mic", "🎉": "party-popper", "✕": "x", "🏅": "medal", "💧": "droplet", "⭐": "star", "📿": "circle-dashed", "⚖": "scale", "⚖️": "scale", "📜": "scroll", "📚": "library", "📗": "book", "📘": "book", "💎": "gem", "🏛": "landmark", "🏛️": "landmark", "🌿": "sprout", "🕌": "building-2", "🕋": "landmark", "🏵": "badge", "🏵️": "badge", "🖋": "pen-tool", "🖋️": "pen-tool", "🕯": "lamp", "🕯️": "lamp", "🔥": "flame", "🏞️": "trees", "🌅": "sunrise", "💍": "heart-handshake", "🌾": "wheat", "🌱": "sprout", "💚": "heart-pulse", "🔗": "link", "❤": "heart", "❤️": "heart", "🏆": "trophy", "👨‍👩‍👧": "users", "🕊": "bird", "🕊️": "bird", "🪙": "coins", "🌷": "flower", "⚓": "anchor", "🍂": "leaf", "💫": "sparkles", "👑": "crown", "🛡": "shield", "🛡️": "shield"};
var MINFS={'arrow-up-right':11,'check':11,'x':11};
function icoRx(g){var ks=Object.keys(E2I).sort(function(a,b){return b.length-a.length});var p='('+ks.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')';return new RegExp(p,g?'gu':'u')}
function icoScan(root){try{icoScan1(root)}catch(e){}}
function icoScan1(root){if(!root)return;var rx=icoRx(1),tg=icoRx(0),nodes=[],w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n;
 while(n=w.nextNode()){if(n.nodeValue&&tg.test(n.nodeValue))nodes.push(n)}
 for(var i=0;i<nodes.length;i++){var t=nodes[i],el=t.parentElement;if(!el||!el.isConnected)continue;if(el.closest('svg,script,style,textarea,input,select,.qr-gic'))continue;
  var fs=parseFloat(getComputedStyle(el).fontSize)||0,v=t.nodeValue,out=document.createDocumentFragment(),last=0,m,hit=false;rx.lastIndex=0;
  while((m=rx.exec(v))){var nm=E2I[m[1]],p=nm&&GIC2[nm];if(!p)continue;var mn=MINFS[nm]||12;if(fs<mn)continue;
   if(m.index>last)out.appendChild(document.createTextNode(v.slice(last,m.index)));var sp=document.createElement('span');sp.className='qr-gic-i';sp.setAttribute('aria-hidden','true');sp.innerHTML='<svg class="qr-gic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(fs<16?2:1.5)+'" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';out.appendChild(sp);last=m.index+m[1].length;hit=true}
  if(!hit)continue;if(last<v.length)out.appendChild(document.createTextNode(v.slice(last)));t.parentNode.replaceChild(out,t)}}
function icoBoot(){try{icoScan(document.body)}catch(e){}
 try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){try{var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var x=a[j];if(x.nodeType===1)icoScan(x);else if(x.nodeType===3&&x.parentNode)icoScan(x.parentNode)}}catch(e){}}}).observe(document.body,{childList:true,subtree:true})}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',icoBoot);else setTimeout(icoBoot,0);
