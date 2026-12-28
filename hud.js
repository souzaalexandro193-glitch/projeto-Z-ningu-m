import * as THREE from 'three';
import {CTX} from './config.js';

export function hud1(){
CTX.hudArma=hudArma;
CTX.endJoy=endJoy;
CTX.updateWalk=updateWalk;
/* ===== botões extras do HUD a pé ===== */
let andando=false;
;CTX.correrBtn=CTX.$('correr');CTX.recBtn=CTX.$('recarregar');
for(const b of[CTX.correrBtn,CTX.recBtn]){
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');try{navigator.vibrate?.(12)}catch{}});
  for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>b.classList.remove('on'));
}
CTX.correrBtn.addEventListener('pointerdown',()=>{
  andando=!andando;CTX.correrBtn.classList.toggle('ativo',!andando);CTX.correrBtn.setAttribute('aria-pressed',!andando);
});
/* só visual: a futura pistola chama hudArma({tem:true,ativa:true,pente:12,reserva:48}) */
;CTX.FZ={tem:false,sel:false,menu:false,gatilho:false,pente:0,reserva:0,espera:0,rec:0,coice:0,ant:0,mira:false,k:0,giro:0};
const ARMA={tem:false,ativa:false,pente:0,reserva:0};
function hudArma(dados={}){
  Object.assign(ARMA,dados);
  const on=ARMA.tem&&ARMA.ativa;
  CTX.socoBtn.classList.toggle('armado',on);CTX.recBtn.hidden=!on;
}
window.hudArma=CTX.hudArma;
CTX.jumpBtn.addEventListener('pointerdown',e=>{e.preventDefault();if(CTX.carro)CTX.freio=true;else CTX.jumpReq=true});
for(const n of['pointerup','pointercancel','pointerleave'])CTX.jumpBtn.addEventListener(n,()=>CTX.freio=false);
CTX.$('entrar').addEventListener('pointerdown',e=>{e.preventDefault();CTX.alternarCarro()});
function moveJoy(e){
  const r=CTX.joy.getBoundingClientRect();
  let x=(e.clientX-r.left-r.width/2)/40,y=(e.clientY-r.top-r.height/2)/40;
  const n=Math.hypot(x,y),m=Math.max(1,n),z=Math.max(0,Math.min(1,n)-.14)/.86;
  CTX.jx=n?x/n*z:0;CTX.jy=n?y/n*z:0;x/=m;y/=m;
  CTX.knob.style.transform=`translate(${x*32}px,${y*32}px)`;
}
CTX.joy.addEventListener('pointerdown',e=>{CTX.joyId=e.pointerId;CTX.joy.setPointerCapture(CTX.joyId);moveJoy(e)});
CTX.joy.addEventListener('pointermove',e=>{if(e.pointerId===CTX.joyId)moveJoy(e)});
function endJoy(){CTX.joyId=null;CTX.jx=CTX.jy=0;CTX.knob.style.transform=''}
CTX.joy.addEventListener('pointerup',CTX.endJoy);CTX.joy.addEventListener('pointercancel',CTX.endJoy);
;const cv=CTX.renderer.domElement;CTX.drags=new Map();
cv.addEventListener('pointerdown',e=>{if(CTX.walking){CTX.drags.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{
  const l=CTX.drags.get(e.pointerId);if(!l||!CTX.walking)return;
  if(CTX.drags.size>1){ /* pinça: dois dedos na tela (joystick e botões ficam de fora) */
    const o=[...CTX.drags].find(d=>d[0]!==e.pointerId)[1];
    const antes=Math.hypot(l[0]-o[0],l[1]-o[1]),agora=Math.hypot(e.clientX-o[0],e.clientY-o[1]);
    if(antes>10&&agora>10)CTX.camZoomDist=THREE.MathUtils.clamp(CTX.camZoomDist*antes/agora,CTX.ZMIN,CTX.ZMAX);
  }else{
    CTX.yaw-=(e.clientX-l[0])*.006;
    CTX.pitch=Math.min(1.3,Math.max(-.05,CTX.pitch+(e.clientY-l[1])*.005));
  }
  CTX.drags.set(e.pointerId,[e.clientX,e.clientY]);
});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>CTX.drags.delete(e.pointerId));
cv.addEventListener('wheel',e=>{if(CTX.walking){e.preventDefault();CTX.camZoomDist=THREE.MathUtils.clamp(CTX.camZoomDist+e.deltaY*.004,CTX.ZMIN,CTX.ZMAX)}},{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());

CTX.modeBtn.addEventListener('click',()=>{
  if(CTX.carro)CTX.sair(true);
  CTX.$('entrar').hidden=true;
  CTX.walking=!CTX.walking;CTX.modeBtn.blur();
  if(CTX.walking){CTX.saved.copy(CTX.camera.position);CTX.controls.autoRotate=false}
  CTX.controls.enabled=!CTX.walking;CTX.man.visible=CTX.walking;
  CTX.camera.fov=CTX.walking?55:32;CTX.camera.near=CTX.walking?.1:1;
  CTX.resize();
  if(!CTX.walking){CTX.camera.position.copy(CTX.saved);CTX.controls.update()}
  CTX.modeBtn.textContent=CTX.walking?'🎥 Câmera cinematográfica':'🚶 Explorar a pé';
  CTX.joy.hidden=CTX.jumpBtn.hidden=!(CTX.walking&&CTX.touch);
  document.querySelector('.blur').hidden=CTX.walking;
  document.querySelector('p').textContent=!CTX.walking?'Arraste para girar · role para aproximar · botão direito para mover'
    :CTX.touch?'':'F entra e sai dos carros · H buzina · L farol · Q/E setas · J soco · WASD ou setas correm · Shift anda · arraste o mouse para olhar · Espaço pula · role para aproximar';
  for(const k in CTX.keys)CTX.keys[k]=false;
  CTX.drags.clear();CTX.endJoy();CTX.jumpReq=false;
});

;CTX.eye=new THREE.Vector3();CTX.ray=new THREE.Vector3();
function updateWalk(dt){
  if(CTX.FZ.menu)return;
  const k=(a,b)=>CTX.keys[a]||CTX.keys[b]?1:0;
  let side=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')+CTX.jx;
  let fwd=k('KeyW','ArrowUp')-k('KeyS','ArrowDown')-CTX.jy;
  const m=Math.hypot(side,fwd);
  if(m>1){side/=m;fwd/=m}
  const vmax=CTX.keys.ShiftLeft||CTX.keys.ShiftRight||andando?2.4:5.5;
  const vx=(side*Math.cos(CTX.yaw)-fwd*Math.sin(CTX.yaw))*vmax,vz=(-side*Math.sin(CTX.yaw)-fwd*Math.cos(CTX.yaw))*vmax;
  CTX.P.x=Math.min(58,Math.max(-58,CTX.P.x+vx*dt));
  CTX.P.z=Math.min(49,Math.max(-56,CTX.P.z+vz*dt));
  for(let n=0;n<2;n++){
    for(const o of CTX.perto(CTX.P.x,CTX.P.z))if(!o.base&&CTX.vale(o,CTX.P.y))CTX.pushOut(o.x,o.z,o.hw,o.hd,o.c,o.s);
    for(const c of CTX.cars)if(c.g.scale.x>.5&&Math.abs(c.g.position.y-CTX.P.y)<2){
      const a=c.g.rotation.y;CTX.pushOut(c.g.position.x,c.g.position.z,2.25,.98,Math.cos(a),Math.sin(a));
    }
  }
  const g=CTX.ground(CTX.P.x,CTX.P.z,CTX.P.y);
  if(CTX.jumpReq)CTX.puloAte=performance.now()+150; /* pulo tocado um pouco antes de pousar vale */
  if(performance.now()<CTX.puloAte&&!CTX.P.air){CTX.P.vy=CTX.isInsideHouse(CTX.P.x,CTX.P.z)?4:6.5;CTX.P.air=true;CTX.puloAte=0}
  CTX.jumpReq=false;
  if(CTX.P.air){
    CTX.P.vy-=18*dt;CTX.P.y+=CTX.P.vy*dt;
    if(CTX.P.y<=g){CTX.P.y=g;CTX.P.air=false;CTX.P.vy=0}
  }else if(CTX.P.y-g>.8){CTX.P.air=true;CTX.P.vy=0}
  else CTX.P.y=g;
  const moving=Math.min(1,m),vel=moving*vmax,corre=THREE.MathUtils.clamp((vel-2.4)/2.6,0,1);
  if(moving>.05){
    const d=Math.atan2(vx,vz)-CTX.man.rotation.y;
    CTX.man.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*12);
    CTX.P.walk+=dt*vel*(4.4-2*corre);
  }
  CTX.P.passo=THREE.MathUtils.lerp(CTX.P.passo??0,moving>.05?Math.min(1,vel/2):0,Math.min(1,dt*10));
  CTX.animar(CTX.jogador,CTX.P.walk,CTX.P.passo,corre,CTX.P.air);
  if(!CTX.protagonista.usaGLB()){
    if(CTX.LUTA.apanhou<.7){CTX.aplicarPose(CTX.jogador,'dano',CTX.LUTA.apanhou*1.2);CTX.LUTA.torto=true}
    else if(CTX.LUTA.torto){CTX.LUTA.torto=false;CTX.limparCotovelos(CTX.jogador)}
  }
  const kg=CTX.forcaGolpe(); /* roupas sem GLB: soco no boneco */
  if(kg&&!CTX.protagonista.usaGLB())for(const l of CTX.jogador.lados)if(l.s<0){l.ombro.rotation.x=-1.5*kg;l.cotovelo.rotation.x*=1-kg}
  CTX.man.position.set(CTX.P.x,CTX.P.y,CTX.P.z);
  CTX.eye.set(CTX.P.x,CTX.P.y+1.45+.1*CTX.FZ.k,CTX.P.z);
  const lugar=CTX.interior();
  const alvo=Math.min(CTX.camZoomDist,lugar?lugar[1]:CTX.ZMAX);
  CTX.P.cam=THREE.MathUtils.lerp(CTX.P.cam??alvo,alvo,Math.min(1,dt*8));
  const fov=53-8*CTX.FZ.k;
  if(Math.abs(CTX.camera.fov-fov)>.02){CTX.camera.fov=fov;CTX.camera.zoom=1;CTX.camera.updateProjectionMatrix()}
  CTX.seguir(CTX.P.cam+(1.6-CTX.P.cam)*CTX.FZ.k,lugar?lugar[0]-.35:1e3,dt);
}
}

export function hud2(){
CTX.acaoVeiculo=acaoVeiculo;

/* ===== vehicleHUD: multi-toque ===== */
;CTX.hud=CTX.$('hud');CTX.dedos={};;CTX.buzinando=false;
;CTX.segurado=k=>CTX.dedos[k]?.size>0;
for(const b of CTX.hud.querySelectorAll('button')){
  const k=b.dataset.k,a=b.dataset.a,set=CTX.dedos[k||a]=new Set();
  const solta=e=>{set.delete(e.pointerId);b.classList.toggle('on',set.size>0)};
  b.addEventListener('pointerdown',e=>{
    e.preventDefault();set.add(e.pointerId);b.classList.add('on');
    try{b.setPointerCapture(e.pointerId)}catch{}
    if(a)CTX.acaoVeiculo(a);
  });
  for(const n of['pointerup','pointercancel','pointerleave','lostpointercapture'])b.addEventListener(n,solta);
  b.addEventListener('contextmenu',e=>e.preventDefault());
}
addEventListener('blur',()=>{for(const set of Object.values(CTX.dedos))set.clear();for(const b of CTX.hud.querySelectorAll('.on'))b.classList.remove('on')});
function acaoVeiculo(a){
  if(a=='sair')return CTX.alternarCarro();
  if(a=='camera')return CTX.modeBtn.click();
  if(a=='luz')return CTX.$('luzBt').click();
  if(a=='farol')CTX.L.manual=(CTX.farolAtual()+1)%3;
  if(a=='se'||a=='sd'||a=='alerta')CTX.L.seta=CTX.L.seta==a?'':a;
  if(a=='som'){CTX.A.mudo=!CTX.A.mudo;CTX.hud.querySelector('[data-a=som]').classList.toggle('mudo',CTX.A.mudo)}
}
}

export function hud3(){
CTX.mapa=mapa;

/* ===== MÓDULO: minimapa estilo GTA V (base pré-desenhada uma vez; 30 Hz) ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
#mapa{position:fixed;z-index:5;top:max(10px,env(safe-area-inset-top,0px));left:max(10px,env(safe-area-inset-left,0px));width:clamp(135px,21vw,185px);height:clamp(82px,15vh,115px);box-sizing:border-box;border:2px solid rgba(15,20,28,.9);border-radius:6px;box-shadow:0 3px 10px #0007;touch-action:none;background:#252930}
#mapa[hidden]{display:none}
body.mm #luzBt,body.mm #topoE{left:calc(max(10px,env(safe-area-inset-left,0px)) + clamp(135px,21vw,185px) + 8px)}
@media (max-height:260px){#mapa{height:74px}}</style>`);
document.body.insertAdjacentHTML('beforeend','<canvas id="mapa" hidden aria-label="Minimapa: toque para alternar a orientação"></canvas>');
const MAPA={tela:CTX.$('mapa'),base:null,norte:false,rot:0,zoom:2.6,ant:0};
MAPA.tela.addEventListener('pointerdown',e=>{e.preventDefault();MAPA.norte=!MAPA.norte});
const PONTOS=[
  [(CTX.CASA.x0+CTX.CASA.x1)/2,(CTX.CASA.z0+CTX.CASA.z1)/2,'#2fbf5f','casa']
];
const ICONES={casa:'M-5 0 0-5 5 0H3.5V5H-3.5V0Z',carro:'M-5 3V0L-3-4H3L5 0V3H3.5V5H1.5V3H-1.5V5H-3.5V3Z',sacola:'M-4-2H-2V-3Q0-6 2-3V-2H4L5 5H-5Z',
  cruz:'M-1.7-5H1.7V-1.7H5V1.7H1.7V5H-1.7V1.7H-5V-1.7H-1.7Z',cesta:'M-5-1H-2.5L-1-5 0-4.5-1.3-1H1.3L0-4.5 1-5 2.5-1H5L3.5 5H-3.5Z',
  chave:'M-5 3 0-2Q-1-6 3-5.5L1.5-3 3-1.5 5.5-3Q6 1 2 0L-3 5Z',escudo:'M0-5.5 5-3Q5 3 0 5.5Q-5 3-5-3Z',cristo:'M-1-5H1V-3H5.5V-1.3H1.5L2 5.5H-2L-1.5-1.3H-5.5V-3H-1Z',arma:'M-5-3H5V0H0L-1 4H-4L-3 0H-5Z'};
for(const k in ICONES)ICONES[k]=new Path2D(ICONES[k]);
const ES=6; /* pixels da base por metro */
function desenharBase(){
  const c=document.createElement('canvas');c.width=120*ES;c.height=135*ES;
  const g=c.getContext('2d');g.scale(ES,ES);g.translate(60,65);
  const R=(cor,x0,z0,x1,z1)=>{g.fillStyle=cor;g.fillRect(x0,z0,x1-x0,z1-z0)};
  R('#2d3b2e',-60,-65,60,-11);
  g.fillStyle='#8fa58a55'; /* curvas de nível */
  for(let z=-65;z<-11;z+=.5)for(let x=-60;x<60;x+=.5){const n=Math.floor(CTX.relevo(x,z)/2);if(n!==Math.floor(CTX.relevo(x+.5,z)/2)||n!==Math.floor(CTX.relevo(x,z+.5)/2))g.fillRect(x,z,.4,.4)}
  R('#454b54',-60,-11,60,33);R('#5a5f68',-60,33,60,37);R('#8c8270',-60,37,60,48);R('#1b3b52',-60,48,60,70);
  g.strokeStyle='#737b87';g.lineWidth=.45;
  const quadra=(x0,z0,x1,z1)=>{R('#252930',x0,z0,x1,z1);g.strokeRect(x0,z0,x1-x0,z1-z0)};
  for(const [z0,z1] of CTX.ZB)CTX.XB.forEach(([x0,x1],i)=>{if(i<1||i>3)quadra(x0,z0,x1,z1)});
  quadra(CTX.XB[1][0],CTX.ZB[0][0],CTX.XB[3][1],CTX.ZB[1][1]);
  g.lineCap=g.lineJoin='round';
  for(const [cor,larg] of[['#8a929d',6],['#454b54',5]]){
    g.strokeStyle=cor;g.lineWidth=larg;
    for(const l of CTX.LADEIRAS){g.beginPath();for(const q of l)g.lineTo(q[0],q[1]);g.stroke()}
  }
  g.fillStyle='#68707c';g.strokeStyle='#14181e';g.lineWidth=.2;
  for(const o of CTX.solids){
    if(o.sub===1||o.base||o.top<1.5||Math.min(o.hw,o.hd)<.4||Math.max(o.hw,o.hd)<.9)continue;
    g.save();g.transform(o.c,-o.s,o.s,o.c,o.x,o.z);g.fillRect(-o.hw,-o.hd,o.hw*2,o.hd*2);g.strokeRect(-o.hw,-o.hd,o.hw*2,o.hd*2);g.restore();
  }
  for(const [x0,z0,x1,z1] of[[CTX.CASA.x0,CTX.CASA.z0,CTX.CASA.x1,CTX.CASA.z1],[CTX.GARAGEM.x0,CTX.GARAGEM.z0,CTX.GARAGEM.x1,CTX.GARAGEM.z1],[CTX.EMP.x0,CTX.EMP.z0,CTX.EMP.x1,CTX.EMP.z1],
    [33.8,11.2,46.2,19.2],[34,-4.6,46,3.4],[CTX.OF.x0,CTX.OF.z0,CTX.OF.x1,CTX.OF.z1],[43.5,-32,56.5,-18.5]]){R('#68707c',x0,z0,x1,z1);g.strokeRect(x0,z0,x1-x0,z1-z0)}
  return c;
}
const regiao=(x,z)=>z>=33?'Orla / Praia':z<-11?'Morro / Favela':(x>-27&&x<7)||x>33?'Centro Comercial':'Bairro Residencial';
function mapa(agora){
  const el=MAPA.tela,ver=!!(CTX.carro||CTX.walking);
  if(el.hidden===ver){el.hidden=!ver;document.body.classList.toggle('mm',ver)}
  if(!ver||agora-MAPA.ant<33)return;
  const dt=Math.min(.1,(agora-MAPA.ant)/1000);MAPA.ant=agora;
  MAPA.base??=desenharBase();
  const d=Math.min(2,devicePixelRatio||1),w=el.clientWidth,h=el.clientHeight;
  if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
  const g=el.getContext('2d'),p=CTX.carro?CTX.carro.g.position:CTX.P;
  const alvo=MAPA.norte?0:CTX.yaw,dif=Math.atan2(Math.sin(alvo-MAPA.rot),Math.cos(alvo-MAPA.rot));
  MAPA.rot+=dif*Math.min(1,dt*9);
  MAPA.zoom+=((CTX.carro?1.6:2.8)-MAPA.zoom)*Math.min(1,dt*3);
  const k=MAPA.zoom,cx=w/2,cy=(h-14)*(MAPA.norte?.5:.7),cs=Math.cos(MAPA.rot),sn=Math.sin(MAPA.rot);
  g.setTransform(d,0,0,d,0,0);g.fillStyle='#1d2229';g.fillRect(0,0,w,h);
  g.save();g.translate(cx,cy);g.rotate(MAPA.rot);g.scale(k/ES,k/ES);g.drawImage(MAPA.base,-(p.x+60)*ES,-(p.z+65)*ES);g.restore();
  for(const [x,z,cor,tipo] of PONTOS){
    const dx=(x-p.x)*k,dz=(z-p.z)*k;let u=dx*cs-dz*sn,v=dx*sn+dz*cs;
    /* só aparece quando o local está perto */
    const m=8;
    if(Math.hypot(x-p.x,z-p.z)>(CTX.carro?30:18)||cx+u<m||cx+u>w-m||cy+v<m||cy+v>h-14-m)continue;
    g.save();g.translate(cx+u,cy+v);
    g.beginPath();g.arc(0,0,8,0,7);g.fillStyle=cor;g.fill();g.lineWidth=1.8;g.strokeStyle='#0b0f15';g.stroke();
    g.fillStyle=tipo=='cristo'||tipo=='sacola'?'#20242c':'#fff';
    if(ICONES[tipo])g.fill(ICONES[tipo]);else{g.font='900 10px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(tipo,0,.5)}
    g.restore();
  }
  const r=CTX.carro?CTX.carro.g.rotation.y:CTX.man.rotation.y,fx=CTX.carro?Math.cos(r):Math.sin(r),fz=CTX.carro?-Math.sin(r):Math.cos(r);
  g.save();g.translate(cx,cy);g.rotate(Math.atan2(fx*cs-fz*sn,-(fx*sn+fz*cs)));
  g.beginPath();g.moveTo(0,-9);g.lineTo(6.5,7);g.lineTo(0,3.5);g.lineTo(-6.5,7);g.closePath();
  g.lineWidth=3;g.strokeStyle='#0b0f15';g.stroke();g.fillStyle='#eaf4ff';g.fill();g.restore();
  g.fillStyle='#0b0f15d9';g.fillRect(0,h-14,w,14);
  g.fillStyle='#fff';g.font='600 9px system-ui,sans-serif';g.textBaseline='middle';
  g.textAlign='left';g.fillText(regiao(p.x,p.z),6,h-7);
  g.textAlign='right';g.fillStyle='#7dd3fc';g.fillText(MAPA.norte?'N ▲':'CÂM',w-6,h-7);
}
}
