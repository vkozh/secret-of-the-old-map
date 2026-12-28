/* «Тайна старого плана» — The hand-drawn island plan as SVG: terrain, rivers, roads, labels.
   Part of the game code in js/game/, loaded in order by index.html; all parts share one scope. */
/* ───────── the plan (SVG) ───────── */
const objAt=(x,y)=>OBJ.find(o=>o.x===x&&o.y===y);
const cls=t=>({'~':'sea','l':'lake','f':'forest','c':'forest','o':'shrub','s':'swamp','k':'swamp','g':'swamp','y':'sand'})[t]||'meadow';
/* wobbly hand-drawn line between two points */
const wob=(x0,y0,x1,y1,k,a)=>{const mx=(x0+x1)/2,my=(y0+y1)/2,nx=-(y1-y0),ny=x1-x0,l=Math.hypot(nx,ny)||1,o=(R(k)-.5)*(a||5);return `M${x0} ${y0}Q${mx+nx/l*o} ${my+ny/l*o} ${x1} ${y1}`};
/* contour lines by marching squares on a fine grid */
const contours=(levels,res)=>{const out={};const nx=W*res,ny=H*res,g=[];
 for(let j=0;j<=ny;j++){g[j]=[];for(let i=0;i<=nx;i++)g[j][i]=hgt(i/res,j/res)}
 levels.forEach(L=>{let d='';for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const a=g[j][i],b=g[j][i+1],c=g[j+1][i+1],e=g[j+1][i];const idx=(a>L?8:0)|(b>L?4:0)|(c>L?2:0)|(e>L?1:0);if(idx===0||idx===15)continue;
  const s=T/res,X=i*s,Y=j*s,ip=(p,q)=>(L-p)/(q-p);
  const top=[X+ip(a,b)*s,Y],rt=[X+s,Y+ip(b,c)*s],bt=[X+ip(e,c)*s,Y+s],lf=[X,Y+ip(a,e)*s];
  const seg={1:[lf,bt],2:[bt,rt],3:[lf,rt],4:[top,rt],5:[lf,top,bt,rt],6:[top,bt],7:[lf,top],8:[lf,top],9:[top,bt],10:[lf,bt,top,rt],11:[top,rt],12:[lf,rt],13:[bt,rt],14:[lf,bt]}[idx];
  for(let k=0;k<seg.length;k+=2)d+=`M${seg[k][0].toFixed(1)} ${seg[k][1].toFixed(1)}L${seg[k+1][0].toFixed(1)} ${seg[k+1][1].toFixed(1)}`}
  out[L]=d});return out};
/* everything that never changes: terrain, outlines, water, roads, relief, point symbols, names */
const staticPlan=()=>{let o='';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)o+=tile(at(x,y)==='r'||at(x,y)==='b'||at(x,y)==='='||at(x,y)==='l'?'.':at(x,y),x*T,y*T,T,y*W+x);
 /* outlines of land areas: dotted, coast and lake shore: solid blue */
 let dots='',coast='';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)[[1,0],[0,1]].forEach(([dx,dy])=>{const a=cls(at(x,y)),b=cls(at(x+dx,y+dy));if(at(x+dx,y+dy)==='#'||a===b)return;
  const x0=(x+dx)*T,y0=(y+dy)*T,x1=dx?x0:x0+T,y1=dx?y0+T:y0,k=y*W+x+dx*500;
  if((a==='sea'||b==='sea')&&(at(x,y)==='r'||at(x+dx,y+dy)==='r'))return;
  if(a==='sea'||b==='sea')coast+=wob(x0,y0,x1,y1,k,8);else if(a!=='lake'&&b!=='lake')dots+=wob(x0,y0,x1,y1,k,5)});
 o+=`<path d="${dots}" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray=".1 6" opacity=".75"/>`;
 o+=`<path d="${coast}" fill="none" stroke="${C.waterD}" stroke-width="2.4" stroke-linecap="round"/>`;
 /* lake */
 LAKES.forEach(l=>{const cx=l.x*T,cy=l.y*T,rx=l.rx*T,ry=l.ry*T;o+=`<path d="M${cx-rx} ${cy}C${cx-rx} ${cy-ry*1.1} ${cx+rx*.9} ${cy-ry*1.2} ${cx+rx} ${cy-ry*.1}S${cx+rx*.3} ${cy+ry*1.2} ${cx-rx*.2} ${cy+ry}S${cx-rx} ${cy+ry*.5} ${cx-rx} ${cy}Z" fill="${C.water}" stroke="${C.waterD}" stroke-width="2.4"/>`});
 /* rivers: from the north edge to the sea, opening out into the bay */
 RIVERS.forEach((R,ri)=>{const rp=[[R.x,-.2]];for(let j=0;j<=8;j++)rp.push([R.x+(j%2?.12:-.1)*(ri?.7:1),j+.5]);rp.push([R.x,9.02]);
  let rv=`M${rp[0][0]*T} ${rp[0][1]*T}`;for(let j=1;j<rp.length-1;j++){const m=[(rp[j][0]+rp[j+1][0])/2,(rp[j][1]+rp[j+1][1])/2];rv+=`Q${rp[j][0]*T} ${rp[j][1]*T} ${m[0]*T} ${m[1]*T}`}rv+=`L${rp[rp.length-1][0]*T} ${rp[rp.length-1][1]*T}`;
  const w=R.w,hw=w/2;
  o+=`<path d="${rv}" fill="none" stroke="${C.waterD}" stroke-width="${w+5}" stroke-linecap="butt"/><path d="${rv}" fill="none" stroke="${C.river}" stroke-width="${w}" stroke-linecap="butt"/>`;
  const mx=R.x*T,my=9*T;
  o+=`<defs><linearGradient id="mouth${ri}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.river}"/><stop offset=".75" stop-color="${C.water}"/></linearGradient></defs>
   <path d="M${mx-hw} ${my-14}Q${mx-hw-1.5} ${my-2} ${mx-hw-25} ${my+1}Q${mx} ${my+22} ${mx+hw+25} ${my+1}Q${mx+hw+1.5} ${my-2} ${mx+hw} ${my-14}Z" fill="url(#mouth${ri})"/>
   <path d="M${mx-hw-2.5} ${my-16}Q${mx-hw-3.5} ${my-3} ${mx-hw-25} ${my+1}M${mx+hw+2.5} ${my-16}Q${mx+hw+3.5} ${my-3} ${mx+hw+25} ${my+1}" fill="none" stroke="${C.waterD}" stroke-width="2.6" stroke-linecap="round"/>`;
  o+=`<path d="M${R.x*T+2} ${R.arrow*T}v26m-5-7 5 8 5-8" fill="none" stroke="${C.waterD}" stroke-width="2.2"/>`});
 /* roads (double line) */
 const isRoad=(x,y)=>'=b'.includes(at(x,y));let rd='';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(isRoad(x,y))[[1,0],[0,1]].forEach(([dx,dy])=>{if(isRoad(x+dx,y+dy))rd+=`M${(x+.5)*T} ${(y+.5)*T}L${(x+dx+.5)*T} ${(y+dy+.5)*T}`});
 rd+=`M${25.5*T} ${3.5*T}L${27*T} ${3.5*T}`;
 o+=`<path d="${rd}" stroke="${C.roadD}" stroke-width="14" stroke-linecap="round" fill="none"/><path d="${rd}" stroke="${C.road}" stroke-width="9" stroke-linecap="round" fill="none"/>`;
 /* the boardwalk through Bearing Bog: planks between neighbouring boardwalk tiles (and the road at both ends) */
 {const isG=(x,y)=>at(x,y)==='g',isR=(x,y)=>'=b'.includes(at(x,y));let gw='';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(isG(x,y))[[1,0],[0,1],[1,1],[1,-1],[-1,0]].forEach(([dx,dy])=>{const nx=x+dx,ny=y+dy;
   if(!(isG(nx,ny)||(isR(nx,ny)&&dy===0)))return;if(dx===-1&&isG(nx,ny))return;
   if(dx&&dy&&(isG(x+dx,y)||isG(x,y+dy)))return;gw+=`M${(x+.5)*T} ${(y+.5)*T}L${(nx+.5)*T} ${(ny+.5)*T}`});
  o+=`<path d="${gw}" stroke="#6b4423" stroke-width="17" stroke-linecap="round" fill="none"/><path d="${gw}" stroke="#d9b277" stroke-width="12" stroke-linecap="round" fill="none"/><path d="${gw}" stroke="#8a5a2b" stroke-width="12" stroke-dasharray="1.6 6.4" fill="none"/>`}
 /* bridge */
 /* relief: contour lines every 5 m, every 10 m a bit thicker; height mark on the hilltop */
 const cs=contours([5,10,15,20,25,30,35,40,45],8);
 Object.entries(cs).forEach(([L,d])=>o+=`<path d="${d}" fill="none" stroke="${C.contour}" stroke-width="${L%10?1.5:2.4}" stroke-linecap="round" opacity=".9"/>`);
 o+=`<g font-family="Nunito,sans-serif" font-weight="700" font-size="11" fill="${C.contour}" text-anchor="middle"><text x="${6.05*T}" y="${2.62*T}" transform="rotate(-62 ${6.05*T} ${2.62*T})">10</text><text x="${8.6*T}" y="${2.55*T}" transform="rotate(50 ${8.6*T} ${2.55*T})">20</text></g>`;
 o+=`<g font-family="Nunito,sans-serif" font-weight="800" font-size="12" fill="${C.ink}"><circle cx="${8.02*T}" cy="${1.82*T}" r="2.6"/><text x="${8.12*T}" y="${1.88*T}">${num(32.0)}</text></g>`;
 /* Mole's Hills: contour labels (the top of the numbers looks uphill), height marks, slope ticks (they point downhill) */
 {const cross=(L,y,x0,x1)=>{let a=x0,b=x1;for(let i=0;i<40;i++){const m=(a+b)/2;(hgt(m,y)<L)===(hgt(a,y)<L)?a=m:b=m}return (a+b)/2};
  o+=`<g font-family="Nunito,sans-serif" font-weight="700" font-size="11" fill="${C.contour}" text-anchor="middle" paint-order="stroke" stroke="${C.paper}" stroke-width="3">`+
   [10,20,30,40].map(L=>{const x=cross(L,2.75,54,58.5);return `<text x="${x*T}" y="${2.75*T+4}" transform="rotate(90 ${x*T} ${2.75*T})">${L}</text>`}).join('')+`</g>`;
  const ring=(cx,cy,L,inward,n,skip)=>{let d='';for(let i=0;i<n;i++){const an=i/n*2*Math.PI;if(skip&&skip(an))continue;const sx=Math.sin(an),sy=-Math.cos(an);let r0=.05,r1=3;
    for(let k=0;k<40;k++){const m=(r0+r1)/2;(hgt(cx+m*sx,cy+m*sy)<L)===(hgt(cx+r0*sx,cy+r0*sy)<L)?r0=m:r1=m}
    const r=(r0+r1)/2,px=(cx+r*sx)*T,py=(cy+r*sy)*T,k=inward?-7:7;d+=`M${px.toFixed(1)} ${py.toFixed(1)}l${(sx*k).toFixed(1)} ${(sy*k).toFixed(1)}`}return d};
  o+=`<path d="${ring(58.5,2.5,45,false,10)}${ring(61.5,5.5,10,true,9,an=>an>2.7&&an<3.6)}" stroke="${C.contour}" stroke-width="2" stroke-linecap="round"/>`;
  o+=`<g font-family="Nunito,sans-serif" font-weight="800" font-size="12" fill="${C.ink}" paint-order="stroke" stroke="${C.paper}" stroke-width="3"><circle cx="${58.5*T}" cy="${2.5*T}" r="2.6"/><text x="${58.5*T-50}" y="${2.5*T+26}">${num(hgt(58.5,2.5).toFixed(1))}</text><circle cx="${61.5*T}" cy="${5.5*T}" r="2.6"/><text x="${61.5*T+20}" y="${5.5*T+22}">${num(hgt(61.5,5.5).toFixed(1))}</text></g>`}
 /* point symbols */
 DECOR.forEach(d=>{const cx=(d.x+.5)*T,cy=(d.y+.5)*T,sx=d.x*T+13,sy=(d.y+1)*T-13;
  o+=`<g transform="translate(${cx+6} ${cy-4})">${ART.pic({well:'objects/well',tree:'objects/oak',hut:'objects/hut'}[d.t],{well:50,tree:78,hut:60}[d.t],{well:0,tree:-12,hut:-4}[d.t])}</g>`;
  /* the plan symbol, small, in the lower-left corner of the tile, on top of the picture */
  o+=`<g opacity=".95"><rect x="${sx-10}" y="${sy-10}" width="20" height="20" rx="4" fill="#fffaf0" stroke="${C.ink}" stroke-opacity=".4"/>`;
  if(d.t==='well')o+=`<circle cx="${sx}" cy="${sy}" r="5" fill="#fff" stroke="${C.waterD}" stroke-width="2.2"/><circle cx="${sx}" cy="${sy}" r="1.6" fill="${C.waterD}"/>`;
  if(d.t==='hut')o+=`<rect x="${sx-6}" y="${sy-4.5}" width="12" height="9" fill="#111"/>`;
  if(d.t==='tree')o+=`<g stroke="${C.forestD}" stroke-width="1.8" fill="#fff"><circle cx="${sx}" cy="${sy-3}" r="4.5"/><path d="M${sx} ${sy+1.5}v5M${sx-3.5} ${sy+6.5}h7"/></g>`;
  o+=`</g>`});
 SCENERY.forEach(([k,x,y,b])=>o+=`<g transform="translate(${x*T} ${y*T})">${ART.pic(k,b)}</g>`);
 BRIDGES.forEach(b=>o+=`<g transform="translate(${(b.x+.5)*T+4} ${(b.y+.5)*T})">${ART.pic(b.pic,64)}</g>`);
 /* light tile grid: helps to count tiles */
 let gr='';for(let x=1;x<W;x++)gr+=`M${x*T} 0V${H*T}`;for(let y=1;y<H;y++)gr+=`M0 ${y*T}H${W*T}`;
 o+=`<path d="${gr}" stroke="${C.ink}" stroke-opacity=".09" stroke-width="1" fill="none"/>`;
 /* names, in the italic of old plans */
 const lab=(t,x,y,r,sz,col)=>`<text x="${x*T}" y="${y*T}" ${r?`transform="rotate(${r} ${x*T} ${y*T})"`:''} font-size="${sz||15}" fill="${col||C.ink}">${t}</text>`;
 o+=`<g class="plab" font-family="Georgia,'Times New Roman',serif" font-style="italic" text-anchor="middle" paint-order="stroke" stroke="${C.paper}" stroke-width="3.5" stroke-linejoin="round">`+
  lab(_t('бухта Тихая'),6.5,9.6,0,18,C.waterD)+lab(_t('р. Звонкая'),11.12,6.6,-90,15,C.waterD)+lab(_t('оз. Круглое'),9.5,6.12,0,12,C.waterD)+
  lab(_t('Лысый холм'),8.95,.62,0,15)+lab(_t('Чёрная топь'),3.1,2.18,0,15,C.waterD)+lab(_t('Сосновый бор'),2.6,.4,0,14)+
  lab(_t('Старый дуб'),2.62,7.24,0,12)+lab(_t('изба'),4.66,7.95,0,11)+lab(_t('кол.'),10.5,6.98,0,11)+
  lab(_t('Поляна землемера'),21.1,6.62,0,19,'#6b4423')+lab(_t('Утиный пруд'),17.5,7.12,0,13,C.waterD)+lab(_t('руч. Быстрый'),24.12,1.7,-90,14,C.waterD)+lab(_t('мельница'),23.45,8.12,0,13)+lab(_t('Звёздная поляна'),31.3,2.55,0,19,'#6b4423')+lab(_t('Комариное болото'),31,7.25,0,13,C.waterD)+lab(_t('руч. Светлый'),37.12,6.3,-90,14,C.waterD)+lab(_t('хижина землемера'),14.5,3.16,0,12)+
  lab(_t('Азимутная гать'),44.5,5.62,0,19,'#6b4423')+lab(_t('руч. Гремучий'),51.12,6.3,-90,14,C.waterD)+lab(_t('Холмы Крота'),56.7,8.62,0,19,'#6b4423')+lab(_t('холм Кротовый'),58.6,.55,0,14)+lab(_t('маяк'),63.3,8.4,0,12)+lab(_t('родн.'),61.5,6.35,0,11,C.waterD)+'</g>';
 return o};

/* the big signpost: where the roads from the signpost lead and how far (distances along the road, 1 tile = 100 m) */
const SIGNBOARDS=[['N',()=>_t('Смотровая вышка'),600,''],['N',()=>_t('Мост через Звонкую'),800,'E'],['W',()=>_t('Лагерь у Старого дуба'),300,''],['S',()=>_t('Бухта Тихая'),250,'']];
const ROT={N:0,NE:45,E:90,SE:135,S:180,SW:225,W:270,NW:315};
const signpost=()=>{const tilt=[-1.6,1.2,-1,1.4];
 let o=`<svg class="bigsign" viewBox="0 0 600 480" role="img" aria-label="${_t('Дорожный указатель')}"><defs>
  <linearGradient id="spWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6c58f"/><stop offset=".55" stop-color="#d4a86a"/><stop offset="1" stop-color="#b9864a"/></linearGradient>
  <linearGradient id="spPost" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b4423"/><stop offset=".45" stop-color="#9a6a3a"/><stop offset="1" stop-color="#5b3a1c"/></linearGradient></defs>
 <ellipse cx="300" cy="462" rx="150" ry="14" fill="#000" opacity=".22"/>
 <rect x="285" y="30" width="30" height="432" rx="5" fill="url(#spPost)" stroke="#3b2a1a" stroke-width="3"/><path d="M293 50v400M305 70q2 180-1 380" stroke="#4a2e16" stroke-width="1.6" opacity=".55" fill="none"/>
 <path d="M272 34 300 10 328 34Z" fill="#7a4a22" stroke="#3b2a1a" stroke-width="3" stroke-linejoin="round"/><circle cx="300" cy="24" r="3" fill="#3b2a1a"/>
 <path d="M150 462q20-34 44-10 14-30 36-6 20-30 40-2 28-26 52 0 22-28 46-2 24-24 44 4 20-18 38 16z" fill="#7fae4f" stroke="#3b2a1a" stroke-width="2.5" stroke-linejoin="round"/>
 <ellipse cx="238" cy="458" rx="16" ry="8" fill="#a9a497" stroke="#3b2a1a" stroke-width="2"/><ellipse cx="372" cy="460" rx="12" ry="7" fill="#bdb8aa" stroke="#3b2a1a" stroke-width="2"/>
 ${[[200,440],[418,438],[340,436]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="4" fill="#f2d24c"/><circle r="1.8" fill="#c97424"/></g>`).join('')}
 <g font-family="Podkova,Georgia,serif" font-weight="800">`;
 SIGNBOARDS.forEach(([d,n,m,then],i)=>{const y=48+i*100,left=d==='W'||d==='SW'||d==='NW',right=then==='E'||d==='E';
  const x0=66,x1=534,h=74,tip=left?`M${x0} ${y+h/2}L${x0+30} ${y}H${x1-6}q6 0 6 6V${y+h-6}q0 6-6 6H${x0+30}Z`:right?`M${x1} ${y+h/2}L${x1-30} ${y}H${x0+6}q-6 0-6 6V${y+h-6}q0 6 6 6H${x1-30}Z`:`M${x0+8} ${y}H${x1-8}q8 0 8 8V${y+h-8}q0 8-8 8H${x0+8}q-8 0-8-8V${y+8}q0-8 8-8Z`;
  o+=`<g transform="rotate(${tilt[i]} 300 ${y+h/2})"><clipPath id="spc${i}"><path d="${tip}"/></clipPath><path d="${tip}" fill="#3b2a1a" opacity=".25" transform="translate(3 5)"/><path d="${tip}" fill="url(#spWood)"/>
   <g clip-path="url(#spc${i})"><path d="M${x0+40} ${y+18}q120-6 240 0t220 2M${x0+34} ${y+54}q140 5 260-1t180 1" stroke="#a87a44" stroke-width="1.6" fill="none" opacity=".7"/><ellipse cx="${x1-70}" cy="${y+40}" rx="9" ry="4" fill="none" stroke="#a87a44" stroke-width="1.6" opacity=".8"/></g><path d="${tip}" fill="none" stroke="#4a2e16" stroke-width="3" stroke-linejoin="round"/>
   <circle cx="292" cy="${y+12}" r="3" fill="#5b4a3a"/><circle cx="308" cy="${y+h-12}" r="3" fill="#5b4a3a"/>`;
  /* round chip with an arrow pointing the real way on the plan (north up) */
  const cx=x0+68,cy=y+h/2;
  const arr=a=>`<g transform="translate(${cx} ${cy}) rotate(${a})"><path d="M0-21 9-5H3.5V19h-7V-5H-9Z" fill="#c8432a"/></g>`;
  o+=`<circle cx="${cx}" cy="${cy}" r="29" fill="#f6ecd2" stroke="#4a2e16" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="#d9c79f" stroke-width="1.5"/>${then?`<g transform="translate(${cx} ${cy})"><path d="M-6 17V-6H15" fill="none" stroke="#c8432a" stroke-width="6" stroke-linejoin="round"/><path d="M13-14 23-6 13 2Z" fill="#c8432a"/></g>`:arr(ROT[d])}`;
  const side=DL[d]()+(then?' → '+DL[then]():''),t2=`${side} · ${metres(m)}${then?' '+_t('по дороге'):''}`;
  /* carved letters: a light edge under the dark text */
  o+=`<text x="${cx+46}" y="${y+34}" font-size="25" fill="#f6e2b4" transform="translate(1 1.5)">${n()}</text><text x="${cx+46}" y="${y+34}" font-size="25" fill="#3b2a1a">${n()}</text>
   <text x="${cx+46}" y="${y+62}" font-size="20" fill="#f6e2b4" transform="translate(1 1.2)">${t2}</text><text x="${cx+46}" y="${y+62}" font-size="20" fill="#6b4423">${t2}</text></g>`});
 return o+`</g></svg>`};
const readSign=()=>{modal(`<h2>${_t('Дорожный указатель')}</h2>${signpost()}<p class="tip">${_t('Указатель показывает, куда ведёт дорога и сколько по ней идти. Стрелка на дощечке смотрит так же, как на плане: север — вверх. 100 м — это одна клетка.')}</p><button class="btn" id="mok">${_t('Понятно')}</button>`);omTrack('signpost')};
