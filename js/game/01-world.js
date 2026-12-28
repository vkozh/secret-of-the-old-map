/* «Тайна старого плана» / The Secret of the Old Map — game logic.
   A turn-based adventure on a hand-drawn plan: the explorer walks tile by tile, choosing directions
   by the sides of the horizon; every day gives movement points; map objects hold lessons and tasks.
   Russian is the source language: every text is wrapped in _t() (see tools/i18n.py); English lives in js/lang-en.js. 
   The game code is split into js/game/01…13, loaded in this order by index.html. Every part is a classic script;
   top-level const/let are shared by all parts (and not put on window). */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const T=64,MAXMP=18,SAVE='om_save_v1';
const {R,C,tile,sym,SPR,POR,PIECE,STAMPIMG}=ART;
ART.PICS.beard='img/heroes/beard.webp';

/* ───────── Area 1: «Лагерь у Старого дуба». One letter per tile, north at the top ─────────
   ~ sea · y sand · . meadow · f deciduous forest · c coniferous forest · o shrubs · s swamp
   r river · l lake · = road · b bridge · g boardwalk                                                       */
/* area 1: columns 0–11 (to Chime River), area 2: 12–24 (to Swift Brook), area 3: 25–37 (to Clear Brook),
   area 4: 38–51 (Bearing Bog, to Rumbling Brook; g = the boardwalk through the bog), area 5: 52–65 (Mole's Hills, to the lighthouse) */
const GRID=[
 '~ccccffffccrcccff..ffcccrccccff...ffcrccssssssssfccrccf......ffccc',
 '~yccff...ccrccff....ffc.rccf.......fcrc.ssss.ssssfcrcf........ffcc',
 '~yss.....f.r.c...o......rcf..........r..ssgggsssss.rf..........ofc',
 '~ysss..====b============b============b==ggsssgsssg=b=====........f',
 '~y..o.==...r.......=....r...o.....ff.r..ssssssgggs.r..o.=.........',
 '~y....=.fl.r.ff.ll.=.o..rf....ss..ff.rf.sss.ssssss.r....=...o...ff',
 '~y.====.f..r.ff.ll.=....rf....ss.....rf...ssss.kk..rf...=.........',
 '~yy....o...r.......====.r..........o.r.o.......kk..r....=========.',
 '~~yyyyyyyyyryyyyyyyyyyyyryyyyyyyyyyyyryyyyyyyyykkyyryyyyyyyyyyyyyy',
 '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~'];
const W=GRID[0].length,H=GRID.length,LOCKX=W; /* columns from LOCKX on belong to a next area (none: the whole island is open) */
const at=(x,y)=>x<0||y<0||x>=W||y>=H?'#':GRID[y][x];
const OBJ=[
 {id:'camp',x:3,y:6,spr:'camp'},
 {id:'sign',x:6,y:6,spr:'sign'},
 {id:'tower',x:7,y:1,spr:'tower'},
 {id:'gate',x:10,y:3,spr:'gate'},
 {id:'hut',x:14,y:2,spr:'hut'},
 {id:'mill',x:23,y:7,spr:'mill'},
 {id:'gate2',x:23,y:3,spr:'gate'},
 {id:'sun',x:28,y:1,spr:'sundial'},
 {id:'stars',x:32,y:1,spr:'scope'},
 {id:'ant',x:33,y:6,spr:'anthill'},
 {id:'gate3',x:36,y:3,spr:'gate'},
 {id:'post',x:39,y:3,spr:'post'},
 {id:'survey',x:43,y:5,spr:'table'},
 {id:'gate4',x:50,y:3,spr:'gate'},
 {id:'burrow',x:54,y:6,spr:'burrow'},
 {id:'cairn',x:58,y:2,spr:'cairn'},
 {id:'spring',x:61,y:5,spr:'spring'},
 {id:'light',x:64,y:7,spr:'lighthouse'}];
/* which lessons must be done before a gate opens */
const GATEREQ={gate:['sign','tower'],gate2:['hut','mill'],gate3:['sun','stars','ant'],gate4:['post','survey'],light:['burrow','cairn','spring']};
/* items on the plan: just enough for the tools (see TOOLS), with one spare of each */
const PICKS=[{id:'k1',x:2,y:4,r:'rope'},{id:'k2',x:9,y:7,r:'lantern'},{id:'k4',x:15,y:7,r:'needle'},{id:'k7',x:41,y:6,r:'rope'},{id:'k8',x:49,y:6,r:'lantern'}];
const DECOR=[{t:'well',x:10,y:6},{t:'hut',x:4,y:7},{t:'tree',x:2,y:6}];
/* pictures that only decorate the plan: [picture, x, y (centre, in tiles), size] */
const SCENERY=[['objects/ship',3.3,9.42,66],['objects/boat',8.5,8.55,46],['objects/pine',1.5,3.25,58],['objects/rocks',5.5,4.5,44],['objects/log',10.45,7.5,44],['objects/stone',16.5,4.45,46],['objects/pine',22.5,1.3,56],['objects/pine',36.45,1.3,56],['objects/rocks',27.5,4.5,44],['objects/boat',21.5,8.55,46],['objects/boat',31.5,8.55,46],['objects/pine',38.45,1.3,54],['objects/rocks',50.5,6.5,40],['objects/boat',45.5,8.55,46],['objects/pine',52.4,1.4,54],['objects/pine',61.5,3.05,60],['objects/rocks',65.3,8.1,46],['objects/boat',59.5,8.55,46]];
const PLACE={'3,9':()=>_t('Корабль Капитана Бороды'),'8,8':()=>_t('Пристань'),'21,8':()=>_t('Пристань'),'31,8':()=>_t('Пристань'),'20,5':()=>_t('Стоянка'),'29,4':()=>_t('Стоянка'),'2,6':()=>_t('Старый дуб'),'10,6':()=>_t('Колодец'),'4,7':()=>_t('Изба'),'16,4':()=>_t('Межевой камень'),'45,8':()=>_t('Пристань'),'59,8':()=>_t('Пристань'),'40,7':()=>_t('Стоянка'),'57,6':()=>_t('Стоянка'),'44,1':()=>_t('Островок на болоте'),'61,3':()=>_t('Одинокая сосна')};
/* bridges: each opens after its gate; crossing one finishes an area */
const BRIDGES=[{x:11,y:3,need:'gate',area:1,pic:'objects/plankbridge'},{x:24,y:3,need:'gate2',area:2,pic:'objects/ropebridge'},{x:37,y:3,need:'gate3',area:3,pic:'objects/brookbridge'},{x:51,y:3,need:'gate4',area:4,pic:'objects/plankbridge'}];
const bridgeAt=(x,y)=>BRIDGES.find(b=>b.x===x&&b.y===y);
/* rivers run north–south to the sea: x of the middle line (in tiles), width */
const RIVERS=[{x:11.5,w:17,arrow:5.15},{x:24.5,w:12,arrow:5.6},{x:37.5,w:12,arrow:5.6},{x:51.5,w:13,arrow:6.6}];
const LAKES=[{x:9.5,y:5.5,rx:.42,ry:.4},{x:17,y:6,rx:.92,ry:.85}];
/* relief: height in metres at any point (x, y in tiles). Bald Hill: steep to the north and west, gentle to the south */
const G2=(dx,dy,sx,sy)=>Math.exp(-(dx*dx/(2*sx*sx)+dy*dy/(2*sy*sy)));
const hgt=(x,y)=>{const dx=x-7.5,dy=y-1.6,sy=dy<0?.75:2.2,sx=1.5;let h=3+29*G2(dx,dy,sx,sy);
 /* area 5: Mole Hill — the cairn on top; a long gentle slope to the west, a short steep one to the east */
 const mx=x-58.5,my=y-2.5,coast=y<6.8?1:Math.max(0,1-(y-6.8)/1.5);h+=coast*45.5*G2(mx,my,mx<0?2.1:1.05,my<0?1.1:1.5);
 /* a low rise around the hollow, and the hollow itself with the spring at the bottom */
 h+=coast*(16*G2(x-61.5,y-5.5,2.2,1.8)-13*G2(x-61.5,y-5.5,.85,.75));return h};
const th=(x,y)=>hgt(x+.5,y+.5);
const TER={
 '~':{n:()=>_t('Море'),c:0},'l':{n:()=>_t('Озеро'),c:0},'r':{n:()=>_t('Река'),c:0},
 'y':{n:()=>_t('Песок'),c:2},'.':{n:()=>_t('Луг'),c:2},'f':{n:()=>_t('Лиственный лес'),c:3},
 'c':{n:()=>_t('Хвойный лес'),c:3},'o':{n:()=>_t('Кустарник'),c:3},'s':{n:()=>_t('Болото'),c:4},
 '=':{n:()=>_t('Дорога'),c:1},'b':{n:()=>_t('Мост'),c:1},'g':{n:()=>_t('Гать'),c:1},
 'k':{n:()=>_t('Камыш'),c:0}};
const DIRS=[['N',0,-1],['NE',1,-1],['E',1,0],['SE',1,1],['S',0,1],['SW',-1,1],['W',-1,0],['NW',-1,-1]];
const DL={N:()=>_t('С'),NE:()=>_t('СВ'),E:()=>_t('В'),SE:()=>_t('ЮВ'),S:()=>_t('Ю'),SW:()=>_t('ЮЗ'),W:()=>_t('З'),NW:()=>_t('СЗ')};
const DN={N:()=>_t('север'),NE:()=>_t('северо-восток'),E:()=>_t('восток'),SE:()=>_t('юго-восток'),S:()=>_t('юг'),SW:()=>_t('юго-запад'),W:()=>_t('запад'),NW:()=>_t('северо-запад')};
const DTO={N:()=>_t('к северу'),NE:()=>_t('к северо-востоку'),E:()=>_t('к востоку'),SE:()=>_t('к юго-востоку'),S:()=>_t('к югу'),SW:()=>_t('к юго-западу'),W:()=>_t('к западу'),NW:()=>_t('к северо-западу')};
/* side of the horizon from one point to another (8 sectors of 45°) */
const side=(x0,y0,x1,y1)=>{const b=(Math.atan2(x1-x0,-(y1-y0))*180/Math.PI+360)%360;return DIRS[Math.round(b/45)%8][0]};
const num=v=>LANG==='en'?String(v):String(v).replace('.',',');
const nn=v=>v.toLocaleString(LANG==='en'?'en-GB':'ru-RU');
const metres=v=>F(_t('{0} м'),Math.round(v).toLocaleString(LANG==='en'?'en-GB':'ru-RU'));
