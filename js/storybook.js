/* Storybook: every visual element of the game on one page, drawn by the game's own code.
   storybook.html loads the game in "storybook mode" (window.__omSB: fresh state, nothing saved)
   inside a hidden box, then this file reads window.__om.sb() and builds the catalog.
   Each card shows the element and the name to use in code. */
(function(){
 const C=window.__om&&window.__om.sb&&window.__om.sb();
 const root=document.getElementById('sb');
 if(!C){root.innerHTML='<p>Game code did not load.</p>';return}
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const en=window.LANG==='en',L=(ru,e)=>en?e:ru;
 const sections=[];
 const sec=(id,title,intro,html)=>sections.push({id,title,intro,html});
 const card=(name,code,body,cls)=>`<figure class="sbc ${cls||''}" data-q="${esc((name+' '+code).toLowerCase())}"><div class="sbv">${body}</div><figcaption><b>${esc(name)}</b><code>${esc(code)}</code></figcaption></figure>`;
 const grid=(cards,cls)=>`<div class="sbg ${cls||''}">${cards.join('')}</div>`;
 const img=src=>`<img src="${src}" alt="" loading="lazy">`;
 const svg=(inner,vb)=>`<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
 const safe=f=>{try{return f()}catch(e){return null}};

 /* 1. foundations, read from the :root rule of css/style.css */
 const vars={};
 for(const sh of document.styleSheets){let rules;try{rules=sh.cssRules}catch(e){continue}
  for(const r of rules)if(r.selectorText===':root')for(const p of r.style)if(p.startsWith('--'))vars[p]=r.style.getPropertyValue(p).trim()}
 const colors=Object.entries(vars).filter(([k,v])=>/^#|rgb|hsl/.test(v));
 const fs=Object.entries(vars).filter(([k])=>k.startsWith('--fs-'));
 const sp=Object.entries(vars).filter(([k])=>k.startsWith('--sp-'));
 sec('found',L('Основа','Foundations'),L('Цвета, шрифты и отступы из css/style.css (:root). Меняются в одном месте — меняется вся игра.','Colours, fonts and spacing from css/style.css (:root). Change them in one place and the whole game follows.'),
  `<h3>${L('Цвета','Colours')}</h3>`+grid(colors.map(([k,v])=>card(k.slice(2),`var(${k}) · ${v}`,`<div class="sw" style="background:${v}"></div>`)),'sm')+
  `<h3>${L('Шрифты','Fonts')}</h3>`+grid([card('Podkova','var(--disp) · '+L('заголовки','headings'),`<div style="font-family:var(--disp);font-weight:800;font-size:30px;color:var(--parch)">${L('Тайна старого плана','The Secret of the Old Map')}</div>`),
   card('Nunito','var(--text) · '+L('весь текст','all text'),`<div style="font-family:var(--text);font-size:17px">${L('Иди 300 м по азимуту 90°, потом на север.','Walk 300 m on a bearing of 90°, then north.')}</div>`)],'wide')+
  `<h3>${L('Размеры текста','Type scale')}</h3>`+`<div class="sbrows">${fs.map(([k,v])=>`<div class="sbrow" data-q="${k}"><code>${k} · ${v}</code><span style="font-size:${v}">${L('Лесные скауты','Forest Scouts')}</span></div>`).join('')}</div>`+
  `<h3>${L('Отступы','Spacing')}</h3>`+`<div class="sbrows">${sp.map(([k,v])=>`<div class="sbrow" data-q="${k}"><code>${k} · ${v}</code><i class="bar" style="width:${v}"></i></div>`).join('')}</div>`+
  `<h3>${L('Правила','Rules')}</h3><ul class="sbrules"><li>${L('Текст на картинках — не меньше 17 единиц при ширине 600.','Text in pictures: at least 17 units in a 600-wide viewBox.')}</li><li>${L('Главная кнопка — золотая; второстепенная — контурная; тихие действия — ссылки.','Main action: gold button; secondary: outlined; quiet actions: links.')}</li><li>${L('Кнопки в ряд — одного размера и с равными промежутками.','Buttons in a row: same size, equal gaps.')}</li><li>${L('Два стиля картинок: мягкий рисованный для сцен, чистый объясняющий для схем.','Two picture styles: soft illustrated for scenes, clean explanatory for diagrams.')}</li></ul>`);

 /* 2. brand */
 sec('brand',L('Логотип','Brand'),L('Логотип на двух языках и картинка для соцсетей.','The logo in both languages and the share picture.'),
  grid([card(L('Логотип RU','Logo RU'),'img/ui/logo.webp',img('img/ui/logo.webp')),card(L('Логотип EN','Logo EN'),'img/ui/logo_en.webp',img('img/ui/logo_en.webp')),card(L('Картинка для соцсетей','Share image'),'img/ui/share.jpg · 1200×630',img('img/ui/share.jpg'))],'wide'));

 /* 3. characters */
 const heroes=[];for(const a of [0,1])for(const f of ['S','N','E','cheer'])heroes.push(card(`${a?L('Следопыт','Boy explorer'):L('Следопытка','Girl explorer')} · ${f}`,`img/heroes/hero${a}_${f}.webp`,img(`img/heroes/hero${a}_${f}.webp`)));
 sec('people',L('Герои','Characters'),L('Герой в четырёх видах (на карте поворачивается), аватары и хранители островa.','The explorer in four views (turns on the map), avatars and the island keepers.'),
  grid([card(L('Аватар 0','Avatar 0'),'img/heroes/kid0.webp',img('img/heroes/kid0.webp')),card(L('Аватар 1','Avatar 1'),'img/heroes/kid1.webp',img('img/heroes/kid1.webp')),...heroes])+
  `<h3>${L('Хранители','Keepers')}</h3>`+grid(Object.entries(C.PEOPLE).map(([k,p])=>card(`${p.n()} — ${p.r()}`,`PEOPLE.${k}.p()`,`<div class="sbpor">${p.p()}</div>`))));

 /* 4. items, tools, resources */
 sec('items',L('Предметы','Items'),L('Находки, инструменты и предметы из рюкзака.','Finds, tools and backpack items.'),
  grid(['bino','compass','lantern','needle','notebook','piece','rope','ruler','scroll'].map(k=>card(k,`img/items/${k}.webp`,img(`img/items/${k}.webp`))))+
  `<h3>${L('Ресурсы','Resources')}</h3>`+grid(Object.entries(C.RES).map(([k,r])=>card(r.n(),`RES.${k}`,svg(safe(()=>r.i())||'','-24 -24 48 48'))),'sm')+
  `<h3>${L('Инструменты','Tools')}</h3>`+grid(C.TOOLS.map(t=>card(t.n(),`TOOLS · ${t.k}`,`<p class="sbtxt">${esc(t.d?t.d():'')}</p>`)),'wide'));

 /* 5. map: terrain tiles, legend, objects, the whole plan */
 sec('map',L('Карта','Map'),L('Клетки местности (ART.tile), условные знаки, объекты на плане и весь план острова.','Terrain tiles (ART.tile), map symbols, objects on the plan and the whole island plan.'),
  grid(Object.entries(C.TER).map(([k,t],i)=>card(`${t.n()} '${k}'`,`tile('${k}',x,y,64,seed) · ${L('шагов','cost')} ${t.c}`,('=br'.includes(k)?`<div class="sbsym">${safe(()=>C.sym(k,96))||''}</div>`:svg(safe(()=>C.tile(k,0,0,64,i*7+3))||'','0 0 64 64')))),'sm')+
  `<h3>${L('Условные знаки (легенда)','Map symbols (legend)')}</h3>`+grid(C.LEGEND().map(([k,n])=>card(n,`sym('${k}',size) · LEGEND`,`<div class="sbsym">${safe(()=>C.sym(k,96))||''}</div>`)),'sm')+
  `<h3>${L('Объекты','Objects')}</h3>`+grid(['anthill','boat','brookbridge','burrow','cairn','camp','chest','chestground','gate','gateOpen','hut','lighthouse','log','mill','note','oak','pine','plankbridge','post','rocks','ropebridge','scope','ship','sign','spring','stone','sundial','table','tower','treasure','well'].map(k=>card(k,`img/objects/${k}.webp`,img(`img/objects/${k}.webp`))),'sm')+
  `<h3>${L('Знаки карты клада','Treasure-map signs')}</h3>`+grid(Object.entries(C.EXS).map(([k,v])=>card(k,`EXS.${k}`,svg(v,'-75 -60 150 120'))),'sm')+
  `<h3>${L('Весь план острова','The whole island plan')}</h3>`+`<div class="sbwide">${svg(C.plan()+C.objSprites([0,99]),`0 0 ${C.W*C.T} ${C.H*C.T}`)}</div>`);

 /* 6. ranks and stamps */
 sec('ranks',L('Звания и печати','Ranks and stamps'),L('Шесть званий (по числу пройденных областей) и печати за этапы.','Six ranks (by areas done) and stamps for milestones.'),
  grid([0,1,2,3,4,5].map(n=>card(C.rankName(n),`rankPlaque(${n}) · img/ranks/r${n}.webp`,C.rankPlaque(n,96)))) +
  `<h3>${L('Печати','Stamps')}</h3>`+grid(C.STAMPS.map(s=>card(s.n(),`STAMPS · ${s.k} · img/stamps/${s.k}.webp`,img(`img/stamps/${s.k}.webp`))),'sm'));

 /* 7. UI components, built with the game's own classes */
 const ui=[
  card(L('Главная кнопка','Main button'),'.btn',`<button class="btn">${L('В путь!','Let’s go!')}</button>`),
  card(L('Второстепенная','Secondary'),'.btn.ghost',`<button class="btn ghost">${L('Позже','Later')}</button>`),
  card(L('Маленькая','Small'),'.btn.sm / .btn.sm.ghost',`<button class="btn sm">1</button> <button class="btn sm ghost">2</button> <button class="btn sm ghost">3</button>`),
  card(L('Действие «копать»','Dig action'),'.btn.gold2',`<button class="btn gold2">⛏ ${L('Копать здесь','Dig here')}</button>`),
  card(L('Кнопки окна','Modal buttons'),'.mbtns',`<div class="mbtns"><button class="btn ghost">${L('Позже','Later')}</button><button class="btn">${L('Дальше','Next')} →</button></div>`),
  card(L('Фишка в шапке','Header chip'),'.chip',`<div class="stats"><div class="chip"><span>${L('День','Day')}</span><b>3</b></div><div class="chip"><span>${L('Пройдено','Walked')}</span><b>1,2 км</b></div></div>`),
  card(L('Подсказка','Tip'),'.tip',`<p class="tip">${L('Нажми на кусок, потом на его место.','Tap a piece, then its place.')}</p>`),
  card(L('Ответ: верно','Feedback: right'),'.exfb.ok',`<p class="exfb ok">${L('Подходит!','It fits!')}</p>`),
  card(L('Ответ: неверно','Feedback: wrong'),'.exfb.bad',`<p class="exfb bad">${L('Не подходит.','It doesn’t fit.')}</p>`),
  card(L('Записка','Note'),'.riddle',`<div class="riddle"><img src="img/objects/note.webp" alt=""><p>${L('«От маяка иди 400 м по азимуту 0°…»','“From the lighthouse walk 400 m at 0°…”')}</p></div>`),
  card(L('Реплика героя','Speech block'),'.who',`<div class="who">${C.PEOPLE.hatch.p()}<p><b>${C.PEOPLE.hatch.n()}</b> ${L('Каждый знак на плане что-то значит.','Every symbol on the plan means something.')}</p></div>`),
  card(L('Ряд званий','Rank row'),'rankLine()',`<div class="sbnb">${safe(()=>C.rankLine())||''}</div>`)];
 sec('ui',L('Элементы интерфейса','UI components'),L('Кнопки, фишки, подсказки, ответы, записки — в стилях игры.','Buttons, chips, tips, feedback, notes — in the game’s styles.'),grid(ui,'wide'));

 /* 8. diagrams: every lesson picture, called with default arguments */
 let dg='';
 for(const [ns,obj] of Object.entries(C.diagrams)){const cs=[];
  for(const [k,f] of Object.entries(obj||{})){if(typeof f!=='function')continue;
   let out=safe(()=>f());if(typeof out!=='string'||out.indexOf('<svg')<0)out=safe(()=>f(true));
   if(typeof out==='string'&&out.indexOf('<svg')>=0)cs.push(card(`${ns}.${k}`,`${ns}.${k}()`,`<div class="sbdg">${out}</div>`))}
  if(cs.length)dg+=`<h3>${ns}</h3>`+grid(cs,'wide')}
 sec('diag',L('Схемы уроков','Lesson diagrams'),L('Все объясняющие картинки. Имя — это функция в js/game/.','Every explanatory picture. The name is the function in js/game/.'),dg);

 /* 9. finale pieces */
 const T=C.tornMap(),vb=T.vb;
 sec('finale',L('Финал','Finale'),L('Карта острова клада, рваные куски пазла и живые сцены.','The Treasure Island map, the torn puzzle pieces and live scenes.'),
  `<div class="sbwide sbexam">${C.exMap(false)}</div><h3>${L('Куски карты','Map pieces')}</h3>`+
  `<svg width="0" height="0" style="position:absolute"><defs><g id="sbex">${C.exMap(false,true)}</g>${[0,1,2,3,4].map(n=>`<clipPath id="sbtp${n}"><polygon points="${T.P[n]}"/></clipPath>`).join('')}</defs></svg>`+
  grid([0,1,2,3,4].map(n=>card(L('Кусок ','Piece ')+(n+1),`tornMap().P[${n}]`,`<svg viewBox="${T.B[n].join(' ')}"><g clip-path="url(#sbtp${n})"><use href="#sbex"/><polygon points="${T.P[n]}" fill="none" stroke="#fbf3dc" stroke-width="7"/></g></svg>`)),'sm')+
  `<h3>${L('Живые сцены','Live scenes')}</h3><p class="sbtxt">${L('Открываются поверх страницы настоящим кодом игры (прогресс не сохраняется).','They open over this page with the real game code (nothing is saved).')}</p>`+
  `<div class="sblive">${[['finale',L('Пазл и карта клада','Puzzle and treasure map')],['treasureScene',L('Клад найден','Treasure found')],['certificate',L('Грамота','Certificate')]].map(([f,n])=>`<button class="btn ghost" data-live="${f}">${n}</button>`).join('')}</div>`);

 /* page: nav + sections + search */
 root.innerHTML=`<aside class="sbnav"><div class="sbtitle">${L('Лесные скауты','Forest Scouts')}<small>Storybook</small></div>
  <input id="sbq" type="search" placeholder="${L('Найти…','Search…')}" aria-label="${L('Найти','Search')}">
  <nav>${sections.map(s=>`<a href="#${s.id}">${s.title}</a>`).join('')}</nav>
  <div class="sblang"><button type="button" data-l="ru" class="${en?'':'on'}">RU</button><button type="button" data-l="en" class="${en?'on':''}">EN</button></div></aside>
  <div class="sbmain">${sections.map(s=>`<section id="${s.id}"><h2>${s.title}</h2><p class="sbintro">${s.intro}</p>${s.html}</section>`).join('')}</div>`;
 document.getElementById('sbq').oninput=e=>{const q=e.target.value.trim().toLowerCase();document.querySelectorAll('[data-q]').forEach(c=>c.hidden=!!q&&!c.dataset.q.includes(q))};
 document.querySelectorAll('.sblang [data-l]').forEach(b=>b.onclick=()=>window.setLang(b.dataset.l));
 document.querySelectorAll('[data-live]').forEach(b=>b.onclick=()=>{const f=window.__om[b.dataset.live];if(f)f()});
})();
