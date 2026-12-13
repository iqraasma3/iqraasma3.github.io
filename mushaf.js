/* وضع المصحف — ٦٠٤ صفحات بشكل المصحف المدني + بحث داخلي */
(function(){
var ARD='٠١٢٣٤٥٦٧٨٩';
var ar=function(n){return String(n).replace(/\d/g,function(d){return ARD[+d]})};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var pad3=function(n){return ('00'+n).slice(-3)};
var sec=document.getElementById('mushaf'),paper=document.getElementById('mspaper'),info=document.getElementById('msinfo');
if(!sec||!paper)return;
var DATA_FILE='3-mushaf-data.js?v=1';
var PAGE_KEY='quran-mushaf-page.v1',MODE_KEY='quran-readmode.v1',REC_KEY='quran-mushaf-rec.v1';
function g(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var norm=function(t){return String(t).replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').trim()};
var RECS=[['Alafasy_128kbps','مشاري العفاسي'],['Husary_128kbps','محمود خليل الحصري'],['Abdul_Basit_Murattal_192kbps','عبد الباسط عبد الصمد'],['Minshawy_Murattal_128kbps','محمد صديق المنشاوي'],['MaherAlMuaiqly128kbps','ماهر المعيقلي'],['Abdurrahmaan_As-Sudais_192kbps','عبد الرحمن السديس'],['Yasser_Ad-Dussary_128kbps','ياسر الدوسري'],['Ghamadi_40kbps','سعد الغامدي']];
var rec=g(REC_KEY,'Alafasy_128kbps');
var MS=null,byVerse={},juzFirst={},IDX=[],loading=false,queued=[],curPage=Math.max(1,Math.min(604,+g(PAGE_KEY,1)||1)),selV=null,qseq=0,playing=null;
var msa=null;


/* ---------- أنماط وضع المصحف ---------- */
(function(){
  if(document.getElementById('mscss'))return;
  var st=document.createElement('style');st.id='mscss';st.textContent='\n/* ===== وضع المصحف ===== */\n.qr-mode{display:flex;gap:4px;background:var(--surf);border:1px solid var(--line);border-radius:999px;padding:4px;width:max-content;margin:0 auto;box-shadow:var(--sh-1)}\n.qr-mode button{border:0;background:transparent;color:var(--ink2);border-radius:999px;padding:7px 18px;font-size:13px;font-weight:700;line-height:1}\n.qr-mode button[aria-pressed=true]{background:var(--acc);color:var(--accInk)}\nbody.ms-on #reader,body.ms-on #rpick,body.ms-on #quiz{display:none!important}\n.ms-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}\n.ms-bar .qr-lab{font-size:12px;color:var(--ink2);display:flex;align-items:center;gap:6px}\n.ms-bar .qr-num-in{width:66px}\n.ms-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--surf2);border:1px solid var(--line);border-radius:14px;padding:8px 10px;margin:10px 0}\n.ms-sel-t{font-size:12px;color:var(--ink2);font-weight:700}\n.ms-reslist{display:grid;gap:8px;margin:10px 0;max-height:44vh;overflow:auto}\n.ms-res{display:grid;gap:3px;text-align:right;background:var(--surf2);border:1px solid var(--line);border-radius:12px;padding:9px 11px;cursor:pointer}\n.ms-res-h{font-size:12px;font-weight:700;color:var(--acc)}\n.ms-res-t{font-family:"Amiri Quran","Amiri",serif;font-size:15px;line-height:1.9;color:var(--ink)}\n#mspaper{margin:12px auto 6px;max-width:540px}\n.ms-frame{position:relative;background:linear-gradient(180deg,#fdf9ee,#f7f0dd);border:2px solid rgba(168,121,31,.55);border-radius:16px;padding:9px 10px;box-shadow:0 12px 30px rgba(20,26,36,.14),inset 0 0 0 1px rgba(168,121,31,.18)}\nhtml[data-theme=dark] .ms-frame{background:linear-gradient(180deg,#151c26,#111721);border-color:rgba(211,176,112,.4);box-shadow:0 12px 30px rgba(0,0,0,.5),inset 0 0 0 1px rgba(211,176,112,.14)}\n.ms-hd{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11px;color:var(--ink2);padding:0 2px 5px;border-bottom:1px solid rgba(168,121,31,.28);margin-bottom:4px}\n.ms-hd-s{font-weight:700;color:var(--gold);font-size:12px}\n.ms-grid{display:flex;flex-direction:column;aspect-ratio:.70;--ms-fs:18px}\n.ms-l{flex:1 1 0;min-height:0;display:flex;align-items:center;justify-content:space-between;gap:.28em;white-space:nowrap;overflow:hidden;font-family:"Amiri Quran","Amiri","Scheherazade New","Noto Naskh Arabic",serif;font-size:var(--ms-fs);line-height:1.5;color:var(--ink)}\n.ms-l>span{flex:0 0 auto}\n.ms-e{color:var(--gold);font-size:.8em;opacity:.95}\n.ms-band{justify-content:center;flex-direction:column;gap:1px;background:linear-gradient(90deg,transparent,rgba(168,121,31,.14),transparent);border-radius:8px;color:var(--gold)}\n.ms-band-i{font-size:calc(var(--ms-fs) * 1.02);font-weight:700;font-family:"Amiri","Scheherazade New",serif}\n.ms-band-b{font-size:calc(var(--ms-fs) * .72);color:var(--ink2);font-family:"Amiri Quran","Amiri",serif}\n.ms-blank>span{visibility:hidden}\n.ms-ft{text-align:center;font-size:11px;color:var(--gold);padding-top:5px;border-top:1px solid rgba(168,121,31,.28);margin-top:4px}\n.ms-sel,.ms-hl{background:rgba(168,121,31,.20);border-radius:5px;box-shadow:0 0 0 2px rgba(168,121,31,.18)}\nhtml[data-theme=dark] .ms-sel,html[data-theme=dark] .ms-hl{background:rgba(211,176,112,.22);box-shadow:0 0 0 2px rgba(211,176,112,.2)}\n.ms-tf-h{font-size:12px;font-weight:700;color:var(--acc);margin-bottom:6px}\n.ms-tf-s{font-size:11px;color:var(--ink3);margin-top:6px}\n';document.head.appendChild(st);
})();

/* ---------- تحميل بيانات الصفحات (مرة واحدة، عند أول استخدام) ---------- */
function loadData(cb){
  if(window.MUSHAF){MS=window.MUSHAF;if(!IDX.length)buildIndex();cb();return}
  queued.push(cb);
  if(loading)return;
  loading=true;setMsg('جاري تحميل صفحات المصحف… (مرة واحدة بس)');
  var sc=document.createElement('script');sc.src=DATA_FILE;sc.async=true;
  sc.onload=function(){MS=window.MUSHAF;buildIndex();loading=false;setMsg('');var q=queued;queued=[];q.forEach(function(f){try{f()}catch(e){}})};
  sc.onerror=function(){loading=false;setMsg('تعذّر تحميل صفحات المصحف. اتأكد من الاتصال وجرّب تاني.')};
  document.head.appendChild(sc);
}
function buildIndex(){
  byVerse={};juzFirst={};IDX=[];
  var keys=[],buf=[];
  MS.p.forEach(function(pg,i){
    var p=i+1;
    if(juzFirst[pg[0]]===undefined)juzFirst[pg[0]]=p;
    var ks=(pg[1]||'').split(' ');
    ks.forEach(function(k){if(k){byVerse[k]=p;keys.push(k)}});
  });
  var ki=0;
  MS.p.forEach(function(pg){
    for(var li=0;li<MS.n;li++){
      var ln=pg[2][li]||'';if(!ln||ln.charAt(0)==='§')continue;
      var toks=ln.split(' ');
      for(var j=0;j<toks.length;j++){
        var t=toks[j];
        if(t.charAt(0)==='﴿'){
          var k=keys[ki]||'';var a=k.split(':');
          if(a.length===2&&buf.length)IDX.push({s:+a[0],n:+a[1],t:buf.join(' '),nt:norm(buf.join(' '))});
          buf=[];ki++;
        }else buf.push(t);
      }
    }
  });
  var js=document.getElementById('msjuz');
  if(js&&!js.options.length){js.innerHTML=Array.apply(null,Array(30)).map(function(_,i){var j=i+1;return '<option value="'+j+'">الجزء '+ar(j)+'</option>'}).join('')}
  var rs=document.getElementById('msrec');
  if(rs&&!rs.options.length){rs.innerHTML=RECS.map(function(r){return '<option value="'+r[0]+'"'+(r[0]===rec?' selected':'')+'>'+esc(r[1])+'</option>'}).join('')}
}
function setMsg(m){if(info)info.textContent=m||''}

/* ---------- رسم صفحة ---------- */
var BSM='بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';
function surahName(id){try{return (window.SURAHS&&SURAHS[id-1])?SURAHS[id-1].name:''}catch(e){return ''}}
function render(p,opt){
  if(!MS)return;
  p=Math.max(1,Math.min(604,p|0));curPage=p;s(PAGE_KEY,p);selV=null;playing=null;
  var bar=document.getElementById('msact');if(bar)bar.hidden=true;
  var tb=document.getElementById('mstfbox');if(tb){tb.hidden=true;tb.innerHTML=''}
  var pg=MS.p[p-1],lines=pg[2]||[],vers=(pg[1]||'').split(' '),vi=0,cur=vers[0]||'',out='';
  for(var i=0;i<MS.n;i++){
    var ln=lines[i]||'';
    if(!ln){out+='<div class="ms-l ms-blank"><span>&nbsp;</span></div>';continue}
    if(ln.charAt(0)==='§'){
      if(ln==='§b'){out+='<div class="ms-l ms-band ms-band-b"><span>'+BSM+'</span></div>';continue}
      var hd=ln.split(' ')[0].slice(1),bis=hd.slice(-1)==='b';
      if(bis)hd=hd.slice(0,-1);
      out+='<div class="ms-l ms-band"><span class="ms-band-i">سُورَةُ '+esc(surahName(+hd))+'</span>'+(bis?'<span class="ms-band-b">'+BSM+'</span>':'')+'</div>';
      continue;
    }
    var toks=ln.split(' '),cells=[];
    for(var j=0;j<toks.length;j++){
      var t=toks[j];
      if(t.charAt(0)==='﴿'){
        cells.push('<span class="ms-e" data-v="'+cur+'">﴿'+t.replace(/[﴿﴾]/g,'')+'﴾</span>');
        vi++;cur=vers[vi]||cur;
      }else{
        cells.push('<span class="ms-w" data-v="'+cur+'">'+esc(t)+'</span>');
      }
    }
    out+='<div class="ms-l">'+cells.join(' ')+'</div>';
  }
  var firstS=+((vers[0]||'1:1').split(':')[0]);
  paper.innerHTML='<div class="ms-frame"><div class="ms-hd"><span>الجزء '+ar(pg[0])+'</span><span class="ms-hd-s">سورة '+esc(surahName(firstS))+'</span><span>'+ar(p)+'</span></div><div class="ms-grid" id="msgrid">'+out+'</div><div class="ms-ft">صفحة '+ar(p)+'</div></div>';
  fit();nav();
  if(opt&&opt.hl)highlight(opt.hl);
}
function fit(){
  var grid=paper.querySelector('.ms-grid');if(!grid)return;
  var rows=grid.children,h=grid.clientHeight||0,fs=h?Math.round((h/MS.n)*0.60):18;
  fs=Math.max(11,Math.min(30,fs));
  grid.style.setProperty('--ms-fs',fs+'px');
  var guard=0;
  while(guard++<26){
    var over=false;
    for(var i=0;i<rows.length;i++){if(rows[i].scrollWidth>rows[i].clientWidth+1){over=true;break}}
    if(!over)break;
    fs-=1;if(fs<=10)break;grid.style.setProperty('--ms-fs',fs+'px');
  }
}
function nav(){
  var pn=document.getElementById('mspnum');if(pn)pn.textContent='صفحة '+ar(curPage)+' من ٦٠٤';
  var pb=document.getElementById('msprev'),nb=document.getElementById('msnext');
  if(pb)pb.disabled=curPage<=1;if(nb)nb.disabled=curPage>=604;
  var js=document.getElementById('msjuz');if(js&&MS)js.value=MS.p[curPage-1][0];
  var ss=document.getElementById('mssur');
  if(ss&&MS){var fv=+((MS.p[curPage-1][1]||'1:1').split(' ')[0].split(':')[0]);ss.value=fv}
  var pi=document.getElementById('mspage');if(pi)pi.value=curPage;
}
function highlight(vk){
  var nodes=paper.querySelectorAll('[data-v="'+vk+'"]');
  if(!nodes.length)return;
  for(var i=0;i<nodes.length;i++)nodes[i].classList.add('ms-hl');
  try{nodes[0].scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}
}
function gotoVerse(vk,hl){
  var p=byVerse[vk];
  if(!p)return;
  render(p,{hl:hl?vk:null});
  var f=document.getElementById('msres');if(f)f.innerHTML='';
}
function go(p){render(p)}

/* ---------- الصوت ---------- */
function pauseSite(){
  try{var els=document.querySelectorAll('audio');for(var i=0;i<els.length;i++){if(els[i]!==msa)els[i].pause()}}catch(e){}
}
function playVerse(s,n){
  var key=s+':'+n;
  if(!msa){msa=new Audio();msa.preload='auto'}
  if(playing===key&&!msa.paused){msa.pause();playing=null;markPlay();return}
  pauseSite();
  msa.src='https://everyayah.com/data/'+rec+'/'+pad3(s)+pad3(n)+'.mp3';
  playing=key;markPlay();
  msa.onended=function(){playing=null;markPlay()};
  var p=msa.play();if(p&&p.catch)p.catch(function(){});
}
function markPlay(){
  var btn=document.getElementById('msplay');
  if(btn)btn.textContent=playing?'إيقاف':'استمع';
}

/* ---------- أدوات الآية ---------- */
sec.addEventListener('click',function(e){
  var t=e.target;
  if(t.closest('#msprev')){go(curPage-1);return}
  if(t.closest('#msnext')){go(curPage+1);return}
  if(t.closest('#msgopage')){var v=+((document.getElementById('mspage')||{}).value||0);if(v>=1&&v<=604)go(v);return}
  var w=t.closest('[data-v]');
  if(w&&paper.contains(w)){selectVerse(w.getAttribute('data-v'));return}
  var r=t.closest('[data-mv]');
  if(r){gotoVerse(r.getAttribute('data-mv'),true);return}
  if(t.closest('#msclose')){document.getElementById('msact').hidden=true;var hl=paper.querySelectorAll('.ms-sel');for(var i=0;i<hl.length;i++)hl[i].classList.remove('ms-sel');selV=null;return}
  if(t.closest('#msplay')){if(selV){var a=selV.split(':');playVerse(+a[0],+a[1])}return}
  if(t.closest('#msstory')){storySel();return}
  if(t.closest('#msimg')){imgSel();return}
  if(t.closest('#mstf')){tfSel();return}
});
function selectVerse(vk){
  selV=vk;
  var bar=document.getElementById('msact');
  if(!bar)return;
  var a=vk.split(':'),s2=+a[0],n2=+a[1];
  bar.hidden=false;
  bar.innerHTML='<span class="ms-sel-t">سورة '+esc(surahName(s2))+' · آية '+ar(n2)+'</span>'+
    '<button type="button" class="qr-chip qr-go" id="msplay">'+(playing===vk?'إيقاف':'استمع')+'</button>'+
    '<button type="button" class="qr-chip" id="mstf">تفسير</button>'+
    '<button type="button" class="qr-chip" id="msimg">صورة</button>'+
    '<button type="button" class="qr-chip" id="msstory">فيديو ستوري</button>'+
    '<button type="button" class="qr-chip" id="msclose" aria-label="إغلاق">✕</button>';
  var old=paper.querySelectorAll('.ms-sel');for(var i=0;i<old.length;i++)old[i].classList.remove('ms-sel');
  var nodes=paper.querySelectorAll('[data-v="'+vk+'"]');
  for(var k=0;k<nodes.length;k++)nodes[k].classList.add('ms-sel');
}
function verseText(vk){
  for(var i=0;i<IDX.length;i++){if((IDX[i].s+':'+IDX[i].n)===vk)return IDX[i].t}
  return '';
}
function storySel(){
  if(!selV)return;
  var a=selV.split(':'),s2=+a[0],n2=+a[1];
  if(window.qrStoryVideo)window.qrStoryVideo({s:s2,n:n2,name:surahName(s2),text:verseText(selV)});
  else setMsg('ميزة الفيديو لسه بتحمّل، جرّب تاني.');
}
function imgSel(){
  if(!selV)return;
  var a=selV.split(':'),s2=+a[0],n2=+a[1];
  if(window.qrShareImage)window.qrShareImage({s:s2,n:n2,name:surahName(s2),text:verseText(selV)});
}
function tfSel(){
  if(!selV)return;
  var a=selV.split(':'),s2=+a[0],n2=+a[1];
  var box=document.getElementById('mstfbox');
  if(!box)return;
  box.hidden=false;box.textContent='جاري تحميل التفسير…';
  fetch('https://api.alquran.cloud/v1/ayah/'+s2+':'+n2+'/ar.muyassar').then(function(r){return r.json()}).then(function(d){
    var t=d&&d.data&&d.data.text?d.data.text:'';
    box.innerHTML='<div class="ms-tf-h">التفسير الميسر</div>'+esc(t)+'<div class="ms-tf-s">المصدر: alquran.cloud</div>';
  }).catch(function(){box.textContent='تعذّر تحميل التفسير. جرّب تاني.'});
}

/* ---------- البحث ---------- */
var qEl=document.getElementById('msq'),qT=0;
if(qEl)qEl.addEventListener('input',function(){clearTimeout(qT);qT=setTimeout(runSearch,380)});
if(qEl)qEl.addEventListener('keydown',function(e){if(e.key==='Enter'){clearTimeout(qT);runSearch()}});
function runSearch(){
  var box=document.getElementById('msres');if(!box||!qEl)return;
  var raw=qEl.value.trim(),q=norm(raw),seq=++qseq;
  if(q.length<2){box.innerHTML='';return}
  loadData(function(){
    if(seq!==qseq)return;
    var toks=q.split(/\s+/).filter(Boolean),hits=[];
    for(var i=0;i<IDX.length;i++){
      var a=IDX[i],ok=true;
      for(var k=0;k<toks.length;k++){if(a.nt.indexOf(toks[k])<0){ok=false;break}}
      if(ok){hits.push(a);if(hits.length>=60)break}
    }
    if(!hits.length){box.innerHTML='<p class="qr-empty">مفيش آية فيها «'+esc(raw)+'».</p>';return}
    box.innerHTML='<p class="qr-note">'+ar(hits.length)+(hits.length>=60?'+':'')+' نتيجة — دوس على أي نتيجة عشان تفتح صفحتها في المصحف.</p><div class="ms-reslist">'+hits.map(function(a){
      var p=byVerse[a.s+':'+a.n]||'';
      return '<button type="button" class="ms-res" data-mv="'+a.s+':'+a.n+'"><span class="ms-res-h">سورة '+esc(surahName(a.s))+' · آية '+ar(a.n)+(p?' · صفحة '+ar(p):'')+'</span><span class="ms-res-t">'+esc(a.t.length>110?a.t.slice(0,110)+'…':a.t)+'</span></button>';
    }).join('')+'</div>';
  });
}

/* ---------- تبديل الوضع (آيات / مصحف) ---------- */
var modeBtns=document.querySelectorAll('#rmode button');
function setMode(m){
  var mushaf=m==='mushaf';
  document.body.classList.toggle('ms-on',mushaf);
  sec.hidden=!mushaf;
  for(var i=0;i<modeBtns.length;i++)modeBtns[i].setAttribute('aria-pressed',modeBtns[i].getAttribute('data-rm')===m);
  s(MODE_KEY,m);
  if(mushaf){loadData(function(){render(curPage)})}
  else{
    try{var b=document.querySelector('#tabs button[data-tab=read]');if(b)b.click()}catch(e){}
    try{if(msa)msa.pause();playing=null}catch(e){}
  }
}
for(var i=0;i<modeBtns.length;i++){
  modeBtns[i].addEventListener('click',function(){setMode(this.getAttribute('data-rm'))});
}
var ss=document.getElementById('mssur');
if(ss&&window.SURAHS){
  ss.innerHTML=window.SURAHS.map(function(x){return '<option value="'+x.id+'">'+ar(x.id)+'. '+esc(x.name)+'</option>'}).join('');
  ss.addEventListener('change',function(){
    var su=+ss.value;
    loadData(function(){var p=byVerse[su+':1'];if(p)go(p)});
  });
}
var js2=document.getElementById('msjuz');
if(js2)js2.addEventListener('change',function(){
  loadData(function(){var p=juzFirst[+js2.value];if(p)go(p)});
});
var rs2=document.getElementById('msrec');
if(rs2)rs2.addEventListener('change',function(){rec=rs2.value;s(REC_KEY,rec);if(playing){var a=playing.split(':');playing=null;playVerse(+a[0],+a[1])}});
window.qrMushaf={go:function(p){loadData(function(){go(p)})},gotoVerse:function(vk){loadData(function(){gotoVerse(vk,true)})},setMode:setMode,index:function(){return IDX.length}};

/* استرجاع الوضع المحفوظ */
if(g(MODE_KEY,'ayahs')==='mushaf'){
  for(var k=0;k<modeBtns.length;k++)modeBtns[k].setAttribute('aria-pressed',modeBtns[k].getAttribute('data-rm')==='mushaf');
  document.body.classList.add('ms-on');sec.hidden=false;
  loadData(function(){render(curPage)});
}
addEventListener('resize',function(){if(MS&&!sec.hidden)fit()});
})();
