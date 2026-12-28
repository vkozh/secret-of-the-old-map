/* Drawing helpers: plan symbols for every terrain (drawn in code as SVG strings),
   object sprites and portraits (the illustrations in img/), stamp pictures and the map piece icon. */
(function(){
 /* deterministic "random" numbers, so the hand-drawn plan looks the same every time */
 const R=i=>{const s=Math.sin(i*12.9898+78.233)*43758.5453;return s-Math.floor(s)};
 const C={ink:'#3b2a1a',paper:'#f4e9cc',meadow:'#eef0c6',forest:'#bfe0a0',forestD:'#3f7a2c',shrub:'#d9ebb4',sand:'#f3e2a8',sandD:'#b08a4a',
  water:'#a8d6ea',waterD:'#2f7fb0',river:'#7fc3e2',road:'#e7a14a',roadD:'#6b4423',contour:'#a0522d',grass:'#6f8f3a'};
 /* plan symbol for one tile; x,y = top-left corner, s = tile size, k = seed */
 const tile=(t,x,y,s,k)=>{let o='';const r=n=>R(k*7.13+n);if(t==='g')t='s';
  const base={'~':C.water,'l':C.water,'y':C.sand,'f':C.forest,'c':C.forest,'o':C.shrub,'s':C.meadow,'k':'#dfe6b8','.':C.meadow,'=':C.meadow,'r':C.meadow,'b':C.meadow}[t]||C.meadow;
  o+=`<rect x="${x}" y="${y}" width="${s+.6}" height="${s+.6}" fill="${base}"/>`;
  const q=s/64;
  if(t==='f'||t==='c'){const pts=[[.25,.27],[.7,.22],[.45,.55],[.2,.78],[.75,.72]];
   pts.forEach((p,i)=>{const cx=x+(p[0]+(r(i)-.5)*.12)*s,cy=y+(p[1]+(r(i+9)-.5)*.12)*s;
    if(t==='f')o+=`<g stroke="${C.forestD}" stroke-width="${1.6*q}" fill="none"><circle cx="${cx}" cy="${cy-3*q}" r="${5*q}"/><path d="M${cx} ${cy+2*q}v${5*q}"/></g>`;
    else o+=`<path d="M${cx} ${cy-7*q}l${4.5*q} ${8*q}h${-3*q}l${3*q} ${5*q}h${-9*q}l${3*q} ${-5*q}h${-3*q}z" fill="${C.forestD}"/>`})}
  if(t==='.'){for(let i=0;i<4;i++){const cx=x+(.15+.7*r(i))*s,cy=y+(.15+.7*r(i+5))*s;o+=`<path d="M${cx-3*q} ${cy}l${1*q} ${-5*q}M${cx+1*q} ${cy}l${1*q} ${-5*q}" stroke="${C.grass}" stroke-width="${1.3*q}" stroke-linecap="round"/>`}}
  if(t==='o'){[[.28,.3],[.7,.4],[.4,.72]].forEach((p,i)=>{const cx=x+p[0]*s,cy=y+p[1]*s;o+=`<g fill="none" stroke="${C.forestD}" stroke-width="${1.3*q}"><circle cx="${cx-4*q}" cy="${cy}" r="${2.6*q}"/><circle cx="${cx+3*q}" cy="${cy-1*q}" r="${2.6*q}"/><circle cx="${cx}" cy="${cy+4*q}" r="${2.6*q}"/></g>`})}
  if(t==='s'){for(let j=0;j<5;j++){const yy=y+(.14+j*.18)*s,xx=x+(j%2?.12:.38)*s;o+=`<path d="M${xx} ${yy}h${s*.28}M${xx+s*.36} ${yy}h${s*.2}" stroke="${C.waterD}" stroke-width="${2*q}" stroke-linecap="round"/>`}}
  /* reed bed: dense tall stalks with brown cattail heads, too thick to walk through */
  if(t==='k'){for(let i=0;i<9;i++){const cx=x+(.1+.8*((i%3)/2*.85+r(i)*.15))*s,cy=y+(.3+.3*Math.floor(i/3)+.08*r(i+3))*s,h=(14+6*r(i+7))*q,lean=(r(i+11)-.5)*6*q;
    o+=`<g stroke-linecap="round"><path d="M${cx} ${cy}l${lean} ${-h}M${cx-3*q} ${cy}l${lean-3*q} ${-h*.75}M${cx+3*q} ${cy}l${lean+2*q} ${-h*.8}" stroke="${C.forestD}" stroke-width="${1.4*q}"/><path d="M${cx+lean} ${cy-h+1*q}v${-6*q}" stroke="#7a4f24" stroke-width="${3.6*q}"/></g>`}}
  if(t==='y'){for(let i=0;i<14;i++)o+=`<circle cx="${x+(.08+.84*r(i))*s}" cy="${y+(.08+.84*r(i+20))*s}" r="${1.1*q}" fill="${C.sandD}"/>`}
  if(t==='~'){for(let j=0;j<2;j++){const yy=y+(.3+j*.4)*s,xx=x+(.15+.2*r(j))*s;o+=`<path d="M${xx} ${yy}q${5*q} ${-4*q} ${10*q} 0t${10*q} 0" fill="none" stroke="${C.waterD}" stroke-opacity=".45" stroke-width="${1.2*q}"/>`}}
  return o};
 /* a small framed tile picture for lessons and answer buttons */
 const sym=(t,size,extra)=>{const s=size||56;let o=`<svg class="sym" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true">`;
  o+=tile(t==='r'||t==='=='||t==='path'||t==='b'?'.':t==='well'||t==='hut'||t==='tree'||t==='tower'?'.':t==='l'?'~':t,0,0,64,3);
  if(t==='l'){o=`<svg class="sym" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><rect width="64" height="64" fill="${C.meadow}"/><path d="M14 30q2-16 20-16t18 16-16 20-22-20z" fill="${C.water}" stroke="${C.waterD}" stroke-width="2"/>`}
  if(t==='r')o+=`<path d="M22 0q16 16 4 32t8 32" fill="none" stroke="${C.waterD}" stroke-width="12"/><path d="M22 0q16 16 4 32t8 32" fill="none" stroke="${C.river}" stroke-width="8"/><path d="M41 22v16m-4-5 4 6 4-6" fill="none" stroke="${C.waterD}" stroke-width="2"/>`;
  if(t==='=')o+=`<path d="M0 34h64" stroke="${C.roadD}" stroke-width="11"/><path d="M0 34h64" stroke="${C.road}" stroke-width="7"/>`;
  if(t==='path')o+=`<path d="M2 40q20-18 30-8t30-6" fill="none" stroke="${C.ink}" stroke-width="2" stroke-dasharray="5 4"/>`;
  if(t==='b')o+=`<path d="M0 32h64" stroke="${C.waterD}" stroke-width="22"/><path d="M0 32h64" stroke="${C.river}" stroke-width="18"/><path d="M32 6v52" stroke="${C.roadD}" stroke-width="11"/><path d="M32 6v52" stroke="${C.road}" stroke-width="7"/><path d="M22 14l4 6v24l-4 6M42 14l-4 6v24l4 6" fill="none" stroke="#111" stroke-width="2.4"/>`;
  if(t==='well')o+=`<circle cx="32" cy="32" r="8" fill="#fff" stroke="${C.waterD}" stroke-width="3"/><circle cx="32" cy="32" r="2.4" fill="${C.waterD}"/>`;
  if(t==='hut')o+=`<rect x="22" y="24" width="20" height="15" fill="#111"/>`;
  if(t==='g')o+=`<path d="M0 34h64" stroke="#6b4423" stroke-width="13"/><path d="M0 34h64" stroke="#d9b277" stroke-width="9"/>${[6,16,26,36,46,56].map(v=>`<path d="M${v} 29.5v9" stroke="#6b4423" stroke-width="1.6"/>`).join('')}`;
  if(t==='cairn')o+=`<path d="M22 44l10-20 10 20z" fill="none" stroke="#111" stroke-width="2.6"/><circle cx="32" cy="36" r="2.2" fill="#111"/>`;
  if(t==='spring')o+=`<circle cx="32" cy="32" r="8" fill="${C.water}" stroke="${C.waterD}" stroke-width="2.6"/><path d="M40 32q8 2 14 10" fill="none" stroke="${C.waterD}" stroke-width="2.4"/>`;
  if(t==='light')o+=`<g stroke="#111" stroke-width="2.4" fill="#fff"><path d="M27 48l2-24h6l2 24z"/><circle cx="32" cy="19" r="4" fill="#111"/></g><path d="M20 17l-6-3M44 17l6-3M20 22h-7M44 22h7" stroke="#c8432a" stroke-width="2"/>`;
  if(t==='tree')o+=`<g stroke="${C.forestD}" stroke-width="2.6" fill="#fff"><circle cx="32" cy="24" r="8"/><path d="M32 32v14M26 46h12"/></g>`;
  if(t==='tower')o+=`<g stroke="#111" stroke-width="2.6" fill="none"><path d="M24 48l8-26 8 26M27 38h10"/><circle cx="32" cy="18" r="3.5" fill="#111"/></g>`;
  return o+(extra||'')+`<rect x="1" y="1" width="62" height="62" fill="none" stroke="${C.ink}" stroke-opacity=".35" stroke-width="2" rx="3"/></svg>`};
 /* object sprites on the plan: the illustrations in img/, centred on 0,0.
    pic() places a picture inside a square box of the given size (SVG units); dy moves it up or down */
 const DIM={"objects/post":[169,200],"objects/table":[162,200],"objects/burrow":[200,144],"objects/cairn":[184,200],"objects/spring":[200,129],"objects/lighthouse":[135,200],"objects/chest":[206,220],"objects/chestground":[220,197],"objects/note":[220,213],"items/bino":[128,108],"items/compass":[109,128],"items/lantern":[68,128],"items/needle":[108,128],"items/notebook":[128,126],"items/piece":[128,114],"items/rope":[128,126],"items/ruler":[128,108],"items/scroll":[128,127],"objects/camp":[200,152],"objects/gate":[200,151],"objects/gateOpen":[200,152],"objects/hut":[200,195],"objects/mill":[200,173],"objects/oak":[193,200],"objects/ropebridge":[200,141],"objects/sign":[144,200],"objects/stone":[200,188],"objects/tower":[157,200],"objects/treasure":[200,154],"objects/well":[191,200],"heroes/hero0_E":[131,240],"heroes/hero0_N":[118,240],"heroes/hero0_S":[124,240],"heroes/hero0_cheer":[167,240],"heroes/hero1_E":[122,240],"heroes/hero1_N":[113,240],"heroes/hero1_S":[115,240],"heroes/hero1_cheer":[158,240],"objects/ship":[195,200],"objects/plankbridge":[200,131],"objects/boat":[200,117],"objects/pine":[144,200],"objects/rocks":[200,139],"objects/log":[200,141],"objects/sundial":[200,160],"objects/scope":[160,200],"objects/anthill":[200,158],"objects/brookbridge":[200,143]};
 const pic=(key,box,dy)=>{const [w,h]=DIM[key],k=box/Math.max(w,h),a=w*k,b=h*k;return `<image href="img/${key}.webp" x="${(-a/2).toFixed(1)}" y="${((dy||0)-b/2).toFixed(1)}" width="${a.toFixed(1)}" height="${b.toFixed(1)}"/>`};
 const SPR={};
 Object.assign(SPR,{camp:pic('objects/camp',76,-2),sign:pic('objects/sign',72,-6),tower:pic('objects/tower',92,-14),gate:`<g transform="translate(-9 0)">${pic('objects/gate',66,-2)}</g>`,gateOpen:`<g transform="translate(-9 0)">${pic('objects/gateOpen',66,-2)}</g>`,
  hut:pic('objects/hut',80,-6),mill:pic('objects/mill',96,-10),rope:pic('items/rope',34),lantern:pic('items/lantern',38),needle:pic('items/needle',30),piece:pic('items/piece',30),bino:pic('items/bino',30),compass:pic('items/compass',30),ruler:pic('items/ruler',30)});
 Object.assign(SPR,{sundial:pic('objects/sundial',74,-4),scope:pic('objects/scope',72,-8),anthill:pic('objects/anthill',74,-2)});
 ['post','table','burrow','cairn','spring','lighthouse'].forEach(k=>SPR[k]=pic('objects/'+k,k==='lighthouse'?84:k==='cairn'?70:72,k==='lighthouse'?-12:-4));
 /* the explorer on the plan: av 0 = girl, 1 = boy; the sprite for the facing direction (W is E mirrored); feet at y = 24 */
 SPR.hero=(av,f)=>{f=f||'S';const k=`heroes/hero${av}_${f==='W'?'E':f}`;return `<g><g${f==='W'?' transform="scale(-1 1)"':''}>${pic(k,64,-7)}</g></g>`};
 /* round portraits of the keepers and the two explorers */
 const POR={};
 ['hatch','rumb','bolt','kid0','kid1','beaver','mole','firefly'].forEach(k=>POR[k]=`<img src="img/heroes/${k}.webp" alt="" class="pimg">`);
 /* a torn piece of the old plan (the backpack icon) */
 const PIECE=(n,got)=>`<svg viewBox="0 0 100 80" aria-hidden="true"><path d="M6 8 30 4 52 10 74 3 94 9 96 36 90 56 95 74 64 77 40 72 18 77 4 70 9 44Z" fill="${got?'#e9d6a4':'#3a4a3d'}" stroke="${got?'#8a5a2b':'#5c7462'}" stroke-width="2.5" stroke-dasharray="${got?'0':'5 4'}"/>${got?`<path d="M18 52q14-24 30-10t32-18" fill="none" stroke="#c8432a" stroke-width="2.2" stroke-dasharray="4 3"/><path d="M76 20l6 6m0-6-6 6" stroke="#c8432a" stroke-width="2.4"/><circle cx="26" cy="26" r="5" fill="none" stroke="#3f7a2c" stroke-width="2"/>`:''}<text x="50" y="${got?70:48}" text-anchor="middle" font-family="Podkova,Georgia,serif" font-weight="800" font-size="${got?13:20}" fill="${got?'#5b3a1c':'#9fb7a5'}">${n}</text></svg>`;
 /* a stamp picture from img/stamps */
 const STAMPIMG=k=>`<img src="img/stamps/${k}.webp" alt="" class="simg">`;
 /* a picture registered by key (Captain Beard's portrait comes from the first game) */
 const PICS={};
 const img=(key,fallback,cls)=>PICS[key]?`<img src="${PICS[key]}" alt="" class="${cls||''}">`:fallback;
 window.ART={R,C,tile,sym,SPR,POR,PIECE,PICS,img,pic,STAMPIMG};
})();
