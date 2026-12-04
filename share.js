(function(){
var W=1080,H=1350,FONT='"Amiri Quran","Amiri","Scheherazade New","Noto Naskh Arabic","Traditional Arabic",serif';
var STYLES=[
 {id:'plain',name:'سادة',bg:'#faf6ea',ink:'#1b2b26',acc:'#9a7424',sub:'#6b7a73',frame:'#c9a84c'},
 {id:'grad',name:'متدرّج',g:['#1f6b58','#0b2c26'],ink:'#ffffff',acc:'#e3c46f',sub:'#a9c4ba',frame:'#e3c46f'},
 {id:'pat',name:'زخرفة',bg:'#12332d',pat:1,ink:'#f7f1de',acc:'#e3c46f',sub:'#a9c4ba',frame:'#e3c46f'},
 {id:'night',name:'ليلي',g:['#16213e','#07090f'],ink:'#f2f2f2',acc:'#d9b35a',sub:'#8d98b3',frame:'#d9b35a'},
 {id:'emerald',name:'زمردي',g:['#0f4437','#07231d'],ink:'#fffdf5',acc:'#e9cd7e',sub:'#a9c4ba',frame:'#e9cd7e'},
 {id:'sand',name:'غروب',g:['#f6dcae','#e0a071'],ink:'#3b2413',acc:'#7a3d18',sub:'#8a5a3a',frame:'rgba(122,61,24,.30)'},
 {id:'dawn',name:'فجر',g:['#dfeaf7','#b9cfe8'],ink:'#16233a',acc:'#3a5f8f',sub:'#5b7799',frame:'rgba(58,95,143,.35)'},
 {id:'starry',name:'نجوم',g:['#0a1730','#1d3461'],ink:'#ffffff',acc:'#d6e4ff',sub:'#93a8cc',frame:'rgba(214,228,255,.42)',stars:1},
 {id:'mosque',name:'مسجد',g:['#2a3350','#4a3a55'],ink:'#ffffff',acc:'#ffd9a0',sub:'#d8c3ae',frame:'rgba(255,217,160,.40)',mosque:1},
 {id:'rose',name:'وردي',g:['#fbe3e6','#e7b3bd'],ink:'#4a1f2a',acc:'#a2405a',sub:'#8a5a67',frame:'rgba(162,64,90,.28)'}
];
function toAr(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function wrap(x,txt,maxW){var ws=txt.split(/\s+/),out=[],l='';ws.forEach(function(w){var t=l?l+' '+w:w;if(x.measureText(t).width>maxW&&l){out.push(l);l=w}else l=t});if(l)out.push(l);return out}
function star(x,cx,cy,r,rot){x.beginPath();for(var i=0;i<16;i++){var a=rot+i*Math.PI/8,rr=i%2?r*0.62:r;x.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a))}x.closePath();x.stroke()}
function pattern(x,col){x.save();x.strokeStyle=col;x.globalAlpha=0.09;x.lineWidth=2;var step=135;for(var j=0;j*step<H+step;j++)for(var i=0;i*step<W+step;i++){var cx=i*step+(j%2?step/2:0),cy=j*step;star(x,cx,cy,52,Math.PI/16);x.beginPath();x.arc(cx,cy,22,0,7);x.stroke()}x.restore()}
function draw(c,o){var st=o.style,x=c.getContext('2d');c.width=W;c.height=H;x.direction='rtl';x.textAlign='center';x.textBaseline='alphabetic';
 if(st.g){var g=x.createLinearGradient(0,0,W*0.4,H);g.addColorStop(0,st.g[0]);g.addColorStop(1,st.g[1]);x.fillStyle=g}else x.fillStyle=st.bg;x.fillRect(0,0,W,H);
 if(st.pat)pattern(x,st.frame);
 if(st.stars){x.save();x.fillStyle=st.frame;for(var si=0;si<110;si++){var sx=(si*271+37)%W,sy=(si*457+91)%H,sr=1+(si%3);x.globalAlpha=.2+.55*(((si*37)%100)/100);x.beginPath();x.arc(sx,sy,sr,0,7);x.fill()}x.restore()}
 if(st.mosque){x.save();x.fillStyle='rgba(8,14,26,.5)';var by=H-46;x.fillRect(0,by,W,H-by);var dm=function(cx,rad){x.beginPath();x.arc(cx,by,rad,Math.PI,0);x.fill()};dm(250,34);dm(540,46);dm(830,30);var mn=function(cx,h,w){x.fillRect(cx-w/2,by-h,w,h);x.beginPath();x.moveTo(cx-w/2,by-h);x.lineTo(cx,by-h-22);x.lineTo(cx+w/2,by-h);x.closePath();x.fill()};mn(130,58,16);mn(950,58,16);x.restore()}

 x.strokeStyle=st.frame;x.globalAlpha=.8;x.lineWidth=3;x.strokeRect(48,48,W-96,H-96);x.lineWidth=1;x.strokeRect(64,64,W-128,H-128);x.globalAlpha=1;
 // text area inside the central square (safe for square crops)
 var top=215,bot=1135,aw=W-220,ah=bot-top,fs=70,lines,lh;
 for(;;){x.font=fs+'px '+FONT;lines=wrap(x,o.text,aw);lh=fs*2.15;if(lines.length*lh<=ah||fs<=26)break;fs-=2}
 var total=lines.length*lh,y=top+(ah-total)/2+lh*0.62;
 if(o.s!==1&&o.s!==9){x.fillStyle=st.acc;x.font='40px '+FONT;x.fillText('بسم الله الرحمن الرحيم',W/2,150)}
 else{x.fillStyle=st.acc;x.font='40px '+FONT;x.fillText('﷽',W/2,150)}
 x.fillStyle=st.ink;x.font=fs+'px '+FONT;lines.forEach(function(l,i){x.fillText(l,W/2,y+i*lh)});
 x.fillStyle=st.acc;x.font='42px '+FONT;x.fillText('﴿ سورة '+o.name+' · آية '+toAr(o.n)+' ﴾',W/2,1190);
 x.fillStyle=st.sub;x.font='30px system-ui,sans-serif';x.direction='ltr';x.fillText('iqraasma3 · اسمع القرآن',W/2,1250);x.direction='rtl'}
function css(){if(document.getElementById('shcss'))return;var s=document.createElement('style');s.id='shcss';s.textContent='.sh-m{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:12px}.sh-m[hidden]{display:none}.sh-b{background:var(--qr-card,#fff);color:inherit;border-radius:16px;padding:14px;max-width:440px;width:100%;max-height:100%;overflow:auto;text-align:center}.sh-b canvas{width:100%;max-height:58vh;object-fit:contain;border-radius:10px;display:block;margin:0 auto 10px;background:#ddd}.sh-r{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0}.sh-r button[aria-pressed=true]{outline:2px solid var(--qr-green,#1f5b4d);font-weight:700}';document.head.appendChild(s)}
var modal,cv,cur,st=STYLES[1],info,busy=0;
function render(){if(!info)return;var k=++busy;var p=document.fonts&&document.fonts.load?Promise.race([document.fonts.load('60px "Amiri Quran"',info.text),new Promise(function(r){setTimeout(r,2500)})]).catch(function(){}):Promise.resolve();p.then(function(){if(k===busy)draw(cv,{style:st,text:info.text,s:info.s,n:info.n,name:info.name})})}
function blob(){return new Promise(function(r){cv.toBlob(r,'image/png')})}
function fname(){return 'ayah-'+info.s+'-'+info.n+'.png'}
function dl(b){var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=fname();document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},3000)}
function open(i){info=i;css();if(!modal){modal=document.createElement('div');modal.className='sh-m';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
 modal.innerHTML='<div class="sh-b"><canvas></canvas><div class="sh-r" id="shst"></div><div class="sh-r"><button type="button" class="qr-chip qr-go" id="shdl">تحميل الصورة</button><button type="button" class="qr-chip qr-go" id="shsh">مشاركة</button><button type="button" class="qr-chip" id="shx">إغلاق</button></div><p class="qr-note" id="shmsg" style="margin:4px 0 0"></p></div>';document.body.appendChild(modal);cv=modal.querySelector('canvas');
 var r=modal.querySelector('#shst');STYLES.forEach(function(s){var b=document.createElement('button');b.type='button';b.className='qr-chip';b.textContent=s.name;b.dataset.id=s.id;b.setAttribute('aria-pressed',s===st);r.appendChild(b)});
 r.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;st=STYLES.filter(function(s){return s.id===b.dataset.id})[0];[].forEach.call(r.children,function(c){c.setAttribute('aria-pressed',c===b)});render()});
 modal.addEventListener('click',function(e){if(e.target===modal||e.target.id==='shx')modal.hidden=true});
 modal.querySelector('#shdl').onclick=function(){blob().then(dl)};
 modal.querySelector('#shsh').onclick=function(){var m=modal.querySelector('#shmsg');blob().then(function(b){var f;try{f=new File([b],fname(),{type:'image/png'})}catch(e){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){return navigator.share({files:[f],title:'اسمع القرآن'}).catch(function(e){if(!e||e.name!=='AbortError')dl(b)})}
  dl(b);m.textContent='المتصفح ده مش بيدعم مشاركة الصور، فتم تنزيلها.'})};
 addEventListener('keydown',function(e){if(e.key==='Escape')modal.hidden=true})}
 modal.querySelector('#shmsg').textContent='';modal.hidden=false;render()}
document.addEventListener('click',function(e){var b=e.target.closest('[data-img]');if(!b)return;e.preventDefault();e.stopPropagation();var a=b.closest('.qr-ay');if(!a)return;var s=+b.dataset.s,n=+b.dataset.img;open({s:s,n:n,name:b.dataset.name,text:a.querySelector('.qr-ay-t').firstChild.textContent.trim()})},true);
window.qrShareImage=open;window.qrDrawAyah=function(c,o){draw(c,o)};window.qrShareStyles=STYLES;
})();
