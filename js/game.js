/* ---------- polyfill roundRect ---------- */
if(typeof CanvasRenderingContext2D!=='undefined'&&!CanvasRenderingContext2D.prototype.roundRect){
 CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){
  let rad=typeof r==='number'?r:(Array.isArray(r)?r[0]:0);
  rad=Math.max(0,Math.min(rad,Math.abs(w)/2,Math.abs(h)/2));
  this.moveTo(x+rad,y);
  this.arcTo(x+w,y,x+w,y+h,rad);
  this.arcTo(x+w,y+h,x,y+h,rad);
  this.arcTo(x,y+h,x,y,rad);
  this.arcTo(x,y,x+w,y,rad);
  this.closePath();
  return this;
 };
}

/* ---------- sprites img/*.webp ---------- */
const A={
 burger:{s:'img/burger.webp',w:90,h:82},
 pizza:{s:'img/pizza.webp',w:90,h:71},
 sushi:{s:'img/sushi.webp',w:90,h:71},
 money:{s:'img/money.webp',w:90,h:80},
 t1b:{s:'img/t1b.webp',w:129,h:150},
 t1r:{s:'img/t1r.webp',w:130,h:150},
 t4b:{s:'img/t4b.webp',w:226,h:230},
 t4r:{s:'img/t4r.webp',w:226,h:230},
 t1b_c:{s:'img/t1b_c.webp',w:129,h:150},
 t1r_c:{s:'img/t1r_c.webp',w:130,h:150},
 t4b_c:{s:'img/t4b_c.webp',w:226,h:230},
 t4r_c:{s:'img/t4r_c.webp',w:226,h:230},
 chef:{s:'img/chef.webp',w:99,h:152,f:1,r:1.0},
 chefF:{s:'img/chefF.webp',w:100,h:152,f:1,r:1.0},
 wm:{s:'img/wm.webp',w:113,h:152,f:1,r:0.81},
 wf:{s:'img/wf.webp',w:107,h:152,f:1,r:0.846},
 old_m:{s:'img/old_m.webp',w:95,h:152,f:1,r:0.824},
 old_f:{s:'img/old_f.webp',w:95,h:152,f:1,r:0.846},
 happy_m:{s:'img/happy_m.webp',w:116,h:152,f:1,r:0.821},
 happy_f:{s:'img/happy_f.webp',w:110,h:152,f:1,r:0.879},
 angry_m:{s:'img/angry_m.webp',w:115,h:152,f:1,r:0.843},
 angry_f:{s:'img/angry_f.webp',w:105,h:152,f:1,r:0.871},
 dirty:{s:'img/dirty.webp',w:138,h:152,f:1,r:0.991}
};
const IM={};
for(const k in A){const i=new Image();i.onerror=()=>{i._err=1};i.src=A[k].s;IM[k]=i}
const imgOk=k=>{const i=IM[k];return !!(i&&!i._err&&i.complete&&i.naturalWidth>0)};

/* ---------- canvas ---------- */
const cv=document.getElementById('c'),X=cv.getContext('2d');
let sc=1;
function fit(){
 const wEl=document.getElementById('w');
 const r=wEl?wEl.getBoundingClientRect():{width:0,height:0};
 const rw=r.width>10?r.width:(window.innerWidth||400);
 const rh=r.height>10?r.height:(window.innerHeight||640);
 const d=window.devicePixelRatio||1;
 sc=Math.max(0.2,Math.min(rw/400,rh/640));
 cv.style.width=Math.round(400*sc)+'px';
 cv.style.height=Math.round(640*sc)+'px';
 cv.width=Math.round(400*sc*d);
 cv.height=Math.round(640*sc*d);
 X.setTransform(sc*d,0,0,sc*d,0,0);
}
addEventListener('resize',fit);
fit();

/* ---------- constantes & état ---------- */
const LOG_KEY='br_logs_v3';
const DECO_KEY='br_deco_v3';
const TUTO_KEY='br_tuto_v3';
const REC=[{e:'🍔',k:'burger',n:'Burger',p:5},{e:'🍕',k:'pizza',n:'Pizza',p:7},{e:'🍣',k:'sushi',n:'Sushi',p:10}];
const RCP=[null,{n:60,p:500},{n:100,p:800}];
const BOOT_N=['Chaussures de course','Bottes de sept lieues','Sandales d’Hermès'];
const WBOOT_N=['Baskets de salle','Pas légers','Turbo service'];
const T1_PRICES=[15,40,90,160,250,350,450,550];
const T4_PRICES=[200,350,500,650];
const WAI_PRICES=[80,200,400,600,800,1000];
const WSPD_PRICES=[100,150,200];
const MGR_PRICES=[250,500];
const DECO_UNLOCK_PRICE=1000;
const DECO_FLOOR_PRICE=150;
const DECO_TABLE_PRICE=200;
const DECO_CTR_PRICE=150;
const QPAT=30,QMAX=5,PUBX=10,DIRTY_P=0.08;
const OWN=[1,0,0],PB=[0,0,0];
const L={spd:0,cap:0,wai:0,wspd:0,mgr:0,fast:0,promo:0};
const PR={n:0};
const LV=['Snack','Bistrot','Gastro'];
const GRIDS=[[7,10,56],[9,13,43],[11,15,35]];
const TH=[
 ['#9be7d4','#86dcc6','#ffb347','#e8782a'],
 ['#f2b96e','#e8a85a','#ef6c57','#c94a37'],
 ['#c9b8f5','#b6a2ec','#7e8ff0','#4f5fc9']
];
const OPT={open:0,chef:0,dev:0,log:0,mute:0};
try{OPT.chef=+localStorage.getItem('br_chef')||0}catch(e){}
try{OPT.mute=+localStorage.getItem('br_mute')?1:0}catch(e){}
let LOGS=[];
try{const raw=localStorage.getItem(LOG_KEY);if(raw)LOGS=JSON.parse(raw)||[]}catch(e){LOGS=[]}
let logMsg='',logMsgT=-9,logClrCfm=0;
function freshTutoSeen(){return{intro:0,rush:0,infl:0,down:0,insp:0}}
let TUTO_SEEN=freshTutoSeen();
function loadTuto(){
 try{
  const raw=localStorage.getItem(TUTO_KEY);
  if(!raw)return;
  const o=JSON.parse(raw);if(!o||typeof o!=='object')return;
  TUTO_SEEN={intro:o.intro?1:0,rush:o.rush?1:0,infl:o.infl?1:0,down:o.down?1:0,insp:o.insp?1:0};
 }catch(e){TUTO_SEEN=freshTutoSeen()}
}
function saveTuto(){try{localStorage.setItem(TUTO_KEY,JSON.stringify(TUTO_SEEN))}catch(e){}}
loadTuto();
const TUTO={active:0,id:'',icon:'',title:'',badge:'',lines:[],rows:null,accent:'#ff8a00',btn:'Compris'};

/* ---------- catalogue déco (extensible sprites/textures) ---------- */
const DECO_ITEMS=[
 {id:'plant_palm',cat:'plant',n:'Palmier',d:'1×1 · bloquant',p:80,free:0,block:1,w:1,h:1,sprite:null},
 {id:'plant_bonsai',cat:'plant',n:'Bonsaï zen',d:'1×1 · bloquant',p:120,free:0,block:1,w:1,h:1,sprite:null},
 {id:'rug_round',cat:'rug',n:'Tapis bohème',d:'2×2 · au sol',p:90,free:0,block:0,w:2,h:2,sprite:null},
 {id:'rug_stripes',cat:'rug',n:'Tapis rayé',d:'3×2 · au sol',p:110,free:0,block:0,w:3,h:2,sprite:null},
 {id:'lamp_floor',cat:'lamp',n:'Lampadaire',d:'1×1 · bloquant',p:100,free:0,block:1,w:1,h:1,sprite:null},
 {id:'lamp_lantern',cat:'lamp',n:'Lanterne',d:'1×1 · bloquant',p:130,free:0,block:1,w:1,h:1,sprite:null},
 {id:'plant_classic',cat:'plant',n:'Plante classique',d:'1×1 · offerte',p:0,free:1,block:1,w:1,h:1,sprite:null},
 {id:'rug_bistrot',cat:'rug',n:'Tapis central',d:'3×3 · offert',p:0,free:1,block:0,w:3,h:3,sprite:null},
 {id:'rug_gastro',cat:'rug',n:'Tapis d’entrée',d:'3×1 · offert',p:0,free:1,block:0,w:3,h:1,sprite:null}
];
const DECO_MAP={};
DECO_ITEMS.forEach(d=>DECO_MAP[d.id]=d);

const FLOOR_STYLES=[
 {id:'def',n:'Défaut'},
 {id:'tile2',n:'2 tons'},
 {id:'tile3',n:'3 tons'},
 {id:'wood',n:'Parquet'}
];
const FLR_COL=[
 {n:'Menthe',h:'#9be7d4'},
 {n:'Sauge',h:'#a8c3a0'},
 {n:'Crème',h:'#f4ede1'},
 {n:'Sable',h:'#e9d3b0'},
 {n:'Miel',h:'#f2b96e'},
 {n:'Terracotta',h:'#df8d72'},
 {n:'Ardoise',h:'#7d8ca3'},
 {n:'Lavande',h:'#c9b8f5'},
 {n:'Noyer',h:'#9b704e'},
 {n:'Chêne',h:'#cfa77b'}
];

const TABLE_STYLES=[
 {id:'def',n:'Défaut'},
 {id:'wood',n:'Bois'},
 {id:'metal',n:'Métal'},
 {id:'cloth',n:'Nappe'},
 {id:'check',n:'Carreaux'}
];
const TBL_COL=[
 {n:'Bistrot',h:'#c84b3e',d:'#8f2f25',l:'#e68a7f'},
 {n:'Marine',h:'#2c5282',d:'#1c3759',l:'#6b93c2'},
 {n:'Sauge',h:'#5c8a6f',d:'#3c614c',l:'#97bfa7'},
 {n:'Moutarde',h:'#d49a2a',d:'#9a6d18',l:'#edd080'},
 {n:'Terracotta',h:'#c96f4a',d:'#8f4a2e',l:'#e6a58a'},
 {n:'Crème',h:'#efe6d5',d:'#c7b89c',l:'#faf6ee'},
 {n:'Lavande',h:'#7b6fa8',d:'#534978',l:'#b5acd6'},
 {n:'Poudré',h:'#d98d98',d:'#a65d68',l:'#f0c2c9'},
 {n:'Chêne',h:'#b9834b',d:'#825629',l:'#dfb586'},
 {n:'Anthracite',h:'#3f4856',d:'#262c36',l:'#737e91'}
];

const CTR_PAL=[
 {n:'Ambre',c:['#ffb347','#e8782a','#fff1d6']},
 {n:'Corail',c:['#ef6c57','#c94a37','#ffe3d6']},
 {n:'Indigo',c:['#6f7fd8','#3f4fb0','#e3e8ff']},
 {n:'Sauge',c:['#7ca88a','#527a5f','#e6f2ea']},
 {n:'Marine',c:['#4b729c','#2d4b6e','#e1ebf5']},
 {n:'Terracotta',c:['#d47a57','#a65334','#f8e5dd']},
 {n:'Crème',c:['#d8ccb8','#b2a288','#fbf8f2']},
 {n:'Noyer',c:['#8c6244','#5f3e27','#ebd9cb']},
 {n:'Ardoise',c:['#677487','#434e5e','#e5e9ef']},
 {n:'Prune',c:['#9c6b94','#6d4366','#f2e6f0']}
];

function freshDeco(){
 return{
  unlocked:0,uFloor:0,uTable:0,uCounter:0,
  floor:{mode:'def',c1:2,c2:3,c3:1},
  table:{style:'def',col:0},
  counter:{0:'def',1:'def',2:'def'},
  placed:[{id:'plant_classic',c:0,r:0,paid:0}],
  inv:{rug_bistrot:1,rug_gastro:1},
  touched:{}
 };
}
let DECO=freshDeco();
const clampIdx=(v,len,fb)=>(typeof v==='number'&&v>=0&&v<len&&Number.isInteger(v))?v:fb;
function loadDeco(){
 try{
  const raw=localStorage.getItem(DECO_KEY);
  if(!raw)return;
  const o=JSON.parse(raw);if(!o||typeof o!=='object')return;
  const f=freshDeco();
  const fl=o.floor||{};
  const tb=o.table||{};
  const ct=o.counter||{};
  DECO={
   unlocked:o.unlocked?1:0,
   uFloor:o.uFloor?1:0,
   uTable:o.uTable?1:0,
   uCounter:o.uCounter?1:0,
   floor:{
    mode:FLOOR_STYLES.some(s=>s.id===fl.mode)?fl.mode:'def',
    c1:clampIdx(fl.c1,FLR_COL.length,f.floor.c1),
    c2:clampIdx(fl.c2,FLR_COL.length,f.floor.c2),
    c3:clampIdx(fl.c3,FLR_COL.length,f.floor.c3)
   },
   table:{
    style:TABLE_STYLES.some(s=>s.id===tb.style)?tb.style:'def',
    col:clampIdx(tb.col,TBL_COL.length,0)
   },
   counter:{
    0:(ct[0]==='def'||!CTR_PAL[ct[0]])?'def':ct[0],
    1:(ct[1]==='def'||!CTR_PAL[ct[1]])?'def':ct[1],
    2:(ct[2]==='def'||!CTR_PAL[ct[2]])?'def':ct[2]
   },
   placed:Array.isArray(o.placed)?o.placed.filter(p=>p&&DECO_MAP[p.id]):f.placed,
   inv:Object.assign({},o.inv||{}),
   touched:Object.assign({},o.touched||{})
  };
 }catch(e){DECO=freshDeco()}
}
function saveDeco(){try{localStorage.setItem(DECO_KEY,JSON.stringify(DECO))}catch(e){}}
loadDeco();

const DECO_UI={tab:'obj',page:0,ft:0,ct:'all'};

const TY=[
 {P:15,T:5,m:1,tr:.1},
 {P:10,T:4,m:1,tr:.4},
 {P:7,T:3,m:1.6,tr:.1},
 {P:15,T:5,m:1,tr:.1},
 {P:15,T:0,m:1,tr:0}
];
const ACH=[
 {n:'10 clients servis',c:()=>served>=10,r:20},
 {n:'Combo x5',c:()=>CB>=5,r:30},
 {n:'Pizzeria ouverte',c:()=>OWN[1],r:40},
 {n:'Popularité 70',c:()=>N>=70,r:50},
 {n:'Grande table',c:()=>TB.some(b=>b.k==4),r:60}
];
const SKIN=['old_m','old_f','happy_m','happy_f','angry_m','angry_f'];
const BD=['','👑','⏱️','🧐','🤢'];
const TYN=['','VIP','Pressé','Critique','Sale'];
const TD=['',
 'VIP : 10 s de patience, gros pourboire (40 %)',
 'Pressé : 7 s de patience, paie 1,6 fois plus',
 'Critique : +8 ❤️ si servi vite, −8 s’il part',
 'Client sale : sa table pue après lui'
];
const SEEN={};
const KC=[
 ['#ffb347','#e8782a','#fff1d6'],
 ['#ef6c57','#c94a37','#ffe3d6'],
 ['#6f7fd8','#3f4fb0','#e3e8ff']
];
const CHR={
 chef:{body:'#ffffff',trim:'#2f3a4a',apron:'#e6edf5',hair:'#6b4423',skin:'#f6cfa8',hat:'toque'},
 chefF:{body:'#ffffff',trim:'#d64545',apron:'#ffe6e6',hair:'#5a3820',skin:'#f6cfa8',hat:'toque',bun:1},
 wm:{body:'#26303d',shirt:'#ffffff',hair:'#3e2c20',skin:'#f0c5a0',bow:1},
 wf:{body:'#26303d',shirt:'#ffffff',hair:'#4f3022',skin:'#f4cbb0',bow:1,bun:1},
 old_m:{body:'#c9b79c',trim:'#8c7862',hair:'#cfd3dc',skin:'#f0c8a8',glasses:1},
 old_f:{body:'#b5a3d4',trim:'#7e6aa3',hair:'#d9dde6',skin:'#f3ccb0',glasses:1,bun:1},
 happy_m:{body:'#2ea89d',trim:'#1e736b',hair:'#4a3222',skin:'#f5cda8',smile:1},
 happy_f:{body:'#f07c6e',trim:'#c25042',hair:'#6e3b28',skin:'#f7d1b2',smile:1,bun:1},
 angry_m:{body:'#b83e3e',trim:'#752222',hair:'#2f221b',skin:'#e8bc99',angry:1},
 angry_f:{body:'#a8475a',trim:'#6e2636',hair:'#3d2323',skin:'#f0c3a4',angry:1,bun:1},
 dirty:{body:'#7a8744',trim:'#4d5727',hair:'#4a422d',skin:'#c9be9e',dirty:1}
};

let NC=7,NR=10,CS=56,SC=1,GX0=4,GY0=66,DOOR=3;
const BIN={c:0,r:9,rect:{x:4,y:66+9*56,w:56,h:56},x:32,y:66+9*56+28};

let CB=0,N=40,money=0,t=0,RT=0,sp=.3,served=0;
let C=[],Wk=[],F=[],TB=[],KT=[],DT=[],BLK=[],UI=[];
let PH='play',TCOUNT=0,HOLD=null,DEL_CFM=0,GV=0,PAID=0,SPOT={};
let J=null,KY={};
let last=0,fatalErr=null;

const P={x:200,y:400,st:[],tk:0,f:0,ph:0,mvg:-9};
const SHP={tab:'room',openDeco:0,t0:0,msg:'',mt:-9};
const BN={s:'',t:0};
const EV={t:25,k:'',e:0};
const SV={n:1,t:60,cw:0};
let S={srv:0,tips:0,lost:0,earn:0,tc:0,n0:40,st:0,goal:20,bn:0,pay:0};

/* ---------- audio (musiques service/menu + SFX Web Audio) ---------- */
const MUSIC_URL='audio/musique_service.mp3';
const MENU_MUSIC_URL='audio/musique_menu.mp3';
const MUSIC_VOL=0.4;
const MENU_MUSIC_VOL=0.25;
const MUSIC_FAST_RATE=1.25;
const music=new Audio(MUSIC_URL);
music.loop=true;
music.preload='auto';
music.volume=MUSIC_VOL;
const menuMusic=new Audio(MENU_MUSIC_URL);
menuMusic.loop=true;
menuMusic.preload='auto';
menuMusic.volume=MENU_MUSIC_VOL;
try{
 if('preservesPitch' in music)music.preservesPitch=true;
 if('webkitPreservesPitch' in music)music.webkitPreservesPitch=true;
 if('mozPreservesPitch' in music)music.mozPreservesPitch=true;
}catch(e){}
let musicPlayPending=false,menuPlayPending=false;
let musicPrimed=false,menuPrimed=false,musicPriming=false,menuPriming=false;
let audioCtx=null,audioUnlocked=false;
function wantMenuMusic(){
 return !document.hidden&&!OPT.mute&&(OPT.open||PH==='menu'||PH==='shop'||PH==='place');
}
function wantServiceMusic(){
 return !document.hidden&&!OPT.mute&&!OPT.open&&(PH==='play'||PH==='close');
}
function applyMusicRate(r){
 try{if(Math.abs(music.playbackRate-r)>=0.005)music.playbackRate=r}catch(e){}
}
function primeAudioEl(el,isMenu){
 if(isMenu?(menuPrimed||menuPriming):(musicPrimed||musicPriming))return;
 if(!el.paused){if(isMenu)menuPrimed=true;else musicPrimed=true;return}
 if(isMenu)menuPriming=true;else musicPriming=true;
 el.volume=0;
 el.muted=true;
 const finish=ok=>{
  if(isMenu){menuPriming=false;if(ok)menuPrimed=true}
  else{musicPriming=false;if(ok)musicPrimed=true}
  const want=isMenu?wantMenuMusic():wantServiceMusic();
  if(!want){el.pause();try{if(el.readyState>0)el.currentTime=0}catch(e){}}
  el.muted=!!OPT.mute;
  el.volume=isMenu?MENU_MUSIC_VOL:(TUTO.active?MUSIC_VOL*0.5:MUSIC_VOL);
 };
 try{
  const p=el.play();
  if(p&&typeof p.then==='function')p.then(()=>finish(true),()=>finish(false));
  else finish(false);
 }catch(e){finish(false)}
}
function ensureAudioCtx(){
 if(audioCtx)return audioCtx;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return null;
  audioCtx=new AC();
 }catch(e){return null}
 return audioCtx;
}
function unlockAudio(){
 const ctx=ensureAudioCtx();
 if(ctx){
  try{
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   if(!audioUnlocked){
    const buf=ctx.createBuffer(1,1,22050);
    const src=ctx.createBufferSource();
    src.buffer=buf;src.connect(ctx.destination);src.start(0);
    audioUnlocked=true;
   }
  }catch(e){}
 }
 if(!OPT.mute){
  if(!wantMenuMusic())primeAudioEl(menuMusic,true);
  if(!wantServiceMusic())primeAudioEl(music,false);
 }
}
function syncMusic(tryPlay){
 const m=!!OPT.mute;
 const wMenu=wantMenuMusic();
 const wSvc=wantServiceMusic();
 // Couper la piste inactive avant de lancer l'active (aucune superposition)
 if(!menuPriming){
  if(menuMusic.muted!==m)menuMusic.muted=m;
  if(!wMenu){
   menuPlayPending=false;
   if(!menuMusic.paused)menuMusic.pause();
  }
 }
 if(!musicPriming){
  if(music.muted!==m)music.muted=m;
  if(!wSvc){
   musicPlayPending=false;
   if(!music.paused)music.pause();
   applyMusicRate(1);
  }
 }
 if(wMenu&&!menuPriming){
  if(Math.abs(menuMusic.volume-MENU_MUSIC_VOL)>=0.005)menuMusic.volume=MENU_MUSIC_VOL;
  if(tryPlay&&menuMusic.paused&&!menuPlayPending){
   try{
    const p=menuMusic.play();
    if(p&&typeof p.then==='function'){
     menuPlayPending=true;
     p.then(()=>{menuPlayPending=false;menuPrimed=true},()=>{menuPlayPending=false});
    }
   }catch(e){menuPlayPending=false}
  }
 }
 if(wSvc&&!musicPriming){
  const targetVol=TUTO.active?MUSIC_VOL*0.5:MUSIC_VOL;
  if(Math.abs(music.volume-targetVol)>=0.005)music.volume=targetVol;
  const fast=PH==='play'&&!TUTO.active&&SV.t<=10&&SV.t>0;
  applyMusicRate(fast?MUSIC_FAST_RATE:1);
  if(tryPlay&&music.paused&&!musicPlayPending){
   try{
    const p=music.play();
    if(p&&typeof p.then==='function'){
     musicPlayPending=true;
     p.then(()=>{musicPlayPending=false;musicPrimed=true},()=>{musicPlayPending=false});
    }
   }catch(e){musicPlayPending=false}
  }
 }
}
function startMusic(){
 menuPlayPending=false;
 if(!menuPriming&&!menuMusic.paused)menuMusic.pause();
 try{if(music.readyState>0)music.currentTime=0}catch(e){}
 applyMusicRate(1);
 syncMusic(true);
}
function stopMusic(){
 musicPlayPending=false;
 if(!musicPriming&&!music.paused)music.pause();
 applyMusicRate(1);
}
function toggleMute(){
 OPT.mute=OPT.mute?0:1;
 try{localStorage.setItem('br_mute',OPT.mute)}catch(e){}
 syncMusic(true);
 if(!OPT.mute)unlockAudio();
}
function makeNoiseBuf(ctx,dur){
 const len=Math.max(1,Math.floor(ctx.sampleRate*dur));
 const buf=ctx.createBuffer(1,len,ctx.sampleRate);
 const d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
 return buf;
}
function playSFX(name){
 if(OPT.mute)return;
 const ctx=ensureAudioCtx();if(!ctx)return;
 try{
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const now=ctx.currentTime;
  if(name==='coin'){
   // Bruit de pièce net (double tintement métallique montant)
   const o1=ctx.createOscillator(),g1=ctx.createGain();
   o1.type='sine';
   o1.frequency.setValueAtTime(987.77,now);
   o1.frequency.setValueAtTime(1318.51,now+0.055);
   g1.gain.setValueAtTime(0.001,now);
   g1.gain.linearRampToValueAtTime(0.22,now+0.008);
   g1.gain.exponentialRampToValueAtTime(0.001,now+0.28);
   o1.connect(g1);g1.connect(ctx.destination);
   o1.start(now);o1.stop(now+0.3);
   const o2=ctx.createOscillator(),g2=ctx.createGain();
   o2.type='triangle';
   o2.frequency.setValueAtTime(1975.53,now+0.055);
   g2.gain.setValueAtTime(0.001,now+0.055);
   g2.gain.linearRampToValueAtTime(0.08,now+0.065);
   g2.gain.exponentialRampToValueAtTime(0.001,now+0.24);
   o2.connect(g2);g2.connect(ctx.destination);
   o2.start(now+0.055);o2.stop(now+0.26);
  }else if(name==='cash'){
   // Bruit de caisse enregistreuse (« tcha-tching ! »)
   const ns=ctx.createBufferSource();ns.buffer=makeNoiseBuf(ctx,0.05);
   const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.setValueAtTime(2600,now);
   const ng=ctx.createGain();
   ng.gain.setValueAtTime(0.14,now);
   ng.gain.exponentialRampToValueAtTime(0.001,now+0.048);
   ns.connect(hp);hp.connect(ng);ng.connect(ctx.destination);
   ns.start(now);ns.stop(now+0.055);
   [[1318.51,0.04,0.16,0.22],[1975.53,0.1,0.18,0.45],[2637.02,0.1,0.12,0.48],[3140.0,0.1,0.06,0.34]].forEach(n=>{
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type='sine';
    o.frequency.setValueAtTime(n[0],now+n[1]);
    g.gain.setValueAtTime(0.001,now+n[1]);
    g.gain.linearRampToValueAtTime(n[2],now+n[1]+0.008);
    g.gain.exponentialRampToValueAtTime(0.001,now+n[1]+n[3]);
    o.connect(g);g.connect(ctx.destination);
    o.start(now+n[1]);o.stop(now+n[1]+n[3]+0.02);
   });
  }else if(name==='break'){
   // Bruit de casse mécanique / panne du comptoir
   const ns=ctx.createBufferSource();ns.buffer=makeNoiseBuf(ctx,0.2);
   const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.setValueAtTime(1.4,now);
   bp.frequency.setValueAtTime(1250,now);
   bp.frequency.exponentialRampToValueAtTime(300,now+0.19);
   const ng=ctx.createGain();
   ng.gain.setValueAtTime(0.24,now);
   ng.gain.exponentialRampToValueAtTime(0.001,now+0.2);
   ns.connect(bp);bp.connect(ng);ng.connect(ctx.destination);
   ns.start(now);ns.stop(now+0.21);
   const o=ctx.createOscillator(),lp=ctx.createBiquadFilter(),g=ctx.createGain();
   o.type='sawtooth';
   o.frequency.setValueAtTime(240,now);
   o.frequency.exponentialRampToValueAtTime(52,now+0.34);
   lp.type='lowpass';lp.frequency.setValueAtTime(880,now);
   g.gain.setValueAtTime(0.2,now);
   g.gain.exponentialRampToValueAtTime(0.001,now+0.35);
   o.connect(lp);lp.connect(g);g.connect(ctx.destination);
   o.start(now);o.stop(now+0.36);
   const c=ctx.createOscillator(),cg=ctx.createGain();
   c.type='square';
   c.frequency.setValueAtTime(170,now+0.09);
   c.frequency.exponentialRampToValueAtTime(75,now+0.2);
   cg.gain.setValueAtTime(0.09,now+0.09);
   cg.gain.exponentialRampToValueAtTime(0.001,now+0.21);
   c.connect(cg);cg.connect(ctx.destination);
   c.start(now+0.09);c.stop(now+0.22);
  }else if(name==='sad'){
   // Son de déception (« ooh » descendant)
   const lp=ctx.createBiquadFilter();lp.type='lowpass';
   lp.frequency.setValueAtTime(920,now);
   lp.frequency.exponentialRampToValueAtTime(420,now+0.55);
   const o1=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain();
   o1.type='triangle';o2.type='sine';
   o1.frequency.setValueAtTime(392,now);
   o1.frequency.exponentialRampToValueAtTime(355,now+0.16);
   o1.frequency.exponentialRampToValueAtTime(295,now+0.36);
   o1.frequency.exponentialRampToValueAtTime(238,now+0.56);
   o2.frequency.setValueAtTime(784,now);
   o2.frequency.exponentialRampToValueAtTime(476,now+0.56);
   const g2=ctx.createGain();g2.gain.setValueAtTime(0.18,now);
   g.gain.setValueAtTime(0.001,now);
   g.gain.linearRampToValueAtTime(0.24,now+0.035);
   g.gain.setValueAtTime(0.2,now+0.22);
   g.gain.exponentialRampToValueAtTime(0.001,now+0.58);
   o1.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(ctx.destination);
   o1.start(now);o2.start(now);o1.stop(now+0.6);o2.stop(now+0.6);
  }
 }catch(e){}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  musicPlayPending=false;menuPlayPending=false;
  if(!music.paused)music.pause();
  if(!menuMusic.paused)menuMusic.pause();
 }else syncMusic(true);
});

/* ---------- utilitaires ---------- */
const cxn=c=>GX0+c*CS+CS/2;
const cyn=r=>GY0+r*CS+CS/2;
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const cellOf=(x,y)=>[
 Math.max(0,Math.min(NC-1,Math.floor((x-GX0)/CS))),
 Math.max(0,Math.min(NR-1,Math.floor((y-GY0)/CS)))
];
const dR=(x,y,r)=>Math.hypot(Math.max(r.x-x,0,x-(r.x+r.w)),Math.max(r.y-y,0,y-(r.y+r.h)));
const capN=l=>1+l;
const spdN=l=>100+15*l;
const wspdN=l=>100+15*l;
const ivA=n=>Math.max(1,6-.05*n);
const ivN=()=>ivA(N);
const fastN=(l,r)=>(3+r)*Math.pow(.8,l);
const shr=i=>OWN[i]?Math.min(60,(i==1?(OWN[2]?25:30):20)+PB[i]):0;
const ban=(s,d)=>{BN.s=s;BN.t=d||3.5};
const goal=()=>16+4*SV.n;
const canPr=()=>served>=60+30*PR.n;
const fl=(x,y,s)=>F.push({x,y,s,t:0});
const vib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const eur=n=>(Math.round(n*10)/10+'').replace('.',',');
const nT=k=>TB.filter(b=>b.k==k).length;
const tabKey=b=>b.k==4?(b.ci%2?'t4r':'t4b'):(b.ci%2?'t1r':'t1b');
const obsRects=()=>TB.concat(KT).concat(DT.filter(d=>d.block)).map(it=>it.rect).concat([BIN.rect]);
const isMgr=w=>L.mgr>=1&&Wk.length>0&&Wk[0]===w;
const isHeadW=w=>L.mgr>=2&&Wk.length>0&&Wk[0]===w;
function kitchenColors(r){
 const v=DECO.uCounter?DECO.counter[r]:'def';
 if(v==='def'||v==null||!CTR_PAL[v])return KC[r];
 return CTR_PAL[v].c;
}

/* ---------- suivi des parties ---------- */
function saveLogs(){try{localStorage.setItem(LOG_KEY,JSON.stringify(LOGS))}catch(e){}}
function recordServiceLog(){
 const kStr=(OWN[0]?'B':'')+(OWN[1]?'P':'')+(OWN[2]?'S':'');
 const line='P'+PR.n+' S'+SV.n+' | '+S.srv+'/'+S.goal+'p | -'+S.lost+'c | +'+Math.round(S.earn)+'€ (pb:'+Math.round(S.tips)+' bn:'+S.bn+' sal:'+S.pay+') | ❤️'+Math.round(N)+' | T:'+TB.length+'(4:'+nT(4)+') C:'+kStr+' W:'+Wk.length+'(v'+L.wspd+' m'+L.mgr+') | spd'+L.spd+' cap'+L.cap+' fst'+L.fast+' prm'+L.promo;
 LOGS.push(line);
 if(LOGS.length>120)LOGS.splice(0,LOGS.length-120);
 saveLogs();
}
function copyLogs(){
 const txt=LOGS.length?LOGS.join('\n'):'Aucun service enregistré.';
 if(navigator.clipboard&&navigator.clipboard.writeText){
  navigator.clipboard.writeText(txt).then(()=>{logMsg='Historique copié !';logMsgT=RT}).catch(()=>{logMsg='Copie impossible ici';logMsgT=RT});
 }else{
  const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';
  document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy');logMsg='Historique copié !'}catch(e){logMsg='Copie impossible'}
  document.body.removeChild(ta);logMsgT=RT;
 }
}

/* ---------- grille dynamique & synchro déco ---------- */
function setGrid(){
 const g=GRIDS[Math.min(PR.n,2)];
 NC=g[0];NR=g[1];CS=g[2];SC=CS/56;
 GX0=Math.floor((400-NC*CS)/2);
 GY0=66+Math.floor((574-NR*CS)/2);
 DOOR=Math.floor(NR*0.3);
 BIN.c=0;BIN.r=NR-1;
 BIN.rect={x:GX0,y:GY0+BIN.r*CS,w:CS,h:CS};
 BIN.x=cxn(0);BIN.y=cyn(BIN.r);
}
function makeDecoInst(p){
 const def=DECO_MAP[p.id];if(!def)return null;
 const it={t:'D',id:p.id,c:Math.max(0,Math.min(NC-def.w,p.c||0)),r:Math.max(0,Math.min(NR-def.h,p.r||0)),w:def.w,h:def.h,block:def.block,free:def.free,paid:p.paid||0};
 geo(it);return it;
}
function syncDecoObjects(){
 DT=[];
 DECO.placed.forEach(p=>{const it=makeDecoInst(p);if(it)DT.push(it)});
}
function saveDecoFromDT(){
 DECO.placed=DT.map(d=>({id:d.id,c:d.c,r:d.r,paid:d.paid||0}));
 saveDeco();
}
function ensurePrestigeDecos(){
 let chg=0;
 if(PR.n>=1&&!DECO.touched.rug_bistrot&&!DECO.placed.some(p=>p.id==='rug_bistrot')&&(DECO.inv.rug_bistrot||0)>0){
  DECO.placed.push({id:'rug_bistrot',c:Math.floor((NC-3)/2),r:Math.floor((NR-3)/2),paid:0});
  DECO.inv.rug_bistrot=Math.max(0,(DECO.inv.rug_bistrot||0)-1);
  chg=1;
 }
 if(PR.n>=2&&!DECO.touched.rug_gastro&&!DECO.placed.some(p=>p.id==='rug_gastro')&&(DECO.inv.rug_gastro||0)>0){
  DECO.placed.push({id:'rug_gastro',c:0,r:DOOR,paid:0});
  DECO.inv.rug_gastro=Math.max(0,(DECO.inv.rug_gastro||0)-1);
  chg=1;
 }
 if(chg)saveDeco();
}
function reconcileDecoCollisions(){
 let moved=0,stored=0;
 const keep=[];
 for(let i=0;i<DT.length;i++){
  const d=DT[i];
  if(!d.block){keep.push(d);continue}
  const prev=DT;DT=keep;
  const valid=okPl(d);
  if(valid){DT=prev;keep.push(d);continue}
  const found=firstSpot(d);
  DT=prev;
  if(found){keep.push(d);moved++}
  else{DECO.inv[d.id]=(DECO.inv[d.id]||0)+1;stored++}
 }
 if(moved||stored){DT=keep;saveDecoFromDT();rebuild()}
 if(stored)ban(stored+' déco rangée(s) dans l’inventaire',4);
}

/* ---------- dessin utilitaires ---------- */
function rr(x,y,w,h,r,col){X.beginPath();X.roundRect(x,y,w,h,r);X.fillStyle=col;X.fill()}
function em(s,x,y,z){X.font=z+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillStyle='#000';X.fillText(s,x,y)}
function tx(s,x,y,z,col){X.font='bold '+(z||13)+'px system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.lineWidth=3;X.strokeStyle='#fff';X.strokeText(s,x,y);X.fillStyle=col||'#1f2d2a';X.fillText(s,x,y)}
function wt(s,x,y,z,al){X.fillStyle='#fff';X.font=(z>12?'bold ':'')+z+'px system-ui,sans-serif';X.textAlign=al||'center';X.textBaseline='middle';X.fillText(s,x,y)}
function fitWt(s,x,y,maxW,z,minZ,bold){
 let sz=z;const w=bold?'bold ':'';
 while(sz>minZ){X.font=w+sz+'px system-ui,sans-serif';if(X.measureText(s).width<=maxW)break;sz-=.5}
 X.font=w+sz+'px system-ui,sans-serif';X.fillStyle='#fff';X.textAlign='center';X.textBaseline='middle';X.fillText(s,x,y);
}
function fitLt(s,x,y,maxW,z,minZ,col,bold){
 let sz=z;const w=bold?'bold ':'';
 while(sz>minZ){X.font=w+sz+'px system-ui,sans-serif';if(X.measureText(s).width<=maxW)break;sz-=.5}
 X.font=w+sz+'px system-ui,sans-serif';X.fillStyle=col||'#1f2d2a';X.textAlign='left';X.textBaseline='middle';X.fillText(s,x,y);
}
function lt(s,x,y,z,col,b){X.font=(b?'bold ':'')+z+'px system-ui,sans-serif';X.textAlign='left';X.textBaseline='middle';X.fillStyle=col||'#1f2d2a';X.fillText(s,x,y)}
function wrap(s,n){const o=[];let l='';s.split(' ').forEach(w=>{if((l+' '+w).trim().length>n){o.push(l);l=w}else l=(l+' '+w).trim()});if(l)o.push(l);return o}
function wrapPx(s,maxW,font){
 X.font=font;const o=[];let l='';
 String(s).split(' ').forEach(w=>{
  const cand=(l+' '+w).trim();
  if(l&&X.measureText(cand).width>maxW){o.push(l);l=w}else l=cand;
 });
 if(l)o.push(l);return o;
}
function shd(x,y,w){X.beginPath();X.ellipse(x,y,w||13*SC,Math.max(2.5,5*SC),0,0,7);X.fillStyle='rgba(0,0,0,.18)';X.fill()}

function drawChair(x,y,w,h,col,dark){
 rr(x-w/2,y-h/2+Math.max(1,2*SC),w,h,Math.max(2,5*SC),dark);
 rr(x-w/2,y-h/2,w,h-Math.max(1,2*SC),Math.max(2,5*SC),col);
}
function drawTableFallback(k,x,y,w,coverOnly){
 const is4=k.startsWith('t4'),isRed=k.includes('r');
 const wood='#e8c391',woodD='#c4965b',edge=isRed?'#c85a4a':'#3c91a8',edgeD=isRed?'#8e372b':'#236273',chair='#d4965d',chairD='#966131';
 const tw=is4?w*0.76:w*0.84,th=is4?w*0.66:w*0.7,cw=w*(is4?0.23:0.42),ch=w*(is4?0.13:0.24);
 if(coverOnly){
  X.save();const rad=Math.max(3,8*SC);
  if(is4){rr(x-tw/2,y+th*0.16,tw,th*0.32,rad,edgeD);rr(x-tw/2,y+th*0.11,tw,th*0.30,rad,edge);rr(x-tw/2+4*SC,y+th*0.14,tw-8*SC,th*0.15,Math.max(2,5*SC),wood)}
  else{rr(x-tw/2,y+th*0.09,tw,th*0.38,rad,edgeD);rr(x-tw/2,y+th*0.04,tw,th*0.36,rad,edge);rr(x-tw/2+4*SC,y+th*0.08,tw-8*SC,th*0.19,Math.max(2,5*SC),wood)}
  X.restore();return;
 }
 X.save();shd(x,y+th*0.48,tw*0.52);
 if(is4){drawChair(x,y-th*0.6,cw,ch,chair,chairD);drawChair(x,y+th*0.58,cw,ch,chair,chairD);drawChair(x-tw*0.6,y,ch,cw,chair,chairD);drawChair(x+tw*0.6,y,ch,cw,chair,chairD)}
 else drawChair(x,y+th*0.58,cw,ch,chair,chairD);
 const rad=Math.max(4,12*SC);
 rr(x-tw/2,y-th/2+7*SC,tw,th,rad,edgeD);rr(x-tw/2,y-th/2,tw,th,rad,edge);
 rr(x-tw/2+5*SC,y-th/2+5*SC,tw-10*SC,th-10*SC,Math.max(3,9*SC),woodD);rr(x-tw/2+6*SC,y-th/2+5*SC,tw-12*SC,th-12*SC,Math.max(2,8*SC),wood);
 X.restore();
}
function drawStyledTableParts(is4,x,y,w,s,style,colIdx,part){
 const tc=TBL_COL[colIdx]||TBL_COL[0];
 const tw=is4?w*0.76:w*0.84,th=is4?w*0.66:w*0.7,cw=w*(is4?0.24:0.42),ch=w*(is4?0.14:0.24);
 const chCol=style==='metal'?tc.d:'#c48a52',chDark=style==='metal'?'#1f242b':'#8a592b';
 const rad=Math.max(3,10*s);
 if(part==='northChair'){if(is4)drawChair(x,y-th*0.56,cw,ch,chCol,chDark);return}
 if(part==='southBack'){
  const by=y+th*0.56,bh=Math.max(4*s,ch*0.58);
  rr(x-cw/2,by-bh/2+1.5*s,cw,bh,Math.max(2,4*s),chDark);
  rr(x-cw/2,by-bh/2,cw,bh-1.5*s,Math.max(2,4*s),chCol);
  return;
 }
 if(part==='body'){
  X.save();shd(x,y+th*0.5,tw*0.52);
  if(is4){drawChair(x,y+th*0.54,cw,ch,chCol,chDark);drawChair(x-tw*0.57,y,ch,cw,chCol,chDark);drawChair(x+tw*0.57,y,ch,cw,chCol,chDark)}
  else drawChair(x,y+th*0.52,cw,ch,chCol,chDark);
  if(style==='wood'){
   rr(x-tw/2,y-th/2+6*s,tw,th,rad,tc.d);
   rr(x-tw/2,y-th/2,tw,th,rad,tc.h);
   X.save();X.beginPath();X.roundRect(x-tw/2+3*s,y-th/2+3*s,tw-6*s,th-6*s,Math.max(2,rad-2*s));X.clip();
   for(let i=0;i<5;i++){X.fillStyle=i%2?'rgba(255,255,255,.08)':'rgba(60,30,10,.12)';X.fillRect(x-tw/2,y-th/2+i*(th/5),tw,Math.max(1.2,th*0.09))}
   X.restore();
  }else if(style==='metal'){
   rr(x-tw/2,y-th/2+6*s,tw,th,rad,'#1c222a');
   rr(x-tw/2,y-th/2,tw,th,rad,tc.d);
   rr(x-tw/2+3*s,y-th/2+3*s,tw-6*s,th-6*s,Math.max(2,rad-2*s),tc.h);
   X.strokeStyle='rgba(255,255,255,.35)';X.lineWidth=Math.max(1,1.6*s);
   X.beginPath();X.roundRect(x-tw/2+5.5*s,y-th/2+5.5*s,tw-11*s,th-11*s,Math.max(2,rad-4*s));X.stroke();
   X.fillStyle='rgba(255,255,255,.16)';
   X.beginPath();X.ellipse(x-tw*0.18,y-th*0.2,tw*0.22,th*0.08,-0.25,0,7);X.fill();
  }else{
   rr(x-tw/2-1*s,y-th/2+8*s,tw+2*s,th+2*s,rad,tc.d);
   rr(x-tw/2,y-th/2,tw,th+2*s,rad,style==='check'?'#f8f5ef':tc.h);
   if(style==='check'){
    X.save();X.beginPath();X.roundRect(x-tw/2,y-th/2,tw,th+2*s,rad);X.clip();
    const step=Math.max(5*s,tw/(is4?8:5));
    X.fillStyle=tc.h;X.globalAlpha=0.55;
    for(let gx=x-tw/2;gx<x+tw/2+step;gx+=step*2)X.fillRect(gx,y-th/2,step,th+4*s);
    for(let gy=y-th/2;gy<y+th/2+step;gy+=step*2)X.fillRect(x-tw/2,gy,tw,step);
    X.globalAlpha=1;X.restore();
   }else{
    X.fillStyle='rgba(255,255,255,.18)';
    X.fillRect(x-tw/2+4*s,y-th/2+3*s,tw-8*s,Math.max(2,th*0.08));
   }
   rr(x-tw/2,y+th/2-2*s,tw,4*s,2*s,'rgba(0,0,0,.16)');
   X.fillStyle='rgba(0,0,0,.1)';
   for(let i=1;i<=3;i++){const px=x-tw/2+tw*i/4;X.fillRect(px,y+th/2-7*s,Math.max(1,1.2*s),9*s)}
  }
  X.restore();
 }
}
function drawDishFallback(k,x,y,w){
 const s=w/28;X.save();X.translate(x,y);X.scale(s,s);
 if(k==='burger'){rr(-11,3,22,6,3,'#d9923b');rr(-11.5,-1,23,5.5,2.5,'#6e3a1f');rr(-11,-3,22,3,1,'#f6c945');X.fillStyle='#45b853';X.beginPath();X.ellipse(0,-3.5,12,3.2,0,0,7);X.fill();X.fillStyle='#ebaa4b';X.beginPath();X.arc(0,-3.5,11.5,Math.PI,0);X.closePath();X.fill()}
 else if(k==='pizza'){X.beginPath();X.moveTo(-12,-7);X.lineTo(12,-7);X.lineTo(0,12);X.closePath();X.fillStyle='#f8d05a';X.fill();rr(-12.5,-9,25,5,2.5,'#d9873b');X.fillStyle='#cf3a2e';[[-3.5,-1.5,2.2],[3.5,-1,2],[0,4.5,2]].forEach(p=>{X.beginPath();X.arc(p[0],p[1],p[2],0,7);X.fill()})}
 else if(k==='sushi'){rr(-11,-8,22,16,6,'#1f2c27');rr(-9,-6,18,12,4.5,'#f7f9f9');X.beginPath();X.arc(-2,0,4,0,7);X.fillStyle='#f07855';X.fill();X.beginPath();X.arc(3.5,0.5,3,0,7);X.fillStyle='#68b85a';X.fill()}
 else if(k==='money'){rr(-13,-8,26,16,3,'#1e6e3f');rr(-11.5,-6.5,23,13,2,'#55c97a');rr(-3.5,-6.5,7,13,1,'#d4efdf');X.beginPath();X.arc(0,0,3.2,0,7);X.fillStyle='#27ae60';X.fill()}
 X.restore();
}
function drawChrFallback(k,p,x,y,h,fr){
 const a=A[k]||{r:1},hh=h*(a.r||1),st=CHR[k]||CHR.happy_m;
 const walk=fr!=null&&fr!==1,step=walk?(fr===0?-1:fr===2?1:0):0,bob=walk?Math.abs(step)*2.4:0,scH=hh/76;
 X.save();X.translate(x,y-bob*scH);X.scale(scH,scH);
 X.fillStyle='#2f3542';X.beginPath();X.ellipse(-6,step*3-2,4.5,3,0,0,7);X.fill();X.beginPath();X.ellipse(6,-step*3-2,4.5,3,0,0,7);X.fill();
 rr(-13,-34,26,29,10,st.body);if(st.apron)rr(-9,-25,18,19,5,st.apron);if(st.trim)rr(-10,-32,20,7,4,st.trim);
 if(st.shirt){rr(-6,-33,12,24,4,st.shirt);if(st.bow)rr(-4,-32,8,4,2,'#c0392b')}
 rr(-17,-31,6,18,3,st.body);rr(11,-31,6,18,3,st.body);
 X.beginPath();X.arc(0,-44,12.5,0,7);X.fillStyle=st.skin;X.fill();
 if(p===1){X.beginPath();X.arc(0,-46,12.8,0,7);X.fillStyle=st.hair;X.fill()}
 else{X.beginPath();X.arc(0,-47,12.8,Math.PI,0);X.fillStyle=st.hair;X.fill();X.fillStyle='#1f2d2a';X.beginPath();X.arc(-4,-43,1.7,0,7);X.arc(4,-43,1.7,0,7);X.fill()}
 if(st.hat==='toque'){rr(-11,-60,22,10,3,'#ffffff');X.fillStyle='#ffffff';X.beginPath();X.arc(-7,-62,7,0,7);X.arc(0,-66,8,0,7);X.arc(7,-62,7,0,7);X.fill()}
 X.restore();
}
function cellXY(a,p,fr){return a.f?[(fr==null?1:fr&3)*a.w,p*a.h]:[p*a.w,0]}
function spr(k,p,x,y,h,fr){
 const a=A[k];
 if(imgOk(k)){const hh=h*(a.r||1),s=hh/a.h,w=a.w*s,c=cellXY(a,p,fr);X.drawImage(IM[k],c[0],c[1],a.w,a.h,x-w/2,y-hh,w,hh);return}
 drawChrFallback(k,p,x,y,h,fr);
}
function im(k,x,y,w){
 const a=A[k];
 if(imgOk(k)){const h=w*a.h/a.w;X.drawImage(IM[k],x-w/2,y-h/2,w,h);return}
 if(k==='burger'||k==='pizza'||k==='sushi'||k==='money'){drawDishFallback(k,x,y,w);return}
 if(k.startsWith('t1')||k.startsWith('t4')){drawTableFallback(k,x,y,w,k.endsWith('_c'));return}
}
function chr(k,o,x,y,h,p){
 const mvg=o.mvg&&t-o.mvg<.1;
 if(A[k]&&A[k].f){shd(x,y,h*.26);spr(k,p,x,y,h,mvg?Math.floor(o.ph||0)&3:1);return}
 shd(x,y,h*.3);spr(k,p,x,y,h);
}
const RS=2,OC=document.createElement('canvas');OC.width=150*RS;OC.height=150*RS;const OX=OC.getContext('2d');
function seat(k,p,x,y,h0,fa){
 const a=A[k];
 if(imgOk(k)){
  const h=h0*(a.r||1),s=h/a.h,w=a.w*s,c=cellXY(a,p,1);
  OX.globalCompositeOperation='source-over';OX.clearRect(0,0,OC.width,OC.height);
  OX.drawImage(IM[k],c[0],c[1],a.w,a.h,0,0,w*RS,h*RS);
  const g=OX.createLinearGradient(0,h*fa*RS,0,h*(fa+.14)*RS);
  g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');
  OX.globalCompositeOperation='destination-in';OX.fillStyle=g;OX.fillRect(0,0,w*RS,h*RS);
  X.drawImage(OC,0,0,w*RS,h*RS,x-w/2,y-h,w,h);return;
 }
 const h=h0*((a&&a.r)||1),clipY=y-h*(1-fa);
 X.save();X.beginPath();X.rect(x-h,y-h-14*SC,h*2,Math.max(1,clipY-(y-h-14*SC)));X.clip();
 drawChrFallback(k,p,x,y,h0,1);X.restore();
}
function dish(q,x,y,z){im(REC[q].k,x,y,z)}

/* ---------- dessin des sols & objets déco ---------- */
function drawFloorTile(c,r,x,y,s,fl,th){
 const mode=DECO.uFloor?fl.mode:'def';
 if(mode==='def'){
  X.fillStyle=(c+r)%2?th[0]:th[1];
  X.fillRect(x,y,s,s);
 }else if(mode==='tile2'){
  X.fillStyle=(c+r)%2?(FLR_COL[fl.c1]||FLR_COL[0]).h:(FLR_COL[fl.c2]||FLR_COL[1]).h;
  X.fillRect(x,y,s,s);
 }else if(mode==='tile3'){
  const p=(c+r*2)%3;
  const idx=p===0?fl.c1:p===1?fl.c2:fl.c3;
  X.fillStyle=(FLR_COL[idx]||FLR_COL[0]).h;
  X.fillRect(x,y,s,s);
  X.strokeStyle='rgba(0,0,0,.06)';X.lineWidth=1;X.strokeRect(x+.5,y+.5,s-1,s-1);
 }else if(mode==='wood'){
  const base=(FLR_COL[fl.c1]||FLR_COL[9]).h,alt=(FLR_COL[fl.c2]||FLR_COL[8]).h;
  X.fillStyle=base;X.fillRect(x,y,s,s);
  const planks=4,ph=s/planks;
  for(let k=0;k<planks;k++){
   const py=y+k*ph;
   if((c*3+r*5+k)%3===0){X.fillStyle=alt;X.globalAlpha=0.35;X.fillRect(x,py,s,ph);X.globalAlpha=1}
   X.fillStyle='rgba(60,35,15,.2)';X.fillRect(x,py,s,Math.max(1,s*0.03));
   const jx=x+(((r+k)%2?0.35:0.72)*s);
   X.fillRect(jx,py,Math.max(1,s*0.03),ph);
  }
 }
}
function drawDecoArt(id,cx,cy,rw,rh,s,glowPass){
 const def=DECO_MAP[id];
 if(def&&def.sprite&&imgOk(def.sprite)){
  if(!glowPass)im(def.sprite,cx,cy,rw*0.92);
  return;
 }
 if(glowPass){
  if(id==='lamp_floor'||id==='lamp_lantern'){
   const rad=rw*(id==='lamp_floor'?1.18:1.05);
   const g=X.createRadialGradient(cx,cy+rh*0.08,rad*0.05,cx,cy+rh*0.08,rad);
   g.addColorStop(0,id==='lamp_lantern'?'rgba(255,180,95,.34)':'rgba(255,226,148,.34)');
   g.addColorStop(1,'rgba(255,210,120,0)');
   X.fillStyle=g;X.beginPath();X.arc(cx,cy+rh*0.08,rad,0,7);X.fill();
  }
  return;
 }
 const u=Math.min(rw,rh);
 if(id==='plant_classic'){
  shd(cx,cy+u*0.26,u*0.28);
  rr(cx-u*0.18,cy-u*0.02,u*0.36,u*0.3,Math.max(2,u*0.11),'#c9733a');
  rr(cx-u*0.18,cy-u*0.02,u*0.36,u*0.1,Math.max(1,u*0.05),'#e08a4c');
  [[0,-0.28,0.21],[-0.17,-0.14,0.15],[0.17,-0.14,0.15]].forEach(a=>{X.beginPath();X.arc(cx+a[0]*u,cy+a[1]*u,a[2]*u,0,7);X.fillStyle='#34b36b';X.fill()});
 }else if(id==='plant_palm'){
  shd(cx,cy+u*0.28,u*0.26);
  rr(cx-u*0.16,cy+u*0.02,u*0.32,u*0.28,Math.max(2,u*0.09),'#e3d5be');
  rr(cx-u*0.19,cy-u*0.02,u*0.38,u*0.09,Math.max(2,u*0.04),'#cbb698');
  X.strokeStyle='#2f7d47';X.lineWidth=Math.max(2,u*0.06);X.lineCap='round';
  [[-0.32,-0.32],[-0.26,-0.08],[0.32,-0.32],[0.26,-0.08],[0,-0.42]].forEach(p=>{
   X.beginPath();X.moveTo(cx,cy+u*0.02);X.quadraticCurveTo(cx+p[0]*u*0.5,cy-u*0.32,cx+p[0]*u,cy+p[1]*u);X.stroke();
   X.fillStyle=p[0]<0?'#39a95c':'#2e944e';
   X.beginPath();X.ellipse(cx+p[0]*u*0.75,cy+p[1]*u*0.82,u*0.14,u*0.06,p[0]*1.4,0,7);X.fill();
  });
 }else if(id==='plant_bonsai'){
  shd(cx,cy+u*0.28,u*0.28);
  rr(cx-u*0.22,cy+u*0.08,u*0.44,u*0.2,Math.max(2,u*0.07),'#354c6b');
  rr(cx-u*0.24,cy+u*0.04,u*0.48,u*0.07,Math.max(2,u*0.03),'#4a6891');
  X.strokeStyle='#6e4a2f';X.lineWidth=Math.max(2,u*0.075);X.lineCap='round';
  X.beginPath();X.moveTo(cx,cy+u*0.07);X.bezierCurveTo(cx-u*0.16,cy-u*0.05,cx+u*0.12,cy-u*0.16,cx-u*0.02,cy-u*0.28);X.stroke();
  [[-0.17,-0.17,0.16,0.09,'#4b9c5c'],[0.16,-0.22,0.15,0.09,'#5cb36c'],[-0.02,-0.34,0.19,0.1,'#6bc97b']].forEach(a=>{
   X.fillStyle=a[4];X.beginPath();X.ellipse(cx+a[0]*u,cy+a[1]*u,a[2]*u,a[3]*u,0,0,7);X.fill();
  });
 }else if(id==='rug_bistrot'){
  const m=Math.max(3,6*s);
  rr(cx-rw/2+m,cy-rh/2+m,rw-m*2,rh-m*2,Math.min(24*s,u*0.22),'rgba(255,255,255,.32)');
  const i=m+Math.max(3,8*s);
  if(rw>i*2&&rh>i*2)rr(cx-rw/2+i,cy-rh/2+i,rw-i*2,rh-i*2,Math.min(16*s,u*0.15),'rgba(255,255,255,.26)');
 }else if(id==='rug_gastro'){
  const m=Math.max(2,4*s);
  rr(cx-rw/2+m,cy-rh/2+m,rw-m*2,rh-m*2,Math.min(12*s,u*0.28),'rgba(150,40,90,.38)');
  const i=m+Math.max(2,5*s);
  if(rw>i*2&&rh>i*2){X.strokeStyle='rgba(255,220,160,.45)';X.lineWidth=Math.max(1,1.6*s);X.beginPath();X.roundRect(cx-rw/2+i,cy-rh/2+i,rw-i*2,rh-i*2,Math.min(8*s,u*0.2));X.stroke()}
 }else if(id==='rug_round'){
  const r=u*0.44;
  X.beginPath();X.arc(cx,cy,r,0,7);X.fillStyle='#f2e4cf';X.fill();
  X.beginPath();X.arc(cx,cy,r*0.78,0,7);X.fillStyle='#d17d5c';X.fill();
  X.beginPath();X.arc(cx,cy,r*0.52,0,7);X.fillStyle='#e9b87a';X.fill();
  X.beginPath();X.arc(cx,cy,r*0.26,0,7);X.fillStyle='#6c9178';X.fill();
  X.strokeStyle='rgba(120,70,40,.35)';X.lineWidth=Math.max(1,1.5*s);
  X.beginPath();X.arc(cx,cy,r*0.92,0,7);X.stroke();
 }else if(id==='rug_stripes'){
  const m=Math.max(2,4*s),x0=cx-rw/2+m,y0=cy-rh/2+m,w0=rw-m*2,h0=rh-m*2,rad=Math.min(12*s,h0*0.18);
  rr(x0,y0,w0,h0,rad,'#f3eadb');
  X.save();X.beginPath();X.roundRect(x0,y0,w0,h0,rad);X.clip();
  const ns=7,sw=w0/ns;
  for(let i=0;i<ns;i++){if(i%2===0){X.fillStyle='#5c8a6f';X.fillRect(x0+i*sw,y0,sw,h0)}}
  X.restore();
  X.strokeStyle='#b8864a';X.lineWidth=Math.max(1.5,2.2*s);
  X.beginPath();X.roundRect(x0+2*s,y0+2*s,w0-4*s,h0-4*s,Math.max(2,rad-2*s));X.stroke();
 }else if(id==='lamp_floor'){
  shd(cx,cy+u*0.26,u*0.22);
  X.fillStyle='#b88a3b';X.beginPath();X.ellipse(cx,cy+u*0.24,u*0.18,u*0.08,0,0,7);X.fill();
  X.fillStyle='#d1a554';X.fillRect(cx-u*0.03,cy-u*0.24,u*0.06,u*0.48);
  X.beginPath();X.moveTo(cx-u*0.14,cy-u*0.44);X.lineTo(cx+u*0.14,cy-u*0.44);X.lineTo(cx+u*0.22,cy-u*0.14);X.lineTo(cx-u*0.22,cy-u*0.14);X.closePath();
  X.fillStyle='#fff3c4';X.fill();X.strokeStyle='#d4a657';X.lineWidth=Math.max(1,1.5*s);X.stroke();
  X.fillStyle='rgba(255,214,102,.85)';X.beginPath();X.ellipse(cx,cy-u*0.14,u*0.18,u*0.04,0,0,7);X.fill();
 }else if(id==='lamp_lantern'){
  shd(cx,cy+u*0.26,u*0.22);
  rr(cx-u*0.18,cy+u*0.14,u*0.36,u*0.14,Math.max(2,u*0.05),'#4a3525');
  rr(cx-u*0.15,cy-u*0.28,u*0.3,u*0.42,Math.max(3,u*0.12),'#ff9d47');
  rr(cx-u*0.1,cy-u*0.24,u*0.2,u*0.34,Math.max(2,u*0.08),'#ffe29e');
  rr(cx-u*0.19,cy-u*0.34,u*0.38,u*0.08,Math.max(2,u*0.03),'#4a3525');
  rr(cx-u*0.19,cy+u*0.11,u*0.38,u*0.06,Math.max(2,u*0.02),'#4a3525');
 }
}
function drawDecoItem(d,glowPass){
 drawDecoArt(d.id,d.x,d.y,d.rect.w,d.rect.h,SC,glowPass);
}

/* ---------- grille & pathfinding ---------- */
function geo(it){
 if(it.t=='T'){
  const n=it.k==4?2:1;it.n=n;
  it.rect={x:GX0+it.c*CS,y:GY0+it.r*CS,w:n*CS,h:n*CS};
  it.x=it.rect.x+it.rect.w/2;it.y=it.rect.y+it.rect.h/2;
  it.cells=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)it.cells.push([it.c+i,it.r+j]);
  it.acc=[];for(let i=0;i<n;i++)it.acc.push([it.c+i,it.r+n]);
 }else if(it.t=='D'){
  const def=DECO_MAP[it.id];if(def){it.w=def.w;it.h=def.h;it.block=def.block;it.free=def.free}
  it.rect={x:GX0+it.c*CS,y:GY0+it.r*CS,w:it.w*CS,h:it.h*CS};
  it.x=it.rect.x+it.rect.w/2;it.y=it.rect.y+it.rect.h/2;
  it.cells=[];for(let i=0;i<it.w;i++)for(let j=0;j<it.h;j++)it.cells.push([it.c+i,it.r+j]);
 }else{
  const l=it.L;let c0,r0,w,h;
  if(it.side=='right'){c0=NC-1;r0=it.a;w=1;h=l}
  else{c0=it.a;r0=it.side=='top'?0:NR-1;w=l;h=1}
  it.rect={x:GX0+c0*CS,y:GY0+r0*CS,w:w*CS,h:h*CS};
  it.cells=[];for(let i=0;i<w;i++)for(let j=0;j<h;j++)it.cells.push([c0+i,r0+j]);
  it.fr=it.side=='top'?it.cells.map(q=>[q[0],q[1]+1]):it.side=='bottom'?it.cells.map(q=>[q[0],q[1]-1]):it.cells.map(q=>[q[0]-1,q[1]]);
 }
}
function rebuild(ex){
 BLK=new Array(NC*NR).fill(0);
 const add=it=>{if(it!==ex)it.cells.forEach(q=>{if(q[0]>=0&&q[0]<NC&&q[1]>=0&&q[1]<NR)BLK[q[0]*NR+q[1]]=1})};
 TB.forEach(add);KT.forEach(add);DT.forEach(d=>{if(d.block)add(d)});
 if(BIN.c>=0&&BIN.c<NC&&BIN.r>=0&&BIN.r<NR)BLK[BIN.c*NR+BIN.r]=1;
}
const NB=[[1,0],[-1,0],[0,1],[0,-1]];
function bfs(sc_,sr,tc,tr,blk){
 if(sc_===tc&&sr===tr)return[[sc_,sr]];
 const prev=new Map(),q=[[sc_,sr]];let qi=0;prev.set(sc_*NR+sr,null);
 while(qi<q.length){
  const[a,b]=q[qi++];
  if(a==tc&&b==tr){const p=[];let k=tc*NR+tr;while(k!=null){p.unshift([Math.floor(k/NR),k%NR]);k=prev.get(k)}return p}
  for(const[d1,d2]of NB){
   const x=a+d1,y=b+d2,k=x*NR+y;
   if(x<0||y<0||x>=NC||y>=NR||prev.has(k)||blk[k])continue;
   prev.set(k,a*NR+b);q.push([x,y]);
  }
 }
 return null;
}
function pathLen(sc_,sr,tc,tr){const p=bfs(sc_,sr,tc,tr,BLK);return p?p.length:1e9}
function reach(blk){
 const seen=new Set([0*NR+DOOR]),q=[[0,DOOR]];
 while(q.length){
  const[a,b]=q.pop();
  for(const[d1,d2]of NB){
   const x=a+d1,y=b+d2,k=x*NR+y;
   if(x<0||y<0||x>=NC||y>=NR||seen.has(k)||blk[k])continue;
   seen.add(k);q.push([x,y]);
  }
 }
 return seen;
}
function okPl(it){
 geo(it);
 if(it.t=='D'){
  if(it.c<0||it.r<0||it.c+it.w>NC||it.r+it.h>NR)return 0;
  if(!it.block)return 1;
  const inInterior=it.c>=1&&it.r>=1&&it.c+it.w-1<=NC-2&&it.r+it.h-1<=NR-2;
  const inTopLeft=it.w===1&&it.h===1&&it.c===0&&it.r===0;
  if(!inInterior&&!inTopLeft)return 0;
 }else if(it.t=='T'){
  if(it.c<1||it.r<1||it.c+it.n-1>NC-2||it.r+it.n-1>NR-2)return 0;
 }else if(it.side=='right'){
  if(it.a<1||it.a+it.L-1>NR-2)return 0;
 }else if(it.a<1||it.a+it.L-1>NC-1)return 0;
 rebuild(it);
 if(it.cells.some(q=>q[0]<0||q[0]>=NC||q[1]<0||q[1]>=NR||BLK[q[0]*NR+q[1]]))return 0;
 it.cells.forEach(q=>BLK[q[0]*NR+q[1]]=1);
 const Rc=reach(BLK),ok=q=>q[0]>=0&&q[1]>=0&&q[0]<NC&&q[1]<NR&&Rc.has(q[0]*NR+q[1]);
 const tl=TB.filter(b=>b!==it).concat(it.t=='T'?[it]:[]),kl=KT.filter(k=>k!==it).concat(it.t=='K'?[it]:[]);
 if(!tl.every(b=>b.acc.some(ok)))return 0;
 if(!kl.every(k=>k.fr.some(ok)))return 0;
 return Rc.has(BIN.c*NR+Math.max(0,BIN.r-1))?1:0;
}
function anchors(it){
 const a=[];
 if(it.t=='D'){
  const mc=Math.floor(NC/2),mr=Math.floor(NR/2);
  for(let r=0;r+it.h<=NR;r++)for(let c=0;c+it.w<=NC;c++)a.push({c,r});
  a.sort((u,v)=>Math.abs(u.c-mc)+Math.abs(u.r-mr)-Math.abs(v.c-mc)-Math.abs(v.r-mr));
 }else if(it.t=='T'){
  const n=it.k==4?2:1,mc=Math.floor(NC/2),mr=Math.floor(NR*0.4);
  for(let r=1;r+n-1<=NR-2;r++)for(let c=1;c+n-1<=NC-2;c++)a.push({c,r});
  a.sort((u,v)=>Math.abs(u.c-mc)+Math.abs(u.r-mr)-Math.abs(v.c-mc)-Math.abs(v.r-mr));
 }else{
  for(const side of['top','right','bottom']){
   const mx=side=='right'?NR-2:NC-1;
   for(let x=1;x+it.L-1<=mx;x++)a.push({side,a:x});
  }
 }
 return a;
}
function firstSpot(it){for(const a of anchors(it)){Object.assign(it,a);if(okPl(it))return 1}return 0}
function refreshSpots(){
 const s=o=>firstSpot(Object.assign({},o));
 SPOT.t1=s({t:'T',k:1});SPOT.t4=s({t:'T',k:4});
 SPOT.k1=s({t:'K',r:1,L:3});SPOT.k2=s({t:'K',r:2,L:4});
}
function newT(k,c,r){const b={t:'T',k,c,r,cu:null,cash:0,stink:0,cl:0,sk0:0,ci:TCOUNT++};geo(b);return b}
function initLayout(){
 setGrid();TCOUNT=0;TB=[];KT=[];
 const k={t:'K',r:0,L:2,side:'top',a:Math.max(1,Math.floor((NC-2)/2)),b:0,tm:0,down:0,rep:0,pcd:0};
 geo(k);KT.push(k);
 TB.push(newT(1,Math.floor(NC/2),Math.floor(NR*0.4)));
 ensurePrestigeDecos();
 syncDecoObjects();
 rebuild();
 reconcileDecoCollisions();
 rebuild();GV++;refreshSpots();assignWaiterHomes();
}
function acc(b){const a=b.acc.find(q=>q[0]>=0&&q[0]<NC&&q[1]>=0&&q[1]<NR&&!BLK[q[0]*NR+q[1]])||b.acc[0];return[cxn(a[0]),cyn(a[1])+8*SC]}
function bestCell(cells,x,y){
 const[sc_,sr]=cellOf(x,y);let best=null,bl=1e9,bd=1e9;
 for(const q of cells){
  if(q[0]<0||q[1]<0||q[0]>=NC||q[1]>=NR||BLK[q[0]*NR+q[1]])continue;
  const px=cxn(q[0]),py=cyn(q[1])+8*SC,pl=pathLen(sc_,sr,q[0],q[1]),d=Math.hypot(px-x,py-y);
  if(pl<bl||(pl==bl&&d<bd)){bl=pl;bd=d;best=[px,py,pl]}
 }
 return best;
}
function bestAcc(b,x,y){const p=bestCell(b.acc,x,y);return p?[p[0],p[1]]:acc(b)}
function waiterTableCells(b){
 const n=b.n,cells=[],seen=new Set();
 const add=(c,r)=>{if(c<0||r<0||c>=NC||r>=NR||BLK[c*NR+r])return;const k=c*NR+r;if(seen.has(k))return;seen.add(k);cells.push([c,r])};
 for(let i=0;i<n;i++){add(b.c+i,b.r-1);add(b.c+i,b.r+n);add(b.c-1,b.r+i);add(b.c+n,b.r+i)}
 return cells;
}
function bestWaiterAcc(b,x,y){const p=bestCell(waiterTableCells(b),x,y);return p?[p[0],p[1]]:bestAcc(b,x,y)}
function bestKitchen(d,x,y){
 let best=null;
 for(const k of KT){
  if(k.r!==d||k.down||k.b<=0)continue;
  const p=bestCell(k.fr,x,y);if(!p)continue;
  if(!best||p[2]<best.dist)best={k,pt:[p[0],p[1]],dist:p[2]};
 }
 return best;
}
function freeSpot(){
 const Rc=reach(BLK);let best=null,bd=1e9;
 Rc.forEach(k=>{const c=Math.floor(k/NR),r=k%NR;if(c<1)return;const d=Math.hypot(c-Math.floor(NC/2),r-(NR-3));if(d<bd){bd=d;best=[c,r]}});
 return best?[cxn(best[0]),cyn(best[1])+8*SC]:[cxn(0),cyn(DOOR)];
}
function assignWaiterHomes(){
 const Rc=reach(BLK),kFr=[];
 KT.forEach(k=>k.fr.forEach(q=>{if(q[0]>=0&&q[1]>=0&&q[0]<NC&&q[1]<NR)kFr.push(q)}));
 const cand=[];
 Rc.forEach(k=>{
  const c=Math.floor(k/NR),r=k%NR;
  if(c===0||(c===1&&r===DOOR))return;
  let md=1e9;for(const q of kFr){const d=Math.hypot(c-q[0],r-q[1]);if(d<md)md=d}
  cand.push({c,r,md});
 });
 cand.sort((a,b)=>a.md-b.md||(a.r-b.r)||(a.c-b.c));
 Wk.forEach((w,i)=>{
  const q=cand[i%Math.max(1,cand.length)];
  if(q){w.hx=cxn(q.c);w.hy=cyn(q.r)+8*SC}
  else{w.hx=cxn(Math.min(NC-1,1));w.hy=cyn(Math.min(NR-1,1))+8*SC}
 });
}

/* ---------- collisions & ligne de vue ---------- */
function hitPad(x,y,r){const rs=obsRects();for(let i=0;i<rs.length;i++)if(dR(x,y,rs[i])<r)return 1;return 0}
function resolvePlayer(x,y,r){
 const rs=obsRects();
 for(let it=0;it<2;it++){
  for(let i=0;i<rs.length;i++){
   const q=rs[i],cx=Math.max(q.x,Math.min(x,q.x+q.w)),cy=Math.max(q.y,Math.min(y,q.y+q.h));
   const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);
   if(d<r){
    if(d>1e-4){x=cx+dx/d*r;y=cy+dy/d*r}
    else{const dl=Math.abs(x-q.x),dr=Math.abs(q.x+q.w-x),dt_=Math.abs(y-q.y),db=Math.abs(q.y+q.h-y),m=Math.min(dl,dr,dt_,db);if(m==dl)x=q.x-r;else if(m==dr)x=q.x+q.w+r;else if(m==dt_)y=q.y-r;else y=q.y+q.h+r}
   }
  }
 }
 return{x:Math.max(GX0+r,Math.min(GX0+NC*CS-r,x)),y:Math.max(GY0+r,Math.min(GY0+NR*CS-r,y))};
}
function segRect(x1,y1,x2,y2,q,pad){
 const minX=q.x-pad,maxX=q.x+q.w+pad,minY=q.y-pad,maxY=q.y+q.h+pad,dx=x2-x1,dy=y2-y1;let t0=0,t1=1;
 if(Math.abs(dx)<1e-6){if(x1<minX||x1>maxX)return false}else{let a=(minX-x1)/dx,b=(maxX-x1)/dx;if(a>b){const z=a;a=b;b=z}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false}
 if(Math.abs(dy)<1e-6){if(y1<minY||y1>maxY)return false}else{let a=(minY-y1)/dy,b=(maxY-y1)/dy;if(a>b){const z=a;a=b;b=z}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false}
 return true;
}
function los(x1,y1,x2,y2,pad){if(x1<GX0&&x2<GX0)return true;const rs=obsRects();for(let i=0;i<rs.length;i++)if(segRect(x1,y1,x2,y2,rs[i],pad))return false;return true}

/* ---------- boutique & onglets ---------- */
const TR=[
 {k:'spd',tab:'team',s:()=>BOOT_N[Math.min(L.spd,2)],i:'👟',max:3,c:[100,150,200],d:()=>L.spd>=3?'Vitesse max : '+spdN(L.spd)+' %':'Vitesse '+spdN(L.spd)+' % → '+spdN(L.spd+1)+' %'},
 {k:'cap',tab:'team',s:'Gros bras',i:'💪',max:2,c:[50,120],d:()=>'Portage '+capN(L.cap)+' → '+capN(L.cap+1)+' plats'},
 {k:'wai',tab:'team',s:()=>'Serveur ('+Wk.length+'/6)',i:'🤵',max:6,c:WAI_PRICES,d:()=>'Sert à ta place. Salaire : 8 € / service'},
 {k:'fast',tab:'team',s:'Cuisine+',i:'🔥',max:4,c:[50,100,170,260],d:()=>'Plats −20 % : burger '+fastN(L.fast,0).toFixed(1)+' → '+fastN(L.fast+1,0).toFixed(1)+' s'},
 {rep:1,tab:'promo',fix:50,s:'Pub',i:'📣',d:()=>{const m=Math.min(100,N+PUBX);return'Pop. '+Math.round(N)+' → '+Math.round(m)+' : 1 client / '+ivA(N).toFixed(1)+' → '+ivA(m).toFixed(1)+' s'}},
 {k:'promo',tab:'promo',s:'Promo',i:'🏷️',max:5,c:[60,110,170,240,320],lock:()=>OWN[1]?'':'Dès la pizza',d:()=>{const q=OWN[2]?2:1;return REC[q].e+' : '+shr(q)+' % → '+Math.min(60,shr(q)+10)+' %'}}
];
function shopTabs(){
 const ts=[{id:'room',n:'Salle'},{id:'team',n:'Équipe'}];
 if(Wk.length>0)ts.push({id:'wai',n:'Serveurs'});
 ts.push({id:'promo',n:'Promo'},{id:'deco',n:'Déco'});
 return ts;
}
function initOrg(o){o.spMul=.94+Math.random()*.12;o.ox=(Math.random()-.5)*8;o.oy=(Math.random()-.5)*8;o.swPh=Math.random()*Math.PI*2;o.swF=2+Math.random()*1.4;o.swA=1.6+Math.random()*2.2;return o}
function applyUp(r){
 const firstW=(r.k==='wai'&&Wk.length===0);
 if(r.k)L[r.k]++;
 if(r.rep)N=Math.min(100,N+PUBX);
 if(r.k==='wai'){Wk.push(initOrg({x:-20,y:cyn(DOOR)+20*SC,st:[],tk:0,tg:null,clB:null,hx:cxn(1),hy:cyn(1)+8*SC,f:0,g:Wk.length%2,pk:'',pw:[]}));assignWaiterHomes()}
 if(r.k==='promo'){const q=OWN[2]?2:1;PB[q]=Math.min(PB[q]+10,40)}
 if(firstW)msg('Acheté ! Onglet Serveurs ajouté');
}
function mgrLockText(){
 const mW=Wk.length<3,mV=L.wspd<2;
 if(mW&&mV)return'3 serv. & vit. 2';
 if(mW)return'3 serveurs requis';
 if(mV)return'Vit. serv. 2 requise';
 return'';
}
function headLockText(){
 const parts=[];
 if(L.mgr<1)parts.push('Manager');
 if(Wk.length<6)parts.push('6 serv.');
 if(L.wspd<3)parts.push('vit. 3');
 return parts.length?parts.join(', '):'';
}
function openDeco(sub){SHP.openDeco=1;DECO_UI.tab=sub||'obj';SHP.msg='';SHP.mt=-9}
function cards(tab){
 if(tab==='room')return[
  {i:'🪑',n:'Table 1 personne',d:'Se pose sur 1 bloc',p:T1_PRICES[Math.min(7,Math.max(0,nT(1)-1))],lk:SPOT.t1?'':'Plus de place',buy:()=>pl({t:'T',k:1})},
  {i:'🍽️',n:'Table 4 personnes',d:'4 blocs. Groupes +15 % / convive',p:T4_PRICES[Math.min(3,nT(4))],lk:SPOT.t4?'':'Plus de place',buy:()=>pl({t:'T',k:4})},
  {i:'🍕',n:'Cuisine pizza',d:'Comptoir 3 blocs. Plat à 7 €',p:RCP[1].p,done:OWN[1],dtxt:'Posée',lk:OWN[1]?'':N<RCP[1].n?'❤️ '+RCP[1].n+' requis':SPOT.k1?'':'Plus de place',buy:()=>pl({t:'K',r:1,L:3,b:0,tm:0,down:0,rep:0,pcd:0})},
  {i:'🍣',n:'Cuisine sushi',d:'Comptoir 4 blocs. Plat à 10 €',p:RCP[2].p,done:OWN[2],dtxt:'Posée',lk:OWN[2]?'':!OWN[1]?'Pizza d’abord':N<RCP[2].n?'❤️ '+RCP[2].n+' requis':SPOT.k2?'':'Plus de place',buy:()=>pl({t:'K',r:2,L:4,b:0,tm:0,down:0,rep:0,pcd:0})}
 ];
 if(tab==='wai')return[
  {i:'⚡',n:WBOOT_N[Math.min(L.wspd,2)],d:L.wspd>=3?'Vitesse max : '+wspdN(L.wspd)+' %':'Vitesse '+wspdN(L.wspd)+' % → '+wspdN(L.wspd+1)+' %',p:L.wspd>=3?0:WSPD_PRICES[L.wspd],done:L.wspd>=3,dtxt:'Niveau max',lk:'',buy:()=>{L.wspd++}},
  {i:'🧹',n:'Manager',d:'1 serveur nettoie les tables (3 s) puis sert',p:MGR_PRICES[0],done:L.mgr>=1,dtxt:L.mgr>=2?'Évolué':'Actif',lk:L.mgr>=1?'':mgrLockText(),buy:()=>{L.mgr=1}},
  {i:'👔',n:'Chef de salle',d:'Priorité argent, nettoyage, puis service',p:MGR_PRICES[1],done:L.mgr>=2,dtxt:'Actif',lk:L.mgr>=2?'':headLockText(),buy:()=>{L.mgr=2}}
 ];
 if(tab==='deco'){
  if(!DECO.unlocked)return[
   {i:'🎨',n:'Menu Déco',d:'Objets & couleurs (gardés au prestige)',p:DECO_UNLOCK_PRICE,done:0,lk:'',buy:()=>{DECO.unlocked=1;saveDeco();msg('Menu Déco débloqué !')}},
   {i:'🪴',n:'Objets déco',d:'Plantes, tapis et lampes à placer',p:0,lk:'Menu Déco requis',buy:()=>{}},
   {i:'🧱',n:'Sol & Tables',d:'Carrelage, parquet, bois, nappes',p:0,lk:'Menu Déco requis',buy:()=>{}},
   {i:'🍳',n:'Comptoirs',d:'Couleur des plans de travail',p:0,lk:'Menu Déco requis',buy:()=>{}}
  ];
  return[
   {i:'🪴',n:'Objets déco',d:'Placer plantes, tapis et lampes',p:0,act:1,atxt:'Ouvrir ▶',fn:()=>openDeco('obj')},
   {i:'🧱',n:'Sol',d:DECO.uFloor?'Carrelage et parquet (gratuit)':'À débloquer : '+DECO_FLOOR_PRICE+' €',p:0,act:1,atxt:DECO.uFloor?'Personnaliser ▶':'Voir ▶',fn:()=>openDeco('floor')},
   {i:'🪑',n:'Tables',d:DECO.uTable?'Bois, métal et nappes (gratuit)':'À débloquer : '+DECO_TABLE_PRICE+' €',p:0,act:1,atxt:DECO.uTable?'Personnaliser ▶':'Voir ▶',fn:()=>openDeco('table')},
   {i:'🍳',n:'Comptoirs',d:DECO.uCounter?'Plans de travail (gratuit)':'À débloquer : '+DECO_CTR_PRICE+' €',p:0,act:1,atxt:DECO.uCounter?'Personnaliser ▶':'Voir ▶',fn:()=>openDeco('counter')}
  ];
 }
 return TR.filter(r=>r.tab===tab).map(r=>{const mx=!r.rep&&L[r.k]>=r.max,nm=typeof r.s==='function'?r.s():r.s;return{i:r.i,n:nm,d:r.d(),p:mx?0:(r.rep?r.fix:r.c[L[r.k]]),done:mx,dtxt:'Niveau max',lk:mx?'':(r.lock?r.lock():''),buy:()=>applyUp(r)}});
}
function refundFor(it){
 if(!it)return 0;
 if(it.t==='T'){
  if(it.k===1)return Math.round(T1_PRICES[Math.min(7,Math.max(0,nT(1)-2))]*0.5);
  return Math.round(T4_PRICES[Math.min(3,Math.max(0,nT(4)-1))]*0.5);
 }
 if(it.t==='D'){
  if(it.free)return 0;
  const def=DECO_MAP[it.id];
  return Math.round((it.paid||(def?def.p:0))*0.5);
 }
 return 0;
}
function msg(s){SHP.msg=s;SHP.mt=RT}
function tryBuy(c){
 if(c.fn){c.fn();return}
 if(c.done||c.lk){msg(c.lk||'Déjà acheté');return}
 if(money<c.p){msg('Pas assez d’argent');return}
 money-=c.p;PAID=c.p;
 const prevMt=SHP.mt;
 c.buy();
 if(PH=='shop'&&SHP.mt===prevMt)msg('Acheté !');
}
function tryBuyDecoObj(id){
 const def=DECO_MAP[id];if(!def)return;
 const inInv=(DECO.inv[id]||0)>0;
 if(inInv){
  const it={t:'D',id:def.id,c:0,r:0,w:def.w,h:def.h,block:def.block,free:def.free,paid:0};
  if(!firstSpot(it)){msg('Plus de place sur la grille');return}
  geo(it);HOLD={it,orig:null,new:true,cost:0,fromDeco:true,fromInv:true};DEL_CFM=0;PH='place';return;
 }
 if(def.free){msg('En salle · utilise Réorganiser');return}
 if(money<def.p){msg('Pas assez d’argent');return}
 const probe={t:'D',id:def.id,c:0,r:0,w:def.w,h:def.h,block:def.block,free:0,paid:def.p};
 if(!firstSpot(probe)){msg('Plus de place sur la grille');return}
 money-=def.p;geo(probe);HOLD={it:probe,orig:null,new:true,cost:def.p,fromDeco:true,fromInv:false};DEL_CFM=0;PH='place';
}
function pl(spec){const it=Object.assign({cu:null,cash:0,stink:0,cl:0,sk0:0},spec);firstSpot(it);geo(it);HOLD={it,orig:null,new:true,cost:PAID,fromDeco:false};DEL_CFM=0;PH='place'}
function commit(){
 const it=HOLD.it;if(!okPl(it))return;
 const fd=HOLD.fromDeco;
 if(HOLD.new){
  if(it.t=='T'){it.ci=TCOUNT++;TB.push(it)}
  else if(it.t=='K'){KT.push(it);OWN[it.r]=1}
  else if(it.t=='D'){
   DT.push(it);
   if(HOLD.fromInv)DECO.inv[it.id]=Math.max(0,(DECO.inv[it.id]||0)-1);
   if(it.free)DECO.touched[it.id]=1;
   saveDecoFromDT();
  }
 }else if(it.t=='D'){
  if(it.free)DECO.touched[it.id]=1;
  saveDecoFromDT();
 }
 geo(it);rebuild();GV++;const nw=HOLD.new;HOLD=null;DEL_CFM=0;refreshSpots();assignWaiterHomes();
 if(nw){PH='shop';if(fd)SHP.openDeco=1}
}
function cancel(){
 if(!HOLD)return;
 const nw=HOLD.new,fd=HOLD.fromDeco;
 if(nw){if(!HOLD.fromInv)money+=HOLD.cost}
 else{Object.assign(HOLD.it,HOLD.orig);geo(HOLD.it)}
 HOLD=null;DEL_CFM=0;rebuild();assignWaiterHomes();
 if(nw){PH='shop';if(fd)SHP.openDeco=1}
}
function tryDelete(){
 if(!HOLD||HOLD.new)return;
 const it=HOLD.it;
 if(it.t==='T'){
  if(TB.length<=1)return;
  if(!DEL_CFM){DEL_CFM=1;return}
  const ref=refundFor(it),idx=TB.indexOf(it);
  if(idx>=0)TB.splice(idx,1);
  money+=ref;HOLD=null;DEL_CFM=0;rebuild();GV++;refreshSpots();assignWaiterHomes();
 }else if(it.t==='D'){
  if(!DEL_CFM){DEL_CFM=1;return}
  const idx=DT.indexOf(it);if(idx>=0)DT.splice(idx,1);
  if(it.free){
   DECO.inv[it.id]=(DECO.inv[it.id]||0)+1;
   DECO.touched[it.id]=1;
  }else{
   money+=refundFor(it);
  }
  saveDecoFromDT();HOLD=null;DEL_CFM=0;rebuild();GV++;refreshSpots();assignWaiterHomes();
 }
}
function gridTap(p){
 if(p.y<GY0||p.y>=GY0+NR*CS||p.x<GX0||p.x>=GX0+NC*CS)return;
 const[c,r]=cellOf(p.x,p.y);
 if(!HOLD){
  let it=TB.concat(KT).find(q=>q.cells.some(z=>z[0]==c&&z[1]==r));
  if(!it)it=DT.filter(d=>d.block).find(q=>q.cells.some(z=>z[0]==c&&z[1]==r));
  if(!it){const rugs=DT.filter(d=>!d.block);for(let i=rugs.length-1;i>=0;i--){if(rugs[i].cells.some(z=>z[0]==c&&z[1]==r)){it=rugs[i];break}}}
  if(it){HOLD={it,orig:{c:it.c,r:it.r,side:it.side,a:it.a},new:false,fromDeco:SHP.openDeco};DEL_CFM=0}
  return;
 }
 DEL_CFM=0;const it=HOLD.it;
 if(it.t=='T'){it.c=c;it.r=r}
 else if(it.t=='D'){
  it.c=Math.max(0,Math.min(NC-it.w,c-Math.floor(it.w/2)));
  it.r=Math.max(0,Math.min(NR-it.h,r-Math.floor(it.h/2)));
 }else{
  const d=[['top',r],['bottom',NR-1-r],['right',NC-1-c]].sort((u,v)=>u[1]-v[1])[0][0];
  it.side=d;it.a=d=='right'?Math.max(1,Math.min(NR-1-it.L,r)):Math.max(1,Math.min(NC-it.L,c));
 }
 geo(it);
}

/* ---------- bulles d'info / tutoriels ---------- */
function openTuto(id,opt){
 if(TUTO_SEEN[id])return;
 J=null;
 TUTO.active=1;TUTO.id=id;TUTO.rows=null;TUTO.badge='';
 if(id==='intro'){
  TUTO.icon=OPT.chef?'👩‍🍳':'👨‍🍳';
  TUTO.title='Bienvenue en cuisine !';
  TUTO.accent='#2e9e5b';
  TUTO.btn='C’est parti !';
  TUTO.lines=[];
  TUTO.rows=[
   ['🕹️','Déplacement','glisse le doigt (ou flèches / ZQSD).'],
   ['🍔','Servir','passe au comptoir, puis à la table.'],
   ['💵','Encaisser','ramasse l’argent posé sur les tables.'],
   ['🧹','Nettoyer','reste 3 s près d’une table sale.'],
   ['⏱️','Objectif','tiens 60 s et atteins le nombre de plats !']
  ];
 }else if(id==='rush'){
  TUTO.icon='🔥';
  TUTO.title='Coup de feu !';
  TUTO.badge='2× plus de clients · 15 s';
  TUTO.accent='#e65100';
  TUTO.btn='Compris';
  TUTO.lines=[
   'Pendant 15 secondes, les clients arrivent deux fois plus vite !',
   'Priorise les clients pressés (⏱️) et garde tes comptoirs bien remplis.'
  ];
 }else if(id==='infl'){
  TUTO.icon='📸';
  TUTO.title='Influenceur !';
  TUTO.badge='❤️ +8 popularité';
  TUTO.accent='#d97706';
  TUTO.btn='Compris';
  TUTO.lines=[
   'Un influenceur parle de ton restaurant : tu gagnes +8 ❤️ de popularité.',
   'Plus ta popularité est élevée, plus les clients affluent (et tu débloques Pizza & Sushi) !'
  ];
 }else if(id==='down'){
  TUTO.icon='🔧';
  TUTO.title='Panne du comptoir !';
  TUTO.badge='Rester à côté · 2,5 s';
  TUTO.accent='#c0392b';
  TUTO.btn='Compris';
  TUTO.lines=[
   'Le comptoir principal ne produit plus de plats tant qu’il est en panne.',
   'Approche-toi et reste à côté pendant 2,5 s pour remplir la barre verte de réparation.'
  ];
 }else if(id==='insp'){
  const dirty=!!(opt&&opt.dirty);
  TUTO.icon='📋';
  TUTO.title='Inspection sanitaire !';
  TUTO.badge=dirty?'Table sale détectée · ❤️ −5':'Salle propre · ❤️ +5';
  TUTO.accent=dirty?'#c0392b':'#0284c7';
  TUTO.btn='Compris';
  TUTO.lines=[
   dirty?'L’inspecteur a repéré une table qui pue : tu perds −5 ❤️.':'L’inspecteur est ravi : aucune table sale, tu gagnes +5 ❤️ !',
   'Règle : +5 ❤️ si tout est propre, −5 ❤️ si une table pue (reste 3 s à côté pour nettoyer).'
  ];
 }
 syncMusic(false);
}
function dismissTuto(){
 if(!TUTO.active)return;
 const id=TUTO.id;
 if(id&&id in TUTO_SEEN){TUTO_SEEN[id]=1;saveTuto()}
 TUTO.active=0;TUTO.id='';J=null;
 syncMusic(true);
}

/* ---------- services & prestige ---------- */
function playFromHome(){
 SV.n=1;beginSv();
 unlockAudio();
 if(!TUTO.active)ban('Prends un plat au comptoir et sers le client assis',6);
}
function beginSv(){
 SV.t=60;SV.cw=0;PH='play';SHP.openDeco=0;sp=.3;EV.t=20;EV.k='';EV.e=0;TUTO.active=0;J=null;
 S={srv:0,tips:0,lost:0,earn:0,tc:0,n0:N,st:0,goal:goal(),bn:0,pay:0};
 C=[];TB.forEach(b=>{b.cu=null});P.st=[];KT.forEach(k=>{k.b=0;k.tm=0;k.down=0;k.rep=0});
 rebuild();const f=freeSpot();P.x=f[0];P.y=f[1];assignWaiterHomes();
 Wk.forEach(w=>{w.tg=null;w.clB=null;w.pk='';w.pw=[]});
 if(SV.n===1&&PR.n===0&&!TUTO_SEEN.intro)openTuto('intro');
 startMusic();
}
function startSv(){if(PH!='shop')return;SV.n++;beginSv()}
function endSv(noLog){
 vib([30,40,30]);S.goal=goal();
 S.st=(S.srv>=S.goal?1:0)+(S.lost==0?1:0)+(S.srv>0&&S.tc*2>=S.srv?1:0);
 S.bn=S.st*10*SV.n;money+=S.bn;N=Math.min(100,N+2*S.st);
 S.pay=8*Wk.length;money=Math.max(0,money-S.pay);
 if(!noLog)recordServiceLog();
 Wk.forEach(w=>{w.tg=null;w.clB=null});
 TUTO.active=0;PH='shop';SHP.tab='room';SHP.openDeco=0;SHP.t0=RT;HOLD=null;DEL_CFM=0;rebuild();refreshSpots();stopMusic();syncMusic(true);
}
function forceEndSv(){
 if(PH!=='play'&&PH!=='close')return;
 TB.forEach(b=>{b.cu=null;if(b.cash>0){money+=b.cash;b.cash=0}});
 C=[];OPT.open=0;OPT.log=0;
 endSv(true);
}
function evt(){
 EV.t=22+Math.random()*18;const r=Math.random();
 if(r<.35){EV.k='rush';EV.e=15;ban('Coup de feu ! Deux fois plus de clients');openTuto('rush')}
 else if(r<.55){N=Math.min(100,N+8);ban('Un influenceur parle de vous ! ❤️+8');openTuto('infl')}
 else if(r<.8){const k=KT[0];if(k){k.down=1;k.rep=0;playSFX('break');ban('Panne du comptoir ! Va le réparer');openTuto('down')}}
 else{const d=TB.some(b=>b.stink);N=Math.max(0,Math.min(100,N+(d?-5:5)));ban(d?'Inspection : une table pue ! ❤️-5':'Inspection réussie ! ❤️+5');openTuto('insp',{dirty:d})}
}
function resetRun(){for(const k in L)L[k]=0;N=40;served=0;CB=0;Wk=[];F=[];C=[];P.st=[];OWN[0]=1;OWN[1]=OWN[2]=0;PB[0]=PB[1]=PB[2]=0;initLayout()}
function doPrestige(){PR.n++;resetRun();money=100*PR.n;SV.n=1;OPT.open=0;TUTO.active=0;SHP.openDeco=0;SHP.tab='room';beginSv();ban('Nouveau restaurant : '+LV[Math.min(PR.n,2)]+' ! Gains +'+PR.n*25+' %',4)}
function presti(){if(!(PH=='shop'&&canPr()))return;doPrestige()}
function fullReset(){
 PR.n=0;DECO=freshDeco();saveDeco();TUTO_SEEN=freshTutoSeen();saveTuto();TUTO.active=0;
 resetRun();money=0;ACH.forEach(a=>a.d=0);
 for(const k in SEEN)delete SEEN[k];OPT.open=0;SHP.openDeco=0;SHP.tab='room';
 HOLD=null;DEL_CFM=0;SV.n=1;beginSv();ban('Prends un plat au comptoir et sers le client assis',6);
}

/* ---------- entrées ---------- */
const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/sc,y:(e.clientY-r.top)/sc}};
const ui=(x,y,w,h,fn)=>UI.push({x,y,w,h,fn});
cv.addEventListener('pointerdown',e=>{
 e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(err){}
 const p=pt(e);
 const u=UI.find(u=>p.x>=u.x&&p.x<=u.x+u.w&&p.y>=u.y&&p.y<=u.y+u.h);
 if(u){u.fn(p);syncMusic(true);unlockAudio();return}
 if(!OPT.open&&!TUTO.active&&(PH=='play'||PH=='close'))J={ox:p.x,oy:p.y,x:p.x,y:p.y};
 syncMusic(true);unlockAudio();
});
cv.addEventListener('pointermove',e=>{if(J){e.preventDefault();const p=pt(e);J.x=p.x;J.y=p.y}});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>J=null));
addEventListener('keydown',e=>{
 KY[e.key.toLowerCase()]=1;
 if(e.key=='Enter'||e.key==' '){
  if(TUTO.active&&!OPT.open)dismissTuto();
  else if(PH=='shop'&&!SHP.openDeco&&!OPT.open)startSv();
  else if(PH=='menu'&&!OPT.open)playFromHome();
 }
 syncMusic(true);unlockAudio();
});
addEventListener('keyup',e=>KY[e.key.toLowerCase()]=0);
function dir(){
 let dx=0,dy=0;
 if(J){const a=J.x-J.ox,b=J.y-J.oy,l=Math.hypot(a,b);if(l>5){const m=Math.min(l,40)/40;dx=a/l*m;dy=b/l*m}}
 const kx=(KY.arrowright||KY.d?1:0)-(KY.arrowleft||KY.a||KY.q?1:0),ky=(KY.arrowdown||KY.s?1:0)-(KY.arrowup||KY.w||KY.z?1:0);
 if(kx||ky){const l=Math.hypot(kx,ky);dx=kx/l;dy=ky/l}
 return[dx,dy];
}

/* ---------- déplacements ---------- */
function setFacing(o,a,b){const aa=Math.abs(a),ab=Math.abs(b);if(aa>ab*1.18)o.f=a<0?2:3;else if(ab>aa*1.18)o.f=b<0?1:0}
function mv(o,tx,ty,s,dt,sway){
 const a=tx-o.x,b=ty-o.y,l=Math.hypot(a,b);if(l<3.5*SC)return 1;
 const sp_=s*SC*(o.spMul||1),m=Math.min(l,sp_*dt);let nx=o.x+a/l*m,ny=o.y+b/l*m;
 if(sway&&l>24*SC&&o.swA){const sw=Math.sin(t*(o.swF||2.4)+(o.swPh||0))*(o.swA*SC)*Math.min(1,(l-24*SC)/(36*SC))*dt*1.6;const sx=nx+(-b/l)*sw,sy=ny+(a/l)*sw;if(!hitPad(sx,sy,9*SC)){nx=sx;ny=sy}}
 o.x=nx;o.y=ny;setFacing(o,a,b);o.mvg=t;o.ph=(o.ph||0)+dt*(o.walk?6:9)*(o.spMul||1);return 0;
}
function go(o,tx,ty,s,dt){
 const pad=9.5*SC;if(los(o.x,o.y,tx,ty,pad)){o.pw=[];return mv(o,tx,ty,s,dt,1)}
 const[a,b]=cellOf(o.x,o.y),[c,d]=cellOf(tx,ty),key=c+','+d+','+GV;
 if(o.pk!==key||!o.pw||!o.pw.length){
  o.pk=key;const p=(a==c&&b==d)?null:bfs(a,b,c,d,BLK);
  o.pw=p?p.slice(1).map((q,idx,arr)=>{let wx=cxn(q[0]),wy=cyn(q[1])+8*SC;if(idx<arr.length-1&&o.ox!=null){const jx=wx+o.ox*SC*.5,jy=wy+o.oy*SC*.5;if(!hitPad(jx,jy,10*SC)){wx=jx;wy=jy}}return[wx,wy]}):[];
 }
 let far=-1;for(let i=o.pw.length-1;i>=0;i--){if(los(o.x,o.y,o.pw[i][0],o.pw[i][1],pad)){far=i;break}}
 if(far>0)o.pw.splice(0,far);
 while(o.pw.length){const w=o.pw[0];if(mv(o,w[0],w[1],s,dt,1)){o.pw.shift();continue}return 0}
 return mv(o,tx,ty,s,dt,1);
}

/* ---------- logique ---------- */
function pick(){let r=Math.random()*100;for(let i=2;i>0;i--){const s=shr(i);if(r<s)return i;r-=s}return 0}
function ptype(){const r=Math.random();return r<.05&&served>=20?3:r<.15&&served>=12?2:r<.25&&served>=6?1:0}
function mk(){
 const g=TB.some(b=>b.k==4)&&served>=5&&Math.random()<.25,n=g?2+(Math.random()*3|0):1,os=[];for(let i=0;i<n;i++)os.push(pick());
 const dty=n==1&&Math.random()<DIRTY_P&&!C.some(q=>q.ty==4)&&!TB.some(b=>b.stink),y=dty?4:ptype(),T0=TY[y],m=1+.4*(n-1),sk=dty?'dirty':SKIN[Math.random()*6|0];
 if(y>0&&!SEEN[y]){SEEN[y]=1;ban(TD[y],5)}
 return initOrg({x:-20,y:cyn(DOOR)+20*SC,st:'q',pt:0,b:null,n,os,all:os.slice(),dn:[],ty:y,P:T0.P*m,T:T0.T*m,sk,walk:(sk=='old_m'||sk=='old_f'||dty)?1:0,f:3,bd:BD[y],pk:'',pw:[]});
}
const srv=c=>{c.cl=null;c.st='eat';c.tm=2.2;c.tip=c.pt<c.T;if(c.tip){c.cb=1+.25*Math.min(CB,8);CB++;vib(15);fl(c.x,c.y-80*SC,CB>1?'Combo x'+CB+' !':'Pourboire !')}else CB=0};
function dlv(c,d){const j=c.all.findIndex((x,q)=>x==d&&!c.dn[q]);if(j>=0)c.dn[j]=1;const i=c.os.indexOf(d);if(i>=0)c.os.splice(i,1);if(!c.os.length)srv(c)}
function releaseTarget(w){if(w.tg&&w.tg.cl===w)w.tg.cl=null;w.tg=null;w.pk=''}
const dishReady=d=>KT.some(k=>k.r===d&&!k.down&&k.b>0);
const urgency=c=>(c.P-c.pt)/(c.bad?1.5:1);
const clientActionable=(c,w)=>c.st==='wait'&&c.os.length>0&&(c.os.some(d=>w.st.includes(d))||(w.st.length<3&&c.os.some(d=>dishReady(d))));

function nearestTableWhere(pred,x,y){
 let best=null,bd=1e9,bpt=null;
 for(const b of TB){
  if(!pred(b))continue;
  const p=bestWaiterAcc(b,x,y),d=Math.hypot(p[0]-x,p[1]-y);
  if(d<bd){bd=d;best=b;bpt=p}
 }
 return best?{b:best,pt:bpt}:null;
}

function up(dt){
 if(PH!='play'&&PH!='close')return;
 t+=dt;P.tk-=dt;BN.t-=dt;
 const[dx,dy]=dir(),v=155*SC*spdN(L.spd)/100;
 if(dx||dy){
  setFacing(P,dx,dy);P.mvg=t;P.ph=(P.ph||0)+dt*7*(.85+.15*spdN(L.spd)/100);
  const pr=11*SC;let nx=resolvePlayer(P.x+dx*v*dt,P.y,pr).x;let np=resolvePlayer(nx,P.y+dy*v*dt,pr);P.x=np.x;P.y=np.y;
 }
 KT.forEach(k=>{
  k.pcd-=dt;const dd=dR(P.x,P.y,k.rect);
  if(k.down){if(dd<34*SC){k.rep+=dt;if(k.rep>2.5){k.down=0;k.rep=0;fl(P.x,P.y-60*SC,'Réparé !')}}else k.rep=0;return}
  k.tm+=dt;if(k.tm>fastN(L.fast,k.r)){k.tm=0;if(k.b<8)k.b++}
  if(P.tk<=0&&k.pcd<=0&&P.st.length<capN(L.cap)&&k.b>0&&dd<34*SC){k.b--;P.st.push(k.r);P.tk=.1;k.pcd=1}
 });
 if(P.tk<=0&&P.st.length&&dR(P.x,P.y,BIN.rect)<36*SC){P.st.pop();P.tk=.08;fl(BIN.x,BIN.y-30*SC,'🗑️')}
 TB.forEach(b=>{b._clean=0});
 TB.forEach(b=>{
  const c=b.cu,dd=dR(P.x,P.y,b.rect);
  if(c&&c.st=='wait'&&P.tk<=0&&dd<22*SC){const j=P.st.findIndex(q=>c.os.includes(q));if(j>=0){const d=P.st.splice(j,1)[0];P.tk=.12;dlv(c,d)}}
  if(b.cash>0&&dd<22*SC){const amt=b.cash;money+=amt;fl(b.x,b.y-30*SC,'+'+eur(amt)+' €');b.cash=0;playSFX(amt>40?'cash':'coin')}
  if(b.stink&&dd<22*SC){b._clean=1;b.cl+=dt;if(b.cl>=3){b.stink=0;b.cl=0;fl(b.x,b.y-30*SC,'Propre !')}}
 });
 sp-=dt;
 if(PH=='play'){SV.t-=dt;EV.t-=dt;if(SV.t<=0){PH='close';SV.cw=0;EV.k='';C.forEach(q=>{if(q.st=='q')q.st='out'});ban('Fin du service ! Termine et ramasse l’argent',4)}else{if(EV.e>0){EV.e-=dt;if(EV.e<=0)EV.k=''}if(EV.t<=0)evt()}}
 else if(PH=='close'&&!C.length){SV.cw+=dt;if(!TB.some(b=>b.cash>0))endSv(false);else if(SV.cw>15){TB.forEach(b=>{if(b.cash>0){money+=b.cash;b.cash=0}});endSv(false)}}
 if(sp<=0&&PH=='play'){sp=ivN()*(EV.k=='rush'?.5:1);if(C.filter(q=>q.st=='q').length<QMAX)C.push(mk())}
 const qs=C.filter(q=>q.st=='q');qs.forEach((q,i)=>{mv(q,cxn(0)+(q.ox||0)*.25*SC,cyn(Math.min(NR-2,1+i))+14*SC,110,dt,0);q.f=3});
 // Priorité aux tables 1 place pour les clients seuls ; fallback sur table 4 places libre
 for(const q of qs){
  let b=null;
  if(q.n>1)b=TB.find(b=>!b.cu&&!b.stink&&b.cash<=0&&b.k==4);
  else b=TB.find(b=>!b.cu&&!b.stink&&b.cash<=0&&b.k==1)||TB.find(b=>!b.cu&&!b.stink&&b.cash<=0&&b.k==4);
  if(b){q.b=b;b.cu=q;q.st='walk';q.pk='';break}
 }
 C.forEach(c=>{
  const b=c.b;
  if(c.st=='walk'){const p=bestAcc(b,c.x,c.y);if(go(c,p[0],p[1],110,dt)){c.st='wait';c.pt=0}}
  else if(c.st=='eat'){c.tm-=dt;if(c.tm<=0){const pr=c.all.reduce((s,d)=>s+REC[d].p,0)*TY[c.ty].m*(1+.25*PR.n)*(1+.15*(c.n-1)),tp=c.tip?pr*TY[c.ty].tr*c.cb:0;b.cash+=pr+tp;S.srv+=c.n;if(c.n>1)fl(b.x,b.y-60*SC,'Groupe +'+15*(c.n-1)+' %');S.earn+=pr+tp;S.tips+=tp;if(c.tip)S.tc++;if(c.ty==3&&c.tip){N=Math.min(100,N+8);fl(b.x,b.y-50*SC,'Critique ravi ❤️+8')}served+=c.n;if(c.ty==4){b.stink=1;b.cl=0;b.sk0=t}b.cu=null;c.cl=null;c.st='out';c.pk=''}}
  else if(c.st=='wait'){c.bad=TB.some(o=>o!==b&&o.stink&&t-o.sk0>10&&D(o,b)<170*SC);c.pt+=dt*(c.bad?1.5:1);if(c.pt>=c.P){const p=c.all.reduce((s,d)=>s+REC[d].p,0);if(c.ty==4){b.stink=1;b.cl=0;b.sk0=t}b.cu=null;c.cl=null;c.st='out';c.pk='';N=Math.max(0,N-(c.ty==3?8:2));CB=0;S.lost++;vib(80);playSFX('sad');money=Math.max(0,money-p);fl(b.x,b.y-30*SC,'-'+p+' € 😡')}}
  else if(c.st=='q'){c.pt+=dt;if(c.pt>=QPAT){const p=c.all.reduce((s,d)=>s+REC[d].p,0);c.st='out';c.pk='';N=Math.max(0,N-3);CB=0;S.lost++;playSFX('sad');money=Math.max(0,money-p);fl(c.x,c.y-30*SC,'-'+p+' € ❤️-3')}}
  else if(c.st=='out'&&go(c,-30,cyn(DOOR)+20*SC,120,dt))c.dead=1;
 });
 C=C.filter(c=>!c.dead);

 const wm=wspdN(L.wspd)/100;
 Wk.forEach(w=>{
  w.tk-=dt;
  // Rôle Manager / Chef de salle (un seul serveur : Wk[0])
  if(isMgr(w)){
   const finishingClean=w.clB&&w.clB.stink&&w.clB.cl>=1.5;
   if(isHeadW(w)&&!finishingClean){
    const cashT=nearestTableWhere(b=>b.cash>0,w.x,w.y);
    if(cashT){
     releaseTarget(w);w.clB=null;
     if(go(w,cashT.pt[0],cashT.pt[1],115*wm,dt)||Math.hypot(w.x-cashT.pt[0],w.y-cashT.pt[1])<16*SC){
      const amt=cashT.b.cash;money+=amt;fl(cashT.b.x,cashT.b.y-30*SC,'+'+eur(amt)+' €');cashT.b.cash=0;w.pk='';playSFX(amt>40?'cash':'coin');
     }
     return;
    }
   }
   const dirtyT=nearestTableWhere(b=>b.stink,w.x,w.y);
   if(dirtyT){
    releaseTarget(w);w.clB=dirtyT.b;
    if(go(w,dirtyT.pt[0],dirtyT.pt[1],115*wm,dt)||Math.hypot(w.x-dirtyT.pt[0],w.y-dirtyT.pt[1])<16*SC){
     dirtyT.b._clean=1;dirtyT.b.cl+=dt;
     if(dirtyT.b.cl>=3){dirtyT.b.stink=0;dirtyT.b.cl=0;w.clB=null;fl(dirtyT.b.x,dirtyT.b.y-30*SC,'Propre !')}
    }
    return;
   }
   w.clB=null;
  }

  if(w.tg&&!clientActionable(w.tg,w))releaseTarget(w);
  if(!w.tg){
   const ws=C.filter(q=>(!q.cl||q.cl===w)&&clientActionable(q,w)).sort((a,b)=>{const ah=a.os.some(d=>w.st.includes(d))?0:1,bh=b.os.some(d=>w.st.includes(d))?0:1;return ah!==bh?ah-bh:urgency(a)-urgency(b)});
   if(ws.length){w.tg=ws[0];w.tg.cl=w;w.pk=''}
  }
  const c=w.tg;
  if(c){
   const nd=c.os.find(d=>w.st.includes(d));
   if(nd!==undefined){
    const p=bestWaiterAcc(c.b,w.x,w.y);
    if((go(w,p[0],p[1],115*wm,dt)||Math.hypot(w.x-p[0],w.y-p[1])<14*SC)&&w.tk<=0){w.st.splice(w.st.indexOf(nd),1);w.tk=.2;dlv(c,nd);if(c.st!=='wait')releaseTarget(w)}
   }else if(w.st.length<3){
    let bk=null;for(const d of c.os){const cand=bestKitchen(d,w.x,w.y);if(cand&&(!bk||cand.dist<bk.dist))bk=cand}
    if(bk){if((go(w,bk.pt[0],bk.pt[1],115*wm,dt)||Math.hypot(w.x-bk.pt[0],w.y-bk.pt[1])<14*SC)&&w.tk<=0&&bk.k.b>0&&!bk.k.down){bk.k.b--;w.st.push(bk.k.r);w.tk=.2;w.pk=''}}
    else releaseTarget(w);
   }else releaseTarget(w);
  }else if(w.st.length>=3&&!C.some(q=>q.st==='wait'&&q.os.some(d=>w.st.includes(d)))){
   const bx=cxn(0),by=cyn(Math.max(0,NR-2))+8*SC;if(go(w,bx,by,95*wm,dt)||Math.hypot(w.x-bx,w.y-by)<16*SC){w.st.shift();w.tk=.25;fl(BIN.x,BIN.y-30*SC,'🗑️')}
  }else go(w,w.hx,w.hy,75*wm,dt);
 });
 TB.forEach(b=>{if(b.stink&&!b._clean)b.cl=0});

 const ag=[];C.forEach(c=>{if(c.st==='walk'||c.st==='out')ag.push(c)});Wk.forEach(w=>ag.push(w));
 const minD=22*SC;
 for(let i=0;i<ag.length;i++)for(let j=i+1;j<ag.length;j++){
  const a=ag[i],b=ag[j],dx_=a.x-b.x,dy_=a.y-b.y,d=Math.hypot(dx_,dy_);
  if(d>0.1&&d<minD){const push=(minD-d)*1.5*dt,ux=dx_/d*push,uy=dy_/d*push,ax=a.x+ux,ay=a.y+uy,bx=b.x-ux,by=b.y-uy;
   if(a.x>GX0+8*SC&&ax>GX0+8*SC&&ax<GX0+NC*CS-8*SC&&ay>GY0+8*SC&&ay<GY0+NR*CS-6*SC&&!hitPad(ax,ay,9*SC)){a.x=ax;a.y=ay}
   if(b.x>GX0+8*SC&&bx>GX0+8*SC&&bx<GX0+NC*CS-8*SC&&by>GY0+8*SC&&by<GY0+NR*CS-6*SC&&!hitPad(bx,by,9*SC)){b.x=bx;b.y=by}
  }
 }
 ACH.forEach(a=>{if(!a.d&&a.c()){a.d=1;money+=a.r;ban('🏆 '+a.n+' · +'+a.r+' €')}});
 F.forEach(f=>f.t+=dt);F=F.filter(f=>f.t<1);
}

/* ---------- rendu ---------- */
function drawK(k,al){
 const q=k.rect,c=kitchenColors(k.r),s=k.side,ft=fastN(L.fast,k.r),full=k.b>=8,hz=s!='right';
 X.save();if(al!=null)X.globalAlpha=al;
 const g=X.createLinearGradient(q.x,q.y,q.x+(hz?0:q.w),q.y+(hz?q.h:0));g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);
 rr(q.x+2*SC,q.y+2*SC,q.w-4*SC,q.h-4*SC,14*SC,g);
 const sx=s=='right'?q.x+14*SC:q.x+6*SC,sy=s=='top'?q.y+6*SC:s=='bottom'?q.y+14*SC:q.y+6*SC,sw=s=='right'?q.w-20*SC:q.w-12*SC,sh=s=='right'?q.h-12*SC:q.h-20*SC;
 rr(sx,sy,sw,sh,9*SC,c[2]);
 const ln=hz?sw:sh,pos=a=>hz?[sx+a,sy+sh/2]:[sx+sw/2,sy+a],p0=pos(16*SC);im(REC[k.r].k,p0[0],p0[1],26*SC);
 const st=Math.min(13*SC,Math.max(4*SC,(ln-60*SC)/8));for(let i=0;i<k.b;i++){const p=pos(44*SC+i*st);im(REC[k.r].k,p[0],p[1],15*SC)}
 const bx=s=='top'?[q.x+10*SC,q.y+q.h-11*SC,q.w-20*SC,6*SC]:s=='bottom'?[q.x+10*SC,q.y+5*SC,q.w-20*SC,6*SC]:[q.x+5*SC,q.y+10*SC,6*SC,q.h-20*SC],pr=full?1:Math.min(1,k.tm/ft);
 rr(bx[0],bx[1],bx[2],bx[3],3*SC,'rgba(0,0,0,.3)');
 if(hz)rr(bx[0],bx[1],Math.max(4*SC,bx[2]*pr),bx[3],3*SC,full?'#2ecc71':'#fff');else rr(bx[0],bx[1],bx[2],Math.max(4*SC,bx[3]*pr),3*SC,full?'#2ecc71':'#fff');
 if(k.down){
  const rep=k.rep>0;
  const pu=0.55+0.45*Math.sin(RT*(rep?10:6));
  rr(q.x+2*SC,q.y+2*SC,q.w-4*SC,q.h-4*SC,14*SC,'rgba(24,24,32,.72)');
  X.strokeStyle=rep?('rgba(46,204,113,'+(0.65+0.35*pu)+')'):('rgba(239,68,68,'+(0.6+0.4*pu)+')');
  X.lineWidth=rep?3:2.5;
  X.beginPath();X.roundRect(q.x+3*SC,q.y+3*SC,q.w-6*SC,q.h-6*SC,13*SC);X.stroke();
  X.restore();return;
 }
 X.restore();
 const lb=s=='top'?[q.x+q.w/2,q.y+q.h+9*SC]:s=='bottom'?[q.x+q.w/2,q.y-9*SC]:[q.x-17*SC,q.y+q.h/2];
 tx(full?'Plein':(ft-k.tm).toFixed(1)+' s',lb[0],lb[1],Math.max(8,10*SC));
}
function drawKDownHUD(k){
 const q=k.rect,hz=k.side!='right',rep=Math.max(0,k.rep||0);
 const cx0=q.x+q.w/2,cy0=q.y+q.h/2;
 if(rep<=0){
  const pu=1+0.05*Math.sin(RT*6);
  X.save();X.translate(cx0,cy0);X.scale(pu,pu);
  tx('PANNE',0,hz?-5*SC:-9*SC,Math.max(10,13*SC),'#dc2626');
  tx(hz?'🔧 Réparer':'🔧',0,hz?10*SC:8*SC,Math.max(9,10.5*SC),'#1f2937');
  X.restore();return;
 }
 const p=Math.min(1,rep/2.5);
 const barW=Math.max(70,hz?Math.min(116,q.w+6):76);
 const barH=12;
 const cardW=barW+12,cardH=34;
 const x0=Math.max(6,Math.min(400-cardW-6,cx0-cardW/2));
 const y0=Math.max(68,Math.min(634-cardH,cy0-cardH/2));
 rr(x0,y0,cardW,cardH,9,'rgba(15,23,42,.92)');
 X.strokeStyle='#2ecc71';X.lineWidth=1.8;
 X.beginPath();X.roundRect(x0,y0,cardW,cardH,9);X.stroke();
 wt('🔧 Réparation · '+Math.round(p*100)+' %',x0+cardW/2,y0+10,10.2);
 const bx=x0+6,by=y0+18;
 rr(bx,by,barW,barH,6,'#334155');
 const fw=Math.max(4,(barW-2)*p);
 rr(bx+1,by+1,fw,barH-2,5,'#2ecc71');
 rr(bx+2,by+2,Math.max(2,fw-2),3,2,'rgba(255,255,255,.32)');
}
function drawTableGroup(b){
 const g4=b.k==4,tw=(g4?120:62)*SC;
 const custom=DECO.uTable&&DECO.table.style!=='def';
 const c=b.cu,seated=c&&(c.st=='wait'||c.st=='eat');
 const ps=g4?[[0,14*SC],[0,-16*SC],[-28*SC,-1*SC],[28*SC,-1*SC]]:[[0,-15*SC]];
 const ss=g4?[[0,55*SC,1,1,0.62],[0,-8*SC,0,1,0.64],[-52*SC,8*SC,3,0,0],[52*SC,8*SC,2,0,0]]:[[0,39*SC,1,1,0.62]];
 if(!custom){
  im(tabKey(b),b.x,b.y,tw);
  if(seated){
   c.all.forEach((d,i)=>{if(c.dn[i])dish(d,b.x+ps[i][0],b.y+ps[i][1],(g4?30:36)*SC)});
   for(let i=0;i<c.n;i++){const s=ss[i];if(s[3])seat(c.sk,s[2],b.x+s[0],b.y+s[1],76*SC,s[4]);else{shd(b.x+s[0],b.y+s[1],11*SC);spr(c.sk,s[2],b.x+s[0],b.y+s[1],76*SC)}}
   im(g4?(b.ci%2?'t4r_c':'t4b_c'):(b.ci%2?'t1r_c':'t1b_c'),b.x,b.y,tw);
  }
 }else{
  drawStyledTableParts(g4,b.x,b.y,tw,SC,DECO.table.style,DECO.table.col,'northChair');
  if(seated&&g4&&c.n>=2){const s=ss[1];seat(c.sk,s[2],b.x+s[0],b.y+s[1],76*SC,s[4])}
  drawStyledTableParts(g4,b.x,b.y,tw,SC,DECO.table.style,DECO.table.col,'body');
  if(seated){
   c.all.forEach((d,i)=>{if(c.dn[i])dish(d,b.x+ps[i][0],b.y+ps[i][1],(g4?30:36)*SC)});
   if(g4){
    for(let i=2;i<c.n;i++){const s=ss[i];shd(b.x+s[0],b.y+s[1],11*SC);spr(c.sk,s[2],b.x+s[0],b.y+s[1],76*SC)}
   }
   const s0=ss[0];seat(c.sk,s0[2],b.x+s0[0],b.y+s0[1],76*SC,s0[4]);
   drawStyledTableParts(g4,b.x,b.y,tw,SC,DECO.table.style,DECO.table.col,'southBack');
  }
 }
 if(b.cash>0){const n=Math.min(5,Math.ceil(b.cash/5));for(let k=0;k<n;k++)im('money',b.x+(k%2?3:-3)*SC,b.y-(6+k*5)*SC,28*SC);tx(eur(b.cash)+' €',b.x,b.y-(22+n*5)*SC,Math.max(9,12*SC))}
 if(b.stink){
  for(let k=0;k<3;k++){const ph=(t*.7+k/3)%1;X.beginPath();X.arc(b.x+(-14+k*14+Math.sin(t*2+k)*4)*SC,b.y-(8+ph*36)*SC,(9+ph*6)*SC,0,7);X.fillStyle='rgba(125,190,60,'+(.5*(1-ph))+')';X.fill()}
  if(b.cl>0){rr(b.x-26*SC,b.y-52*SC,52*SC,7*SC,3*SC,'rgba(0,0,0,.3)');rr(b.x-26*SC,b.y-52*SC,52*SC*b.cl/3,7*SC,3*SC,'#2ecc71')}
 }
}
function drawWalkingC(c){
 for(let i=0;i<c.n;i++){const ox=(i-(c.n-1)/2)*20*SC;chr(c.sk,c,c.x+ox,c.y,76*SC,c.f)}
 if(c.bd&&c.st!='out')em(c.bd,c.x,c.y-86*SC,Math.max(11,18*SC));
 if(c.st=='q'){rr(c.x-16*SC,c.y-71*SC,32*SC,5*SC,2*SC,'rgba(0,0,0,.3)');rr(c.x-16*SC,c.y-71*SC,Math.max(3*SC,32*SC*(1-c.pt/QPAT)),5*SC,2*SC,c.pt<QPAT*.5?'#2ecc71':c.pt<QPAT*.8?'#f39c12':'#e74c3c')}
}
function drawWaiter(w){
 const mgr=isMgr(w),hd=isHeadW(w);
 if(mgr){
  X.save();X.strokeStyle=hd?'#f59e0b':'#0ea5e9';X.lineWidth=Math.max(1.5,2.5*SC);
  X.beginPath();X.ellipse(w.x,w.y,19*SC,Math.max(4,7*SC),0,0,7);X.stroke();X.restore();
 }
 chr(w.g?'wf':'wm',w,w.x,w.y,68*SC,w.f);
 if(mgr){
  const bx=w.x+16*SC,by=w.y-50*SC,br=Math.max(5.5,7.5*SC);
  X.beginPath();X.arc(bx,by,br,0,7);X.fillStyle=hd?'#f59e0b':'#0ea5e9';X.fill();
  X.lineWidth=1.5;X.strokeStyle='#fff';X.stroke();
  X.fillStyle='#fff';X.font='bold '+Math.max(7,Math.round(9.5*SC))+'px system-ui,sans-serif';
  X.textAlign='center';X.textBaseline='middle';X.fillText(hd?'C':'M',bx,by+.5);
 }
 w.st.forEach((q,i)=>dish(q,w.x,w.y-(76+i*9)*SC,22*SC));
}
function hint(){return TB.some(b=>b.stink)?(L.mgr>=1?'Table sale : ton manager s’en occupe':'Une table pue : reste à côté pour la nettoyer'):''}
function drawWorld(){
 const th=TH[Math.min(PR.n,2)];
 const g=X.createLinearGradient(0,0,0,GY0);g.addColorStop(0,'#252c48');g.addColorStop(1,'#39426a');X.fillStyle=g;X.fillRect(0,0,400,GY0);
 X.fillStyle=DECO.uFloor&&DECO.floor.mode!=='def'?(FLR_COL[DECO.floor.c2]||FLR_COL[3]).h:th[1];
 X.fillRect(0,66,400,574);
 for(let c=0;c<NC;c++)for(let r=0;r<NR;r++){
  drawFloorTile(c,r,GX0+c*CS,GY0+r*CS,CS,DECO.floor,th);
  if(c>0&&(r==0||r==NR-1||c==NC-1)){X.fillStyle='rgba(110,60,20,.14)';X.fillRect(GX0+c*CS,GY0+r*CS,CS,CS)}
 }
 X.fillStyle='#7a4b2c';X.fillRect(Math.max(0,GX0-4),GY0+DOOR*CS+10*SC,8*SC,CS-20*SC);
 DT.forEach(d=>{if(!d.block&&!(HOLD&&HOLD.it===d))drawDecoItem(d,false)});
 DT.forEach(d=>{if(d.block&&!(HOLD&&HOLD.it===d))drawDecoItem(d,true)});
 rr(BIN.rect.x+5*SC,BIN.rect.y+5*SC,CS-10*SC,CS-10*SC,12*SC,'#8a97a0');em('🗑️',BIN.x,BIN.y,Math.max(16,30*SC));
 KT.forEach(k=>{if(!(HOLD&&HOLD.it===k))drawK(k)});
 const ents=[];
 TB.forEach(b=>{if(!(HOLD&&HOLD.it===b))ents.push({y:b.y,fn:()=>drawTableGroup(b)})});
 DT.forEach(d=>{if(d.block&&!(HOLD&&HOLD.it===d))ents.push({y:d.rect.y+d.rect.h*0.72,fn:()=>drawDecoItem(d,false)})});
 C.forEach(c=>{if(c.st!='wait'&&c.st!='eat')ents.push({y:c.y,fn:()=>drawWalkingC(c)})});
 Wk.forEach(w=>ents.push({y:w.y,fn:()=>drawWaiter(w)}));
 ents.push({y:P.y,fn:()=>{chr(OPT.chef?'chefF':'chef',P,P.x,P.y,76*SC,P.f);P.st.forEach((q,i)=>dish(q,P.x+Math.sin(t*6+i*.7)*(1+i*.25)*SC,P.y-(86+i*9)*SC,28*SC))}});
 ents.sort((a,b)=>a.y-b.y);for(let i=0;i<ents.length;i++)ents[i].fn();
 C.forEach(c=>{
  if(c.st!='wait')return;
  const b=c.b,ws=Math.max(.72,SC),w=(14+c.os.length*20)*ws,bx=b.x,by=Math.max(68,b.y-(b.k==4?156:84)*SC),bh=26*ws;
  rr(bx-w/2,by,w,bh,10*ws,'#fff');c.os.forEach((d,i)=>dish(d,bx-w/2+(17+i*20)*ws,by+bh/2,19*ws));
  const f=Math.max(0,1-c.pt/c.P);rr(bx-w/2,by-8*ws,w,6*ws,3*ws,'rgba(0,0,0,.3)');rr(bx-w/2,by-8*ws,Math.max(4,w*f),6*ws,3*ws,c.pt<c.T?'#2ecc71':c.pt<c.P*.7?'#f39c12':'#e74c3c');
  if(c.bd)em(c.bd,bx-w/2-9*ws,by+bh/2,14*ws);if(c.ty>0)tx(TYN[c.ty],bx,by+bh+11*ws,Math.max(8,10*SC),'#7a3b00');if(c.bad)em('🤢',bx+w/2+10*ws,by+bh/2,14*ws);
 });
 KT.forEach(k=>{if(k.down&&!(HOLD&&HOLD.it===k))drawKDownHUD(k)});
 F.forEach(f=>{X.globalAlpha=1-f.t;tx(f.s,f.x,f.y-f.t*30*SC,Math.max(10,15*SC),'#1b7a43');X.globalAlpha=1});
}

function drawHud(){
 rr(6,7,116,34,17,'#2e9e5b');rr(126,7,116,34,17,'#e0a100');rr(246,7,86,34,17,'#3b6fd4');
 fitWt('💵 '+Math.floor(money)+' €',64,24,104,17,10,1);
 fitWt('❤️ '+Math.round(N)+(CB>1?' 🔥'+CB:''),184,24,104,CB>1?14:17,10,1);
 wt('🎒 '+P.st.length+'/'+capN(L.cap),289,24,14);
 const h=hint();
 if(BN.t>0||h){rr(8,41,384,17,8,BN.t>0?'rgba(255,87,34,.95)':'rgba(20,24,50,.85)');const txt=BN.t>0?BN.s:h;fitWt(PH=='play'?Math.ceil(Math.max(0,SV.t))+' s · '+txt:txt,200,49.5,372,11.5,8,1)}
 else wt(PH=='close'?'Dernières commandes… ramasse l’argent':'Service '+SV.n+' · '+Math.ceil(Math.max(0,SV.t))+' s · objectif '+S.srv+'/'+goal()+' plats',200,49.5,12);
 rr(0,59,400*Math.max(0,SV.t)/60,4,0,'#ff8a00');
 if(PH=='play'&&SV.t<=10){const n=Math.ceil(SV.t),pu=1+.12*Math.sin(RT*12);X.save();X.translate(200,66+574/2);X.scale(pu,pu);X.globalAlpha=.6;X.font='bold 150px system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillStyle='#fff';X.strokeStyle='#b3261e';X.lineWidth=9;X.strokeText(n,0,0);X.fillText(n,0,0);X.restore()}
}
function gear(){X.beginPath();X.arc(366,24,17,0,7);X.fillStyle='#3d4a5c';X.fill();em('⚙️',366,25,18);ui(344,4,46,40,()=>{OPT.open=1;OPT.log=0;logClrCfm=0})}

/* ---------- menu déco ---------- */
function drawDecoUnlockBar(flag,price,label,onBuy){
 if(flag){rr(30,458,340,36,18,'#2d6a4f');fitWt('✔ Débloqué — changements gratuits',200,476,320,12.5,9,1);return}
 const can=money>=price;
 rr(30,456,340,44,22,can?'#ff8a00':'#6b7280');
 fitWt('Débloquer « '+label+' » · '+price+' €',200,478,320,13.5,9.5,1);
 ui(30,456,340,44,()=>{if(money<price){msg('Pas assez d’argent');return}money-=price;onBuy();saveDeco();msg('Débloqué ! Changements gratuits')});
}
function drawDecoMenu(){
 UI=[];X.fillStyle='rgba(18,22,44,.97)';X.fillRect(0,0,400,640);
 wt('Menu Déco',185,26,20);
 rr(110,46,180,26,13,'#2e9e5b');wt('💵 '+Math.floor(money)+' €',200,59,14);
 const dTabs=[{id:'obj',n:'Objets'},{id:'floor',n:'Sol'},{id:'table',n:'Tables'},{id:'counter',n:'Comptoirs'}];
 dTabs.forEach((tb,i)=>{
  const x=16+i*93;rr(x,80,88,30,15,DECO_UI.tab===tb.id?'#ff8a00':'#3a4468');
  fitWt(tb.n,x+44,95,80,12.5,9,1);ui(x,80,88,30,()=>{DECO_UI.tab=tb.id});
 });

 if(DECO_UI.tab==='obj'){
  const pg=DECO_UI.page?1:0;
  const list=pg===0?DECO_ITEMS.slice(0,6):DECO_ITEMS.slice(6);
  list.forEach((d,i)=>{
   const x=18+(i%2)*184,y=124+Math.floor(i/2)*118,w=178,h=108;
   const stock=DECO.inv[d.id]||0;
   const canBuy=stock>0||(!d.free&&money>=d.p);
   const bg=stock>0?'#d8f3dc':canBuy?'#fff7e6':'#c9cfd8';
   rr(x,y,w,h,14,bg);
   rr(x+8,y+10,56,56,10,'rgba(255,255,255,.55)');
   const mh=d.w>d.h?Math.max(18,Math.round(44*d.h/d.w)):44;
   drawDecoArt(d.id,x+36,y+38,44,mh,0.85,false);
   fitLt(d.n,x+70,y+28,w-78,12.5,9,'#1f2d2a',1);
   fitLt(d.d,x+70,y+48,w-78,10.5,8.5,'#445',0);
   const txt=stock>0?'Placer (stock '+stock+')':(d.free?'En salle (offert)':d.p+' €');
   const tCol=stock>0?'#1b7a43':(d.free?'#556':(money>=d.p?'#c25e00':'#667'));
   fitLt(txt,x+12,y+h-18,w-24,13,9,tCol,1);
   ui(x,y,w,h,()=>tryBuyDecoObj(d.id));
  });
  if(pg===1)wt('Les objets placés se déplacent ou se rangent dans Réorganiser',200,382,11);
  rr(66,486,118,34,17,pg===0?'#475569':'#3b6fd4');wt('◀ Nouveaux',125,503,12);ui(66,486,118,34,()=>{DECO_UI.page=0});
  rr(216,486,118,34,17,pg===1?'#475569':'#3b6fd4');wt('Offerts ▶',275,503,12);ui(216,486,118,34,()=>{DECO_UI.page=1});
 }else if(DECO_UI.tab==='floor'){
  const px=24,py=124,pw=352,ph=84,ps=44;
  X.save();X.beginPath();X.roundRect(px,py,pw,ph,14);X.clip();
  const prevU=DECO.uFloor;DECO.uFloor=1;
  for(let r=0;r<2;r++)for(let c=0;c<8;c++)drawFloorTile(c,r,px+c*ps,py+r*ps,ps,DECO.floor,TH[Math.min(PR.n,2)]);
  DECO.uFloor=prevU;X.restore();
  X.strokeStyle='rgba(255,255,255,.45)';X.lineWidth=2;X.beginPath();X.roundRect(px,py,pw,ph,14);X.stroke();
  const al=DECO.uFloor?1:0.58;
  X.save();X.globalAlpha=al;
  FLOOR_STYLES.forEach((fs,i)=>{
   const x=20+i*92;rr(x,220,86,32,14,DECO.floor.mode===fs.id?'#ff8a00':'#3a4468');
   fitWt(fs.n,x+43,236,78,12,9,1);
   ui(x,220,86,32,()=>{if(!DECO.uFloor){msg('Débloque d’abord Couleur du sol');return}DECO.floor.mode=fs.id;if(fs.id==='wood'&&DECO.floor.c1===2&&DECO.floor.c2===3){DECO.floor.c1=9;DECO.floor.c2=8}saveDeco()});
  });
  const needT=DECO.floor.mode==='tile3'?3:DECO.floor.mode==='def'?0:2;
  if(needT>0){
   const tW=needT===3?112:170;
   for(let i=0;i<needT;i++){
    const tx_=20+i*(tW+12);rr(tx_,262,tW,28,12,DECO_UI.ft===i?'#3b6fd4':'#334155');
    wt('Ton '+(i+1),tx_+tW/2,276,12);
    ui(tx_,262,tW,28,()=>{if(!DECO.uFloor){msg('Débloque d’abord Couleur du sol');return}DECO_UI.ft=i});
   }
   const curKey=DECO_UI.ft>=needT?'c1':('c'+(DECO_UI.ft+1));
   FLR_COL.forEach((fc,i)=>{
    const x=20+(i%5)*73,y=302+Math.floor(i/5)*66;
    rr(x,y,66,56,12,fc.h);
    if(DECO.floor[curKey]===i){X.lineWidth=4;X.strokeStyle='#ff8a00';X.beginPath();X.roundRect(x,y,66,56,12);X.stroke()}
    tx(fc.n,x+33,y+44,9.5,'#1f2d2a');
    ui(x,y,66,56,()=>{if(!DECO.uFloor){msg('Débloque d’abord Couleur du sol');return}DECO.floor[curKey]=i;saveDeco()});
   });
  }else{
   wt('Le sol suit le thème du Prestige actuel',200,340,12.5);
   wt('Choisis 2 tons, 3 tons ou Parquet',200,362,11.5);
  }
  X.restore();
  drawDecoUnlockBar(DECO.uFloor,DECO_FLOOR_PRICE,'Couleur du sol',()=>{DECO.uFloor=1});
 }else if(DECO_UI.tab==='table'){
  rr(24,124,352,110,14,'rgba(255,255,255,.14)');
  if(DECO.table.style==='def'){
   im('t1b',118,179,60);im('t4r',268,179,92);
  }else{
   drawStyledTableParts(false,118,179,58,0.9,DECO.table.style,DECO.table.col,'body');
   drawStyledTableParts(true,268,179,92,0.78,DECO.table.style,DECO.table.col,'northChair');
   drawStyledTableParts(true,268,179,92,0.78,DECO.table.style,DECO.table.col,'body');
  }
  const al=DECO.uTable?1:0.58;
  X.save();X.globalAlpha=al;
  TABLE_STYLES.forEach((ts,i)=>{
   const x=16+i*75;rr(x,246,70,32,14,DECO.table.style===ts.id?'#ff8a00':'#3a4468');
   fitWt(ts.n,x+35,262,64,11.5,8.5,1);
   ui(x,246,70,32,()=>{if(!DECO.uTable){msg('Débloque d’abord Couleur des tables');return}DECO.table.style=ts.id;saveDeco()});
  });
  if(DECO.table.style==='def'){
   wt('Sprites d’origine actifs (bleu / rouge)',200,340,12.5);
   wt('Choisis Bois, Métal, Nappe ou Carreaux pour changer la couleur',200,362,10.5);
  }else{
   TBL_COL.forEach((tc,i)=>{
    const x=20+(i%5)*73,y=294+Math.floor(i/5)*68;
    rr(x,y,66,58,12,tc.h);
    if(DECO.table.col===i){X.lineWidth=4;X.strokeStyle='#ff8a00';X.beginPath();X.roundRect(x,y,66,58,12);X.stroke()}
    tx(tc.n,x+33,y+46,9,'#1f2d2a');
    ui(x,y,66,58,()=>{if(!DECO.uTable){msg('Débloque d’abord Couleur des tables');return}DECO.table.col=i;saveDeco()});
   });
  }
  X.restore();
  drawDecoUnlockBar(DECO.uTable,DECO_TABLE_PRICE,'Couleur des tables',()=>{DECO.uTable=1});
 }else if(DECO_UI.tab==='counter'){
  rr(24,124,352,92,14,'rgba(255,255,255,.12)');
  [0,1,2].forEach(r=>{
   const cx=42+r*112,cy=140,cw=92,ch=60;
   const v=DECO.counter[r];
   const pal=(v==='def'||v==null||!CTR_PAL[v])?KC[r]:CTR_PAL[v].c;
   const g=X.createLinearGradient(cx,cy,cx,cy+ch);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);
   rr(cx,cy,cw,ch,12,g);rr(cx+5,cy+5,cw-10,ch-16,8,pal[2]);
   im(REC[r].k,cx+cw/2,cy+ch/2-3,28);
  });
  const al=DECO.uCounter?1:0.58;
  X.save();X.globalAlpha=al;
  const tgts=[{id:'all',n:'Tous'},{id:0,n:'🍔 Burger'},{id:1,n:'🍕 Pizza'},{id:2,n:'🍣 Sushi'}];
  tgts.forEach((tg,i)=>{
   const x=16+i*93;rr(x,228,88,30,14,DECO_UI.ct===tg.id?'#3b6fd4':'#334155');
   fitWt(tg.n,x+44,243,80,11.5,8.5,1);
   ui(x,228,88,30,()=>{if(!DECO.uCounter){msg('Débloque d’abord Couleur des comptoirs');return}DECO_UI.ct=tg.id});
  });
  rr(20,266,360,28,14,'#475569');wt('Revenir aux couleurs par défaut',200,280,12);
  ui(20,266,360,28,()=>{
   if(!DECO.uCounter){msg('Débloque d’abord Couleur des comptoirs');return}
   if(DECO_UI.ct==='all')DECO.counter={0:'def',1:'def',2:'def'};
   else DECO.counter[DECO_UI.ct]='def';
   saveDeco();
  });
  CTR_PAL.forEach((cp,i)=>{
   const x=20+(i%5)*73,y=304+Math.floor(i/5)*68;
   const g=X.createLinearGradient(x,y,x,y+58);g.addColorStop(0,cp.c[0]);g.addColorStop(1,cp.c[1]);
   rr(x,y,66,58,12,g);rr(x+6,y+6,54,24,6,cp.c[2]);
   const sel=DECO_UI.ct==='all'?(DECO.counter[0]===i&&DECO.counter[1]===i&&DECO.counter[2]===i):(DECO.counter[DECO_UI.ct]===i);
   if(sel){X.lineWidth=4;X.strokeStyle='#ff8a00';X.beginPath();X.roundRect(x,y,66,58,12);X.stroke()}
   tx(cp.n,x+33,y+44,9.5,'#1f2d2a');
   ui(x,y,66,58,()=>{
    if(!DECO.uCounter){msg('Débloque d’abord Couleur des comptoirs');return}
    if(DECO_UI.ct==='all')DECO.counter={0:i,1:i,2:i};
    else DECO.counter[DECO_UI.ct]=i;
    saveDeco();
   });
  });
  X.restore();
  drawDecoUnlockBar(DECO.uCounter,DECO_CTR_PRICE,'Couleur des comptoirs',()=>{DECO.uCounter=1});
 }

 if(RT-SHP.mt<1.8&&SHP.msg){rr(50,534,300,26,13,'rgba(255,87,34,.95)');fitWt(SHP.msg,200,547,280,12,9,1)}
 rr(20,572,170,46,23,'#4a6fa5');wt('Réorganiser',105,595,14);ui(20,572,170,46,()=>{HOLD=null;DEL_CFM=0;PH='place'});
 rr(210,572,170,46,23,'#ff8a00');wt('Retour boutique',295,595,14);ui(210,572,170,46,()=>{SHP.openDeco=0});
}

function drawShop(){
 if(SHP.openDeco){drawDecoMenu();return}
 X.fillStyle='rgba(18,22,44,.96)';X.fillRect(0,0,400,640);const e=RT-SHP.t0;
 wt('Service '+SV.n+' terminé',190,34,20);
 for(let i=0;i<3;i++){const a=Math.max(0,Math.min(1,(e-.25-i*.3)/.25)),on=i<S.st;X.save();X.translate(125+i*75,86);const z=.4+.6*a+(a>0&&a<1?.25:0);X.scale(z,z);X.globalAlpha=on?a:.25*a;em('⭐',0,0,46);X.restore()}
 X.fillStyle='#7cfc9a';X.font='bold 30px system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillText('+'+Math.round(S.earn*Math.min(1,e/1.2))+' € gagnés',200,134);
 wt('Objectif '+S.goal+' plats : '+S.srv+(S.srv>=S.goal?' ✔':' ✘')+(S.bn?' · bonus +'+S.bn+' €':'')+(S.pay?' · salaires −'+S.pay+' €':''),200,160,12);
 rr(90,174,220,28,14,'#2e9e5b');wt('💵 '+Math.floor(money)+' €   ❤️ '+Math.round(N),200,188,15);
 const tabs=shopTabs();
 if(!tabs.some(tb=>tb.id===SHP.tab))SHP.tab='room';
 const gap=tabs.length===5?5:6,tw=(376-gap*(tabs.length-1))/tabs.length;
 tabs.forEach((tb,i)=>{
  const x=12+i*(tw+gap);rr(x,212,tw,30,15,SHP.tab===tb.id?'#ff8a00':'#3a4468');
  fitWt(tb.n,x+tw/2,227,tw-8,tabs.length===5?11.5:12.5,8.5,1);
  ui(x,212,tw,30,()=>{SHP.tab=tb.id});
 });
 cards(SHP.tab).forEach((c,i)=>{
  const x=20+(i%2)*182,y=250+Math.floor(i/2)*106,w=178,h=98;
  const can=c.act?true:(!c.done&&!c.lk&&money>=c.p);
  rr(x,y,w,h,14,c.done?'#2d6a4f':c.act?'#e0f2fe':can?'#fff7e6':'#c9cfd8');
  em(c.i,x+24,y+24,25);fitLt(c.n,x+45,y+21,w-52,13,9,c.done?'#fff':'#1f2d2a',1);
  wrap(c.d,26).slice(0,3).forEach((l,j)=>lt(l,x+10,y+43+j*12,10.8,c.done?'#cfe':'#445'));
  const foot=c.act?c.atxt:c.done?'✔ '+(c.dtxt||'Acheté'):c.lk?'🔒 '+c.lk:c.p+' €';
  const fCol=c.act?'#0369a1':c.done?'#fff':can?'#c25e00':'#556';
  fitLt(foot,x+10,y+h-12,w-20,13,8.5,fCol,1);
  ui(x,y,w,h,()=>tryBuy(c));
 });
 if(RT-SHP.mt<1.8&&SHP.msg){rr(55,457,290,21,10,'rgba(255,87,34,.95)');fitWt(SHP.msg,200,467.5,274,11.5,8.5,1)}
 rr(20,484,170,44,22,'#4a6fa5');wt('Réorganiser',105,506,14);ui(20,484,170,44,()=>{HOLD=null;DEL_CFM=0;PH='place'});
 rr(210,484,170,44,22,'#ff8a00');wt('Service suivant ▶',295,506,14);ui(210,484,170,44,startSv);
 if(canPr()){rr(20,538,360,38,19,'#8e44ad');wt('Rouvrir : +25 % de gains, '+100*(PR.n+1)+' € de départ',200,557,13);ui(20,538,360,38,presti)}
 else wt('Rouvrir plus grand : '+served+' / '+(60+30*PR.n)+' plats servis',200,557,12);
}
function drawPlace(){
 const hl=HOLD&&HOLD.it,k=hl&&hl.t=='K',d=hl&&hl.t=='D';
 X.strokeStyle='rgba(255,255,255,.4)';X.lineWidth=1;
 for(let c=0;c<NC;c++)for(let r=0;r<NR;r++){
  X.strokeRect(GX0+c*CS+.5,GY0+r*CS+.5,CS-1,CS-1);
  if(hl){
   let okZone=0;
   if(k)okZone=c>0&&(r==0||r==NR-1||c==NC-1);
   else if(d)okZone=!hl.block||((c>=1&&c<=NC-2&&r>=1&&r<=NR-2)||(c===0&&r===0));
   else okZone=c>=1&&c<=NC-2&&r>=1&&r<=NR-2;
   if(okZone){X.fillStyle='rgba(255,255,255,.14)';X.fillRect(GX0+c*CS,GY0+r*CS,CS,CS)}
  }
 }
 if(!hl){
  X.save();X.setLineDash([4,3]);X.strokeStyle='rgba(255,255,255,.65)';X.lineWidth=1.5;
  DT.forEach(it=>X.strokeRect(it.rect.x+2,it.rect.y+2,it.rect.w-4,it.rect.h-4));
  X.restore();
 }
 if(hl){
  const ok=okPl(hl);
  hl.cells.forEach(q=>{X.fillStyle=ok?'rgba(46,204,113,.5)':'rgba(231,76,60,.5)';X.fillRect(GX0+q[0]*CS,GY0+q[1]*CS,CS,CS)});
  if(hl.t=='T'){
   X.globalAlpha=.8;
   const tw=(hl.k==4?120:62)*SC;
   if(DECO.uTable&&DECO.table.style!=='def'){
    drawStyledTableParts(hl.k==4,hl.x,hl.y,tw,SC,DECO.table.style,DECO.table.col,'northChair');
    drawStyledTableParts(hl.k==4,hl.x,hl.y,tw,SC,DECO.table.style,DECO.table.col,'body');
   }else im(tabKey({k:hl.k,ci:hl.ci==null?TCOUNT:hl.ci}),hl.x,hl.y,tw);
   X.globalAlpha=1;
  }else if(hl.t=='D'){
   X.globalAlpha=.82;drawDecoItem(hl,false);X.globalAlpha=1;
  }else drawK(hl,.8);
 }
 X.fillStyle='rgba(20,24,50,.92)';X.fillRect(0,0,400,66);
 const lbl=hl?(HOLD.new?'Place : ':'Déplace : ')+(hl.t=='T'?(hl.k==4?'table 4 personnes':'table 1 personne'):hl.t=='D'?(DECO_MAP[hl.id]?DECO_MAP[hl.id].n:'déco'):'cuisine '+REC[hl.r].n.toLowerCase())+' (touche une case)':'Touche un objet ou une déco pour le déplacer';
 fitWt(lbl,172,15,326,12,9,1);
 if(hl){
  const ok=okPl(hl);
  if(!HOLD.new&&(hl.t==='T'||hl.t==='D')){
   rr(6,28,78,30,15,'#6b7787');wt('Annuler',45,43,11);ui(6,28,78,30,cancel);
   rr(88,28,106,30,15,ok?'#2e9e5b':'#a33');fitWt(ok?'Valider ✔':'Impossible',141,43,96,11.5,9,1);ui(88,28,106,30,()=>{if(ok)commit()});
   const lastT=hl.t==='T'&&TB.length<=1,ref=refundFor(hl);
   const delTxt=lastT?'Dernière table':(DEL_CFM?'Confirmer ?':(hl.t==='D'&&hl.free?'Ranger (stock)':'Suppr. +'+ref+' €'));
   const delCol=lastT?'#6b7280':(DEL_CFM?'#e11d48':(hl.t==='D'&&hl.free?'#3b6fd4':'#b91c1c'));
   rr(198,28,136,30,15,delCol);
   fitWt(delTxt,266,43,126,11.5,8.5,1);ui(198,28,136,30,tryDelete);
  }else{
   rr(6,28,132,30,15,'#6b7787');fitWt(HOLD.new?(HOLD.fromInv?'Annuler':'Annuler (remboursé)'):'Annuler',72,43,122,11,8.5,1);ui(6,28,132,30,cancel);
   rr(144,28,190,30,15,ok?'#2e9e5b':'#a33');fitWt(ok?'Valider ✔':'Emplacement impossible',239,43,180,12,9,1);ui(144,28,190,30,()=>{if(ok)commit()});
  }
 }else{rr(100,28,180,30,15,'#ff8a00');wt('Terminé',190,43,14);ui(100,28,180,30,()=>{DEL_CFM=0;PH='shop'})}
 ui(0,GY0,400,640-GY0,gridTap);
}
function drawLogs(){
 UI=[];X.fillStyle='rgba(10,14,30,.88)';X.fillRect(0,0,400,640);
 rr(20,30,360,580,22,'#fff7e6');tx('Suivi des parties ('+LOGS.length+')',200,56,18);
 rr(34,76,332,390,12,'#1f2937');
 const view=LOGS.slice(-18);
 if(!view.length)wt('Aucun service terminé pour l’instant.',200,260,12);
 else view.forEach((l,i)=>fitLt(l,42,92+i*20.5,316,9.5,6.5,'#e5e7eb',0));
 if(RT-logMsgT<2)tx(logMsg,200,484,12,'#1b7a43');
 rr(34,498,160,40,20,'#2e9e5b');wt('Copier',114,518,14);ui(34,498,160,40,copyLogs);
 rr(206,498,160,40,20,logClrCfm?'#e11d48':'#c0392b');wt(logClrCfm?'Confirmer ?':'Effacer',286,518,14);
 ui(206,498,160,40,()=>{if(!logClrCfm){logClrCfm=1;return}LOGS=[];saveLogs();logClrCfm=0;logMsg='Historique effacé';logMsgT=RT});
 rr(110,552,180,44,22,'#ff8a00');wt('Retour',200,574,15);ui(110,552,180,44,()=>{OPT.log=0;logClrCfm=0});
}
function drawMenu(){
 if(OPT.log){drawLogs();return}
 UI=[];X.fillStyle='rgba(10,14,30,.84)';X.fillRect(0,0,400,640);
 rr(24,26,352,588,22,'#fff7e6');tx('Options',200,52,20);tx('Personnage',200,78,13);
 [0,1].forEach(j=>{
  const x=90+j*120;rr(x,90,100,112,16,OPT.chef==j?'#ffe0b2':'#eee');
  if(OPT.chef==j){X.lineWidth=4;X.strokeStyle='#ff8a00';X.beginPath();X.roundRect(x,90,100,112,16);X.stroke()}
  spr(j?'chefF':'chef',0,x+50,196,84);ui(x,90,100,112,()=>{OPT.chef=j;try{localStorage.setItem('br_chef',j)}catch(e){}});
 });
 tx('Cuisinier',140,218,12);tx('Cuisinière',260,218,12);
 ['👑 VIP : 10 s de patience, pourboire 40 %','⏱️ Pressé : 7 s de patience, paie 1,6× plus','🧐 Critique : +8 ❤️ si vite servi, −8 si part','🤢 Sale : sa table pue après lui'].forEach((s,i)=>tx(s,200,242+i*19,10.8));
 rr(40,316,320,34,17,OPT.mute?'#64748b':'#2e9e5b');
 fitWt(OPT.mute?'🔇 Son : coupé':'🔊 Son : activé',200,333,290,13.5,10,1);
 ui(40,316,320,34,toggleMute);
 rr(40,356,320,34,17,'#3b6fd4');wt('Suivi des parties ('+LOGS.length+')',200,373,13);ui(40,356,320,34,()=>{OPT.log=1;logClrCfm=0});
 rr(40,396,320,32,16,OPT.dev?'#475569':'#64748b');
 wt(OPT.dev?'Masquer les options développeur':'Afficher les options développeur',200,412,12.5);
 ui(40,396,320,32,()=>{OPT.dev=!OPT.dev});
 if(OPT.dev){
  rr(40,436,154,32,16,'#c0392b');wt('Recommencer',117,452,12.5);ui(40,436,154,32,fullReset);
  rr(206,436,154,32,16,'#2e9e5b');wt('+100 €',283,452,12.5);ui(206,436,154,32,()=>{money+=100});
  const inSv=PH==='play'||PH==='close';
  rr(40,474,320,32,16,inSv?'#e67e22':'#94a3b8');
  wt(inSv?'Terminer service':'Terminer service (hors service)',200,490,12.5);
  ui(40,474,320,32,forceEndSv);
  rr(40,512,320,32,16,'#8e44ad');
  wt('Prestige +1 ('+LV[Math.min(PR.n+1,2)]+' '+GRIDS[Math.min(PR.n+1,2)][0]+'×'+GRIDS[Math.min(PR.n+1,2)][1]+')',200,528,12.5);
  ui(40,512,320,32,doPrestige);
 }
 rr(110,554,180,44,22,'#ff8a00');wt('Fermer',200,576,15);ui(110,554,180,44,()=>{OPT.open=0;OPT.log=0});
}
function drawHome(){
 X.fillStyle='rgba(14,19,36,.5)';X.fillRect(0,0,400,640);
 const cx=32,cy=108,cw=336,ch=426;
 rr(cx,cy+5,cw,ch,26,'rgba(0,0,0,.28)');
 rr(cx,cy,cw,ch,26,'rgba(255,247,230,.96)');
 X.strokeStyle='#ff8a00';X.lineWidth=3.5;
 X.beginPath();X.roundRect(cx,cy,cw,ch,26);X.stroke();
 rr(112,cy+18,176,24,12,'#2e9e5b');
 wt('Service express · 60 s',200,cy+30,11.5);
 // Titre centré optiquement : « Burger Rush » + badge « v3 »
 X.font='bold 33px system-ui,sans-serif';
 const tw=X.measureText('Burger Rush').width,bw=42,gap=8,tot=tw+gap+bw,sx=200-tot/2;
 X.textAlign='left';X.textBaseline='middle';
 X.lineWidth=4;X.strokeStyle='rgba(255,255,255,.9)';X.strokeText('Burger Rush',sx,cy+72);
 X.fillStyle='#1f2d2a';X.fillText('Burger Rush',sx,cy+72);
 rr(sx+tw+gap,cy+58,bw,26,11,'#ff8a00');
 wt('v3',sx+tw+gap+bw/2,cy+71.5,14);
 // Trio de plats
 [[130,cy+128,'pizza',44,24],[200,cy+122,'burger',54,28],[270,cy+128,'sushi',44,24]].forEach(d=>{
  X.beginPath();X.arc(d[0],d[1],d[4],0,7);X.fillStyle='rgba(255,224,178,.7)';X.fill();
  im(d[2],d[0],d[1],d[3]);
 });
 // Avatar actuel
 shd(200,cy+236,24);
 spr(OPT.chef?'chefF':'chef',0,200,cy+236,76);
 // Boutons principaux
 rr(66,cy+263,268,54,27,'#c25e00');
 rr(66,cy+260,268,54,27,'#ff8a00');
 wt('▶ Jouer',200,cy+287,20);
 ui(66,cy+260,268,57,playFromHome);
 rr(96,cy+333,208,42,21,'#263f78');
 rr(96,cy+331,208,42,21,'#3b6fd4');
 wt('⚙️ Options',200,cy+352,15);
 ui(96,cy+331,208,44,()=>{OPT.open=1;OPT.log=0;logClrCfm=0});
 X.font='10.8px system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillStyle='#64748b';
 X.fillText('Servir · Encaisser · Agrandir ton restaurant',200,cy+398);
}
function drawTuto(){
 UI=[];
 X.fillStyle='rgba(10,14,30,.64)';X.fillRect(0,0,400,640);
 const isIntro=TUTO.id==='intro';
 const cw=isIntro?356:344,cx=(400-cw)/2;
 const hdrH=52,padX=18,btnH=46;
 let bodyH=0;
 let lineBlocks=[];
 if(isIntro&&TUTO.rows){
  lineBlocks=TUTO.rows.map(rw=>{
   const full=rw[1]+' : '+rw[2];
   const ls=wrapPx(full,cw-padX*2-42,'bold 12.2px system-ui,sans-serif');
   return{icon:rw[0],label:rw[1],rest:rw[2],lines:ls};
  });
  bodyH=lineBlocks.reduce((s,b)=>s+Math.max(26,b.lines.length*17+8)+5,0)+2;
 }else{
  const bFont='13px system-ui,sans-serif';
  lineBlocks=TUTO.lines.map(str=>wrapPx(str,cw-padX*2,bFont));
  bodyH=(TUTO.badge?38:6)+lineBlocks.reduce((s,ls)=>s+ls.length*18+10,0);
 }
 const ch=hdrH+14+bodyH+28+btnH+16;
 const cy=Math.max(24,Math.round((640-ch)/2));
 rr(cx,cy+5,cw,ch,22,'rgba(0,0,0,.3)');
 rr(cx,cy,cw,ch,22,'#fff7e6');
 X.save();X.beginPath();X.roundRect(cx,cy,cw,ch,22);X.clip();
 X.fillStyle=TUTO.accent;X.fillRect(cx,cy,cw,hdrH);
 X.restore();
 em(TUTO.icon,cx+28,cy+hdrH/2+1,24);
 fitWt(TUTO.title,cx+cw/2+10,cy+hdrH/2,cw-68,18,12,1);
 X.strokeStyle=TUTO.accent;X.lineWidth=2.5;
 X.beginPath();X.roundRect(cx,cy,cw,ch,22);X.stroke();
 let y=cy+hdrH+14;
 if(isIntro&&TUTO.rows){
  lineBlocks.forEach(b=>{
   const rowH=Math.max(26,b.lines.length*17+8);
   rr(cx+12,y,cw-24,rowH,10,'rgba(255,224,178,.42)');
   em(b.icon,cx+29,y+rowH/2+1,16);
   b.lines.forEach((ln,i)=>{
    const ty=y+(rowH-(b.lines.length-1)*17)/2+i*17;
    if(i===0){
     const pref=b.label+' : ';
     if(ln.startsWith(pref)){
      X.font='bold 12.2px system-ui,sans-serif';X.textAlign='left';X.textBaseline='middle';X.fillStyle='#1f2d2a';
      X.fillText(pref,cx+46,ty);
      const pw=X.measureText(pref).width;
      X.font='12.2px system-ui,sans-serif';X.fillStyle='#334155';
      X.fillText(ln.slice(pref.length),cx+46+pw,ty);
      return;
     }
    }
    X.font='12.2px system-ui,sans-serif';X.textAlign='left';X.textBaseline='middle';X.fillStyle='#334155';
    X.fillText(ln,cx+46,ty);
   });
   y+=rowH+5;
  });
 }else{
  if(TUTO.badge){
   rr(cx+26,y,cw-52,28,14,TUTO.accent);
   fitWt(TUTO.badge,200,y+14,cw-68,13,9.5,1);
   y+=38;
  }
  lineBlocks.forEach(ls=>{
   ls.forEach(ln=>{
    X.font='13px system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillStyle='#1f2d2a';
    X.fillText(ln,200,y+7);
    y+=18;
   });
   y+=10;
  });
 }
 X.font='10.5px system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillStyle='#64748b';
 X.fillText('⏸ Jeu en pause',200,cy+ch-btnH-25);
 const bw=236,bx=200-bw/2,by=cy+ch-btnH-12;
 rr(bx,by+2,bw,btnH,23,'rgba(0,0,0,.18)');
 rr(bx,by,bw,btnH,23,isIntro?'#2e9e5b':TUTO.accent);
 wt(TUTO.btn,200,by+btnH/2,16.5);
 ui(bx,by,bw,btnH,dismissTuto);
}
function draw(){
 UI=[];drawWorld();
 if(PH=='menu')drawHome();else if(PH=='shop')drawShop();else if(PH=='place')drawPlace();else drawHud();
 if(PH!='menu')gear();
 if(J&&(PH=='play'||PH=='close')&&!TUTO.active&&!OPT.open){X.beginPath();X.arc(J.ox,J.oy,40,0,7);X.fillStyle='rgba(255,255,255,.3)';X.fill();const a=J.x-J.ox,b=J.y-J.oy,l=Math.max(1,Math.hypot(a,b)),m=Math.min(l,40);X.beginPath();X.arc(J.ox+a/l*m,J.oy+b/l*m,18,0,7);X.fillStyle='rgba(255,255,255,.7)';X.fill()}
 if(TUTO.active&&!OPT.open)drawTuto();
 if(OPT.open)drawMenu();
}

function showErr(e){fatalErr=String(e&&e.stack?e.stack:e);X.setTransform(1,0,0,1,0,0);X.fillStyle='#2b1010';X.fillRect(0,0,cv.width,cv.height);X.fillStyle='#ff8a80';X.font='bold 14px monospace';X.textAlign='left';X.textBaseline='top';fatalErr.split('\n').slice(0,12).forEach((l,i)=>X.fillText(l.slice(0,48),12,12+i*18))}
function loop(ts){try{if(fatalErr)return;let dt=Math.min(.25,(ts-last)/1000||0);last=ts;RT+=dt;while(dt>0){const s=Math.min(dt,1/60);if(!OPT.open&&!TUTO.active)up(s);dt-=s}syncMusic(false);draw();requestAnimationFrame(loop)}catch(e){showErr(e)}}
try{initLayout();const f=freeSpot();P.x=f[0];P.y=f[1];P.f=0;P.mvg=-9;PH='menu';draw();requestAnimationFrame(loop)}catch(e){showErr(e)}
