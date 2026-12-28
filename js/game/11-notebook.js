/* «Тайна старого плана» — Compass rose, plan pieces, header, backpack, field notebook, star chart, end of an area.
   Part of the game code in js/game/, loaded in order by index.html; all parts share one scope. */
/* ───────── compass rose control ───────── */
const ROSE=$('#rose');
let moving=false,moveT=0;
const busy=()=>moving&&performance.now()-moveT<1000;
const TOUCH=matchMedia('(hover: none)').matches;let ringOn=true;
/* the energy counter in the corner of the plan */
const buildRose=()=>{ROSE.innerHTML=`<b id="mpn"></b><small>${_t('сил')}</small>`;roseUpdate()};
const roseUpdate=()=>{const mpn=$('#mpn');if(mpn)mpn.textContent=S.mp;ringDraw()};
/* step buttons on the tiles around the explorer: side of the horizon + cost of the step */
const ringDraw=()=>{const g=lay('ring');if(!canAct()||busy()||inFog(S.x,S.y)){g.innerHTML='';return}
 g.classList.toggle('off',TOUCH&&!ringOn);
 /* an invisible 3×3 area: hovering it with the mouse shows the buttons */
 let o=`<rect class="rhit" x="${(S.x-1)*T}" y="${(S.y-1)*T}" width="${3*T}" height="${3*T}"/>`;DIRS.forEach(([k,dx,dy])=>{if(k.length>1&&!S.diag)return;const x=S.x+dx,y=S.y+dy;if(x<0||y<0||x>=W||y>=H)return;
  const bl=blocked(x,y),sc=bl?null:stepCost(S.x,S.y,x,y),dear=!!sc&&sc.c>S.mp;
  const lbl=`${DN[k]()}: ${bl?_t('пути нет'):F(_t('{0}, {1} сил'),TER[at(x,y)].n().toLowerCase(),sc.c)}`;
  o+=`<g class="rg ${bl?'no':''} ${dear?'dear':''} ${k==='N'?'n':''}" data-k="${k}" transform="translate(${(x+.5)*T} ${(y+.5)*T})" role="button" tabindex="0" aria-label="${lbl}"><title>${lbl}</title><circle r="19"/><text class="l ${S.x>=38?'deg':''}" y="${bl?0:-1}">${S.x>=38?ROT[k]+'°':DL[k]()}</text><text class="c" y="${bl?13:13}">${bl?'✕':sc.c}</text></g>`});
 g.innerHTML=o;
 g.querySelectorAll('.rg').forEach(b=>{b.onclick=e=>{e.stopPropagation();tryMove(b.dataset.k)};
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tryMove(b.dataset.k)}};
  b.onmouseenter=b.onfocus=()=>hl(b.dataset.k);b.onmouseleave=b.onblur=()=>hl(null)})};
const hl=k=>{const g=lay('hl');if(!k){g.innerHTML='';return}const d=DIRS.find(v=>v[0]===k);const x=S.x+d[1],y=S.y+d[2];if(x<0||y<0||x>=W||y>=H){g.innerHTML='';return}
 g.innerHTML=`<rect x="${x*T+3}" y="${y*T+3}" width="${T-6}" height="${T-6}" rx="8" fill="#f2b544" fill-opacity=".25" stroke="#c8432a" stroke-width="3" stroke-dasharray="6 5"/>`};

/* ───────── the old plan in five pieces: one piece per theme, it fills as the theme's lessons are done ───────── */
const THEMES=[
 {k:'t1',area:1,ids:['camp','sign','tower','gate'],n:()=>_t('Знаки и стороны'),d:()=>_t('План, карта и глобус, условные знаки, стороны горизонта.'),
  i:'<path d="M12 4v18" stroke="#6b4423" stroke-width="2.4"/><path d="M12 6h8l3 3-3 3h-8z" fill="#c8432a"/><path d="M12 13H5l-3 3 3 3h7z" fill="#2c6fa8"/>'},
 {k:'t2',area:2,ids:['hut','mill','gate2'],n:()=>_t('Масштаб'),d:()=>_t('Численный, именованный и линейный масштаб, измерение расстояний.'),
  i:'<rect x="2" y="8" width="21" height="9" rx="1.5" fill="#e9c16b" stroke="#6b4423" stroke-width="1.6"/><path d="M6 8v4M10 8v3M14 8v4M18 8v3" stroke="#6b4423" stroke-width="1.6"/>'},
 {k:'t3',area:3,ids:['sun','stars','ant','gate3'],n:()=>_t('Ориентирование'),d:()=>_t('Компас, Солнце, Полярная звезда и местные признаки.'),
  i:'<circle cx="12.5" cy="12.5" r="10" fill="#f4e9cc" stroke="#6b4423" stroke-width="1.6"/><path d="M12.5 3.5l3 9h-6z" fill="#c8432a"/><path d="M12.5 21.5l3-9h-6z" fill="#3b2a1a"/>'},
 {k:'t4',area:4,ids:['post','survey','gate4'],n:()=>_t('Азимут'),d:()=>_t('Азимут и обратный азимут, ходьба по компасу, полярная и маршрутная съёмка.'),
  i:'<path d="M3 20a10 10 0 0 1 20 0z" fill="#f4e9cc" stroke="#6b4423" stroke-width="1.6"/><path d="M13 20V8M13 20l7-7" stroke="#c8432a" stroke-width="2"/>'},
 {k:'t5',area:5,ids:['burrow','cairn','spring','light'],n:()=>_t('Рельеф'),d:()=>_t('Абсолютная и относительная высота, горизонтали, крутые и пологие склоны, описание маршрута.'),
  i:'<ellipse cx="12.5" cy="15" rx="11" ry="7" fill="none" stroke="#a0612b" stroke-width="1.6"/><ellipse cx="12.5" cy="14" rx="6.5" ry="4" fill="none" stroke="#a0612b" stroke-width="1.6"/><circle cx="12.5" cy="13.5" r="1.6" fill="#a0612b"/>'}];
const themeState=t=>{const n=t.ids.filter(k=>S.done[k]).length;return {n,all:t.ids.length,got:areaDone(t.area),soon:!t.ids.length}};
const strip=()=>{const b=$('#strip');if(!b)return;
 b.innerHTML=THEMES.map((t,i)=>{const st=themeState(t);
  return `<button type="button" class="sp ${st.got?'got':st.n?'part':''} ${st.soon?'soon':''}" data-t="${i}" aria-label="${t.n()}"><img src="img/ui/themes/${t.k}.webp" alt=""><span class="spn">${t.n()}</span>${st.soon?`<span class="spd soonx">${_t('скоро')}</span>`:`<span class="spd">${t.ids.map(k=>`<i class="${S.done[k]?'on':''}"></i>`).join('')}</span>`}${st.got?'<span class="spok">✓</span>':''}</button>`}).join('');
 b.querySelectorAll('.sp').forEach(e=>e.onclick=()=>themeInfo(THEMES[+e.dataset.t]))};
/* what each lesson teaches, for the theme window */
const TOPIC={camp:()=>_t('План, карта и глобус'),sign:()=>_t('Условные знаки'),tower:()=>_t('Стороны горизонта'),gate:()=>_t('Проверка у ворот'),
 hut:()=>_t('Что такое масштаб'),mill:()=>_t('Измеряем расстояния'),gate2:()=>_t('Проверка у ворот'),sun:()=>_t('Компас и Солнце'),stars:()=>_t('Полярная звезда'),ant:()=>_t('Местные признаки'),gate3:()=>_t('Проверка у ворот'),post:()=>_t('Азимут'),survey:()=>_t('Как снимают план'),gate4:()=>_t('Проверка у ворот'),burrow:()=>_t('Высоты и горизонтали'),cairn:()=>_t('Склоны, холмы и котловины'),spring:()=>_t('Описание маршрута'),light:()=>_t('Последний кусок плана'),orient:()=>_t('Спортивное ориентирование')};
const objImg=id=>{const o=OBJ.find(v=>v.id===id),m=o&&/href="img\/([^"]+)\.webp"/.exec(SPR[o.spr]||'');return m?`<img src="img/${m[1]}.webp" alt="">`:''};
const themeInfo=t=>{const st=themeState(t);
 modal(`<div class="theme"><div class="thhead"><div class="thico"><img src="img/ui/themes/${t.k}.webp" alt=""></div><div><h2>${t.n()}</h2><p>${t.d()}</p></div></div>
  ${st.soon?`<div class="thsoon">${_t('Этот кусок плана спрятан в следующих областях острова.')}</div>`:
  `<div class="thbar"><b>${_t('Уроки этой темы')}</b><span>${F(_t('{0} из {1}'),st.n,st.all)}</span></div><div class="prog"><i style="width:${st.n/st.all*100}%"></i></div>
  <div class="thlist">${t.ids.map(k=>`<div class="thl ${S.done[k]?'on':''}"><div class="thimg">${objImg(k)}</div><div class="tht"><b>${objName(k)}</b><small>${TOPIC[k]()}</small></div><span class="thchip">${S.done[k]?'✓ '+_t('пройден'):_t('впереди')}</span></div>`).join('')}</div>
  <div class="thpiece"><svg viewBox="0 0 40 30" width="40" height="30"><path d="M3 5l11-3 11 3 12-3v23l-12 3-11-3-11 3z" fill="#e9d6a4" stroke="#8a5a2b" stroke-width="2"/><path d="M8 18q6-8 12-2t10-6" stroke="#c8432a" stroke-width="2" fill="none" stroke-dasharray="3 3"/></svg><p>${st.got?_t('Этот кусок старого плана уже твой!'):_t('Пройди все уроки и перейди мост в конце области — тогда этот кусок старого плана станет твоим.')}</p></div>`}
  <button class="btn" id="mok">${_t('Понятно')}</button></div>`)};

/* ───────── header numbers ───────── */
const hud=()=>{strip();$('#day').textContent=S.day;{const rk=$('#rank');if(rk)rk.innerHTML=`<span aria-hidden="true">${rankIco()}</span><b>${rankName()}</b>`}$('#mpbar').innerHTML=Array.from({length:Math.max(MAXMP,S.mp)},(_,i)=>`<i class="${i<S.mp?'on':''} ${i>=MAXMP?'bonus':''}"></i>`).join('');$('#mpv').textContent=S.mp;
 $('#dist').textContent=metres(S.dist);
 $('#res').innerHTML=['rope','lantern','needle','piece'].map(k=>`<span class="rs" title="${RES[k].n()}">${resIcon(k)}<b>${S.res[k]}</b></span>`).join('')};

/* ───────── backpack: resources buy tools ───────── */
/* equipment: everything the explorer finds is used here.
   rope: camp lesson, k1, k7, burrow lesson (4) → binoculars 1, climbing rope 2; lantern: k2, stars lesson, survey lesson, k8 (4) → binoculars 1, fog lantern 2;
   needle: tower and anthill lessons, k4 (3) → compass 2. One spare of each, because some finds are optional. */
SPR.fogl=SPR.lantern;SPR.climb=SPR.rope;
const TOOLS=[{k:'bino',n:()=>_t('Бинокль'),d:()=>_t('Видишь дальше: туман рассеивается на 3 клетки вокруг, а не на 2.'),cost:{rope:1,lantern:1}},
 {k:'compass',n:()=>_t('Настоящий компас'),d:()=>_t('Всегда показывает север. Нужен, чтобы пройти Азимутную гать и ходить по азимуту.'),cost:{needle:2}},
 {k:'ruler',n:()=>_t('Линейка землемера'),d:()=>_t('Меряет расстояния на плане: нажми «Линейка» в углу плана и выбери две точки.'),cost:{},gift:true},
 {k:'fogl',n:()=>_t('Туманный фонарь'),d:()=>_t('В тумане над болотом освещает пройденный путь: позади видны доски гати, а не только следы. Что впереди — фонарь не покажет.'),cost:{lantern:2}},
 {k:'climb',n:()=>_t('Верёвка для склонов'),d:()=>_t('На крутом склоне — где горизонтали лежат густо — шаг стоит на 1 силу меньше.'),cost:{rope:2}}];
const backpack=()=>{const can=t=>!t.soon&&!t.gift&&!S.tools[t.k]&&Object.entries(t.cost).every(([k,v])=>S.res[k]>=v);
 modal(`<h2>${_t('Рюкзак')}</h2><div class="inv">${['rope','lantern','needle','piece'].map(k=>`<div>${resIcon(k)}<span>${RES[k].n()}</span><b>${S.res[k]}</b></div>`).join('')}</div>
  <h3>${_t('Снаряжение')}</h3><div class="tools">${TOOLS.map(t=>`<div class="tool ${S.tools[t.k]?'have':''} ${t.soon?'soon':''}"><svg class="ticon" viewBox="-16 -16 32 32" aria-hidden="true">${SPR[t.k]}</svg><div><b>${t.n()}</b><p>${t.d()}</p>${t.gift?`<small>${_t('Подарок Бобра-землемера')}</small>`:`<small>${_t('Цена')}: ${Object.entries(t.cost).map(([k,v])=>`${resIcon(k)}×${v}`).join(' ')}</small>`}</div>
  ${S.tools[t.k]?`<span class="got">${_t('Есть')}</span>`:t.soon||t.gift?`<span class="got">${_t('Скоро')}</span>`:`<button class="btn sm" data-t="${t.k}" ${can(t)?'':'disabled'}>${_t('Сделать')}</button>`}</div>`).join('')}</div>
  <p class="tip">${_t('Всё, что ты находишь, идёт в дело: из верёвок, фонарей и стрелок компаса делают снаряжение. Ищи их на плане и получай за уроки.')}</p>`);
 $$('.tool button').forEach(b=>b.onclick=()=>{const t=TOOLS.find(v=>v.k===b.dataset.t);Object.entries(t.cost).forEach(([k,v])=>S.res[k]-=v);S.tools[t.k]=true;save();SND.play('fanfare');omTrack('tool/'+t.k);
  if(t.k==='bino'){reveal(S.x,S.y,sight());drawFog()}hud();backpack();idle()})};

/* ───────── field notebook ───────── */
/* ───────── the star chart: the whole sky, north at the top, south at the bottom; found constellations light up ───────── */
const CHART_IMG=true;
const EYE_ICON='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/></svg>';
const STOP_ICON='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
/* a little telescope: "find them yourself" */
const SCOPE_ICON='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 13.5 17 6l2 3.6-13.5 7.4z"/><path d="M17 6l1.6-.9 2 3.6-1.6.9"/><path d="M10 13.6 7.5 21M10.5 13.4l3 7.6"/></g></svg>'; /* true once img/ui/starchart.jpg (the painted background) is in the game */
/* the star chart: twelve constellations in a loose 4 × 3 grid */
const CHART={dipper:[6,40,.55],little:[162,16,.55],cass:[318,28,.55],pleiad:[470,28,.55],lyra:[618,14,.55],leo:[8,180,.58],cygnus:[205,170,.58],peg:[405,178,.58],gem:[600,170,.58],orion:[30,360,.6],scorp:[300,360,.6],crux:[560,362,.58]};
const starChart=()=>{const got=S.sky||[],R=k=>{const v=Math.sin(k*12.9898)*43758.5453;return v-Math.floor(v)};
 const bg=CHART_IMG?`<image href="img/ui/starchart.jpg" x="0" y="0" width="800" height="540" preserveAspectRatio="xMidYMid slice"/>`:
  `<rect width="800" height="540" fill="url(#chartBg)"/>${Array.from({length:140},(_,i)=>`<circle cx="${(R(i)*800).toFixed(1)}" cy="${(R(i+300)*540).toFixed(1)}" r="${(.5+R(i+600)*1.2).toFixed(2)}" fill="#fff" opacity="${(.2+R(i+900)*.5).toFixed(2)}"/>`).join('')}`;
 const one=c=>{const [x,y,k]=CHART[c.id],on=got.includes(c.id);
  return `<g class="cg ${on?'got':''}" data-c="${c.id}" transform="translate(${x} ${y}) scale(${k})">${on?`<rect class="chit" x="0" y="0" width="300" height="200" fill="transparent"/>`:''}<g class="cl">${on?c.ed.map(([a,b])=>`<path d="M${c.st[a].join(' ')}L${c.st[b].join(' ')}" stroke="#ffe27a" stroke-width="${1.5/k}" stroke-linecap="round" opacity=".95"/>`).join(''):''}</g>
   ${c.st.map(([sx,sy],i)=>`<circle cx="${sx}" cy="${sy}" r="${on?(c.pol===i?7:5)/k*.8:1.3/k}" fill="${on?(c.pol===i?'#ffe27a':'#fff'):'#dfe6ff'}" opacity="${on?1:.55}"${on?' filter="url(#chartGlow)"':''}/>`).join('')}
   ${on?`<text class="cn" x="150" y="${Math.max(...c.st.map(p=>p[1]))+28}" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="${12.5/k}" fill="#ffe27a" paint-order="stroke" stroke="#0b1630" stroke-width="${4/k}">${c.n()}</text>`:''}
   ${on&&c.pol!==undefined?`<text class="cn" x="${c.st[c.pol][0]+14}" y="${c.st[c.pol][1]-12}" font-family="Nunito,sans-serif" font-weight="800" font-size="${10.5/k}" fill="#fff" paint-order="stroke" stroke="#0b1630" stroke-width="${3.5/k}">${_t('Полярная')}</text>`:''}</g>`};
 return `<div class="chartstage"><svg class="chart" id="chart" viewBox="0 0 800 540" role="img" aria-label="${_t('Звёздная карта')}"><defs>
  <radialGradient id="chartBg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1a2b55"/><stop offset="1" stop-color="#081226"/></radialGradient>
  <filter id="chartGlow" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  ${bg}
   <path d="M${CHART_IMG?28:0} 330H${CHART_IMG?772:800}" stroke="#9fc3ff" stroke-width="1.5" stroke-dasharray="8 8" opacity=".45"/>
  <g class="skylab" font-family="Nunito,sans-serif" font-weight="800" font-size="15" fill="#9fc3ff" opacity=".8"><text x="44" y="320">↑ ${_t('Северное небо')}</text><text x="44" y="352">↓ ${_t('Южное небо')}</text><text x="${CHART_IMG?740:784}" y="324" text-anchor="end" font-size="12">${_t('небесный экватор')}</text></g>
  ${SKY.map(one).join('')}
  ${CHART_IMG?'':'<rect x="2" y="2" width="796" height="536" rx="14" fill="none" stroke="#c9a45f" stroke-width="4"/>'}</svg>
  <div class="chartui ctop"><h2>${_t('Звёздный атлас')}</h2>${got.length?`<span class="chartcount" id="chartcount">${F(_t('Созвездий на карте: {0}'),got.length)}</span><span class="charttip" id="charttip" hidden></span>`:''}</div>
  <div class="chartui cbot">${got.length?`<button type="button" class="btn sm eyebtn" id="chartgame" title="${_t('Игра: найди созвездие')}" aria-label="${_t('Игра: найди созвездие')}">${SCOPE_ICON}</button><button type="button" class="btn sm eyebtn ghostbtn" id="chartall" title="${_t('Показать все линии')}" aria-label="${_t('Показать все линии')}">${EYE_ICON}</button>`:`<span class="chartcount">${_t('Пока пусто. Созвездия собирают ночью у костра.')}</span>`}</div></div>`};

/* the field notebook shows only what the explorer has already earned: no spoilers */
const notebook=()=>{const st=STAMPS.filter(s=>S.stamps.includes(s.k)),sky=SKY.filter(c=>(S.sky||[]).includes(c.id)),notes=NOTES.filter(n=>(S.notes||[]).includes(n.id)).concat(S.snote?[{id:'sv',t:snoteText,x:43,y:5}]:[]),pc=Math.min(5,S.res.piece||0);
 const empty=t=>`<p class="nbempty">${t}</p>`;
 modal(`<h2 class="nbtitle">${F(_t('Полевая книжка: {0}'),'<span id="nbname"></span>')}</h2>${rankLine()}
 <h3>${_t('Печати')}</h3>${st.length?`<div class="stamps">${st.map(s=>`<figure>${STAMPIMG(s.k)}<figcaption>${s.n()}</figcaption></figure>`).join('')}</div>`:empty(_t('Пока пусто. Печать ставят за каждый пройденный урок.'))}
 <h3>${_t('Звёздный атлас')}</h3><button type="button" class="atlasthumb" id="atlasopen"><img src="img/ui/starchart.jpg" alt=""><span>${sky.length?F(_t('✨ Открыть звёздную карту · созвездий: {0}'),sky.length):_t('✨ Открыть звёздную карту')}</span></button>${sky.length?'':empty(_t('Пока пусто. Созвездия собирают ночью у костра.'))}
 <h3>${_t('Тайные записки')}</h3>${notes.length?`<div class="tubes">${notes.map(n=>`<button type="button" class="tube ${(n.id==='sv'?S.done.survey:(S.found||[]).includes(n.id))?'done':''}" data-n="${n.id}" aria-label="${_t('Тайная записка')}"><img src="img/objects/note.webp" alt="">${(n.id==='sv'?S.done.survey:(S.found||[]).includes(n.id))?'<span class="tok">✓</span>':''}</button>`).join('')}</div><div class="secret" id="notetext" hidden></div>`:empty(_t('Пока пусто. Иногда хранители передают тайные записки.'))}
 ${S.done.post||S.gat?`<h3>${_t('Путь по гати')}</h3><div class="tubes"><button type="button" class="tube ${S.done.gate4?'done':''}" id="gatopen" aria-label="${_t('Путь по гати')}" aria-expanded="false"><img src="img/items/scroll.webp" alt="">${S.done.gate4?'<span class="tok">✓</span>':''}</button></div><div class="secret" id="gattext" hidden><b>${_t('От азимутного столба:')}</b><ol class="gatol">${GATLEGS.map(([a,n],i)=>`<li><b>${a}°</b> · ${metres(n*(a%90?141.4:100))}${i===GATLEGS.length-1?' — '+_t('и ты у ворот'):''}</li>`).join('')}</ol>${S.done.gate4?`<small>✓ ${_t('Гать пройдена')}</small>`:''}</div>`:''}
 ${S.riddle?`<h3>${_t('Загадка клада')}</h3><div class="secret"><p>${RIDDLE()}</p>${S.treasure?'':`<button type="button" class="btn sm" id="nbexam">🗺 ${_t('Карта острова клада')}</button>`}</div>`:''}
 ${S.treasure?`<button type="button" class="btn gold2" id="nbcert">📜 ${_t('Моя грамота')}</button>`:''}
 <h3>${_t('Куски старого плана')}</h3>${pc?`<div class="pieces">${Array.from({length:pc},(_,i)=>PIECE(i+1,true)).join('')}</div>`:empty(_t('Пока пусто. Кусок плана ждёт тебя в конце каждой области.'))}
 <p class="tip">${F(_t('День {0} · пройдено {1}'),S.day,metres(S.dist))}</p>`);nameLine();notebookBind()};
/* notebook: the star chart opens big on top; a scroll unrolls its note */
const notebookBind=()=>{{const e=$('#nbexam');if(e)e.onclick=examOpen}const a=$('#atlasopen');if(a)a.onclick=chartOpen;
 /* the boardwalk route is folded like a secret note: tap the scroll to unroll it */
 {const g=$('#gatopen'),t=$('#gattext');if(g&&t)g.onclick=()=>{t.hidden=!t.hidden;g.classList.toggle('open',!t.hidden);g.setAttribute('aria-expanded',String(!t.hidden));SND.play('pick')}}const c=$('#nbcert');if(c)c.onclick=certificate;
 $$('.tube[data-n]').forEach(b=>b.onclick=()=>{const n=b.dataset.n==='sv'?{id:'sv',t:snoteText}:NOTES.find(v=>v.id===b.dataset.n),box=$('#notetext'),same=!box.hidden&&box.dataset.n===n.id;
  $$('.tube[data-n]').forEach(x=>x.classList.remove('open'));if(same){box.hidden=true;return}
  b.classList.add('open');box.dataset.n=n.id;box.hidden=false;box.innerHTML=n.id==='sv'?`<p>${n.t()}</p><small>${S.done.survey?'✓ '+_t('Землемер найден'):_t('Землемер ещё не найден')}</small>`:`<p>${n.t()}</p><small>${(S.found||[]).includes(n.id)?'✓ '+_t('Тайник найден'):_t('Тайник ещё не найден')}</small>`;SND.play('pick')})};
const chartBox=document.createElement('div');chartBox.className='chartview';chartBox.hidden=true;document.body.appendChild(chartBox);
let chartAfter=null;
const chartOpen=(opt={})=>{chartAfter=opt.onClose||null;chartBox.innerHTML=`<div class="chartwrap"><button type="button" class="bigx" id="chartx" aria-label="${_t('Закрыть')}">✕</button>${starChart()}</div>`;chartBox.hidden=false;chartBind(opt);omTrack('chart/open');
 $('#chartx').onclick=chartClose;chartBox.onclick=e=>{if(e.target===chartBox)chartClose()}};
const chartClose=()=>{chartBox.hidden=true;chartBox.innerHTML='';const f=chartAfter;chartAfter=null;if(f)f()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!chartBox.hidden){e.preventDefault();e.stopImmediatePropagation();chartClose()}},true);
/* "find them yourself": lines and names hide; a tap on a constellation shows just that one */
/* the star chart: point at (or tap) a constellation to see it; the eye shows them all;
   the telescope starts a game — "Find: …" — tap the right group of stars */
const chartBind=(opt={})=>{const ch=$('#chart'),gb=$('#chartgame'),ab=$('#chartall'),tip=$('#charttip'),cnt=$('#chartcount');if(!ch||!gb)return;
 let game=null;const C=id=>SKY.find(c=>c.id===id);
 const say=(t,cls)=>{tip.hidden=false;if(cnt)cnt.hidden=true;ch.parentNode.classList.add('gameon');tip.className='charttip '+(cls||'');tip.innerHTML=t};
 const ask=()=>{const id=game.order[game.i];say(F(_t('Найди: {0}'),`<b>${C(id).n()}</b>`)+` <span class="gcount">${game.i+1} / ${game.order.length}</span>`)};
 const stop=()=>{game=null;ch.classList.remove('game');ch.querySelectorAll('.cg').forEach(g=>g.classList.remove('shown','bad'));tip.className='charttip';tip.innerHTML='';tip.hidden=true;if(cnt)cnt.hidden=false;ch.parentNode.classList.remove('gameon');ch.classList.add('all');ab.classList.add('on');gb.innerHTML=SCOPE_ICON;gb.title=_t('Игра: найди созвездие');gb.setAttribute('aria-label',gb.title);ab.hidden=false};
 gb.onclick=()=>{if(game){stop();return}
  /* a round asks for three constellations at most; each round picks a new three */
  const got=(S.sky||[]).slice();S.cgn=(S.cgn||0)+1;save();game={order:shuffle(got.map(v=>({v})),S.day*13+got.length+S.cgn*7).map(r=>r.v.v).slice(0,3),i:0,miss:0};
  ch.classList.add('game');ch.classList.remove('all');ab.classList.remove('on');ab.hidden=true;ch.querySelectorAll('.cg').forEach(g=>g.classList.remove('shown','bad'));
  gb.innerHTML=STOP_ICON;gb.title=_t('Закончить игру');gb.setAttribute('aria-label',gb.title);ask();SND.play('open');omTrack('chart/game')};
 ab.onclick=()=>{const on=ch.classList.toggle('all');ab.classList.toggle('on',on)};
 ch.querySelectorAll('.cg.got').forEach(g=>g.addEventListener('click',()=>{
  if(!game){if(!ch.classList.contains('all'))g.classList.toggle('shown');return}
  if(g.classList.contains('shown'))return;
  const want=game.order[game.i];
  if(g.dataset.c===want){g.classList.add('shown');SND.play('ok');game.i++;
   if(game.i>=game.order.length){say((game.miss?F(_t('Все найдены! Ошибок: {0}.'),game.miss):_t('Все найдены без единой ошибки! ⭐'))+(opt.game?'':` <button type="button" class="btn sm" id="chartagain">${_t('Ещё раз')}</button>`),'win');SND.play('fanfare');omTrack('chart/win-'+game.miss);if(opt.onWin)opt.onWin(game.miss);
    /* at the campfire the game is played once a night; replays are in the field notebook */
    const ag=$('#chartagain');if(ag)ag.onclick=()=>{stop();gb.click()};if(opt.game)gb.hidden=true;game.done=true;return}
   setTimeout(()=>{if(game&&!game.done)ask()},500)}
  else{game.miss++;SND.play('bad');g.classList.add('bad');say(F(_t('Это {0}. Попробуй ещё!'),`<b>${LANG==='en'?C(g.dataset.c).n().replace(/^The /,'the '):C(g.dataset.c).n()}</b>`),'no');
   setTimeout(()=>{g.classList.remove('bad');if(game&&!game.done)ask()},1400)}}));
 /* opened from the notebook: the eye is on, so the found constellations are shown at once */
 if(opt.game)gb.click();else{ch.classList.add('all');ab.classList.add('on')}};
/* the explorer's name in the notebook: tap the pencil to change it */
/* what to do for the next plaque: pass the next area and open its gate */
const rankHow=k=>[0,_t('пройди окрестности Старого дуба и открой ворота у моста'),_t('пройди Поляну землемера и открой ворота у верёвочного моста'),_t('пройди Звёздную поляну и открой ворота у ручья Светлого'),_t('пройди Азимутную гать и открой ворота у ручья Гремучего'),_t('пройди Холмы Крота и получи последний кусок плана у Старого маяка')][k];
const rankLine=()=>{const n=rankN();/* the whole ladder in a row: passed ranks bright, the current one framed, the next ones dimmed */
 return `<div class="rkrow" role="list">${RANKS.map((_,k)=>`<div class="rk ${k<n?'rk-got':k===n?'rk-now':'rk-next'}" role="listitem" title="${rankName(k)}">${rankPlaque(k,44)}<small>${rankName(k)}</small></div>`).join('')}</div>${n<5?`<p class="nbnext">${F(_t('Как получить «{0}»: {1}.'),`<b>${rankName(n+1)}</b>`,rankHow(n+1))}</p>`:''}`};
const nameLine=()=>{const b=$('#nbname');if(!b)return;
 b.innerHTML=`<button type="button" class="nbedit" title="${_t('Изменить имя')}"><span>✎</span>${heroName()}</button>`;
 b.querySelector('button').onclick=()=>{b.innerHTML=`<input id="nbin" maxlength="24" autocomplete="off" value="${(S.name||'').replace(/"/g,'&quot;')}" placeholder="${defName()}" aria-label="${_t('Имя следопыта')}"><button type="button" class="btn sm" id="nbok">✓ ${_t('Сохранить')}</button>`;
  const i=$('#nbin'),ok=()=>{S.name=i.value.trim().slice(0,24);save();omTrack('rename');nameLine()};i.focus();i.select();
  $('#nbok').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ok()}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();nameLine()}}}};

/* ───────── end of the area ───────── */
/* three stars per area, each for its own thing: Explorer (the area is passed), Expert (gate quiz with at most 1 mistake),
   Pathfinder (a surprise ✦ or a secret note's cache found in this area — can be earned later, too) */
const areaOfX=x=>x<=11?1:x<=24?2:x<=37?3:x<=51?4:5,GATEOF={1:'gate',2:'gate2',3:'gate3',4:'gate4',5:'light'};
const pathFound=a=>EVENTS.some(e=>areaOfX(e.x)===a&&(S.ev||[]).includes(e.id))||NOTES.some(n=>areaOfX(n.x)===a&&(S.found||[]).includes(n.id));
const areaStars=a=>{const m=(S.gm||{})[GATEOF[a]];return {exp:m!=null&&m<=1,miss:m||0,path:pathFound(a)}};
const lateStar=x=>{const a=areaOfX(x);S.pf=S.pf||{};if(areaDone(a)&&!S.pf[a]&&pathFound(a)){S.pf[a]=true;save();setTimeout(()=>toast(F(_t('★ Звезда «Следопыт» за область {0}!'),a)),400)}};
const win=area=>{S.areas=S.areas||{};const start=area===1?1:(S.areaStart||1),days=S.day-start+1,first=!S.areas['a'+area];
 S.areas['a'+area]={days};if(area===1)S.won=true;S.areaStart=S.day;save();
 const st=areaStars(area);S.pf=S.pf||{};S.pf[area]=st.path;save();
 if(first){omTrack(`area-done/a${area}/days-${days}`);omTrack(`area-time/a${area}/`+omBucket((Date.now()-S.t0)/60000))}
 SND.play('fanfare');const girl=S.av===0;
 const said=area===1?F(girl?_t('Ты прошла первую область острова за {0} дн. и прошагала {1}.'):_t('Ты прошёл первую область острова за {0} дн. и прошагал {1}.'),days,metres(S.dist))
  :area===2?F(girl?_t('Ты прошла Поляну землемера за {0} дн. Всего ты прошагала {1}.'):_t('Ты прошёл Поляну землемера за {0} дн. Всего ты прошагал {1}.'),days,metres(S.dist))
  :area===3?F(girl?_t('Ты прошла Звёздную поляну за {0} дн. Всего ты прошагала {1}.'):_t('Ты прошёл Звёздную поляну за {0} дн. Всего ты прошагал {1}.'),days,metres(S.dist))
  :area===4?F(girl?_t('Ты прошла Азимутную гать за {0} дн. Всего ты прошагала {1}.'):_t('Ты прошёл Азимутную гать за {0} дн. Всего ты прошагал {1}.'),days,metres(S.dist))
  :F(girl?_t('Ты прошла Холмы Крота за {0} дн. Всего ты прошагала {1}.'):_t('Ты прошёл Холмы Крота за {0} дн. Всего ты прошагал {1}.'),days,metres(S.dist));
 const T3=_t('Путешественник|Знаток|Следопыт').split('|'),STAR=(on,h,d)=>`<div class="star3 ${on?'on':''}"><span>★</span><b>${h}</b><small>${d}</small></div>`;
 const starRow=`<div class="stars3">${STAR(true,T3[0],_t('Область пройдена'))}${STAR(st.exp,T3[1],st.exp?(st.miss?_t('Всего одна ошибка у ворот'):_t('У ворот без ошибок')):F(_t('Ошибок у ворот: {0}. Нужно не больше одной'),st.miss))}${STAR(st.path,T3[2],st.path?(girl?_t('Ты нашла тайное место'):_t('Ты нашёл тайное место')):_t('Здесь что-то спрятано: ищи мерцание ✦ и тайники из записок'))}</div>`;
 const next=area===1?`<h3>${_t('Вперёд!')}</h3><p>${_t('За мостом — Поляна землемера. Бобр-землемер научит тебя масштабу и измерению расстояний.')}</p>`
  :area===2?`<h3>${_t('Вперёд!')}</h3><p>${_t('За верёвочным мостом — Звёздная поляна: Светлячок Искорка и Енот Румб научат тебя находить стороны горизонта по компасу, Солнцу и звёздам.')}</p>`
  :area===3?`<h3>${_t('Вперёд!')}</h3><p>${_t('За ручьём Светлым — Азимутная гать: зыбкое болото в тумане. Там ходят по азимуту, в градусах, — Енот Румб научит.')}</p>`
  :area===4?`<h3>${_t('Вперёд!')}</h3><p>${_t('За ручьём Гремучим — Холмы Крота. Крот Нивелир научит тебя читать высоты и горизонтали, а у маяка ждёт последний кусок плана.')}</p>`
  :`<h3>${_t('Все пять кусков!')}</h3><p>${_t('Теперь у тебя весь старый план. Сложи куски — и узнаешь, где спрятан клад!')}</p>`;
 modal(`<div class="reward"><div class="winpics"><img src="img/heroes/hero${S.av}_cheer.webp" alt="" class="cheer"><div class="pc">${PIECE(area,true)}</div></div><h2>${F(_t('Ура, {0}!'),heroName())}</h2>
  <p>${said}</p>${first?`<p class="rankup">${rankPlaque(null,40)} ${F(_t('Новое звание: {0}!'),`<b>${rankName()}</b>`)}</p>`:''}${starRow}
  <div class="next">${next}</div>
  <div class="mbtns"><button class="btn ghost" id="mnb">${_t('Полевая книжка')}</button><button class="btn" id="mok">${area===5?_t('Сложить план'):_t('Вперёд!')}</button></div></div>`,area===5?()=>setTimeout(finale,200):null);
 const nb=$('#mnb');if(nb)nb.onclick=notebook};
