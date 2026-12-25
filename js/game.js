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
const REC=[{e:'🍔',k:'burger',n:'Burger',p:5},{e:'🍕',k:'pizza',n:'Pizza',p:7},{e:'🍣',k:'sushi',n:'Sushi',p:10}];
const RCP=[null,{n:60,p:500},{n:100,p:800}];
const BOOT_N=['Chaussures de course','Bottes de sept lieues','Sandales d’Hermès'];
const T1_PRICES=[15,40,90,160,250,350,450,550];
const T4_PRICES=[200,350,500,650];
const WAI_PRICES=[80,200,400,600,800,1000];
const QPAT=30,QMAX=5,PUBX=10,DIRTY_P=0.08;
const OWN=[1,0,0],PB=[0,0,0];
const L={spd:0,cap:0,wai:0,fast:0,promo:0};
const PR={n:0};
const LV=['Snack','Bistrot','Gastro'];
const GRIDS=[[7,10,56],[9,13,43],[11,15,35]];
const TH=[
 ['#9be7d4','#86dcc6','#ffb347','#e8782a'],
 ['#f2b96e','#e8a85a','#ef6c57','#c94a37'],
 ['#c9b8f5','#b6a2ec','#7e8ff0','#4f5fc9']
];
const OPT={open:0,chef:0,dev:0,log:0};
try{OPT.chef=+localStorage.getItem('br_chef')||0}catch(e){}
let LOGS=[];
try{const raw=localStorage.getItem(LOG_KEY);if(raw)LOGS=JSON.parse(raw)||[]}catch(e){LOGS=[]}
let logMsg='',logMsgT=-9,logClrCfm=0;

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
let C=[],Wk=[],F=[],TB=[],KT=[],BLK=[],UI=[];
let PH='play',TCOUNT=0,HOLD=null,DEL_CFM=0,GV=0,PAID=0,SPOT={};
let J=null,KY={};
let last=0,fatalErr=null;

const P={x:200,y:400,st:[],tk:0,f:0,ph:0,mvg:-9};
const SHP={tab:0,t0:0,msg:'',mt:-9};
const BN={s:'',t:0};
const EV={t:25,k:'',e:0};
const SV={n:1,t:60,cw:0};
let S={srv:0,tips:0,lost:0,earn:0,tc:0,n0:40,st:0,goal:20,bn:0,pay:0};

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
const obsRects=()=>TB.concat(KT).map(it=>it.rect).concat([BIN.rect]);

/* ---------- suivi des parties ---------- */
function saveLogs(){try{localStorage.setItem(LOG_KEY,JSON.stringify(LOGS))}catch(e){}}
function recordServiceLog(){
 const kStr=(OWN[0]?'B':'')+(OWN[1]?'P':'')+(OWN[2]?'S':'');
 const line='P'+PR.n+' S'+SV.n+' | '+S.srv+'/'+S.goal+'p | -'+S.lost+'c | +'+Math.round(S.earn)+'€ (pb:'+Math.round(S.tips)+' bn:'+S.bn+' sal:'+S.pay+') | ❤️'+Math.round(N)+' | T:'+TB.length+'(4:'+nT(4)+') C:'+kStr+' W:'+Wk.length+' | spd'+L.spd+' cap'+L.cap+' fst'+L.fast+' prm'+L.promo;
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

/* ---------- grille dynamique ---------- */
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

/* ---------- dessin ---------- */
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

/* ---------- grille & pathfinding ---------- */
function geo(it){
 if(it.t=='T'){
  const n=it.k==4?2:1;it.n=n;
  it.rect={x:GX0+it.c*CS,y:GY0+it.r*CS,w:n*CS,h:n*CS};
  it.x=it.rect.x+it.rect.w/2;it.y=it.rect.y+it.rect.h/2;
  it.cells=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)it.cells.push([it.c+i,it.r+j]);
  it.acc=[];for(let i=0;i<n;i++)it.acc.push([it.c+i,it.r+n]);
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
 TB.forEach(add);KT.forEach(add);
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
 if(it.t=='T'){if(it.c<1||it.r<1||it.c+it.n-1>NC-2||it.r+it.n-1>NR-2)return 0}
 else if(it.side=='right'){if(it.a<1||it.a+it.L-1>NR-2)return 0}
 else if(it.a<1||it.a+it.L-1>NC-1)return 0;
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
 if(it.t=='T'){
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

/* ---------- boutique ---------- */
const TR=[
 {k:'spd',tab:1,s:()=>BOOT_N[Math.min(L.spd,2)],i:'👟',max:3,c:[100,150,200],d:()=>L.spd>=3?'Vitesse max : '+spdN(L.spd)+' %':'Vitesse '+spdN(L.spd)+' % → '+spdN(L.spd+1)+' %'},
 {k:'cap',tab:1,s:'Gros bras',i:'💪',max:2,c:[50,120],d:()=>'Portage '+capN(L.cap)+' → '+capN(L.cap+1)+' plats'},
 {k:'wai',tab:1,s:()=>'Serveur ('+Wk.length+'/6)',i:'🤵',max:6,c:WAI_PRICES,d:()=>'Sert à ta place. Salaire : 8 € par service'},
 {k:'fast',tab:1,s:'Cuisine+',i:'🔥',max:4,c:[50,100,170,260],d:()=>'Plats −20 % de temps : burger '+fastN(L.fast,0).toFixed(1)+' s → '+fastN(L.fast+1,0).toFixed(1)+' s'},
 {rep:1,tab:2,fix:50,s:'Pub',i:'📣',d:()=>{const m=Math.min(100,N+PUBX);return'Popularité '+Math.round(N)+' → '+Math.round(m)+' : un client toutes les '+ivA(N).toFixed(1)+' s → '+ivA(m).toFixed(1)+' s'}},
 {k:'promo',tab:2,s:'Promo',i:'🏷️',max:5,c:[60,110,170,240,320],lock:()=>OWN[1]?'':'Dès la pizza',d:()=>{const q=OWN[2]?2:1;return REC[q].e+' : '+shr(q)+' % → '+Math.min(60,shr(q)+10)+' % des commandes'}}
];
function initOrg(o){o.spMul=.94+Math.random()*.12;o.ox=(Math.random()-.5)*8;o.oy=(Math.random()-.5)*8;o.swPh=Math.random()*Math.PI*2;o.swF=2+Math.random()*1.4;o.swA=1.6+Math.random()*2.2;return o}
function applyUp(r){
 if(r.k)L[r.k]++;
 if(r.rep)N=Math.min(100,N+PUBX);
 if(r.k==='wai'){Wk.push(initOrg({x:-20,y:cyn(DOOR)+20*SC,st:[],tk:0,tg:null,hx:cxn(1),hy:cyn(1)+8*SC,f:0,g:Wk.length%2,pk:'',pw:[]}));assignWaiterHomes()}
 if(r.k==='promo'){const q=OWN[2]?2:1;PB[q]=Math.min(PB[q]+10,40)}
}
function cards(tab){
 if(tab==0)return[
  {i:'🪑',n:'Table 1 personne',d:'Se pose sur 1 bloc',p:T1_PRICES[Math.min(7,Math.max(0,nT(1)-1))],lk:SPOT.t1?'':'Plus de place',buy:()=>pl({t:'T',k:1})},
  {i:'🍽️',n:'Table 4 personnes',d:'Se pose sur 4 blocs. Accueille les groupes, +15 % par convive',p:T4_PRICES[Math.min(3,nT(4))],lk:SPOT.t4?'':'Plus de place',buy:()=>pl({t:'T',k:4})},
  {i:'🍕',n:'Cuisine pizza',d:'Comptoir de 3 blocs. Plat à 7 €',p:RCP[1].p,done:OWN[1],dtxt:'Posée',lk:OWN[1]?'':N<RCP[1].n?'❤️ '+RCP[1].n+' requis':SPOT.k1?'':'Plus de place',buy:()=>pl({t:'K',r:1,L:3,b:0,tm:0,down:0,rep:0,pcd:0})},
  {i:'🍣',n:'Cuisine sushi',d:'Comptoir de 4 blocs. Plat à 10 €',p:RCP[2].p,done:OWN[2],dtxt:'Posée',lk:OWN[2]?'':!OWN[1]?'Pizza d’abord':N<RCP[2].n?'❤️ '+RCP[2].n+' requis':SPOT.k2?'':'Plus de place',buy:()=>pl({t:'K',r:2,L:4,b:0,tm:0,down:0,rep:0,pcd:0})}
 ];
 return TR.filter(r=>r.tab==tab).map(r=>{const mx=!r.rep&&L[r.k]>=r.max,nm=typeof r.s==='function'?r.s():r.s;return{i:r.i,n:nm,d:r.d(),p:mx?0:(r.rep?r.fix:r.c[L[r.k]]),done:mx,dtxt:'Niveau max',lk:mx?'':(r.lock?r.lock():''),buy:()=>applyUp(r)}});
}
function refundFor(it){
 if(!it||it.t!=='T')return 0;
 if(it.k===1)return Math.round(T1_PRICES[Math.min(7,Math.max(0,nT(1)-2))]*0.5);
 return Math.round(T4_PRICES[Math.min(3,Math.max(0,nT(4)-1))]*0.5);
}
function msg(s){SHP.msg=s;SHP.mt=RT}
function tryBuy(c){if(c.done||c.lk){msg(c.lk||'Déjà acheté');return}if(money<c.p){msg('Pas assez d’argent');return}money-=c.p;PAID=c.p;c.buy();if(PH=='shop')msg('Acheté !')}
function pl(spec){const it=Object.assign({cu:null,cash:0,stink:0,cl:0,sk0:0},spec);firstSpot(it);geo(it);HOLD={it,orig:null,new:true,cost:PAID};DEL_CFM=0;PH='place'}
function commit(){const it=HOLD.it;if(!okPl(it))return;if(HOLD.new){if(it.t=='T'){it.ci=TCOUNT++;TB.push(it)}else{KT.push(it);OWN[it.r]=1}}geo(it);rebuild();GV++;const nw=HOLD.new;HOLD=null;DEL_CFM=0;refreshSpots();assignWaiterHomes();if(nw)PH='shop'}
function cancel(){if(!HOLD)return;const nw=HOLD.new;if(nw)money+=HOLD.cost;else{Object.assign(HOLD.it,HOLD.orig);geo(HOLD.it)}HOLD=null;DEL_CFM=0;rebuild();assignWaiterHomes();if(nw)PH='shop'}
function tryDelete(){
 if(!HOLD||HOLD.new||HOLD.it.t!=='T'||TB.length<=1)return;
 if(!DEL_CFM){DEL_CFM=1;return}
 const ref=refundFor(HOLD.it),idx=TB.indexOf(HOLD.it);
 if(idx>=0)TB.splice(idx,1);
 money+=ref;HOLD=null;DEL_CFM=0;rebuild();GV++;refreshSpots();assignWaiterHomes();
}
function gridTap(p){
 if(p.y<GY0||p.y>=GY0+NR*CS||p.x<GX0||p.x>=GX0+NC*CS)return;
 const[c,r]=cellOf(p.x,p.y);
 if(!HOLD){const it=TB.concat(KT).find(q=>q.cells.some(z=>z[0]==c&&z[1]==r));if(it){HOLD={it,orig:{c:it.c,r:it.r,side:it.side,a:it.a},new:false};DEL_CFM=0}return}
 DEL_CFM=0;const it=HOLD.it;
 if(it.t=='T'){it.c=c;it.r=r}
 else{const d=[['top',r],['bottom',NR-1-r],['right',NC-1-c]].sort((u,v)=>u[1]-v[1])[0][0];it.side=d;it.a=d=='right'?Math.max(1,Math.min(NR-1-it.L,r)):Math.max(1,Math.min(NC-it.L,c))}
 geo(it);
}

/* ---------- services & prestige ---------- */
function beginSv(){
 SV.t=60;SV.cw=0;PH='play';sp=.3;EV.t=20;EV.k='';EV.e=0;
 S={srv:0,tips:0,lost:0,earn:0,tc:0,n0:N,st:0,goal:goal(),bn:0,pay:0};
 C=[];TB.forEach(b=>{b.cu=null});P.st=[];KT.forEach(k=>{k.b=0;k.tm=0;k.down=0});
 rebuild();const f=freeSpot();P.x=f[0];P.y=f[1];assignWaiterHomes();Wk.forEach(w=>{w.tg=null;w.pk='';w.pw=[]});
}
function startSv(){if(PH!='shop')return;SV.n++;beginSv()}
function endSv(){
 vib([30,40,30]);S.goal=goal();
 S.st=(S.srv>=S.goal?1:0)+(S.lost==0?1:0)+(S.srv>0&&S.tc*2>=S.srv?1:0);
 S.bn=S.st*10*SV.n;money+=S.bn;N=Math.min(100,N+2*S.st);
 S.pay=8*Wk.length;money=Math.max(0,money-S.pay);
 recordServiceLog();
 PH='shop';SHP.tab=0;SHP.t0=RT;HOLD=null;DEL_CFM=0;rebuild();refreshSpots();
}
function evt(){
 EV.t=22+Math.random()*18;const r=Math.random();
 if(r<.35){EV.k='rush';EV.e=15;ban('Coup de feu ! Deux fois plus de clients')}
 else if(r<.55){N=Math.min(100,N+8);ban('Un influenceur parle de vous ! ❤️+8')}
 else if(r<.8){const k=KT[0];if(k){k.down=1;k.rep=0;ban('Panne du comptoir ! Va le réparer')}}
 else{const d=TB.some(b=>b.stink);N=Math.max(0,Math.min(100,N+(d?-5:5)));ban(d?'Inspection : une table pue ! ❤️-5':'Inspection réussie ! ❤️+5')}
}
function resetRun(){for(const k in L)L[k]=0;N=40;served=0;CB=0;Wk=[];F=[];C=[];P.st=[];OWN[0]=1;OWN[1]=OWN[2]=0;PB[0]=PB[1]=PB[2]=0;initLayout()}
function doPrestige(){PR.n++;resetRun();money=100*PR.n;SV.n=1;OPT.open=0;beginSv();ban('Nouveau restaurant : '+LV[Math.min(PR.n,2)]+' ! Gains +'+PR.n*25+' %',4)}
function presti(){if(!(PH=='shop'&&canPr()))return;doPrestige()}
function fullReset(){PR.n=0;resetRun();money=0;ACH.forEach(a=>a.d=0);for(const k in SEEN)delete SEEN[k];OPT.open=0;HOLD=null;DEL_CFM=0;SV.n=1;beginSv();ban('Prends un plat au comptoir et sers le client assis',6)}

/* ---------- entrées ---------- */
const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/sc,y:(e.clientY-r.top)/sc}};
const ui=(x,y,w,h,fn)=>UI.push({x,y,w,h,fn});
cv.addEventListener('pointerdown',e=>{
 e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(err){}
 const p=pt(e);
 const u=UI.find(u=>p.x>=u.x&&p.x<=u.x+u.w&&p.y>=u.y&&p.y<=u.y+u.h);
 if(u){u.fn(p);return}
 if(!OPT.open&&(PH=='play'||PH=='close'))J={ox:p.x,oy:p.y,x:p.x,y:p.y};
});
cv.addEventListener('pointermove',e=>{if(J){e.preventDefault();const p=pt(e);J.x=p.x;J.y=p.y}});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>J=null));
addEventListener('keydown',e=>{KY[e.key.toLowerCase()]=1;if(PH=='shop'&&(e.key=='Enter'||e.key==' '))startSv()});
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
  if(k.down){if(dd<34*SC){k.rep+=dt;if(k.rep>2.5){k.down=0;fl(P.x,P.y-60*SC,'Réparé !')}}else k.rep=0;return}
  k.tm+=dt;if(k.tm>fastN(L.fast,k.r)){k.tm=0;if(k.b<8)k.b++}
  if(P.tk<=0&&k.pcd<=0&&P.st.length<capN(L.cap)&&k.b>0&&dd<34*SC){k.b--;P.st.push(k.r);P.tk=.1;k.pcd=1}
 });
 if(P.tk<=0&&P.st.length&&dR(P.x,P.y,BIN.rect)<36*SC){P.st.pop();P.tk=.08;fl(BIN.x,BIN.y-30*SC,'🗑️')}
 TB.forEach(b=>{
  const c=b.cu,dd=dR(P.x,P.y,b.rect);
  if(c&&c.st=='wait'&&P.tk<=0&&dd<22*SC){const j=P.st.findIndex(q=>c.os.includes(q));if(j>=0){const d=P.st.splice(j,1)[0];P.tk=.12;dlv(c,d)}}
  if(b.cash>0&&dd<22*SC){money+=b.cash;fl(b.x,b.y-30*SC,'+'+eur(b.cash)+' €');b.cash=0}
  if(b.stink){if(dd<22*SC){b.cl+=dt;if(b.cl>=3){b.stink=0;b.cl=0;fl(b.x,b.y-30*SC,'Propre !')}}else b.cl=0}
 });
 sp-=dt;
 if(PH=='play'){SV.t-=dt;EV.t-=dt;if(EV.t<=0)evt();if(EV.e>0){EV.e-=dt;if(EV.e<=0)EV.k=''}if(SV.t<=0){PH='close';SV.cw=0;EV.k='';C.forEach(q=>{if(q.st=='q')q.st='out'});ban('Fin du service ! Termine et ramasse l’argent',4)}}
 else if(PH=='close'&&!C.length){SV.cw+=dt;if(!TB.some(b=>b.cash>0))endSv();else if(SV.cw>15){TB.forEach(b=>{if(b.cash>0){money+=b.cash;b.cash=0}});endSv()}}
 if(sp<=0&&PH=='play'){sp=ivN()*(EV.k=='rush'?.5:1);if(C.filter(q=>q.st=='q').length<QMAX)C.push(mk())}
 const qs=C.filter(q=>q.st=='q');qs.forEach((q,i)=>{mv(q,cxn(0)+(q.ox||0)*.25*SC,cyn(Math.min(NR-2,1+i))+14*SC,110,dt,0);q.f=3});
 for(const q of qs){const b=TB.find(b=>!b.cu&&!b.stink&&b.cash<=0&&b.k==(q.n>1?4:1));if(b){q.b=b;b.cu=q;q.st='walk';q.pk='';break}}
 C.forEach(c=>{
  const b=c.b;
  if(c.st=='walk'){const p=bestAcc(b,c.x,c.y);if(go(c,p[0],p[1],110,dt)){c.st='wait';c.pt=0}}
  else if(c.st=='eat'){c.tm-=dt;if(c.tm<=0){const pr=c.all.reduce((s,d)=>s+REC[d].p,0)*TY[c.ty].m*(1+.25*PR.n)*(1+.15*(c.n-1)),tp=c.tip?pr*TY[c.ty].tr*c.cb:0;b.cash+=pr+tp;S.srv+=c.n;if(c.n>1)fl(b.x,b.y-60*SC,'Groupe +'+15*(c.n-1)+' %');S.earn+=pr+tp;S.tips+=tp;if(c.tip)S.tc++;if(c.ty==3&&c.tip){N=Math.min(100,N+8);fl(b.x,b.y-50*SC,'Critique ravi ❤️+8')}served+=c.n;if(c.ty==4){b.stink=1;b.cl=0;b.sk0=t}b.cu=null;c.cl=null;c.st='out';c.pk=''}}
  else if(c.st=='wait'){c.bad=TB.some(o=>o!==b&&o.stink&&t-o.sk0>10&&D(o,b)<170*SC);c.pt+=dt*(c.bad?1.5:1);if(c.pt>=c.P){const p=c.all.reduce((s,d)=>s+REC[d].p,0);if(c.ty==4){b.stink=1;b.cl=0;b.sk0=t}b.cu=null;c.cl=null;c.st='out';c.pk='';N=Math.max(0,N-(c.ty==3?8:2));CB=0;S.lost++;vib(80);money=Math.max(0,money-p);fl(b.x,b.y-30*SC,'-'+p+' € 😡')}}
  else if(c.st=='q'){c.pt+=dt;if(c.pt>=QPAT){const p=c.all.reduce((s,d)=>s+REC[d].p,0);c.st='out';c.pk='';N=Math.max(0,N-3);CB=0;S.lost++;money=Math.max(0,money-p);fl(c.x,c.y-30*SC,'-'+p+' € ❤️-3')}}
  else if(c.st=='out'&&go(c,-30,cyn(DOOR)+20*SC,120,dt))c.dead=1;
 });
 C=C.filter(c=>!c.dead);

 Wk.forEach(w=>{
  w.tk-=dt;if(w.tg&&!clientActionable(w.tg,w))releaseTarget(w);
  if(!w.tg){
   const ws=C.filter(q=>(!q.cl||q.cl===w)&&clientActionable(q,w)).sort((a,b)=>{const ah=a.os.some(d=>w.st.includes(d))?0:1,bh=b.os.some(d=>w.st.includes(d))?0:1;return ah!==bh?ah-bh:urgency(a)-urgency(b)});
   if(ws.length){w.tg=ws[0];w.tg.cl=w;w.pk=''}
  }
  const c=w.tg;
  if(c){
   const nd=c.os.find(d=>w.st.includes(d));
   if(nd!==undefined){
    const p=bestWaiterAcc(c.b,w.x,w.y);
    if((go(w,p[0],p[1],115,dt)||Math.hypot(w.x-p[0],w.y-p[1])<14*SC)&&w.tk<=0){w.st.splice(w.st.indexOf(nd),1);w.tk=.2;dlv(c,nd);if(c.st!=='wait')releaseTarget(w)}
   }else if(w.st.length<3){
    let bk=null;for(const d of c.os){const cand=bestKitchen(d,w.x,w.y);if(cand&&(!bk||cand.dist<bk.dist))bk=cand}
    if(bk){if((go(w,bk.pt[0],bk.pt[1],115,dt)||Math.hypot(w.x-bk.pt[0],w.y-bk.pt[1])<14*SC)&&w.tk<=0&&bk.k.b>0&&!bk.k.down){bk.k.b--;w.st.push(bk.k.r);w.tk=.2;w.pk=''}}
    else releaseTarget(w);
   }else releaseTarget(w);
  }else if(w.st.length>=3&&!C.some(q=>q.st==='wait'&&q.os.some(d=>w.st.includes(d)))){
   const bx=cxn(0),by=cyn(Math.max(0,NR-2))+8*SC;if(go(w,bx,by,95,dt)||Math.hypot(w.x-bx,w.y-by)<16*SC){w.st.shift();w.tk=.25;fl(BIN.x,BIN.y-30*SC,'🗑️')}
  }else go(w,w.hx,w.hy,75,dt);
 });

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
function plant(x,y){shd(x,y+10*SC,14*SC);rr(x-9*SC,y-4*SC,18*SC,15*SC,Math.max(2,6*SC),'#c9733a');rr(x-9*SC,y-4*SC,18*SC,5*SC,Math.max(1,3*SC),'#e08a4c');[[0,-18,11],[-9,-11,8],[9,-11,8]].forEach(a=>{X.beginPath();X.arc(x+a[0]*SC,y+a[1]*SC,a[2]*SC,0,7);X.fillStyle='#34b36b';X.fill()})}
function rug(x,y,w,h,c){rr(x-w/2,y-h/2,w,h,24*SC,c);rr(x-w/2+9*SC,y-h/2+9*SC,w-18*SC,h-18*SC,16*SC,'rgba(255,255,255,.25)')}
function decor(lv){plant(cxn(0),cyn(0)+8*SC);const mx=GX0+NC*CS/2,my=GY0+NR*CS/2;if(lv>=1)rug(mx,my,172*SC,170*SC,'rgba(255,255,255,.3)');if(lv>=2)rr(GX0,cyn(DOOR)-18*SC,200*SC,36*SC,10*SC,'rgba(150,40,90,.32)')}
function drawK(k,al){
 const q=k.rect,c=KC[k.r],s=k.side,ft=fastN(L.fast,k.r),full=k.b>=8,hz=s!='right';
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
 if(k.down){rr(q.x+2*SC,q.y+2*SC,q.w-4*SC,q.h-4*SC,14*SC,'rgba(40,40,40,.65)');X.restore();tx('PANNE',q.x+q.w/2,q.y+q.h/2,Math.max(9,13*SC),'#c0392b');return}
 X.restore();
 const lb=s=='top'?[q.x+q.w/2,q.y+q.h+9*SC]:s=='bottom'?[q.x+q.w/2,q.y-9*SC]:[q.x-17*SC,q.y+q.h/2];
 tx(full?'Plein':(ft-k.tm).toFixed(1)+' s',lb[0],lb[1],Math.max(8,10*SC));
}
function drawTableGroup(b){
 im(tabKey(b),b.x,b.y,(b.k==4?120:62)*SC);
 if(b.cash>0){const n=Math.min(5,Math.ceil(b.cash/5));for(let k=0;k<n;k++)im('money',b.x+(k%2?3:-3)*SC,b.y-(6+k*5)*SC,28*SC);tx(eur(b.cash)+' €',b.x,b.y-(22+n*5)*SC,Math.max(9,12*SC))}
 const c=b.cu;
 if(c&&(c.st=='wait'||c.st=='eat')){
  const g4=b.k==4,ps=g4?[[0,14*SC],[0,-16*SC],[-28*SC,-1*SC],[28*SC,-1*SC]]:[[0,-15*SC]];
  c.all.forEach((d,i)=>{if(c.dn[i])dish(d,b.x+ps[i][0],b.y+ps[i][1],(g4?30:36)*SC)});
  const ss=g4?[[0,84*SC,1,1],[0,6*SC,0,1],[-58*SC,12*SC,3,0],[58*SC,12*SC,2,0]]:[[0,68*SC,1,1]];
  for(let i=0;i<c.n;i++){const s=ss[i];if(s[3])seat(c.sk,s[2],b.x+s[0],b.y+s[1],104*SC,.55);else{shd(b.x+s[0],b.y+s[1],14*SC);spr(c.sk,s[2],b.x+s[0],b.y+s[1],104*SC)}}
  im(g4?(b.ci%2?'t4r_c':'t4b_c'):(b.ci%2?'t1r_c':'t1b_c'),b.x,b.y,(g4?120:62)*SC);
 }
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
function hint(){return TB.some(b=>b.stink)?'Une table pue : reste à côté pour la nettoyer':''}
function drawWorld(){
 const th=TH[Math.min(PR.n,2)];
 const g=X.createLinearGradient(0,0,0,GY0);g.addColorStop(0,'#252c48');g.addColorStop(1,'#39426a');X.fillStyle=g;X.fillRect(0,0,400,GY0);
 X.fillStyle=th[1];X.fillRect(0,66,400,574);
 for(let c=0;c<NC;c++)for(let r=0;r<NR;r++){X.fillStyle=(c+r)%2?th[0]:th[1];X.fillRect(GX0+c*CS,GY0+r*CS,CS,CS);if(c>0&&(r==0||r==NR-1||c==NC-1)){X.fillStyle='rgba(110,60,20,.14)';X.fillRect(GX0+c*CS,GY0+r*CS,CS,CS)}}
 X.fillStyle='#7a4b2c';X.fillRect(Math.max(0,GX0-4),GY0+DOOR*CS+10*SC,8*SC,CS-20*SC);
 decor(Math.min(PR.n,2));
 rr(BIN.rect.x+5*SC,BIN.rect.y+5*SC,CS-10*SC,CS-10*SC,12*SC,'#8a97a0');em('🗑️',BIN.x,BIN.y,Math.max(16,30*SC));
 KT.forEach(k=>{if(!(HOLD&&HOLD.it===k))drawK(k)});
 const ents=[];
 TB.forEach(b=>{if(!(HOLD&&HOLD.it===b))ents.push({y:b.y,fn:()=>drawTableGroup(b)})});
 C.forEach(c=>{if(c.st!='wait'&&c.st!='eat')ents.push({y:c.y,fn:()=>drawWalkingC(c)})});
 Wk.forEach(w=>ents.push({y:w.y,fn:()=>{chr(w.g?'wf':'wm',w,w.x,w.y,68*SC,w.f);w.st.forEach((q,i)=>dish(q,w.x,w.y-(76+i*9)*SC,22*SC))}}));
 ents.push({y:P.y,fn:()=>{chr(OPT.chef?'chefF':'chef',P,P.x,P.y,76*SC,P.f);P.st.forEach((q,i)=>dish(q,P.x+Math.sin(t*6+i*.7)*(1+i*.25)*SC,P.y-(86+i*9)*SC,28*SC))}});
 ents.sort((a,b)=>a.y-b.y);for(let i=0;i<ents.length;i++)ents[i].fn();
 C.forEach(c=>{
  if(c.st!='wait')return;
  const b=c.b,ws=Math.max(.72,SC),w=(14+c.os.length*20)*ws,bx=b.x,by=Math.max(68,b.y-(b.k==4?156:84)*SC),bh=26*ws;
  rr(bx-w/2,by,w,bh,10*ws,'#fff');c.os.forEach((d,i)=>dish(d,bx-w/2+(17+i*20)*ws,by+bh/2,19*ws));
  const f=Math.max(0,1-c.pt/c.P);rr(bx-w/2,by-8*ws,w,6*ws,3*ws,'rgba(0,0,0,.3)');rr(bx-w/2,by-8*ws,Math.max(4,w*f),6*ws,3*ws,c.pt<c.T?'#2ecc71':c.pt<c.P*.7?'#f39c12':'#e74c3c');
  if(c.bd)em(c.bd,bx-w/2-9*ws,by+bh/2,14*ws);if(c.ty>0)tx(TYN[c.ty],bx,by+bh+11*ws,Math.max(8,10*SC),'#7a3b00');if(c.bad)em('🤢',bx+w/2+10*ws,by+bh/2,14*ws);
 });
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
function drawShop(){
 X.fillStyle='rgba(18,22,44,.96)';X.fillRect(0,0,400,640);const e=RT-SHP.t0;
 wt('Service '+SV.n+' terminé',190,34,20);
 for(let i=0;i<3;i++){const a=Math.max(0,Math.min(1,(e-.25-i*.3)/.25)),on=i<S.st;X.save();X.translate(125+i*75,86);const z=.4+.6*a+(a>0&&a<1?.25:0);X.scale(z,z);X.globalAlpha=on?a:.25*a;em('⭐',0,0,46);X.restore()}
 X.fillStyle='#7cfc9a';X.font='bold 30px system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillText('+'+Math.round(S.earn*Math.min(1,e/1.2))+' € gagnés',200,134);
 wt('Objectif '+S.goal+' plats : '+S.srv+(S.srv>=S.goal?' ✔':' ✘')+(S.bn?' · bonus +'+S.bn+' €':'')+(S.pay?' · salaires −'+S.pay+' €':''),200,160,12);
 rr(90,174,220,28,14,'#2e9e5b');wt('💵 '+Math.floor(money)+' €   ❤️ '+Math.round(N),200,188,15);
 ['Salle','Équipe','Promo'].forEach((s,i)=>{const x=20+i*122;rr(x,212,116,30,15,SHP.tab==i?'#ff8a00':'#3a4468');wt(s,x+58,227,13);ui(x,212,116,30,()=>{SHP.tab=i})});
 cards(SHP.tab).forEach((c,i)=>{
  const x=20+(i%2)*182,y=252+Math.floor(i/2)*112,w=178,h=104,can=!c.done&&!c.lk&&money>=c.p;
  rr(x,y,w,h,14,c.done?'#2d6a4f':can?'#fff7e6':'#c9cfd8');em(c.i,x+24,y+26,26);fitLt(c.n,x+46,y+22,w-52,13,9,c.done?'#fff':'#1f2d2a',1);
  wrap(c.d,28).slice(0,3).forEach((l,j)=>lt(l,x+10,y+46+j*14,11,c.done?'#cfe':'#445'));
  lt(c.done?'✔ '+(c.dtxt||'Acheté'):c.lk?'🔒 '+c.lk:c.p+' €',x+10,y+h-12,14,c.done?'#fff':can?'#c25e00':'#667',1);ui(x,y,w,h,()=>tryBuy(c));
 });
 if(RT-SHP.mt<1.6)wt(SHP.msg,200,246,12);
 rr(20,484,170,44,22,'#4a6fa5');wt('Réorganiser',105,506,14);ui(20,484,170,44,()=>{HOLD=null;DEL_CFM=0;PH='place'});
 rr(210,484,170,44,22,'#ff8a00');wt('Service suivant ▶',295,506,14);ui(210,484,170,44,startSv);
 if(canPr()){rr(20,538,360,38,19,'#8e44ad');wt('Rouvrir : +25 % de gains, '+100*(PR.n+1)+' € de départ',200,557,13);ui(20,538,360,38,presti)}
 else wt('Rouvrir plus grand : '+served+' / '+(60+30*PR.n)+' plats servis',200,557,12);
}
function drawPlace(){
 const hl=HOLD&&HOLD.it,k=hl&&hl.t=='K';X.strokeStyle='rgba(255,255,255,.4)';X.lineWidth=1;
 for(let c=0;c<NC;c++)for(let r=0;r<NR;r++){X.strokeRect(GX0+c*CS+.5,GY0+r*CS+.5,CS-1,CS-1);const ring=c>0&&(r==0||r==NR-1||c==NC-1);if(hl&&(k?ring:(c>=1&&c<=NC-2&&r>=1&&r<=NR-2))){X.fillStyle='rgba(255,255,255,.14)';X.fillRect(GX0+c*CS,GY0+r*CS,CS,CS)}}
 if(hl){const ok=okPl(hl);hl.cells.forEach(q=>{X.fillStyle=ok?'rgba(46,204,113,.5)':'rgba(231,76,60,.5)';X.fillRect(GX0+q[0]*CS,GY0+q[1]*CS,CS,CS)});if(hl.t=='T'){X.globalAlpha=.8;im(tabKey({k:hl.k,ci:hl.ci==null?TCOUNT:hl.ci}),hl.x,hl.y,(hl.k==4?120:62)*SC);X.globalAlpha=1}else drawK(hl,.8)}
 X.fillStyle='rgba(20,24,50,.92)';X.fillRect(0,0,400,66);
 wt(hl?(HOLD.new?'Place : ':'Déplace : ')+(hl.t=='T'?(hl.k==4?'table 4 personnes':'table 1 personne'):'cuisine '+REC[hl.r].n.toLowerCase())+' (touche une case)':'Touche un objet pour le déplacer',175,15,12);
 if(hl){
  const ok=okPl(hl);
  if(!HOLD.new&&hl.t==='T'){
   rr(6,28,78,30,15,'#6b7787');wt('Annuler',45,43,11);ui(6,28,78,30,cancel);
   rr(88,28,106,30,15,ok?'#2e9e5b':'#a33');fitWt(ok?'Valider ✔':'Impossible',141,43,96,11.5,9,1);ui(88,28,106,30,()=>{if(ok)commit()});
   const lastT=TB.length<=1,ref=refundFor(hl);
   rr(198,28,136,30,15,lastT?'#6b7280':(DEL_CFM?'#e11d48':'#b91c1c'));
   fitWt(lastT?'Dernière table':(DEL_CFM?'Confirmer ?':'Suppr. +'+ref+' €'),266,43,126,11.5,8.5,1);ui(198,28,136,30,tryDelete);
  }else{
   rr(6,28,132,30,15,'#6b7787');fitWt(HOLD.new?'Annuler (remboursé)':'Annuler',72,43,122,11,9,1);ui(6,28,132,30,cancel);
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
 else view.forEach((l,i)=>fitLt(l,42,92+i*20.5,316,9.5,7,'#e5e7eb',0));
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
 ['👑 VIP : 10 s de patience, pourboire 40 %','⏱️ Pressé : 7 s de patience, paie 1,6× plus','🧐 Critique : +8 ❤️ si vite servi, −8 si part','🤢 Sale : sa table pue après lui'].forEach((s,i)=>tx(s,200,248+i*23,11));
 rr(40,342,320,38,19,'#3b6fd4');wt('Suivi des parties ('+LOGS.length+')',200,361,13);ui(40,342,320,38,()=>{OPT.log=1;logClrCfm=0});
 rr(40,388,320,36,18,OPT.dev?'#475569':'#64748b');
 wt(OPT.dev?'Masquer les options développeur':'Afficher les options développeur',200,406,12.5);
 ui(40,388,320,36,()=>{OPT.dev=!OPT.dev});
 if(OPT.dev){
  rr(40,434,150,36,18,'#c0392b');wt('Recommencer',115,452,13);ui(40,434,150,36,fullReset);
  rr(210,434,150,36,18,'#2e9e5b');wt('+100 €',285,452,13);ui(210,434,150,36,()=>{money+=100});
  rr(40,478,320,36,18,'#8e44ad');wt('Prestige +1 ('+LV[Math.min(PR.n+1,2)]+' '+GRIDS[Math.min(PR.n+1,2)][0]+'×'+GRIDS[Math.min(PR.n+1,2)][1]+')',200,496,12.5);ui(40,478,320,36,doPrestige);
 }
 rr(110,554,180,44,22,'#ff8a00');wt('Fermer',200,576,15);ui(110,554,180,44,()=>{OPT.open=0;OPT.log=0});
}
function draw(){
 UI=[];drawWorld();
 if(PH=='shop')drawShop();else if(PH=='place')drawPlace();else drawHud();
 gear();
 if(J&&(PH=='play'||PH=='close')){X.beginPath();X.arc(J.ox,J.oy,40,0,7);X.fillStyle='rgba(255,255,255,.3)';X.fill();const a=J.x-J.ox,b=J.y-J.oy,l=Math.max(1,Math.hypot(a,b)),m=Math.min(l,40);X.beginPath();X.arc(J.ox+a/l*m,J.oy+b/l*m,18,0,7);X.fillStyle='rgba(255,255,255,.7)';X.fill()}
 if(OPT.open)drawMenu();
}

function showErr(e){fatalErr=String(e&&e.stack?e.stack:e);X.setTransform(1,0,0,1,0,0);X.fillStyle='#2b1010';X.fillRect(0,0,cv.width,cv.height);X.fillStyle='#ff8a80';X.font='bold 14px monospace';X.textAlign='left';X.textBaseline='top';fatalErr.split('\n').slice(0,12).forEach((l,i)=>X.fillText(l.slice(0,48),12,12+i*18))}
function loop(ts){try{if(fatalErr)return;let dt=Math.min(.25,(ts-last)/1000||0);last=ts;RT+=dt;while(dt>0){const s=Math.min(dt,1/60);if(!OPT.open)up(s);dt-=s}draw();requestAnimationFrame(loop)}catch(e){showErr(e)}}
try{initLayout();beginSv();ban('Prends un plat au comptoir et sers le client assis',6);draw();requestAnimationFrame(loop)}catch(e){showErr(e)}