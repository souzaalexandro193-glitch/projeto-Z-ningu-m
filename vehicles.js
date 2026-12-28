import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CTX} from './config.js';

export function vehicles1(){
CTX.car=car;

/* carros e semáforos */
;CTX.cars=[];
const luz=(c,i)=>CTX.mat(0x111111,{emissive:c,emissiveIntensity:i});
;CTX.G={
  vidro:CTX.mat(0x10151f,{metalness:.8,roughness:.08,envMapIntensity:2.2}),borracha:CTX.mat(0x151417,{roughness:.85}),
  preto:CTX.mat(0x1b1c20,{roughness:.55,metalness:.3}),cromo:CTX.mat(0xd8dde4,{metalness:1,roughness:.22}),
  farol:luz(0xfff0b0,2.2),lanterna:luz(0xff2a18,2)
};
/* ===== carro em escala real: 4,5 x 1,96 x 1,42 m (frente = +x) ===== */
;CTX.RODA={r:.36,x:1.38,z:.85};
const caixa=(w,h,d,x,y,z,rz=0)=>new THREE.BoxGeometry(w,h,d).rotateZ(rz).translate(x,y,z).toNonIndexed();
const par=(w,h,d,x,y,z,rz)=>[caixa(w,h,d,x,y,-z,rz),caixa(w,h,d,x,y,z,rz)];
const perfil=(desenha,larg,bt,bs)=>{
  const f=new THREE.Shape();desenha(f);
  return new THREE.ExtrudeGeometry(f,{depth:larg-2*bt,bevelEnabled:true,bevelThickness:bt,bevelSize:bs,bevelSegments:3,curveSegments:14}).translate(0,0,bt-larg/2);
};
/* afina bico e traseira, como visto de cima */
const afinar=l=>{
  const g=mergeGeometries(l),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const k=Math.max(0,(Math.abs(p.getX(i))-1.5)/.75);p.setZ(i,p.getZ(i)*(1-.12*k*k))}
  return g;
};
const corpo3d=perfil(f=>{
  f.moveTo(-2.15,.3);f.lineTo(-1.83,.3);f.absarc(-CTX.RODA.x,.36,.45,Math.PI,0,true);f.lineTo(-.93,.3);
  f.lineTo(.93,.3);f.absarc(CTX.RODA.x,.36,.45,Math.PI,0,true);f.lineTo(2.1,.3);
  f.quadraticCurveTo(2.2,.35,2.19,.55);f.lineTo(2.15,.7);f.quadraticCurveTo(1.75,.86,.95,.93);
  f.lineTo(-1.45,.98);f.lineTo(-2.08,.97);f.quadraticCurveTo(-2.2,.92,-2.19,.62);f.lineTo(-2.15,.3);
},1.92,.12,.05);
const teto3d=perfil(f=>{
  f.moveTo(.32,1.33);f.quadraticCurveTo(-.35,1.45,-.93,1.32);f.lineTo(-.93,1.29);f.quadraticCurveTo(-.35,1.39,.32,1.3);
},1.6,.05,.025);
const cabine3d=perfil(f=>{
  f.moveTo(.98,.92);f.lineTo(.3,1.32);f.quadraticCurveTo(-.35,1.42,-.92,1.3);f.lineTo(-1.55,.95);
},1.56,.08,.02);
/* coluna entre dois pontos do perfil, dos dois lados */
const coluna=(x1,y1,x2,y2,e=.07)=>par(Math.hypot(x2-x1,y2-y1),e,.05,(x1+x2)/2,(y1+y2)/2,.775,Math.atan2(y2-y1,x2-x1));
const cil=(r,h,x,y,z,s=20)=>new THREE.CylinderGeometry(r,r,h,s).rotateX(Math.PI/2).translate(x,y,z);
const aro=(R,t,z)=>new THREE.TorusGeometry(R,t,8,24).translate(0,0,z);
;CTX.C={
  lata:afinar([corpo3d,teto3d,
    ...coluna(.98,.93,.3,1.33),...coluna(-.3,.95,-.38,1.37,.09),...coluna(-1.55,.97,-.9,1.31,.16),
    ...par(.18,.12,.2,.72,1.02,.98),...par(.07,.05,.12,.72,.97,.86), /* retrovisores */
    caixa(.2,.04,1.45,-2.07,1.04,0),...par(.08,.06,.05,-2.04,1,.55)]), /* aerofólio */
  cabine:afinar([cabine3d]),
  preto:afinar([caixa(.08,.15,.8,2.21,.56,0),caixa(.1,.11,1.35,2.19,.37,0),caixa(.1,.17,1.3,-2.19,.39,0),
    ...par(1.82,.09,.04,0,.33,.955),...par(.012,.56,.01,.62,.64,.963),...par(.012,.58,.01,-.28,.65,.963),...par(.012,.5,.01,-.98,.7,.963),
    ...par(.5,.015,.09,1.45,.915,.35,-.11), /* saídas de ar no capô */
    ...par(.02,.09,.16,-2.26,.39,.25)]),
  cromo:afinar([...par(.16,.03,.025,-.1,.83,.97),...par(.16,.03,.025,-.82,.84,.97),
    ...[-.52,.52].map(z=>new THREE.CylinderGeometry(.065,.065,.14,12).rotateZ(Math.PI/2).translate(-2.21,.37,z).toNonIndexed())]),
  farois:afinar(par(.08,.1,.4,2.2,.69,.6)),lanternas:afinar(par(.08,.1,.46,-2.23,.8,.58)),
  pneu:mergeGeometries([new THREE.CylinderGeometry(.36,.36,.16,24,1,true).rotateX(Math.PI/2),aro(.305,.055,-.075),aro(.305,.055,.075),cil(.255,.17,0,0,0)]),
  liga:mergeGeometries([-.1,.1].flatMap(z=>[aro(.235,.022,z),cil(.07,.05,0,0,z,12),
    ...[0,1,2,3,4].map(i=>new THREE.BoxGeometry(.19,.05,.025).translate(.14,0,z).rotateZ(i*Math.PI*.4))]))
};
const latas=new Map();
function car(axis,road,dir,pos,cor){
  const g=new THREE.Group();CTX.scene.add(g);
  if(!cor)CTX.pick(CTX.paint);const c=cor||0xf2c318;
  if(!latas.has(c))latas.set(c,CTX.mat(c,{metalness:.6,roughness:.28,envMapIntensity:2}));
  const chassi=new THREE.Group();g.add(chassi);
  CTX.mesh(CTX.C.lata,latas.get(c),0,0,0,chassi);
  const peca=(geo,m)=>{const o=CTX.mesh(geo,m,0,0,0,chassi);o.castShadow=false;return o};
  peca(CTX.C.cabine,CTX.G.vidro).castShadow=true;peca(CTX.C.preto,CTX.G.preto);peca(CTX.C.cromo,CTX.G.cromo);
  const farois=peca(CTX.C.farois,CTX.G.farol),lanternas=peca(CTX.C.lanternas,CTX.G.lanterna);
  const rodas={},steerGroup=[];
  for(const [nome,x,z] of[['rodaDE',1,-1],['rodaDD',1,1],['rodaTE',-1,-1],['rodaTD',-1,1]]){
    const pivo=new THREE.Group(),roda=new THREE.Group();
    pivo.position.set(x*CTX.RODA.x,CTX.RODA.r,z*CTX.RODA.z);g.add(pivo);pivo.add(roda);
    CTX.mesh(CTX.C.pneu,CTX.G.borracha,0,0,0,roda);CTX.mesh(CTX.C.liga,CTX.G.cromo,0,0,0,roda).castShadow=false;
    rodas[nome]=roda;if(x>0)steerGroup.push(pivo);
  }
  g.rotation.y=axis=='x'?(dir>0?0:Math.PI):(dir>0?-Math.PI/2:Math.PI/2);
  g.rotation.order='YZX';
  CTX.cars.push({g,chassi,rodas,steerGroup,farois,lanternas,modo:'transito',axis,road,dir,pos,v:cor?0:CTX.rnd(5,7),lane:axis=='x'?(road==CTX.SZ[2]?CTX.AVC+dir*2.4:road+dir*1.5):road-dir*1.5});
}
/* um único carro, parado junto ao spawn (o trânsito volta chamando car() sem mudar o modo) */
{
  CTX.car('x',CTX.SZ[2],1,.8);
  const c=CTX.cars[CTX.cars.length-1];
  c.modo='parado';c.lane=CTX.AVC;
  c.g.position.set(CTX.GARAGEM.cx,CTX.GARAGEM.piso,CTX.GARAGEM.z0+3.6);
  c.g.rotation.y=-Math.PI/2;
}
{
  CTX.car('x',CTX.SZ[2],1,.8,0xc4121f);
  const c=CTX.cars[CTX.cars.length-1];c.modo='parado';
  c.g.position.set(-5.8,.32,8);c.g.rotation.y=Math.PI;
}

;CTX.SEMAFOROS=CTX.SX.flatMap(x=>CTX.SZ.filter(z=>z<0||(x!=CTX.SX[1]&&x!=CTX.SX[2])).map(z=>[x+CTX.MR+.4,z<0?z+CTX.MR+.4:z-CTX.MR-.4])); /* sempre sobre a calçada */
for(const [x,z] of CTX.SEMAFOROS){CTX.add('cyl',0x45414a,x,1.3,z,.18,2.6,.18);CTX.add('box',0x2a272e,x,2.8,z,.45,.7,.45)}
for(let x=-52;x<55;x+=13){CTX.add('cyl',0x45414a,x,1.6,24.6,.15,3.2,.15);CTX.add('ball',0xffd488,x,3.3,24.6,.55,.55,.55,0,0,true);CTX.add('cone',0x2e2a33,x,3.7,24.6,.8,.3,.8);CTX.add('cyl',0x2e2a33,x,.45,24.6,.36,.4,.36);CTX.solid(x,24.6,.12,.12)}
/* bancos e lixeiras do calçadão */
for(let x=-45.5;x<52;x+=13){
  for(const k of[-.17,0,.17])CTX.add('box',0x9a6238,x,.72,24.98+k,1.8,.07,.14);
  for(const y of[.98,1.18])CTX.add('box',0x9a6238,x,y,24.7,1.8,.13,.07);
  for(const k of[-.75,.75]){CTX.add('box',0x2e2a33,x+k,.48,25,.09,.46,.45);CTX.add('box',0x2e2a33,x+k,.95,24.72,.09,.6,.07)}
  CTX.solid(x,24.95,.95,.35);
  CTX.add('cyl',0x2f7a5a,x+1.6,.65,25,.48,.8,.48);CTX.add('cyl',0x2e2a33,x+1.6,1.1,25,.56,.1,.56);CTX.solid(x+1.6,25,.25,.25);
}

;CTX.especiais={casa:CTX.reboco,muro:CTX.tijolo,beiral:CTX.telha(5,1),roof:CTX.telha(8,2),
  vidro:CTX.mat(0xffffff,{metalness:.8,roughness:.07,envMapIntensity:2.5}),
  folha:CTX.mat(0xffffff,{side:THREE.DoubleSide}),gomo:CTX.mat(0xffffff,{side:THREE.DoubleSide})};
CTX.especiais.placa=new THREE.MeshStandardMaterial({roughness:.6,map:CTX.tex(256,96,g=>{
  g.fillStyle='#1f6f9f';g.fillRect(0,0,256,96);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(6,6,244,84);
  g.fillStyle='#fff';g.textAlign='center';g.font='bold 34px sans-serif';g.fillText('PRAIA',128,44);
  g.font='22px sans-serif';g.fillText('mantenha limpa',128,74);
})});
CTX.especiais.duas=CTX.especiais.beiral;CTX.especiais.janela=CTX.matJanela;
CTX.especiais.degrau=CTX.mat(0xffffff,{map:CTX.tex(128,128,g=>{
  g.fillStyle='#e8e6e0';g.fillRect(0,0,128,128);CTX.grao(g,700,['#bdb8ae','#fff','#cfcac0'],2,128);
  for(let i=0;i<260;i++){const borda=CTX.acaso(i,1)**2*26,x=i%2?borda:128-borda;
    g.fillStyle=['#4d6b3599','#6f7f4588','#4a453f66'][i%3];g.beginPath();g.arc(x,CTX.acaso(i,2)*128,2+CTX.acaso(i,3)*5,0,7);g.fill()}
})});
CTX.especiais.beco=new THREE.MeshStandardMaterial({map:CTX.tex(192,64,g=>{
  g.fillStyle='#1d4f91';g.fillRect(0,0,192,64);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(4,4,184,56);
  g.fillStyle='#fff';g.textAlign='center';g.font='bold 22px sans-serif';g.fillText('BECO DA PAZ',96,40);
})});
}

export function vehicles2(){
CTX.cameraCarro=cameraCarro;
CTX.carroPerto=carroPerto;
CTX.alternarCarro=alternarCarro;
CTX.sair=sair;
CTX.colidir=colidir;
CTX.atualizarDebug=atualizarDebug;

/* ===== MÓDULO: veículo do jogador ===== */
;CTX.carro=null;
;CTX.V={v:0,esterco:0,a:0};
const EIXO=1.35,RAIO=.98,RAIO_PONTA=.9; /* lateral rente à lataria; pontas = EIXO+.5 = para-choque */
const FINO=.35; /* postes, troncos, placas e lixeiras não param o carro */
;CTX.ignorado=o=>!o.duro&&Math.max(o.hw,o.hd)<FINO;

/* ===== câmera de perseguição (só ao volante): ajuste aqui ===== */
;CTX.CAM={
  raio:4.5,        /* distância até o ponto de órbita, parado */
  recuo:.9,        /* distância extra na velocidade máxima */
  pitch:.28,       /* inclinação: maior = vista mais de cima */
  alvoY:.9,        /* altura do ponto de órbita/mira sobre o carro */
  frente:2,        /* quanto a mira fica à frente do carro */
  fov:58,fovMax:66,
  y:0,r:4.5,alto:0,k:1,pitchPe:.38,de:new THREE.Vector3(),pivo:new THREE.Vector3()
};
/* distância livre do ponto de órbita até a primeira parede ou chão */
function alcanceCamera(o0,incl,max){
  CTX.ray.set(Math.sin(CTX.yaw)*Math.cos(incl),Math.sin(incl),Math.cos(CTX.yaw)*Math.cos(incl));
  for(let d=.6;d<max;d+=.25){
    const x=o0.x+CTX.ray.x*(d+.3),y=o0.y+CTX.ray.y*(d+.3),z=o0.z+CTX.ray.z*(d+.3);
    if(y<CTX.ground(x,z,CTX.P.y)+.3||CTX.perto(x,z).some(o=>{
      if(y>o.top||y<(o.base||0)||!CTX.vale(o,CTX.P.y)||(o.hw<.3&&o.hd<.3))return false; /* postes finos não puxam a câmera */
      const dx=x-o.x,dz=z-o.z;
      return Math.abs(dx*o.c-dz*o.s)<o.hw+.2&&Math.abs(dx*o.s+dz*o.c)<o.hd+.2;
    }))return d;
  }
  return max;
}
function cameraCarro(dt){
  const suave=q=>1-Math.exp(-q*dt),vel=Math.min(1,Math.abs(CTX.V.v)/18),re=CTX.V.re?1:0;
  if(!CTX.drags.size&&Math.abs(CTX.V.v)>.5){
    const d=CTX.V.a-Math.PI/2-CTX.yaw;CTX.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*suave(4);
    CTX.pitch+=(CTX.CAM.pitch-CTX.pitch)*suave(2);
  }
  CTX.CAM.y+=(CTX.P.y-CTX.CAM.y)*suave(9); /* filtra os solavancos das ladeiras */
  const o=CTX.CAM.pivo.set(CTX.P.x,CTX.CAM.y+CTX.CAM.alvoY,CTX.P.z);
  const raio=CTX.CAM.raio+CTX.CAM.recuo*vel+re*.6,base=Math.max(.1,CTX.pitch)+re*.08;
  /* parede atrás: sobe a câmera em vez de entrar no carro */
  let alto=0;
  while(alto<.9&&alcanceCamera(o,base+alto,raio)<Math.min(3,raio))alto+=.15;
  CTX.CAM.alto+=(alto-CTX.CAM.alto)*suave(6);
  const incl=Math.min(1.3,base+CTX.CAM.alto),livre=alcanceCamera(o,incl,raio);
  /* encurta na hora, afasta devagar */
  CTX.CAM.r=livre<CTX.CAM.r?livre:CTX.CAM.r+(livre-CTX.CAM.r)*suave(4);
  CTX.camera.position.copy(o).addScaledVector(CTX.ray,Math.max(2.8,CTX.CAM.r));
  CTX.prenderCamera();
  CTX.camera.position.y=Math.max(CTX.camera.position.y,CTX.ground(CTX.camera.position.x,CTX.camera.position.z,CTX.P.y)+.4);
  if(CTX.P.x>CTX.OF.x0&&CTX.P.x<CTX.OF.x1&&CTX.P.z>CTX.OF.z0&&CTX.P.z<CTX.OF.z1)CTX.camera.position.y=Math.min(4.3,CTX.camera.position.y);
  if(CTX.CAM.k<1){ /* transição suave ao entrar */
    CTX.CAM.k=Math.min(1,CTX.CAM.k+dt*2.5);
    CTX.camera.position.lerpVectors(CTX.CAM.de,CTX.camera.position,CTX.CAM.k*CTX.CAM.k*(3-2*CTX.CAM.k));
  }
  CTX.camera.lookAt(o.x-Math.sin(CTX.yaw)*CTX.CAM.frente,o.y,o.z-Math.cos(CTX.yaw)*CTX.CAM.frente);
  const fov=CTX.camera.fov+(CTX.CAM.fov+(CTX.CAM.fovMax-CTX.CAM.fov)*vel*(re?0:1)+(CTX.TUN.boost?9:0)-CTX.camera.fov)*suave(3);
  if(Math.abs(fov-CTX.camera.fov)>.02){CTX.camera.fov=fov;CTX.camera.updateProjectionMatrix()}
}
;CTX.frente=a=>[Math.cos(a),-Math.sin(a)];

function carroPerto(){
  let melhor=null,menor=3.1;
  for(const c of CTX.cars){
    const p=c.g.position,d=Math.hypot(p.x-CTX.P.x,p.z-CTX.P.z);
    if(d<menor&&c.g.scale.x>.8&&Math.abs(p.y-CTX.P.y)<1.5){menor=d;melhor=c}
  }
  return melhor;
}
function alternarCarro(){
  if(!CTX.carro&&CTX.portaPerto()&&!CTX.carroPerto()){CTX.alternarPorta();return}
  if(!CTX.carro&&!CTX.carroPerto()&&!CTX.portaPerto()&&CTX.pertoGaragem()){CTX.alternarPortao();return}
  if(CTX.TUN.aberta)return;
  if(CTX.carro)return CTX.sair();
  const c=CTX.carroPerto();if(!c)return;
  CTX.carro=c;c.modo='jogador';c.g.scale.setScalar(1);
  CTX.V.v=CTX.V.esterco=0;CTX.V.a=c.g.rotation.y;
  CTX.man.visible=false;CTX.P.air=false;CTX.jumpReq=false;
  CTX.yaw=CTX.V.a-Math.PI/2;CTX.CAM.pitchPe=CTX.pitch;CTX.pitch=CTX.CAM.pitch;
  CTX.endJoy();CTX.entrarVeiculo(c);
}
/* posição livre para o boneco? */
function livre(x,z){
  if(Math.abs(x)>58||z>48||z<-56)return false;
  const bate=(ox,oz,hw,hd,c,s)=>Math.abs((x-ox)*c-(z-oz)*s)<hw+.34&&Math.abs((x-ox)*s+(z-oz)*c)<hd+.34;
  return !CTX.solids.some(o=>!o.base&&CTX.vale(o,CTX.P.y)&&bate(o.x,o.z,o.hw,o.hd,o.c,o.s))
    &&!CTX.cars.some(c=>bate(c.g.position.x,c.g.position.z,2.25,.98,Math.cos(c.g.rotation.y),Math.sin(c.g.rotation.y)));
}
function sair(forcar){
  const p=CTX.carro.g.position,[fx,fz]=CTX.frente(CTX.V.a);
  /* porta do motorista (esquerda), depois direita, traseira e frente */
  const vagas=[[fz*1.7,-fx*1.7],[-fz*1.7,fx*1.7],[-fx*2.9,-fz*2.9],[fx*2.9,fz*2.9]];
  for(const d of[2.2,2.9,3.6,4.5,5.5])for(let i=0;i<8;i++)vagas.push([Math.cos(i*.785)*d,Math.sin(i*.785)*d]);
  const vaga=vagas.find(([dx,dz])=>livre(p.x+dx,p.z+dz));
  if(!vaga&&!forcar)return; /* cercado: continua no carro em vez de ficar preso */
  const [dx,dz]=vaga??vagas[0];
  CTX.deixarVeiculo(CTX.carro);
  CTX.carro.modo='parado';CTX.carro=null;CTX.freio=false;CTX.V.v=0;
  CTX.P.x=p.x+dx;CTX.P.z=p.z+dz;CTX.P.y=CTX.ground(CTX.P.x,CTX.P.z,p.y);CTX.P.vy=0;CTX.P.air=false;
  CTX.man.rotation.y=CTX.V.a+Math.PI/2;CTX.man.position.set(CTX.P.x,CTX.P.y,CTX.P.z);CTX.man.visible=true;
  CTX.yaw=CTX.V.a-Math.PI/2;
}
/* correção para tirar um círculo de dentro de um retângulo girado (quinas arredondadas) */
function empurrao(px,pz,o){
  const dx=px-o.x,dz=pz-o.z,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;
  const ax=lx-THREE.MathUtils.clamp(lx,-o.hw,o.hw),az=lz-THREE.MathUtils.clamp(lz,-o.hd,o.hd),d=Math.hypot(ax,az);
  let ex,ez;
  if(d>1e-6){
    if(d>=RAIO)return null;
    ex=ax/d*(RAIO-d);ez=az/d*(RAIO-d);
  }else{ /* centro dentro do retângulo: sai pelo lado mais próximo */
    const ox=o.hw+RAIO-Math.abs(lx),oz=o.hd+RAIO-Math.abs(lz);
    ex=ox<oz?Math.sign(lx||1)*ox:0;ez=ox<oz?0:Math.sign(lz||1)*oz;
  }
  return [ex*o.c+ez*o.s,-ex*o.s+ez*o.c];
}
const OBS={x:0,z:0,hw:2.25,hd:.98,c:1,s:0};
const CIRCULOS=[EIXO,0,-EIXO]; /* frente, meio (quina não entra pela porta), traseira */
const TOQUE={k:0,nx:0,nz:0,prof:0},ANT={k:0,nx:0,nz:0,idade:99,quina:0};
/* guarda em TOQUE só o contato mais fundo */
function medir(p,k,fx,fz,o){
  const e=empurrao(p.x+fx*k,p.z+fz*k,o);
  if(!e)return;
  const d=Math.hypot(e[0],e[1]);
  if(d<1e-6)return;
  const nx=e[0]/d,nz=e[1]/d;
  /* de frente/ré a folga é menor que de lado */
  const prof=d-(RAIO-RAIO_PONTA)*Math.abs(nx*fx+nz*fz);
  if(prof>TOQUE.prof){TOQUE.k=k;TOQUE.nx=nx;TOQUE.nz=nz;TOQUE.prof=prof}
}
function contato(p){
  const [fx,fz]=CTX.frente(CTX.V.a);
  TOQUE.prof=0;
  for(const k of CIRCULOS){
    for(const o of CTX.perto(p.x+fx*k,p.z+fz*k))if(!CTX.ignorado(o)&&!o.base&&CTX.vale(o,p.y))medir(p,k,fx,fz,o);
    for(const c of CTX.cars){
      if(c===CTX.carro||c.g.scale.x<.5||Math.abs(c.g.position.y-p.y)>2)continue;
      const q=c.g.position;
      if(Math.abs(q.x-p.x)>5||Math.abs(q.z-p.z)>5)continue;
      OBS.x=q.x;OBS.z=q.z;OBS.c=Math.cos(c.g.rotation.y);OBS.s=Math.sin(c.g.rotation.y);
      medir(p,k,fx,fz,OBS);
    }
  }
  return TOQUE.prof>0;
}
/* resposta normal + tangente; "leve" = só desliza, sem perder velocidade tangencial */
function bater(p,leve){
  let [fx,fz]=CTX.frente(CTX.V.a);
  const {nx,nz,prof}=TOQUE;
  p.x+=nx*(prof+.002);p.z+=nz*(prof+.002);
  const wx=fx*CTX.V.v-fz*CTX.V.l,wz=fz*CTX.V.v+fx*CTX.V.l,vn=wx*nx+wz*nz;
  if(vn>=0)return; /* já está se afastando */
  const impacto=-vn,frontal=impacto/(Math.hypot(wx,wz)||1); /* 0 = raspão, 1 = de frente */
  let tx=wx-vn*nx,tz=wz-vn*nz;
  if(!leve){const atrito=1-Math.min(.25,impacto*(.003+.018*frontal)); /* raspão quase não freia */tx*=atrito;tz*=atrito}
  const rebote=!leve&&impacto>1.5?impacto*.24*CTX.step(.5,.9,frontal):0;
  if(impacto>1.2){
    const f=Math.min(12,impacto),nfr=nx*fx+nz*fz,nlado=-nx*fz+nz*fx;
    CTX.V.sv-=f*.07;CTX.V.arfV+=nfr*f*.09;CTX.V.rolV-=nlado*f*.11;
  }
  /* raspão: alinha o nariz com a parede */
  if(frontal<.85&&Math.hypot(tx,tz)>.3){
    const d=Math.atan2(-tz,tx)-CTX.V.a-(CTX.V.v<0?Math.PI:0),dif=Math.atan2(Math.sin(d),Math.cos(d));
    if(Math.abs(dif)<1.1){CTX.V.a+=dif*Math.min(.3,.06+impacto*.04);[fx,fz]=CTX.frente(CTX.V.a)}
  }
  const sx=tx+nx*rebote,sz=tz+nz*rebote;
  CTX.V.v=sx*fx+sz*fz;CTX.V.l=-sx*fz+sz*fx;
}
function colidir(p){
  ANT.idade++;ANT.quina--;
  if(!contato(p))return;
  /* contato pulando entre pontos, com normais diferentes = quina */
  if(ANT.idade<8&&ANT.k!==TOQUE.k&&ANT.nx*TOQUE.nx+ANT.nz*TOQUE.nz<.7)ANT.quina=12;
  const leve=ANT.quina>0||TOQUE.prof<.02;
  Object.assign(ANT,{k:TOQUE.k,nx:TOQUE.nx,nz:TOQUE.nz,idade:0});
  const fundo=TOQUE.prof>.06;
  bater(p,leve);
  /* 2º passo só em penetração funda e fora de quina */
  if(fundo&&ANT.quina<=0&&contato(p))bater(p,true);
}

/* ===== debug de colisão: tecla B, ?debug=1 ou window.DEBUG_SOLIDS=true ===== */
window.DEBUG_SOLIDS=CTX.URLP.get('debug')=='1';
let debugGrupo=null,debugRodas=null;
function criarDebug(){
  debugGrupo=new THREE.Group();CTX.scene.add(debugGrupo);
  const material=cor=>new THREE.MeshBasicMaterial({color:cor,wireframe:true,depthTest:false,transparent:true,opacity:.6,fog:false,toneMapped:false});
  const o3=new THREE.Object3D(),caixa=new THREE.BoxGeometry(1,1,1);
  /* vermelho = para o carro; verde = fino, o carro atravessa */
  for(const [fino,cor] of[[false,0xff2030],[true,0x20ff70]]){
    const l=CTX.solids.filter(o=>CTX.ignorado(o)===fino),im=new THREE.InstancedMesh(caixa,material(cor),l.length);
    l.forEach((o,i)=>{
      o3.position.set(o.x,CTX.ground(o.x,o.z)+.6,o.z);o3.rotation.y=Math.atan2(o.s,o.c);
      o3.scale.set(o.hw*2,1.2,o.hd*2);o3.updateMatrix();im.setMatrixAt(i,o3.matrix);
    });
    im.frustumCulled=false;debugGrupo.add(im);
  }
  /* azul = limite do mapa para o carro */
  const limite=new THREE.Mesh(caixa,material(0x2090ff));
  limite.position.set(0,.6,-7.75);limite.scale.set(114,1.2,94.5);debugGrupo.add(limite);
  /* amarelo = os 3 círculos de colisão do carro */
  const anel=new THREE.CylinderGeometry(RAIO,RAIO,.1,16,1,true),amarelo=material(0xffe020);
  debugRodas=CIRCULOS.map(()=>{const m=new THREE.Mesh(anel,amarelo);debugGrupo.add(m);return m});
}
function atualizarDebug(){
  const ligado=!!window.DEBUG_SOLIDS;
  if(ligado&&!debugGrupo)criarDebug();
  if(!debugGrupo)return;
  debugGrupo.visible=ligado;
  if(!ligado)return;
  const [fx,fz]=CTX.frente(CTX.V.a);
  debugRodas.forEach((m,i)=>{
    m.visible=!!CTX.carro;
    if(CTX.carro){const p=CTX.carro.g.position,k=CIRCULOS[i];m.position.set(p.x+fx*k,p.y+.4,p.z+fz*k)}
  });
}
addEventListener('keydown',e=>{if(e.code=='KeyB'&&!e.repeat)window.DEBUG_SOLIDS=!window.DEBUG_SOLIDS});
/* no celular: 3 toques rápidos no velocímetro */
let toquesDbg=0,ultimoDbg=0;
addEventListener('pointerdown',e=>{
  if(!CTX.carro||e.clientY<innerHeight-110||Math.abs(e.clientX-innerWidth/2)>70)return;
  toquesDbg=e.timeStamp-ultimoDbg<500?toquesDbg+1:1;ultimoDbg=e.timeStamp;
  if(toquesDbg==3){window.DEBUG_SOLIDS=!window.DEBUG_SOLIDS;toquesDbg=0}
});
}

export function vehicles3(){
CTX.vehicleLights=vehicleLights;
CTX.entrarVeiculo=entrarVeiculo;
CTX.deixarVeiculo=deixarVeiculo;
CTX.piscina=piscina;
CTX.efeitos=efeitos;

/* ===== vehicleLights: um único kit, preso ao carro dirigido ===== */
;CTX.L={manual:null,seta:''};
;CTX.farolAtual=()=>CTX.L.manual??(CTX.luzes.ambiente>=80?1:0);
const lampada=(cor)=>CTX.mat(0x222222,{emissive:cor,emissiveIntensity:0});
const ML={frente:lampada(0xfff0c0),tras:lampada(0xff1a10),re:lampada(0xffffff),esq:lampada(0xff9a10),dir:lampada(0xff9a10)};
const fachoMat=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,map:CTX.tex(64,64,g=>{
  const d=g.createLinearGradient(0,0,64,0);d.addColorStop(0,'#fff0c0');d.addColorStop(1,'#000');
  g.fillStyle=d;g.beginPath();g.moveTo(0,24);g.lineTo(64,0);g.lineTo(64,64);g.lineTo(0,40);g.fill();
})});
const facho=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(.5,0,0),fachoMat);
facho.position.set(2.25,.07,0);
const kit=new THREE.Group(),lampGeo=new THREE.BoxGeometry(.07,.08,.16);
for(const [m,x,z] of[['re',-2.235,-.2],['re',-2.235,.2],['esq',2.215,-.8],['esq',-2.235,-.8],['dir',2.215,.8],['dir',-2.235,.8]])
  CTX.mesh(lampGeo,ML[m],x,.6,z,kit).castShadow=false;
function vehicleLights(t){
  if(!CTX.carro)return;
  const f=CTX.farolAtual(),pisca=Math.floor(t*2.8)%2==0;
  ML.frente.emissiveIntensity=[0,1.6,2.8][f];
  ML.tras.emissiveIntensity=CTX.V.freando?4:f?.7:.1;
  ML.re.emissiveIntensity=CTX.V.re?2:0;
  ML.esq.emissiveIntensity=pisca&&(CTX.L.seta=='se'||CTX.L.seta=='alerta')?3:.08;
  ML.dir.emissiveIntensity=pisca&&(CTX.L.seta=='sd'||CTX.L.seta=='alerta')?3:.08;
  facho.visible=f>0;fachoMat.opacity=f==2?.4:.25;facho.scale.set(f==2?10:5.5,1,f==2?4.2:3);
}
const originais=[];
function entrarVeiculo(c){
  CTX.GAME_STATE.car=c;CTX.GAME_STATE.inCar=true;
  Object.assign(CTX.CAM,{y:c.g.position.y,r:CTX.CAM.raio,alto:0,k:0});CTX.CAM.de.copy(CTX.camera.position);
  CTX.camera.fov=CTX.CAM.fov;CTX.camera.updateProjectionMatrix();
  originais.splice(0,2,c.farois.material,c.lanternas.material);
  c.farois.material=ML.frente;c.lanternas.material=ML.tras;
  c.chassi.add(kit);c.g.add(facho);
  Object.assign(CTX.V,{l:0,grip:8.5,re:false,espera:0,vy:0,sy:0,sv:0,arf:0,arfV:0,rol:0,rolV:0,peso:0,incl:0,areia:c.g.position.z>=CTX.AREIA.z?1:0,yAnt:c.g.position.y,freando:false,gas:false});
  CTX.hud.hidden=false;CTX.joy.hidden=CTX.jumpBtn.hidden=true;document.body.classList.add('dirigindo');
  CTX.emit('enterCar',c);
}
function deixarVeiculo(c){
  CTX.GAME_STATE.car=null;CTX.GAME_STATE.inCar=false;CTX.GAME_STATE.speedKmh=0;CTX.emit('exitCar',c);
  CTX.pitch=CTX.CAM.pitchPe;CTX.camera.fov=55;CTX.camera.updateProjectionMatrix(); /* câmera a pé */
  [c.farois.material,c.lanternas.material]=originais;
  c.chassi.remove(kit);c.g.remove(facho);c.chassi.rotation.set(0,0,0);c.chassi.position.y=c.tun.alt;
  for(const set of Object.values(CTX.dedos))set.clear();
  for(const b of CTX.hud.querySelectorAll('.on'))b.classList.remove('on');
  CTX.L.seta='';CTX.hud.hidden=true;document.body.classList.remove('dirigindo');CTX.joy.hidden=CTX.jumpBtn.hidden=!CTX.touch;CTX.buzinando=false;
}

/* ===== marcas de pneu e fumaça: dois InstancedMesh fixos ===== */
;CTX.zero=new THREE.Matrix4().makeScale(0,0,0);CTX.molde=new THREE.Object3D();
function piscina(geo,m,n){
  const im=new THREE.InstancedMesh(geo,m,n);im.frustumCulled=false;
  for(let i=0;i<n;i++)im.setMatrixAt(i,CTX.zero);CTX.scene.add(im);return im;
}
const marcas=CTX.piscina(new THREE.PlaneGeometry(.42,.14).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x111014,transparent:true,opacity:.45,depthWrite:false}),160);
const fumaca=CTX.piscina(new THREE.IcosahedronGeometry(.5,0),new THREE.MeshBasicMaterial({color:0xd8d2d0,transparent:true,opacity:.28,depthWrite:false}),24);
const nuvens=Array.from({length:24},()=>({vida:0,x:0,y:0,z:0}));
let nMarca=0,nNuvem=0,esperaNuvem=0;
function efeitos(dt){
  esperaNuvem-=dt;
  if(CTX.carro&&Math.abs(CTX.V.l)>1.1&&Math.abs(CTX.V.v)>2){
    const p=CTX.carro.g.position,[fx,fz]=CTX.frente(CTX.V.a),solta=esperaNuvem<0;
    for(const lado of[-CTX.RODA.z,CTX.RODA.z]){
      const x=p.x-fx*CTX.RODA.x-fz*lado,z=p.z-fz*CTX.RODA.x+fx*lado,y=CTX.ground(x,z,p.y)+.035;
      CTX.molde.position.set(x,y,z);CTX.molde.rotation.set(0,CTX.V.a,0);CTX.molde.scale.setScalar(1);CTX.molde.updateMatrix();
      marcas.setMatrixAt(nMarca++%160,CTX.molde.matrix);
      if(solta)Object.assign(nuvens[nNuvem++%24],{vida:1,x,y:y+.15,z});
    }
    if(solta)esperaNuvem=.07;
    marcas.instanceMatrix.needsUpdate=true;
  }
  nuvens.forEach((n,i)=>{
    if(n.vida<=0)return;
    n.vida-=dt*1.6;n.y+=dt*.6;
    CTX.molde.position.set(n.x,n.y,n.z);CTX.molde.rotation.set(0,i,0);CTX.molde.scale.setScalar(n.vida>0?(1.25-n.vida)*.8*Math.min(1,n.vida*3):0);CTX.molde.updateMatrix();
    fumaca.setMatrixAt(i,CTX.molde.matrix);fumaca.instanceMatrix.needsUpdate=true;
  });
}
}

export function vehicles4(){
CTX.updateVehicle=updateVehicle;

/* ===== altura vista pelos pneus: meio-fio vira rampa curta (só o veículo usa) ===== */
const RAMPA=.35;
function chaoCarro(x,z,y){
  const fundo=CTX.chaoSub(x,z,y);
  if(fundo!==null)return fundo;
  const sobe=CTX.rampa(x,z);
  if(sobe!==null)return sobe;
  if(z<-11.4)return CTX.ground(x,z);
  if(z<-10.6)return THREE.MathUtils.lerp(CTX.ground(x,-11.4),0,CTX.step(-11.4,-10.6,z));
  /* calçadão e, depois dele, descida para a areia */
  let h=THREE.MathUtils.lerp(.25*CTX.step(32.8-RAMPA,32.8+RAMPA,z),.15,CTX.step(37.2-RAMPA,37.2+RAMPA,z));
  for(const [c,d] of CTX.ZB){
    const dz=Math.min(z-c,d-z);
    if(dz<=-RAMPA)continue;
    for(const [a,b] of CTX.XB)h=Math.max(h,.3*CTX.step(-RAMPA,RAMPA,Math.min(dz,x-a,b-x)));
  }
  return Math.max(h,.3*CTX.step(-RAMPA,RAMPA,Math.min(x-CTX.XB[1][0],CTX.XB[3][1]-x,z-CTX.ZB[0][0],CTX.ZB[1][1]-z)));
}
/* ===== areia: ajuste aqui ===== */
;CTX.AREIA={
  z:37.5,      /* onde começa */
  teto:12,     /* velocidade máxima (m/s); no asfalto é TOPO */
  arrasto:.9,  /* perda extra de velocidade */
  freio:9,     /* quão rápido desce até o teto */
  solto:.4,    /* 0 a 1: quanto a aderência cai */
  peso:.22,    /* 0 a 1: quanto o esterço fica pesado */
  afunda:.08   /* quanto o carro afunda */
};
/* ===== vehiclePhysics: simcade, deriva e suspensão ===== */
const TOPO=29,TOPO_NITRO=40,TOPO_RE=8.3, /* m/s: ~105, ~144 e ~30 km/h */
  MARCHAS=[7,13,20], /* trocas (m/s) */
  TORQUE=[[0,5.8],[7,5.2],[13,3.8],[20,2.6],[29,1.3],[40,.8]]; /* aceleração (m/s²) por velocidade */
function torque(v){
  let i=1;while(i<TORQUE.length-1&&v>TORQUE[i][0])i++;
  const [a,x]=TORQUE[i-1],[b,y]=TORQUE[i];
  return x+(y-x)*THREE.MathUtils.clamp((v-a)/(b-a),0,1);
}
function vehiclePhysics(dt){
  dt=Math.min(dt,.05);
  const clamp=THREE.MathUtils.clamp,ent=(a,b,h)=>CTX.keys[a]||CTX.keys[b]||CTX.segurado(h)?1:0;
  const gas=ent('KeyW','ArrowUp','gas')&&1,re=ent('KeyS','ArrowDown','re'),mao=!!(CTX.keys.Space||CTX.segurado('mao'));
  const vol=clamp(ent('KeyD','ArrowRight','dir')-ent('KeyA','ArrowLeft','esq'),-1,1);
  let v=CTX.V.v;const antes=v,perde=q=>v-=Math.sign(v)*Math.min(Math.abs(v),q*dt);
  CTX.V.acel=(CTX.V.acel??0)+(gas-(CTX.V.acel??0))*Math.min(1,dt*(gas?3.5:10)); /* pé no acelerador, sem tranco */
  if(CTX.V.re){
    if(re)v-=3.5*dt;
    else if(gas){if(v<-.2)v=Math.min(0,v+11*dt);else CTX.V.re=false}
  }else{
    if(re){
      if(v>.3)v=Math.max(0,v-(6+5*Math.min(1,(CTX.V.pedal=(CTX.V.pedal??0)+dt*3)))*dt); /* freio ganha força */
      else{perde(11);if((CTX.V.espera+=dt)>.35)CTX.V.re=true}
    }else CTX.V.espera=0;
    if(gas)v+=(v<0?11:torque(v)*(.4+.6*CTX.V.acel))*dt;
  }
  if(!re)CTX.V.pedal=0;
  if(!gas&&!re)perde(.55+.0017*v*v); /* rolamento + ar: embala */
  if(mao)perde(4);
  /* ladeira: pesa na subida, embala na descida (parado não escorrega) */
  if(gas||Math.abs(v)>.6)v-=Math.sin(CTX.carro.g.rotation.z)*3.5*dt;
  /* solavanco leve na troca de marcha */
  const m=MARCHAS.filter(x=>v>x).length;
  if(m>(CTX.V.m??0)&&gas)CTX.V.arfV-=.3;
  CTX.V.m=m;
  /* areia fofa: V.areia vai de 0 (asfalto) a 1 */
  CTX.V.areia+=((CTX.carro.g.position.z>=CTX.AREIA.z?1:0)-CTX.V.areia)*Math.min(1,dt*4);
  const areia=CTX.V.areia,teto=TOPO-(TOPO-CTX.AREIA.teto)*areia+(CTX.TUN.boost?TOPO_NITRO-TOPO:0);
  if(CTX.TUN.boost)v+=8*dt;
  perde(CTX.AREIA.arrasto*(1+.08*Math.abs(v))*areia);
  if(v>teto)v=Math.max(teto,v-CTX.AREIA.freio*dt);
  v=clamp(v,-TOPO_RE,TOPO_NITRO);
  CTX.V.gas=!!(CTX.V.re?re:gas);CTX.V.freando=mao||!!(CTX.V.re?gas:re);

  /* aderência: micro-deslize em alta; no freio de mão a traseira solta aos poucos */
  const rapido=Math.min(1,Math.abs(v)/25);
  const aderencia=mao?1.6:(8-3*Math.abs(CTX.V.esterco)*rapido)*(1-CTX.AREIA.solto*areia);
  CTX.V.grip+=(aderencia-CTX.V.grip)*Math.min(1,dt*(mao?4.5:1.8));
  CTX.V.esterco+=(vol-CTX.V.esterco)*Math.min(1,dt*(vol?6-3.2*rapido:8)*(1-.35*areia));
  let [fx,fz]=CTX.frente(CTX.V.a);
  const wx=fx*v-fz*CTX.V.l,wz=fz*v+fx*CTX.V.l; /* velocidade no mundo */
  /* modelo de bicicleta: roda vira menos em alta, limitado pela força lateral dos pneus */
  const roda=CTX.V.esterco*.62/(1+(v/14)**2),lim=(mao?16:11)/Math.max(4,Math.abs(v));
  const giro=clamp(v/2.7*Math.tan(roda)*(mao?1.5:1),-lim,lim)*(1-CTX.AREIA.peso*areia);
  CTX.V.a-=giro*dt;[fx,fz]=CTX.frente(CTX.V.a);
  CTX.V.v=wx*fx+wz*fz;CTX.V.l=(-wx*fz+wz*fx)*Math.exp(-CTX.V.grip*dt);

  const g=CTX.carro.g,p=g.position;
  /* passos de até 0,5 m: não atravessa muro em alta velocidade */
  const passos=Math.max(1,Math.ceil(Math.hypot(CTX.V.v,CTX.V.l)*dt/.5));
  for(let i=0;i<passos;i++){
    const [ax,az]=CTX.frente(CTX.V.a);
    p.x+=(ax*CTX.V.v-az*CTX.V.l)*dt/passos;p.z+=(az*CTX.V.v+ax*CTX.V.l)*dt/passos;
    CTX.colidir(p);
  }
  [fx,fz]=CTX.frente(CTX.V.a);
  p.x=clamp(p.x,-57,57);p.z=clamp(p.z,-55,47.5);
  if(p.z>=47.5)CTX.V.v*=Math.exp(-3*dt); /* beira d'água segura o carro */
  if(p.z<-11){ /* no morro, desliza na guia das ladeiras */
    const r=CTX.ladeiraPerto(p.x,p.z);
    if(r.d>3&&r.d<5){
      /* guia suave só na beira da ladeira (2.2 a 4.8); além disso o carro é livre */
      const q=(r.d-3)*Math.min(1,dt*1.5)/r.d;
      p.x+=(r.x-p.x)*q;p.z+=(r.z-p.z)*q;
    }
  }
  /* terreno sob os quatro cantos */
  const alt=(a,l)=>chaoCarro(p.x+fx*a-fz*l,p.z+fz*a+fx*l,p.y);
  const de=alt(CTX.RODA.x,-CTX.RODA.z),dd=alt(CTX.RODA.x,CTX.RODA.z),te=alt(-CTX.RODA.x,-CTX.RODA.z),td=alt(-CTX.RODA.x,CTX.RODA.z),s=Math.min(1,dt*14);
  p.y+=((de+dd+te+td)/4-CTX.AREIA.afunda*CTX.V.areia-p.y)*s;
  g.rotation.y=CTX.V.a;
  g.rotation.z+=(Math.atan2((de+dd-te-td)/2,2*CTX.RODA.x)-g.rotation.z)*s;
  g.rotation.x+=(clamp(Math.atan2((de+te-dd-td)/2,2*CTX.RODA.z),-.2,.2)-g.rotation.x)*s;
  /* carroceria: molas macias de altura, arfagem e rolagem */
  const vy=(p.y-CTX.V.yAnt)/dt;CTX.V.yAnt=p.y;
  CTX.V.sv+=clamp((CTX.V.vy-vy)*.3,-1.2,1.2);CTX.V.vy=vy;
  const alto=CTX.carro.tun.alt>0;CTX.V.sv+=(-(alto?60:95)*CTX.V.sy-(alto?8.5:10.5)*CTX.V.sv)*dt;CTX.V.sy+=CTX.V.sv*dt;
  if(CTX.V.sy<-.12||CTX.V.sy>.1){CTX.V.sy=clamp(CTX.V.sy,-.12,.1);CTX.V.sv*=.3}
  CTX.V.arfV+=(-110*CTX.V.arf-11*CTX.V.arfV)*dt;CTX.V.arf=clamp(CTX.V.arf+CTX.V.arfV*dt,-.12,.12);
  CTX.V.rolV+=(-110*CTX.V.rol-11*CTX.V.rolV)*dt;CTX.V.rol=clamp(CTX.V.rol+CTX.V.rolV*dt,-.14,.14);
  const c=CTX.carro.chassi,k=Math.min(1,dt*6);
  c.position.y=CTX.V.sy+CTX.carro.tun.alt;
  CTX.V.peso+=(clamp((v-antes)/dt*.008,-.1,.05)-CTX.V.peso)*k;
  CTX.V.incl+=(clamp(-giro*CTX.V.v*.011,-.14,.14)-CTX.V.incl)*k;
  c.rotation.z=(CTX.V.peso+CTX.V.arf)*.4; /* carro longo: menos balanço visual */
  c.rotation.x=(CTX.V.incl+CTX.V.rol)*.5;
  /* rodas: rolamento (o eixo da roda é o Z local) e esterço dianteiro */
  for(const r of Object.values(CTX.carro.rodas))r.rotation.z=(r.rotation.z-CTX.V.v*dt/CTX.RODA.r)%(Math.PI*2);
  for(const s of CTX.carro.steerGroup)s.rotation.y=-CTX.V.esterco*.52*(1-.4*Math.min(1,Math.abs(CTX.V.v)/18));
  CTX.P.x=p.x;CTX.P.y=p.y;CTX.P.z=p.z;
}
;CTX.kmhAntes=undefined;let marchaAntes;let estadoAntes;let faseAntes;let giroAntes;
function updateVehicle(dt,t){
  if(CTX.carro){
    if(CTX.TUN.aberta)CTX.TUN.camera(dt);
    else{vehiclePhysics(dt);CTX.cameraCarro(dt)}
  }
  CTX.TUN.update(dt,t);CTX.DEL.update(dt,t);
  const rpm=CTX.vehicleAudio();
  CTX.vehicleLights(t);CTX.efeitos(dt);
  if(!CTX.carro)return;
  const kmh=Math.round(Math.hypot(CTX.V.v,CTX.V.l)*3.6),marcha=CTX.V.re?'R':Math.abs(CTX.V.v)<.2&&!CTX.V.gas?'N':'D';
  if(kmh!==CTX.kmhAntes)CTX.$('vel').textContent=CTX.kmhAntes=kmh;
  if(marcha!==marchaAntes)CTX.$('marcha').textContent=marchaAntes=marcha;
  /* só escreve no DOM quando o estado muda */
  const farol=CTX.farolAtual(),noite=CTX.luzes.ambiente>=80?1:0,estado=farol+CTX.L.seta+noite;
  if(estado!==estadoAntes){estadoAntes=estado;Object.assign(CTX.hud.dataset,{farol,seta:CTX.L.seta,noite})}
  const fase=Math.floor(t*2.8)%2==0; /* mesma fase das lâmpadas 3D */
  if(fase!==faseAntes)CTX.hud.classList.toggle('fase',faseAntes=fase);
  const giro=Math.round(rpm*100);
  if(giro!==giroAntes)CTX.$('rpm').style.strokeDashoffset=100-(giroAntes=giro);
}

;CTX.ROUPAS=[{},{camisa:0xf5f5f5,baixo:'calca',corBaixo:0x3a5a8c},{camisa:0x18181c,corBaixo:0x6b6f76},
  {camisa:0x1fa0d8,regata:true,corBaixo:0x20242c},{camisa:0xd8452f,estampada:true,corBaixo:0xd8c9a0}];
}

export function vehicles5(){
/* ===== MÓDULO: viaturas, policial e sinalizadores ===== */
;CTX.DEL={};
{
  const luz=c=>new THREE.MeshBasicMaterial({color:c});
  const verm=luz(0xff2020),azul=luz(0x2060ff),vOff=luz(0x5a1414),aOff=luz(0x142a5a);
  const faixa=new THREE.MeshStandardMaterial({roughness:.4,map:CTX.tex(256,64,g=>{g.fillStyle='#eef1f4';g.fillRect(0,0,256,64);g.fillStyle='#14254a';g.textAlign='center';g.font='900 40px sans-serif';g.fillText('POLÍCIA',128,47)})});
  const porta=new THREE.PlaneGeometry(1.55,.4),teto=new THREE.BoxGeometry(1,.04,1.3),lamp=new THREE.BoxGeometry(.28,.12,.45),branca=CTX.mat(0xeef1f4,{roughness:.35});
  const viaturas=[46.5,53.5].map(x=>{
    CTX.car('x',CTX.SZ[2],1,.8,0x10141c);const c=CTX.cars.at(-1);c.modo='parado';c.g.position.set(x,0,-14.6);c.g.rotation.y=-Math.PI/2;
    for(const lado of[1,-1]){const o=CTX.mesh(porta,faixa,.05,.62,lado*.975,c.chassi);o.rotation.y=lado>0?0:Math.PI;o.castShadow=false}
    CTX.mesh(teto,branca,-.3,1.43,0,c.chassi).castShadow=false;
    const giro=[-.3,.3].map(z=>CTX.mesh(lamp,z<0?vOff:aOff,-.25,1.51,z,c.chassi));
    return {c,giro};
  });
  const entrada=[[-1,verm],[1,azul]].map(([k,m])=>{const o=CTX.mesh(new THREE.SphereGeometry(.16,10,8),m.clone(),50+k*1.9,3.55,-18.3);o.castShadow=false;return o});
  const j=CTX.montarCorpo({...CTX.CFG,camisa:0x17233f,baixo:'calca',corBaixo:0x10141c,corPe:0x111111,chapeu:'bone',corChapeu:0x101a30},CTX.PECA);
  const X=46.6,Z=-23.6;j.raiz.position.set(X,0,Z);CTX.scene.add(j.raiz);CTX.animar(j,0,0,0);
  CTX.mesh(new THREE.BoxGeometry(.07,.09,.02),CTX.mat(0xd4a72c,{metalness:.8,roughness:.3}),.09,1.36,.15,j.raiz);
  let olhar=0;
  CTX.DEL.update=(dt,t)=>{
    const pisca=Math.floor(t*5)%2;
    for(const {c,giro} of viaturas){const on=c===CTX.carro&&CTX.farolAtual()>0;giro[0].material=on&&pisca?verm:vOff;giro[1].material=on&&!pisca?azul:aOff}
    /* sirene junto com o giroflex */
    if(CTX.sireneGanho)CTX.sireneGanho.gain.setTargetAtTime(viaturas.some(v=>v.c===CTX.carro)&&CTX.farolAtual()>0?.6:0,CTX.A.ctx.currentTime,.08);
    const forca=.35+CTX.luzes.ambiente/100;
    entrada[0].material.color.setRGB(forca*(Math.floor(t)%2?1.4:.5),0,0);entrada[1].material.color.setRGB(0,.1*forca,forca*(Math.floor(t)%2?.5:1.8));
    j.raiz.visible=Math.hypot(CTX.camera.position.x-X,CTX.camera.position.z-Z)<40;
    if(!j.raiz.visible)return;
    const dx=CTX.P.x-X,dz=CTX.P.z-Z,perto=CTX.walking&&!CTX.carro&&Math.hypot(dx,dz)<6;
    olhar+=((perto?THREE.MathUtils.clamp(Math.atan2(dx,dz),-1.1,1.1):Math.sin(t*.3)*.3)-olhar)*Math.min(1,dt*3);
    j.tronco.position.y=Math.sin(t*1.65)*.005;j.tronco.rotation.y=olhar*.15;j.cabeca.rotation.set(perto?0:.12,olhar*.75,0);
    j.raiz.updateMatrixWorld(true);
    const gesto=Math.max(0,Math.sin(t*.5))**6;
    for(const l of j.lados)CTX.braco(j,l,X+l.s*.22,1.16+(l.s>0?gesto*.2:0),Z+.34);
  };
}

/* ===== MÓDULO: tuning ===== */
;CTX.TUN={aberta:false,boost:false,carga:1,ang:.7};
{
  const unir=l=>mergeGeometries(l.map(g=>g.index?g.toNonIndexed():g));
  const aro=(r,t,z)=>new THREE.TorusGeometry(r,t,8,28).translate(0,0,z);
  const cubo=(r,z,n=14)=>new THREE.CylinderGeometry(r,r,.05,n).rotateX(Math.PI/2).translate(0,0,z);
  const raios=(n,l,w,z,giro=0)=>Array.from({length:n},(_,i)=>new THREE.BoxGeometry(l,w,.022).translate(l/2+.03,0,0).rotateZ(giro).translate(0,0,z).rotateZ(i*Math.PI*2/n));
  const orbital=z=>{
    const f=new THREE.Shape().absarc(0,0,.25,0,Math.PI*2);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;f.holes.push(new THREE.Path().absellipse(Math.cos(a)*.165,Math.sin(a)*.165,.048,.033,0,Math.PI*2,true,a))}
    return new THREE.ExtrudeGeometry(f,{depth:.025,bevelEnabled:false,curveSegments:10}).translate(0,0,z-.012);
  };
  const lados=f=>unir([-.1,.1].flatMap(f));
  const cromo=CTX.mat(0xffffff,{metalness:1,roughness:.06,envMapIntensity:3}),grafite=CTX.mat(0x4b5058,{metalness:.8,roughness:.35});
  const RODAS=[[CTX.C.liga,CTX.G.cromo],
    [lados(z=>[aro(.245,.016,z),cubo(.05,z),...raios(10,.21,.014,z,.3),...raios(10,.21,.014,z,-.3)]),grafite],
    [lados(z=>[orbital(z),cubo(.06,z*1.15)]),CTX.G.cromo],
    [lados(z=>[aro(.262,.038,z*1.3),aro(.19,.014,z),cubo(.085,z*1.2,6),...raios(6,.2,.065,z)]),cromo]];
  for(const c of CTX.cars){const m=c.chassi.children[0];m.material=m.material.clone();c.tun={roda:0,alt:0,nitro:false}}

  const chamas=new THREE.Group(),cone=(r,l)=>new THREE.ConeGeometry(r,l,8,1,true).rotateZ(Math.PI/2).translate(-l/2,0,0);
  const fogo=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending});
  const gl=cone(.13,.95),gc=cone(.07,.5),ml=fogo(0xff7a18),mc=fogo(0x38a8ff);
  for(const z of[-.52,.52])for(const [g,m] of[[gl,ml],[gc,mc]]){const o=new THREE.Mesh(g,m);o.position.set(-2.28,.37,z);chamas.add(o)}
  chamas.visible=false;

  const css=document.createElement('style');css.textContent=`
  #tun{position:fixed;z-index:20;right:max(10px,env(safe-area-inset-right,0px));top:8px;bottom:8px;width:min(250px,42vw);overflow:auto;box-sizing:border-box;padding:12px;border-radius:16px;background:rgba(10,14,22,.72);backdrop-filter:blur(10px);border:1px solid #ffffff26;border-top:3px solid #22d3ee;color:#fff;font:600 13px system-ui,sans-serif}
  #tun h3{margin:6px 0 5px;font-size:13px;color:#9bdcea}#tun div{display:flex;flex-wrap:wrap;gap:6px}
  #tun button{position:static;margin:0}
  #tun button,#abrirTun{font:inherit;color:#fff;background:#ffffff14;border:1px solid #ffffff2e;border-radius:10px;padding:8px 10px}
  #tun button.sel{border-color:#22d3ee;background:#22d3ee40}#tun .cor{width:34px;height:34px;padding:0;border-radius:50%;border-width:2px}#tun .cor.sel{box-shadow:0 0 0 3px #22d3ee}
  #tun .fim{width:100%;margin-top:10px;background:#16a34a}
  #abrirTun{position:fixed;z-index:19;left:50%;top:20%;transform:translateX(-50%);background:#0b1220e6;border-color:#22d3ee;padding:12px 18px}
  #tun[hidden],#abrirTun[hidden],#hud [data-k=nitro][hidden],#nbar[hidden]{display:none}
  #hud [data-k=nitro]{width:clamp(52px,10vh,68px);height:clamp(52px,10vh,68px);border-radius:50%;font-size:26px;border-color:#38bdf8}#hud [data-k=nitro].on{background:#f9731666}
  #painel #nbar{position:absolute;left:8%;right:8%;top:-8px;height:5px;border-radius:3px;background:#0009;overflow:hidden}#nbar i{display:block;height:100%;background:linear-gradient(90deg,#38bdf8,#f97316);transform-origin:left}
  @media (orientation:portrait){#tun{left:8px;right:8px;top:auto;width:auto;max-height:50vh}}`;
  document.head.append(css);
  const painel=document.createElement('section');painel.id='tun';painel.hidden=true;
  const abrir=document.createElement('button');abrir.id='abrirTun';abrir.textContent='🔧 Abrir Oficina / Tuning';abrir.hidden=true;
  document.body.append(painel,abrir);
  const nbar=document.createElement('div');nbar.id='nbar';nbar.innerHTML='<i></i>';CTX.$('painel').append(nbar);
  const btN=CTX.hud.querySelector('[data-k=nitro]');btN.hidden=nbar.hidden=true;

  const secoes=[['Pintura','cor',[['Verde','#16a34a'],['Amarelo','#eab308'],['Azul','#2563eb'],['Preto','#141619'],['Branco','#f1f5f9']]],
    ['Rodas','roda',[['Original',0],['Multiraios',1],['Orbital',2],['Cromada',3]]],
    ['Suspensão','alt',[['Original',0],['Rebaixada',-.09],['Off-Road',.16]]],
    ['Kit Nitro','nitro',[['Sem Nitro',false],['Nitro Instalado',true]]]];
  for(const [titulo,k,ops] of secoes){
    const h=document.createElement('h3'),d=document.createElement('div');h.textContent=titulo;d.dataset.k=k;
    for(const [nome,v] of ops){
      const b=document.createElement('button');b.v=v;
      if(k=='cor'){b.className='cor';b.style.background=v;b.title=nome;b.setAttribute('aria-label',nome)}else b.textContent=nome;
      b.onclick=()=>{
        const c=CTX.carro;
        if(k=='cor'){const m=c.chassi.children[0].material;m.color.set(v);m.emissive.copy(m.color);c.tun.cor=v}else c.tun[k]=v;
        if(k=='roda')for(const r of Object.values(c.rodas))[r.children[1].geometry,r.children[1].material]=RODAS[v];
        if(k=='nitro')CTX.TUN.carga=1;
        marcar();
      };
      d.append(b);
    }
    painel.append(h,d);
  }
  const marcar=()=>{for(const d of painel.querySelectorAll('div'))for(const b of d.children)b.classList.toggle('sel',CTX.carro.tun[d.dataset.k]===b.v)};
  const fim=document.createElement('button');fim.className='fim';fim.textContent='Concluir / Sair';painel.append(fim);
  const abre=sim=>{
    CTX.TUN.aberta=sim;painel.hidden=!sim;CTX.hud.hidden=sim;CTX.TUN.boost=false;
    for(const set of Object.values(CTX.dedos))set.clear();for(const b of CTX.hud.querySelectorAll('.on'))b.classList.remove('on');
    CTX.V.v=CTX.V.l=CTX.V.esterco=0;CTX.V.re=CTX.V.gas=false;
    if(sim){
      marcar();CTX.TUN.ang=.6;CTX.V.a=-Math.PI/2;
      const g=CTX.carro.g;g.position.x=CTX.P.x=CTX.OF.x;g.position.z=CTX.P.z=CTX.OF.z;g.rotation.set(0,CTX.V.a,0);
      CTX.carro.chassi.children[0].material.emissiveIntensity=.22;
      CTX.carro.chassi.children[0].material.emissive.copy(CTX.carro.chassi.children[0].material.color);
    }else{
      CTX.carro.chassi.children[0].material.emissive.setHex(0);CTX.camera.clearViewOffset();CTX.yaw=CTX.V.a-Math.PI/2;CTX.CAM.k=0;CTX.CAM.de.copy(CTX.camera.position)}
  };
  abrir.onclick=()=>CTX.carro&&abre(true);fim.onclick=()=>abre(false);
  CTX.TUN.camera=dt=>{
    CTX.TUN.ang+=CTX.drags.size?0:dt*.3;
    const p=CTX.carro.g.position,w=innerWidth,h=innerHeight,q=1.15*Math.sin(CTX.TUN.ang);
    CTX.camera.position.set(p.x+THREE.MathUtils.clamp(Math.sin(q)*6.8,-5.4,5.4),p.y+2.3,p.z+Math.cos(q)*6.8);
    CTX.camera.lookAt(p.x,p.y+.6,p.z);
    const fov=w>h?55:76;if(CTX.camera.fov!==fov){CTX.camera.fov=fov;CTX.camera.updateProjectionMatrix()}
    if(w>h)CTX.camera.setViewOffset(w,h,painel.offsetWidth/2,0,w,h);else CTX.camera.setViewOffset(w,h,0,painel.offsetHeight/2,w,h);
    CTX.carro.chassi.position.y+=(CTX.carro.tun.alt-CTX.carro.chassi.position.y)*Math.min(1,dt*6);CTX.carro.chassi.rotation.set(0,0,0);
  };
  CTX.TUN.update=(dt,t)=>{
    abrir.hidden=!(CTX.carro&&!CTX.TUN.aberta&&Math.hypot(CTX.P.x-CTX.OF.x,CTX.P.z-CTX.OF.z)<1.8&&Math.abs(CTX.V.v)<1.5&&CTX.P.y>-1);
    const tem=!!CTX.carro&&CTX.carro.tun.nitro&&!CTX.TUN.aberta;
    btN.hidden=nbar.hidden=!tem;
    const quer=tem&&!!(CTX.keys.ShiftLeft||CTX.keys.ShiftRight||CTX.segurado('nitro'))&&!!CTX.V.gas&&!CTX.V.re;
    /* gasta em ~3,5 s; recarrega em ~9 s; precisa de um mínimo para religar */
    CTX.TUN.boost=quer&&CTX.TUN.carga>(CTX.TUN.boost?0:.1);
    if(CTX.TUN.boost)CTX.TUN.carga=Math.max(0,CTX.TUN.carga-dt/3.5);else if(!CTX.segurado('nitro'))CTX.TUN.carga=Math.min(1,CTX.TUN.carga+dt/9);
    if(tem)nbar.firstChild.style.transform=`scaleX(${CTX.TUN.carga})`;
    if(CTX.TUN.boost){CTX.carro.chassi.add(chamas);chamas.children.forEach((o,i)=>o.scale.x=.75+.35*Math.abs(Math.sin(t*37+i*2)))}
    chamas.visible=CTX.TUN.boost;
  };
}
}
