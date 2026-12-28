/* «Тайна старого плана» — Lesson diagrams: azimuth, surveying, relief, routes.
   Part of the game code in js/game/, loaded in order by index.html; all parts share one scope. */
/* ───────── areas 4–5: diagrams for azimuth, surveying, relief and routes ───────── */
const pol=(cx,cy,r,a)=>[cx+r*Math.sin(a*Math.PI/180),cy-r*Math.cos(a*Math.PI/180)];
const P2=(p)=>p[0].toFixed(1)+' '+p[1].toFixed(1);
const arcP=(cx,cy,r,a0,a1)=>`M${P2(pol(cx,cy,r,a0))}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${P2(pol(cx,cy,r,a1))}`;
/* an arrowhead at the end of an arc that turns clockwise */
const arcHead=(cx,cy,r,a,col)=>{/* the head follows the curve: its base sits on the arc behind the tip */
 const L=Math.min(14,r*.5),w=Math.max(5.5,L*.48),tip=pol(cx,cy,r,a+1.5*180/Math.PI/r),bs=pol(cx,cy,r,a-L*180/Math.PI/r),dx=tip[0]-bs[0],dy=tip[1]-bs[1],d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
 return `<path d="M${tip[0].toFixed(1)} ${tip[1].toFixed(1)}L${(bs[0]+nx*w).toFixed(1)} ${(bs[1]+ny*w).toFixed(1)}L${(bs[0]+ux*2.5).toFixed(1)} ${(bs[1]+uy*2.5).toFixed(1)}L${(bs[0]-nx*w).toFixed(1)} ${(bs[1]-ny*w).toFixed(1)}Z" fill="${col}" stroke="${col}" stroke-width="1.2" stroke-linejoin="round"/>`};
/* a compass card: paper disc, ticks every 10°, big ticks every 45°, red north line */
const dial=(cx,cy,r,o={})=>{let s=`<circle cx="${cx}" cy="${cy}" r="${r+8}" fill="#c99a5b" stroke="#3b2a1a" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fbf6e6" stroke="#3b2a1a" stroke-width="1.5"/>`;
 for(let a=0;a<360;a+=10){const big=a%45===0,[x0,y0]=pol(cx,cy,r,a),[x1,y1]=pol(cx,cy,r-(big?13:7),a);s+=`<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="#3b2a1a" stroke-width="${big?2:1}"/>`}
 if(o.deg)[0,45,90,135,180,225,270,315].forEach(a=>{const [x,y]=pol(cx,cy,r-26,a);s+=`<text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="${o.fs||13}" fill="${a?'#3b2a1a':'#c8432a'}">${a}°</text>`});
 if(o.north!==false){const [x,y]=pol(cx,cy,r+26,0);s+=`<text x="${x}" y="${y+4}" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="20" fill="#c8432a" paint-order="stroke" stroke="#fbf6e6" stroke-width="4">${DL.N()}</text>`}
 return s};
const line=(a,b,col,w,dash)=>`<path d="M${P2(a)}L${P2(b)}" stroke="${col}" stroke-width="${w||3}" ${dash?`stroke-dasharray="${dash}"`:''} stroke-linecap="round"/>`;
const tree=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k||1})"><path d="M0 14V2" stroke="#6b4423" stroke-width="4"/><circle cy="-6" r="12" fill="#5f9a3e" stroke="#2c5a20" stroke-width="2"/><circle cx="-4" cy="-9" r="4" fill="#8fc56a"/></g>`;
const lb=(t,x,y,sz,col,anchor)=>`<text x="${x}" y="${y}" text-anchor="${anchor||'middle'}" font-family="Nunito,sans-serif" font-weight="800" font-size="${sz||15}" fill="${col||'#3b2a1a'}" paint-order="stroke" stroke="#fbf6e6" stroke-width="4" stroke-linejoin="round">${t}</text>`;
const AZ={
 what:()=>{const c=[210,150],a=60,T=pol(...c,140,a);
  /* the same plan style as "measuring on the plan": paper, grass marks, a see-through protractor, a dashed north line */
  return `<svg class="dg" viewBox="0 0 600 290"><rect width="600" height="290" rx="10" fill="#f4ecd2"/>
  <g stroke="#5d8a3a" stroke-width="1.6" stroke-linecap="round">${[[60,60],[90,230],[280,262],[520,60],[560,150],[450,120]].map(([x,y])=>`<path d="M${x-3} ${y+4}l-1.3-7M${x+3} ${y+4}l1.3-7"/>`).join('')}</g>
  <circle cx="${c[0]}" cy="${c[1]}" r="84" fill="#f2b544" fill-opacity=".18" stroke="#b07a2a" stroke-width="1.5"/>
  ${Array.from({length:36},(_,i)=>line(pol(...c,84,i*10),pol(...c,i%9?77:71,i*10),'#b07a2a',i%9?1:2)).join('')}
  ${line([c[0],278],[c[0],16],'#c8432a',3,'9 7')}${line(c,T,'#2c6fa8',3.5)}
  <path d="${arcP(...c,50,2,a-3)}" stroke="#e08a2e" stroke-width="4.5" fill="none"/>${arcHead(...c,50,a-1,'#e08a2e')}
  <circle cx="${c[0]}" cy="${c[1]}" r="5" fill="#3b2a1a"/>
  <g transform="translate(${T[0].toFixed(1)} ${(T[1]-19.6).toFixed(1)}) scale(1.4)"><path d="M0 14V0" stroke="#6b4423" stroke-width="4"/><circle cy="-6" r="13" fill="#5f9a3e" stroke="#2c5a20" stroke-width="2"/><circle cx="-4" cy="-10" r="4" fill="#8fc56a"/></g>
  ${lb(DL.N(),c[0]+16,34,20,'#c8432a','start')}
  ${lb(_t('на север'),c[0]-10,36,17,'#c8432a','end')}${lb(_t('ты здесь'),c[0]-10,c[1]+6,17,'#3b2a1a','end')}
  ${lb(_t('к дереву'),T[0]+24,T[1]-10,17,'#2c6fa8','start')}
  ${lb(a+'°',pol(...c,108,30)[0]+4,pol(...c,108,30)[1]-2,22,'#b5651d')}
  ${lb(_t('азимут'),pol(...c,108,30)[0]+4,pol(...c,108,30)[1]+18,17,'#b5651d')}
  ${lb(_t('Азимут — это угол'),336,204,17,'#3b2a1a','start')}${lb(_t('от севера до предмета'),336,227,17,'#3b2a1a','start')}${lb(_t('по часовой стрелке: 0°–360°'),336,250,17,'#3b2a1a','start')}</svg>`},
 eight:()=>{const c=[300,152],r=106;let o=`<svg class="dg" viewBox="0 0 600 304">${dial(...c,r,{north:false})}`;
  ['N','NE','E','SE','S','SW','W','NW'].forEach((k,i)=>{const a=i*45,big=i%2===0,col=k==='N'?'#c8432a':'#3b2a1a';o+=line(pol(...c,12,a),pol(...c,big?r-46:r-50,a),col,big?3.5:2);
   if(big)o+=`<path d="M${pol(...c,r-46,a-5).map(v=>v.toFixed(1)).join(' ')}L${pol(...c,r-38,a).map(v=>v.toFixed(1)).join(' ')}L${pol(...c,r-46,a+5).map(v=>v.toFixed(1)).join(' ')}Z" fill="${col}"/>`;
   const [lx,ly]=pol(...c,big?r-24:r-30,a);o+=lb(DL[k](),lx.toFixed(1),(ly+(big?7:6)).toFixed(1),big?20:16,col);
   const [dx,dy]=pol(...c,r+(i%4===0?26:38),a);o+=`<g font-family="Nunito,sans-serif" font-weight="800">${sk(a+'°',dx,dy+7,20,'#f2b544')}</g>`});
  return o+`<circle cx="${c[0]}" cy="${c[1]}" r="5" fill="#3b2a1a"/><g font-family="Nunito,sans-serif" font-weight="800">${sk(_t('полный круг — 360°'),590,292,17,'#b5cfb8','end')}</g></svg>`},
 /* measuring on the plan: a north line through the point and a protractor */
 plan:()=>{const A=[172,150],B=[331,242],a=Math.round((Math.atan2(B[0]-A[0],-(B[1]-A[1]))*180/Math.PI+360)%360);
  return `<svg class="dg" viewBox="0 0 600 290"><rect x="12" y="12" width="362" height="266" rx="8" fill="#f4ecd2"/>
  <g stroke="#5d8a3a" stroke-width="1.6" stroke-linecap="round">${[[50,60],[90,232],[280,64],[345,120],[56,180]].map(([x,y])=>`<path d="M${x-3} ${y+4}l-1.3-7M${x+3} ${y+4}l1.3-7"/>`).join('')}</g>
  <circle cx="${A[0]}" cy="${A[1]}" r="74" fill="#f2b544" fill-opacity=".18" stroke="#b07a2a" stroke-width="1.5"/>
  ${Array.from({length:36},(_,i)=>line(pol(...A,74,i*10),pol(...A,i%9?67:62,i*10),'#b07a2a',i%9?1:2)).join('')}
  ${line([A[0],268],[A[0],22],'#c8432a',3,'9 7')}${line(A,B,'#2c6fa8',3.5)}
  <path d="${arcP(...A,44,2,a-3)}" stroke="#e08a2e" stroke-width="4.5" fill="none"/>${arcHead(...A,44,a-1,'#e08a2e')}
  <circle cx="${A[0]}" cy="${A[1]}" r="7" fill="#fff" stroke="#2f7fb0" stroke-width="3"/><circle cx="${A[0]}" cy="${A[1]}" r="2.2" fill="#2f7fb0"/>
  <rect x="${B[0]-11}" y="${B[1]-8}" width="22" height="16" fill="#111"/>
  <g font-family="Nunito,sans-serif" font-weight="800" font-size="17" fill="#3b2a1a" paint-order="stroke" stroke="#f4ecd2" stroke-width="4"><text x="${A[0]-14}" y="${A[1]+6}" text-anchor="end">${_t('колодец')}</text><text x="${B[0]}" y="${B[1]+28}" text-anchor="middle">${_t('изба')}</text><text x="${A[0]+8}" y="34" fill="#c8432a">${DL.N()}</text></g>
  ${lb(a+'°',A[0]+62,A[1]-34,22,'#b5651d','start')}
  <g font-family="Nunito,sans-serif" font-weight="800">${sk('1. '+_t('линия на север —'),392,62,17,'#f3f7f0','start')}${sk(_t('вверх по плану'),412,86,17,'#f3f7f0','start')}
  ${sk('2. '+_t('линия на предмет'),392,134,17,'#f3f7f0','start')}${sk('3. '+_t('транспортир:'),392,182,17,'#f3f7f0','start')}${sk(_t('центр в точке,'),412,206,17,'#f3f7f0','start')}${sk(_t('0° на север'),412,230,17,'#f3f7f0','start')}</g></svg>`},
 /* walking by azimuth: set the compass, choose a landmark, walk and count steps */
 walk:()=>{const pan=(x,cap1,cap2,inner)=>`<g transform="translate(${x} 0)"><rect x="0" y="10" width="186" height="200" rx="10" fill="#f4ecd2"/>${inner}${sk(cap1,93,236,17,'#f3f7f0')}${sk(cap2,93,258,17,'#f3f7f0')}</g>`;
  const comp=(cx,cy,turn,mark)=>`<g transform="translate(${cx} ${cy})"><circle r="54" fill="#c99a5b" stroke="#3b2a1a" stroke-width="2"/><g transform="rotate(${turn})"><circle r="47" fill="#fbf6e6"/>${mark?`<path d="M0 0L${pol(0,0,47,mark)[0]} ${pol(0,0,47,mark)[1]}" stroke="#2c6fa8" stroke-width="3"/>`:''}${[0,90,180,270].map(a=>`<text x="${pol(0,0,36,a)[0]}" y="${pol(0,0,36,a)[1]+5}" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="15" paint-order="stroke" stroke="#fbf6e6" stroke-width="4" fill="${a?'#3b2a1a':'#c8432a'}">${a}</text>`).join('')}${Array.from({length:36},(_,i)=>i*10).filter(a=>a%90).map(a=>{const [x1,y1]=pol(0,0,47,a),[x2,y2]=pol(0,0,a%30?43:40,a);return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#3b2a1a" stroke-width="1.2"/>`}).join('')}</g><path d="M0-26 5 0H-5Z" fill="#c8432a"/><path d="M0 26 5 0H-5Z" fill="#3b2a1a"/><circle r="4" fill="#f2b544" stroke="#3b2a1a"/></g>`;
  return `<svg class="dg" viewBox="0 0 600 270">
  ${pan(0,_t('1. Стрелку — на 0°'),_t('(на север)'),comp(93,125,0,0))}
  ${pan(207,_t('2. По азимуту 90°'),_t('выбери ориентир'),comp(68,125,0,90)+line([115,125],[164,125],'#2c6fa8',3,'6 6')+tree(166,109.6,1.1))}
  ${pan(414,_t('3. Иди к нему'),_t('и считай шаги'),`<path d="M14 125H150" stroke="#2c6fa8" stroke-width="3" stroke-dasharray="6 6" opacity=".5"/>${[0,1,2,3,4,5].map(i=>{const x=22+i*22,y=i%2?133:117;return `<g transform="translate(${x} ${y})"><ellipse cx="4" rx="7.5" ry="4.2" fill="#8a5a2b"/><ellipse cx="-8" rx="3.8" ry="3.4" fill="#8a5a2b"/></g>`}).join('')}${[0,1,2].map(i=>`<circle cx="${33+i*44}" cy="84" r="12" fill="#c97424"/><text x="${33+i*44}" y="90" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="17" fill="#fff">${i+1}</text><path d="M${33+i*44} 97v8" stroke="#c97424" stroke-width="2"/>`).join('')}${tree(166,109.6,1.1)}${lb(_t('пара шагов = 1'),93,48,17,'#5a4630')}`)}</svg>`},
 back:()=>{const A=[118,236],B=pol(118,236,300,60),D=Math.PI/180,d=[Math.sin(60*D),-Math.cos(60*D)],n=[Math.cos(60*D),Math.sin(60*D)];
  /* plan style: two points, the way there (blue) and the way back (coral) side by side, each measured from its own north line */
  const off=(P,k,t)=>[P[0]+n[0]*k+d[0]*t,P[1]+n[1]*k+d[1]*t];
  const prot=P=>`<circle cx="${P[0]}" cy="${P[1]}" r="46" fill="#f2b544" fill-opacity=".18" stroke="#b07a2a" stroke-width="1.5"/>${Array.from({length:36},(_,i)=>line(pol(...P,46,i*10),pol(...P,i%9?41:37,i*10),'#b07a2a',i%9?1:2)).join('')}${line([P[0],P[1]+60],[P[0],P[1]-62],'#c8432a',2.5,'7 6')}${lb(DL.N(),P[0]+10,P[1]-50,17,'#c8432a','start')}`;
  const arrow=(P,Q,col)=>{const ux=(Q[0]-P[0]),uy=(Q[1]-P[1]),l=Math.hypot(ux,uy),x=ux/l,y=uy/l,h=[Q[0]-x*18,Q[1]-y*18],e=[Q[0]-x*14,Q[1]-y*14];return `<path d="M${P[0].toFixed(1)} ${P[1].toFixed(1)}L${e[0].toFixed(1)} ${e[1].toFixed(1)}" stroke="${col}" stroke-width="4.5" stroke-linecap="round"/><path d="M${Q[0].toFixed(1)} ${Q[1].toFixed(1)}L${(h[0]-y*9.5).toFixed(1)} ${(h[1]+x*9.5).toFixed(1)}L${(h[0]+x*3).toFixed(1)} ${(h[1]+y*3).toFixed(1)}L${(h[0]+y*9.5).toFixed(1)} ${(h[1]-x*9.5).toFixed(1)}Z" fill="${col}" stroke="${col}" stroke-width="1.5" stroke-linejoin="round"/>`};
  return `<svg class="dg" viewBox="0 0 600 300"><rect width="600" height="300" rx="10" fill="#f4ecd2"/>
  <g stroke="#5d8a3a" stroke-width="1.6" stroke-linecap="round">${[[40,60],[220,40],[330,250],[470,40],[540,140],[60,150]].map(([x,y])=>`<path d="M${x-3} ${y+4}l-1.3-7M${x+3} ${y+4}l1.3-7"/>`).join('')}</g>
  ${prot(A)}${prot(B)}
  ${arrow(off(A,-9,52),off(B,-9,-52),'#2c6fa8')}${arrow(off(B,9,-52),off(A,9,52),'#e0603f')}
  <path d="${arcP(...A,28,2,57)}" stroke="#2c6fa8" stroke-width="4" fill="none"/>${arcHead(...A,28,59,'#2c6fa8')}
  <path d="${arcP(...B,28,2,237)}" stroke="#e0603f" stroke-width="4" fill="none"/>${arcHead(...B,28,239,'#e0603f')}
  <path d="M${A[0]-9} ${A[1]+4}l9 -16l9 16z" fill="#c97424" stroke="#3b2a1a" stroke-width="1.5"/>${lb(_t('лагерь'),A[0]+54,A[1]+6,17,'#3b2a1a','start')}
  <circle cx="${B[0]}" cy="${B[1]}" r="12" fill="#5f9a3e" stroke="#2c5a20" stroke-width="2.5"/><circle cx="${B[0]-4}" cy="${B[1]-4}" r="4" fill="#8fc56a"/>${lb(_t('дерево'),B[0]+54,B[1]+6,17,'#3b2a1a','start')}
  ${lb(_t('туда'),off(A,-26,150)[0]-6,off(A,-26,150)[1],17,'#2c6fa8','end')}${lb('60°',off(A,-26,150)[0]-6,off(A,-26,150)[1]+18,18,'#2c6fa8','end')}
  ${lb(_t('обратно'),off(A,26,150)[0]+6,off(A,26,150)[1]+4,17,'#e0603f','start')}${lb('240°',off(A,26,150)[0]+6,off(A,26,150)[1]+22,18,'#e0603f','start')}
  ${lb(_t('обратно = туда + 180°'),584,222,18,'#3b2a1a','end')}${lb('60° + 180° = 240°',584,246,18,'#e0603f','end')}
  ${lb(_t('больше 360°? отними 180°'),584,274,17,'#7a6a55','end')}</svg>`},
 /* a quiz picture: a compass card with one line, no numbers */
 q:a=>{const c=[300,130],r=96;return `<svg class="dg" viewBox="0 0 600 260">${dial(...c,r)}${line(c,pol(...c,r-4,0),'#c8432a',4)}${line(c,pol(...c,r-4,a),'#2c6fa8',5)}<circle cx="${c[0]}" cy="${c[1]}" r="6" fill="#3b2a1a"/></svg>`}};

/* surveying: polar survey from one point, a route survey, measuring with pairs of steps */
const SURV={
 polar:()=>{const c=[150,140],k=.42,items=[[60,300,'well'],[150,200,'pine'],[300,250,'hut']];
  const icon=(t,x,y)=>t==='well'?`<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="#2f7fb0" stroke-width="3"/><circle cx="${x}" cy="${y}" r="2.4" fill="#2f7fb0"/>`:t==='pine'?`<g transform="translate(${x} ${y})"><path d="M0-12 9 4H-9Z" fill="#2c5a20"/><path d="M0 4v6" stroke="#6b4423" stroke-width="3"/></g>`:`<rect x="${x-10}" y="${y-7}" width="20" height="14" fill="#111"/>`;
  const nm={well:_t('колодец'),pine:_t('сосна'),hut:_t('изба')};
  let o=`<svg class="dg" viewBox="0 0 600 290"><rect x="12" y="10" width="276" height="270" rx="8" fill="#f4ecd2"/>${line([c[0],c[1]],[c[0],22],'#c8432a',2.5,'8 6')}<text x="${c[0]+8}" y="34" font-family="Podkova,Georgia,serif" font-weight="800" font-size="18" fill="#c8432a">${DL.N()}</text>`;
  items.forEach(([a,d,t])=>{const p=pol(...c,d*k,a);o+=line(c,p,'#2c6fa8',2.5)+icon(t,p[0],p[1])});
  o+=`<g transform="translate(${c[0]} ${c[1]})">${SPR.table.replace('<g>','<g transform="scale(.7)">')}</g>`;
  o+=`<g font-family="Nunito,sans-serif" font-weight="800" font-size="17" fill="#3b2a1a" paint-order="stroke" stroke="#f4ecd2" stroke-width="4"><text x="${pol(...c,300*k,60)[0]+6}" y="${pol(...c,300*k,60)[1]+30}" text-anchor="end">${nm.well}</text><text x="${pol(...c,200*k,150)[0]+14}" y="${pol(...c,200*k,150)[1]+6}">${nm.pine}</text><text x="${pol(...c,250*k,300)[0]-4}" y="${pol(...c,250*k,300)[1]-14}" text-anchor="middle">${nm.hut}</text></g>`;
  const rows=items.map(([a,d,t])=>[nm[t],a+'°',metres(d),num(d/100)+' '+_t('см')]);
  o+=`<g font-family="Nunito,sans-serif" font-weight="800" font-size="17"><rect x="298" y="28" width="296" height="200" rx="8" fill="#fbf6e6"/>
   ${[_t('что'),_t('азимут'),_t('метры'),_t('на плане')].map((h,i)=>{const w=h.split(' '),two=w.length>1;return `<text x="${[310,412,484,556][i]}" y="${two?46:58}" fill="#6b4423" font-size="16" ${i?'text-anchor="middle"':''}>${two?w.slice(0,-1).join(' ')+`<tspan x="${[310,412,484,556][i]}" dy="18">${w[w.length-1]}</tspan>`:h}</text>`}).join('')}
   <path d="M312 70H580" stroke="#c9b37e" stroke-width="1.5"/>
   ${rows.map((r,j)=>r.map((v,i)=>`<text x="${[310,412,484,556][i]}" y="${102+j*42}" fill="${i===3?'#c8432a':'#3b2a1a'}" ${i?'text-anchor="middle"':''}>${v}</text>`).join('')).join('')}</g>
   <g font-family="Nunito,sans-serif" font-weight="800">${sk(_t('масштаб: в 1 см 100 м'),446,262,17,'#b5cfb8')}</g></svg>`;return o},
 route:()=>{/* the notebook route drawn on a plan: each line of the notebook is one leg, from landmark to landmark */
  const S=[44,232],P1=pol(...S,150,90),P2=pol(...P1,112,0),P3=pol(...P2,150,70),legs=[[90,150,_t('мост')],[0,110,_t('мельница')],[70,150,_t('дуб')]];
  const tag=(n,x,y)=>`<g transform="translate(${x} ${y})"><circle r="12" fill="#c8432a" stroke="#fff" stroke-width="2.5"/><text y="6" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="17" fill="#fff">${n}</text></g>`;
  const az=(c,a)=>`${line(c,[c[0],c[1]-46],'#c8432a',2,'5 5')}${a?`<path d="${arcP(...c,30,3,a-4)}" stroke="#e08a2e" stroke-width="3.5" fill="none"/>${arcHead(...c,30,a-2,'#e08a2e')}`:''}`;
  let o=`<svg class="dg" viewBox="0 0 600 290"><rect x="12" y="10" width="362" height="270" rx="8" fill="#f4ecd2"/>
   <g stroke="#5d8a3a" stroke-width="1.6" stroke-linecap="round">${[[60,80],[110,150],[300,200],[340,250],[250,250],[120,268],[290,120]].map(([x,y])=>`<path d="M${x-3} ${y+4}l-1.3-7M${x+3} ${y+4}l1.3-7"/>`).join('')}</g>
   <path d="M232 282C224 262 198 246 ${P1[0]} ${P1[1]}S96 176 74 130S62 50 58 12" stroke="#7fb3d5" stroke-width="9" fill="none" stroke-linecap="round"/>
   ${az(S,90)}${az(P1,0)}${az(P2,70)}
   <path d="M${[S,P1,P2,P3].map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}" stroke="#2c6fa8" stroke-width="3.5" fill="none" stroke-dasharray="10 6" stroke-linecap="round"/>
   <g transform="translate(${P1[0]} ${P1[1]})"><rect x="-17" y="-9" width="34" height="18" fill="#c9a064" stroke="#6b4423" stroke-width="2"/><path d="M-21-9h42M-21 9h42" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/></g>
   <g transform="translate(${P2[0]} ${P2[1]})"><circle r="11" fill="#fff" stroke="#111" stroke-width="2.6"/><path d="M-11 0h22M0-11v22" stroke="#111" stroke-width="2"/></g>
   ${tree(P3[0]+2,P3[1]-12,1.1)}
   <circle cx="${S[0]}" cy="${S[1]}" r="8" fill="#2c6fa8" stroke="#fff" stroke-width="2.5"/>
   ${tag(1,P1[0]+24,P1[1]+26)}${tag(2,P2[0]+24,P2[1]+24)}${tag(3,P3[0]-24,P3[1]+22)}
   <g font-family="Nunito,sans-serif" font-weight="800" font-size="17" fill="#3b2a1a" paint-order="stroke" stroke="#f4ecd2" stroke-width="4">
    <text x="${S[0]-14}" y="${S[1]+30}">${_t('старт')}</text><text x="${P1[0]+40}" y="${P1[1]+32}">${_t('мост')}</text>
    <text x="${P2[0]-17}" y="${P2[1]-14}" text-anchor="end">${_t('мельница')}</text><text x="${P3[0]-14}" y="${P3[1]-30}" text-anchor="end">${_t('дуб')}</text>
    <text x="${S[0]+6}" y="${S[1]-50}" fill="#c8432a">${DL.N()}</text>
    <text x="${S[0]+34}" y="${S[1]-26}" fill="#b5651d">90°</text><text x="${P2[0]+30}" y="${P2[1]-28}" fill="#b5651d">70°</text></g>`;
  o+=`<g font-family="Nunito,sans-serif" font-weight="800" font-size="17"><rect x="386" y="20" width="204" height="250" rx="8" fill="#fbf6e6" stroke="#b08a4a" stroke-width="2" stroke-dasharray="5 4"/><text x="488" y="50" fill="#6b4423" text-anchor="middle" font-family="Podkova,Georgia,serif">${_t('Записи в блокноте')}</text>
   ${legs.map(([a,d,w],i)=>`${tag(i+1,412,90+i*64-6)}<text x="434" y="${90+i*64}" fill="#3b2a1a"><tspan fill="#c8432a">${a}°</tspan> · ${metres(d)}</text><text x="434" y="${114+i*64}" fill="#6b4423">→ ${w}</text>`).join('')}</g></svg>`;return o},
 steps:()=>{/* left: what one pair of steps is; right: the three steps of the sum, in order */
  const foot=(x,y)=>`<g transform="translate(${x} ${y}) scale(1.3)"><path d="M-2-6C8-8 14-4 14 0S8 8-2 6Z" fill="#d9b277" stroke="#6b4423" stroke-width="1.5"/><ellipse cx="-9" rx="5" ry="5" fill="#d9b277" stroke="#6b4423" stroke-width="1.5"/></g>`;
  const X=[46,96,146,196,246],num=(n,y)=>`<circle cx="322" cy="${y-6}" r="12" fill="#f2b544"/><text x="322" y="${y}" text-anchor="middle" font-size="16" fill="#3b2a1a">${n}</text>`;
  return `<svg class="dg" viewBox="0 0 600 230"><g font-family="Nunito,sans-serif" font-weight="800">
  ${X.map((x,i)=>foot(x,i%2?104:72)).join('')}
  ${sk(_t('левой'),X[0]-4,44,17,'#d9c9a8')}${sk(_t('правой'),X[1]+2,140,17,'#d9c9a8')}
  <path d="M${X[0]-12} 160H${X[2]-12}" stroke="#f2b544" stroke-width="3"/><path d="M${X[0]-12} 152v16M${X[2]-12} 152v16" stroke="#f2b544" stroke-width="3"/>
  ${sk(_t('1 пара шагов'),X[1]-12,190,18,'#f2b544')}${sk(_t('≈ 1,25 м'),X[1]-12,214,17,'#f3f7f0')}
  <path d="M296 24V206" stroke="#f3f7f0" stroke-opacity=".25" stroke-width="2"/>
  <text x="322" y="64" fill="#f3f7f0" font-size="18">${_t('100 м = 80 пар шагов')}</text>
  <text x="322" y="124" fill="#f2b544" font-size="18">${_t('1 пара = 100 : 80 = 1,25 м')}</text>
  <text x="322" y="184" fill="#a9d4f5" font-size="18">${_t('40 пар × 1,25 м = 50 м')}</text></g></svg>`}};

/* relief: side views and plans of the same hill. An asymmetric hill: gentle to the west, steep to the east */
const HILL={X:300,top:50,sw:118,se:58};
const hillH=x=>HILL.top*Math.exp(-((x-HILL.X)**2)/(2*(x<HILL.X?HILL.sw:HILL.se)**2));
const RL={
 /* absolute and relative height, with the real numbers of Mole Hill and the spring */
 abs:()=>{/* soft photo style cross-section: sea on the left, the hill with the cairn, the hollow with the spring; soil under the grass, so the sea-level line runs through the ground */
  const pk=hgt(58.5,2.5),sp=hgt(61.5,5.5),base=228,k=3.3,Y=h=>base-h*k,X0=300;
  const H=x=>{const hill=pk*Math.exp(-((x-X0)**2)/(2*(x<X0?110:58)**2));return x<X0?hill-Math.max(0,190-x)*.16:Math.max(hill,sp+(x-470)**2/1200)};
  const pts=[];for(let x=-4;x<=604;x+=4){let h=H(x);pts.push([x,h])}
  for(let r=0;r<3;r++)for(let i=1;i<pts.length-1;i++)pts[i][1]=(pts[i-1][1]+pts[i][1]+pts[i+1][1])/3;
  const surf=pts.map(([x,h],i)=>`${i?'L':'M'}${x} ${Y(h).toFixed(1)}`).join('');
  const hAt=x=>{const p=pts.find(q=>q[0]>=x);return p?p[1]:0},top=[X0,Y(pk)],spX=470,spY=Y(hAt(spX)),shore=pts.find(q=>q[1]>=0)[0];
  const blot=(n,y0,y1,cols,op)=>Array.from({length:n},(_,i)=>{const x=((i*97)%600),hy=Y(hAt(x));return `<circle cx="${x}" cy="${(hy+4+((i*37)%Math.max(4,y1))).toFixed(1)}" r="${4+(i%3)*3}" fill="${cols[i%cols.length]}" opacity="${op}"/>`}).join('');
  const ax=560;
  return `<svg class="dg" viewBox="0 0 600 290"><clipPath id="absc"><rect x="0" y="0" width="600" height="290" rx="10"/></clipPath><g clip-path="url(#absc)">
  <rect width="600" height="290" fill="#c9dbd6"/>${[[70,40,26],[200,28,20],[470,46,28],[540,30,18]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#dde8e2" opacity=".7"/>`).join('')}
  <circle cx="140" cy="46" r="22" fill="#fff4c8" opacity=".55"/><circle cx="140" cy="46" r="12" fill="#f6dc8a"/>
  <clipPath id="absl"><path d="${surf}L604 290H-4Z"/></clipPath>
  <g clip-path="url(#absl)"><rect width="600" height="290" fill="#7f9f4f"/>${Array.from({length:60},(_,i)=>`<circle cx="${(i*67)%600}" cy="${40+((i*41)%190)}" r="${6+(i%4)*4}" fill="${['#8aa95a','#749447','#93b064'][i%3]}" opacity=".55"/>`).join('')}
   <path d="${surf}" fill="none" stroke="#6f9a4a" stroke-width="6" opacity=".8"/>
   <rect x="-4" y="${base}" width="608" height="80" fill="#8a6a45"/>${Array.from({length:14},(_,i)=>`<ellipse cx="${(i*83)%600}" cy="${base+14+((i*23)%50)}" rx="${10+(i%3)*6}" ry="4" fill="#5e3d22" opacity=".35"/>`).join('')}</g>
  <rect x="-4" y="${base}" width="${shore+4}" height="70" fill="#5b7f95" opacity=".92"/><path d="M8 ${base+12}h26M48 ${base+24}h22M14 ${base+38}h30" stroke="#a9c3d1" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
  <ellipse cx="${spX}" cy="${spY+3}" rx="20" ry="6" fill="#5b7f95"/><path d="M${spX-10} ${spY+2}h12" stroke="#a9c3d1" stroke-width="2" stroke-linecap="round"/>
  ${line([0,base],[600,base],'#2f6f99',2.5,'9 6')}
  ${line([top[0],base],[top[0],top[1]+4],'#c8432a',4)}<path d="M${top[0]} ${top[1]}l-7 12h14z" fill="#c8432a"/>
  ${line([top[0]+30,top[1]],[ax+12,top[1]],'#e08a2e',2,'6 5')}${line([spX+22,spY],[ax+12,spY],'#e08a2e',2,'6 5')}
  ${line([ax,spY],[ax,top[1]+4],'#e08a2e',4)}<path d="M${ax} ${top[1]}l-7 12h14z" fill="#e08a2e"/>
  <g transform="translate(${top[0]} ${top[1]-2})">${SPR.cairn.replace('<g>','<g transform="scale(.7) translate(0 -22)">')}</g></g>
  <g font-family="Nunito,sans-serif" font-weight="800" font-size="17" paint-order="stroke" stroke="#eef3ea" stroke-width="5">
   <text x="12" y="${base+26}" fill="#fff" stroke="#2f5468">${_t('уровень моря — 0 м')}</text>
   <text x="${top[0]-12}" y="${(base+top[1])/2+30}" text-anchor="end" fill="#a8321e">${_t('абсолютная высота')}</text>
   <text x="${top[0]-12}" y="${(base+top[1])/2+52}" text-anchor="end" fill="#a8321e" font-size="20">${num(pk.toFixed(1))} ${_t('м')}</text>
   <text x="${ax-12}" y="${(spY+top[1])/2-6}" text-anchor="end" fill="#a8561a">${F(_t('на {0} м выше'),num((pk-sp).toFixed(1)))}</text>
   <text x="${ax-12}" y="${(spY+top[1])/2+16}" text-anchor="end" fill="#a8561a">${_t('родника')}</text>
   <text x="${spX}" y="${spY-14}" text-anchor="middle" fill="#1f5f8f">${F(_t('родник · {0} м'),num(sp.toFixed(1)))}</text></g></svg>`},
 /* slice the hill every 10 m: the edges of the slices, seen from above, are the contour lines */
 slice:(steep)=>{/* the hill and its rings are shifted so the rings sit in the middle of the lower block */
  const base=150,k=2.2,Y=h=>base-h*k,lv=[10,20,30,40],xs0=L=>[HILL.X-HILL.sw*Math.sqrt(2*Math.log(HILL.top/L)),HILL.X+HILL.se*Math.sqrt(2*Math.log(HILL.top/L))];
  const dx=300-(xs0(10)[0]+xs0(10)[1])/2,xs=L=>xs0(L).map(v=>v+dx);
  let sil='M-10 '+base;for(let x=-10;x<=610;x+=4)sil+=`L${x} ${Y(hillH(x-dx)).toFixed(1)}`;
  const cy=250;let o=`<svg class="dg" viewBox="0 0 600 320"><clipPath id="slc"><rect x="0" y="0" width="600" height="166" rx="10"/></clipPath><rect x="0" y="0" width="600" height="166" rx="10" fill="#dbe9ef"/><path d="${sil}L610 166H-10Z" fill="#9ccc7a" stroke="#5f8a3a" stroke-width="2.5" clip-path="url(#slc)"/>
   <rect x="0" y="176" width="600" height="144" rx="10" fill="#f4ecd2"/>`;
  lv.forEach(L=>{const [a,b]=xs(L);o+=line([a,Y(L)],[b,Y(L)],'#a0522d',2,'6 4')+line([a,Y(L)],[a,cy],'#a0522d',1,'2 5')+line([b,Y(L)],[b,cy],'#a0522d',1,'2 5');
   const ry=(b-a)*.17;o+=`<ellipse cx="${(a+b)/2}" cy="${cy}" rx="${(b-a)/2}" ry="${ry}" fill="none" stroke="#a0522d" stroke-width="${L%20?1.8:2.6}"/>`;
   o+=lb(L+' '+_t('м'),a-8,Y(L)+6,17,'#6b4423','end')});
  /* the top: a flag on the hill in the side view and the same flag on the point in the view from above */
  const flag=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-26" stroke="#5e3d22" stroke-width="2.5" stroke-linecap="round"/><path d="M0-26l16 5-16 6z" fill="#c8432a"/></g>`;
  o+=flag(HILL.X+dx,Y(HILL.top)+1,1)+`<circle cx="${HILL.X+dx}" cy="${cy}" r="4" fill="#3b2a1a"/>`+lb(_t('вид сбоку'),14,28,17,'#3b2a1a','start')+lb(_t('вид сверху: горизонтали'),14,198,17,'#6b4423','start');
  /* steep version: ring the part of the rings where they are far apart (gentle) and where they are close (steep) */
  if(steep){const [l1,r1]=xs(10),[l4,r4]=xs(40),ring=(x1,x2,col)=>`<ellipse cx="${(x1+x2)/2}" cy="${cy}" rx="${(x2-x1)/2+12}" ry="24" fill="${col}" fill-opacity=".1" stroke="${col}" stroke-width="2.5" stroke-dasharray="7 5"/>`;
}
  if(steep)o+=lb(_t('пологий склон'),14,92,17,'#2c5a20','start')+lb(_t('крутой склон'),586,92,17,'#c8432a','end');
  return o+`</svg>`},
 /* hill or hollow: the same rings, slope ticks point downhill */
 ticks:()=>{const pan=(x,hill)=>{const cx=x+140,cy=96,rs=[78,54,30],k=1.3;let o=`<rect x="${x}" y="10" width="280" height="172" rx="10" fill="#f4ecd2"/>`;
   rs.forEach((r,i)=>{o+=`<ellipse cx="${cx}" cy="${cy}" rx="${r*k}" ry="${r}" fill="none" stroke="#a0522d" stroke-width="2.2"/>`;
    const L=hill?[10,20,30][i]:[30,20,10][i];o+=`<text x="${cx+r*k}" y="${cy+4}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="700" font-size="12" fill="#a0522d" paint-order="stroke" stroke="#f4ecd2" stroke-width="5">${L}</text>`});
   /* slope ticks on the inner line: along the normal, outwards for a hill, inwards for a hollow */
   let d='';[60,120,180,240,300].forEach(t=>{const tr=t*Math.PI/180,r=30,px=cx+r*k*Math.cos(tr),py=cy+r*Math.sin(tr),nx=Math.cos(tr)/(r*k),ny=Math.sin(tr)/r,l=Math.hypot(nx,ny),s2=hill?11:-11;
    d+=`M${px.toFixed(1)} ${py.toFixed(1)}l${(nx/l*s2).toFixed(1)} ${(ny/l*s2).toFixed(1)}`});
   o+=`<path d="${d}" stroke="#a0522d" stroke-width="2.6" stroke-linecap="round"/>`;
   o+=`<circle cx="${cx}" cy="${cy}" r="3" fill="#3b2a1a"/>${lb(hill?num('35,2'):num('4,8'),cx,cy-8,13)}`;
   const g=x+40,w=200,yb=250;o+=`<rect x="${x}" y="192" width="280" height="76" rx="10" fill="#dbe9ef"/><path d="M${g} ${yb}${hill?`C${g+70} ${yb} ${g+70} 204 ${g+100} 204S${g+130} ${yb} ${g+w} ${yb}`:`C${g+70} ${yb} ${g+70} 262 ${g+100} 262S${g+130} ${yb} ${g+w} ${yb}`}" fill="none" stroke="#5f8a3a" stroke-width="4"/>${hill?'':`<ellipse cx="${g+100}" cy="260" rx="16" ry="3" fill="#7fc3e2"/>`}`;
   return o+sk(hill?_t('холм: чёрточки наружу'):_t('котловина: чёрточки внутрь'),cx,294,16,hill?'#b9e39a':'#a9d4f5')};
  return `<svg class="dg" viewBox="0 0 600 304">${pan(10,true)}${pan(310,false)}</svg>`},
 /* a line A–B across the contours, and the profile drawn below it */
 profile:()=>{const lv=[10,20,30,40],xs=L=>[HILL.X-HILL.sw*Math.sqrt(2*Math.log(HILL.top/L)),HILL.X+HILL.se*Math.sqrt(2*Math.log(HILL.top/L))],cy=70,base=300,k=2.6,Y=h=>base-h*k;
  let o=`<svg class="dg" viewBox="0 0 600 320"><rect x="0" y="0" width="600" height="140" rx="10" fill="#f4ecd2"/>`;
  lv.forEach(L=>{const [a,b]=xs(L);o+=`<ellipse cx="${(a+b)/2}" cy="${cy}" rx="${(b-a)/2}" ry="${(b-a)*.15}" fill="none" stroke="#a0522d" stroke-width="2"/>`});
  o+=line([30,cy],[570,cy],'#c8432a',2.5)+lb('A',22,cy+6,18,'#c8432a','end')+lb('B',578,cy+6,18,'#c8432a','start');
  o+=`<rect x="0" y="150" width="600" height="170" rx="10" fill="#fbf6e6"/>`+lv.map(L=>line([40,Y(L)],[560,Y(L)],'#c9b37e',1)+`<text x="34" y="${Y(L)+4}" text-anchor="end" font-family="Nunito,sans-serif" font-weight="700" font-size="12" fill="#6b4423">${L}</text>`).join('')+line([40,base],[560,base],'#6b4423',1.5);
  let pts=[];lv.forEach(L=>{const [a,b]=xs(L);pts.push([a,L],[b,L]);o+=line([a,cy],[a,Y(L)],'#a0522d',1,'3 5')+line([b,cy],[b,Y(L)],'#a0522d',1,'3 5')});
  let d='M40 '+base;for(let x=40;x<=560;x+=4)d+=`L${x} ${Y(hillH(x)).toFixed(1)}`;o+=`<path d="${d}" fill="none" stroke="#5f8a3a" stroke-width="4"/>`;
  pts.forEach(([x,L])=>o+=`<circle cx="${x.toFixed(1)}" cy="${Y(L).toFixed(1)}" r="4.5" fill="#c8432a"/>`);
  return o+lb(_t('профиль по линии A–B'),560,176,15,'#6b4423','end')+`</svg>`},
 /* quiz picture: rings 10–15–20 with point A on the 15 m line */
 qh:()=>`<svg class="dg" viewBox="0 0 600 220"><rect x="120" y="6" width="360" height="208" rx="10" fill="#f4ecd2"/>${[[150,90,'10'],[105,62,'15'],[60,36,'20']].map(([rx,ry,t])=>`<ellipse cx="300" cy="110" rx="${rx}" ry="${ry}" fill="none" stroke="#a0522d" stroke-width="2.2"/><text x="${300-rx}" y="114" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="700" font-size="13" fill="#a0522d" paint-order="stroke" stroke="#f4ecd2" stroke-width="4">${t}</text>`).join('')}
  <circle cx="${300+105*Math.cos(.8)}" cy="${110+62*Math.sin(.8)}" r="7" fill="#c8432a" stroke="#fff" stroke-width="2"/><text x="${300+105*Math.cos(.8)+12}" y="${110+62*Math.sin(.8)+20}" font-family="Podkova,Georgia,serif" font-weight="800" font-size="20" fill="#c8432a">A</text></svg>`,
 qsteep:()=>{const lv=[10,20,30,40],xs=L=>[HILL.X-HILL.sw*Math.sqrt(2*Math.log(HILL.top/L)),HILL.X+HILL.se*Math.sqrt(2*Math.log(HILL.top/L))];let o=`<svg class="dg" viewBox="0 0 600 200"><rect x="20" y="6" width="560" height="188" rx="10" fill="#f4ecd2"/>`;
  lv.forEach(L=>{const [a,b]=xs(L);o+=`<ellipse cx="${(a+b)/2}" cy="100" rx="${(b-a)/2}" ry="${(b-a)*.2}" fill="none" stroke="#a0522d" stroke-width="2"/>`});
  return o+lb(_t('А'),56,108,26,'#2c6fa8')+lb(_t('Б'),440,108,26,'#c8432a')+`</svg>`}};

/* describing a route: a small plan with the legs of the route */
const RT={
 plan:mini=>{/* camp → bridge along the road (90°), then north up the far bank to the mill (0°); the north leg, the bridge end and the mill share one line */
  const X=378,R=356;return `<svg class="dg" viewBox="0 0 600 260"><rect x="10" y="8" width="580" height="244" rx="10" fill="#f4ecd2"/>
  <path d="M${R} 18C${R-6} 80 ${R+6} 140 ${R} 250" stroke="#2f7fb0" stroke-width="12" fill="none" opacity=".75"/>
  <path d="M60 196H${R-22}" stroke="#6b4423" stroke-width="12"/><path d="M60 196H${R-22}" stroke="#e7a14a" stroke-width="7"/>
  <path d="M${R-22} 196H${X}" stroke="#6b4423" stroke-width="16"/><path d="M${R-22} 196H${X}" stroke="#e7a14a" stroke-width="10"/>
  <path d="M70 182 84 158 98 182Z" fill="#d98b3a" stroke="#3b2a1a" stroke-width="2"/>
  <g transform="translate(${X} 62)"><circle r="13" fill="#f4ecd2" stroke="#111" stroke-width="2.4"/><path d="M-13 0h26M0-13v26" stroke="#111" stroke-width="1.6"/></g>
  <path d="M84 212H${X}V90" stroke="#c8432a" stroke-width="3.5" fill="none" stroke-dasharray="9 6"/><path d="M${X} 82l-7 13h14z" fill="#c8432a"/>
  <g font-family="Nunito,sans-serif" font-weight="800" font-size="17" fill="#3b2a1a" paint-order="stroke" stroke="#f4ecd2" stroke-width="4">
   <text x="84" y="242" text-anchor="middle">${_t('лагерь')}</text><text x="${X}" y="242" text-anchor="middle">${_t('мост')}</text><text x="${X+22}" y="68">${_t('мельница')}</text>
   ${mini?`<text x="210" y="238" text-anchor="middle" fill="#c8432a">300 ${_t('м')} · ${_t('на восток')}</text><text x="${X+14}" y="150" fill="#c8432a">200 ${_t('м')} · ${_t('на север')}</text>`:`<text x="210" y="238" text-anchor="middle" fill="#c8432a">1. 300 ${_t('м')} · 90°</text><text x="${X+14}" y="150" fill="#c8432a">2. 200 ${_t('м')} · 0°</text>`}</g>
  <g transform="translate(540 62)"><path d="M0-22 7 4 0-1-7 4Z" fill="#c8432a"/><text y="-28" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="17" fill="#c8432a">${DL.N()}</text></g></svg>`}};
