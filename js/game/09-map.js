/* «Тайна старого плана» — Modals and toasts, drawing the plan, movement, shortcuts, surprises, auto-walk.
   Part of the game code in js/game/, loaded in order by index.html; all parts share one scope. */
/* ───────── modal, toast, popovers ───────── */
const modal=(html,onClose,cls)=>{const m=$('#modal');m.innerHTML=`<div class="mbox ${cls||''}" role="dialog" aria-modal="true"><button class="mx" aria-label="${_t('Закрыть')}">✕</button>${html}</div>`;m.hidden=false;
 const close=()=>{m.hidden=true;m.innerHTML='';onClose&&onClose()};m.querySelector('.mx').onclick=close;const ok=m.querySelector('#mok');if(ok){ok.onclick=close;ok.focus()}
 m.onclick=e=>{if(e.target===m)close()};return close};
let tt=0;const toast=s=>{const t=$('#toast');t.innerHTML=s;t.hidden=false;t.classList.remove('show');void t.offsetWidth;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>{t.hidden=true},4200)};

/* ───────── drawing the plan ───────── */
const svg=$('#map');
const lay=id=>svg.querySelector('#'+id);
const drawObjs=()=>{let o='',pg='';
 OBJ.forEach(b=>{const s=b.id==='gate'&&S.done.gate?'gateOpen':b.spr;o+=`<g class="obj" transform="translate(${(b.x+.5)*T} ${(b.y+.5)*T})">${SPR[s]}</g>`;
  pg+=`<g transform="translate(${(b.x+.5)*T+6} ${(b.y+.5)*T-8})">${S.done[b.id]?`<g transform="translate(20 -22)"><circle r="9" fill="#2e8b57" stroke="#fff" stroke-width="2"/><path d="M-4 0l3 3 5-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`:b.id!=='camp'||!S.done.camp?`<g transform="translate(20 -24)"><g class="ping"><circle r="9" fill="#f2b544" stroke="#3b2a1a" stroke-width="2"/><text y="5" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="15" fill="#3b2a1a">!</text></g></g>`:''}</g>`});
 NOTES.forEach(n=>{if((S.found||[]).includes(n.id))o+=`<g transform="translate(${(n.x+.5)*T} ${(n.y+.5)*T})">${ART.pic('objects/chestground',54,2)}</g>`});
 CAMPS.slice(1).forEach(c=>o+=`<g transform="translate(${(c.x+.5)*T} ${(c.y+.5)*T})">${ART.pic('objects/camp',50,-2)}</g>`);
 EVENTS.forEach(e=>{if(!(S.ev||[]).includes(e.id)&&seen.has(e.x+','+e.y))o+=`<g transform="translate(${(e.x+.5)*T+18} ${(e.y+.5)*T-18})"><g class="twk"><path d="M0-11L3-3 11 0 3 3 0 11-3 3-11 0-3-3Z" fill="#fff6c8" stroke="#c79a2a" stroke-width="1.5"/></g></g>`});
 PICKS.forEach(p=>{if(!S.picked.includes(p.id))o+=`<g class="pick" transform="translate(${(p.x+.5)*T} ${(p.y+.5)*T})"><g class="bob">${SPR[p.r]}</g></g>`});
 if(S.race){const P=S.race.pts.map(([x,y])=>[(x+.5)*T,(y+.5)*T]);o+=`<g class="oricourse" opacity=".9">${ORI.draw(P,20,'#b23fb5')}</g>`;
  S.race.pts.slice(1,-1).forEach(([x,y],i)=>{const done=i+1<S.race.i;o+=`<g transform="translate(${(x+.5)*T+14} ${(y+.5)*T-10})"><path d="M0 14V-14" stroke="#6b4423" stroke-width="2"/><path d="M0-14h16v14H0z" fill="#fff" stroke="#3b2a1a" stroke-width="1"/><path d="M0-14h16L0 0z" fill="#f07a1a"/>${done?'<circle cx="8" cy="-20" r="7" fill="#2e8b57"/><path d="M4.5-20l2.5 2.5 4-4.5" stroke="#fff" stroke-width="2" fill="none"/>':''}</g>`})}
 lay('objs').innerHTML=o;lay('pings').innerHTML=pg;drawFog()};
/* in the bog fog only the tiles round the scout and the tiles already walked stay open, so the boardwalk ahead is found by compass, not by eye */
/* while the scout is in the bog fog the whole map is hidden: only the compass and the route lead her */
const fogFull=()=>!S.done.gate4&&fogArea(S.x,S.y);
const fogHid=(x,y)=>{if(S.done.gate4)return false;const full=fogFull();if(!full&&!fogArea(x,y))return false;
 if(x===S.x&&y===S.y)return inFog(x,y);
 /* bog tiles stay hidden even when walked: a walked tile would show where its boardwalk turns next. The way behind is drawn as a trail instead */
 return true};
/* the bog fog is grey-blue mist with drifting streaks, so it reads as fog, not as the plain unexplored map */
const FOGC='#d2dade',fogArea=(x,y)=>!S.done.gate4&&x>=0&&y>=0&&x<W&&y<H&&(inFog(x,y)||(x>=40&&x<=49&&[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>inFog(x+a,y+b)).length>=3));
/* mist over hidden bog tiles: soft light patches and long thin wisps drifting at different heights, not one pattern per tile */
/* the way behind the scout: footprints; with the fog lantern the boardwalk planks behind her show too. Nothing ahead */
/* where the surveyor's note was found: a small note on the plank, shown over the fog until the surveyor is found */
const snoteMark=()=>!S.snote||S.done.survey?'':`<g transform="translate(${(SNOTE.x+.5)*T} ${(SNOTE.y+.5)*T-4})"><image href="img/objects/note.webp" x="-20" y="-20" width="40" height="40" style="filter:drop-shadow(0 2px 2px #0006)"/></g>`;
const fogTrail=()=>{const P=S.fwp||[];if(P.length<2)return '';const c=([x,y])=>`${((x+.5)*T).toFixed(1)} ${((y+.5)*T).toFixed(1)}`,o=OBJ.find(v=>v.id==='post'),g=OBJ.find(v=>v.id==='gate4');
 const onB=([x,y])=>S.tools.fogl&&(at(x,y)==='g'||(x===o.x&&y===o.y)||(x===g.x&&y===g.y));let bw='',ft='';
 let run=false;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(onB(a)&&onB(b)){bw+=(run?'':`M${c(a)}`)+`L${c(b)}`;run=true}else{ft+=`M${c(a)}L${c(b)}`;run=false}}
 return `<g fill="none" stroke-linecap="butt" stroke-linejoin="round"><path d="${bw}" stroke="#6b4423" stroke-width="24"/><path d="${bw}" stroke="#d9b277" stroke-width="18"/><path d="${bw}" stroke="#8a5a2b" stroke-width="18" stroke-dasharray="2.5 7"/></g><path d="${ft}" fill="none" stroke="#6b4423" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round" opacity=".75"/>`};

const fogMist=(hid,full)=>{let bl='',ws='';for(let i=0;i<W*H;i++){const x=i%W,y=(i/W)|0;if(!(full||fogArea(x,y))||!hid(x,y))continue;
  const a=R(i*3+1),b=R(i*5+2),c=R(i*7+3),X=x*T,Y=y*T;
  if(a<.55)bl+=`<ellipse cx="${X+T*(.2+b*.6)}" cy="${Y+T*(.2+c*.6)}" rx="${T*(.45+a*.4)}" ry="${T*(.18+b*.12)}"/>`;
  if(b<.7){const L=T*(.7+c*.7),w0=X+T*a*.5,y0=Y+T*(.15+c*.7),h=3+a*4;
   ws+=`<path d="M${w0.toFixed(1)} ${y0.toFixed(1)}c${(L*.25).toFixed(1)} ${(-h).toFixed(1)} ${(L*.5).toFixed(1)} ${h.toFixed(1)} ${(L*.75).toFixed(1)} 0s${(L*.2).toFixed(1)} ${(-h*.6).toFixed(1)} ${(L*.25).toFixed(1)} ${(-h*.3).toFixed(1)}" stroke-width="${(1.6+a*1.6).toFixed(1)}" opacity="${(.45+c*.45).toFixed(2)}"/>`}}
 return `<filter id="mistb" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7"/></filter><g fill="#eef2f4" opacity=".7" filter="url(#mistb)">${bl}</g><g fill="none" stroke="#fbfdfe" stroke-linecap="round">${ws}</g>`};
const drawFog=()=>{let o='',m='';const full=fogFull();for(let y=-1;y<=H;y++)for(let x=-1;x<=W;x++){if(x>=0&&y>=0&&x<W&&y<H&&seen.has(x+','+y)&&!fogHid(x,y))continue;const r=`<rect x="${x*T-6}" y="${y*T-6}" width="${T+12}" height="${T+12}"/>`;if(full||fogArea(x,y))m+=r;else o+=r}
 const hid=(x,y)=>!(seen.has(x+','+y)&&!fogHid(x,y));
 lay('fog').innerHTML=`<g filter="url(#blur)" fill="#e2d2a6">${o}</g><g filter="url(#blur)" fill="${FOGC}">${m}</g><g fill="none" stroke="#c9b37e" stroke-width="2" opacity=".5">${[...Array(W*H)].map((_,i)=>{const x=i%W,y=(i/W)|0;return !hid(x,y)||full||fogArea(x,y)||R(i)>.25?'':`<path d="M${x*T+12} ${y*T+38}q8-12 18-4q6-10 16 0q8 0 6 8z"/>`}).join('')}</g>${fogMist(hid,full)}${S.done.gate4?'':fogTrail()}${snoteMark()}`;};
let heroPos=[S.x,S.y],anim=0;
const drawHero=instant=>{const g=lay('hero');g.innerHTML=`<g class="hbody" filter="url(#heroline)">${SPR.hero(S.av,S.face)}</g>`;if(instant){heroPos=[S.x,S.y];place()}};
const place=()=>lay('hero').setAttribute('transform',`translate(${(heroPos[0]+.5)*T} ${(heroPos[1]+.5)*T})`);
const glide=(x,y,done)=>{const a=heroPos.slice(),t0=performance.now(),dur=260;cancelAnimationFrame(anim);
 const f=now=>{const k=Math.min(1,(now-t0)/dur),e=k<.5?2*k*k:1-(-2*k+2)**2/2;heroPos=[a[0]+(x-a[0])*e,a[1]+(y-a[1])*e];place();
  lay('hero').querySelector('.hbody').setAttribute('transform',`translate(0 ${-Math.sin(k*Math.PI)*6})`);if(k<1)anim=requestAnimationFrame(f);else done&&done()};anim=requestAnimationFrame(f)};

/* camera: fill the height of the box (the island is wide). The view stays still while the explorer walks;
   only when the explorer comes near an edge does it glide on, leaving room ahead. Dragging moves it by hand. */
let zoom=1,cam=null,camAnim=0;
const view=()=>{const box=$('#mapbox').getBoundingClientRect(),cw=box.width,ch=box.height;if(!cw||!ch)return null;
 const fill=ch/(H+.6),fit=Math.min(cw/(W+.6),fill),minS=cw<700?44:40,s=Math.max(fit,Math.min(fill,90),minS)*zoom;return {s,vw:cw/s,vh:ch/s}};
const clampCam=(c,v)=>[v.vw>=W+.6?W/2:Math.min(Math.max(c[0],v.vw/2-.3),W+.3-v.vw/2),v.vh>=H+.6?H/2:Math.min(Math.max(c[1],v.vh/2-.3),H+.3-v.vh/2)];
const setView=(c,v)=>{svg.setAttribute('viewBox',`${(c[0]-v.vw/2)*T} ${(c[1]-v.vh/2)*T} ${v.vw*T} ${v.vh*T}`);const sb=$('#scalebar');if(sb)sb.style.setProperty('--tile',v.s+'px')};
const camera=(recenter)=>{const v=view();if(!v)return;const hx=S.x+.5,hy=S.y+.5;
 if(!cam||recenter)cam=[hx,hy];
 let c=cam.slice();/* on a phone keep more room on the sides, so the step buttons never slide under the zoom buttons */
 const mx=v.vw<12?Math.min(2.5,v.vw/3.4):Math.min(2,v.vw/5),my=Math.min(1.6,v.vh/5),px=v.vw<12?.38:.35,py=v.vh<9?.25:.35;
 /* near an edge: move so the explorer is about a third of the way in from that edge */
 if(hx>c[0]+v.vw/2-mx)c[0]=hx+v.vw/2-v.vw*px;else if(hx<c[0]-v.vw/2+mx)c[0]=hx-v.vw/2+v.vw*px;
 if(hy>c[1]+v.vh/2-my)c[1]=hy+v.vh/2-v.vh*py;else if(hy<c[1]-v.vh/2+my)c[1]=hy-v.vh/2+v.vh*py;
 c=clampCam(c,v);const from=clampCam(cam,v);cam=c;cancelAnimationFrame(camAnim);
 if(Math.hypot(c[0]-from[0],c[1]-from[1])<.01||recenter){setView(c,v);return}
 const t0=performance.now(),f=now=>{const k=Math.min(1,(now-t0)/450),e=k<.5?2*k*k:1-(-2*k+2)**2/2;setView([from[0]+(c[0]-from[0])*e,from[1]+(c[1]-from[1])*e],v);if(k<1)camAnim=requestAnimationFrame(f)};camAnim=requestAnimationFrame(f)};

/* ───────── movement ───────── */
const canAct=()=>S.done.camp;
const tryMove=(k,byCompass)=>{const d=DIRS.find(v=>v[0]===k);if(!d)return;
 if((inFog(S.x,S.y)||inFog(S.x+d[1],S.y+d[2]))&&!byCompass){toast(_t('Вокруг густой туман! Здесь можно идти только по компасу — он в панели справа.'));SND.play('bad');pulse('#fogc');return false}
 if(!canAct()){toast(_t('Сначала открой сундук Капитана Бороды — нажми «Дальше» в панели.'));return false}
 /* the bog is entered only at the azimuth post (or back from the gate): from any other shore the boardwalk route makes no sense */
 {const nx=S.x+d[1],ny=S.y+d[2],o=OBJ.find(v=>v.id==='post'),g=OBJ.find(v=>v.id==='gate4');
  if(fogArea(nx,ny)&&!fogArea(S.x,S.y)&&!(S.x===o.x&&S.y===o.y)&&!(S.x===g.x&&S.y===g.y)){toast(_t('Без гати в топь не ходят — утонешь! Вход на гать — у азимутного столба.'));SND.play('bad');return false}}
 if(busy())return false;
 if(k.length>1&&!S.diag){toast(_t('Промежуточные стороны откроются на смотровой вышке. Пока ходи на С, Ю, В и З.'));SND.play('bad');return false}
 const x=S.x+d[1],y=S.y+d[2],b=blocked(x,y);if(b){toast(b);SND.play('bad');return false}
 const sc=stepCost(S.x,S.y,x,y);if(!S.race&&sc.c>S.mp){toast(F(_t('Шаг стоит {0} сил, а у тебя осталось {1}. Пора разбить лагерь — нажми «Ночлег».'),sc.c,S.mp));SND.play('bad');pulse('#night');return false}
 S.face=k==='N'?'N':k==='S'?'S':k.includes('E')?'E':'W';drawHero();moving=true;moveT=performance.now();hl(null);if(S.race){S.race.steps++;S.race.cost=(S.race.cost||0)+sc.c}else S.mp-=sc.c;S.dist+=k.length>1?141.4:100;S.x=x;S.y=y;pick=null;SND.play('step');
 if(fogArea(x,y)){S.fw=S.fw||[];if(!S.fw.includes(x+','+y))S.fw.push(x+','+y)}
 if(fogArea(x,y)||fogArea(x-d[1],y-d[2])){S.fwp=S.fwp||[];if(!S.fwp.length)S.fwp.push([x-d[1],y-d[2]]);S.fwp.push([x,y]);if(S.fwp.length>300)S.fwp.splice(0,S.fwp.length-300)}
 const n=reveal(x,y,sight())+(fogNear()||inFog(x-d[1],y-d[2])?1:0);save();hud();roseUpdate();camera();
 glide(x,y,()=>{moving=false;if(n)drawFog();arrive();ringDraw();walkNext()});return true};
const arrive=()=>{camera();
 const p=PICKS.find(v=>v.x===S.x&&v.y===S.y&&!S.picked.includes(v.id));
 if(p){S.picked.push(p.id);S.res[p.r]++;save();SND.play('pick');toast(`${resIcon(p.r)} ${F(_t('Находка: {0}!'),RES[p.r].n())}`);drawObjs();hud()}
 if(checkChest())return;
 if(snoteCheck())return;
 campCheck();if(evCheck())return;
 const br=bridgeAt(S.x,S.y);if(br&&!areaDone(br.area)){win(br.area);return}
 const o=objAt(S.x,S.y);
 if(o&&o.id==='tower'&&!S.done.tower){const n=reveal(7,1,6);if(n){drawFog();toast(_t('С вышки видно всю округу!'))}save()}
 if(o&&o.id==='cairn'&&!S.done.cairn){const n=reveal(58,2,5);if(n){drawFog();toast(_t('С вершины холма видно все Холмы Крота и маяк!'))}save()}
 if(o&&(!S.done[o.id]))openObj(o.id);else idle();
 if(raceCheck())return;
 if(S.done.camp&&!S.race&&!anyMove())setTimeout(()=>{toast(_t('Сил больше нет ни на один шаг. Разбей лагерь — нажми «Ночлег».'));pulse('#night')},400)};
const anyMove=()=>DIRS.some(([k,dx,dy])=>{if(k.length>1&&!S.diag)return false;const x=S.x+dx,y=S.y+dy;if(blocked(x,y))return false;const c=stepCost(S.x,S.y,x,y);return c&&c.c<=S.mp});
const pulse=s=>{const e=$(s);if(!e)return;e.classList.remove('pulse');void e.offsetWidth;e.classList.add('pulse')};
/* ───────── shortcuts: campsites to wake up at, boat piers along the sea coast ───────── */
const CAMPS=[{id:'c1',x:3,y:6,area:1,n:()=>_t('Лагерь у Старого дуба')},{id:'c2',x:20,y:5,area:2,n:()=>_t('Стоянка на Поляне землемера')},{id:'c3',x:29,y:4,area:3,n:()=>_t('Стоянка на Звёздной поляне')},{id:'c4',x:40,y:7,area:4,n:()=>_t('Стоянка у Азимутной гати')},{id:'c5',x:57,y:6,area:5,n:()=>_t('Стоянка у Холмов Крота')}];
const PIERS=[{id:'p1',x:8,y:8,area:1,n:()=>_t('пристань у Старого дуба')},{id:'p2',x:21,y:8,area:2,n:()=>_t('пристань Поляны землемера')},{id:'p3',x:31,y:8,area:3,n:()=>_t('пристань Звёздной поляны')},{id:'p4',x:45,y:8,area:4,n:()=>_t('пристань у Азимутной гати')},{id:'p5',x:59,y:8,area:5,n:()=>_t('пристань у Холмов Крота')}];
const BOAT=2;
const opened=a=>a===1||areaDone(a-1);
const myCamps=()=>CAMPS.filter(c=>(S.camps||['c1']).includes(c.id)&&opened(c.area));
const pierAt=(x,y)=>PIERS.find(p=>p.x===x&&p.y===y);
const sail=p=>{if(S.mp<BOAT){toast(F(_t('Лодка стоит {0} силы, а у тебя осталось {1}. Отдохни — нажми «Ночлег».'),BOAT,S.mp));SND.play('bad');return}
 const d=Math.abs(p.x-S.x)*100,dir=p.x>S.x?'E':'W';S.mp-=BOAT;S.dist+=d;S.x=p.x;S.y=p.y;S.face=dir;pick=null;reveal(p.x,p.y,sight());save();
 heroPos=[p.x,p.y];place();drawHero();drawFog();hud();roseUpdate();camera(true);SND.play('open');omTrack('boat/'+p.id);
 toast(F(_t('⛵ Лодка довезла тебя вдоль берега на {0}: {1}. Пешком это заняло бы целый день!'),DN[dir](),metres(d)));idle();ringDraw()};
const campCheck=()=>{const c=CAMPS.find(v=>v.x===S.x&&v.y===S.y);S.camps=S.camps||['c1'];if(!c||S.camps.includes(c.id))return;
 S.camps.push(c.id);save();SND.play('pick');toast(_t('⛺ Новая стоянка! После ночлега здесь можно будет проснуться.'))};

/* the map's compass rose, for pictures: centre x,y, size, turn in degrees (0 = north up) */
const roseAt=(x,y,size,turn)=>`<g transform="translate(${x} ${y}) rotate(${turn||0}) translate(${-size/2} ${-size/2})">${roseSvg().replace('<svg ',`<svg width="${size}" height="${size}" `)}</g>`;
/* ───────── surprises on the way: one quick question on a tile, a small reward for a right answer ───────── */
const HOL=[150,292]; /* the rim and the water line in the painting of the hollow */
const EVP={
 bog:()=>`<svg class="dg evimg" viewBox="0 0 440 440"><image href="img/ui/ev/bog.webp" width="440" height="439"/>${roseAt(380,60,92,0)}</svg>`,
 table:()=>`<svg class="dg evimg" viewBox="0 0 440 440"><image href="img/ui/ev/table.webp" width="440" height="438"/><g transform="translate(110 70) rotate(-5)"><rect x="-80" y="-26" width="160" height="52" rx="6" fill="#fbf6e6" stroke="#8a5a2b" stroke-width="2"/><text y="9" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="24" fill="#3b2a1a">${_t('изба — 300°')}</text></g>${roseAt(380,60,92,0)}</svg>`,
 hill:()=>`<svg class="dg evimg" viewBox="0 0 440 440"><image href="img/ui/ev/hill.webp" width="440" height="439"/>${roseAt(70,66,92,0)}</svg>`,
 hollow:()=>`<svg class="dg evimg" viewBox="0 0 440 440"><image href="img/ui/ev/hollow.webp" width="440" height="435"/>
  ${line([24,HOL[0]],[416,HOL[0]],'#c8432a',2.5,'8 6')}${line([24,HOL[1]],[416,HOL[1]],'#2f7fb0',2.5,'8 6')}${lb(F(_t('край: {0} м'),12),28,HOL[0]-10,22,'#b2321e','start')}${lb(F(_t('дно: {0} м'),6),412,HOL[1]+28,22,'#1f5f8f','end')}</svg>`,
 /* the painted scenes (img/ui/ev); compass roses, symbols and numbers are drawn on top so they stay exact in both languages */
 tracks:()=>`<svg class="dg evimg" viewBox="0 0 420 420"><image href="img/ui/ev/tracks.webp" width="420" height="418"/>${roseAt(352,352,96,0)}</svg>`,
 scrap:()=>`<svg class="dg evimg" viewBox="0 0 420 420"><image href="img/ui/ev/scrap.webp" width="420" height="414"/>
  <g transform="translate(196 210) rotate(-12)" stroke="#2c6fa8" stroke-width="5" stroke-linecap="round">${[[-60,-40],[0,-40],[-30,-14],[30,-14],[-60,12],[0,12],[-30,38],[30,38]].map(([x,y])=>`<path d="M${x} ${y}h40"/>`).join('')}</g></svg>`,
 scale:()=>`<svg class="dg evimg" viewBox="0 0 420 420"><image href="img/ui/ev/tag.webp" width="420" height="411"/>
  <text transform="translate(236 198) rotate(-16)" text-anchor="middle" font-family="Georgia,serif" font-size="38" font-weight="700" fill="#3b2a1a">1 : 5 000</text></svg>`,
 fork:()=>`<svg class="dg evimg" viewBox="0 0 420 420"><image href="img/ui/ev/mill.webp" width="419" height="420"/>
  <g fill="none" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 13"><path d="M236 300C70 310 60 150 186 134" stroke="#2c6fa8"/><path d="M246 296C262 236 244 182 216 142" stroke="#c8432a"/></g>
  <g font-family="Podkova,Georgia,serif" font-weight="800" font-size="24" paint-order="stroke" stroke="#fbf6e6" stroke-width="6" stroke-linejoin="round"><text x="40" y="226" fill="#2c6fa8">${_t('4 см')}</text><text x="262" y="226" fill="#c8432a">${_t('3 см')}</text></g></svg>`,
 moss:()=>`<svg class="dg evimg" viewBox="0 0 420 420"><image href="img/ui/ev/moss.webp" width="420" height="413"/>${roseAt(360,60,92,-40)}</svg>`,
 compass:()=>{const a=60,cx=213,cy=214,P=(ang,col)=>{const r=ang*Math.PI/180;return `<path d="M${cx+46*Math.sin(r)} ${cy-46*Math.cos(r)}L${cx+178*Math.sin(r)} ${cy-178*Math.cos(r)}" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 15"/>`};
  return `<svg class="dg evimg" viewBox="0 0 420 420"><image href="img/ui/ev/clearing.webp" width="420" height="416"/>${P(240,'#c8432a')}${P(150,'#2c6fa8')}${P(330,'#e9a23b')}${roseAt(cx,cy-4,88,a)}</svg>`}};
const EVENTS=[
 {id:'e7',x:47,y:4,p:'bog',h:()=>_t('Поворот гати'),q:()=>_t('Ты идёшь по гати на север. Впереди она поворачивает направо, на восток. По какому азимуту идти дальше?'),
  o:()=>['90°','270°','0°'],why:()=>_t('Восток — четверть круга от севера по часовой стрелке: 90°.'),mp:2},
 {id:'e8',x:46,y:7,p:'table',h:()=>_t('Забытая запись'),q:()=>_t('На планшете землемера запись: «изба — 300°». В какой стороне горизонта изба?'),
  o:()=>[_t('На северо-западе'),_t('На юго-востоке'),_t('На северо-востоке')],why:()=>_t('300° — между западом (270°) и севером (360°), ближе к северо-западу (315°).'),mp:2},
 {id:'e9',x:56,y:5,p:'hill',h:()=>_t('Два склона'),q:()=>_t('С какой стороны на этот холм подниматься легче?'),
  o:()=>[_t('С запада, по пологому склону'),_t('С востока, по крутому склону'),_t('Одинаково')],why:()=>_t('Склон слева, на западе, длинный и пологий: подниматься легче. На плане там горизонтали лежат реже.'),mp:2},
 {id:'e10',x:60,y:7,p:'hollow',h:()=>_t('Край котловины'),q:()=>_t('Край котловины на высоте 12 м, дно — 6 м. Какой глубины котловина?'),
  o:()=>[metres(6),metres(18),metres(12)],why:()=>_t('12 − 6 = 6 м. Это относительная высота края над дном.'),mp:2},
 {id:'e1',x:9,y:3,p:'tracks',h:()=>_t('Следы на тропе!'),q:()=>_t('Здесь пробежал заяц. В какую сторону горизонта он убежал? Посмотри на компас.'),
  o:()=>[_t('На северо-восток'),_t('На юго-запад'),_t('На северо-запад')],why:()=>_t('Следы ведут вверх и вправо — между севером и востоком. Это северо-восток.'),mp:2},
 {id:'e2',x:6,y:4,p:'scrap',h:()=>_t('Клочок плана в траве'),q:()=>_t('Ветер принёс клочок чьего-то плана. Какое место на нём нарисовано?'),
  o:()=>[_t('Болото'),_t('Луг'),_t('Озеро')],why:()=>_t('Короткие синие горизонтальные чёрточки — это болото.'),mp:2},
 {id:'e3',x:13,y:3,p:'scale',h:()=>_t('Забытая табличка'),q:()=>_t('Бобр обронил табличку от плана. Сколько метров на местности в 1 см на таком плане?'),
  o:()=>[_t('50 м'),_t('500 м'),_t('5 м')],why:()=>_t('1 : 5 000 — в 1 см 5 000 см, то есть 50 м.'),mp:2},
 {id:'e4',x:19,y:5,p:'fork',h:()=>_t('Развилка'),q:()=>_t('До мельницы ведут две тропы. На плане синяя — 4 см, красная — 3 см. Масштаб: в 1 см 100 м. На сколько красная тропа короче?'),
  o:()=>[_t('На 100 м'),_t('На 300 м'),_t('На 1 км')],why:()=>_t('4 см − 3 см = 1 см, а 1 см на плане — это 100 м.'),mp:2},
 {id:'e5',x:27,y:3,p:'moss',h:()=>_t('Мшистый камень'),q:()=>_t('На камне мох гуще с одной стороны. С какой стороны он обычно растёт гуще в северном полушарии?'),
  o:()=>[_t('С северной'),_t('С южной'),_t('С восточной')],why:()=>_t('С северной стороны тень и сырость, поэтому мох там гуще. Но это только подсказка — проверяй по нескольким признакам!'),mp:2},
 {id:'e6',x:33,y:4,p:'compass',h:()=>_t('Три тропы'),q:()=>_t('Тебе нужно на юг, к муравейнику. Красный конец стрелки компаса смотрит на север. По какой тропе идти?'),
  o:()=>[_t('По красной'),_t('По синей'),_t('По жёлтой')],why:()=>_t('Юг — прямо напротив красного конца стрелки. Туда ведёт красная тропа.'),mp:2}];
const evAt=(x,y)=>EVENTS.find(e=>e.x===x&&e.y===y&&!(S.ev||[]).includes(e.id));
const evCheck=()=>{const e=evAt(S.x,S.y);if(!e)return false;S.ev=S.ev||[];S.ev.push(e.id);save();lateStar(e.x);drawObjs();SND.play('open');omTrack('event/'+e.id);
 const opts=shuffle(e.o(),hash(e.id));
 modal(`<div class="reward ev"><h2>✦ ${e.h()}</h2>${EVP[e.p]()}<p>${e.q()}</p><div class="opts evo">${opts.map(r=>`<button class="opt" data-i="${r.i}">${r.v}</button>`).join('')}</div><div class="fb" id="evfb" hidden></div></div>`);
 $$('.evo .opt').forEach(b=>b.onclick=()=>{const ok=+b.dataset.i===0;$$('.evo .opt').forEach(x=>{x.disabled=true;if(+x.dataset.i===0)x.classList.add('right')});if(!ok)b.classList.add('wrong');
  let gets='';if(ok){if(e.r)Object.entries(e.r).forEach(([k,v])=>{S.res[k]+=v;gets+=`<span>${resIcon(k)} ${RES[k].n()} +${v}</span>`});if(e.mp){S.mp+=e.mp;gets+=`<span>⚡ ${F(_t('+{0} силы'),e.mp)}</span>`}save();hud();roseUpdate()}
  SND.play(ok?'ok':'bad');omTrack('event/'+e.id+'/'+(ok?'right':'wrong'));
  const f=$('#evfb');f.hidden=false;f.className='fb '+(ok?'ok':'no');f.innerHTML=`<b>${ok?_t('Верно!'):_t('Не совсем.')}</b> ${e.why()}${gets?`<div class="gets">${gets}</div>`:''}<button class="btn" id="mok">${_t('Дальше')}</button>`;
  const m=$('#mok');m.onclick=()=>{$('#modal').hidden=true;$('#modal').innerHTML=''};m.focus()});
 return true};

/* ───────── auto-walk: the cheapest route over explored tiles (Dijkstra), walked one step at a time ───────── */
const route=(tx,ty)=>{if((S.race&&!window.__omTest)||!seen.has(tx+','+ty)||blocked(tx,ty)||(tx===S.x&&ty===S.y)||inFog(S.x,S.y)||inFog(tx,ty))return null;
 const key=(x,y)=>y*W+x,dist=new Map([[key(S.x,S.y),0]]),prev=new Map(),open=[[0,S.x,S.y]],done=new Set();
 while(open.length){open.sort((a,b)=>a[0]-b[0]);const [c,x,y]=open.shift(),kk=key(x,y);if(done.has(kk))continue;done.add(kk);if(x===tx&&y===ty)break;
  for(const [k,dx,dy] of DIRS){if(k.length>1&&!S.diag)continue;const nx=x+dx,ny=y+dy;if(!seen.has(nx+','+ny)||blocked(nx,ny)||inFog(nx,ny))continue;
   const sc=stepCost(x,y,nx,ny);if(!sc)continue;/* the shortest way in metres first; of equal ones, the one that costs least energy */const nc=c+(k.length>1?141:100)*100+sc.c;if(nc<(dist.get(key(nx,ny))??1e9)){dist.set(key(nx,ny),nc);prev.set(key(nx,ny),[x,y,k]);open.push([nc,nx,ny])}}}
 if(!prev.has(key(tx,ty)))return null;const dirs=[],pts=[[tx,ty]];let x=tx,y=ty,cost=0;
 while(!(x===S.x&&y===S.y)){const [px,py,k]=prev.get(key(x,y));cost+=stepCost(px,py,x,y).c;dirs.unshift(k);x=px;y=py;pts.unshift([x,y])}
 let can=0,left=S.mp;for(let i=0;i<dirs.length;i++){const c=stepCost(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]).c;if(c>left)break;left-=c;can++}
 return {dirs,pts,cost,can}};
/* directions in short form: «В ×3 → СВ → С ×2» */
const routeWords=r=>{const g=[];r.dirs.forEach(k=>{const l=g[g.length-1];if(l&&l[0]===k)l[1]++;else g.push([k,1])});return g.map(([k,n])=>DL[k]()+(n>1?' ×'+n:'')).join(' → ')};
const routeDraw=r=>{const g=lay('route');if(!r){g.innerHTML='';return}
 const P=r.pts.map(([x,y])=>`${(x+.5)*T} ${(y+.5)*T}`).join('L');
 g.innerHTML=`<path d="M${P}" fill="none" stroke="#fffaf0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/><path d="M${P}" fill="none" stroke="#c8432a" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" stroke-linejoin="round"/>
  ${r.pts.slice(1).map(([x,y],i)=>`<circle cx="${(x+.5)*T}" cy="${(y+.5)*T}" r="${i===r.pts.length-2?9:5}" fill="${i<r.can?'#c8432a':'#8a8a8a'}" stroke="#fffaf0" stroke-width="2"/>`).join('')}`};
let walk=null,lastTap=null;
const goShow=()=>{const b=$('#gobtn');if(!b)return;if(walk){b.hidden=true;return}const r=pick&&canAct()&&!cur?route(pick[0],pick[1]):null;routeDraw(r);
 if(!r||!r.can){b.hidden=true;return}b.hidden=false;
 b.innerHTML=r.can===r.dirs.length?F(_t('🥾 Идти сюда · {0} сил'),r.cost):F(_t('🥾 Идти, пока есть силы · {0} из {1} шагов'),r.can,r.dirs.length);
 b.onclick=()=>startWalk(r)};
const startWalk=r=>{walk={dirs:r.dirs,i:0,r:{pts:r.pts.slice(),can:r.can}};$('#gobtn').hidden=true;routeDraw(r);ringDraw();walkStep()};
const walkStep=()=>{if(!walk)return;const k=walk.dirs[walk.i];if(!k||!tryMove(k))endWalk()};
const walkNext=()=>{if(!walk)return;walk.i++;if(walk.r){walk.r.pts.shift();walk.r.can=Math.max(0,walk.r.can-1);routeDraw(walk.r)}
 if(walk.i>=walk.dirs.length||cur||!$('#modal').hidden||!$('#firebox').hidden){endWalk();return}
 setTimeout(walkStep,70)};
const endWalk=()=>{const was=!!walk;walk=null;if(was){pick=null;lay('pk').innerHTML='';routeDraw(null);ringDraw();if(!cur)idle()}};
