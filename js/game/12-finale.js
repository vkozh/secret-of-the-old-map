/* «Тайна старого плана» — Orienteering, the finale (torn map puzzle and the treasure map walk), the surveyor's ruler.
   Part of the game code in js/game/, loaded in order by index.html; all parts share one scope. */
/* ───────── orienteering: a lesson about orienteering maps, then a race on Mole's Hills counted in steps ───────── */
const ORI={
 colours:()=>{const sw=[['#ffffff',_t('лес, где легко бежать')],['#ffdd73',_t('открытое место')],['#8fd46f',_t('густой лес, кусты')],['#4fb0e6',_t('вода')],['#c0752e',_t('рельеф')],['#222222',_t('камни, тропы, дома')],['#b23fb5',_t('дистанция')]];
  return `<div class="oricol">${sw.map(([c,t])=>`<div><i style="background:${c}"></i><span>${t}</span></div>`).join('')}</div>`},
 course:()=>{const P=[[70,200],[200,80],[380,150],[520,70],[540,210]];
  return `<svg class="dg" viewBox="0 0 600 270"><rect x="6" y="6" width="588" height="258" rx="10" fill="#fff"/>
  <path d="M40 240C120 200 160 150 240 140S380 120 460 160 560 190 590 180" fill="#ffdd73" opacity=".55"/><ellipse cx="300" cy="200" rx="70" ry="30" fill="#8fd46f"/><ellipse cx="460" cy="110" rx="60" ry="34" fill="none" stroke="#c0752e" stroke-width="2"/><ellipse cx="460" cy="110" rx="34" ry="18" fill="none" stroke="#c0752e" stroke-width="2"/><path d="M100 30q30 40 10 90" stroke="#4fb0e6" stroke-width="5" fill="none"/>
  ${ORI.draw(P,14,'#b23fb5')}
  ${lb(_t('старт'),P[0][0],P[0][1]+40,14,'#b23fb5')}${lb(_t('финиш'),P[4][0],P[4][1]+38,14,'#b23fb5')}</svg>`},
 /* the course symbols: triangle, numbered circles, joining lines, double circle */
 draw:(P,r,col)=>{let o='';const n=P.length;for(let i=0;i<n-1;i++){const [a,b]=[P[i],P[i+1]],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,s0=r+3,s1=r+3+(i===n-2?5:0);o+=`<path d="M${a[0]+ux*s0} ${a[1]+uy*s0}L${b[0]-ux*s1} ${b[1]-uy*s1}" stroke="${col}" stroke-width="${r/5}"/>`}
  P.forEach(([x,y],i)=>{if(i===0)o+=`<path d="M${x} ${y-r*1.15}L${x+r} ${y+r*.6}H${x-r}Z" fill="none" stroke="${col}" stroke-width="${r/5}"/>`;
   else if(i===n-1)o+=`<circle cx="${x}" cy="${y}" r="${r*.8}" fill="none" stroke="${col}" stroke-width="${r/5}"/><circle cx="${x}" cy="${y}" r="${r*1.25}" fill="none" stroke="${col}" stroke-width="${r/5}"/>`;
   else o+=`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="${r/5}"/><text x="${x+r*1.1}" y="${y-r*.9}" font-family="Nunito,sans-serif" font-weight="800" font-size="${r*1.3}" fill="${col}" paint-order="stroke" stroke="#fff" stroke-width="${r/4}">${i}</text>`});return o}};
/* fewest steps between two tiles (8 directions), over tiles one can walk on */
const stepsBetween=(a,b)=>{const key=(x,y)=>y*W+x,seenB=new Set([key(...a)]);let q=[[...a,0]];while(q.length){const [x,y,d]=q.shift();if(x===b[0]&&y===b[1])return d;
 for(const [,dx,dy] of DIRS){const nx=x+dx,ny=y+dy;if(nx<52||nx>65||blocked(nx,ny)||seenB.has(key(nx,ny)))continue;seenB.add(key(nx,ny));q.push([nx,ny,d+1])}}return 99};
/* least energy between two tiles on Mole's Hills: terrain and slope count, so a good runner goes round a steep hill */
const costBetween=(a,b)=>{const key=(x,y)=>y*W+x,dist=new Map([[key(...a),0]]),open=[[0,...a]],done=new Set();
 while(open.length){open.sort((p,q)=>p[0]-q[0]);const [c,x,y]=open.shift(),k=key(x,y);if(done.has(k))continue;done.add(k);if(x===b[0]&&y===b[1])return c;
  for(const [,dx,dy] of DIRS){const nx=x+dx,ny=y+dy;if(nx<52||nx>65||blocked(nx,ny))continue;const sc=stepCost(x,y,nx,ny);if(!sc)continue;const nc=c+sc.c;if(nc<(dist.get(key(nx,ny))??1e9)){dist.set(key(nx,ny),nc);open.push([nc,nx,ny])}}}return 99};
/* a new course: start and finish at the lighthouse, three controls 3–6 steps apart, on Mole's Hills */
const newCourse=()=>{const cand=[];for(let y=0;y<9;y++)for(let x=52;x<66;x++){if(blocked(x,y)||objAt(x,y)||'~ry'.includes(at(x,y)))continue;cand.push([x,y])}
 const st=[64,7];for(let tries=0;tries<400;tries++){const c=[st];let ok=true;for(let i=0;i<3;i++){const prev=c[c.length-1],opts=cand.filter(p=>{const d=stepsBetween(prev,p);return d>=3&&d<=6&&!c.some(q=>q[0]===p[0]&&q[1]===p[1])});if(!opts.length){ok=false;break}c.push(opts[Math.floor(Math.random()*opts.length)])}
  if(!ok)continue;const back=stepsBetween(c[3],st);if(back<2||back>6)continue;
  /* one control up on the hill, and not all three in one row */
  if(!c.slice(1).some(p=>th(p[0],p[1])>15)||new Set(c.slice(1).map(p=>p[1])).size<2)continue;
  /* the lines of the course must not cross each other */
  const X2=(a,b,c2,d)=>{const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return o(a,b,c2)*o(a,b,d)<0&&o(c2,d,a)*o(c2,d,b)<0};
  const f=[...c,st];let cross=false;for(let i=0;i<4;i++)for(let j=i+2;j<4;j++)if(!(i===0&&j===3)&&X2(f[i],f[i+1],f[j],f[j+1]))cross=true;if(cross)continue;c.push(st);let best=0;for(let i=0;i<c.length-1;i++)best+=costBetween(c[i],c[i+1]);return {pts:c,best}}
 const f=[st,[61,5],[58,2],[56,5],st];let best=0;for(let i=0;i<4;i++)best+=costBetween(f[i],f[i+1]);return {pts:f,best}};
const raceStart=()=>{if(S.x!==64||S.y!==7){toast(_t('Забег начинается у маяка. Иди к старту — там треугольник.'));return}
 const c=newCourse();S.race={pts:c.pts,best:c.best,i:1,steps:0};for(let y=0;y<9;y++)for(let x=52;x<66;x++)seen.add(x+','+y);S.seen=[...seen];save();drawObjs();ringDraw();idle();SND.play('open');omTrack('race/start');
 toast(F(_t('Старт! Найди КП 1, 2, 3 по порядку и вернись на финиш. Самый удачный путь стоит {0} сил.'),c.best))};
const raceStop=()=>{S.race=null;save();drawObjs();idle()};
const raceCheck=()=>{const r=S.race;if(!r)return false;const p=r.pts[r.i];if(!p||S.x!==p[0]||S.y!==p[1])return false;
 const last=r.i===r.pts.length-1;if(!last){SND.play('pick');toast(F(_t('✓ КП {0}! Потрачено сил: {1}.'),r.i,r.cost||0));r.i++;save();drawObjs();idle();return false}
 /* the finish: a medal for steps */
 const spent=r.cost||0,extra=spent-r.best,medal=extra<=0?'gold':extra<=3?'silver':'bronze',name={gold:_t('Золото'),silver:_t('Серебро'),bronze:_t('Бронза')}[medal],ico={gold:'🥇',silver:'🥈',bronze:'🥉'}[medal];
 S.medals=S.medals||{gold:0,silver:0,bronze:0};S.medals[medal]++;const best=r.best;S.race=null;save();drawObjs();SND.play('fanfare');omTrack('race/'+medal);
 modal(`<div class="reward"><div class="medal">${ico}</div><h2>${F(_t('Финиш! {0}'),name)}</h2><p>${F(_t('Твой путь стоил {0} сил. Самый удачный — {1}.'),spent,best)} ${extra<=0?_t('Лучше не бывает!'):F(_t('Можно было потратить на {0} меньше.'),extra)}</p>
  <p class="tip">${F(_t('Медали: 🥇 {0} · 🥈 {1} · 🥉 {2}'),S.medals.gold,S.medals.silver,S.medals.bronze)}</p>
  <div class="mbtns"><button class="btn ghost" id="mok">${_t('Хватит')}</button><button class="btn" id="ragain">🏃 ${_t('Новый забег')}</button></div></div>`,()=>idle());
 const a=$('#ragain');if(a)a.onclick=()=>{$('#modal').hidden=true;$('#modal').innerHTML='';raceStart()};return true};
/* ───────── the finale: the five pieces make the whole old plan; its riddle is in azimuths ───────── */
const RIDDLE=()=>_t('Пять найденных кусков — это карта острова клада, с параллелями и меридианами. Где зарыт клад, скажут только координаты!');
/* finale, step 1: the five found pieces are strips of the Treasure Island map; the child lays them from west to east by the longitude labels */
/* the map is torn into 5 squarish pieces: one torn line across (between 34° and 33° N),
   then 3 pieces above it and 2 below; neighbouring pieces share exactly the same torn line */
let TORN0=null;const tornMap=()=>TORN0||(TORN0=(()=>{const vb=exVB(),L=vb[0],Tp=vb[1],Rt=vb[0]+vb[2],B=vb[1]+vb[3],Y=3*T,XT=[3*T,6*T],XB=[4*T],J=[...XT,...XB];
 const nz=(t,a)=>Math.sin(t*.11+a)*6+Math.sin(t*.29+a*2.3)*4+Math.sin(t*.83+a*.7)*2.5;
 const tp=(v,ends)=>Math.min(1,...ends.map(e=>Math.abs(v-e)/26));
 const V=(X,y0,y1)=>{const p=[];for(let y=y0;y<y1;y+=14)p.push([X+nz(y,X/50)*tp(y,[Y]),y]);p.push([X+nz(y1,X/50)*tp(y1,[Y]),y1]);return p};
 const xs=[];for(let x=L;x<Rt;x+=14)xs.push(x);J.forEach(x=>xs.push(x));xs.push(Rt);xs.sort((a,b)=>a-b);
 const H=(x0,x1)=>xs.filter(x=>x>=x0&&x<=x1).map(x=>[x,Y+nz(x,1.7)*tp(x,J)]);
 const rv=a=>a.slice().reverse();
 const P=[
  [[L,Tp],...V(XT[0],Tp,Y),...rv(H(L,XT[0]))],
  [...V(XT[1],Tp,Y),...rv(H(XT[0],XT[1])),...rv(V(XT[0],Tp,Y))],
  [[Rt,Tp],[Rt,Y],...rv(H(XT[1],Rt)),...rv(V(XT[1],Tp,Y))],
  [...H(L,XB[0]),...V(XB[0],Y,B),[L,B]],
  [...H(XB[0],Rt),[Rt,B],...rv(V(XB[0],Y,B))]];
 /* outer corners missing above are added here so every polygon is closed along the map edge */
 P[0].unshift([L,Y]);P[1].unshift([XT[0],Tp]);P[2].unshift([XT[1],Tp]);P[3].unshift([L,Y]);
 const box=p=>{const x=p.map(v=>v[0]),y=p.map(v=>v[1]),x0=Math.min(...x)-4,y0=Math.min(...y)-4;return [x0,y0,Math.max(...x)+4-x0,Math.max(...y)+4-y0]};
 const lab=[[36,34,140,142],[36,34,143,145],[36,34,146,148],[33,30,140,143],[33,30,144,148]];
 return {P:P.map(p=>p.map(v=>v.map(n=>n.toFixed(1)).join(',')).join(' ')),B:P.map(box),lab,vb}})());
const finale=()=>{let tray=[0,1,2,3,4],seed=Date.now()%997+1;tray=shuffle(tray,seed).map(o=>o.v);const put=new Set();let sel=-1;SND.play('open');omTrack('finale/puzzle');
 const TORN=tornMap(),vb=TORN.vb,poly=n=>TORN.P[n];
 const piece=n=>`<g clip-path="url(#tp${n})"><use href="#exfull"/><polygon points="${poly(n)}" fill="none" stroke="#fbf3dc" stroke-width="7"/><polygon points="${poly(n)}" fill="none" stroke="#c9b58c" stroke-width="2" stroke-dasharray="3 4"/></g>`;
 const pv=n=>{const b=TORN.B[n];return `<svg class="pzp" viewBox="${b.join(' ')}" style="aspect-ratio:${b[2]}/${b[3]}">${piece(n)}</svg>`};
 const row=()=>`<svg class="pzrow" viewBox="${vb.join(' ')}">${[0,1,2,3,4].map(k=>put.has(k)?piece(k):`<polygon class="pzslot" data-k="${k}" points="${poly(k)}" fill="#3f2f1b" stroke="#3f2f1b" stroke-width="1"/>`).join('')}</svg>`;
 modal(`<div class="reward fin pzwrap"><svg width="0" height="0" style="position:absolute"><defs><g id="exfull">${exMap(false,true)}</g>${[0,1,2,3,4].map(n=>`<clipPath id="tp${n}"><polygon points="${poly(n)}"/></clipPath>`).join('')}</defs></svg>
  <h2>${_t('Собери карту из найденных кусков!')}</h2>
  <p class="tip">${_t('Пять кусков, которые хранили жители острова, — это разорванная карта острова клада. Перетащи каждый кусок на его место.')}</p>
  <div id="pzbox">${row()}</div><p class="exfb" id="pzfb"></p>
  <div class="pztray" id="pztray">${tray.map(n=>`<button type="button" class="pzc" data-n="${n}" style="--w:${TORN.B[n][2]}" aria-label="${_t('Кусок карты')}">${pv(n)}</button>`).join('')}</div></div>`,null,'wide');
 /* placing: drag a piece onto the board, or tap a piece and then tap its place */
 const tryPlace=(n,k)=>{const f=$('#pzfb'),card=$(`#pztray .pzc[data-n="${n}"]`);
   if(k===n){put.add(k);SND.play('pick');if(card)card.remove();sel=-1;bindRow();f.className='exfb ok';f.textContent=put.size<5?_t('Подходит!'):_t('Карта острова клада собрана!');
    if(put.size===5){S.riddle=true;save();SND.play('fanfare');omTrack('finale/map');f.textContent='';
     $('#pztray').innerHTML=`<p class="exfb ok">${_t('Карта острова клада собрана! На обороте — запись:')}</p><div class="riddle pzdone"><img src="img/objects/note.webp" alt=""><p>${exNote()}</p></div><div class="mbtns"><button type="button" class="btn" id="pznext">${_t('Дальше')} →</button></div>`;
     $('#pznext').onclick=()=>{SND.play('open');examOpen()}}}
   else{SND.play('bad');if(card){card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake')}f.className='exfb bad';f.textContent=_t('Не подходит.')}};
 const bindRow=()=>{$('#pzbox').innerHTML=row();$$('#pzbox .pzslot').forEach(el=>el.onclick=()=>{if(sel>=0)tryPlace(sel,+el.dataset.k)})};
 const slotAt=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&e.closest?e.closest('.pzslot'):null};
 $$('#pztray .pzc').forEach(el=>{let st=null,gh=null,over=null;
  el.onpointerdown=e=>{if(e.button>0)return;st={x:e.clientX,y:e.clientY};try{el.setPointerCapture(e.pointerId)}catch(_){}};
  el.onpointermove=e=>{if(!st)return;if(!gh){if(Math.hypot(e.clientX-st.x,e.clientY-st.y)<8)return;const r=el.getBoundingClientRect();
     gh=el.cloneNode(true);gh.classList.add('pzghost');gh.classList.remove('sel','shake');gh.style.width=r.width+'px';document.body.appendChild(gh);el.classList.add('lift');SND.play('step');st.dx=r.width/2;st.dy=r.height/2}
    gh.style.left=(e.clientX-st.dx)+'px';gh.style.top=(e.clientY-st.dy)+'px';
    const sl=slotAt(e.clientX,e.clientY);if(sl!==over){if(over)over.classList.remove('over');over=sl;if(over)over.classList.add('over')}};
  el.onpointerup=e=>{if(!st)return;const n=+el.dataset.n;
    if(gh){gh.remove();gh=null;el.classList.remove('lift');if(over)over.classList.remove('over');const sl=slotAt(e.clientX,e.clientY);over=null;if(sl)tryPlace(n,+sl.dataset.k)}
    else{sel=n;$$('#pztray .pzc').forEach(c=>c.classList.toggle('sel',c===el));$('#pzfb').textContent='';SND.play('step')}
    st=null};
  el.onpointercancel=()=>{if(gh){gh.remove();gh=null;el.classList.remove('lift')}if(over){over.classList.remove('over');over=null}st=null}});
 bindRow()};
const digBind=()=>{const b=$('#dig');if(b)b.onclick=()=>examOpen()};
/* ───────── the final exam: Treasure Island, a new map drawn like the island plan, with a degree grid;
   the hero walks there tile by tile: every tile is one degree, and the coordinates of the hero are shown all the time ───────── */
const EXG=['~~~yy~~~~','~yccf.y~~','~yc..l.y~','y.o.ss.f~','y....off y'.replace(' ',''),'~y.f...y~','~~yyy~y~~'];
const EXO={lon0:140,lat0:36},exLL=(c,r)=>[EXO.lat0-r,EXO.lon0+c];
/* the treasure: the lighthouse of the note stood at 32° N 141° E; the route from it ends here */
const EXGOLD={lat:31,lon:145};
let EX=null;
const exVB=()=>[-64,-58,9*T+84,7*T+68];
/* map signs on the treasure map: the hill as contour lines with its height, the dug spot as a red cross */
const EXS={
 hill:`<path d="M75.7 0.0 75.2 14.2 66.8 26.9 52.6 35.8 36.1 40.4 20.3 42.5 5.3 44.0 -10.7 45.3 -28.5 44.3 -45.8 38.7 -58.7 28.0 -64.0 14.1 -62.0 0.0 -55.6 -12.4 -47.5 -23.1 -38.5 -33.2 -27.1 -42.5 -12.2 -49.3 5.3 -51.6 22.6 -48.9 37.5 -42.2 49.8 -33.7 60.5 -24.2 69.8 -13.1Z" fill="none" stroke="#8a5a2b" stroke-width="3.2" stroke-linejoin="round"/><path d="M57.2 0.0 55.0 10.4 47.6 19.1 37.3 25.3 26.3 29.4 15.6 32.8 4.0 36.0 -9.4 37.9 -23.6 36.4 -35.9 30.3 -43.4 20.8 -45.1 10.0 -43.0 0.0 -39.3 -8.8 -35.3 -17.3 -29.9 -25.8 -21.5 -33.5 -9.6 -38.6 4.0 -39.8 17.1 -37.2 28.5 -32.2 38.3 -26.1 47.1 -18.9 54.0 -10.2Z" fill="none" stroke="#8a5a2b" stroke-width="2.2" stroke-linejoin="round"/><path d="M39.3 0.0 37.2 7.1 32.1 13.0 25.6 17.6 18.7 21.3 11.4 24.7 2.8 27.6 -7.1 28.6 -16.9 26.3 -24.4 21.0 -28.3 13.8 -29.0 6.6 -28.2 0.0 -27.2 -6.2 -25.6 -12.7 -22.2 -19.3 -15.9 -25.0 -7.0 -28.2 2.8 -28.3 11.9 -26.1 19.8 -22.7 26.8 -18.5 33.1 -13.5 37.7 -7.2Z" fill="none" stroke="#8a5a2b" stroke-width="2.2" stroke-linejoin="round"/><path d="M22.1 0.0 20.8 4.1 18.1 7.6 14.9 10.6 11.2 13.3 6.9 15.8 1.6 17.3 -4.1 17.2 -9.3 15.0 -12.8 11.5 -14.5 7.5 -15.3 3.6 -16.0 0.0 -16.5 -3.9 -16.1 -8.2 -13.8 -12.3 -9.5 -15.4 -4.0 -16.6 1.6 -16.2 6.6 -14.8 11.0 -13.0 15.2 -10.9 18.9 -8.0 21.4 -4.3Z" fill="none" stroke="#8a5a2b" stroke-width="2.2" stroke-linejoin="round"/><circle cx="3" cy="0" r="3.5" fill="#5b3a1c"/><text x="9" y="-6" font-family="Nunito,sans-serif" font-weight="800" font-size="17" fill="#5b3a1c">212</text>`,
 dug:`<path d="M-14-14 14 14M14-14-14 14" stroke="#c8432a" stroke-width="6" stroke-linecap="round"/>`};
const exMap=(hero=true,bare=false)=>{const t=T,cols=9,rows=7;let o='';
 EXG.forEach((row,r)=>[...row].forEach((ch,c)=>o+=ART.tile(ch,c*t,r*t,t,r*11+c+7)));
 const at=(lo,la,svg)=>`<g transform="translate(${(lo-140+.5)*t} ${(36-la+.5)*t})">${svg}</g>`;
 o+=at(147,32,EXS.hill);
 if(S.treasure)o+=at(EXGOLD.lon,EXGOLD.lat,EXS.dug);
 let g='';for(let c=0;c<cols;c++){const x=(c+.5)*t;g+=`<path d="M${x} 0V${rows*t}" stroke="#1f4f73" stroke-width="1.3" opacity=".75" stroke-dasharray="6 5"/><text x="${x}" y="-10" text-anchor="middle">${140+c}°</text>`}
 for(let r=0;r<rows;r++){const y=(r+.5)*t;g+=`<path d="M0 ${y}H${cols*t}" stroke="#1f4f73" stroke-width="1.3" opacity=".75" stroke-dasharray="6 5"/><text x="-10" y="${y+7}" text-anchor="end">${36-r}°</text>`}
 const in_=`
  <g>${o}</g><g font-family="Nunito,sans-serif" font-weight="800" font-size="24" fill="#1f4f73">${g}</g>
  <text x="${cols*t/2}" y="-38" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="17" fill="#1f4f73">${_t('долгота — восточная (в. д.)')}</text>
  <text transform="translate(-50 ${rows*t/2}) rotate(-90)" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="17" fill="#1f4f73">${_t('широта — северная (с. ш.)')}</text>
  ${hero?`<g transform="translate(${(EX.c+.5)*t} ${(EX.r+.5)*t})">${SPR.hero(S.av,EX.f)}</g>`:''}
  <g transform="translate(${cols*t-26} ${rows*t-40})"><path d="M0-24 8 4 0-1-8 4Z" fill="#c8432a"/><text y="-30" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="20" fill="#c8432a">${DL.N()}</text></g>`;
 return bare?`<rect x="${exVB()[0]}" y="${exVB()[1]}" width="${exVB()[2]}" height="${exVB()[3]}" fill="#d6eaf2"/>`+in_:`<svg class="exmap" id="exmap" viewBox="${exVB().join(' ')}" role="img" aria-label="${_t('Карта острова клада')}">${in_}</svg>`};
const examOpen=()=>{EX=EX&&!S.treasure?EX:{c:2,r:6,f:'N'};examShow()};
const exNote=()=>_t('«Мой старый маяк давно разрушен, и на карте его нет. Но я помню: он стоял на той же параллели, что и вершина холма, на 6° западнее неё. От маяка пройди 2 шага по азимуту 45°, 1 шаг по азимуту 90°, 1 шаг по азимуту 0°, 2 шага по азимуту 90° и 3 шага по азимуту 180°. Последний шаг сделай по обратному азимуту к 45°. Там и копай». — Капитан Борода');
/* the compass of the last challenge: set an azimuth (steps of 45°), choose how many steps, and go; a step is one tile, 1° */
let exRot=null,exBusy=false;
const EXD={0:[0,-1],45:[1,-1],90:[1,0],135:[1,1],180:[0,1],225:[-1,1],270:[-1,0],315:[-1,-1]};
const exComp=()=>{const a=EX.az??0,n=EX.n||1;if(exRot===null)exRot=a;
 return `<div class="excp"><svg viewBox="0 0 160 160" class="fcdial exdial" aria-hidden="true"><circle cx="80" cy="80" r="76" fill="#c99a5b" stroke="#3b2a1a" stroke-width="3"/><g class="fcrot" style="transform:rotate(${-exRot}deg)"><circle cx="80" cy="80" r="66" fill="#fbf6e6"/>${[0,45,90,135,180,225,270,315].map(d=>`<text x="80" y="31" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="12" fill="${d?'#3b2a1a':'#c8432a'}" transform="rotate(${d} 80 80)">${d}</text>`).join('')}${Array.from({length:36},(_,i)=>`<path d="M80 14v${i%9?5:9}" stroke="#3b2a1a" stroke-width="${i%9?1:2}" transform="rotate(${i*10} 80 80)"/>`).join('')}</g>
  <path d="M80 6v24" stroke="#2c6fa8" stroke-width="4" stroke-linecap="round"/><path d="M80 2l-7 10h14z" fill="#2c6fa8"/><g class="fcrot" style="transform:rotate(${-exRot}deg)"><path d="M80 44 86 80H74Z" fill="#c8432a"/><path d="M80 116 86 80H74Z" fill="#3b2a1a"/></g><circle cx="80" cy="80" r="5" fill="#f2b544" stroke="#3b2a1a"/></svg>
  <div class="fcset"><div class="fcaz"><button type="button" class="btn sm ghost" id="exl" aria-label="−45°">⟲</button><b id="exaz">${a}°</b><button type="button" class="btn sm ghost" id="exr" aria-label="+45°">⟳</button></div>
   <div class="fcst" role="group" aria-label="${_t('Сколько шагов')}"><span>${_t('Шагов:')}</span>${[1,2,3,4,5].map(v=>`<button type="button" class="btn sm ${v===n?'':'ghost'}" data-n="${v}">${v}</button>`).join('')}</div>
   <button type="button" class="btn" id="exgo">${F(_t('Идти: {0}° × {1}'),a,n)}</button>
   <button type="button" class="btn gold2" id="exdig">⛏ ${_t('Копать здесь')}</button></div></div>`};
const examShow=()=>{exRot=null;exBusy=false;
 modal(`<div class="exam"><h2>${_t('Последнее испытание: карта острова клада')}</h2>
  <div class="riddle exnote"><img src="img/objects/note.webp" alt=""><p>${exNote()}</p></div>
  <div class="exbody"><div class="exwrap" id="exwrap"></div><div id="excomp">${exComp()}</div></div>
  <p class="exfb" id="exfb"></p>
  <p class="tip exhow">${_t('Поверни компас на нужный азимут, выбери число шагов и нажми «Идти». Один шаг — одна клетка. Можно и просто нажать на соседнюю клетку.')}</p>
  <div class="mbtns"><button class="btn ghost" id="mok">${_t('Позже')}</button></div></div>`,()=>{exBusy=false;idle()},'wide exwide');
 
 const draw=()=>{const w=$('#exwrap');if(!w)return;w.innerHTML=exMap();
  const svg=$('#exmap');svg.onclick=e=>{if(exBusy)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const v=p.matrixTransform(svg.getScreenCTM().inverse()),c=Math.floor(v.x/T),r=Math.floor(v.y/T);
   const dc=c-EX.c,dr=r-EX.r;if(!dc&&!dr||Math.abs(dc)>1||Math.abs(dr)>1)return;const az=+Object.keys(EXD).find(k=>EXD[k][0]===dc&&EXD[k][1]===dr);walk(az,1)}};
 /* one step; false when the way is blocked */
 const step=az=>{const [dc,dr]=EXD[az],c=EX.c+dc,r=EX.r+dr,ch=(EXG[r]||'')[c];EX.f=dc>0?'E':dc<0?'W':dr<0?'N':'S';
  if(!ch||ch==='~'||ch==='l'){SND.play('bad');draw();examFb(ch==='l'?_t('Там озеро — дальше не пройти.'):_t('Там море — дальше не пройти.'),false);return false}
  EX.c=c;EX.r=r;SND.play('step');draw();
  return true};
 const walk=(az,n)=>{if(exBusy)return;exBusy=true;examFb('',true);let k=0;const t=()=>{if(!$('#exwrap')){exBusy=false;return}if(k<n&&step(az)){k++;if(k<n){setTimeout(t,260);return}}exBusy=false};t()};
 const comp=()=>{$('#excomp').innerHTML=exComp();
  const set=v=>{const cur=EX.az??0;EX.az=((v%360)+360)%360;exRot=(exRot??cur)+(v-cur);$$('#excomp .fcrot').forEach(g=>g.style.transform=`rotate(${-exRot}deg)`);$('#exaz').textContent=EX.az+'°';$('#exgo').textContent=F(_t('Идти: {0}° × {1}'),EX.az,EX.n||1);SND.play('tick')};
  $('#exl').onclick=()=>set((EX.az??0)-45);$('#exr').onclick=()=>set((EX.az??0)+45);
  {const d=$('#excomp .exdial');d.onclick=e=>{const r=d.getBoundingClientRect();set((EX.az??0)+(e.clientX<r.left+r.width/2?-45:45))}}
  $$('#excomp .fcst button').forEach(x=>x.onclick=()=>{EX.n=+x.dataset.n;const keep=exRot;comp();exRot=keep});
  $('#exgo').onclick=()=>walk(EX.az??0,EX.n||1);
  const dg=$('#exdig');if(dg)dg.onclick=()=>{if(exBusy)return;const [la3,lo3]=exLL(EX.c,EX.r);
   if(la3===EXGOLD.lat&&lo3===EXGOLD.lon){S.treasure=true;S.areas=S.areas||{};save();omTrack('finale/treasure/day-'+S.day);omTrack('finale/misses-'+Math.min(EX.miss||0,10));SND.play('fanfare');treasureScene()}
   else{EX.miss=(EX.miss||0)+1;SND.play('bad');examFb(_t('Здесь только земля и корни.'),false)}}};
 draw();comp()};
const examFb=(t,ok)=>{const f=$('#exfb');if(!f)return;f.className='exfb '+(ok?'ok':'bad');f.innerHTML=t};
const treasureScene=()=>{modal(`<div class="reward"><div class="finpic"><img src="img/ui/finale2.webp" alt=""></div><h2>${F(_t('Клад найден, {0}!'),heroName())}</h2>
  <p>${_t('В сундуке — золотые монеты Капитана Бороды, старинная подзорная труба и записка: «Тому, кто умеет читать план, весь мир — открытая книга».')}</p>
  <button class="btn" id="mok">${_t('Получить грамоту')}</button></div>`,()=>setTimeout(certificate,200));/* a tap outside must not lose this moment */$('#modal').onclick=null};
const certificate=()=>{const girl=S.av===0,d=new Date(),stars=[1,2,3,4,5].map(a=>{const st=areaStars(a);return 1+(st.exp?1:0)+(st.path?1:0)});
 const T5=THEMES.map((t,i)=>`<li><b>${t.n()}</b> <span class="cst">${'★'.repeat(stars[i])}${'☆'.repeat(3-stars[i])}</span></li>`).join('');
 modal(`<div class="certwrap"><div class="cert"><img src="img/ui/certificate.jpg" alt="" class="certbg"><div class="certin">
  <h2>${_t('Грамота следопыта')}</h2><p class="cfor">${_t('выдана')}</p><p class="cname">${heroName()}</p><p class="crank">${rankPlaque(null,30)} ${rankName()}</p>
  <p>${girl?_t('Она прошла весь остров по старому плану, научилась читать план и карту и нашла клад Капитана Бороды.'):_t('Он прошёл весь остров по старому плану, научился читать план и карту и нашёл клад Капитана Бороды.')}</p>
  <ul class="cthemes">${T5}</ul>
  <p class="cmeta">${F(_t('Печатей: {0} из {1} · пройдено {2} · дней в пути: {3}'),S.stamps.length,STAMPS.length,metres(S.dist),S.day)}</p>
  <p class="csign">${_t('Капитан Борода и друзья')} · ${d.toLocaleDateString(LANG==='en'?'en-GB':'ru-RU')}</p></div></div>
  ${S.stamps.includes('s18')?'':`<p class="cmore noprint">🏃 ${_t('Ещё одна печать ждёт у маяка — спортивное ориентирование с Енотом Румбом.')}</p>`}
  <div class="mbtns noprint"><button class="btn ghost" id="cprint">🖨 ${_t('Напечатать')}</button><button class="btn" id="mok">${_t('Ура!')}</button></div></div>`,null,'wide');
 const p=$('#cprint');if(p)p.onclick=()=>{document.body.classList.add('printcert');setTimeout(()=>{window.print();setTimeout(()=>document.body.classList.remove('printcert'),500)},50)}};
/* ───────── the surveyor's ruler: tap two points, see the distance in cm on the plan and in metres ───────── */
let measuring=false,mA=null;
const rulerShow=()=>{const b=$('#rulerbtn');if(b)b.hidden=!S.tools.ruler};
const svgPoint=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return [q.x/T,q.y/T]};
const measureTap=e=>{const [x,y]=svgPoint(e),g=lay('meas');
 if(!mA||mA.done){mA={x,y};g.innerHTML=`<circle cx="${x*T}" cy="${y*T}" r="7" fill="#c8432a" stroke="#fff" stroke-width="2"/>`;toast(_t('Теперь нажми вторую точку.'));return}
 const d=Math.hypot(x-mA.x,y-mA.y),cm=Math.round(d*10)/10,m=Math.round(d*100/10)*10;mA.done=true;$('#toast').hidden=true;
 const mx=(x+mA.x)/2*T,my=(y+mA.y)/2*T,label=`${num(cm)} ${_t('см')} → ${metres(m)}`;
 g.innerHTML=`<path d="M${mA.x*T} ${mA.y*T}L${x*T} ${y*T}" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M${mA.x*T} ${mA.y*T}L${x*T} ${y*T}" stroke="#c8432a" stroke-width="4" stroke-dasharray="12 6" stroke-linecap="round"/>
  <circle cx="${mA.x*T}" cy="${mA.y*T}" r="7" fill="#c8432a" stroke="#fff" stroke-width="2"/><circle cx="${x*T}" cy="${y*T}" r="7" fill="#c8432a" stroke="#fff" stroke-width="2"/>
  <g transform="translate(${mx} ${my-18})"><rect x="-70" y="-17" width="140" height="30" rx="8" fill="#fffaf0" stroke="#c8432a" stroke-width="2"/><text y="4" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="16" fill="#3b2a1a">${label}</text></g>`;
 SND.play('pick');omTrack('ruler')};
const rulerToggle=()=>{measuring=!measuring;mA=null;lay('meas').innerHTML='';const b=$('#rulerbtn');b.classList.toggle('on',measuring);b.setAttribute('aria-pressed',measuring);
 if(measuring)toast(_t('Линейка: нажми на плане первую точку, потом вторую. Нажми «Линейка» ещё раз, чтобы убрать её.'))};
