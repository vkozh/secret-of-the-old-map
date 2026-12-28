/* «Тайна старого плана» — Panning the plan, the big card, the top bar, the test hook and the start.
   Part of the game code in js/game/, loaded in order by index.html; all parts share one scope. */
/* ───────── panning and tapping the plan ───────── */
const tileFromEvent=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return [Math.floor(q.x/T),Math.floor(q.y/T)]};
let drag=null;
svg.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,p:(cam||[S.x+.5,S.y+.5]).slice(),moved:false}});
svg.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(!drag.moved)return;
 const vb=svg.viewBox.baseVal,k=vb.width/svg.clientWidth/T,v=view();if(!v)return;cancelAnimationFrame(camAnim);cam=clampCam([drag.p[0]-dx*k,drag.p[1]-dy*k],v);setView(cam,v)});
const endDrag=e=>{if(drag&&!drag.moved&&e.type==='pointerup'&&walk){endWalk();drag=null;return}
 if(drag&&!drag.moved&&e.type==='pointerup'&&!e.target.closest('.rg')){const [x,y]=tileFromEvent(e);
  if(measuring){measureTap(e);drag=null;return}
  if(TOUCH&&x===S.x&&y===S.y&&canAct()){ringOn=!ringOn;ringDraw();drag=null;return}
  /* a double click (or double tap) on the same tile walks there at once */
  {const now=performance.now();if(lastTap&&lastTap.x===x&&lastTap.y===y&&now-lastTap.t<450&&canAct()&&!cur){lastTap=null;const r=route(x,y);drag=null;if(r&&r.can){startWalk(r);omTrack('walk/dbl')}return}lastTap={x,y,t:now}}
  if(x>=0&&y>=0&&x<W&&y<H){pick=[x,y];
  lay('pk').innerHTML=`<rect x="${x*T+2}" y="${y*T+2}" width="${T-4}" height="${T-4}" rx="8" fill="none" stroke="#2f5d7a" stroke-width="3"/>`;
  if(cur){toast(tileInfo(x,y).replace(/<h3>(.*?)<\/h3>/,'<b>$1.</b> ').replace(/<p class="mini">.*?<\/p>/,'').replace(/<\/?(div|p)[^>]*>/g,' '))}else idle()}}drag=null};
svg.addEventListener('pointerup',endDrag);svg.addEventListener('pointerleave',()=>drag=null);
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea')||!$('#modal').hidden||!$('#firebox').hidden||e.ctrlKey||e.metaKey||e.altKey)return;
 const m={ArrowUp:'N',ArrowDown:'S',ArrowLeft:'W',ArrowRight:'E',KeyW:'N',KeyS:'S',KeyA:'W',KeyD:'E',KeyQ:'NW',KeyE:'NE',KeyZ:'SW',KeyC:'SE',Numpad8:'N',Numpad2:'S',Numpad4:'W',Numpad6:'E',Numpad7:'NW',Numpad9:'NE',Numpad1:'SW',Numpad3:'SE'}[e.code]||{ArrowUp:'N',ArrowDown:'S',ArrowLeft:'W',ArrowRight:'E'}[e.key];
 if(m){e.preventDefault();if(walk){endWalk();return}tryMove(m)}});

/* ───────── the lesson card can open big, in the middle of the screen; the same card node moves, so every button keeps working ───────── */
const big=document.createElement('div');big.className='bigbox';big.id='big';big.hidden=true;
big.innerHTML=`<div class="bigwrap" role="dialog" aria-modal="true"><button type="button" class="bigx" id="bigx">✕</button></div>`;document.body.appendChild(big);
const bigOpen=()=>{if(!cur)return;big.querySelector('.bigwrap').appendChild(card);big.hidden=false;document.body.classList.add('bigon');card.scrollTop=0;bigBtn();setTimeout(fitVis,30);omTrack('big/'+cur.id)};
const bigClose=()=>{if(big.hidden)return;$('.side').prepend(card);big.hidden=true;document.body.classList.remove('bigon');bigBtn();setTimeout(fitVis,30)};
window.__bigClose=bigClose;$('#bigx').onclick=bigClose;big.addEventListener('click',e=>{if(e.target===big)bigClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!big.hidden&&$('#modal').hidden){e.preventDefault();bigClose()}});
/* the open-big button sits in the card's header; it is put back after every redraw of the card */
const bigBtn=()=>{const old=card.querySelector('.bigbtn');if(!cur||!big.hidden){if(old)old.remove();return}
 const lab=big.hidden?_t('Открыть крупно'):_t('Свернуть');
 if(old&&old.dataset.s===String(big.hidden))return;if(old)old.remove();
 const b=document.createElement('button');b.type='button';b.className='bigbtn';b.dataset.s=String(big.hidden);b.title=lab;b.setAttribute('aria-label',lab);
 b.innerHTML=big.hidden?`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span>${_t('Крупно')}</span>`:`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span>${_t('Свернуть')}</span>`;
 b.onclick=()=>big.hidden?bigOpen():bigClose();
 /* it lives at the bottom next to "Skip the lesson", or next to "Read the lesson again" in the tasks */
 const r1=card.querySelector('.tfoot .row1'),qt=card.querySelector('.qtools');
 if(r1){const sk=r1.querySelector('#skip');if(sk)r1.insertBefore(b,sk);else r1.appendChild(b)}
 else if(qt)qt.prepend(b);else{const h=card.querySelector('.lhead');if(h)h.appendChild(b);else card.prepend(b)}};
new MutationObserver(()=>{if(cur&&big.hidden&&!card.querySelector('.bigbtn'))bigBtn()}).observe(card,{childList:true});
big.querySelector('.bigx').setAttribute('aria-label',_t('Закрыть'));

/* lesson pictures grow to fill the free height of the panel on desktop */
const fitVis=()=>{SHW.start();const v=card.querySelector('.vis svg.dg');if(!v||v.classList.contains('nofit'))return;v.style.maxHeight='';
 if(innerWidth<900)return;const free=card.clientHeight-card.scrollHeight;if(free>0)v.style.maxHeight=(v.getBoundingClientRect().height+free-8)+'px'};

/* the "Shake the compasses" button in the lesson on how a compass works */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.magshake');if(!b)return;const w=b.closest('.cmpwrap');if(!w)return;
 w.querySelectorAll('.mn').forEach(n=>{n.style.setProperty('--s',(Math.random()<.5?-1:1)*(60+Math.random()*120)+'deg');n.style.animation='none';void n.getBoundingClientRect();n.style.animation=''});
 const sv=w.querySelector('svg.mag');if(sv){sv.classList.remove('shake');void sv.getBoundingClientRect();sv.classList.add('shake')}SND.play('open');omTrack('compass/shake')});
/* ───────── top bar: restart, language, sound ───────── */
const sndBtn=$('#hsnd');
const sndShow=()=>{const on=SND.on;sndBtn.textContent=on?'🔊':'🔇';const l=on?_t('Выключить звук'):_t('Включить звук');sndBtn.title=l;sndBtn.setAttribute('aria-label',l);sndBtn.setAttribute('aria-pressed',!on)};
sndBtn.onclick=()=>{SND.toggle();if(!SND.on)SND.stopMusic();sndShow()};
const rq=$('#rstq');$('#rstall').onclick=()=>{rq.hidden=!rq.hidden};$('#rstn').onclick=()=>rq.hidden=true;
$('#rsty').onclick=()=>{try{localStorage.removeItem(SAVE)}catch(e){}omTrack('restart');location.reload()};
$('#nb').onclick=notebook;$('#bp').onclick=backpack;$('#night').onclick=night;
$('#zin').onclick=()=>{zoom=Math.min(2.2,zoom*1.25);camera()};$('#zout').onclick=()=>{zoom=Math.max(.6,zoom/1.25);camera()};$('#zfit').onclick=()=>{zoom=1;camera(true)};
document.addEventListener('pointerdown',()=>SND.music(),{once:true});
document.addEventListener('keydown',()=>SND.music(),{once:true});

/* the compass rose in the corner of the plan */
const roseSvg=()=>{const L=k=>DL[k]();let o=`<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="cr" cx=".5" cy=".45"><stop offset="0" stop-color="#fbf3de"/><stop offset="1" stop-color="#e6d3a3"/></radialGradient></defs>
 <circle cx="60" cy="60" r="56" fill="#8a5a2b" stroke="#3b2a1a" stroke-width="2"/><circle cx="60" cy="60" r="50" fill="url(#cr)" stroke="#3b2a1a" stroke-width="1.5"/>
 <g stroke="#8a5a2b" stroke-width="1.2">${Array.from({length:32},(_,i)=>{const a=i*Math.PI/16,r1=i%4?45:42;return `<path d="M${60+r1*Math.sin(a)} ${60-r1*Math.cos(a)}L${60+49*Math.sin(a)} ${60-49*Math.cos(a)}"/>`}).join('')}</g>`;
 /* in-between points (thin) and main points (big), each half light, half dark, like an old map */
 [[45,24],[135,24],[225,24],[315,24]].forEach(([a,r])=>o+=`<g transform="rotate(${a} 60 60)"><path d="M60 ${60-r}L64 60H60Z" fill="#b5946a"/><path d="M60 ${60-r}L56 60H60Z" fill="#6b4423"/></g>`);
 [0,90,180,270].forEach(a=>o+=`<g transform="rotate(${a} 60 60)"><path d="M60 30L65 60H60Z" fill="${a?'#e9dcb5':'#ff6a4d'}" stroke="#3b2a1a" stroke-width=".8"/><path d="M60 30L55 60H60Z" fill="${a?'#5b3a1c':'#c8432a'}" stroke="#3b2a1a" stroke-width=".8"/></g>`);
 o+=`<circle cx="60" cy="60" r="5" fill="#f2b544" stroke="#3b2a1a" stroke-width="1.2"/><g font-family="Podkova,Georgia,serif" font-weight="800" font-size="14" text-anchor="middle" fill="#3b2a1a">
 <text x="60" y="26" fill="#c8432a" font-size="15">${L('N')}</text><text x="60" y="104" font-size="13">${L('S')}</text><text x="98" y="64.5" font-size="13">${L('E')}</text><text x="22" y="64.5" font-size="13">${L('W')}</text></g></svg>`;
 return o};
const drawNorth=()=>{$('.north').innerHTML=roseSvg()};
drawNorth();
$('#rulerbtn').onclick=rulerToggle;$('#rulerbtn').innerHTML=`<svg viewBox="-16 -16 32 32" aria-hidden="true">${SPR.ruler}</svg><span>${_t('Линейка')}</span>`;
/* the map legend (bottom-left): the symbols used on this plan; open or folded, remembered */
const LEGEND=()=>[['=',_t('Дорога')],['g',_t('Гать')],['b',_t('Мост')],['r',_t('Река')],['l',_t('Озеро')],['s',_t('Болото')],['.',_t('Луг')],['y',_t('Песок')],['f',_t('Лиственный лес')],['c',_t('Хвойный лес')],['o',_t('Кустарник')],['k',_t('Камыш')],['well',_t('Колодец')],['hut',_t('Дом')],['tree',_t('Отдельное дерево')]];
const legend=()=>{let open=false;try{open=localStorage.getItem('om_leg')==='1'}catch(e){}
 const box=$('#legend');
 const draw=()=>{box.classList.toggle('open',open);
  box.innerHTML=`<button type="button" class="legbtn" aria-expanded="${open}">${sym('f',22)}<span>${_t('Легенда')}</span><b>${open?'▾':'▸'}</b></button>`+(open?`<div class="legbody"><h4>${_t('Условные знаки')}</h4><ul>${LEGEND().map(([t,n])=>`<li>${sym(t,30)}<span>${n}</span></li>`).join('')}
   <li><svg class="sym" viewBox="0 0 64 64" width="30" height="30"><rect width="64" height="64" fill="${C.meadow}"/><g fill="none" stroke="${C.contour}" stroke-width="3"><path d="M4 54q28-34 56 0"/><path d="M14 44q18-22 36 0"/><path d="M24 34q8-10 16 0"/></g></svg><span>${_t('Горизонтали (через 5 м)')}</span></li>
   <li><svg class="sym" viewBox="0 0 64 64" width="30" height="30"><rect width="64" height="64" fill="${C.meadow}"/><circle cx="16" cy="34" r="4" fill="${C.ink}"/><text x="24" y="42" font-family="Nunito,sans-serif" font-weight="800" font-size="22" fill="${C.ink}">32</text></svg><span>${_t('Отметка высоты, м')}</span></li>
   <li><svg class="sym" viewBox="0 0 64 64" width="30" height="30"><rect width="64" height="64" fill="${C.meadow}"/><path d="M8 32h48" stroke="${C.ink}" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 9"/></svg><span>${_t('Граница леса, луга, болота')}</span></li></ul>
   <h4 class="leg2">${_t('Знаки игры')}</h4><ul><li><svg viewBox="-12 -12 24 24" width="30" height="30"><circle r="9" fill="#f2b544" stroke="#3b2a1a" stroke-width="2"/><text y="5" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="15" fill="#3b2a1a">!</text></svg><span>${_t('Здесь тебя ждут: урок и задания')}</span></li><li><svg viewBox="-12 -12 24 24" width="30" height="30"><circle r="9" fill="#2e8b57" stroke="#fff" stroke-width="2"/><path d="M-4 0l3 3 5-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg><span>${_t('Уже пройдено')}</span></li></ul></div>`:'');
  box.querySelector('.legbtn').onclick=()=>{open=!open;try{localStorage.setItem('om_leg',open?'1':'0')}catch(e){}draw()}};
 draw()};
legend();
/* ───────── start ───────── */
i18nStatic();
PLAN=staticPlan();
lay('plan').innerHTML=PLAN;
/* the paper and the frame follow the size of the island */
svg.querySelector('#paper').setAttribute('width',W*T+80);svg.querySelector('#paper').setAttribute('height',H*T+80);svg.querySelector('#frame').setAttribute('width',W*T+6);svg.querySelector('#frame').setAttribute('height',H*T+6);
reveal(S.x,S.y,sight());
buildRose();drawObjs();drawHero(true);hud();sndShow();rulerShow();
addEventListener('resize',()=>{camera();fitVis()});
/* on phones the map box changes size when panels open and close: keep the explorer in view */
if(window.ResizeObserver){let rt=0;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(()=>camera(),80)}).observe($('#mapbox'))}
camera();
if(SB)idle();else if(!S.done.camp){omTrack('start/'+LANG);openObj('camp')}else idle();
/* everything the storybook shows, read live from the game code */
const sbCatalog=()=>({sym,PEOPLE,TER,LEGEND,STAMPS,RANKS,RES,TOOLS,THEMES,EXS,tile,SPR,POR,PIECE,STAMPIMG,rankPlaque,rankName,rankLine,exMap,exVB,tornMap,objSprites,plan:()=>PLAN,OBJ,modal,
 diagrams:{AZ,SURV,RL,RT,SC,DG,ST,ORI,AER,HILL,SHW},S,W,H,T});
window.__om={sb:sbCatalog,rankPlaque:(n,z)=>rankPlaque(n,z),rankName:n=>rankName(n),fireSkip:()=>{if(NS){NS.tale=true;fireHub()}},diag:()=>({AZ,SURV,RL,RT,SC,DG,ST,ORI}),raceStart,newCourse,finale,certificate,treasureScene,inFog,data:f=>f({OBJ,GATEREQ,at,TER,LOCKX,bridgeAt,stepCost,DIRS,MAXMP,LESSON,EVENTS,NOTES,EVP}),sky:()=>NS&&NS.sky?{id:NS.sky.id,ed:NS.sky.ed}:null,route:(x,y)=>{const r=route(x,y);return r&&{dirs:r.dirs,cost:r.cost,can:r.can}},pos:()=>[S.x,S.y,S.mp,S.day],cam:()=>({cam,v:view(),x:S.x,y:S.y}),solve:()=>{const q=cur&&cur.queue&&cur.queue[0];if(q)result(true,q)},night,campfire,win,TALES,S,tryMove,night,openObj,side,stepCost,th,LESSON,blocked,DIRS};
