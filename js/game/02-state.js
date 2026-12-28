/* «Тайна старого плана» — Game state: saving, loading, sight and step costs.
   Part of the game code in js/game/, loaded in order by index.html; all parts share one scope. */
/* ───────── state ───────── */
const fresh=()=>({x:3,y:6,day:1,mp:MAXMP,dist:0,seen:[],res:{rope:0,needle:0,lantern:0,piece:0},tools:{bino:false},areas:{},areaStart:1,
 done:{},picked:[],stamps:[],name:'',av:0,won:false,t0:Date.now()});
/* storybook mode (storybook.html): a fresh state, nothing read or saved, no intro */
const SB=!!window.__omSB;
let S=fresh();
if(!SB)try{const v=JSON.parse(localStorage.getItem(SAVE)||'null');if(v&&v.res)S=Object.assign(fresh(),v)}catch(e){}
/* areas finished: {a1:{days}, a2:{days}} (old saves only had S.won for area 1) */
const areaDone=n=>!!(S.areas&&S.areas['a'+n])||(n===1&&!!S.won);
const save=()=>{if(SB)return;try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}};
const seen=new Set(S.seen);
/* thick fog over Bearing Bog: on the bog and the boardwalk you see only the next tiles and walk only by compass */
const inFog=(x,y)=>x>=40&&x<=49&&'sg'.includes(at(x,y));
/* the compass is needed from the last tile before the fog, so the first route line starts at the azimuth post */
const fogNear=()=>inFog(S.x,S.y)||DIRS.some(d=>inFog(S.x+d[1],S.y+d[2]));
const sight=()=>inFog(S.x,S.y)?(S.tools.fogl?2:1):S.tools.bino?3:2;
const reveal=(cx,cy,r)=>{let n=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=(x-cx)**2+(y-cy)**2;if(d<=r*r+r&&!seen.has(x+','+y)){seen.add(x+','+y);n++}}S.seen=[...seen];return n};

/* cost of one step: terrain + slope (steeper where contour lines are denser) */
const stepCost=(x0,y0,x1,y1)=>{const t=at(x1,y1),b=TER[t]?TER[t].c:0;if(!b)return null;
 const dh=Math.abs(th(x1,y1)-th(x0,y0)),sl=dh>=10?(S.tools.climb?1:2):dh>=3?1:0;return {c:b+sl,b,sl,up:th(x1,y1)>th(x0,y0)}};
/* why a step is not possible (or null if it is) */
const blocked=(x,y)=>{const t=at(x,y);
 if(t==='#')return _t('Дальше край плана.');
 if(t==='~')return _t('Там море — пешком не пройти.');
 if(t==='k')return _t('Тут густые заросли камыша — не продраться. К воротам ведёт только гать через болото.');
 if(t==='l')return x<12?_t('Там озеро Круглое — его надо обойти.'):_t('Там Утиный пруд — его надо обойти.');
 if(t==='r')return x>45?_t('Ручей Гремучий шумный и быстрый. Перейти можно только по мосту.'):x>30?_t('Ручей Светлый глубокий. Перейти можно только по мосту.'):x<12?_t('Река Звонкая глубокая. Перейти можно только по мосту.'):_t('Ручей Быстрый холодный и быстрый. Перейти можно только по верёвочному мосту.');
 const br=bridgeAt(x,y);if(br&&!S.done[br.need])return _t('Мост закрыт воротами. Сначала поговори со сторожем у ворот.');
 return null};
