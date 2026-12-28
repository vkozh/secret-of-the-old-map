/* «Тайна старого плана» — The side panel card: lessons, quizzes, rewards.
   Part of the game code in js/game/, loaded in order by index.html; all parts share one scope. */
/* ───────── panel card ───────── */
let cur=null; /* {id, mode:'lesson'|'quiz', step, queue, qi, answered, wrong} */
const card=$('#card');
const head=who=>{const P=PEOPLE[who];return `<div class="who"><div class="por">${P.p()}</div><div><b>${P.n()}</b><small>${P.r()}</small></div></div>`};
const objName=id=>({camp:_t('Лагерь у Старого дуба'),sign:_t('Дорожный указатель'),tower:_t('Смотровая вышка'),gate:_t('Ворота у моста'),hut:_t('Хижина землемера'),mill:_t('Мельница'),gate2:_t('Ворота у верёвочного моста'),sun:_t('Солнечные часы'),stars:_t('Телескоп на Звёздной поляне'),ant:_t('Большой муравейник'),gate3:_t('Ворота у ручья Светлого'),post:_t('Азимутный столб'),survey:_t('Планшет землемера'),gate4:_t('Ворота у ручья Гремучего'),burrow:_t('Нора Крота'),cairn:_t('Тур на Кротовом холме'),spring:_t('Родник в котловине'),light:_t('Старый маяк'),orient:_t('Старт забега')})[id];

const goal=()=>{const d=S.done;
 if(!d.camp)return _t('Открой сундук Капитана Бороды в лагере.');
 if(!d.sign&&!d.tower)return _t('Найди Ежа Штриха у дорожного указателя: от лагеря иди по дороге 3 клетки на восток (В).');
 if(!d.tower)return _t('Поднимись на смотровую вышку на вершине Лысого холма. От указателя иди по дороге на север (С), а там, где дорога повернёт на восток, сверни к вершине.');
 if(!d.sign)return _t('Вернись к Ежу Штриху у дорожного указателя — он стоит у дороги, к югу (Ю) от холма.');
 if(!d.gate)return _t('Иди к воротам у моста на востоке. Барсук Засов откроет их, если ответишь на его вопросы.');
 if(!areaDone(1))return _t('Ворота открыты! Перейди мост на восток — там начинается Поляна землемера.');
 if(!d.hut&&!d.mill)return _t('Найди хижину Бобра-землемера: за мостом иди по дороге на восток (В) — хижина стоит к северу от дороги.');
 if(!d.hut)return _t('Загляни в хижину Бобра-землемера — она к северу от дороги, недалеко от большого моста.');
 if(!d.mill)return _t('Бобр ждёт тебя у мельницы на ручье. От развилки дороги иди на юг (Ю), потом на восток (В).');
 if(!d.gate2)return _t('Иди к воротам у верёвочного моста: дорога ведёт на восток (В). Барсук Засов спросит про масштаб.');
 if(!areaDone(2))return _t('Ворота открыты! Перейди верёвочный мост — дальше Звёздная поляна.');
 if(!d.sun&&!d.stars&&!d.ant)return _t('За верёвочным мостом иди по дороге на восток (В). К северу (С) от дороги, на камне, — солнечные часы Енота Румба.');
 if(!d.sun)return _t('Загляни к солнечным часам Енота Румба — они к северу (С) от дороги, сразу за верёвочным мостом.');
 if(!d.stars)return _t('Светлячок Искорка ждёт тебя у телескопа на Звёздной поляне — к северу (С) от дороги, посередине поляны.');
 if(!d.ant)return _t('Найди большой муравейник у края леса — к югу (Ю) от дороги, восточнее Комариного болота.');
 if(!S.tools.compass)return _t('Сделай настоящий компас: открой рюкзак — нужны 2 стрелки компаса. Без него Барсук не пустит на Азимутную гать.');
 if(!d.gate3)return _t('Иди к воротам у ручья Светлого на востоке (В). Барсук Засов проверит, как ты ориентируешься.');
 if(!areaDone(3))return _t('Ворота открыты! Перейди мост через ручей Светлый — дальше Азимутная гать.');
 if(!d.post)return _t('За мостом через ручей Светлый, у начала гати, стоит азимутный столб. Енот Румб ждёт тебя там.');
 if(!d.survey)return _t('Бобр-землемер снимает план на островке посреди болота. Иди по гати по азимутам Енота Румба — на гати найдёшь записку землемера.');
 if(!d.gate4)return _t('Иди к воротам у ручья Гремучего: через болото по гати — по азимутам Енота Румба (они в полевой книжке).');
 if(!areaDone(4))return _t('Ворота открыты! Перейди мост через ручей Гремучий — дальше Холмы Крота.');
 if(!d.burrow)return _t('Найди нору Крота Нивелира: за мостом иди по дороге на восток, а где она повернёт на юг, смотри направо — нора к западу от дороги.');
 if(!d.cairn)return _t('Поднимись на вершину Кротового холма к каменному туру. Легче всего подниматься с запада, по пологому склону.');
 if(!d.spring)return _t('Спустись в котловину с родником — она к юго-востоку от вершины холма.');
 if(!d.light)return _t('Иди к старому маяку на мысе: дорога ведёт туда вдоль берега на восток.');
 if(!S.treasure)return RIDDLE();
 if(!S.done.orient)return _t('Клад найден! Остров пройден весь, а твоя грамота — в полевой книжке. Енот Румб зовёт на спортивное ориентирование: встань у маяка и нажми кнопку в панели.');
 return _t('Забеги по ориентированию начинаются у маяка. Попробуй взять золото!')};

let pick=null; /* a tile the player tapped on the plan */
const idle=()=>{cur=null;if(window.__bigClose)window.__bigClose();const t=at(S.x,S.y),o=objAt(S.x,S.y);
 let h=`<div class="goal"><h3>${_t('Задание')}</h3><p>${goal()}</p></div>`;
 if(fogNear()&&canAct())h+=fogCompass();
 if(S.treasure&&S.x>=52){if(S.race)h+=`<div class="racebox"><b>🏃 ${F(_t('Забег: КП {0} из {1} · потрачено сил: {2}'),Math.min(S.race.i,S.race.pts.length-2),S.race.pts.length-2,S.race.cost||0)}</b><p>${S.race.i>=S.race.pts.length-1?_t('Все КП взяты — беги на финиш к маяку!'):F(_t('Беги к КП {0}.'),S.race.i)}</p><button type="button" class="btn sm ghost" id="rstop">${_t('Сойти с дистанции')}</button></div>`;
  else h+=`<button type="button" class="btn gold2" id="rgo">🏃 ${S.done.orient?_t('Новый забег по ориентированию'):_t('Спортивное ориентирование')}</button>`}
 if(S.riddle&&!S.treasure)h+=`<button type="button" class="btn gold2" id="dig">🗺 ${_t('Карта острова клада')}</button>`;
 h+=`<div class="here"><h3>${_t('Где ты')}</h3><div class="hp"><div class="hpic">${placePic(S.x,S.y)}</div><p>${o?`<b>${objName(o.id)}</b> · `:PLACE[S.x+','+S.y]?`<b>${PLACE[S.x+','+S.y]()}</b> · `:''}${TER[t].n()} · ${F(_t('высота {0} м'),Math.round(th(S.x,S.y)))}</p></div>`;
 if(o&&o.id==='sign'&&S.done.camp)h+=`<button class="btn sm gold2" id="rsign">${_t('Прочитать указатель')}</button> `;
 {const pr=pierAt(S.x,S.y);if(pr&&S.done.camp){const to=PIERS.filter(p=>p!==pr&&opened(p.area)&&seen.has(p.x+','+p.y));h+=to.length?to.map(p=>`<button class="btn sm boat" data-p="${p.id}">⛵ ${F(_t('Плыть: {0} · {1} силы'),p.n(),BOAT)}</button> `).join(''):`<p class="mini2">${_t('Отсюда можно плыть на лодке к другим пристаням, когда найдёшь их на берегу.')}</p>`}}
 if(o&&S.done.camp)h+=`<button class="btn sm" id="reopen">${o.id==='camp'||S.done[o.id]?_t('Повторить теорию'):_t('Поговорить')}</button>`;
 h+=`</div>`;
 if(pick)h+=tileInfo(pick[0],pick[1]);
 else h+=`<p class="tip">${_t('Нажми на любую клетку плана — узнаешь, что там и в какой она стороне от тебя.')}</p><p class="tip howto">${TOUCH?_t('Как ходить: нажми на героя — вокруг появятся стороны горизонта. Или нажми на клетку два раза подряд — герой пойдёт туда сам.'):_t('Как ходить: наведи мышку на героя — появятся стороны горизонта. Ещё можно стрелками или WASD (Q, E, Z, C — наискосок), или дважды щёлкнуть по клетке — герой пойдёт туда сам.')}</p>`;
 if(S.done.camp)h+=`<p class="tip">${TOUCH?_t('Нажми на героя — спрячешь или покажешь кружки со сторонами горизонта.'):_t('Наведи мышку на героя — появятся стороны горизонта. Или ходи стрелками (или W, A, S, D), а наискосок — клавишами Q, E, Z, C.')}</p>`;
 card.innerHTML=h;fogBind();digBind();{const g2=$('#rgo');if(g2)g2.onclick=()=>S.done.orient?raceStart():openObj('orient');const s2=$('#rstop');if(s2)s2.onclick=raceStop}const b=$('#reopen');if(b)b.onclick=()=>openObj(o.id,true);bindSign();$$('.boat').forEach(x=>x.onclick=()=>sail(PIERS.find(p=>p.id===x.dataset.p)));goShow()};
/* a picture of the place where the explorer stands: the object, a campsite, a pier, a bridge — or the map symbol of the ground */
/* the dial turns smoothly: an unwrapped angle, so 315° → 0° goes the short way */
let fogRot=null;
const fogCompass=()=>{const a=S.caz??90,n=S.cst||1;if(fogRot===null||((fogRot%360)+360)%360!==a)fogRot=a;return `<div class="fogc" id="fogc"><h3>🧭 ${_t('Туман! Иди по компасу')}</h3>
  ${glimmerSays(_t('Я посвечу тебе в тумане! Держи азимут — и не потеряешь гать. Путь из полевой книжки — здесь, под компасом.'))}
  <div class="fcrow"><svg viewBox="0 0 160 160" class="fcdial" aria-hidden="true"><title>${_t('Нажми слева или справа, чтобы повернуть')}</title><circle cx="80" cy="80" r="76" fill="#c99a5b" stroke="#3b2a1a" stroke-width="3"/><g class="fcrot" style="transform:rotate(${-fogRot}deg)"><circle cx="80" cy="80" r="66" fill="#fbf6e6"/>${[0,45,90,135,180,225,270,315].map(d=>`<text x="80" y="31" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="12" fill="${d?'#3b2a1a':'#c8432a'}" transform="rotate(${d} 80 80)">${d}</text>`).join('')}${Array.from({length:36},(_,i)=>`<path d="M80 14v${i%9?5:9}" stroke="#3b2a1a" stroke-width="${i%9?1:2}" transform="rotate(${i*10} 80 80)"/>`).join('')}</g>
   <path d="M80 6v24" stroke="#2c6fa8" stroke-width="4" stroke-linecap="round"/><path d="M80 2l-7 10h14z" fill="#2c6fa8"/><g class="fcrot" style="transform:rotate(${-fogRot}deg)"><path d="M80 44 86 80H74Z" fill="#c8432a"/><path d="M80 116 86 80H74Z" fill="#3b2a1a"/></g><circle cx="80" cy="80" r="5" fill="#f2b544" stroke="#3b2a1a"/></svg>
  <div class="fcset"><div class="fcaz"><button type="button" class="btn sm ghost" id="fcl" aria-label="−45°">⟲</button><b id="fcaz">${a}°</b><button type="button" class="btn sm ghost" id="fcr" aria-label="+45°">⟳</button></div>
   <div class="fcst" role="group" aria-label="${_t('Сколько шагов')}"><span>${_t('Шагов:')}</span>${[1,2,3].map(v=>`<button type="button" class="btn sm ${v===n?'':'ghost'}" data-n="${v}">${v}</button>`).join('')}</div>
   <button type="button" class="btn" id="fcgo">${F(_t('Идти: {0}° × {1}'),a,n)}</button></div></div>
  ${gatMini()}
  <p class="mini2">${_t('Поверни шкалу на нужный азимут и иди. Синяя черта — куда ты смотришь. Шаг прямо — 100 м, наискосок — 141 м.')}</p>${fogArea(S.x,S.y)?`<button type="button" class="btn sm ghost fcback" id="fcback">↩ ${_t('Начать путь от столба заново')}</button>`:''}</div>`};
const fogBind=()=>{const b=$('#fogc');if(!b)return;const set=v=>{const cur=S.caz??90,dl=v-cur;S.caz=(v+360)%360;fogRot=(fogRot??cur)+dl;save();
  b.querySelectorAll('.fcrot').forEach(g=>g.style.transform=`rotate(${-fogRot}deg)`);const z=$('#fcaz');if(z)z.textContent=S.caz+'°';const go=$('#fcgo');if(go){go.textContent=F(_t('Идти: {0}° × {1}'),S.caz,S.cst||1);}SND.play('tick')};
 $('#fcl').onclick=()=>set((S.caz??90)-45);$('#fcr').onclick=()=>set((S.caz??90)+45);
 /* a tap on the left half of the dial turns it like ⟲, on the right half like ⟳ */
 {const d=b.querySelector('.fcdial');if(d)d.onclick=e=>{const r=d.getBoundingClientRect();set((S.caz??90)+(e.clientX<r.left+r.width/2?-45:45))}}
 b.querySelectorAll('.fcst button').forEach(x=>x.onclick=()=>{S.cst=+x.dataset.n;save();idle()});
 /* lost in the fog: back to the azimuth post, the walked trail is wiped */
 {const bk=$('#fcback');if(bk)bk.onclick=()=>{const o=OBJ.find(v=>v.id==='post');S.x=o.x;S.y=o.y;S.face='E';S.fw=[];S.fwp=[];save();heroPos=[S.x,S.y];place();drawHero();drawFog();camera(true);idle();SND.play('open');omTrack('fog/back')}}
 $('#fcgo').onclick=()=>{const k=Object.keys(ROT).find(d=>ROT[d]===(S.caz??90));let left=S.cst||1;omTrack('fog/'+(S.caz??90));
  const step=()=>{if(left--<=0)return;const ok=tryMove(k,true);if(ok&&left>0)setTimeout(()=>{if(!cur&&$('#modal').hidden)step()},420)};step()}};
const placePic=(x,y)=>{const o=objAt(x,y),br=BRIDGES.find(b=>b.x===x&&b.y===y),c=CAMPS.find(v=>v.x===x&&v.y===y&&v.id!=='c1'),p=pierAt(x,y),d=DECOR.find(v=>v.x===x&&v.y===y);
 /* the picture file: from the object's map sprite, or a decoration, campsite, pier or bridge */
 let src=null;if(o){const m=/href="img\/([^"]+)\.webp"/.exec(SPR[(o.id==='gate'||o.id==='gate2'||o.id==='gate3')&&S.done[o.id]&&SPR.gateOpen?'gateOpen':o.spr]||'');if(m)src=m[1]}
 else if(br)src=br.pic;else if(c)src='objects/camp';else if(p)src='objects/boat';else if(d)src={well:'objects/well',tree:'objects/oak',hut:'objects/hut'}[d.t];
 return src?`<img src="img/${src}.webp" alt="">`:sym(at(x,y),72)};
const bindSign=()=>$$('#rsign,#tsign').forEach(b=>b.onclick=readSign);
const tileInfo=(x,y)=>{if(!seen.has(x+','+y)||fogHid(x,y))return `<div class="tinfo"><h3>${_t('Туман')}</h3><p>${_t('Эта часть плана ещё в тумане. Подойди ближе или найди место, откуда далеко видно.')}</p></div>`;
 const t=at(x,y),o=objAt(x,y),c=TER[t],pl=PLACE[x+','+y];let h=`<div class="tinfo"><h3>${o?objName(o.id):pl?pl()+' · '+c.n():c.n()}</h3>`;
 if(x===S.x&&y===S.y)h+=`<p>${_t('Ты здесь.')}</p>`;
 else{const s=side(S.x,S.y,x,y),dx=x-S.x,dy=y-S.y,ds=Math.hypot(dx,dy)*100;
  h+=`<p>${F(_t('Это {0} от тебя, примерно в {1}.'),DTO[s](),metres(ds))}${S.tools.ruler?' '+F(_t('На плане это {0} см.'),num((ds/100).toFixed(1))):''}</p>`;
  if(Math.max(Math.abs(dx),Math.abs(dy))===1){const b=blocked(x,y),sc=stepCost(S.x,S.y,x,y);
   h+=`<p>${b?b:F(_t('Шаг туда стоит {0} сил: {1}{2}. Нажми кружок «{3}» рядом с героем.'),sc.c,c.n().toLowerCase(),sc.sl?F(_t(' и {0} ({1})'),sc.up?_t('подъём'):_t('спуск'),'+'+sc.sl):'',DL[s]())}</p>`}}
 if(!(x===S.x&&y===S.y)&&canAct()){const r=route(x,y);if(r)h+=`<p class="rt"><b>${_t('Маршрут')}:</b> ${routeWords(r)} · ${F(_t('{0} сил'),r.cost)}${r.can<r.dirs.length?' · '+F(_t('сегодня хватит сил на {0} шагов из {1}'),r.can,r.dirs.length):''}</p>`}
 if(c.c)h+=`<p class="mini">${sym(t==='b'?'b':t,40)}<span>${F(_t('Знак: {0}. Обычная стоимость шага — {1}.'),c.n().toLowerCase(),c.c)}</span></p>`;
 if(o&&o.id==='sign'&&!(x===S.x&&y===S.y))h+=`<button class="btn sm" id="tsign">${_t('Прочитать указатель')}</button>`;
 return h+`</div>`};

const openObj=(id,again)=>{const L=LESSON[id];if(!L)return;
 const req=GATEREQ[id];
 if(id==='gate3'&&!S.done[id]&&req.every(k=>S.done[k])&&!S.tools.compass){cur=null;card.innerHTML=`${head('bolt')}<h2>${objName(id)}</h2><p>${_t('Стой! Без настоящего компаса через Азимутную гать не пройти. Сделай его в рюкзаке из двух стрелок компаса — и приходи!')}</p><button class="btn sm" id="gobp">${_t('Рюкзак')}</button>`;$('#gobp').onclick=backpack;SND.play('bad');return}
 if(req&&!S.done[id]&&!req.every(k=>S.done[k])){cur=null;card.innerHTML=`${head(LESSON[id].who)}<h2>${objName(id)}</h2><p>${id==='light'?_t('Ахой! Последний кусок плана я отдам тому, кто побывал у Крота Нивелира в норе, на вершине Кротового холма и у родника в котловине.'):id==='gate4'?_t('Стой! Сначала побывай у Енота Румба на азимутном столбе и у Бобра-землемера у его планшета.'):id==='gate'?_t('Стой! Ворота открываются только для тех, кто учился у Ежа Штриха у дорожного указателя и у Енота Румба на смотровой вышке. Приходи, когда побываешь у обоих!'):id==='gate2'?_t('Стой! Сначала побывай у Бобра-землемера в хижине и у его мельницы на ручье. Приходи, когда научишься мерить по масштабу!'):_t('Стой! Сначала побывай у солнечных часов, у телескопа на Звёздной поляне и у большого муравейника. Приходи, когда научишься ориентироваться!')}</p><p class="goal"><b>${_t('Задание')}:</b> ${goal()}</p>`;SND.play('bad');return}
 if(S.done[id]&&!again){idle();return}
 cur={id,mode:'lesson',step:0,steps:L.steps()};SND.play('open');omTrack('open/'+id);render();
 /* on phones the panel is under the plan: bring it into view */
 if(innerWidth<900&&S.done.camp)setTimeout(()=>$('.side').scrollIntoView({behavior:'smooth',block:'start'}),350)};

/* "read the lesson again" during a quiz: the lessons each quiz is about */
const REVIEW={gate:['camp','sign','tower'],gate2:['hut'],mill:['hut','mill'],gate3:['sun','stars','ant'],gate4:['post','survey'],light:['burrow','cairn','spring']};
const reviewSteps=id=>(REVIEW[id]||[id]).flatMap(k=>LESSON[k].steps().filter((st,i)=>!(k==='camp'&&i===0)).map(st=>Object.assign({},st,{who:LESSON[k].who,from:k})));
const render=()=>{if(!cur)return idle();{const gb=$('#gobtn');if(gb)gb.hidden=true;routeDraw(null)}const L=LESSON[cur.id];
 if(cur.mode==='review'){const st=cur.rsteps[cur.rstep],n=cur.rsteps.length;
  card.innerHTML=`<div class="ttl top"><h2>${st.h}</h2><span>${F(_t('шаг {0} из {1}'),cur.rstep+1,n)}</span></div>
   <div class="lhead">${head(st.who)}<span class="where">${objName(st.from)}</span></div>
   <div class="ltext bubble">${st.t}</div><div class="vis">${st.v?st.v():''}</div>
   <div class="tfoot"><div class="row1"><span class="dots">${cur.rsteps.map((_,i)=>`<i class="${i===cur.rstep?'on':''}"></i>`).join('')}</span></div>
   <div class="row2"><button class="btn ghost" id="back" ${cur.rstep?'':'disabled'}>${_t('Назад')}</button><button class="btn ghost" id="next" ${cur.rstep<n-1?'':'disabled'}>${_t('Дальше')}</button></div>
   <button class="btn backq" id="backq">${_t('Вернуться к вопросу')}</button></div>`;
  $('#back').onclick=()=>{cur.rstep--;render()};$('#next').onclick=()=>{cur.rstep++;render()};
  $('#backq').onclick=()=>{cur.mode='quiz';render()};fitVis();card.scrollTop=0;return}
 if(cur.mode==='lesson'){const st=cur.steps[cur.step],n=cur.steps.length,last=cur.step===n-1,quizNext=!S.done[cur.id];
  card.innerHTML=`<div class="ttl top"><h2>${st.h}</h2><span>${F(_t('шаг {0} из {1}'),cur.step+1,n)}</span></div>
   <div class="lhead">${head(L.who)}<span class="where">${objName(cur.id)}</span></div>
   <div class="ltext bubble">${st.t}</div><div class="vis">${st.v?st.v():''}</div>
   <div class="tfoot"><div class="row1"><span class="dots">${cur.steps.map((_,i)=>`<i class="${i===cur.step?'on':''}"></i>`).join('')}</span>${!last?`<button class="lnk" id="skip">${_t('Пропустить теорию')}</button>`:''}</div>
   <div class="row2"><button class="btn ghost" id="back" ${cur.step?'':'disabled'}>${_t('Назад')}</button><button class="btn" id="next">${last?_t('К заданиям'):_t('Дальше')}</button></div></div>`;
  if(cur.step===0&&cur.id==='camp')bindName();
  $('#back').onclick=()=>{cur.step--;render()};
  $('#next').onclick=()=>{if(!last){cur.step++;render();return}startQuiz()};
  const sk=$('#skip');if(sk)sk.onclick=startQuiz;fitVis();card.scrollTop=0;return}
 /* quiz */
 const q=cur.queue[0],L2=cur.total,doneN=cur.right;
 if(q.w){const w=q.w();
  card.innerHTML=`<div class="lhead">${head(L.who)}<span class="where">${F(_t('Вопрос {0} из {1}'),Math.min(doneN+1,L2),L2)}</span></div>
   <div class="prog"><i style="width:${doneN/L2*100}%"></i></div>
   <div class="qtools"><button class="lnk" id="theory">${_t('Повторить теорию')}</button></div>
   <h2 class="q">${q.q}</h2>${q.v?`<div class="vis">${q.v()}</div>`:''}<div class="widget">${w.html()}</div><div class="fb" id="fb" hidden></div>`;
  w.bind(ok=>result(ok,q));
  $('#theory').onclick=()=>{cur.mode='review';cur.rsteps=cur.rsteps||reviewSteps(cur.id);cur.rstep=cur.rstep||0;omTrack('review/'+cur.id);render()};
  card.scrollTop=0;return}
 const seed=hash(q.q),opts=shuffle(q.o,seed);
 card.innerHTML=`<div class="lhead">${head(L.who)}<span class="where">${F(_t('Вопрос {0} из {1}'),Math.min(doneN+1,L2),L2)}</span></div>
  <div class="prog"><i style="width:${doneN/L2*100}%"></i></div>
  <div class="qtools"><button class="lnk" id="theory">${_t('Повторить теорию')}</button></div>
  <h2 class="q">${q.q}</h2>${q.v?`<div class="vis">${q.v()}</div>`:''}
  <div class="opts ${q.img?'imgs':''}">${opts.map(p=>`<button class="opt" data-i="${p.i}">${q.img?sym(p.v,72):p.v}</button>`).join('')}</div>
  <div class="fb" id="fb" hidden></div>`;
 $$('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i,b));
 $('#theory').onclick=()=>{cur.mode='review';cur.rsteps=cur.rsteps||reviewSteps(cur.id);cur.rstep=cur.rstep||0;omTrack('review/'+cur.id);render()};
 fitVis();card.scrollTop=0};
/* right first time = tasks answered right on the first try (a task missed twice still counts once); a kind word when it went hard */
const firstTry=()=>{const n=Math.max(0,cur.total-(cur.missed?cur.missed.size:Math.min(cur.miss,cur.total)));
 return F(_t('Верных ответов с первого раза: {0} из {1}.'),n,cur.total)+(n*2<cur.total?' '+_t('Ничего страшного — ты разобрался со всеми заданиями, а это главное!'):'')};
const startQuiz=()=>{const qs=LESSON[cur.id].quiz();cur.mode='quiz';cur.queue=qs.slice();cur.total=qs.length;cur.right=0;cur.miss=0;cur.missed=new Set();render()};
const answer=(i,btn)=>{const q=cur.queue[0];if(cur.answered)return;const ok=i===0;
 $$('.opt').forEach(b=>{b.disabled=true;if(+b.dataset.i===0)b.classList.add('right')});if(!ok)btn.classList.add('wrong');result(ok,q)};
/* after any answer: feedback, and a wrong question comes back at the end */
const result=(ok,q)=>{if(cur.answered)return;cur.answered=true;const th=$('#theory');if(th)th.hidden=true;
 const fb=$('#fb');fb.hidden=false;fb.className='fb '+(ok?'ok':'no');
 fb.innerHTML=`<b>${ok?_t('Верно!'):_t('Не совсем…')}</b><p>${q.why}${ok?'':' '+_t('Этот вопрос будет ещё раз в конце.')}</p><button class="btn" id="qnext">${_t('Дальше')}</button>`;
 SND.play(ok?'ok':'bad');cur.queue.shift();if(ok)cur.right++;else{cur.queue.push(q);cur.miss++;(cur.missed=cur.missed||new Set()).add(q)}
 $('#qnext').onclick=()=>{cur.answered=false;if(cur.queue.length)render();else finish()};$('#qnext').focus({preventScroll:true});
 fb.scrollIntoView({block:'nearest',behavior:'smooth'})};
const finish=()=>{const id=cur.id,L=LESSON[id],again=!!S.done[id];S.done[id]=true;
 if(again){omTrack('again/'+id+'/miss-'+cur.miss);modal(`<div class="reward"><h2>${_t('Задания пройдены ещё раз!')}</h2><p>${firstTry()}</p><button class="btn" id="mok">${_t('Отлично!')}</button></div>`,()=>{});SND.play('fanfare');cur=null;hud();idle();return}
 if(id==='tower')S.diag=true;
 if(L.reward.tool){S.tools[L.reward.tool]=true;rulerShow()}
 Object.entries(L.reward.res).forEach(([k,v])=>S.res[k]+=v);if(!S.stamps.includes(L.reward.stamp))S.stamps.push(L.reward.stamp);
 const nt=noteFor(id);S.notes=S.notes||[];if(nt&&!S.notes.includes(nt.id))S.notes.push(nt.id);
 if(/^gate/.test(id)){S.gm=S.gm||{};S.gm[id]=cur.miss}save();omTrack('done/'+id+'/miss-'+cur.miss);const st=STAMPS.find(s=>s.k===L.reward.stamp);
 const extra=id==='tower'?`<p class="note">${_t('Вокруг героя появились промежуточные стороны: СВ, ЮВ, ЮЗ и СЗ. Теперь можно ходить наискосок!')}</p>`:id==='gate'?`<p class="note">${_t('Ворота открыты. Перейди мост!')}</p>`:id==='camp'?`<p class="note">${_t('В сундуке нашлась полевая книжка — в ней собираются печати следопыта. А ещё верёвка!')}</p>`:id==='hut'?`<p class="note"><span class="toolpic"><svg viewBox="-16 -16 32 32">${SPR.ruler}</svg></span>${_t('Бобр подарил тебе линейку землемера! Ищи её в левом нижнем углу плана — кнопка «Линейка». Нажми её, а потом нажми на две точки плана: линейка покажет расстояние между ними — в сантиметрах на плане и в метрах на местности.')}</p>`:id==='gate2'?`<p class="note">${_t('Ворота открыты. Переходи верёвочный мост!')}</p>`:'';
 modal(`<div class="reward"><div class="stamp big">${STAMPIMG(st.k)}</div><h2>${F(_t('Печать «{0}»!'),st.n())}</h2>
  <p>${firstTry()}</p>
  <div class="gets">${Object.entries(L.reward.res).map(([k,v])=>`<span>${resIcon(k)} ${RES[k].n()} +${v}</span>`).join('')}</div>${extra}
  ${nt?`<div class="secret"><img class="noteimg" src="img/objects/note.webp" alt=""><b>${_t('Тайная записка!')}</b><p>${nt.t()}</p><small>${_t('Записка сохранится в полевой книжке.')}</small></div>`:''}
  <button class="btn" id="mok">${_t('Отлично!')}</button></div>`,()=>{if(id==='gate')setTimeout(()=>toast(_t('Ворота открыты — шагай на восток, на мост!')),300);if(id==='gate2')setTimeout(()=>toast(_t('Ворота открыты — шагай на восток, на верёвочный мост!')),300);if(id==='gate4')setTimeout(()=>toast(_t('Ворота открыты — шагай на восток, на мост через Гремучий!')),300);if(id==='light')setTimeout(()=>win(5),300);if(id==='orient')setTimeout(raceStart,300);rulerShow()});
 SND.play('stamp');setTimeout(()=>SND.play('fanfare'),250);cur=null;drawObjs();hud();idle();roseUpdate();
 if(innerWidth<900)window.scrollTo({top:0,behavior:'smooth'})};
