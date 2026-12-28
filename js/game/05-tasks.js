/* «Тайна старого плана» — Interactive task widgets and the textbook plan for symbol tasks.
   Part of the game code in js/game/, loaded in order by index.html; all parts share one scope. */
/* ───────── interactive tasks: each widget makes {html, bind(done)}; done(true|false) ends the question ───────── */
const uid=()=>'w'+Math.random().toString(36).slice(2,8);
const markTags=marks=>(marks||[]).map(([x,y,t])=>{const cx=(x+.5)*T,cy=(y+.5)*T,w=t.length*13+28;return `<circle cx="${cx}" cy="${cy}" r="44" fill="none" stroke="#c8432a" stroke-width="6"/><g transform="translate(${cx} ${cy-62})"><rect x="${-w/2}" y="-22" width="${w}" height="34" rx="10" fill="#c8432a"/><text y="3" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="22" fill="#fff">${t}</text></g>`}).join('');
const objSprites=([x0,x1])=>OBJ.filter(b=>b.x>=x0&&b.x<x1).map(b=>`<g transform="translate(${(b.x+.5)*T} ${(b.y+.5)*T})">${SPR[(b.id==='gate'||b.id==='gate2'||b.id==='gate3')&&S.done[b.id]?'gateOpen':b.spr]}</g>`).join('');
/* tap the right tile on a picture of the plan */
const WTAP=o=>()=>{const id=uid(),[x0,x1]=o.crop;return {
 html:()=>`<svg class="dg plan tapplan" id="${id}" viewBox="${x0*T} 0 ${(x1-x0)*T} ${H*T}"><g class="pbase">${PLAN}</g>${objSprites(o.crop)}${o.rose?o.rose():''}${markTags(o.marks)}<g class="tapres"></g></svg><p class="tip tapnote">${_t('Нажми на клетку прямо на этом плане.')}</p>`,
 bind:done=>{const s=document.getElementById(id);let over=false;s.addEventListener('click',e=>{if(over)return;const p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(s.getScreenCTM().inverse()),x=Math.floor(q.x/T),y=Math.floor(q.y/T);
  if(x<x0||x>=x1||y<0||y>=H)return;over=true;const good=o.ok(x,y);
  let r=`<rect x="${x*T+3}" y="${y*T+3}" width="${T-6}" height="${T-6}" rx="8" fill="${good?'#6ccf7f':'#e06a55'}" fill-opacity=".5" stroke="${good?'#1f7a3a':'#b4432a'}" stroke-width="6"/>`;
  if(!good&&o.show)o.show().forEach(([a,b])=>r+=`<rect x="${a*T+3}" y="${b*T+3}" width="${T-6}" height="${T-6}" rx="8" fill="none" stroke="#1f7a3a" stroke-width="6" stroke-dasharray="12 8"/>`);
  s.querySelector('.tapres').innerHTML=r;done(good)})}}};
/* ───────── a classic textbook plan (white paper, standard symbols) for "find the symbol" tasks ───────── */
const CLASSIC=()=>{const R=k=>{const v=Math.sin(k*12.9898)*43758.5453;return v-Math.floor(v)};
 const inPoly=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const fillIn=(P,n,seed,draw)=>{const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);let o='',k=0;
  for(let i=0;i<n*6&&k<n;i++){const x=a+R(seed+i)*(b-a),y=c+R(seed+i+500)*(d-c);if(inPoly(x,y,P)){o+=draw(x,y,k);k++}}return o};
 const area=(k,P,fill,inner)=>`<g class="ck" data-k="${k}"><path d="M${P.map(p=>p.join(' ')).join('L')}Z" fill="${fill}" stroke="#3b2a1a" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>${inner}</g>`;
 const CON=[[22,22],[200,18],[232,96],[150,132],[22,118]],DEC=[[22,262],[150,250],[196,300],[176,378],[22,378]],SWP=[[238,96],[352,90],[372,150],[300,172],[246,158]],
  MDW=[[222,270],[372,262],[392,330],[340,378],[214,372]],ORC=[[540,250],[618,250],[618,322],[540,322]];
 const pine=(x,y)=>`<path d="M${x} ${y-7}L${x+5} ${y+3}H${x-5}Z" fill="none" stroke="#2f6b2a" stroke-width="1.6"/><path d="M${x} ${y+3}v3" stroke="#2f6b2a" stroke-width="1.6"/>`;
 const leaf=(x,y)=>`<circle cx="${x}" cy="${y-2}" r="4.5" fill="none" stroke="#2f6b2a" stroke-width="1.6"/><path d="M${x} ${y+2.5}v4" stroke="#2f6b2a" stroke-width="1.6"/>`;
 const tuft=(x,y)=>`<path d="M${x-2} ${y+3}l-1.5-7M${x+2} ${y+3}l1.5-7" stroke="#3d8b3a" stroke-width="1.5" stroke-linecap="round"/>`;
 const dash=(x,y)=>`<path d="M${x-8} ${y}h16" stroke="#2c6fa8" stroke-width="2.2"/>`;
 let o=`<rect width="640" height="430" fill="#3b2a1a" rx="10"/><rect x="8" y="8" width="624" height="392" fill="#fffdf6"/>`;
 /* hill: brown contour lines with a height mark */
 o+=`<g class="ck" data-k="hill">${[0,1,2].map(i=>`<ellipse cx="300" cy="322" rx="${78-i*24}" ry="${44-i*13}" fill="${i===0?'#fffdf6':'none'}" stroke="#a0612b" stroke-width="1.6"/>`).join('')}<path d="M300 278v-7M222 322h-7" stroke="#a0612b" stroke-width="1.6"/><circle cx="300" cy="322" r="2.2" fill="#3b2a1a"/></g>`;
 o+=area('m',MDW,'transparent',fillIn(MDW,22,11,tuft));
 o+=area('c',CON,'#e3f0d2',fillIn(CON,26,21,pine));
 o+=area('f',DEC,'#e3f0d2',fillIn(DEC,20,31,leaf));
 o+=area('s',SWP,'#eef6fb',fillIn(SWP,24,41,dash));
 o+=`<g class="ck" data-k="orch"><path d="M${ORC.map(p=>p.join(' ')).join('L')}Z" fill="#f1f7e8" stroke="#3b2a1a" stroke-width="1.4"/>${[0,1,2].map(r=>[0,1,2,3].map(c=>`<circle cx="${552+c*19}" cy="${264+r*22}" r="4" fill="none" stroke="#2f6b2a" stroke-width="1.6"/><circle cx="${552+c*19}" cy="${264+r*22}" r="1.2" fill="#2f6b2a"/>`).join('')).join('')}</g>`;
 /* river with the flow arrow, the lake */
 o+=`<g class="ck" data-k="r"><path d="M418 8C428 90 470 120 458 200S506 330 520 400" fill="none" stroke="#2c6fa8" stroke-width="11"/><path d="M418 8C428 90 470 120 458 200S506 330 520 400" fill="none" stroke="#a9d4ea" stroke-width="6"/><path d="M418 8C428 90 470 120 458 200S506 330 520 400" fill="none" stroke="transparent" stroke-width="26"/></g>`;
 o+=`<path d="M432 96l6 22M438 118l-9-6M438 118l3-10" stroke="#1f5785" stroke-width="2" fill="none" stroke-linecap="round"/>`;
 o+=`<g class="ck" data-k="lake"><ellipse cx="560" cy="110" rx="48" ry="27" fill="#a9d4ea" stroke="#2c6fa8" stroke-width="2"/></g>`;
 /* road with a bridge, a path, the village, the well, bushes */
 const road="M8 232C120 222 220 236 330 226S440 200 470 196S580 186 632 176";
 o+=`<g class="ck" data-k="="><path d="${road}" fill="none" stroke="#3b2a1a" stroke-width="9"/><path d="${road}" fill="none" stroke="#f2a64a" stroke-width="5.5"/><path d="${road}" fill="none" stroke="transparent" stroke-width="22"/></g>`;
 o+=`<g class="ck" data-k="bridge"><path d="M452 184l4 4v16l-4 4M480 182l-4 4v16l4 4" fill="none" stroke="#111" stroke-width="2.4"/><rect x="448" y="180" width="36" height="32" fill="transparent"/></g>`;
 o+=`<g class="ck" data-k="path"><path d="M178 214C170 180 150 150 128 128" fill="none" stroke="#3b2a1a" stroke-width="2" stroke-dasharray="6 5"/><path d="M178 214C170 180 150 150 128 128" fill="none" stroke="transparent" stroke-width="16"/></g>`;
 o+=`<g class="ck" data-k="house">${[[96,196],[122,190],[148,198],[110,246],[140,250]].map(([x,y])=>`<rect x="${x}" y="${y}" width="15" height="11" fill="#111"/>`).join('')}<rect x="88" y="184" width="80" height="80" fill="transparent"/></g>`;
 o+=`<g class="ck" data-k="well"><circle cx="208" cy="254" r="6" fill="#fff" stroke="#2c6fa8" stroke-width="2.2"/><circle cx="208" cy="254" r="1.8" fill="#2c6fa8"/><circle cx="208" cy="254" r="16" fill="transparent"/></g>`;
 o+=`<g class="ck" data-k="bush">${[[392,60],[404,74],[386,82],[372,64]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#2f6b2a"/>`).join('')}<circle cx="390" cy="70" r="20" fill="transparent"/></g>`;
 /* labels (they don't catch taps), north arrow and scale */
 o+=`<g pointer-events="none" font-family="Georgia,serif" font-style="italic" font-size="14" text-anchor="middle">
  <text x="560" y="115" fill="#1f5785">${_t('оз. Лесное')}</text><text x="496" y="268" fill="#1f5785" transform="rotate(62 496 268)">${_t('р. Быстрая')}</text>
  <text x="128" y="182" fill="#111">${_t('д. Ключи')}</text><text x="318" y="327" fill="#3b2a1a" text-anchor="start">145,3</text></g>
 <g pointer-events="none" transform="translate(608 34)"><path d="M0 -20L7 6 0 1-7 6Z" fill="#3b2a1a"/><text y="-24" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="14" fill="#3b2a1a">${DL.N()}</text></g>
 <g pointer-events="none" font-family="Podkova,Georgia,serif" font-weight="700" font-size="14" fill="#f4e9cc"><path d="M20 414h100" stroke="#f4e9cc" stroke-width="4"/><path d="M20 408v12M70 410v8M120 408v12" stroke="#f4e9cc" stroke-width="2"/><text x="130" y="419">${_t('в 1 см — 100 м')}</text></g>`;
 return o};
/* tap the right symbol on the classic plan; tapping blank paper only gives a hint */
const WCLASS=k=>()=>{const id=uid();return {
 html:()=>`<svg class="dg classic" id="${id}" viewBox="0 0 640 430">${CLASSIC()}<g class="clres" pointer-events="none"></g></svg><p class="tip chint">${_t('Это план из учебника. Нажми прямо на условный знак.')}</p>`,
 bind:done=>{const s=document.getElementById(id);let over=false;
  const ring=(g,ok,dashed)=>{const b=g.getBBox();return `<rect x="${b.x-6}" y="${b.y-6}" width="${b.width+12}" height="${b.height+12}" rx="10" fill="${dashed?'none':(ok?'#6ccf7f':'#e06a55')}" fill-opacity=".3" stroke="${ok?'#1f7a3a':'#b4432a'}" stroke-width="4" ${dashed?'stroke-dasharray="10 7"':''}/>`};
  s.addEventListener('click',e=>{if(over)return;const g=e.target.closest('.ck');
   if(!g){const h=s.parentNode.querySelector('.chint');h.textContent=_t('Здесь пустое место. Нажми на сам условный знак.');h.classList.remove('shake');void h.offsetWidth;h.classList.add('shake');return}
   over=true;const good=g.dataset.k===k;let r=ring(g,good,false);if(!good)r+=ring(s.querySelector(`.ck[data-k="${k}"]`),true,true);
   s.querySelector('.clres').innerHTML=r;done(good)})}}};

/* match map symbols with their names: tap a symbol, then its name */
const WMATCH=pairs=>()=>{const id=uid();return {
 html:()=>{const names=shuffle(pairs.map(p=>p[1]()),7).map(r=>({n:r.v,k:pairs[r.i][0]}));
  return `<div class="match" id="${id}"><svg class="mlines" aria-hidden="true"></svg><div class="mcol">${pairs.map(([k])=>`<button type="button" class="mitem msym" data-k="${k}">${sym(k,56)}</button>`).join('')}</div><div class="mcol">${names.map(r=>`<button type="button" class="mitem mname" data-k="${r.k}">${r.n}</button>`).join('')}</div></div><p class="tip">${_t('Нажми на знак, а потом на его название.')}</p>`},
 bind:done=>{const box=document.getElementById(id);let pick=null,left=pairs.length;const links=[],svg=box.querySelector('.mlines');
  /* a coloured line joins each matched symbol and name */
  const draw=()=>{const B=box.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${B.width} ${B.height}`);
   svg.innerHTML=links.map(([a,b,c])=>{const r1=a.getBoundingClientRect(),r2=b.getBoundingClientRect(),x1=r1.right-B.left,y1=r1.top+r1.height/2-B.top,x2=r2.left-B.left,y2=r2.top+r2.height/2-B.top,mx=(x1+x2)/2;
    return `<path d="M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="6" fill="${c}"/><circle cx="${x2}" cy="${y2}" r="6" fill="${c}"/>`}).join('')};
  if(window.ResizeObserver)new ResizeObserver(draw).observe(box);
  box.querySelectorAll('.msym').forEach(b=>b.onclick=()=>{if(b.disabled)return;box.querySelectorAll('.msym').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');pick=b});
  box.querySelectorAll('.mname').forEach(b=>b.onclick=()=>{if(!pick||b.disabled)return;
   if(b.dataset.k===pick.dataset.k){const n=pairs.length-left,col=['#2e8b57','#2c6fa8','#b5651d','#8e44ad','#c0392b','#16a085'][n%6];[pick,b].forEach(x=>{x.disabled=true;x.classList.remove('sel');x.classList.add('ok');x.style.setProperty('--pc',col)});links.push([pick,b,col]);draw();SND.play('pick');pick=null;if(--left===0)done(true)}
   else{[pick,b].forEach(x=>{x.classList.remove('shake');void x.offsetWidth;x.classList.add('shake')});SND.play('bad')}})}}};
/* turn the compass dial until N sits under the north end of the needle */
const WCOMPASS=()=>{const id=uid(),A=55;let r=200;return {
 html:()=>`<div class="cgame" id="${id}"><svg viewBox="0 0 260 260"><circle cx="130" cy="130" r="122" fill="#c99a5b" stroke="#3b2a1a" stroke-width="3"/>
  <g class="dial" transform="rotate(${r} 130 130)"><circle cx="130" cy="130" r="108" fill="#f4e9cc" stroke="#3b2a1a" stroke-width="2"/>${Array.from({length:36},(_,i)=>{const a=i*10*Math.PI/180;return `<path d="M${130+108*Math.sin(a)} ${130-108*Math.cos(a)}L${130+(i%9?99:92)*Math.sin(a)} ${130-(i%9?99:92)*Math.cos(a)}" stroke="#3b2a1a" stroke-width="1.6"/>`}).join('')}
   <g font-family="Podkova,Georgia,serif" font-weight="800" font-size="24" text-anchor="middle">${[['N',0,'#c8432a'],['E',90,'#3b2a1a'],['S',180,'#3b2a1a'],['W',270,'#3b2a1a']].map(([k,a,c])=>`<text x="130" y="52" fill="${c}" transform="rotate(${a} 130 130)">${DL[k]()}</text>`).join('')}</g></g>
  <g transform="rotate(${A} 130 130)"><path d="M130 44 142 130H118Z" fill="#c8432a" stroke="#3b2a1a" stroke-width="1.5"/><path d="M130 216 142 130H118Z" fill="#3b2a1a"/></g><circle cx="130" cy="130" r="8" fill="#f2b544" stroke="#3b2a1a"/></svg>
  <div class="cbtns"><button type="button" class="btn ghost sm" data-d="-15">↺</button><button type="button" class="btn sm" data-go="1">${_t('Готово')}</button><button type="button" class="btn ghost sm" data-d="15">↻</button></div><p class="tip chint">${_t('Крути шкалу кнопками или пальцем, пока буква С не окажется под красным концом стрелки.')}</p></div>`,
 bind:done=>{const box=document.getElementById(id),dial=box.querySelector('.dial'),svgE=box.querySelector('svg');const set=()=>dial.setAttribute('transform',`rotate(${r} 130 130)`);
  box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{r=(r+ +b.dataset.d+360)%360;set();SND.play('step')});
  let drag=null;const ang=e=>{const b=svgE.getBoundingClientRect();return Math.atan2(e.clientX-b.left-b.width/2,-(e.clientY-b.top-b.height/2))*180/Math.PI};
  svgE.addEventListener('pointerdown',e=>{e.preventDefault();getSelection&&getSelection().removeAllRanges();drag={a:ang(e),r};svgE.setPointerCapture(e.pointerId)});svgE.addEventListener('pointercancel',()=>drag=null);
  svgE.addEventListener('pointermove',e=>{if(!drag)return;r=(drag.r+ang(e)-drag.a+720)%360;set()});
  svgE.addEventListener('pointerup',()=>drag=null);
  box.querySelector('[data-go]').onclick=()=>{const d=Math.abs(((r-A+540)%360)-180);if(d<=12){r=A;set();box.querySelectorAll('button').forEach(b=>b.disabled=true);done(true)}
   else{const h=box.querySelector('.chint');h.textContent=_t('Ещё не совсем: буква С должна оказаться прямо под красным концом стрелки.');h.classList.remove('shake');void h.offsetWidth;h.classList.add('shake');SND.play('bad')}}}}};
/* move the Sun through the day (northern hemisphere, seen from above) and stop at the shortest shadow */
const WSHADOW=()=>{const id=uid();return {
 html:()=>`<div class="sgame" id="${id}"><svg viewBox="0 0 300 300"><rect width="300" height="300" rx="12" fill="#dff0c8"/><circle cx="150" cy="150" r="118" fill="none" stroke="#9ccc7a" stroke-width="2" stroke-dasharray="6 6"/>
  <g font-family="Podkova,Georgia,serif" font-weight="800" font-size="20" text-anchor="middle"><text x="150" y="24" fill="#c8432a">${DL.N()}</text><text x="150" y="292" fill="#3b2a1a">${DL.S()}</text><text x="288" y="157" fill="#3b2a1a">${DL.E()}</text><text x="12" y="157" fill="#3b2a1a">${DL.W()}</text></g>
  <path class="shadow" d="" stroke="#3b2a1a" stroke-opacity=".45" stroke-width="10" stroke-linecap="round"/><circle cx="150" cy="150" r="8" fill="#8a5a2b" stroke="#3b2a1a" stroke-width="2"/>
  <g class="sun"><circle r="16" fill="#f2b544" stroke="#c97424" stroke-width="2"/></g></svg>
  <div class="srow"><span>6:00</span><input type="range" min="6" max="18" step="0.5" value="8" aria-label="${_t('Время дня')}"><span>18:00</span></div><p class="sclock"></p>
  <button type="button" class="btn sm" data-go="1">${_t('Здесь тень самая короткая!')}</button><p class="tip shint">${_t('Это вид сверху: палка в середине, Солнце ходит по кругу. Двигай время и смотри на тень.')}</p></div>`,
 bind:done=>{const box=document.getElementById(id),inp=box.querySelector('input');
  const draw=()=>{const h=+inp.value,az=(90+(h-6)*15)*Math.PI/180,alt=Math.max(.08,Math.sin(Math.PI*(h-6)/12))*60*Math.PI/180;
   box.querySelector('.sun').setAttribute('transform',`translate(${150+118*Math.sin(az)} ${150-118*Math.cos(az)})`);
   const L=Math.min(130,26/Math.tan(alt));box.querySelector('.shadow').setAttribute('d',`M150 150L${150-L*Math.sin(az)} ${150+L*Math.cos(az)}`);
   box.querySelector('.sclock').textContent=`${Math.floor(h)}:${h%1?'30':'00'}`};
  inp.oninput=draw;draw();
  box.querySelector('[data-go]').onclick=()=>{if(Math.abs(+inp.value-12)<=.5){inp.disabled=true;box.querySelector('[data-go]').disabled=true;done(true)}
   else{const t=box.querySelector('.shint');t.textContent=_t('Тень ещё не самая короткая — подвигай время ещё.');t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake');SND.play('bad')}}}}};
/* find Polaris: tap the two pointer stars of the Big Dipper, then Polaris */
const WSTARS=()=>{const id=uid(),dip=[[60,190],[110,180],[155,190],[195,170],[220,210],[290,205],[290,160]],pol=[290,52],dec=[[420,70],[500,140],[380,230],[150,60],[60,90],[470,240],[540,60],[360,120]];return {
 html:()=>`<div class="stgame" id="${id}"><svg viewBox="0 0 600 280"><rect width="600" height="280" rx="10" fill="#0b1630"/>
  <path d="M${dip.map(p=>p.join(' ')).join('L')}L220 210" fill="none" stroke="#9fb7e6" stroke-width="1.5" opacity=".6"/><path class="pline" d="" stroke="#f2b544" stroke-width="3" stroke-dasharray="8 6"/>
  ${dip.map((p,i)=>`<circle class="st" data-k="${i>=5?'p':'d'}" cx="${p[0]}" cy="${p[1]}" r="7" fill="#fff"/>`).join('')}${dec.concat([pol]).map((p,i)=>`<circle class="st" data-k="${i===dec.length?'pol':'x'}" cx="${p[0]}" cy="${p[1]}" r="${i===dec.length?7:6}" fill="#fff"/>`).join('')}
  <text x="20" y="262" font-family="Nunito,sans-serif" font-weight="800" font-size="17" fill="#cfd8f0">${_t('Большая Медведица')}</text></svg><p class="tip stip">${_t('Нажми две звезды-указателя на краю ковша.')}</p></div>`,
 bind:done=>{const box=document.getElementById(id),tip=box.querySelector('.stip');let got=0,stage=1;
  box.querySelectorAll('.st').forEach(c=>{const hit=document.createElementNS('http://www.w3.org/2000/svg','circle');hit.setAttribute('cx',c.getAttribute('cx'));hit.setAttribute('cy',c.getAttribute('cy'));hit.setAttribute('r','20');hit.setAttribute('fill','transparent');hit.style.cursor='pointer';c.after(hit);
   hit.onclick=()=>{const k=c.dataset.k;
    if(stage===1&&k==='p'&&!c.classList.contains('on')){c.classList.add('on');c.setAttribute('fill','#f2b544');SND.play('pick');if(++got===2){stage=2;box.querySelector('.pline').setAttribute('d','M290 205L290 14');setTimeout(()=>{if(stage===2)box.querySelector('[data-k="pol"]').classList.add('stpulse')},6000);tip.textContent=_t('Отлично! Иди вверх по линии примерно на пять таких расстояний и нажми Полярную звезду.')}}
    else if(stage===2&&k==='pol'){c.setAttribute('fill','#ffe27a');c.setAttribute('r','11');done(true)}
    else{c.setAttribute('fill','#e06a55');setTimeout(()=>c.setAttribute('fill',c.classList.contains('on')?'#f2b544':'#fff'),500);SND.play('bad')}}})}}};
