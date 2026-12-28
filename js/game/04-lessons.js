/* «Тайна старого плана» — Keepers and the texts of every lesson and task.
   Part of the game code in js/game/, loaded in order by index.html; all parts share one scope. */
/* ───────── texts: lessons and tasks of every object ───────── */
const PEOPLE={
 beard:{n:()=>_t('Капитан Борода'),r:()=>_t('старый друг'),p:()=>ART.img('beard','',"pimg")},
 hatch:{n:()=>_t('Ёж Штрих'),r:()=>_t('картограф'),p:()=>POR.hatch},
 rumb:{n:()=>_t('Енот Румб'),r:()=>_t('лесной следопыт'),p:()=>POR.rumb},
 bolt:{n:()=>_t('Барсук Засов'),r:()=>_t('сторож моста'),p:()=>POR.bolt},
 fathom:{n:()=>_t('Бобр Сажень'),r:()=>_t('землемер'),p:()=>POR.beaver},
 glimmer:{n:()=>_t('Светлячок Искорка'),r:()=>_t('знаток звёзд'),p:()=>POR.firefly},
 mole:{n:()=>_t('Крот Нивелир'),r:()=>_t('знаток высот'),p:()=>POR.mole}};
/* lesson diagrams */
const sk=(t,x,y,sz,col,anchor)=>{const c=col||'#f3f7f0',light=parseInt(c.slice(1,3),16)>150;return `<text x="${x}" y="${y}" font-size="${sz||16}" fill="${c}" text-anchor="${anchor||'middle'}" paint-order="stroke" stroke="${light?'#1e3828':'#fbf6e6'}" stroke-width="${(sz||16)/4}" stroke-linejoin="round">${t}</text>`};
/* ── "Long shadow, short shadow": a flat world map with a row of sticks from pole to pole along 10° E.
   The year slider goes by months (the 21st; 22nd in September). At noon every stick shows its own noon shadow;
   the clock shows one day with night shading. A small globe beside it shows the real picture.
   Tasks: find the month (day = night, longest day, longest shadow…). Started by fitVis() after each render. */
const SHW=(()=>{const R=Math.PI/180,MD=[20,51,79,110,140,171,201,232,265,293,324,354],KEY=[2,5,8,11],LAT=[70,50,30,10,-10,-30,-50,-70],LON=10;
 const MON=()=>[_t('Январь'),_t('Февраль'),_t('Март'),_t('Апрель'),_t('Май'),_t('Июнь'),_t('Июль'),_t('Август'),_t('Сентябрь'),_t('Октябрь'),_t('Ноябрь'),_t('Декабрь')];
 const KEYN=()=>({2:_t('21 марта'),5:_t('21 июня'),8:_t('23 сентября'),11:_t('21 декабря')});
 const SHORT=()=>[_t('янв'),_t('фев'),_t('мар'),_t('апр'),_t('май'),_t('июн'),_t('июл'),_t('авг'),_t('сен'),_t('окт'),_t('ноя'),_t('дек')],DAYN={2:21,5:21,8:23,11:21};
 const dayOfF=f=>{const i=Math.floor(f)%12,k=f-Math.floor(f),d0=MD[i],d1=i===11?MD[0]+365:MD[i+1];return (d0+(d1-d0)*k)%365};
 const mname=m=>KEYN()[m]||MON()[m];
 const dec=d=>23.44*Math.sin(2*Math.PI*(d-79)/365);
 const sunAt=(lat,lon,D,T)=>{const de=dec(D)*R,sl=(12-T)*15,H=((lon-sl+540)%360-180)*R,f=lat*R;
  const alt=Math.asin(Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(H)),E=-Math.cos(de)*Math.sin(H),N=Math.sin(de)*Math.cos(f)-Math.cos(de)*Math.sin(f)*Math.cos(H);return {alt,az:(Math.atan2(E,N)/R+360)%360}};
 const noonAlt=(lat,D)=>(90-Math.abs(lat-dec(D)))*R;
 const dayFrac=(lat,D)=>{const x=-Math.tan(lat*R)*Math.tan(dec(D)*R);return x<=-1?1:x>=1?0:2*Math.acos(x)/R/360};
 const hm=t=>{t=((t%24)+24)%24;return String(Math.floor(t)).padStart(2,'0')+':'+String(Math.floor(t%1*60)).padStart(2,'0')};
 const TASKS=()=>[
  {q:_t('Найди месяц, когда день равен ночи (12 ч) по всей Земле, а в Северном полушарии начинается весна.'),a:[2],v:'day',ok:_t('Да, 21 марта! Солнце стоит прямо над экватором, и у каждой палки 12 ч дня и 12 ч ночи.'),how:_t('Включи «Длина дня» и двигай месяцы. 21 марта все жёлтые полоски доходят ровно до белой черты — это 12 ч.')},
  {q:_t('Найди второй месяц, когда день равен ночи. Теперь на севере начинается осень, а на юге — весна.'),a:[8],v:'day',ok:_t('Верно, 23 сентября! Снова день равен ночи — 12 ч везде.'),how:_t('Включи «Длина дня» и двигай месяцы дальше. Второй раз все полоски встают на белую черту 23 сентября.')},
  {q:_t('Найди месяц с самым длинным днём в Северном полушарии.'),a:[5],v:'day',ok:_t('21 июня! На севере день длинный, а у Северного полюса Солнце совсем не заходит.'),how:_t('Включи «Длина дня» и смотри на палки над экватором: их жёлтые полоски длиннее всего 21 июня, а у самой верхней палки — «24 ч день».')},
  {q:_t('А когда самый длинный день в Южном полушарии?'),a:[11],v:'day',ok:_t('21 декабря! На юге лето, а на севере — самая длинная ночь.'),how:_t('Включи «Длина дня» и смотри на палки под экватором: их жёлтые полоски длиннее всего 21 декабря.')},
  {q:_t('Найди месяц, когда полуденные тени в Северном полушарии самые длинные.'),a:[11],v:'shadow',ok:_t('Декабрь: на севере Солнце стоит низко, тени длинные. Там зима.'),how:_t('Включи «Тени в полдень» и смотри на чёрные линии у палок над экватором: 21 декабря они самые длинные, а у верхней палки Солнце совсем не встаёт.')},
  {q:_t('Найди месяц, когда полуденные тени в Южном полушарии самые короткие.'),a:[11],v:'shadow',ok:_t('Снова декабрь: на юге лето, Солнце высоко, тени короткие.'),how:_t('Включи «Тени в полдень» и смотри на палки под экватором: 21 декабря их чёрные линии становятся совсем короткими.')},
  {q:_t('В каком месяце на Южном полюсе полярная ночь (24 ч ночи)?'),a:[4,5,6],v:'day',ok:_t('Да! Около 21 июня Южный полюс весь день в темноте.'),how:_t('Включи «Длина дня» и смотри на самую нижнюю палку: около 21 июня её полоска совсем тёмная — «24 ч ночь».')}];
 let land=null;const landImg=()=>{if(land)return land;const c=document.createElement('canvas');c.width=720;c.height=360;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,720,360);x.scale(1.2,1.2);x.fillStyle='#fff';x.fill(new Path2D(window.WORLD_LAND||''));land=x.getImageData(0,0,720,360).data;return land};
 /* the markup: controls, task card, the view switch, the map and the globe */
 const html=()=>`<div class="shw" data-m="5" data-t="12" data-noon="1" data-show="shadow" data-ti="0">
  <div class="shrow"><span class="shic">📅</span><b class="shdv"></b><button type="button" class="btn sm ghost shpy">▶ ${_t('Год')}</button></div>
  <div class="shsl"><input type="range" class="shm" min="0" max="11" step="any" value="5" aria-label="${_t('Месяц')}"><div class="shmk">${SHORT().map((t,m)=>`<button type="button" data-m="${m}" class="${KEY.includes(m)?'key':''}" style="left:${(m/11*100).toFixed(2)}%" aria-label="${MON()[m]}"><i>${DAYN[m]||''}</i>${t}</button>`).join('')}</div></div>
  <div class="shrow"><span class="shic">🕛</span><input type="range" class="shh" min="0" max="24" step="any" value="12" aria-label="${_t('Время')}"><button type="button" class="btn sm shnoon">${_t('Полдень')}</button><button type="button" class="btn sm ghost shpd">▶ ${_t('День')}</button></div>
  <div class="shtime"></div>
    <div class="shseg"><button type="button" data-s="shadow" class="on">${_t('Тени в полдень')}</button><button type="button" data-s="day">${_t('Длина дня')}</button></div>
  <div class="shmg"><canvas class="shmap" width="1200" height="600"></canvas><div class="shgl"><canvas class="shglobe" width="240" height="240"></canvas><span>${_t('Настоящая Земля: ось наклонена, Солнце справа')}</span></div></div>
  <div class="shtask"></div></div>`;
 const draw=w=>{const pf=w.dataset.py==='1'&&w.dataset.f?+w.dataset.f:null,m=pf==null?+w.dataset.m:Math.round(pf)%12,D=pf==null?MD[m]:dayOfF(pf),near=pf==null||Math.abs(pf-Math.round(pf))<.06,de=dec(D),T=+w.dataset.t,noon=w.dataset.noon==='1',show=w.dataset.show,ti=+w.dataset.ti,tasks=TASKS(),hints=(ti>=tasks.length||w.dataset.ok==='1')&&near;
  w.querySelector('.shdv').textContent=near?mname(m):MON()[(()=>{let d=D,k=0;const L=[31,28,31,30,31,30,31,31,30,31,30,31];while(d>=L[k]){d-=L[k];k++}return k})()];w.querySelector('.shm').value=pf==null?m:pf%12>11?11:pf%12;w.querySelectorAll('.shmk button').forEach(b=>b.classList.toggle('on',+b.dataset.m===m));
  w.querySelector('.shtime').textContent=noon?_t('Полдень у каждой палки'):F(_t('Время на нулевом меридиане: {0}. У палок: {1}'),hm(T),hm(T+LON/15));
  w.querySelector('.shnoon').classList.toggle('ghost',!noon);w.querySelectorAll('.shseg button').forEach(b=>b.classList.toggle('on',b.dataset.s===show));
  const cv=w.querySelector('.shmap'),c=cv.getContext('2d'),W=1200,H=600,X=l=>(l+180)/360*W,Y=l=>(90-l)/180*H;
  c.fillStyle='#4a86bd';c.fillRect(0,0,W,H);c.save();c.scale(2,2);c.fillStyle='#8fbb63';c.strokeStyle='#5e8c3c';c.lineWidth=.6;const P=new Path2D(window.WORLD_LAND||'');c.fill(P);c.stroke(P);c.restore();
  c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1.5;for(let l=-180;l<=180;l+=30){c.beginPath();c.moveTo(X(l),0);c.lineTo(X(l),H);c.stroke()}for(let l=-60;l<=60;l+=30){c.beginPath();c.moveTo(0,Y(l));c.lineTo(W,Y(l));c.stroke()}
  if(!noon){const im=c.createImageData(240,120),d=im.data,dr=de*R,sl=(12-T)*15;for(let j=0;j<120;j++){const f=(90-(j+.5)*1.5)*R,a=Math.sin(f)*Math.sin(dr),b=Math.cos(f)*Math.cos(dr);for(let i=0;i<240;i++){const q=a+b*Math.cos((-180+(i+.5)*1.5-sl)*R),k=(j*240+i)*4;d[k]=10;d[k+1]=18;d[k+2]=40;d[k+3]=(q<-.1?1:q>0?0:-q/.1)*170}}
   const tc=document.createElement('canvas');tc.width=240;tc.height=120;tc.getContext('2d').putImageData(im,0,0);c.drawImage(tc,0,0,W,H)}
  c.setLineDash([14,10]);c.strokeStyle='#e0533a';c.lineWidth=3;c.beginPath();c.moveTo(0,Y(0));c.lineTo(W,Y(0));c.stroke();c.strokeStyle='#ffd23f';c.lineWidth=5;c.beginPath();c.moveTo(0,Y(de));c.lineTo(W,Y(de));c.stroke();c.setLineDash([]);
  const sunIcon=(x,y)=>{c.fillStyle='#ffd23f';c.strokeStyle='#c98a12';c.lineWidth=3;c.beginPath();c.arc(x,y,13,0,7);c.fill();c.stroke();for(let k=0;k<8;k++){const a=k*Math.PI/4;c.beginPath();c.moveTo(x+Math.cos(a)*17,y+Math.sin(a)*17);c.lineTo(x+Math.cos(a)*23,y+Math.sin(a)*23);c.stroke()}};
  (noon?[-150,-50,50,150]:[((12-T)*15+540)%360-180]).forEach(l=>sunIcon(X(l),Y(de)));
  c.font='800 24px Nunito,system-ui,sans-serif';c.textBaseline='middle';c.fillStyle='rgba(255,255,255,.88)';c.fillText(_t('Северное полушарие'),24,Y(0)-30);c.fillText(_t('Южное полушарие'),24,Y(0)+32);
  LAT.forEach(lat=>{const x=X(LON),y=Y(lat),s=noon?{alt:noonAlt(lat,D),az:lat>dec(D)?180:0}:sunAt(lat,LON,D,T);
   if(show==='shadow'){if(s.alt>.01){const L=Math.min(5,1/Math.tan(s.alt))*30,sa=(s.az+180)*R;c.strokeStyle='rgba(20,20,20,.9)';c.lineCap='round';c.lineWidth=9;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(sa)*L,y-Math.cos(sa)*L);c.stroke()}
    else if(noon){c.fillStyle='rgba(15,25,50,.85)';c.beginPath();c.arc(x,y,16,0,7);c.fill()}}
   c.fillStyle='#e0533a';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x,y,11,0,7);c.fill();c.stroke();
   if(show==='day'){const f=dayFrac(lat,D),h=Math.round(f*24),x0=x+22,bw=168;c.fillStyle='#1b2740';c.beginPath();c.roundRect(x0,y-11,bw,22,6);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.roundRect(x0,y-11,bw*f,22,6);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.roundRect(x0,y-11,bw,22,6);c.stroke();c.beginPath();c.moveTo(x0+bw/2,y-14);c.lineTo(x0+bw/2,y+14);c.stroke();
    const tx=h>=24?_t('24 ч день'):h<=0?_t('24 ч ночь'):h+' '+_t('ч');c.font='800 22px Nunito,system-ui,sans-serif';c.lineWidth=6;c.strokeStyle='rgba(255,255,255,.9)';c.strokeText(tx,x0+bw+10,y);c.fillStyle='#2b2118';c.fillText(tx,x0+bw+10,y)}});
  if(hints){const tag=(t,y,bg)=>{c.font='900 28px Nunito,system-ui,sans-serif';const tw=c.measureText(t).width+32;c.fillStyle=bg;c.beginPath();c.roundRect(16,y-24,tw,48,12);c.fill();c.fillStyle='#2b2118';c.fillText(t,32,y+1)};
   const LD=_t('☀️ Самый длинный день'),LN=_t('🌙 Самая длинная ночь');
   if(m===5){tag(LD,Y(45),'#ffe2a8');tag(LN,Y(-45),'#c9d8f5')}else if(m===11){tag(LN,Y(45),'#c9d8f5');tag(LD,Y(-45),'#ffe2a8')}else if(m===2||m===8)tag(_t('День = ночь везде: 12 ч'),Y(30),'#e3f0d2')}
  /* the small globe: orthographic, the Sun on the right, the axis leaning towards the Sun by its height over the equator */
  const g=w.querySelector('.shglobe'),gx=g.getContext('2d'),N=240,r=100,cx0=N/2-10,cy0=N/2,lim=landImg(),gi=gx.createImageData(N,N),gd=gi.data,sl=noon?LON:(12-T)*15,lc=sl-45,cd=Math.cos(de*R),sd=Math.sin(de*R),dr=de*R;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=(i-cx0)/r,v=(cy0-j)/r,q=u*u+v*v,k=(j*N+i)*4;if(q>1){gd[k+3]=0;continue}const z=Math.sqrt(1-q),px=u*cd-v*sd,py=u*sd+v*cd,lat=Math.asin(py),lon=lc+Math.atan2(px,z)/R;
   const L2=((lon+540)%360)-180,ix=Math.min(719,Math.max(0,Math.floor((L2+180)*2))),iy=Math.min(359,Math.max(0,Math.floor((90-lat/R)*2))),isL=lim[(iy*720+ix)*4]>128;
   const cz=Math.sin(lat)*Math.sin(dr)+Math.cos(lat)*Math.cos(dr)*Math.cos((L2-sl)*R),lit=Math.max(.13,Math.min(1,.13+cz*1.2));let col=isL?[127,176,90]:[63,127,184];
   if(Math.abs(L2-LON)<1.2)col=[255,224,138];if(Math.abs(lat/R)<.9)col=[224,83,58];gd[k]=col[0]*lit;gd[k+1]=col[1]*lit;gd[k+2]=col[2]*lit;gd[k+3]=255}
  gx.clearRect(0,0,N,N);gx.putImageData(gi,0,0);gx.strokeStyle='#fff';gx.lineWidth=2.5;gx.beginPath();gx.moveTo(cx0-sd*(r+18),cy0+cd*(r+18));gx.lineTo(cx0-sd*r,cy0+cd*r);gx.moveTo(cx0+sd*r,cy0-cd*r);gx.lineTo(cx0+sd*(r+18),cy0-cd*(r+18));gx.stroke();
  gx.fillStyle='#ffc94a';gx.beginPath();gx.arc(N-8,cy0,14,0,7);gx.fill();gx.strokeStyle='#f2b544';gx.lineWidth=2;for(let k=-2;k<=2;k++){gx.beginPath();gx.moveTo(N-26,cy0+k*26);gx.lineTo(cx0+r+6,cy0+k*26);gx.stroke()}
  /* the task card */
  const tk=w.querySelector('.shtask');if(tk.dataset.ti!==String(ti)||tk.dataset.ok!==(w.dataset.ok||'')+(w.dataset.shown||'')){tk.dataset.ti=ti;tk.dataset.ok=(w.dataset.ok||'')+(w.dataset.shown||'');
   if(ti>=tasks.length)tk.innerHTML=`<p class="shq"><span>${_t('Все задания выполнены')}</span>${_t('Молодец, следопыт!')} ${'⭐'.repeat(+w.dataset.st||0)}</p><button type="button" class="btn sm ghost shre">${_t('Начать заново')}</button>`;
   else{const t=tasks[ti];tk.innerHTML=`<p class="shq"><span>${F(_t('Задание {0} из {1}'),ti+1,tasks.length)} ${'⭐'.repeat(+w.dataset.st||0)}</span>${t.q}</p><div class="shtb"><button type="button" class="btn sm shck">${w.dataset.ok==='1'?_t('Следующее задание →'):_t('Проверить')}</button>${w.dataset.ok==='1'?'':`<button type="button" class="btn sm ghost shans">${_t('Показать ответ')}</button>`}</div><p class="shfb ${w.dataset.ok==='1'?'ok':''}">${w.dataset.ok==='1'?(w.dataset.shown==='1'?F(_t('Ответ: {0}. '),mname(t.a.length>1?t.a[1]:t.a[0]))+t.ok.replace(/^[^!]{0,32}! /,''):t.ok):_t('Двигай месяцы, потом нажми «Проверить».')}</p>${w.dataset.shown==='1'?`<p class="shhow"><b>${_t('Как найти самому:')}</b> ${t.how}</p>`:''}`}}};
 const setTask=(w,ti)=>{w.dataset.ti=ti;w.dataset.ok='';w.dataset.shown='';const t=TASKS()[ti];if(t)w.dataset.show=t.v;draw(w)};
 /* one animation loop per widget; it stops when the widget leaves the page */
 const start=w=>{if(w.dataset.on)return;w.dataset.on='1';setTask(w,0);let last=performance.now(),acc=0;
  const loop=n=>{if(!w.isConnected)return;const dt=Math.min(.1,(n-last)/1000);last=n;let ch=false;
   if(w.dataset.py==='1'){w.dataset.f=((+(w.dataset.f||w.dataset.m)+dt*.7)%12).toFixed(4);ch=true}
   if(w.dataset.pd==='1'){w.dataset.t=((+w.dataset.t+dt*2)%24).toFixed(3);ch=true}
   if(ch)draw(w);requestAnimationFrame(loop)};requestAnimationFrame(loop)};
 document.addEventListener('input',e=>{const w=e.target.closest&&e.target.closest('.shw');if(!w)return;
  if(e.target.matches('.shm')){w.dataset.m=Math.round(+e.target.value);w.dataset.f=e.target.value}if(e.target.matches('.shh')){w.dataset.t=e.target.value;w.dataset.noon='0'}draw(w)});
 document.addEventListener('click',e=>{const w=e.target.closest&&e.target.closest('.shw');if(!w)return;const b=e.target.closest('button');if(!b)return;
  if(b.dataset.m!=null&&b.closest('.shmk')){w.dataset.m=b.dataset.m;w.dataset.f=b.dataset.m}
  else if(b.dataset.s)w.dataset.show=b.dataset.s;
  else if(b.matches('.shpy')){if(w.dataset.py==='1'){w.dataset.py='';w.dataset.m=Math.round(+(w.dataset.f||w.dataset.m))%12}else{w.dataset.py='1';w.dataset.f=w.dataset.m}b.textContent=(w.dataset.py?'⏸ ':'▶ ')+_t('Год')}
  else if(b.matches('.shpd')){w.dataset.pd=w.dataset.pd==='1'?'':'1';if(w.dataset.pd)w.dataset.noon='0';b.textContent=(w.dataset.pd?'⏸ ':'▶ ')+_t('День')}
  else if(b.matches('.shnoon')){w.dataset.noon='1';w.dataset.pd='';w.dataset.t='12';w.querySelector('.shh').value=12;w.querySelector('.shpd').textContent='▶ '+_t('День')}
  else if(b.matches('.shskip')){setTask(w,+w.dataset.ti+1);return}
  else if(b.matches('.shans')){const t=TASKS()[+w.dataset.ti];w.dataset.m=t.a.length>1?t.a[1]:t.a[0];w.dataset.f=w.dataset.m;w.dataset.ok='1';w.dataset.shown='1';omTrack('shadows/answer'+(+w.dataset.ti+1))}
  else if(b.matches('.shre')){w.dataset.st='0';setTask(w,0);return}
  else if(b.matches('.shck')){const t=TASKS()[+w.dataset.ti];if(w.dataset.ok==='1'){setTask(w,+w.dataset.ti+1);return}
   if(t.a.includes(+w.dataset.m)){w.dataset.ok='1';w.dataset.st=(+w.dataset.st||0)+1;SND.play('ok');omTrack('shadows/task'+(+w.dataset.ti+1))}
   else{draw(w);const f=w.querySelector('.shfb');f.className='shfb no';f.textContent=F(_t('Не {0}. Посмотри ещё раз на {1} и попробуй другой месяц.'),mname(+w.dataset.m),t.v==='day'?_t('жёлтые полоски'):_t('тени'));SND.play('bad');return}}
  draw(w)});
 return {html,start:()=>document.querySelectorAll('.shw').forEach(start)}})();

const ST={
 /* how to read the shadow map: a stick and its shadow from the side (high Sun, low Sun), and the same stick from above over one day */
 sticks:()=>{const D=Math.PI/180,f=n=>n.toFixed(1);
  const sunG=(x,y,r,n)=>`<g><circle cx="${f(x)}" cy="${f(y)}" r="${r+9}" fill="#ffe28a" opacity=".45"/>${[0,45,90,135,180,225,270,315].map(a=>`<path d="M${f(x+Math.cos(a*D)*(r+4))} ${f(y+Math.sin(a*D)*(r+4))}L${f(x+Math.cos(a*D)*(r+9))} ${f(y+Math.sin(a*D)*(r+9))}" stroke="#e8a317" stroke-width="2.5" stroke-linecap="round"/>`).join('')}<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#ffd23f" stroke="#e0a21e" stroke-width="2.5"/>${n?`<text x="${f(x)}" y="${f(y+5)}" text-anchor="middle" font-size="14" font-weight="900" fill="#6b3d00" font-family="Nunito,system-ui,sans-serif">${n}</text>`:''}</g>`;
  const side=(ox,alt,t1,t2,ic)=>{const g=176,x=ox+124,h=64,a=alt*D,L=Math.min(118,h/Math.tan(a)),u=Math.min((ox+166-x)/Math.cos(a),(g-h-58)/Math.sin(a)),sx=x+Math.cos(a)*u,sy=g-h-Math.sin(a)*u,tx=x-L;
   return `<rect x="${ox+6}" y="6" width="188" height="${g-6}" fill="url(#shSky)"/><rect x="${ox+6}" y="${g}" width="188" height="22" fill="url(#shGr)"/>
    ${[18,52,96,150,176].map(d=>`<path d="M${ox+d} ${g}l3 -7l2 7l3 -5l2 5" fill="none" stroke="#5e8c3c" stroke-width="1.6" stroke-linecap="round"/>`).join('')}
    <path d="M${f(tx)} ${g+1}L${x} ${g+1}" stroke="#3a3f33" stroke-width="9" stroke-linecap="round" opacity=".75"/>
    <path d="M${f(sx)} ${f(sy)}L${f(tx+4*Math.cos(a))} ${f(g-4*Math.sin(a))}" stroke="#e8a317" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#shAY)"/>
    <path d="M${f(tx+26)} ${g}A26 26 0 0 0 ${f(tx+26*Math.cos(a))} ${f(g-26*Math.sin(a))}" fill="none" stroke="#c0392b" stroke-width="2"/>
    <rect x="${x-4}" y="${g-h}" width="8" height="${h}" rx="3" fill="#9a6232" stroke="#5c3a1b" stroke-width="1.5"/><path d="M${x-1} ${g-h+14}v10M${x+1} ${g-h+34}v8" stroke="#5c3a1b" stroke-width="1.2"/>
    ${sunG(sx,sy,13)}${lb(t1,ox+100,32,17)}<text x="${ox+100}" y="${g+48}" text-anchor="middle" font-size="14" font-weight="800" fill="#5a4630" font-family="Nunito,system-ui,sans-serif">${ic} ${t2}</text>`};
  const defs=`<defs><linearGradient id="shSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9f7"/><stop offset="1" stop-color="#f7efd9"/></linearGradient>
   <linearGradient id="shGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ccc6e"/><stop offset="1" stop-color="#6fa548"/></linearGradient><radialGradient id="shGround"><stop offset="0" stop-color="#e3f1cc"/><stop offset="1" stop-color="#bcd99a"/></radialGradient>${[['Y','#e8a317'],['O','#e8762b'],['N','#c99700'],['E','#b8407e']].map(([k,c])=>`<marker id="shA${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')}</defs>`;
  const frame=(w,h,body)=>`<svg class="dg nofit" viewBox="0 0 ${w} ${h}">${defs}<rect width="${w}" height="${h}" rx="10" fill="#f7efd9"/>${body}<rect width="${w}" height="${h}" rx="10" fill="none" stroke="#8a5a2b" stroke-width="3"/></svg>`;
  return `<div class="stk"><div class="stk2">${frame(200,236,side(0,62,_t('Солнце высоко'),_t('короткая тень — лето'),'☀️'))}${frame(200,236,side(0,22,_t('Солнце низко'),_t('длинная тень — зима'),'❄️'))}</div></div>`},
 /* a detailed compass, animated in four scenes that follow the four rules (see .cmpa in style.css):
    1 held tilted, then flat · 2 a magnet pulls the needle, then goes away · 3 the needle swings and settles · 4 the card turns until N is under the needle */
 compass:(parts)=>{if(typeof parts!=='boolean')parts=false;const C=[160,140],P=(r,a)=>pol(C[0],C[1],r,a);
  const card=`<g class="ccard"><circle cx="${C[0]}" cy="${C[1]}" r="98" fill="url(#crL)"/>
   <circle cx="${C[0]}" cy="${C[1]}" r="74" fill="none" stroke="#c9a46a" stroke-width="1.2"/>
   ${Array.from({length:72},(_,i)=>{const a=i*5,big=a%30===0,mid=a%10===0;return line(P(97,a),P(big?84:mid?89:92,a),'#6b4423',big?2.2:mid?1.4:.9)}).join('')}
   ${Array.from({length:12},(_,i)=>{const a=i*30;if(a%90===0)return '';const [x,y]=P(77,a);return `<text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="10.5" fill="#6b4423" transform="rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})">${a}</text>`}).join('')}
   ${[['N',0],['E',90],['S',180],['W',270]].map(([k,a])=>{const [x,y]=P(62,a);return `<text x="${x.toFixed(1)}" y="${(y+8).toFixed(1)}" text-anchor="middle" font-size="24" fill="${a?'#3b2a1a':'#c8432a'}">${DL[k]()}</text>`}).join('')}
   <path d="M${C[0]} ${C[1]-46}l9 16h-6v30h-6v-30h-6z" fill="none" stroke="#c8432a" stroke-width="2" opacity=".8"/>
   <path d="M${C[0]-22} ${C[1]-40}v80M${C[0]+22} ${C[1]-40}v80" stroke="#c8432a" stroke-width="1" opacity=".45"/></g>`;
  const needle=`<g class="cneedle"><path d="M${C[0]} ${C[1]-58} ${C[0]+9} ${C[1]}H${C[0]-9}Z" fill="#c8432a" stroke="#3b2a1a" stroke-width="1.5"/><path d="M${C[0]} ${C[1]+58} ${C[0]+9} ${C[1]}H${C[0]-9}Z" fill="#e9dcb5" stroke="#3b2a1a" stroke-width="1.5"/><circle cx="${C[0]}" cy="${C[1]-44}" r="2.2" fill="#fff6c8"/></g>`;
  const magnet=`<g class="cmag"><path d="M298 116h22a24 24 0 0 1 0 48h-22v-12h22a12 12 0 0 0 0-24h-22z" fill="#c8432a" stroke="#3b2a1a" stroke-width="2"/><path d="M288 116h10v12h-10zM288 152h10v12h-10z" fill="#c9ccd1" stroke="#3b2a1a" stroke-width="2"/></g>`;
  const defs=`<defs><radialGradient id="crL" cx=".5" cy=".45"><stop offset="0" stop-color="#fbf3de"/><stop offset="1" stop-color="#e3cf9c"/></radialGradient>
   <linearGradient id="cglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
  const body=`<g class="cbody">
   <circle cx="${C[0]}" cy="${C[1]-120}" r="9" fill="none" stroke="#6b4423" stroke-width="4"/><rect x="${C[0]-8}" y="${C[1]-120}" width="16" height="12" rx="3" fill="#8a5a2b" stroke="#3b2a1a" stroke-width="2"/>
   <circle cx="${C[0]}" cy="${C[1]}" r="112" fill="#8a5a2b" stroke="#3b2a1a" stroke-width="3"/><circle cx="${C[0]}" cy="${C[1]}" r="106" fill="none" stroke="#b07a3e" stroke-width="2"/>
   <circle cx="${C[0]}" cy="${C[1]}" r="99" fill="#3b2a1a"/>
   ${card}${needle}<circle cx="${C[0]}" cy="${C[1]}" r="7" fill="#f2b544" stroke="#3b2a1a" stroke-width="1.5"/>
   <path d="M${C[0]-70} ${C[1]-60}A98 98 0 0 1 ${C[0]+40} ${C[1]-90}" stroke="url(#cglass)" stroke-width="16" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
  /* the scheme: the same compass, still, with its parts named */
  if(parts){const pts=[[P(62,0),_t('буквы сторон горизонта')],[P(108,50),_t('корпус')],[[C[0],C[1]-40],_t('северный (красный) конец')],[C,_t('ось стрелки')],[P(92,105),_t('шкала с градусами')],[[C[0],C[1]+40],_t('южный конец')]];
   /* leader lines to big labels; the compass is drawn smaller (scale .78) so the labels can be large enough for the side panel */
   const k=.78,ox=118,oy=150,T2=p=>[ox+(p[0]-C[0])*k,oy+(p[1]-C[1])*k],ys=[40,86,132,178,224,270];
   const tags=pts.map(([p,t],i)=>{const q=T2(p),y=ys[i];return `${line(q,[232,y-7],'#f2b544',2)}<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.5" fill="#f2b544" stroke="#3b2a1a" stroke-width="1.2"/><text x="240" y="${y}" font-family="Nunito,sans-serif" font-weight="800" font-size="27" fill="#f3f7f0">${t}</text>`}).join('');
   return `<svg class="dg cmpa cmpstill nofit" viewBox="0 0 606 290">${defs}<g transform="translate(${ox} ${oy}) scale(${k}) translate(${-C[0]} ${-C[1]})" font-family="Podkova,Georgia,serif" font-weight="800">${body}</g>${tags}</svg>`}
  return `<div class="cmpwrap"><svg class="dg cmpa" viewBox="20 6 352 268">${defs}<g font-family="Podkova,Georgia,serif" font-weight="800">${body}
   ${magnet}</g></svg>
  <ol class="csteps"><li class="cst1">${_t('Держи компас ровно')}</li><li class="cst2">${_t('Подальше от железа')}</li><li class="cst3">${_t('Подожди, пока стрелка')} ${_t('успокоится')}</li><li class="cst4">${_t('Поверни: стрелка на «С»')}</li></ol></div>`},
 /* the Earth as a magnet: dipole field lines and little needles that swing and settle along them */
 magnet:()=>{const cx=170,cy=140,R=58;let lines='',arrows='';
  [1.55,2.25,3.4].forEach(L=>{const t0=Math.asin(Math.sqrt(R/(L*R)));[1,-1].forEach(sd=>{let d='';for(let i=0;i<=60;i++){const t=t0+(Math.PI-2*t0)*i/60,r=L*R*Math.sin(t)**2;const x=cx+sd*r*Math.sin(t),y=cy-r*Math.cos(t);d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}lines+=`<path d="${d}" fill="none" stroke="#e8b54a" stroke-width="1.8" stroke-dasharray="6 5" opacity=".8"/>`;
   /* a small arrow where the line crosses the equator: the field runs from south to north */
})});
  const dirAt=(x,y)=>{const rx=x-cx,ry=y-cy,l=Math.hypot(rx,ry),ux=rx/l,uy=ry/l,md=uy;const bx=3*md*ux,by=3*md*uy-1;return (Math.atan2(bx,-by)*180/Math.PI+360)%360};
  /* small arrows along the lines show which way the field runs: from south to north */
  [[1.55,62],[1.55,118],[3.4,70],[3.4,110]].forEach(([L,deg])=>[1,-1].forEach(sd=>{const t=deg*Math.PI/180,r=L*R*Math.sin(t)**2,x=cx+sd*r*Math.sin(t),y=cy-r*Math.cos(t);
   arrows+=`<path d="M0-7 6 5H-6Z" fill="#e8b54a" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${dirAt(x,y).toFixed(1)})"/>`}));
  const spots=[[1.55,90],[2.25,55],[2.25,125],[3.4,40],[3.4,140],[2.25,90]].flatMap(([L,deg],i)=>[1,-1].map(sd=>{const t=deg*Math.PI/180,r=L*R*Math.sin(t)**2;return [cx+sd*r*Math.sin(t),cy-r*Math.cos(t),(i*67+sd*40+400)%360-180]}));
  const ndl=spots.map(([x,y,s0],i)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${dirAt(x,y).toFixed(1)})"><circle r="12" fill="#c99a5b" stroke="#3b2a1a" stroke-width="1.4"/><circle r="9.5" fill="#fbf6e6"/><g class="mn" style="--s:${s0}deg;animation-delay:${(i%4)*.12}s"><path d="M0-8.5 2.8 0H-2.8Z" fill="#c8432a"/><path d="M0 8.5 2.8 0H-2.8Z" fill="#3b2a1a"/><circle r="1.4" fill="#f2b544"/></g></g>`).join('');
  const stars=Array.from({length:40},(_,i)=>{const r=k=>{const v=Math.sin((i*13+k)*12.9898)*43758.5453;return v-Math.floor(v)};return `<circle cx="${(-12+r(1)*364).toFixed(1)}" cy="${(r(2)*280).toFixed(1)}" r="${(.5+r(3)*1.1).toFixed(1)}" fill="#fff" opacity="${(.25+r(4)*.5).toFixed(2)}"/>`}).join('');
  const lab=(t,y)=>`<text x="${cx}" y="${y}" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="15" fill="#f3f7f0">${t}</text>`;
  return `<div class="cmpwrap"><div class="magpic"><button type="button" class="btn sm magshake">🫨 ${_t('Встряхнуть компасы')}</button><svg class="dg mag" viewBox="-12 0 364 280"><defs><radialGradient id="earthG" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#7fc0ea"/><stop offset=".7" stop-color="#3f7fb8"/><stop offset="1" stop-color="#245a8c"/></radialGradient>
   <radialGradient id="glowG"><stop offset=".8" stop-color="#8fd0ff" stop-opacity=".35"/><stop offset="1" stop-color="#8fd0ff" stop-opacity="0"/></radialGradient><clipPath id="earthC"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>
   <rect x="-12" width="364" height="280" rx="10" fill="#0b1a12"/>${stars}${lines}${arrows}
   <circle cx="${cx}" cy="${cy}" r="${R+9}" fill="url(#glowG)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#earthG)"/>
   <g clip-path="url(#earthC)"><path d="M${cx-40} ${cy-34}q14-16 34-12t30 6 6 18-18 14-20 16-22-6-12-20z" fill="#7fb05a" stroke="#5a8a3a" stroke-width="1.2"/><path d="M${cx+10} ${cy+12}q14-6 22 6t-4 22-16 6-6-16z" fill="#7fb05a" stroke="#5a8a3a" stroke-width="1.2"/><path d="M${cx-30} ${cy+20}q8-4 12 4t-6 10-8-6z" fill="#7fb05a"/>
    <ellipse cx="${cx}" cy="${cy-R+2}" rx="26" ry="9" fill="#f4f7fa"/><ellipse cx="${cx}" cy="${cy+R-2}" rx="30" ry="10" fill="#f4f7fa"/><ellipse cx="${cx-18}" cy="${cy-20}" rx="30" ry="18" fill="#fff" opacity=".12"/></g>
   <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#bfe0f2" stroke-width="1.5"/>
   ${ndl}${lab(_t('Северный полюс'),cy-R-14)}${lab(_t('Южный полюс'),cy+R+26)}</svg></div>
   <div class="magside"><ul class="csteps cparts maglist"><li>${_t('Земля — <b>огромный магнит</b>')}</li><li>${_t('пунктир — <b>линии магнитного поля</b>, они идут с юга на север')}</li><li>${_t('стрелка — <b>маленький магнит</b>: она поворачивается вдоль линий поля')}</li><li>${_t('красный конец стрелки смотрит <b>на север</b>')}</li></ul></div></div>`},
 /* a real world map (equirectangular) cut by the equator: the two hemispheres and where the continents are */
 hemi:()=>{const X=lon=>(lon+180)*600/360,Y=lat=>(90-lat)*600/360,land=window.WORLD_LAND||'';
  const hc=x=>x.replace('<text ','<text class="hmc" '),cont=(t,lon,lat,sz)=>hc(lb(t,X(lon).toFixed(0),Y(lat).toFixed(0),11,'#2c4a1e'));
  return `<svg class="dg hemimap" viewBox="0 6 600 290"><defs><clipPath id="hmN"><rect x="0" y="0" width="600" height="150"/></clipPath><clipPath id="hmS"><rect x="0" y="150" width="600" height="150"/></clipPath><clipPath id="hmA"><rect x="0" y="262" width="600" height="40"/></clipPath><clipPath id="hmAll"><rect x="0" y="6" width="600" height="290" rx="10"/></clipPath></defs>
  <g clip-path="url(#hmAll)"><rect x="0" y="0" width="600" height="150" fill="#bfe0f2"/><rect x="0" y="150" width="600" height="150" fill="#ffe2b0"/>
   <path d="${land}" fill="#9ccc7a" stroke="#5a8a3a" stroke-width=".7" stroke-linejoin="round"/><path d="${land}" fill="#f4f7fa" stroke="#9fb0bb" stroke-width=".7" clip-path="url(#hmA)"/>
   ${line([0,150],[600,150],'#c8432a',2.5,'9 6')}
   ${cont(_t('Северная Америка'),-102,47,14)}${cont(_t('Южная Америка'),-60,-14,14)}${cont(_t('Европа'),18,55,14)}${cont(_t('Африка'),20,8,14)}${cont(_t('Азия'),95,50,15)}${cont(_t('Австралия'),134,-26,13)}${cont(_t('Антарктида'),20,-82,14)}
   <circle cx="${X(173).toFixed(0)}" cy="${Y(-41).toFixed(0)}" r="4.5" fill="#c8432a" stroke="#fff" stroke-width="1.5"/>${hc(lb(_t('Новая Зеландия'),X(171).toFixed(0),Y(-49).toFixed(0),12,'#b2321e','end'))}
   ${hc(lb(_t('экватор'),8,144,14,'#b2321e','start'))}
   ${lb(_t('Северное полушарие'),12,Y(20).toFixed(0),16,'#1f5f8f','start')}${lb(_t('Южное полушарие'),12,Y(-34).toFixed(0),16,'#8a5a14','start')}
</g>
  <rect x="0" y="6" width="600" height="290" rx="10" fill="none" stroke="#8a5a2b" stroke-width="3"/></svg>`},
 dipper:()=>{const st=[[70,170],[120,160],[165,170],[205,150],[230,190],[300,185],[300,140]];
  return `<svg class="dg" viewBox="0 0 600 330"><rect width="600" height="330" rx="10" fill="#0b1630"/>${Array.from({length:40},(_,i)=>{const r=k=>{const v=Math.sin((i*13+k)*12.9898)*43758.5453;return v-Math.floor(v)};return `<circle cx="${r(1)*600}" cy="${r(2)*230}" r="${.6+r(3)}" fill="#fff" opacity=".5"/>`}).join('')}
  <path d="M0 280H600V320A10 10 0 0 1 590 330H10A10 10 0 0 1 0 320Z" fill="#1f3a26"/><path d="M0 280H600" stroke="#9ccc7a" stroke-width="3"/>
  <path d="M${st.map(p=>p.join(' ')).join('L')}L230 190" fill="none" stroke="#9fb7e6" stroke-width="1.5" opacity=".7"/>${st.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff"/>`).join('')}
  <path d="M300 185L300 140L300 40" stroke="#f2b544" stroke-width="2.5" stroke-dasharray="7 6"/><circle cx="300" cy="32" r="8" fill="#ffe27a" stroke="#fff" stroke-width="2"/><path d="M300 192V280" stroke="#ff6a4d" stroke-width="2.5" stroke-dasharray="4 4"/><path d="M290 280h20" stroke="#ff6a4d" stroke-width="4" stroke-linecap="round"/>
  <g font-family="Nunito,sans-serif" font-weight="800">${sk(_t('Большая Медведица'),150,228,21)}${sk(_t('указатели'),320,170,19,'#f2b544','start')}${sk(_t('Полярная звезда'),318,39,21,'#ffe27a','start')}${sk(_t('≈ 5 расстояний'),312,104,18,'#f2b544','start')}${sk(_t('под Полярной звездой — север'),318,240,15,'#ffe27a','start')}${sk(_t('горизонт'),588,272,15,'#9ccc7a','end')}${sk(DL.N()+' — '+_t('север'),300,312,22,'#ff6a4d')}</g></svg>`},
 cross:()=>`<svg class="dg" viewBox="0 0 600 380"><rect width="600" height="380" rx="10" fill="#0b1630"/>${Array.from({length:40},(_,i)=>{const r=k=>{const v=Math.sin((i*17+k)*12.9898)*43758.5453;return v-Math.floor(v)};return `<circle cx="${r(1)*600}" cy="${r(2)*320}" r="${.6+r(3)}" fill="#fff" opacity=".5"/>`}).join('')}
  <path d="M0 330H600V370A10 10 0 0 1 590 380H10A10 10 0 0 1 0 370Z" fill="#1f3a26"/><path d="M0 330H600" stroke="#9ccc7a" stroke-width="3"/>
  <path d="M150 24 157 74M122 42 188 52" stroke="#9fb7e6" stroke-width="2" opacity=".7"/>
  <circle cx="150" cy="24" r="7" fill="#fff"/><circle cx="157" cy="74" r="7" fill="#fff"/><circle cx="122" cy="42" r="6" fill="#fff"/><circle cx="188" cy="52" r="6" fill="#fff"/><circle cx="172" cy="64" r="3.5" fill="#fff"/>
  <path d="M157 74 188 297" stroke="#f2b544" stroke-width="2.5" stroke-dasharray="7 6"/><path d="M188 297V330" stroke="#ff6a4d" stroke-width="2.5" stroke-dasharray="4 4"/>
  <circle cx="188" cy="297" r="7" fill="none" stroke="#ffe27a" stroke-width="2.5"/><path d="M178 330h20" stroke="#ff6a4d" stroke-width="4" stroke-linecap="round"/>
  <g font-family="Nunito,sans-serif" font-weight="800">${sk(_t('Южный Крест'),215,46,22,'#fff','start')}${sk(_t('продолжи длинную перекладину'),215,170,19,'#f2b544','start')}${sk(_t('примерно в 4,5 раза'),215,195,19,'#f2b544','start')}${sk(_t('отсюда опусти взгляд прямо вниз'),204,294,17,'#ffe27a','start')}${sk(_t('горизонт'),588,322,15,'#9ccc7a','end')}${sk(DL.S()+' — '+_t('юг'),188,362,22,'#ff6a4d')}</g></svg>`,
 signs:()=>{const R=k=>{const v=Math.sin(k*12.9898)*43758.5453;return v-Math.floor(v)};
  /* the soft "photo" style (design system: docs/DESIGN.md, "Soft photo pictures"): no outlines, muted colours, soft blotches */
  const blot=(n,x0,y0,w,h,cols,r0,r1,op,seed)=>Array.from({length:n},(_,i)=>`<circle cx="${(x0+R(i+seed)*w).toFixed(0)}" cy="${(y0+R(i+seed+50)*h).toFixed(0)}" r="${(r0+R(i+seed+90)*(r1-r0)).toFixed(0)}" fill="${cols[i%cols.length]}" opacity="${op}"/>`).join('');
  const ants=Array.from({length:9},(_,i)=>`<g transform="translate(${452+R(i)*70} ${214+R(i+30)*22}) rotate(${R(i+60)*360})"><ellipse rx="2.4" ry="1.4" fill="#2b1d12" opacity=".8"/><circle cx="3" r="1.1" fill="#2b1d12" opacity=".8"/></g>`).join('');
  const needles=Array.from({length:30},(_,i)=>{const a=-2.6+R(i+90)*2.3,r=8+R(i+120)*30;return `<path d="M${480+Math.cos(a)*r} ${232+Math.sin(a)*r*0.9}l3 1" stroke="#5e3d22" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>`}).join('');
  const moss=Array.from({length:16},(_,i)=>`<circle cx="${272+R(i+200)*12}" cy="${128+i*7}" r="${4+R(i+230)*4}" fill="${['#6f9a4a','#5e8a3c','#7fa85a'][i%3]}" opacity=".9"/>`).join('');
  const lab=(t,x,y,anchor,col)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Nunito,sans-serif" font-weight="800" font-size="16" fill="${col}" paint-order="stroke" stroke="#eef3ea" stroke-width="5" stroke-linejoin="round">${t}</text>`;
  return `<svg class="dg" viewBox="0 0 600 290"><clipPath id="sgclip"><rect width="600" height="290" rx="10"/></clipPath><g clip-path="url(#sgclip)">
  <rect width="600" height="290" fill="#c9dbd6"/>${[[60,40,34],[200,24,26],[420,30,30],[560,20,40]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#dde8e2" opacity=".7"/>`).join('')}
  <circle cx="540" cy="56" r="40" fill="#fff4c8" opacity=".55"/><circle cx="540" cy="56" r="22" fill="#f6dc8a"/>
  <rect y="232" width="600" height="58" fill="#7f9f4f"/>${blot(26,0,236,600,50,['#8aa95a','#749447','#93b064'],6,14,.6,7)}
  <ellipse cx="300" cy="238" rx="70" ry="7" fill="#2f4a22" opacity=".35"/>
  <path d="M278 238q4-60 2-128h40q-2 68 4 128z" fill="#5e3d22"/><path d="M292 230q2-50 0-110M306 232q-2-56 2-118" stroke="#4a2f1a" stroke-width="1.5" fill="none" opacity=".6"/>
  ${moss}
  ${[[262,92,40,'#3f6b2c'],[300,60,50,'#4f7d34'],[348,78,54,'#4f7d34'],[378,118,38,'#5a8a3c'],[330,120,40,'#5a8a3c'],[290,112,34,'#3f6b2c']].map(([x,y,r,c])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}
  ${[[288,46,14],[340,58,12],[366,98,10],[252,80,9],[320,104,9]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#6f9a4a" opacity=".75"/>`).join('')}
  <ellipse cx="480" cy="239" rx="58" ry="6" fill="#2f4a22" opacity=".3"/><path d="M430 238q22-60 50-62 28 2 50 62z" fill="#8a6a45"/><path d="M448 214q32-14 62 2" stroke="#6b4f33" stroke-width="2" fill="none" opacity=".6"/>${needles}${ants}
  <g fill="none" stroke="#3b2a1a" stroke-width="1.5"><path d="M150 160H262"/><path d="M424 124L410 118"/><path d="M500 172L488 196"/></g>
  ${lab(_t('мох — с севера?'),146,165,'end','#2c5a20')}
  ${lab(_t('ветки гуще с юга?'),428,130,'start','#2c5a20')}
  ${lab(_t('муравейник — с юга?'),500,166,'middle','#5b3a1c')}
  ${lab(_t('Северное полушарие'),16,30,'start','#3b2a1a')}
  <g font-family="Nunito,sans-serif" font-weight="800" font-size="20" paint-order="stroke" stroke="#3b5a2a" stroke-width="4" stroke-linejoin="round" fill="#fff"><text x="18" y="274">← ${_t('север')} (${DL.N()})</text><text x="582" y="274" text-anchor="end">${_t('юг')} (${DL.S()}) →</text></g></g></svg>`},
 trust:()=>`<div class="trust"><div><h4>${_t('Надёжно')}</h4><p>${_t('компас')}</p><p>${_t('Солнце в полдень')}</p><p>${_t('Полярная звезда, Южный Крест')}</p></div><div><h4>${_t('Ненадёжно')}</h4><p>${_t('мох на деревьях')}</p><p>${_t('муравейники')}</p><p>${_t('ветки и кора')}</p></div></div>`};
/* the painted aerial view (img/ui/aerial.webp) and a plan of the same place, both in a 240×240 box */
const AER=(x,y,sz,clip)=>`<image href="img/ui/aerial.webp" x="${x}" y="${y}" width="${sz}" height="${sz*479/480}"/>`;
const AERPLAN=(x,y,k,labels)=>{const R=i=>{const v=Math.sin(i*12.9898)*43758.5453;return v-Math.floor(v)};
 const trees=[[18,18],[48,12],[80,16],[112,14],[30,44],[62,40],[96,44],[16,74],[46,70],[106,72],[26,104],[52,110],[90,106],[20,130],[50,128]];
 const tufts=[[200,20],[226,92],[150,96],[214,146],[40,196],[100,214],[160,200],[218,212],[120,186]];
 return `<g transform="translate(${x} ${y}) scale(${k})"><rect width="240" height="240" rx="8" fill="#f4ecd2" stroke="#8a5a2b" stroke-width="${3/k}"/>
  <path d="M5 4H139L138 40 121 66V102L107 132 76 145H5Z" fill="#d6e8bb" stroke="#3b2a1a" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round"/>
  ${trees.map(([a,b])=>`<g transform="translate(${a} ${b})"><circle r="6" fill="none" stroke="#2f6b2a" stroke-width="2"/><path d="M0 6v5" stroke="#2f6b2a" stroke-width="2"/></g>`).join('')}
  <g stroke="#5d8a3a" stroke-width="1.6" stroke-linecap="round">${tufts.map(([a,b])=>`<path d="M${a-3} ${b+4}l-1.3-7M${a+3} ${b+4}l1.3-7"/>`).join('')}</g>
  <ellipse cx="180" cy="58" rx="38" ry="23" fill="#a9d4ea" stroke="#2c6fa8" stroke-width="2"/>
  <path d="M0 171C30 170 78 166 97 155S116 139 128 132S152 118 170 118S216 116 240 116" stroke="#3b2a1a" stroke-width="9" fill="none"/><path d="M0 171C30 170 78 166 97 155S116 139 128 132S152 118 170 118S216 116 240 116" stroke="#f2a64a" stroke-width="5" fill="none"/>
  <rect x="160" y="152" width="28" height="21" fill="#111"/>${labels||''}</g>`};
const SC={
 why:()=>`<svg class="dg" viewBox="0 0 600 290">${AER(10,8,250)}
  <g font-family="Nunito,sans-serif" font-weight="800" text-anchor="middle">
  <path d="M286 130h84m-16-12 16 12-16 12" stroke="#f2b544" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="328" y="104" font-size="18" fill="#f2b544">${_t('в 10 000 раз')}</text><text x="328" y="168" font-size="18" fill="#f2b544">${_t('меньше')}</text>
  ${AERPLAN(400,60,.72)}
  <text x="135" y="280" font-size="17" fill="#f3f7f0">${_t('На местности: 1 км')}</text><text x="486" y="256" font-size="17" fill="#f3f7f0">${_t('На плане: 10 см')}</text></g></svg>`,
 zeros:()=>`<svg class="dg" viewBox="0 0 600 220"><g font-family="Podkova,Georgia,serif" font-weight="800" text-anchor="middle" fill="#f3f7f0">
  <text x="300" y="50" font-size="40" fill="#f2b544">1 : 10 000</text>
  <text x="300" y="105" font-size="22">${_t('1 см на плане = 10 000 см на местности')}</text>
  <text x="300" y="160" font-size="26">100<tspan fill="#ff6a4d" text-decoration="line-through">00</tspan> ${_t('см')} = 100 ${_t('м')}</text>
  <text x="300" y="205" font-size="17" font-family="Nunito,sans-serif" fill="#b5cfb8">${_t('в 1 м — 100 см: зачеркни два нуля')}</text></g></svg>`,
 three:()=>`<div class="sc3"><div><h4>${_t('Численный')}</h4><b>1 : 10 000</b></div><div><h4>${_t('Именованный')}</h4><b>${_t('в 1 см 100 м')}</b></div><div><h4>${_t('Линейный')}</h4><svg viewBox="0 0 160 40"><path d="M10 12h140" stroke="#f3f7f0" stroke-width="10"/><path d="M56 12h47" stroke="#15291d" stroke-width="6"/><g font-family="Nunito,sans-serif" font-weight="800" font-size="10" fill="#f3f7f0" text-anchor="middle"><text x="10" y="34">0</text><text x="57" y="34">100</text><text x="103" y="34">200</text><text x="150" y="34">300 ${_t('м')}</text></g></svg></div></div>`,
 linear:()=>`<svg class="dg" viewBox="0 0 600 230"><g font-family="Nunito,sans-serif" font-weight="800" text-anchor="middle">
  <rect x="20" y="20" width="560" height="110" rx="8" fill="#f4e9cc"/><circle cx="90" cy="75" r="9" fill="#c8432a"/><circle cx="390" cy="75" r="9" fill="#c8432a"/><path d="M90 75H390" stroke="#c8432a" stroke-width="4" stroke-dasharray="10 7"/>
  <text x="90" y="110" font-size="16" fill="#3b2a1a">${_t('колодец')}</text><text x="390" y="110" font-size="16" fill="#3b2a1a">${_t('мельница')}</text>
  <path d="M90 165h300" stroke="#f3f7f0" stroke-width="14"/><path d="M190 165h100" stroke="#3b2a1a" stroke-width="10"/><path d="M90 150v30M190 150v30M290 150v30M390 150v30" stroke="#f3f7f0" stroke-width="2"/>
  <g font-size="17" fill="#f3f7f0"><text x="90" y="205">0</text><text x="190" y="205">100</text><text x="290" y="205">200</text><text x="390" y="205">300 ${_t('м')}</text></g>
  <text x="500" y="172" font-size="20" fill="#f2b544">= 300 ${_t('м')}</text></g></svg>`,
 /* two separate pictures, the same ruler scale in both: 1 cm = 45 px */
 measure:()=>{const road=d=>`<path d="${d}" stroke="#6b4423" stroke-width="11" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#e7a14a" stroke-width="6" fill="none" stroke-linejoin="round"/>`;
  const one=`<svg class="dg" viewBox="0 0 600 150"><g font-family="Nunito,sans-serif" font-weight="800" text-anchor="middle"><rect width="600" height="150" rx="10" fill="#f4e9cc"/>
   ${road('M50 52h135')}<rect x="50" y="70" width="135" height="22" fill="#f2d48a" stroke="#8a5a2b"/>
   <g stroke="#3b2a1a" stroke-width="1.6">${[0,1,2,3].map(i=>`<path d="M${50+i*45} 70v11"/>`).join('')}</g>
   <g font-size="14" fill="#3b2a1a">${[0,1,2,3].map(i=>`<text x="${50+i*45}" y="112">${i}</text>`).join('')}</g>
   <text x="117" y="135" font-size="14" fill="#6b4423">${_t('см')}</text>
   <text x="400" y="88" font-size="24" fill="#3b2a1a">3 ${_t('см')} × 100 ${_t('м')} = <tspan fill="#c8432a">300 ${_t('м')}</tspan></text></g></svg>`;
  const two=`<svg class="dg" viewBox="0 0 600 250"><g font-family="Nunito,sans-serif" font-weight="800" text-anchor="middle"><rect width="600" height="250" rx="10" fill="#f4e9cc"/>
   ${road('M50 40H230V220')}
   <text x="140" y="28" font-size="17" fill="#3b2a1a">4 ${_t('см')}</text><text x="248" y="136" font-size="17" fill="#3b2a1a" text-anchor="start">4 ${_t('см')}</text>
   <circle cx="230" cy="40" r="6" fill="#c8432a"/>
   <text x="430" y="116" font-size="24" fill="#3b2a1a">4 + 4 = 8 ${_t('см')}</text><text x="430" y="152" font-size="24" fill="#c8432a">= 800 ${_t('м')}</text></g></svg>`;
  return `<div class="dgpair">${one}${two}</div>`},
 /* the same place at two scales: the detailed plan of the painted meadow, and a district map where it is a tiny square */
 bigsmall:()=>{const fx=505,fy=132,fs=14;
  const big=AERPLAN(14,12,250/240);
  const forest=(d)=>`<path d="${d}" fill="#cfe3b0" stroke="#5d8a3a" stroke-width="1.2" stroke-dasharray="1 3"/>`;
  const town=(x,y,r,n,dx,dy)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#111"/><text x="${x+(dx||8)}" y="${y+(dy||4)}" font-family="Georgia,serif" font-style="italic" font-size="12" fill="#3b2a1a" paint-order="stroke" stroke="#f4ecd2" stroke-width="3">${n}</text>`;
  const small=`<clipPath id="bsclip"><rect x="336" y="12" width="250" height="250" rx="8"/></clipPath><g clip-path="url(#bsclip)"><rect x="336" y="12" width="250" height="250" fill="#f4ecd2"/>
   <path d="M336 222q60-10 110 6t140-4V262H336Z" fill="#a8d6ea" stroke="#2f7fb0" stroke-width="1.5"/>
   ${forest('M350 30q40-12 70 4t20 40-50 22-40-20z')}${forest('M520 150q30-10 50 10t-6 40-40 4-4-54z')}${forest('M430 120q20-10 36 2t-4 26-30 0z')}
   <path d="M420 12C410 70 440 120 424 170S440 210 436 228" stroke="#2f7fb0" stroke-width="3" fill="none"/>
   <path d="M336 160C380 150 400 140 424 142S470 124 505 140 560 120 586 110" stroke="#6b4423" stroke-width="4" fill="none"/><path d="M336 160C380 150 400 140 424 142S470 124 505 140 560 120 586 110" stroke="#e7a14a" stroke-width="2" fill="none"/>
   <path d="M424 142C426 170 450 190 470 214" stroke="#e7a14a" stroke-width="2" fill="none"/>
   ${town(372,156,5,_t('Боровое'),-6,-10)}${town(470,212,4,_t('Рыбаки'))}${town(566,66,3.5,_t('Сосновка'),-8,-8).replace('<text ','<text text-anchor="end" ')}</g>
   <rect x="${fx-1.25}" y="${fy-1.25}" width="2.5" height="2.5" fill="#c8432a"/><circle cx="${fx}" cy="${fy}" r="10" fill="none" stroke="#c8432a" stroke-width="2.5"/>
   <text x="${fx}" y="${fy-17}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="12" fill="#c8432a" paint-order="stroke" stroke="#f4ecd2" stroke-width="3">${_t('луг — здесь')}</text>
   <rect x="336" y="12" width="250" height="250" rx="8" fill="none" stroke="#8a5a2b" stroke-width="3"/>`;
  return `<svg class="dg" viewBox="0 0 600 330">${big}${small}
   <path d="M264 12L${fx-7} ${fy-7}M264 262L${fx-7} ${fy+7}" stroke="#c8432a" stroke-width="1.6" stroke-dasharray="6 5" opacity=".85"/>
   <g font-family="Nunito,sans-serif" font-weight="800" text-anchor="middle">
   <text x="139" y="290" font-size="17" fill="#f3f7f0">1 : ${nn(1000)} — ${_t('крупный')}</text><text x="139" y="314" font-size="13" fill="#b5cfb8">${_t('мало места, много подробностей')}</text>
   <text x="461" y="290" font-size="17" fill="#f3f7f0">1 : ${nn(100000)} — ${_t('мелкий')}</text><text x="461" y="314" font-size="13" fill="#b5cfb8">${_t('много места, мало подробностей')}</text></g></svg>`}};
const tiles=list=>`<div class="tgrid">${list.map(([t,n])=>`<figure>${sym(t,58)}<figcaption>${n}</figcaption></figure>`).join('')}</div>`;
const DG={
 pmg:()=>`<svg class="dg" viewBox="0 0 600 230"><g font-family="Podkova,Georgia,serif" font-weight="800" font-size="20" fill="#f3f7f0" text-anchor="middle">
  <defs><clipPath id="pmgclip"><rect width="170" height="170" rx="10"/></clipPath></defs>
  <g transform="translate(20 10)"><g clip-path="url(#pmgclip)"><rect width="170" height="170" fill="${C.meadow}"/>${tile('f',0,0,57,1)}${tile('f',57,0,57,2)}${tile('.',114,0,56,3)}${tile('s',0,57,57,4)}${tile('.',57,57,57,5)}${tile('.',114,57,56,6)}${tile('.',0,114,57,7)}${tile('o',57,114,57,8)}${tile('.',114,114,56,9)}
   <path d="M0 100H170M100 100V170" stroke="${C.roadD}" stroke-width="10"/><path d="M0 100H170M100 100V170" stroke="${C.road}" stroke-width="6"/><rect x="120" y="70" width="16" height="12" fill="#111"/><circle cx="140" cy="140" r="6" fill="#fff" stroke="${C.waterD}" stroke-width="2.5"/></g><rect width="170" height="170" rx="10" fill="none" stroke="#8a5a2b" stroke-width="3"/><text x="85" y="205">${_t('План')}</text></g>
  <g transform="translate(215 10)"><rect width="170" height="170" rx="6" fill="${C.water}" stroke="#8a5a2b" stroke-width="3"/><path d="M20 40q20-25 50-10t30 30-20 40-40 10-20-70zM105 95q25-15 45 5t-5 45-35 0-5-50z" fill="#e8d59a" stroke="${C.sandD}" stroke-width="2"/><path d="M0 57H170M0 113H170M57 0V170M113 0V170" stroke="#2f5d7a" stroke-width="1.4" opacity=".7"/><text x="85" y="205">${_t('Карта')}</text></g>
  <g transform="translate(410 10)"><circle cx="85" cy="85" r="80" fill="${C.water}" stroke="#8a5a2b" stroke-width="3"/><path d="M40 50q25-20 50 0t10 40-30 30-30-30zM110 105q20-5 30 15t-20 30-15-25z" fill="#e8d59a" stroke="${C.sandD}" stroke-width="2"/><g fill="none" stroke="#2f5d7a" stroke-width="1.4" opacity=".7"><ellipse cx="85" cy="85" rx="40" ry="80"/><path d="M85 5V165M5 85H165"/><ellipse cx="85" cy="45" rx="70" ry="8"/><ellipse cx="85" cy="125" rx="70" ry="8"/></g><text x="85" y="205">${_t('Глобус')}</text></g></g></svg>`,
 /* side view → the same place from above (as a bird sees it) → the plan with map symbols */
 top:()=>`<svg class="dg" viewBox="0 0 600 340"><defs><radialGradient id="crownG" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#8fd06e"/><stop offset=".7" stop-color="#4f8f34"/><stop offset="1" stop-color="#2f5d22"/></radialGradient></defs>
  <g font-family="Nunito,sans-serif" font-weight="800" font-size="16" fill="#f3f7f0">
  <text x="14" y="22">${_t('1. Вид сбоку')}</text><text x="14" y="190">${_t('2. Вид сверху, как видит птица')}</text><text x="340" y="22">${_t('3. На плане')}</text></g>
  <!-- 1: side view, in the soft "photo" style -->
  <clipPath id="tvc1"><rect x="10" y="32" width="280" height="128" rx="8"/></clipPath><clipPath id="tvc2"><rect x="10" y="200" width="280" height="130" rx="8"/></clipPath>
  <g clip-path="url(#tvc1)"><rect x="10" y="32" width="280" height="128" fill="#c9dbd6"/>${[[40,48,22],[250,52,26],[150,40,18]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#dde8e2" opacity=".7"/>`).join('')}
   <rect x="10" y="134" width="280" height="30" fill="#7f9f4f"/>${Array.from({length:16},(_,i)=>`<circle cx="${14+((i*53)%272)}" cy="${140+((i*29)%20)}" r="${5+(i%3)*3}" fill="${['#8aa95a','#749447','#93b064'][i%3]}" opacity=".6"/>`).join('')}
   <path d="M199 138H214L232 162H181Z" fill="#c9b48a"/><path d="M206 140v20" stroke="#b39c72" stroke-width="2" stroke-dasharray="3 5"/>
   <rect x="70" y="96" width="11" height="42" fill="#5e3d22"/><ellipse cx="78" cy="139" rx="26" ry="4" fill="#2f4a22" opacity=".35"/>
   ${[[60,92,20,'#3f6b2c'],[92,90,20,'#3f6b2c'],[75,72,24,'#4f7d34'],[62,82,16,'#4f7d34'],[90,78,16,'#4f7d34']].map(([x,y,r,c])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}${[[68,66,7],[86,74,5],[58,82,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#6f9a4a" opacity=".75"/>`).join('')}
   <rect x="168" y="98" width="74" height="40" fill="#d8c29a"/><rect x="168" y="98" width="74" height="7" fill="#3b2a1a" opacity=".18"/>
   <path d="M160 100 205 68 250 100Z" fill="#8a4b35"/><path d="M205 68 250 100H205Z" fill="#5e2f22" opacity=".35"/><rect x="226" y="70" width="9" height="16" fill="#6b3a2a"/>
   <rect x="198" y="112" width="15" height="26" fill="#5e3d22"/><rect x="176" y="108" width="14" height="12" fill="#8fb4c2"/><path d="M183 108v12M176 114h14" stroke="#d8c29a" stroke-width="1.5"/>
   <path d="M120 52q8-8 16 0q8-8 16 0" fill="none" stroke="#3b2a1a" stroke-width="3" stroke-linecap="round"/></g>
  <!-- 2: from above, the same soft "photo" style -->
  <g clip-path="url(#tvc2)"><rect x="10" y="200" width="280" height="130" fill="#7f9f4f"/>${Array.from({length:34},(_,i)=>`<circle cx="${14+((i*67)%272)}" cy="${204+((i*41)%122)}" r="${6+(i%4)*4}" fill="${['#8aa95a','#749447','#93b064'][i%3]}" opacity=".55"/>`).join('')}
   <path d="M205 272C205 290 196 300 198 334" stroke="#c9b48a" stroke-width="12" fill="none"/><path d="M205 274C205 290 196 300 198 334" stroke="#b39c72" stroke-width="2" fill="none" stroke-dasharray="3 6"/>
   <circle cx="81" cy="256" r="30" fill="#2f4a22" opacity=".45"/>${[[64,252,17,'#3f6b2c'],[88,256,17,'#3f6b2c'],[75,240,18,'#4f7d34'],[70,262,15,'#4f7d34'],[90,240,13,'#4f7d34']].map(([x,y,r,c])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}${[[70,236,7],[86,246,5],[62,252,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#6f9a4a" opacity=".75"/>`).join('')}
   <rect x="164" y="242" width="94" height="36" fill="#4b4b3a" opacity=".5"/><rect x="158" y="236" width="94" height="36" fill="#8a4b35"/><path d="M158 254h94" stroke="#5e2f22" stroke-width="3"/><rect x="158" y="254" width="94" height="18" fill="#5e2f22" opacity=".25"/><rect x="226" y="240" width="9" height="9" fill="#6b3a2a"/></g>
  <!-- 3: the plan -->
  <rect x="336" y="32" width="254" height="298" rx="8" fill="#f4ecd2" stroke="#8a5a2b" stroke-width="3"/>
  <!-- meadow: tufts of grass, the map symbol for the grass in pictures 1 and 2 -->
  <g stroke="#5d8a3a" stroke-width="2" stroke-linecap="round">${[[362,62],[430,70],[470,98],[380,112],[540,122],[362,170],[452,182],[562,204],[372,252],[432,252],[462,286],[545,232],[372,296],[566,150]].map(([x,y])=>`<path d="M${x-3} ${y+4}l-1.5-8M${x+3} ${y+4}l1.5-8"/>`).join('')}</g>
  <g transform="translate(410 168)"><circle r="16" fill="none" stroke="#2f6b2a" stroke-width="3.5"/><path d="M0 16v12" stroke="#2f6b2a" stroke-width="3.5"/><circle cy="30" r="2.5" fill="#2f6b2a"/></g>
  <rect x="480" y="150" width="48" height="26" fill="#111"/>
  <path d="M504 176C504 200 494 222 498 300" stroke="#3b2a1a" stroke-width="3" fill="none" stroke-dasharray="8 6"/>
  <g font-family="Georgia,serif" font-style="italic" font-size="16" fill="#3b2a1a" text-anchor="middle"><text x="410" y="222">${_t('дерево')}</text><text x="504" y="140">${_t('дом')}</text><text x="548" y="268">${_t('тропинка')}</text></g>
  <g transform="translate(560 76)"><path d="M0-26 8 6 0 0-8 6Z" fill="#c8432a"/><text y="-32" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="16" fill="#c8432a">${_t('С')}</text></g>
  <text x="463" y="318" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="700" font-size="13" fill="#6b4423">${_t('условные знаки вместо рисунков')}</text></svg>`,
 cost:()=>`<div class="costs">${[['=',_t('Дорога, мост'),1],['.',_t('Луг, песок'),2],['f',_t('Лес, кустарник'),3],['s',_t('Болото'),4]].map(([t,n,c])=>`<div>${sym(t,44)}<span>${n}</span><b>${'●'.repeat(c)}</b></div>`).join('')}
  <div><svg class="sym" viewBox="0 0 64 64" width="44" height="44"><rect width="64" height="64" fill="${C.meadow}"/><g fill="none" stroke="${C.contour}" stroke-width="2"><path d="M4 50q28-30 56 0"/><path d="M8 40q24-24 48 0"/><path d="M12 30q20-18 40 0"/><path d="M16 21q16-12 32 0"/></g></svg><span>${_t('Подъём или спуск: где горизонтали гуще — склон круче')}</span><b>+1…+2</b></div></div>`,
 /* the same place as a photo from above and as a plan */
 photo:()=>`<svg class="dg" viewBox="0 0 600 290">${AER(20,8,260)}
  ${AERPLAN(320,8,260/240,`<g font-family="Georgia,serif" font-style="italic" font-size="15" text-anchor="middle" paint-order="stroke" stroke="#f4ecd2" stroke-width="4"><text x="180" y="100" fill="#2c6fa8">${_t('оз. Круглое')}</text><text x="174" y="194" fill="#3b2a1a">${_t('изба')}</text><text x="80" y="94" fill="#3b2a1a">${_t('лес')}</text></g>`)}
  <g font-family="Podkova,Georgia,serif" font-weight="800" font-size="19" text-anchor="middle" fill="#f4e9cc"><text x="150" y="284">${_t('Фото сверху (аэрофотоснимок)')}</text><text x="450" y="284">${_t('План того же места')}</text></g></svg>`,
 /* four kinds of plans */
 plans:()=>{const card=(x,inner,cap)=>`<g transform="translate(${x} 10)"><rect width="138" height="170" rx="10" fill="#f4ecd2" stroke="#3b2a1a" stroke-width="2"/>${inner}<text x="69" y="204" font-family="Podkova,Georgia,serif" font-weight="800" font-size="16" fill="#f4e9cc" text-anchor="middle">${cap}</text></g>`;
  const city=`${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${12+c*42}" y="${14+r*50}" width="32" height="40" fill="${(r+c)%4===3?'#b9dba0':'#d8c3a0'}" stroke="#8a6a45"/>`).join('')).join('')}<rect x="54" y="64" width="32" height="40" fill="#e9a23b" stroke="#8a4b20"/><text x="70" y="90" font-size="16" text-anchor="middle">🏛</text>`;
  const tour=`<path d="M10 140C40 120 50 70 80 60S120 40 128 20" stroke="#c8432a" stroke-width="3" fill="none" stroke-dasharray="7 5"/>${[[30,40],[105,95],[40,95],[110,140]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="6" fill="none" stroke="#2f6b2a" stroke-width="2"/><path d="M0 6v6" stroke="#2f6b2a" stroke-width="2"/></g>`).join('')}<path d="M70 150l12-20 12 20Z" fill="#e9a23b" stroke="#3b2a1a"/><circle cx="128" cy="20" r="6" fill="#c8432a"/><g transform="translate(100 58)"><path d="M0 0C-9-12-12-17-12-22a12 12 0 0 1 24 0c0 5-3 10-12 22Z" fill="#d93b2b" stroke="#7a1a10" stroke-width="1.5"/><circle cy="-22" r="4.5" fill="#fff"/><ellipse cy="2" rx="6" ry="2" fill="#3b2a1a" opacity=".3"/></g>`;
  const phone=`<rect x="32" y="8" width="74" height="154" rx="12" fill="#26323a"/><rect x="38" y="20" width="62" height="128" rx="4" fill="#e9eef0"/><path d="M38 60H100M38 110H100M60 20V148M84 20V148" stroke="#fff" stroke-width="6"/><path d="M38 60H100M60 20V148" stroke="#f2c94c" stroke-width="3"/><circle cx="60" cy="96" r="7" fill="#2f80ed" stroke="#fff" stroke-width="2"/><path d="M84 40l6-12 6 12Z" fill="#c8432a"/>`;
  const hist=`<rect x="10" y="10" width="118" height="150" fill="#e3cf9f"/><path d="M30 40H108V130H30Z" fill="none" stroke="#6b4423" stroke-width="5"/>${[[30,40],[108,40],[30,130],[108,130]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#c9a26b" stroke="#6b4423" stroke-width="2"/>`).join('')}<path d="M10 150C50 140 90 156 128 146" stroke="#2c6fa8" stroke-width="5" fill="none"/><path d="M60 70h18v24H60Z" fill="#6b4423"/>`;
  return `<svg class="dg" viewBox="0 0 600 226">${card(6,city,_t('План города'))}${card(154,tour,_t('Туристический'))}${card(302,phone,_t('В телефоне'))}${card(450,hist,_t('Исторический'))}</svg>`},
 /* explanatory symbols: five small cards, each an example with its caption right under it; the explaining part is red */
 explain:()=>{const R='#c0392b',card=(i,inner,c)=>{const cap=c.split('|');return `<g transform="translate(${4+i*119} 6)"><rect width="112" height="218" rx="10" fill="#f4ecd2" stroke="#8a5a2b" stroke-width="2"/>${inner}<text x="56" y="182" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="14" fill="#3b2a1a">${cap[0]}</text>${cap[1]?`<text x="56" y="200" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="14" fill="#3b2a1a">${cap[1]}</text>`:''}<path d="M14 160H98" stroke="#d9c79f" stroke-width="1.5"/></g>`};
  return `<svg class="dg" viewBox="0 0 600 230">
  ${card(0,`<path d="M40 12C64 50 44 100 70 150" stroke="#4f9bd9" stroke-width="14" fill="none"/><path d="M78 58l4 34M82 92l-10-11M82 92l8-12" stroke="${R}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,_t('куда течёт|река'))}
  ${card(1,`<ellipse cx="56" cy="80" rx="46" ry="34" fill="#a9d4ea" stroke="#2c6fa8" stroke-width="2"/><text x="56" y="76" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="15" fill="${R}">${_t('оз.')}</text><text x="56" y="94" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="15" fill="${R}">${_t('Круглое')}</text>`,_t('название|озера'))}
  ${card(2,`<circle cx="40" cy="82" r="5" fill="#3b2a1a"/><text x="52" y="88" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="20" fill="${R}">32,0</text>`,_t('высота|в метрах'))}
  ${card(3,`<g transform="translate(40 76)"><circle r="14" fill="none" stroke="#2f6b2a" stroke-width="3.5"/><path d="M0 14v14" stroke="#2f6b2a" stroke-width="3.5"/></g><text x="62" y="84" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="18" fill="${R}">${_t('дуб')}</text>`,_t('порода|дерева'))}
  ${card(4,`<path d="M8 112C40 96 72 84 104 76" stroke="#3b2a1a" stroke-width="12" fill="none"/><path d="M8 112C40 96 72 84 104 76" stroke="#f2a64a" stroke-width="7" fill="none"/><text x="56" y="70" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="20" fill="${R}">${_t('6 м')}</text>`,_t('ширина|дороги'))}
  </svg>`},
 kinds:()=>`<div class="kinds"><div><h4>${_t('Площадные')}</h4>${sym('f',64)}${sym('s',64)}<p>${_t('лес, луг, болото')}</p></div><div><h4>${_t('Линейные')}</h4>${sym('=',64)}${sym('r',64)}<p>${_t('дорога, река')}</p></div><div><h4>${_t('Точечные')}</h4>${sym('well',64)}${sym('tower',64)}<p>${_t('колодец, вышка')}</p></div></div>`,
 veg:()=>tiles([['f',_t('Лиственный лес')],['c',_t('Хвойный лес')],['.',_t('Луг')],['o',_t('Кустарник')],['y',_t('Песок')],['tree',_t('Отдельное дерево')]]),
 water:()=>tiles([['r',_t('Река и стрелка течения')],['l',_t('Озеро')],['s',_t('Болото')],['well',_t('Колодец')]]),
 man:()=>tiles([['=',_t('Дорога')],['path',_t('Тропинка')],['b',_t('Мост')],['hut',_t('Дом')],['tower',_t('Вышка')]]),
 rose:n=>{const L=['N','NE','E','SE','S','SW','W','NW'];let o=`<svg class="dg" viewBox="0 0 300 300"><circle cx="150" cy="150" r="104" fill="#1e3828" stroke="#f2b544" stroke-width="3"/><g font-family="Podkova,Georgia,serif" font-weight="800" text-anchor="middle">`;
  L.forEach((k,i)=>{if(n===4&&i%2)return;const a=i*Math.PI/4,main=i%2===0,r1=main?96:56;
   o+=`<path d="M150 150L${150+r1*Math.sin(a)} ${150-r1*Math.cos(a)}" stroke="${k==='N'?'#ff6a4d':main?'#f3f7f0':'#b5cfb8'}" stroke-width="${main?6:4}" stroke-linecap="round"/>`;
   const rr=main?126:80;o+=`<text x="${150+rr*Math.sin(a)}" y="${150-rr*Math.cos(a)+(main?8:6)}" font-size="${main?24:17}" fill="${k==='N'?'#ff6a4d':main?'#f3f7f0':'#f2b544'}" paint-order="stroke" stroke="#1e3828" stroke-width="5" stroke-linejoin="round">${DL[k]()}</text>`});
  return o+`<circle cx="150" cy="150" r="9" fill="#f2b544"/></g></svg>`},
 horizon:()=>`<svg class="dg" viewBox="0 0 600 260"><rect width="600" height="120" fill="#cfe8ff" rx="8"/><rect y="120" width="600" height="140" fill="#9ccc7a" rx="8"/><path d="M0 120H600" stroke="#2f5d7a" stroke-width="2"/><text x="300" y="110" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="16" fill="#2f5d7a">${_t('линия горизонта')}</text>
  <ellipse cx="300" cy="190" rx="250" ry="52" fill="none" stroke="#3b2a1a" stroke-width="2" stroke-dasharray="6 5"/>
  <g stroke-width="5" stroke-linecap="round"><path d="M300 190V146" stroke="#c8432a"/><path d="M300 190V236" stroke="#3b2a1a"/><path d="M300 190H520" stroke="#3b2a1a"/><path d="M300 190H80" stroke="#3b2a1a"/></g>
  <g font-family="Podkova,Georgia,serif" font-weight="800" font-size="22" text-anchor="middle" fill="#3b2a1a"><text x="300" y="140" fill="#c8432a">${_t('С')}</text><text x="300" y="258">${_t('Ю')}</text><text x="545" y="197">${_t('В')}</text><text x="56" y="197">${_t('З')}</text></g>
  <g transform="translate(300 182) scale(.8)">${SPR.hero(S.av)}</g></svg>`,
 face:()=>`<svg class="dg" viewBox="0 0 400 300"><g font-family="Podkova,Georgia,serif" font-weight="800" font-size="20" text-anchor="middle" fill="#f3f7f0">
  <path d="M200 140V40" stroke="#ff6a4d" stroke-width="6" stroke-linecap="round"/><path d="M188 52 200 34l12 18" fill="none" stroke="#ff6a4d" stroke-width="6" stroke-linejoin="round"/><text x="200" y="24" fill="#ff6a4d">${_t('С — впереди')}</text>
  <path d="M230 160H340" stroke="#f3f7f0" stroke-width="5"/><text x="340" y="146">${_t('В')}</text><text x="335" y="190" font-size="15" font-family="Nunito,sans-serif">${_t('правая рука')}</text>
  <path d="M170 160H60" stroke="#f3f7f0" stroke-width="5"/><text x="60" y="146">${_t('З')}</text><text x="70" y="190" font-size="15" font-family="Nunito,sans-serif">${_t('левая рука')}</text>
  <path d="M200 190V265" stroke="#b5cfb8" stroke-width="5"/><text x="200" y="292" fill="#b5cfb8">${_t('Ю — за спиной')}</text>
  <g transform="translate(200 160)"><ellipse rx="34" ry="18" fill="#4e7a3a" stroke="#3b2a1a" stroke-width="2"/><circle cy="-4" r="15" fill="#c9a45f" stroke="#3b2a1a" stroke-width="2"/><path d="M-6-17 0-26 6-17" fill="#f2c9a0" stroke="#3b2a1a" stroke-width="1.6"/></g></g></svg>`,
 /* the whole area with a rose of the 8 directions centred on one object (the tower or the gate) */
 planRose:(ox,oy)=>{const tx=(ox+.5)*T,ty=(oy+.5)*T,vx=tx-4*T,vy=ty-3*T;let o=`<svg class="dg plan" viewBox="${vx} ${vy} ${8*T} ${6*T}"><rect x="${vx}" y="${vy}" width="${8*T}" height="${6*T}" fill="#e9dfc2"/><g class="pbase">${PLAN}</g>`;
  o+=`<g opacity=".9" font-family="Podkova,Georgia,serif" font-weight="800" text-anchor="middle">`;
  ['N','NE','E','SE','S','SW','W','NW'].forEach((k,i)=>{const a=i*Math.PI/4;o+=`<path d="M${tx} ${ty}L${tx+1100*Math.sin(a)} ${ty-1100*Math.cos(a)}" stroke="#c8432a" stroke-width="3" stroke-dasharray="10 8"/>`;
   const r=k.length>1?150:118;o+=`<text x="${tx+r*Math.sin(a)}" y="${ty-r*Math.cos(a)+10}" font-size="30" fill="#c8432a" paint-order="stroke" stroke="#fff" stroke-width="6">${DL[k]()}</text>`});
  o+=`<circle cx="${tx}" cy="${ty}" r="10" fill="#c8432a"/></g>`;
  OBJ.forEach(b=>{o+=`<g transform="translate(${(b.x+.5)*T} ${(b.y+.5)*T})">${SPR[(b.id==='gate'||b.id==='gate2'||b.id==='gate3')&&S.done[b.id]?'gateOpen':b.spr]}</g>`});
  return o+`</svg>`},
 fromTower:()=>DG.planRose(7,1),
 /* a piece of the plan with the 8 directions drawn from a point and labelled in degrees */
 planDeg:(ox,oy,crop)=>{const tx=(ox+.5)*T,ty=(oy+.5)*T,[x0,x1]=crop;let o=`<svg class="dg plan" viewBox="${x0*T} 0 ${(x1-x0)*T} ${H*T}"><g class="pbase">${PLAN}</g>${objSprites(crop)}<g font-family="Nunito,sans-serif" font-weight="800" text-anchor="middle">`;
  ['N','NE','E','SE','S','SW','W','NW'].forEach((k,i)=>{const a=i*Math.PI/4;o+=`<path d="M${tx} ${ty}L${tx+1600*Math.sin(a)} ${ty-1600*Math.cos(a)}" stroke="#c8432a" stroke-width="3" stroke-dasharray="10 8"/>`;
   const r=k.length>1?150:120;o+=`<text x="${tx+r*Math.sin(a)}" y="${ty-r*Math.cos(a)+10}" font-size="28" fill="#c8432a" paint-order="stroke" stroke="#fff" stroke-width="6">${ROT[k]}°</text>`});
  return o+`<circle cx="${tx}" cy="${ty}" r="10" fill="#c8432a"/></g></svg>`},
 /* a plain piece of the plan */
 planCrop:crop=>{const [x0,x1]=crop;return `<svg class="dg plan" viewBox="${x0*T} 0 ${(x1-x0)*T} ${H*T}"><g class="pbase">${PLAN}</g>${objSprites(crop)}</svg>`},
 /* only the dashed lines of the 8 directions, for drawing over a plan */
 roseLines:(ox,oy)=>{const tx=(ox+.5)*T,ty=(oy+.5)*T;return `<g opacity=".8" font-family="Podkova,Georgia,serif" font-weight="800" text-anchor="middle">${['N','NE','E','SE','S','SW','W','NW'].map((k,i)=>{const a=i*Math.PI/4,r=k.length>1?150:118;return `<path d="M${tx} ${ty}L${tx+1100*Math.sin(a)} ${ty-1100*Math.cos(a)}" stroke="#c8432a" stroke-width="3" stroke-dasharray="10 8"/><text x="${tx+r*Math.sin(a)}" y="${ty-r*Math.cos(a)+10}" font-size="30" fill="#c8432a" paint-order="stroke" stroke="#fff" stroke-width="6">${DL[k]()}</text>`}).join('')}<circle cx="${tx}" cy="${ty}" r="10" fill="#c8432a"/></g>`},
 fromGate:()=>DG.planRose(10,3),
 fromGate2:()=>DG.planRose(23,3,[12,25]),
 fromGate3:()=>DG.planRose(36,3,[25,38]),
 /* area 2 with objects, without the rose: for measuring tasks */
 area2:marks=>{let o=`<svg class="dg plan" viewBox="${12*T} 0 ${13*T} ${H*T}">${PLAN}`;OBJ.forEach(b=>{if(b.x>=12)o+=`<g transform="translate(${(b.x+.5)*T} ${(b.y+.5)*T})">${SPR[b.id==='gate2'&&S.done.gate2?'gateOpen':b.spr]}</g>`});
  (marks||[]).forEach(([x,y,t])=>{const cx=(x+.5)*T,cy=(y+.5)*T,w=t.length*13+28;o+=`<circle cx="${cx}" cy="${cy}" r="44" fill="none" stroke="#c8432a" stroke-width="6"/><g transform="translate(${cx} ${cy-62})"><rect x="${-w/2}" y="-22" width="${w}" height="34" rx="10" fill="#c8432a"/><text y="3" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="22" fill="#fff">${t}</text></g>`});
  return o+`</svg>`}
};
let PLAN='';
/* answers about the plan are computed from the real positions, so the questions always match the map */
const SIDE_CAMP_FROM_TOWER=side(7,1,3,6),SIDE_GATE_FROM_TOWER=side(7,1,10,3),SIDE_TOWER_FROM_GATE=side(10,3,7,1),SIDE_LAKE_FROM_TOWER=side(7,1,9,5);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const dirOpts=right=>{const ring=['N','NE','E','SE','S','SW','W','NW'],i=ring.indexOf(right);return [right,ring[(i+4)%8],ring[(i+2)%8],ring[(i+6)%8]].map(k=>cap(DN[k]()))};
