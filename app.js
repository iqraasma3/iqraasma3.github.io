(function(){
const R=window.RECITERS,S=window.SURAHS,$=id=>document.getElementById(id);
const pad=n=>String(n).padStart(3,'0'),ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
const url=(r,s)=>r.server+pad(s)+'.mp3';
const fmt=t=>{if(!isFinite(t))return'٠٠:٠٠';const m=Math.floor(t/60),s=Math.floor(t%60);return ar(String(m).padStart(2,'0'))+':'+ar(String(s).padStart(2,'0'))};
const norm=s=>s.replace(/[\u064B-\u0652\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/^ال/,'').trim();
const init=n=>n.replace(/^(الشيخ|عبد)\s*/,'').trim().charAt(0);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let rq='',rlimit=24,favs=store.get('quran-favs.v1',[]),resume=store.get('quran-resume.v1',null),reciterId=(resume&&resume.reciter)||'alafasy',onlyFav=false,cur=null,lastSave=0,pendingSeek=0;
const audio=$('audio');
const rec=id=>R.find(r=>r.id===id),sur=id=>S.find(s=>s.id===id);
$('sub').textContent=ar(114)+' سورة بأصوات '+ar(R.length)+' قارئ. اختار قارئ، وابدأ من أي سورة.';
function play(rid,s,at){const r=rec(rid);cur={reciter:rid,surah:s};pendingSeek=at||0;audio.src=url(r,s);audio.load();audio.play().catch(()=>{});renderPlayer();renderGrid();$('player').scrollIntoView({behavior:'smooth',block:'start'});$('resume').innerHTML=''}
function step(d){if(!cur)return;const ids=rec(cur.reciter).surahs,i=ids.indexOf(cur.surah)+d;if(i>=0&&i<ids.length)play(cur.reciter,ids[i])}
function renderPlayer(){if(!cur)return;const r=rec(cur.reciter),s=sur(cur.surah);
$('pbody').innerHTML=`<div class="qr-now"><span class="qr-avatar qr-avatar-lg">${init(r.name)}</span><div><div class="qr-now-name">سورة ${esc(s.name)}</div><div class="qr-now-rec">${esc(r.name)}</div></div></div>
<input class="qr-seek" id="seek" type="range" min="0" max="0" step="1" value="0" aria-label="موضع التشغيل"><div class="qr-times"><span id="tc">٠٠:٠٠</span><span id="td">٠٠:٠٠</span></div>
<div class="qr-ctrls"><button type="button" class="qr-btn" id="next" aria-label="السورة التالية">⏮</button><button type="button" class="qr-btn" id="back" aria-label="رجوع ١٥ ثانية">−١٥</button><button type="button" class="qr-btn qr-play" id="pp" aria-label="تشغيل"></button><button type="button" class="qr-btn" id="fwd" aria-label="تقديم ١٥ ثانية">+١٥</button><button type="button" class="qr-btn" id="prev" aria-label="السورة السابقة">⏭</button></div>
<a class="qr-dl" href="${url(r,s.id)}" target="_blank" rel="noopener" download>تحميل السورة (MP3)</a><p class="qr-err" id="err" role="alert" hidden></p>`;
$('seek').oninput=e=>{audio.currentTime=+e.target.value};$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
$('back').onclick=()=>{audio.currentTime=Math.max(0,audio.currentTime-15)};$('fwd').onclick=()=>{audio.currentTime=Math.min(audio.duration||0,audio.currentTime+15)};
$('pp').onclick=toggle;syncPP();if(audio.duration)onMeta()}
function toggle(){if(!cur)return;if(audio.paused)audio.play().catch(()=>{});else audio.pause()}
function syncPP(){const b=$('pp');if(b){b.textContent=audio.paused?'▶':'❚❚';b.setAttribute('aria-label',audio.paused?'تشغيل':'إيقاف مؤقت')}renderGrid()}
function onMeta(){const k=$('seek');if(!k)return;k.max=audio.duration||0;$('td').textContent=fmt(audio.duration);if(pendingSeek){audio.currentTime=pendingSeek;pendingSeek=0}}
audio.addEventListener('loadedmetadata',onMeta);
audio.addEventListener('timeupdate',()=>{const k=$('seek');if(!k)return;k.value=audio.currentTime;$('tc').textContent=fmt(audio.currentTime);if(cur&&audio.currentTime-lastSave>5){lastSave=audio.currentTime;store.set('quran-resume.v1',{reciter:cur.reciter,surah:cur.surah,time:Math.floor(audio.currentTime)})}});
audio.addEventListener('play',syncPP);audio.addEventListener('pause',syncPP);audio.addEventListener('ended',()=>step(1));
audio.addEventListener('error',()=>{const e=$('err');if(e){e.textContent='تعذّر تحميل الصوت. جرّب سورة أو قارئ تاني.';e.hidden=false}});
function renderResume(){const el=$('resume');if(!resume||cur){el.innerHTML='';return}const s=sur(resume.surah),r=rec(resume.reciter);if(!s||!r)return;
el.innerHTML=`<button type="button" class="qr-resume" id="rbtn"><span class="qr-resume-k">كمّل من حيث وقفت</span><span class="qr-resume-v">سورة ${esc(s.name)} · ${esc(r.name)} · ${fmt(resume.time)}</span></button>`;
$('rbtn').onclick=()=>{reciterId=resume.reciter;renderAll();play(resume.reciter,resume.surah,resume.time)}}
function renderReciters(){const q=norm(rq);let all=onlyFav?R.filter(r=>favs.includes(r.id)):R;if(q)all=all.filter(r=>norm(r.name).includes(q));let list=all.slice(0,rlimit);const cr=rec(reciterId);if(!q&&!onlyFav&&cr&&!list.includes(cr))list=[cr,...list];$('rnone').hidden=all.length>0||(onlyFav&&!q);const mb=$('more');mb.hidden=all.length<=rlimit;mb.textContent='عرض المزيد ('+ar(all.length-rlimit)+')';$('favbtn').textContent='♥ المفضلة '+ar(favs.length);$('favbtn').className='qr-chip'+(onlyFav?' is-on':'');$('favbtn').setAttribute('aria-pressed',onlyFav);$('favempty').hidden=!(onlyFav&&!q&&all.length===0);
$('reciters').innerHTML=list.map(r=>{const f=favs.includes(r.id);return`<div class="qr-rec${r.id===reciterId?' is-on':''}"><button type="button" class="qr-rec-main" data-r="${r.id}" aria-pressed="${r.id===reciterId}"><span class="qr-avatar">${init(r.name)}</span><span class="qr-rec-name">${esc(r.name)}</span></button><button type="button" class="qr-heart${f?' is-on':''}" data-f="${r.id}" aria-pressed="${f}" aria-label="مفضلة: ${esc(r.name)}">${f?'♥':'♡'}</button></div>`}).join('')}
function renderGrid(){const r=rec(reciterId),q=norm($('search').value);const list=S.filter(s=>r.surahs.includes(s.id)&&(!q||norm(s.name).includes(q)||String(s.id)===q||ar(s.id)===q));
$('surahTitle').textContent='سور '+r.name;$('count').textContent=ar(list.length)+' سورة';$('note').hidden=r.surahs.length>=114;$('note').textContent='المتاح لـ'+r.name+' '+ar(r.surahs.length)+' سورة بس في المصدر.';$('none').hidden=list.length>0;
$('grid').innerHTML=list.map(s=>{const on=cur&&cur.reciter===r.id&&cur.surah===s.id;return`<div class="qr-card${on?' is-on':''}" style="--qr-h:${(s.id*37)%360}"><button type="button" class="qr-card-main" data-s="${s.id}" aria-label="تشغيل سورة ${esc(s.name)}"><span class="qr-num">${ar(s.id)}</span><span class="qr-card-name">${esc(s.name)}</span><span class="qr-card-meta">${s.makki?'مكية':'مدنية'}</span><span class="qr-card-play">${on&&!audio.paused?'❚❚':'▶'}</span></button><a class="qr-card-dl" href="${url(r,s.id)}" target="_blank" rel="noopener" download aria-label="تحميل سورة ${esc(s.name)}">↓</a></div>`}).join('')}
function renderAll(){renderReciters();renderGrid();renderResume()}
$('reciters').addEventListener('click',e=>{const m=e.target.closest('[data-r]'),f=e.target.closest('[data-f]');if(m){reciterId=m.dataset.r;renderReciters();renderGrid()}else if(f){const id=f.dataset.f;favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];store.set('quran-favs.v1',favs);renderReciters()}});
$('grid').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const s=+b.dataset.s;if(cur&&cur.reciter===reciterId&&cur.surah===s)toggle();else play(reciterId,s)});
$('rsearch').oninput=e=>{rq=e.target.value;rlimit=24;renderReciters()};$('more').onclick=()=>{rlimit+=48;renderReciters()};
function applyTheme(t){document.documentElement.dataset.theme=t;const b=$('theme');b.textContent=t==='dark'?'☀':'☾';b.setAttribute('aria-label',t==='dark'?'الوضع النهاري':'الوضع الليلي');const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#10201b':'#1f5b4d'}
$('theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';store.set('quran-theme.v1',t);applyTheme(t)};applyTheme(document.documentElement.dataset.theme==='dark'?'dark':'light');
$('favbtn').onclick=()=>{onlyFav=!onlyFav;renderReciters()};$('search').oninput=renderGrid;
renderAll();
})();
