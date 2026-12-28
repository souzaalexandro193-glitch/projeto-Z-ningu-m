import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CTX} from './config.js';

export function interiors1(){
CTX.alternarPorta=alternarPorta;
CTX.updateCasa=updateCasa;
CTX.alternarPortao=alternarPortao;
CTX.updateGaragem=updateGaragem;
CTX.prenderCamera=prenderCamera;
CTX.chaoSub=chaoSub;
CTX.updateEmpresa=updateEmpresa;
/* ===== MÓDULO: casa do protagonista ===== */
;CTX.CASA={x0:CTX.Q_CASA.X(CTX.C0.x0),x1:CTX.Q_CASA.X(CTX.C0.x1),z0:CTX.Q_CASA.Z(CTX.C0.z0),z1:CTX.Q_CASA.Z(CTX.C0.z1),varanda:CTX.Q_CASA.Z(CTX.C0.varanda),piso:CTX.C0.piso,meio:CTX.Q_CASA.Z(CTX.C0.meio)};
;CTX.PORTA={a:CTX.Q_CASA.X(CTX.D0.a),b:CTX.Q_CASA.X(CTX.D0.b),z:CTX.Q_CASA.Z(CTX.D0.z),aberta:false,ang:0};
;CTX.isInsideHouse=(x,z)=>x>CTX.CASA.x0&&x<CTX.CASA.x1&&z>CTX.CASA.z0&&z<CTX.CASA.z1;
;CTX.solidoCasa=(x,z,hw,hd,top=3.4)=>{CTX.solid(x,z,hw,hd,0,top);const o=CTX.solids[CTX.solids.length-1];o.duro=true;return o};
const bloco=(g,c,xa,xb,ya,yb,za,zb)=>CTX.add(g,c,(xa+xb)/2,(ya+yb)/2,(za+zb)/2,xb-xa,yb-ya,zb-za);
const vidros=[];
{
  const {add,bloco,solidoCasa,halo}=CTX.Q_CASA,PORTA=CTX.PLANTA.porta,GARAGEM=CTX.PLANTA.garagem;
  const {x0,x1,z0,z1,varanda,piso,meio}=CTX.PLANTA.casa,T=.25,topo=piso+2.7,REB=0xf4d98a;
  const trecho=(eixoX,f,a,b,ya,yb,c,g)=>eixoX?bloco(g,c,a,b,ya,yb,f,f+T):bloco(g,c,f,f+T,ya,yb,a,b);
  /* parede com janela opcional [ja,jb]; a colisão cobre o trecho inteiro */
  function parede(eixoX,f,a,b,ja,jb,c=REB,g='casa'){
    if(ja===undefined)trecho(eixoX,f,a,b,piso,topo,c,g);
    else{
      trecho(eixoX,f,a,ja,piso,topo,c,g);trecho(eixoX,f,jb,b,piso,topo,c,g);
      trecho(eixoX,f,ja,jb,piso,piso+.95,c,g);trecho(eixoX,f,ja,jb,piso+2.1,topo,c,g);
      const l=jb-ja,m=(ja+jb)/2;
      vidros.push(new THREE.BoxGeometry(eixoX?l:.04,1.15,eixoX?.04:l).translate(eixoX?m:f+T/2,piso+1.525,eixoX?f+T/2:m));
      for(const y of[.95,2.1])trecho(eixoX,f,ja-.06,jb+.06,piso+y-.04,piso+y+.04,0xf5f0e6,'box');
      trecho(eixoX,f,m-.025,m+.025,piso+.95,piso+2.1,0xf5f0e6,'box');
    }
    if(eixoX)solidoCasa((a+b)/2,f+T/2,(b-a)/2,T/2);else solidoCasa(f+T/2,(a+b)/2,T/2,(b-a)/2);
  }
  parede(true,z0,x0,x1);
  parede(false,x0,z0+T,z1-T,13.7,15.2);
  parede(false,x1-T,z0+T,z1-T,10.4,11.8);
  parede(true,z1-T,x0,PORTA.a,13.6,15.6);
  parede(true,z1-T,PORTA.b,x1);
  bloco('casa',REB,PORTA.a,PORTA.b,piso+2.15,topo,z1-T,z1); /* bandeira sobre a porta */
  parede(true,meio-T/2,x0+T,17,undefined,undefined,0xf3ead8);
  parede(true,meio-T/2,18.5,x1-T,undefined,undefined,0xf3ead8);
  bloco('casa',0xf3ead8,17,18.5,piso+2.3,topo,meio-T/2,meio+T/2);
  /* piso, degrau, forro, telhado e varanda */
  bloco('box',0xb98a62,x0,x1,.3,piso,z0,z1);
  bloco('box',0xc9bfae,x0,x1,.3,piso,z1,varanda);
  bloco('box',0xbdb6aa,x0,x1,.3,.325,varanda,varanda+.3);
  bloco('box',0xf5f0e6,x0,x1,topo,topo+.08,z0,z1);
  add('roof',0xc4623f,(x0+x1)/2,topo+.73,(z0+z1)/2,x1-x0+.9,1.3,z1-z0+.9);
  bloco('beiral',0xc4623f,x0-.2,x1+.2,2.8,2.92,z1,varanda+.15);
  for(const x of[x0+.15,x1-.15]){bloco('box',0xf5f0e6,x-.07,x+.07,piso,2.8,varanda-.18,varanda-.04);solidoCasa(x,varanda-.11,.08,.08)}
  /* quintal: muro, grade e portão aberto (x 17.1 a 18.9) */
  for(const x of[11.3]){bloco('muro',0xffffff,x-.11,x+.11,.3,1.3,9.2,19.1);solidoCasa(x,14.15,.12,4.95,1.3)}
  for(const [a,b] of[[11.3,17.1],[18.9,GARAGEM.x0]]){
    bloco('casa',0xf1e3cc,a,b,.3,.85,19,19.2);solidoCasa((a+b)/2,19.1,(b-a)/2,.11,1.5);
    for(let x=a+.15;x<b;x+=.2)bloco('box',0x2e2a33,x-.018,x+.018,.85,1.45,19.08,19.12);
    bloco('box',0x2e2a33,a,b,1.38,1.43,19.08,19.12);
  }
  for(const x of[17.1,18.9]){bloco('casa',0xf1e3cc,x-.13,x+.13,.3,1.65,18.97,19.23);solidoCasa(x,19.1,.13,.13,1.65)}
  for(const x of[17.06,18.94]){
    for(let z=18.15;z<18.95;z+=.16)bloco('box',0x2e2a33,x-.018,x+.018,.4,1.45,z,z+.036);
    for(const y of[.5,1.35])bloco('box',0x2e2a33,x-.02,x+.02,y,y+.05,18.15,18.97);
  }
  bloco('box',0xd8d0c0,17.1,18.9,.3,.31,17.7,19.2); /* caminho */
  /* quarto: cama, guarda-roupa e tapete */
  const mov=(c,xa,xb,ya,yb,za,zb)=>bloco('box',c,xa,xb,piso+ya,piso+yb,za,zb);
  mov(0x6d4330,12.3,14.4,0,.32,9.7,11.2);mov(0xf2f2ec,12.35,14.35,.32,.5,9.75,11.15);
  mov(0x3f86c6,13.1,14.37,.5,.54,9.73,11.17);mov(0xffffff,12.45,12.9,.5,.62,10.05,10.85);
  mov(0x6d4330,12.25,12.35,0,.95,9.7,11.2);solidoCasa(13.35,10.45,1.08,.77,.9);
  mov(0x8a5a32,14.9,16.4,0,2,9.66,10.2);mov(0x3b2a20,15.64,15.66,.1,1.9,10.2,10.21);solidoCasa(15.65,9.93,.75,.28,2.35);
  mov(0xb5533a,14.9,17.1,0,.012,10.8,12.2);
  /* sala: sofá, mesa de centro, rack com TV */
  mov(0x2f7a5a,12.3,13.1,0,.42,13.6,15.4);mov(0x286a4e,12.3,12.55,.42,.9,13.6,15.4);
  for(const z of[13.6,15.22])mov(0x286a4e,12.55,13.1,.42,.62,z,z+.18);
  solidoCasa(12.7,14.5,.42,.92,1.3);
  mov(0x8a5a32,13.65,14.25,.36,.42,14.1,14.9);mov(0x6d4330,13.85,14.05,0,.36,14.35,14.65);solidoCasa(13.95,14.5,.3,.4,.8);
  mov(0x6d4330,15.6,16.05,0,.5,13.85,15.15);mov(0x1a1c22,15.77,15.87,.56,1.22,13.95,15.05);
  mov(0x3a5478,15.75,15.77,.61,1.17,14,15);mov(0x1a1c22,15.72,15.92,.5,.56,14.35,14.65);solidoCasa(15.82,14.5,.24,.66,1.6);
  /* cozinha: balcão, pia, fogão e geladeira */
  mov(0xe8e4da,18.6,19.15,0,.88,13.9,15.4);mov(0x55525c,18.57,19.15,.88,.93,13.9,15.4);
  mov(0xaab4bc,18.68,19.05,.93,.95,14.05,14.5);mov(0x1a1c22,18.68,19.05,.93,.95,14.75,15.25);
  solidoCasa(18.87,14.65,.29,.76,1.3);
  mov(0xf2f2f2,18.55,19.15,0,1.7,13.1,13.75);mov(0x8d8a92,18.53,18.55,.8,1.4,13.62,13.66);solidoCasa(18.85,13.42,.31,.34,2.1);
  for(const [x,z] of[[15.2,14.4],[15.5,11.2],[17.8,16.7]]){
    const y=z>z1?2.76:topo-.06;
    add('lampv',0xffc766,x,y,z,.36,.08,.36,0,0,true);halo('varandas',x,y-.08,z);
  }
}
CTX.mesh(mergeGeometries(vidros),CTX.mat(0xbfe4f2,{transparent:true,opacity:.3,roughness:.08,metalness:.3,depthWrite:false}),CTX.Q_CASA.dx,0,CTX.Q_CASA.dz).castShadow=false;
/* clarão quente no piso (barato: sem PointLight) */
;CTX.luzCasa=CTX.mesh(mergeGeometries([[15,14.4,.37],[15.5,11.3,.37],[22.325,15,.32]].map(([x,z,y])=>new THREE.PlaneGeometry(3.6,2.8).rotateX(-Math.PI/2).translate(CTX.Q_CASA.X(x),y,CTX.Q_CASA.Z(z)))),
  new THREE.MeshBasicMaterial({color:0xffa858,map:CTX.tex(64,64,g=>{const d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'#fff');d.addColorStop(1,'#000');g.fillStyle=d;g.fillRect(0,0,64,64)}),
    transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
CTX.luzCasa.castShadow=CTX.luzCasa.receiveShadow=false;
/* porta articulada: pivô na dobradiça esquerda, abre para dentro */
const pivo=new THREE.Group();pivo.position.set(CTX.PORTA.a,CTX.CASA.piso,CTX.PORTA.z);CTX.scene.add(pivo);
CTX.box(1.19,2.14,.08,0x7a4a2c,.6,1.07,0,pivo);
CTX.box(.07,.07,.18,0xe0b84a,1.05,1.02,0,pivo);
CTX.PORTA.solido=CTX.solidoCasa((CTX.PORTA.a+CTX.PORTA.b)/2,CTX.PORTA.z,(CTX.PORTA.b-CTX.PORTA.a)/2,.08);
;CTX.portaPerto=()=>Math.hypot(CTX.P.x-(CTX.PORTA.a+CTX.PORTA.b)/2,CTX.P.z-CTX.PORTA.z)<2.2;
function alternarPorta(){
  CTX.PORTA.aberta=!CTX.PORTA.aberta;
  CTX.PORTA.solido.x=CTX.PORTA.aberta?1e4:(CTX.PORTA.a+CTX.PORTA.b)/2; /* aberta: colisão sai do caminho */
}
;CTX.pertoGaragem=()=>distPortao()<3.5||CTX.naGaragem(CTX.P.x,CTX.P.z);
function updateCasa(dt){
  const alvo=CTX.PORTA.aberta?Math.PI/2:0;
  if(CTX.PORTA.ang!==alvo){
    CTX.PORTA.ang=THREE.MathUtils.lerp(CTX.PORTA.ang,alvo,Math.min(1,dt*7));
    if(Math.abs(alvo-CTX.PORTA.ang)<.002)CTX.PORTA.ang=alvo;
    pivo.rotation.y=CTX.PORTA.ang;
  }
}

/* ===== MÓDULO: garagem do jogador ===== */
;CTX.naGaragem=(x,z)=>x>CTX.GARAGEM.x0&&x<CTX.GARAGEM.x1&&z>CTX.GARAGEM.z0&&z<CTX.GARAGEM.z1;
/* piso e rampa até o asfalto; null fora do acesso */
;CTX.rampa=(x,z)=>x>CTX.GARAGEM.x0+.2&&x<CTX.GARAGEM.x1-.2&&z>=CTX.GARAGEM.z1&&z<=CTX.GARAGEM.z1+2.4?.3*Math.min(1,(CTX.GARAGEM.z1+2.4-z)/1.3):null;
{
  const {add,bloco,solidoCasa,halo}=CTX.Q_CASA;
  const {x0,x1,z0,z1,cx}=CTX.PLANTA.garagem,T=.2,REB=0xf4d98a;
  for(const x of[x0,x1-T]){bloco('casa',REB,x,x+T,.3,3.5,z0,z1);solidoCasa(x+T/2,(z0+z1)/2,T/2,(z1-z0)/2,3.7)}
  bloco('casa',REB,x0+T,x1-T,.3,3.5,z0,z0+T);solidoCasa(cx,z0+T/2,(x1-x0)/2,T/2,3.7);
  bloco('casa',REB,x0+T,x1-T,3.3,3.5,z1-T,z1);
  bloco('box',0xd8d0c0,x0,x1,3.5,3.66,z0,z1+.1);
  bloco('beiral',0xc4623f,x0,x1,3.66,3.76,z1-.2,z1+.15);
  /* piso, faixas da vaga e trecho plano da calçada */
  bloco('box',0x9d9a94,x0+T,x1-T,.29,.306,z0+T,z1);
  for(const k of[-1.05,1.05])bloco('box',0xf2d777,cx+k-.05,cx+k+.05,.306,.312,12.4,17.8);
  bloco('box',0x9d9a94,x0+T,x1-T,.3,.315,z1,20.2);
  /* bancada de ferramentas */
  bloco('box',0x8a5a32,cx-1.5,cx+1.5,1.15,1.25,11.2,11.85);
  for(const k of[-1.4,1.4])bloco('box',0x3b3440,cx+k-.05,cx+k+.05,.3,1.15,11.25,11.8);
  bloco('box',0x6d4330,cx-1.5,cx+1.5,1.6,2.5,11.2,11.24);
  [0xd8352a,0x3f86c6,0xaab4bc,0x2f8f4e].forEach((c,i)=>bloco('box',c,cx-1.2+i*.7,cx-1.05+i*.7,1.8,2.3,11.24,11.3));
  bloco('box',0xd8352a,cx+.6,cx+1.2,1.25,1.5,11.3,11.7);
  solidoCasa(cx,11.52,1.5,.33,1.5);
  add('lampv',0xffc766,cx,3.45,15,.9,.08,.3,0,0,true);halo('varandas',cx,3.36,15);
  /* muro dos fundos fechando a propriedade */
  bloco('muro',0xffffff,11.19,x1,.3,1.3,9.09,9.31);solidoCasa((11.19+x1)/2,9.2,(x1-11.19)/2,.11,1.3);
  bloco('muro',0xffffff,x1-.22,x1,.3,1.3,9.31,z0);solidoCasa(x1-.11,(9.31+z0)/2,.11,(z0-9.31)/2,1.3);
}
const rampaM=CTX.box(CTX.GARAGEM.x1-CTX.GARAGEM.x0-.4,.04,Math.hypot(1.3,.315),0x9d9a94,CTX.GARAGEM.cx,.137,CTX.GARAGEM.z1+1.75);
rampaM.rotation.x=Math.atan2(.315,1.3);
/* portão basculante: pivô no topo, recolhe para dentro */
const portao=new THREE.Group();portao.position.set(CTX.GARAGEM.cx,3.3,CTX.GARAGEM.z1-.1);CTX.scene.add(portao);
CTX.box(4.93,2.98,.07,0x8d8a92,0,-1.5,0,portao);
CTX.mesh(mergeGeometries([.5,1,1.5,2,2.5].map(y=>new THREE.BoxGeometry(4.93,.05,.1).translate(0,-y,0))),CTX.matC(0x55525c),0,0,0,portao);
CTX.GARAGEM.solido=CTX.solidoCasa(CTX.GARAGEM.cx,CTX.GARAGEM.z1-.1,(CTX.GARAGEM.x1-CTX.GARAGEM.x0)/2-.2,.08,3.5);
const distPortao=()=>Math.hypot(CTX.P.x-CTX.GARAGEM.cx,CTX.P.z-CTX.GARAGEM.z1);
function alternarPortao(){CTX.GARAGEM.manual=!CTX.GARAGEM.aberta}
function updateGaragem(dt){
  const G=CTX.GARAGEM,d=distPortao(),dentro=CTX.naGaragem(CTX.P.x,CTX.P.z);
  let abrir=G.aberta;
  if(CTX.walking){
    if(d<6.5||dentro)abrir=true;else if(d>8.5){abrir=false;G.manual=null}
    if(G.manual!==null)abrir=G.manual;
  }else abrir=false;
  /* nunca desce em cima de um carro */
  if(!abrir&&G.aberta)for(const c of CTX.cars){const p=c.g.position;if(p.x>G.x0&&p.x<G.x1&&Math.abs(p.z-G.z1)<2.6){abrir=true;break}}
  G.aberta=abrir;
  G.solido.x=abrir?1e4:G.cx;
  const alvo=abrir?1.5:0;
  if(G.ang!==alvo){
    G.ang=THREE.MathUtils.lerp(G.ang,alvo,Math.min(1,dt*4));
    if(Math.abs(alvo-G.ang)<.002)G.ang=alvo;
    portao.rotation.x=G.ang;
  }
}
/* com o jogador na garagem, a câmera não atravessa paredes nem laje */
function prenderCamera(){
  if(CTX.P.x>43.5&&CTX.P.x<56.5&&CTX.P.z>-32&&CTX.P.z<-18.5){const c=CTX.camera.position;c.y=Math.min(3.8,c.y);c.x=THREE.MathUtils.clamp(c.x,44,56);c.z=Math.max(c.z,-31.6);return}
  if(CTX.P.y<-1){
    const c=CTX.camera.position,S=CTX.SUB,cl=THREE.MathUtils.clamp;
    c.y=Math.min(-.55,c.y);
    if(CTX.P.z>=S.z0&&(c.x<S.rx0+.3||c.x>S.rx1-.3))c.z=Math.max(c.z,S.z0+.4);
    c.z=Math.min(c.z,S.z1-.4);
    c.x=c.z<S.z0+.4?cl(c.x,S.rx0+.3,S.rx1-.3):cl(c.x,S.x0+.4,S.x1-.4);
    return;
  }
  if(!CTX.naGaragem(CTX.P.x,CTX.P.z))return;
  const c=CTX.camera.position,G=CTX.GARAGEM;
  c.x=THREE.MathUtils.clamp(c.x,G.x0+.6,G.x1-.6);c.z=Math.max(G.z0+.6,c.z);c.y=Math.min(2.95,c.y);
}

/* ===== MÓDULO: garagem subterrânea do Prédio Empresarial ===== */
const U0=CTX.PLANTA.sub;
;CTX.SUB={x0:CTX.Q_SUB.X(U0.x0),x1:CTX.Q_SUB.X(U0.x1),z0:CTX.Q_SUB.Z(U0.z0),z1:CTX.Q_SUB.Z(U0.z1),piso:U0.piso,teto:U0.teto,rx0:CTX.Q_SUB.X(U0.rx0),rx1:CTX.Q_SUB.X(U0.rx1),rz0:CTX.Q_SUB.Z(U0.rz0),aberto:CTX.Q_SUB.Z(U0.aberto)};
const alturaRampa=z=>.3-4.8*THREE.MathUtils.clamp((z-CTX.SUB.rz0)/(CTX.SUB.z0-CTX.SUB.rz0),0,1);
/* altura no poço/subsolo; null = vale o terreno normal. y decide o andar onde há rua por cima */
function chaoSub(x,z,y){
  const S=CTX.SUB;
  if(x>S.rx0&&x<S.rx1&&z>S.rz0&&z<=S.z0&&(z<=S.aberto||y<-1))return alturaRampa(z);
  if(y<-1&&x>=S.x0&&x<=S.x1&&z>=S.z0&&z<=S.z1)return S.piso;
  return null;
}
/* colisor: sub 0 = só superfície, 1 = só subsolo, 2 = os dois */
;CTX.vale=(o,y)=>o.sub===2||!!o.sub===(y<-1);
{
  const {add,solidoCasa,mesh,dx,dz}=CTX.Q_SUB;
  const S=CTX.PLANTA.sub,sol=(x,z,hw,hd,top,sub)=>{solidoCasa(x,z,hw,hd,top).sub=sub};
  const caixa=(l,xa,xb,ya,yb,za,zb)=>l.push(new THREE.BoxGeometry(xb-xa,yb-ya,zb-za).translate((xa+xb)/2,(ya+yb)/2,(za+zb)/2));
  const junta=(l,cor)=>mesh(mergeGeometries(l),new THREE.MeshBasicMaterial({color:cor}));
  const piso=[],parede=[],teto=[],branco=[],amarelo=[],luz=[];
  caixa(piso,S.x0,S.x1,-4.6,S.piso,S.z0,S.z1);
  const len=Math.hypot(16,4.8);
  piso.push(new THREE.BoxGeometry(S.rx1-S.rx0,.1,len).translate(0,-.05,0).rotateX(Math.atan2(4.8,16)).translate((S.rx0+S.rx1)/2,-2.1,2));
  /* paredes da rampa: até a calçada no trecho aberto, até a laje no coberto */
  for(const x of[S.rx0-.1,S.rx1+.1]){
    caixa(parede,x-.1,x+.1,-4.6,.3,S.rz0,S.aberto);caixa(parede,x-.1,x+.1,-4.6,S.teto,S.aberto,S.z0);
    sol(x,-1,.1,5,1.1,2);sol(x,7,.1,3,S.teto,1);
    /* guarda-corpo do poço */
    add('box',0xf5f0e6,x,1.05,-1,.08,.08,10);
    for(let z=S.rz0;z<=S.aberto;z+=2)add('box',0x3b4654,x,.68,z,.08,.76,.08);
  }
  add('box',0xf5f0e6,(S.rx0+S.rx1)/2,1.05,S.aberto,S.rx1-S.rx0+.3,.08,.08);
  for(let x=S.rx0;x<=S.rx1;x+=1.06)add('box',0x3b4654,x,.68,S.aberto,.08,.76,.08);
  sol((S.rx0+S.rx1)/2,S.aberto,(S.rx1-S.rx0)/2,.08,1.1,0);
  /* paredes do salão (a do norte se abre para a rampa) */
  for(const [a,b,c,d] of[[S.x0-.2,S.x0,S.z0,S.z1],[S.x1,S.x1+.2,S.z0,S.z1],[S.x0,S.x1,S.z1,S.z1+.2],[S.x0,S.rx0,S.z0-.2,S.z0],[S.rx1,S.x1,S.z0-.2,S.z0]]){
    caixa(parede,a,b,-4.6,S.teto,c,d);sol((a+b)/2,(c+d)/2,(b-a)/2,(d-c)/2,S.teto,1);
  }
  caixa(teto,S.x0,S.x1,-.36,S.teto-.001,S.z0,S.z1);caixa(teto,S.rx0,S.rx1,-.36,S.teto-.001,S.aberto,S.z0);
  /* vagas: fundo (sul) e lateral oeste */
  for(let x=-8.8;x<9;x+=2.5)caixa(branco,x-.06,x+.06,S.piso,S.piso+.015,19.4,23.8);
  for(let z=10.5;z<18;z+=2.4)caixa(branco,-8.8,-5.2,S.piso,S.piso+.015,z-.06,z+.06);
  caixa(amarelo,-8.8,8.8,S.piso,S.piso+.015,19.3,19.42);
  for(const x of[-5,0,5])for(const z of[13,18,22])caixa(luz,x-1,x+1,-.4,-.36,z-.18,z+.18);
  caixa(luz,4.2,5.3,-.4,-.36,6,8);
  junta(piso,0x4a484e);junta(parede,0x8f8b86);junta(teto,0x6d6a70);junta(branco,0xd8d6d0);junta(amarelo,0xe8b82c);junta(luz,0xf4fbff);
  /* pilares instanciados com faixa amarela/preta */
  const listras=CTX.tex(128,64,g=>{g.fillStyle='#f2c21b';g.fillRect(0,0,128,64);g.fillStyle='#1b191d';
    for(let x=-64;x<128;x+=32){g.beginPath();g.moveTo(x,64);g.lineTo(x+16,64);g.lineTo(x+80,0);g.lineTo(x+64,0);g.fill()}});
  const pil=[[-4.5,14.5],[-4.5,19.3],[1.2,14.5],[1.2,19.3]],o=new THREE.Object3D();
  for(const [l,h,y,m] of[[.6,4.14,-2.43,new THREE.MeshBasicMaterial({color:0xaaa6a0})],[.64,.9,-4.05,new THREE.MeshBasicMaterial({map:listras})]]){
    const im=new THREE.InstancedMesh(new THREE.BoxGeometry(l,h,l),m,pil.length);
    pil.forEach(([x,z],i)=>{o.position.set(x,y,z);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
    im.position.set(dx,0,dz);im.computeBoundingSphere();CTX.scene.add(im);
  }
  for(const [x,z] of pil)sol(x,z,.3,.3,S.teto,1);
  /* pórtico de entrada (rua de trás, z=-6), cancela aberta e placa */
  for(const x of[S.rx0-.1,S.rx1+.1]){add('box',0x3b4654,x,1.7,-5.8,.18,2.8,.18);sol(x,-5.8,.09,.09,3.1,0)}
  add('box',0xd9d6cf,4.775,3.2,-5.1,4.65,.2,1.8);
  for(let i=0;i<6;i++)add('box',i%2?0xd8352a:0xf5f5f5,S.rx0+.12,1.2+i*.3,-5.5,.1,.3,.1);
  const placa=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.5),new THREE.MeshBasicMaterial({map:CTX.tex(256,50,g=>{
    g.fillStyle='#1f5fae';g.fillRect(0,0,256,50);g.fillStyle='#fff';g.font='bold 24px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('P  ESTACIONAMENTO',128,26)})}));
  placa.position.set(4.775+dx,2.82,-6.02+dz);placa.rotation.y=Math.PI;CTX.scene.add(placa);
}

CTX.XB.forEach(([a,b],i)=>CTX.ZB.forEach(([c,d],j)=>{
  const cx=(a+b)/2,cz=(c+d)/2,praca=i==3&&j==1,centro=i==3&&j==0,loja=i>=1&&i<=3;
  if(loja){}else if(centro)for(const [xa,xb] of[[a,CTX.SUB.rx0],[CTX.SUB.rx1,b]])CTX.add('box',0xcfc6b8,(xa+xb)/2,.15,cz,xb-xa,.3,d-c);
  else CTX.add('box',praca?0x7fa552:0xcfc6b8,cx,.15,cz,b-a,.3,d-c);
  if(praca){
    CTX.mute=true;
    CTX.add('box',0xe4d8c2,cx,.33,cz,b-a,.1,1.6);CTX.add('box',0xe4d8c2,cx,.34,cz,1.6,.1,d-c);
    CTX.solid(cx,cz,1.8,1.8);
    CTX.add('cyl',0xd8d0c0,cx,.6,cz,4,.6,4);CTX.add('cyl',0x63c2d6,cx,.95,cz,3.2,.15,3.2);CTX.add('cone',0xbfeaf2,cx,1.8,cz,.8,1.8,.8);
    for(const sx of[-4.5,4.5])for(const sz of[-3.5,3.5])CTX.tree(cx+sx,.3,cz+sz,1.2);
    CTX.mute=false;return;
  }
  const n=b-a>13?3:b-a>9?2:1,w=(b-a)/n,lote=i==4&&j==1,hosp=i==5&&j==1,merc=i==5&&j==0,ofi=i==4&&j==0;
  /* meio-fio com trecho rebaixado; muro e portão entre os prédios */
  CTX.mute=loja;
  for(const [ez,s] of[[c,-1],[d,1]]){
    const l=(b-a-2.4)/2;
    for(const e of[-1,1])if(!(centro&&s<0&&e>0))CTX.add('box',0xf0ece4,cx+e*(1.2+l/2),.19,ez+s*.09,l,.24,.18);
    CTX.add('box',0xbdb6aa,cx,.06,ez+s*.14,2.4,.08,.3);
  }
  for(let k=1;k<n;k++){
    if(lote||loja||hosp||merc||ofi)continue;
    const gx=a+w*k,gz=cz+1;
    CTX.solid(gx,gz,.56,.1,0,2);
    for(const e of[-1,1])CTX.add('muro',0xffffff,gx+e*.48,1.05,gz,.18,1.5,.24);
    CTX.add('muro',0xffffff,gx,1.93,gz,1.14,.26,.26);
    for(let i=0;i<7;i++)CTX.add('box',0x2e2a33,gx-.33+i*.11,1,gz,.04,1.36,.04);
    for(const y of[.55,1.45])CTX.add('box',0x2e2a33,gx,y,gz,.8,.06,.06);
  }
  for(let k=0;k<n;k++){CTX.mute=ofi||lote||hosp||merc||(loja&&!(centro&&k==1));CTX.building(a+w*(k+.5),cz+CTX.rnd(-1,1),w-1.1,j?CTX.rnd(4,9):CTX.rnd(6,15),CTX.rnd(5,7.5),i,j,k);CTX.mute=false}
  for(let k=a+1.5;k<b;k+=4){CTX.mute=ofi||lote||loja||hosp||merc;CTX.tree(k,.3,d-.8,.6);CTX.mute=false}
}));

/* ===== MÓDULO: Shopping Empresarial ===== */
;CTX.PORTAS=[];;CTX.criarPorta=undefined;
{
  const {add,solid,solidoCasa,mesh,dx,dz}=CTX.Q_SHOP;
  const {x0,x1,z0,z1,porta:px}=CTX.PLANTA.emp,CONC=0xd9d6cf,TETO=5.5,TOPO=5.8;
  const col=(xa,xb,za,zb,top=TOPO)=>solidoCasa((xa+xb)/2,(za+zb)/2,(xb-xa)/2,(zb-za)/2,top);
  const caixa=(l,xa,xb,ya,yb,za,zb)=>l.push(new THREE.BoxGeometry(xb-xa,yb-ya,zb-za).translate((xa+xb)/2,(ya+yb)/2,(za+zb)/2));
  const basico=o=>new THREE.MeshBasicMaterial(o);
  const vidroP=new THREE.MeshStandardMaterial({color:0x9fd0e0,transparent:true,opacity:.22,roughness:.1,metalness:.3,depthWrite:false});
  const metal=CTX.matC(0x2c3038);
  const cache=new Map(),std=(c,o={})=>{const k=c+JSON.stringify(o);
    return cache.get(k)??cache.set(k,new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.18,roughness:.75,...o})).get(k)};
  const parede=[],madeira=[],claro=[],vidros=[],perfis=[];
  /* calçada plana do quarteirão (poço da rampa fica aberto) */
  for(const [a,b,c,d] of[[CTX.XB[1][0],CTX.SUB.rx0,CTX.ZB[0][0],CTX.ZB[1][1]],[CTX.SUB.rx0,CTX.XB[3][1],CTX.SUB.aberto,CTX.ZB[1][1]],[CTX.SUB.rx1,CTX.XB[3][1],CTX.ZB[0][0],CTX.SUB.aberto]])CTX.Q_SHOP.add('box',0xcfc6b8,(a+b)/2-dx,.15,(c+d)/2-dz,b-a,.3,d-c);
  const porc=CTX.tex(256,256,g=>{g.fillStyle='#d4cdc1';g.fillRect(0,0,256,256);
    for(let i=0;i<600;i++){g.fillStyle=['#b9ae9e55','#e3ddd255','#9c928240'][i%3];g.fillRect(CTX.R01()*256,CTX.R01()*256,1+CTX.R01()*6,1+CTX.R01()*2)}
    g.strokeStyle='#aaa092';g.lineWidth=3;g.strokeRect(0,0,256,256)});
  porc.wrapS=porc.wrapT=THREE.RepeatWrapping;porc.repeat.set((x1-x0)/1.6,(z1-z0)/1.6);
  mesh(new THREE.BoxGeometry(x1-x0,.02,z1-z0),new THREE.MeshStandardMaterial({map:porc,emissive:0xffffff,emissiveMap:porc,emissiveIntensity:.14,roughness:.35,metalness:.05}),(x0+x1)/2,.31,(z0+z1)/2);
  /* casca: laterais e fundo */
  for(const [a,b,c,d] of[[x0,x0+.2,z0,z1],[x1-.2,x1,z0,z1],[x0,x1,z0,z0+.2]]){add('box',CONC,(a+b)/2,3.05,(c+d)/2,b-a,5.5,d-c);col(a,b,c,d)}
  caixa(parede,x0+.2,x0+.22,.32,TETO,z0+.2,z1);caixa(parede,x1-.22,x1-.2,.32,TETO,z0+.2,z1);caixa(parede,x0+.2,x1-.2,.32,TETO,z0+.2,z0+.22);
  for(let z=z0+2.5;z<z1-1;z+=3.5)for(const x of[x0-.02,x1+.02])add('vidro',0x5a7894,x,3.4,z,.05,1.5,2.2);
  caixa(claro,x0,x1,TETO,TETO+.04,z0,z1);add('box',CONC,(x0+x1)/2,5.67,(z0+z1)/2,x1-x0,.26,z1-z0);
  solid((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,0,TOPO);CTX.solids[CTX.solids.length-1].base=5.4; /* laje: só a câmera */
  /* platibanda, claraboia e casa de máquinas */
  for(const [a,b,c,d] of[[x0,x1,z0,z0+.35],[x0,x1,z1-.35,z1],[x0,x0+.35,z0+.35,z1-.35],[x1-.35,x1,z0+.35,z1-.35]]){
    add('box',CONC,(a+b)/2,6.1,(c+d)/2,b-a,.6,d-c);add('box',0x2c3038,(a+b)/2,6.46,(c+d)/2,b-a+.14,.12,d-c+.14);
  }
  add('box',0x2c3038,px,5.98,9,10.4,.36,5.4);add('vidro',0x6a8cab,px,6.19,9,10,.08,5);
  for(let k=-5;k<=5;k+=2)add('box',0xaab4bc,px+k,6.25,9,.1,.06,5.1);
  for(const x of[-36,-6])add('box',0x8d8a92,x,6.2,3,3,.8,2.2);
  /* claraboia vista por dentro: céu suave com moldura */
  const ceu=[],moldura=[];
  caixa(ceu,px-4,px+4,TETO-.02,TETO,13.4,16.4);
  for(const k of[-4,-2,0,2,4])caixa(moldura,px+k-.06,px+k+.06,TETO-.06,TETO-.02,13.4,16.4);
  for(const z of[13.4,16.4])caixa(moldura,px-4.06,px+4.06,TETO-.06,TETO-.02,z-.06,z+.06);
  mesh(mergeGeometries(ceu),std(0x8fa9c4,{emissiveIntensity:.45})).castShadow=false;
  mesh(mergeGeometries(moldura),metal).castShadow=false;
  /* fachada de vidro e vão da entrada (5 m) */
  for(const [a,b] of[[x0+.2,px-2.5],[px+2.5,x1-.2]]){
    caixa(vidros,a,b,.32,4.4,z1-.1,z1-.07);col(a,b,z1-.2,z1);
    const n=Math.ceil((b-a)/2.6);for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;caixa(perfis,x-.05,x+.05,.32,4.4,z1-.14,z1-.02)}
  }
  add('box',CONC,(x0+x1)/2,5.1,z1-.1,x1-x0,1.4,.2);
  /* pórtico monumental */
  for(const k of[-5.6,-3.4,3.4,5.6]){add('box',0xf1e9da,px+k,3.05,19.55,.55,5.5,.55);col(px+k-.28,px+k+.28,19.27,19.83)}
  add('box',0x3b4654,px,5.9,19.2,12.4,.45,1.6);add('box',0xe8c46a,px,5.63,20.02,12.4,.1,.06);
  const letreiro=(texto,w,h,x,y,z,ry=0)=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),basico({map:CTX.tex(512,64,g=>{g.fillStyle='#2b2118';g.fillRect(0,0,512,64);g.fillStyle='#f8ecd2';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(texto,256,34)})}));
    m.position.set(x+dx,y,z+dz);m.rotation.y=ry;CTX.scene.add(m);
  };
  letreiro('SHOPPING EMPRESARIAL',8.8,1.1,px,6.7,20.02);
  /* porta deslizante genérica: centro, meia-largura, plano z/x, eixo e raios */
  function porta(cx,cz,meia,alt,eixoX,abre,fecha){
    const folhas=[-1,1].map(k=>{
      const g=new THREE.Group();g.position.set(cx+dx+(eixoX?k*meia/2:0),.32,cz+dz+(eixoX?0:k*meia/2));g.rotation.y=eixoX?0:Math.PI/2;CTX.scene.add(g);
      mesh(new THREE.BoxGeometry(meia-.08,alt-.1,.03),vidroP,0,alt/2,0,g).castShadow=false;
      mesh(mergeGeometries([[-meia/2+.04,alt/2,.08,alt],[meia/2-.04,alt/2,.08,alt],[0,.06,meia,.12],[0,alt-.04,meia,.08]].map(([x,y,w,h])=>new THREE.BoxGeometry(w,h,.07).translate(x,y,0))),metal,0,0,0,g);
      return {g,k};
    });
    CTX.PORTAS.push({cx:cx+dx,cz:cz+dz,meia,eixoX,abre,fecha,folhas,t:0,aberta:false,solido:col(cx-(eixoX?meia:.1),cx+(eixoX?meia:.1),cz-(eixoX?.1:meia),cz+(eixoX?.1:meia),4.4)});
  }
  CTX.criarPorta=(x,z,...r)=>porta(x-dx,z-dz,...r);
  porta(px,z1-.2,2.5,4.08,true,4.5,6);
  /* 3 lojas de 12 x 14: parede com vitrine e porta voltada ao corredor */
  const painel=(eixoX,f,a,b,vitrine)=>{
    const r=eixoX?[a,b,f-.1,f+.1]:[f-.1,f+.1,a,b];col(...r);
    if(!vitrine)return caixa(parede,r[0],r[1],.32,TETO,r[2],r[3]);
    caixa(parede,r[0],r[1],.32,.75,r[2],r[3]);
    caixa(vidros,...(eixoX?[a,b,.75,3.6,f-.02,f+.02]:[f-.02,f+.02,.75,3.6,a,b]));
    for(let u=a;u<=b+.01;u+=(b-a)/2)caixa(perfis,...(eixoX?[u-.05,u+.05,.75,3.6,f-.08,f+.08]:[f-.08,f+.08,.75,3.6,u-.05,u+.05]));
  };
  function loja(nome,xa,xb,za,zb,frente){ /* frente: 'x+' 'x-' 'z+' */
    const eixoX=frente=='z+',f=eixoX?zb:frente=='x+'?xb:xa,[a,b]=eixoX?[xa,xb]:[za,zb],m=(a+b)/2;
    if(frente!='x+')painel(false,xa,za,zb);
    if(frente!='x-')painel(false,xb,za,zb);
    painel(true,za,xa,xb);if(!eixoX)painel(true,zb,xa,xb);
    const vao=nome=='LOJA 3'?1.8:1.2; /* showroom: vão largo para o carro */
    painel(eixoX,f,a,m-vao,true);painel(eixoX,f,m+vao,b,true);
    caixa(parede,...(eixoX?[a,b,3.6,TETO,f-.1,f+.1]:[f-.1,f+.1,3.6,TETO,a,b]));
    const d=frente=='x-'?-.12:.12,ry=eixoX?0:d>0?Math.PI/2:-Math.PI/2;
    porta(eixoX?m:f+d*1.3,eixoX?f+d*1.3:m,vao,3.28,eixoX,2.6,3.4); /* corre à frente da vitrine */
    letreiro({'LOJA 1':'LANCHONETE','LOJA 2':'MODA & ESTILO','LOJA 3':'CONCESSIONÁRIA'}[nome],4,.6,eixoX?m:f+d,4.25,eixoX?f+d:m,ry);
  }
  loja('LOJA 1',x0+.2,-30.4,-1,13,'x+');
  loja('LOJA 2',px-7,px+7,z0+.2,6.2,'z+');
  loja('LOJA 3',-9.8,x1-.2,-1,13,'x-');
  /* ===== decoração: tudo agrupado por cor (um draw call cada) ===== */
  const cores=new Map(),lista=c=>cores.get(c)??cores.set(c,[]).get(c);
  const bx=(c,xa,xb,ya,yb,za,zb)=>caixa(lista(c),xa,xb,ya,yb,za,zb);
  const cil=(c,x,z,ya,yb,r,r2=r)=>lista(c).push(new THREE.CylinderGeometry(r2,r,yb-ya,10).translate(x,(ya+yb)/2,z));
  const bola=(c,x,y,z,rx,ry=rx)=>lista(c).push(new THREE.SphereGeometry(1,8,6).scale(rx,ry,rx).translate(x,y,z));
  const MEL=0xa8733f,NOZ=0x5e3d26,PEDRA=0x9d9385,CHUMBO=0x2c3038,OURO=0xc9a24a,INOX=0x8f949b,PRETO=0x17181c;
  /* balcão: madeira, frente em pedra, tampo */
  bx(MEL,px-2.5,px+2.5,.32,1.35,11.4,12.55);bx(PEDRA,px-2.3,px+2.3,.45,1.25,12.55,12.62);
  bx(0xbdb3a2,px-2.7,px+2.7,1.35,1.46,11.25,12.75);bx(OURO,px-2.3,px+2.3,.45,.49,12.62,12.64);
  for(const k of[-2.46,-2.38,2.38,2.46])bx(NOZ,px+k-.025,px+k+.025,.32,1.35,12.55,12.6);
  col(px-2.7,px+2.7,11.25,12.75,1.5);
  letreiro('RECEPÇÃO',2.4,.3,px,.95,12.66);
  /* computador, porta-canetas e pastas (lado do recepcionista) */
  const mx=px-.9;
  bx(PRETO,mx-.42,mx+.42,1.62,2.12,11.82,11.86);bx(0x5d7488,mx-.39,mx+.39,1.65,2.09,11.812,11.822);
  bx(INOX,mx-.04,mx+.04,1.47,1.65,11.86,11.9);bx(INOX,mx-.18,mx+.18,1.46,1.48,11.74,11.96);
  bx(PRETO,mx-.32,mx+.22,1.46,1.49,11.34,11.54);bx(PRETO,mx+.3,mx+.4,1.46,1.5,11.38,11.52);
  cil(CHUMBO,px+.3,11.7,1.46,1.64,.07);for(const k of[-.03,.02])cil(OURO,px+.3+k,11.7,1.6,1.78,.012);
  [0x3f6c8f,0x9a4b3c,0x4d7a55].forEach((c,i)=>bx(c,px+.75+i*.09,px+.82+i*.09,1.46,1.82,11.6,11.95));
  /* cadeira giratória executiva */
  for(let i=0;i<3;i++)lista(CHUMBO).push(new THREE.BoxGeometry(.72,.06,.08).rotateY(i*1.047).translate(mx,.38,10.55));
  cil(INOX,mx,10.55,.4,.8,.05);bx(PRETO,mx-.34,mx+.34,.8,.94,10.25,10.88);bx(PRETO,mx-.3,mx+.3,1.05,1.95,10.18,10.3);
  for(const k of[-.38,.38])bx(CHUMBO,mx+k-.04,mx+k+.04,1.1,1.17,10.3,10.75);
  col(mx-.4,mx+.4,10.2,10.9,1.4);
  /* painel ripado de frente para a entrada + TV */
  bx(NOZ,px-2.6,px+2.6,.32,4.5,8.75,8.95);
  for(let x=-2.5;x<=2.51;x+=.25)bx(MEL,px+x-.06,px+x+.06,.4,4.42,8.95,9.02);
  col(px-2.6,px+2.6,8.75,9.02,4.5);
  bx(PRETO,px-1.66,px+1.66,2.05,3.95,9.02,9.1);
  const tv=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.8),basico({color:0xc4c4c4,map:CTX.tex(512,288,g=>{
    const c=g.createLinearGradient(0,0,0,288);c.addColorStop(0,'#1f3550');c.addColorStop(1,'#4d7086');g.fillStyle=c;g.fillRect(0,0,512,288);
    g.fillStyle='#f3e9d2';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('BEM-VINDO AO SHOPPING',256,52);
    g.fillStyle='#d8d2c7';g.fillRect(96,80,320,170);
    [['LOJA 1',108,100,80,125],['LOJA 2',214,92,90,70],['LOJA 3',326,100,80,125]].forEach(([n,x,y,w,h])=>{g.fillStyle='#8a5a32';g.fillRect(x,y,w,h);g.fillStyle='#fff';g.font='18px sans-serif';g.fillText(n,x+w/2,y+h/2+6)});
    g.fillStyle='#d9a441';g.beginPath();g.arc(256,225,9,0,7);g.fill();g.fillStyle='#2c3038';g.font='15px sans-serif';g.fillText('Você está aqui',256,208);
    g.fillStyle='#f3e9d2';g.fillText('Recepção · Informações',256,274)})}));
  tv.position.set(px+dx,3,9.11+dz);CTX.scene.add(tv);
  /* bebedouro junto ao painel */
  const bb=px+2.15;
  bx(INOX,bb-.22,bb+.22,.32,1.4,9.05,9.45);bx(CHUMBO,bb-.18,bb+.18,.85,1.2,9.45,9.47);
  for(const [k,c] of[[-.08,0x3f86c6],[.08,0xc0453a]])bx(c,bb+k-.03,bb+k+.03,1.08,1.14,9.47,9.52);
  const galao=new THREE.MeshStandardMaterial({color:0x4aa3e0,transparent:true,opacity:.55,roughness:.15,depthWrite:false});
  mesh(new THREE.CylinderGeometry(.18,.18,.5,12),galao,bb,1.68,9.25).castShadow=false;
  col(bb-.22,bb+.22,9.05,9.45,1.9);
  /* lounges: sofá, 2 poltronas, mesa de centro e tapete */
  function assento(c,x,z,larg,frenteX,frenteZ){
    const lat=frenteX!==0,p=(cor,a,b,ya,yb,d,e)=>{ /* a..b = largura; d..e = profundidade (frente +) */
      const s=frenteX||frenteZ,u=Math.min(d*s,e*s),v=Math.max(d*s,e*s);
      lat?bx(cor,x+u,x+v,ya,yb,z+a,z+b):bx(cor,x+a,x+b,ya,yb,z+u,z+v)};
    const m=larg/2;
    p(c,-m,m,.55,.82,-.45,.45);p(c,-m,m,.82,1.45,-.5,-.28);
    for(const k of[-1,1]){p(c,k*m-.11,k*m+.11,.55,1.08,-.5,.45);
      for(const d of[-.38,.36])p(OURO,k*(m-.1)-.03,k*(m-.1)+.03,.32,.55,d-.03,d+.03)}
    for(let i=0,n=Math.round(larg);i<n;i++)p(c,-m+.14+i*(larg-.28)/n+.02,-m+.14+(i+1)*(larg-.28)/n-.02,.82,.92,-.26,.42);
    const hx=lat?.52:m+.11,hz=lat?m+.11:.52;col(x-hx,x+hx,z-hz,z+hz,1.3);
  }
  for(const [x,couro] of[[-36,0x9a5f30],[-4.5,0x44464d]]){
    bx(0x6b5a4a,x-2.6,x+2.6,.32,.335,14,17.6);
    assento(couro,x,17.4,2.8,0,-1);assento(couro,x-2.7,15.6,1,1,0);assento(couro,x+2.7,15.6,1,-1,0);
    bx(NOZ,x-.8,x+.8,.68,.76,15.25,16.05);
    for(const a of[-.72,.72])for(const b of[15.33,15.97])cil(OURO,x+a,b,.32,.68,.025);
    bx(0x9a4b3c,x-.6,x-.2,.76,.78,15.4,15.75);bx(0x3f6c8f,x-.55,x-.15,.78,.8,15.45,15.8);
    cil(0xe4d9c6,x+.4,15.65,.76,1.02,.1,.07);bola(0x4f7d45,x+.4,1.14,15.65,.15);
    col(x-.8,x+.8,15.25,16.05,.8);
  }
  /* vasos grandes: entrada, cantos e ao lado do balcão */
  for(const [x,z] of[[px-3.3,17.9],[px+3.3,17.9],[px-2.98,12.2],[px+2.98,12.2],[x0+1,17.8],[x1-1,17.8]]){
    cil(CHUMBO,x,z,.32,.95,.2,.28);cil(OURO,x,z,.9,.96,.29);cil(0x3d2b1f,x,z,.95,.97,.25);cil(NOZ,x,z,.95,1.5,.035);
    for(const [dx,y,dz,r] of[[0,1.75,0,.34],[.2,1.5,.08,.22],[-.18,1.55,-.1,.24],[.02,2.05,.02,.2]])bola(y>1.6?0x4f7d45:0x3b6636,x+dx,y,z+dz,r,r*1.15);
    col(x-.28,x+.28,z-.28,z+.28,2.2);
  }
  /* faixas do piso: grafite e madeira */
  for(const k of[-2.75,2.75]){bx(CHUMBO,px+k-.09,px+k+.09,.32,.326,12.75,z1-.2);bx(MEL,px+k*1.1-.04,px+k*1.1+.04,.32,.325,12.75,z1-.2)}
  for(const z of[13.6,z1-.6])for(const [a,b] of[[x0+.3,px-3.1],[px+3.1,x1-.3]])bx(0x6b5a4a,a,b,.32,.323,z-.07,z+.07);
  /* ===== acabamento das paredes: ripado, pedra, molduras, quadros, floreiras ===== */
  const atlas=CTX.tex(1024,512,g=>{
    const F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},O=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    const T=(t,x,y,px,c)=>{g.fillStyle=c;g.font='bold '+px+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
    F('#e9dfcb',0,0,256,320);O('#b5533a',100,120,62);O('#2f4a5c',165,190,48);F('#c9a24a',40,235,176,10);
    F('#8fb3c9',256,0,256,320);O('#f4d68a',440,70,30);for(const [c,y] of[['#5d7f6a',170],['#3f624f',220],['#2c473b',270]]){O(c,330,y+130,150);O(c,460,y+150,140)}F('#2c473b',256,290,256,30);
    F('#7a2e3a',512,0,256,320);T('LIQUIDA',640,90,48,'#f8ecd2');T('50%',640,170,86,'#f4c95d');T('OFF • SÓ HOJE',640,250,26,'#f8ecd2');
    F('#1f3550',768,0,256,320);T('NOVA',896,80,46,'#f8ecd2');T('COLEÇÃO',896,135,40,'#f4c95d');F('#d9a441',842,185,108,92);g.strokeStyle='#d9a441';g.lineWidth=9;g.beginPath();g.arc(896,187,30,Math.PI,0);g.stroke();
    [['MODA • ESTILO',0,330],['GALERIA CENTRAL',512,330],['SABORES & CAFÉ',0,400],['TECNOLOGIA • CASA',512,400]].forEach(([t,x,y])=>{F('#1d1b20',x,y,512,64);F('#c9a24a',x+8,y+6,496,3);F('#c9a24a',x+8,y+55,496,3);T(t,x+256,y+33,32,'#ffe9b8')});
  });
  const artes=[],arte=(px0,py,pw,ph,w,h,x,y,z,ry)=>{
    const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setXY(i,(px0+u.getX(i)*pw)/1024,1-(py+(1-u.getY(i))*ph)/512);
    artes.push(g.rotateY(ry).translate(x,y,z));
  };
  let nq=0;
  /* eixo 'x': parede ao longo de x; n = sentido da face */
  function revestir(eixo,f,n,a,b){
    const q=(c,u,v,ya,yb,d0,d1)=>{const p=Math.min(f+n*d0,f+n*d1),r=Math.max(f+n*d0,f+n*d1);eixo=='x'?bx(c,u,v,ya,yb,p,r):bx(c,p,r,ya,yb,u,v)};
    q(CHUMBO,a,b,.32,.66,0,.07);q(OURO,a,b,.66,.69,0,.08);q(CHUMBO,a,b,3.9,4.08,0,.06);q(OURO,a,b,4.08,4.11,0,.07);
    const N=Math.max(2,Math.round((b-a)/2.4)),L=(b-a)/N;
    for(let i=0;i<N;i++){
      const u=a+i*L,v=u+L,m=(u+v)/2;
      if(i%2==0){q(NOZ,u+.06,v-.06,.69,3.9,0,.03);for(let t=u+.16;t<v-.14;t+=.22)q(MEL,t,t+.1,.69,3.9,.03,.07);continue}
      q(PEDRA,u+.1,v-.1,.8,3.78,0,.025);
      for(const [c0,c1,y0,y1] of[[u+.22,v-.22,3.56,3.61],[u+.22,v-.22,1.38,1.43],[u+.22,u+.27,1.43,3.56],[v-.27,v-.22,1.43,3.56]])q(OURO,c0,c1,y0,y1,.025,.06);
      q(PRETO,m-.6,m+.6,1.72,3.22,.025,.07);
      const c=f+n*.075,ry=eixo=='x'?(n>0?0:Math.PI):n*Math.PI/2;
      arte((nq++%4)*256,0,256,320,1.08,1.36,eixo=='x'?m:c,2.47,eixo=='x'?c:m,ry);
      /* floreira */
      q(NOZ,m-.7,m+.7,.32,.74,.07,.42);q(OURO,m-.72,m+.72,.74,.77,.07,.44);
      for(let k=0;k<5;k++){const t=m-.52+k*.26,w=f+n*.25;bola(k%2?0x4f7d45:0x3b6636,eixo=='x'?t:w,.92+(k%2)*.08,eixo=='x'?w:t,.17,.22)}
      const w0=Math.min(f,f+n*.44),w1=Math.max(f,f+n*.44);eixo=='x'?col(m-.72,m+.72,w0,w1,1.2):col(w0,w1,m-.72,m+.72,1.2);
    }
  }
  revestir('x',13.1,1,x0+.25,-30.5);revestir('x',13.1,1,-9.7,x1-.25);
  revestir('z',x0+.22,1,13.15,18.4);revestir('z',x1-.22,-1,13.15,18.4);
  revestir('z',px-7.1,-1,-.9,6.1);revestir('z',px+7.1,1,-.9,6.1);
  /* faixas de galeria acima das entradas */
  const faixa=(i,x,z,ry)=>arte((i%2)*512,330+(i>>1)*70,512,64,4.6,.56,x,5.02,z,ry);
  faixa(0,-30.27,6,Math.PI/2);faixa(3,-9.93,6,-Math.PI/2);faixa(1,px-3.6,6.33,0);faixa(2,px+3.6,6.33,0);
  /* frisos dourados nos pilares */
  for(const x of[-27.5,-24.6,-16,-13.1])for(const z of[9,15])for(const y of[.62,4.4,4.62])cil(OURO,x,z,y,y+.05,.372);
  mesh(mergeGeometries(artes),basico({map:atlas,color:0xd0d0d0})).castShadow=false;
  for(const [c,l] of cores)mesh(mergeGeometries(l),std(c,c==INOX||c==OURO?{metalness:.6,roughness:.3}:{})).castShadow=false;
  /* claraboia e painéis suaves no teto */
/* colunas e faixas de luz instanciadas */
  const o=new THREE.Object3D(),inst=(geo,m,l)=>{
    const im=new THREE.InstancedMesh(geo,m,l.length);l.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
    im.position.set(dx,0,dz);im.computeBoundingSphere();CTX.scene.add(im);
  };
  const cols=[];for(const x of[-27.5,-24.6,-16,-13.1])for(const z of[9,15])cols.push([x,z]);
  inst(new THREE.CylinderGeometry(.35,.35,TETO-.32,10),std(0xddd5c5),cols.map(([x,z])=>[x,(TETO+.32)/2,z]));
  inst(new THREE.CylinderGeometry(.45,.45,.3,10),std(0x2c3038),cols.map(([x,z])=>[x,.47,z]));
  for(const [x,z] of cols)col(x-.35,x+.35,z-.35,z+.35);
  const lamps=[];for(let x=x0+4;x<x1-2;x+=6)for(const z of[-3,2,7,11,17.6])lamps.push([x,TETO-.03,z]);
  inst(new THREE.BoxGeometry(2.6,.05,.35),basico({color:0xd8cdb4}),lamps);
  /* sanca de madeira no alto das paredes */
  for(const z of[z0+.25,z1-.3])caixa(madeira,x0+.2,x1-.2,4.9,5.05,z-.04,z+.04);
  const junta=(l,m)=>mesh(mergeGeometries(l),m);
  junta(parede,std(0xeae4d7));junta(madeira,std(0x8a5a32));junta(claro,std(0xcfc8ba));
  junta(vidros,vidroP).castShadow=false;junta(perfis,metal);
}
function updateEmpresa(dt){
  const R=CTX.carro?CTX.carro.g.position:CTX.P,ape=CTX.walking&&R.y>-1,extra=CTX.carro?3:0;
  for(const p of CTX.PORTAS){
    const d=ape?Math.hypot(R.x-p.cx,R.z-p.cz):99;
    if(d<p.abre+extra)p.aberta=true;else if(d>p.fecha+extra)p.aberta=false;
    p.solido.x=p.aberta?1e4:p.cx;
    p.t=THREE.MathUtils.lerp(p.t,p.aberta?1:0,Math.min(1,dt*5));
    for(const f of p.folhas){const u=f.k*p.meia*(.5+.92*p.t);if(p.eixoX)f.g.position.x=p.cx+u;else f.g.position.z=p.cz+u}
  }
}

/* ===== MÓDULO: salas do shopping + hospital ===== */
;CTX.HOSP={};
const HOSPITAL_SPAWN={x:40,y:.32,z:17.8,yaw:0};
;CTX.SPOTS=[{x:-39.6,z:8,t:'🥪 Fazer lanche',f:b=>{CTX.bip();b.textContent='Lanche feito. Bom apetite!';CTX.espera=performance.now()+2000}},
  {x:-22.3,z:-1.6,t:'👕 Trocar roupa',f:()=>{CTX.bip();CTX.trocarRoupa()}}];
{
  let lote=[];
  const poe=(g,c)=>{const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));lote.push(g)};
  /* caixa por centro x,z e altura ya..yb; s = com colisão */
  const B=(c,x,z,w,d,ya,yb,s)=>{poe(new THREE.BoxGeometry(w,yb-ya,d).translate(x,(ya+yb)/2,z),c);if(s)CTX.solidoCasa(x,z,w/2,d/2,yb)};
  const pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,emissive:0x262422});
  const fechar=(m=pm)=>{CTX.mesh(mergeGeometries(lote),m);lote=[]};
  /* interior do hospital: a cor vem quase toda de emissivo controlado, sem estourar nem puxar para o sol */
  CTX.HOSP.mat=new THREE.MeshStandardMaterial({vertexColors:true,color:0x777777,roughness:.75,emissive:0xffffff,emissiveIntensity:.42,envMapIntensity:.2});
  CTX.HOSP.mat.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb;')};
  const placa=(t,w,h,x,y,z,ry=0,bg='#1f3550',fg='#fff')=>{const l=t.split('|');
    const m=CTX.mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:CTX.tex(256,Math.round(256*h/w),g=>{const H=g.canvas.height;g.fillStyle=bg;g.fillRect(0,0,256,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
      g.font=`bold ${Math.min(34,H/l.length*.62)}px sans-serif`;l.forEach((s,i)=>g.fillText(s,128,H*(i+.5)/l.length))})}),x,y,z);m.rotation.y=ry;m.castShadow=false};
  const cadeiras=[];
  const mesa=(x,z)=>{B(0xf2eee6,x,z,1,1,1,1.08,true);B(0x44464d,x,z,.12,.12,.32,1);for(const s of[-1,1])cadeiras.push([x+s*.8,z,-s*Math.PI/2])};
  /* sala 1: lanchonete (porta a leste) */
  B(0x8a5a32,-41,8,1,5,.32,1.3,true);B(0xd9d6cf,-41,8,1.15,5.15,1.3,1.38);
  B(0xbfe4f2,-40.7,9.2,.4,1.8,1.38,1.42);for(let i=0;i<8;i++)B(i%2?0xd9a441:0xc0453a,-40.9,8.5+i*.2,.2,.14,1.42,1.54);
  B(0x2c3038,-41,6.4,.6,.8,1.38,2);B(0xc0453a,-40.68,6.4,.04,.2,1.6,1.75);
  placa('CARDÁPIO|Coxinha  R$ 7|Pão de queijo  R$ 5|Café  R$ 4|Suco  R$ 8',3.6,2,-43.9,2.9,8,Math.PI/2,'#2b2118','#ffe9b8');
  for(const [x,z] of[[-36,4],[-36,12],[-38.8,12.5]])mesa(x,z);
  /* sala 2: roupas (porta ao sul) */
  const cores=[0xf5f5f5,0x18181c,0x1fa0d8,0xd8452f,0x2f8f4e,0xf6cf2f];
  for(const x of[-28.4,-16.2]){B(0x8f949b,x,2,.08,5,2.05,2.12);for(const z of[-.5,4.5])B(0x8f949b,x,z,.08,.08,.32,2.1);
    for(let i=0;i<14;i++)B(cores[i%6],x,-.2+i*.34,.6,.12,1.05,2);CTX.solidoCasa(x,2,.35,2.5,2.1);
    B(0xa8733f,x,-2.3,.8,1.8,.32,1,true);for(let i=0;i<4;i++)B(cores[i+1],x,-2.95+i*.43,.55,.34,1,1.14)}
  B(0x8a5a32,-18.2,6,1.8,.8,.32,1.35,true);B(0x18181c,-18.2,6,.5,.3,1.35,1.65);
  B(0xc9a24a,-22.3,-3.6,2.4,.1,.32,3.1);B(0xcfe8f0,-22.3,-3.53,2.1,.04,.5,2.95);
  for(const x of[-24,-20.6])B(0x7a2e3a,x,-3,.7,.12,.32,3,true);
  /* sala 3: showroom */
  for(const z of[5.6,10.4])B(0xf2d777,-5.8,z,6,.12,.32,.33);for(const x of[-8.8,-2.8])B(0xf2d777,x,8,.12,4.8,.32,.33);
  B(0x5e3d26,-2,13,1.8,.9,1,1.08,true);B(0x2c3038,-2,13,1.5,.7,.32,1);B(0x18181c,-2,13,.6,.08,1.08,1.45);cadeiras.push([-2,13.9,Math.PI]);
  placa('CONCESSIONÁRIA|0 km • pronta entrega',4,1,.1,2.8,8,-Math.PI/2,'#7a1f1f');
  fechar();
  /* hospital: x 33,8..46,2  z 11,2..19,2 */
  const BR=0xf1f4f6,AZ=0x7fb8d8,VM=0xd8352a;
  for(const x of[33.9,46.1])B(BR,x,15.2,.2,8,.3,3.9,true);
  B(BR,40,11.3,12,.2,.3,3.9,true);
  for(const x of[36.25,43.75]){B(BR,x,19.1,4.5,.2,.3,3.9,true);B(0x3d6f9e,x,19.22,3,.04,1.3,2.8);
    B(BR,x+(x<40?-.1:.1),15,4.7,.2,.3,3.9,true)}
  B(BR,40,19.1,3,.2,3.6,3.9);CTX.criarPorta(40,19.1,1.5,3.28,true,3.5,4.5);
  B(BR,40,15.2,12.4,8,3.9,8.2);B(0xaab4bc,40,15.2,12.7,8.3,8.2,8.5);
  for(const [y,c] of[[3.95,AZ],[6,VM],[8,AZ]])B(c,40,19.22,12.4,.06,y,y+.2);
  for(const y of[4.5,6.5])for(let x=35;x<46;x+=2)if(Math.abs(x-40)>1.5)B(0x3d6f9e,x,19.22,1.2,.05,y,y+1.1);
  B(AZ,40,19.3,2.8,.2,3.9,8.9);B(BR,40,19.45,1.5,.05,6.5,8);B(VM,40,19.5,1.2,.04,7.05,7.45);B(VM,40,19.5,.4,.05,6.65,7.85);
  B(BR,40,20.6,3.6,2.8,3.55,3.85);for(const x of[38.35,41.65])B(BR,x,21.8,.22,.22,.3,3.6,true);
  placa('HOSPITAL • EMERGÊNCIA',4.2,.5,40,3.7,22.02,0,'#b3261e');
  const h=CTX.mesh(new THREE.PlaneGeometry(4,4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:CTX.tex(128,128,g=>{g.fillStyle='#777b80';g.fillRect(0,0,128,128);g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.arc(64,64,52,0,7);g.stroke();g.fillStyle='#fff';g.font='bold 70px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',64,68)})}),40,8.52,15);h.castShadow=false;
  CTX.solid(40,15.2,6.2,4,0,8.5);CTX.solids[CTX.solids.length-1].base=3.8; /* teto: só a câmera */
  fechar();
  /* recepção e espera */
  B(AZ,44,16.6,2.4,.8,.32,1.35,true);B(BR,44,16.6,2.6,.95,1.35,1.43);B(0x18181c,43.6,16.6,.6,.08,1.55,2);B(0x8f949b,43.6,16.65,.08,.08,1.43,1.55);
  for(const z of[16.2,17.4])for(let x=34.6;x<38;x+=.75)cadeiras.push([x,z,0]);
  for(const z of[16.2,17.4])CTX.solidoCasa(35.9,z,1.7,.3,1.2);
  B(BR,45.6,18.3,.45,.45,.32,1.4,true);B(0x4aa3e0,45.6,18.3,.34,.34,1.4,1.9);
  placa('TRIAGEM|Aguarde sua senha',2.4,.9,43.8,2.6,15.12);placa('VACINE-SE|Lave as mãos',2,.9,36,2.6,15.12,0,'#2f7a5a');
  /* enfermaria */
  for(const x of[35.2,38,44.6]){B(0x8f949b,x,12.5,.9,2,.6,.85,true);B(BR,x,12.5,.95,2,.85,1.05);B(AZ,x,11.8,.7,.4,1.05,1.18);
    B(0x8f949b,x+.7,11.7,.05,.05,.32,2.2);B(0xbfe4f2,x+.7,11.7,.2,.1,1.8,2.15)}
  B(0x9fd0c0,36.6,12.4,.08,1.8,.5,2.1,true);
  B(BR,45.65,14,.5,1.4,.32,2.3,true);B(VM,45.38,14,.03,.3,1.7,1.8);B(VM,45.38,14,.03,.1,1.6,1.9);
  /* ===== acabamento interno (revestimento por dentro; fachada intacta) ===== */
  const PAR=0xdce3e8,PET=0x2b6cb0,ROD=0x4a5560;
  /* ax: parede ao longo de x (true) ou z; a..b = trecho; f = face; n = lado de dentro */
  const forro=(ax,a,b,f,n,ya=.315)=>{const P=(c,y0,y1,e)=>ax?B(c,(a+b)/2,f+n*e/2,b-a,e,y0,y1):B(c,f+n*e/2,(a+b)/2,e,b-a,y0,y1);
    P(PAR,ya,3.89,.012);if(ya<1){P(ROD,ya,.47,.03);P(PET,.95,1.13,.05)}};
  forro(true,34,46,11.4,1);
  for(const [a,b] of[[34,38.5],[41.5,46]]){forro(true,a,b,14.9,-1);forro(true,a,b,15.1,1);forro(true,a,b,19,-1)}
  forro(true,38.5,41.5,19,-1,3.6);
  for(const [f,n] of[[34,1],[46,-1]]){forro(false,11.4,14.9,f,n);forro(false,15.1,19,f,n)}
  for(const x of[38.5,41.5]){B(PET,x,15,.12,.28,.315,2.9);B(PET,x,18.97,.14,.08,.315,3.6)}
  B(PAR,40,15,3,.22,2.9,3.89);
  B(0xcdd4da,40,15.2,12,7.6,3.88,3.899);
  for(const x of[36,40,44])for(const z of[13,17])B(0xf2f4ee,x,z,1.4,.35,3.86,3.88);
  for(const [x,z] of[[34.45,15.55],[34.45,18.55],[45.55,15.55],[38,18.6]]){
    B(0x9a6248,x,z,.4,.4,.315,.8,true);
    for(const [dx,y,dz,r] of[[0,1.12,0,.26],[.13,.98,.06,.17],[-.12,1.35,-.04,.17]])poe(new THREE.SphereGeometry(r,8,6).translate(x+dx,y,z+dz),0x3f6b46)}
  B(0x8a5a32,44.75,16.45,.28,.36,1.43,1.45);B(0xeef0ea,44.75,16.45,.23,.3,1.45,1.456);
  placa('RECEPÇÃO',1.8,.34,45.93,3,16.8,-Math.PI/2,'#23527c');
  placa('ATENDIMENTO / ENFERMARIA',2.7,.36,40,3.25,15.13,0,'#23527c');
  placa('SAÍDA →',1.2,.34,40,3.75,18.97,Math.PI,'#2f855a');
  const quadro=(x,y,z,ry,w,h,draw)=>{const m=CTX.mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0xd8d8d8,map:CTX.tex(128,Math.round(128*h/w),draw)}),x,y,z);m.rotation.y=ry;m.castShadow=false};
  const anatomia=g=>{g.fillStyle='#f3ead8';g.fillRect(0,0,128,g.canvas.height);g.strokeStyle='#8a5a32';g.lineWidth=6;g.strokeRect(0,0,128,g.canvas.height);
    g.fillStyle='#c98f7a';g.beginPath();g.arc(64,38,15,0,7);g.fill();g.fillRect(46,56,36,54);g.fillRect(30,58,12,52);g.fillRect(86,58,12,52);g.fillRect(47,112,14,56);g.fillRect(67,112,14,56);
    g.fillStyle='#b3261e';g.beginPath();g.arc(70,72,7,0,7);g.fill();g.fillStyle='#23527c';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText('ANATOMIA',64,17)};
  quadro(34.02,2.2,17,Math.PI/2,.9,1.25,anatomia);quadro(45.98,2.2,12.5,-Math.PI/2,.9,1.25,anatomia);
  /* TV da sala de espera */
  B(0x15171c,34.04,18.25,.05,1.36,1.95,2.75);
  const tela=CTX.mesh(new THREE.PlaneGeometry(1.28,.72),new THREE.MeshBasicMaterial({color:0xcccccc,map:CTX.tex(256,144,g=>{
    g.fillStyle='#173a5e';g.fillRect(0,0,256,144);g.fillStyle='#b3261e';g.fillRect(0,108,256,36);
    g.fillStyle='#fff';g.textAlign='center';g.font='bold 30px sans-serif';g.fillText('SAÚDE TV',128,46);
    g.font='18px sans-serif';g.fillText('Beba água e cuide-se',128,80);g.fillText('Aguarde sua senha',128,132)})}),34.07,2.35,18.25);
  tela.rotation.y=Math.PI/2;tela.castShadow=false;
  quadro(37.6,2.45,18.97,Math.PI,.6,.6,g=>{g.fillStyle='#eef0ec';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.strokeStyle='#23303c';g.lineWidth=7;g.stroke();
    for(let i=0;i<12;i++){const a=i*Math.PI/6;g.fillStyle='#23303c';g.fillRect(62+Math.sin(a)*46,62-Math.cos(a)*46,5,5)}
    g.beginPath();g.moveTo(64,28);g.lineTo(64,64);g.lineTo(90,76);g.stroke()});
  const piso=CTX.tex(256,256,g=>{g.fillStyle='#8f9aa3';g.fillRect(0,0,256,256);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=['#cdd5da','#c8d1d7','#d1d7db','#cad3d6'][(i*3+j*5+(i&j))%4];g.fillRect(i*64+1,j*64+1,62,62)}});
  piso.wrapS=piso.wrapT=THREE.RepeatWrapping;piso.repeat.set(12.4/2.4,8/2.4);piso.anisotropy=4;
  CTX.HOSP.piso=new THREE.MeshStandardMaterial({map:piso,color:0x8c8c8c,emissive:0xffffff,emissiveMap:piso,emissiveIntensity:.28,roughness:.35,metalness:.05,envMapIntensity:.3});
  CTX.mesh(new THREE.PlaneGeometry(12.4,8).rotateX(-Math.PI/2),CTX.HOSP.piso,40,.318,15.2).castShadow=false;
  fechar(CTX.HOSP.mat);
  /* ambulância */
  B(BR,43.9,21.4,3.2,1.9,.75,2.5);B(BR,46,21.4,1,1.9,.75,1.7);B(0x17202c,45.9,21.4,.82,1.92,1.7,2.25);
  B(VM,44.2,21.4,4.62,1.94,1.25,1.45);B(VM,45.3,21,.5,.4,2.5,2.66);B(0x2a6cff,45.3,21.8,.5,.4,2.5,2.66);
  for(const x of[43,45.8])for(const z of[20.5,22.3])poe(new THREE.CylinderGeometry(.38,.38,.3,14).rotateX(Math.PI/2).translate(x,.68,z),0x17181c);
  CTX.solidoCasa(44.3,21.4,2.3,1,2.6);
  placa('AMBULÂNCIA 192',2.6,.4,43.8,1.9,22.37,0,'#fff','#b3261e');
  fechar();
  /* cadeiras instanciadas */
  const cg=mergeGeometries([[.55,.1,.55,0,.8,0],[.55,.6,.08,0,1.15,-.24],[.1,.45,.1,0,.53,0]].map(([w,h,d,x,y,z])=>new THREE.BoxGeometry(w,h,d).translate(x,y,z)));
  const im=new THREE.InstancedMesh(cg,CTX.mat(0x3a6f9a),cadeiras.length),o=new THREE.Object3D();
  cadeiras.forEach(([x,z,r],i)=>{o.position.set(x,0,z);o.rotation.y=r;o.updateMatrix();im.setMatrixAt(i,o.matrix);if(z<16||x<34||x>38)CTX.solidoCasa(x,z,.28,.28,1.2)});
  im.computeBoundingSphere();CTX.scene.add(im);
}

/* ===== MÓDULO: mercadinho (x 34..46, z -4,6..3,4) ===== */
{
  let lote=[];
  const pinta=(g,c)=>{const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
  const B=(c,x,z,w,d,ya,yb,s)=>{lote.push(pinta(new THREE.BoxGeometry(w,yb-ya,d).translate(x,(ya+yb)/2,z),c));if(s)CTX.solidoCasa(x,z,w/2,d/2,yb)};
  const fechar=m=>{CTX.mesh(mergeGeometries(lote),m);lote=[]};
  const placa=(t,w,h,x,y,z,ry,bg,fg='#fff')=>{const m=CTX.mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0xd8d8d8,map:CTX.tex(512,Math.round(512*h/w),g=>{const H=g.canvas.height;g.fillStyle=bg;g.fillRect(0,0,512,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`bold ${Math.min(64,H*.62)}px sans-serif`;g.fillText(t,256,H/2)})}),x,y,z);m.rotation.y=ry;m.castShadow=false};
  /* fachada */
  const EXT=0xe6ddcb,VM=0xb8322a,AM=0xe8b424;
  for(const x of[34.1,45.9])B(EXT,x,-.6,.2,8,.3,3.9,true);
  B(EXT,40,-4.5,11.6,.2,.3,3.9,true);
  for(const x of[36.25,43.75]){B(VM,x,3.3,4.5,.2,.3,.9);B(EXT,x,3.3,4.5,.2,2.8,3.9);CTX.solidoCasa(x,3.3,2.25,.1,3.9);
    for(const k of[-2.2,0,2.2])B(0x3b4654,x+k,3.3,.1,.14,.9,2.8);
    CTX.mesh(new THREE.BoxGeometry(4.4,1.9,.03),new THREE.MeshStandardMaterial({color:0x9fd0e0,transparent:true,opacity:.22,roughness:.1,depthWrite:false}),x,1.85,3.3).castShadow=false}
  B(EXT,40,3.3,3,.2,3.05,3.9);CTX.criarPorta(40,3.3,1.5,2.7,true,3.5,4.5);
  B(0x8d8a92,40,-.6,12,8,3.9,4.1);
  for(const z of[-4.55,3.35]){B(VM,40,z,12.2,.25,4.1,4.9);B(AM,40,z,12.3,.3,4.9,5.05)}
  for(const x of[34.05,45.95]){B(VM,x,-.6,.25,7.7,4.1,4.9);B(AM,x,-.6,.3,7.7,4.9,5.05)}
  for(let i=0;i<12;i++)B(i%2?0xf2eee4:VM,34.5+i,3.75,1,.8,3,3.12);
  placa('MERCADINHO',6,1,40,4.5,3.52,0,'#f2e7c6','#1f6b3a');
  CTX.solid(40,-.6,6,4,0,5);CTX.solids[CTX.solids.length-1].base=3.8; /* teto: só a câmera */
  fechar(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}));
  /* interior */
  const P=0xd9d2c0,MAD=0x9a6a3c,MET=0x8f949b,ESC=0x22252b;
  B(P,34.21,-.6,.012,7.6,.315,3.89);B(P,45.79,-.6,.012,7.6,.315,3.89);B(P,40,-4.39,11.6,.012,.315,3.89);
  for(const x of[36.3,43.7])B(P,x,3.19,4.2,.012,.315,.9);
  B(P,40,-.6,11.6,7.6,3.88,3.899);for(const x of[37,40,43])B(0xf4f1e6,x,-.6,.3,5,3.85,3.88);
  placa('HORTIFRÚTI',2.6,.45,34.23,2.7,-.9,Math.PI/2,'#2f855a');
  placa('BEBIDAS / FRIOS',3.2,.45,39,3,-4.37,0,'#23527c');
  placa('MERCEARIA',2.4,.42,39.1,2.8,.7,0,'#8a3f22');
  const prod=[],garrafas=[],frutas=[],CX=[0xd8452f,0xe8b424,0x2f6fb0,0x3f8f4e,0xe07a2a,0xeae4d4,0x7a3f8f];
  /* hortifrúti: bancada inclinada com 6 caixotes */
  B(MAD,34.65,-.9,.9,5.4,.32,.85);CTX.solidoCasa(34.7,-.9,.5,2.7,1.3);
  [0xc92f24,0x4f9a3a,0xf08a1d,0xf2cf2f,0x8a5a32,0x6faa35].forEach((c,i)=>{const z=-3.15+i*.9;
    B(0xb8854f,34.66,z,.82,.8,.85,.95);
    for(let a=0;a<4;a++)for(let b=0;b<4;b++)frutas.push([34.4+a*.18,1.14-a*.04,z-.27+b*.18,c])});
  B(MET,34.6,2.3,.6,.5,.32,1.05,true);B(0xe4e8ea,34.6,2.3,.4,.4,1.05,1.15);B(ESC,34.45,2.3,.06,.3,1.15,1.45);
  /* geladeiras expositoras e freezer */
  const porta=new THREE.MeshStandardMaterial({color:0xbfe4f2,transparent:true,opacity:.18,roughness:.08,depthWrite:false});
  for(let i=0;i<6;i++){const x=35.9+i*1.15;
    B(0xdfeef4,x,-4.33,1.05,.05,.45,2.45);B(MET,x,-4.05,1.1,.65,.32,.55);B(MET,x,-4.05,1.1,.65,2.45,2.65);
    for(const k of[-.54,.54])B(MET,x+k,-4.05,.05,.65,.55,2.45);
    for(let n=0;n<4;n++){const y=.55+n*.47;B(MET,x,-4.08,1.03,.5,y,y+.03);for(let k=0;k<6;k++)garrafas.push([x-.4+k*.16,y+.18,-3.98,CX[(i+n+(k>>1))%7]])}
    CTX.mesh(new THREE.PlaneGeometry(1.02,1.9),porta,x,1.5,-3.72).castShadow=false;B(ESC,x+.4,-3.71,.04,.03,1.2,1.8)}
  CTX.solidoCasa(38.77,-4.05,3.45,.34,2.65);
  B(0xe4e8ea,44.3,-3.9,2.2,.85,.32,1.15,true);B(0x8fc4da,44.3,-3.9,2,.7,1.15,1.18);
  for(let i=0;i<10;i++)prod.push([43.45+i*.19,1.21,-3.9,.16,.06,.5,CX[i%7]]);
  /* gôndolas */
  for(const x of[37.6,40.6]){B(MET,x,-.9,.1,3,.32,1.9);CTX.solidoCasa(x,-.9,.42,1.5,1.9);
    for(const y of[.45,.95,1.45]){B(0xc9ccd0,x,-.9,.8,3,y,y+.04);
      for(const s of[-1,1])for(let k=0;k<9;k++)prod.push([x+s*.23,y+.19,-2.22+k*.33,.26,.3-(k%3)*.04,.27,CX[(k/3+y*4+(s>0?2:0)+(x>39?3:0)|0)%7]])}}
  /* caixa: balcão em L, esteira, leitor, monitor, sacolas e banqueta */
  B(0x2f855a,43.6,.9,.8,2.3,.32,1.3,true);B(0xc9ccd0,43.6,.9,.84,2.34,1.3,1.34);
  B(ESC,43.55,.45,.56,1.25,1.34,1.355);B(0xc0453a,43.55,1.25,.24,.2,1.34,1.37);
  B(ESC,43.4,1.72,.08,.42,1.48,1.82);B(MET,43.4,1.72,.08,.08,1.34,1.5);
  for(const z of[1.93,2.04])B(MET,43.8,z,.3,.03,1.34,1.62);
  B(0x2f855a,44.35,-.33,.75,.16,.32,1.3,true);
  B(ESC,44.52,1,.42,.42,.9,.98);B(MET,44.52,1,.09,.09,.32,.9);B(ESC,44.72,1,.07,.4,1.15,1.6);B(MET,44.07,1,.16,.45,.52,.57);
  fechar(CTX.HOSP.mat);
  const o=new THREE.Object3D(),k=new THREE.Color();
  const inst=(geo,l,esc)=>{const im=new THREE.InstancedMesh(pinta(geo,0xffffff),CTX.HOSP.mat,l.length);
    l.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);if(esc)o.scale.set(p[3],p[4],p[5]);else o.scale.setScalar(1);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,k.set(p[p.length-1]))});
    im.computeBoundingSphere();CTX.scene.add(im)};
  inst(new THREE.BoxGeometry(1,1,1),prod,true);
  inst(new THREE.CylinderGeometry(.055,.065,.3,8),garrafas);
  inst(new THREE.SphereGeometry(.095,8,6),frutas);
  const piso=CTX.tex(256,256,g=>{g.fillStyle='#a49d90';g.fillRect(0,0,256,256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=['#d3ccbc','#cec7b7','#d7d0c1'][(i+j*2)%3];g.fillRect(i*64+1,j*64+1,62,62)}});
  piso.wrapS=piso.wrapT=THREE.RepeatWrapping;piso.repeat.set(11.6/2,7.8/2);
  CTX.mesh(new THREE.PlaneGeometry(11.6,7.8).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:piso,color:0x909090,emissive:0xffffff,emissiveMap:piso,emissiveIntensity:.22,roughness:.4}),40,.316,-.5).castShadow=false;
  CTX.SPOTS.push({x:42.6,z:1,t:'🛒 Comprar lanche / Água',f:b=>{CTX.bip();b.textContent='Compra feita. Obrigado!';CTX.espera=performance.now()+2000}});
}

for(const [m,l] of CTX.blocos)CTX.mesh(mergeGeometries(l),m);
}

export function interiors2(){
/* ===== MÓDULO: Oficina / Tuning (galpão) ===== */
;CTX.OF={x:20,z:-.6,x0:14,x1:26,z0:-4.7,z1:3.6};
{
  const b=(c,x,y,z,sx,sy,sz,g='box',glow=false)=>CTX.add(g,c,x,y,z,sx,sy,sz,0,0,glow);
  const par=(x,z,sx,sz,y=2.55,h=4.5)=>{b(0xffffff,x,y,z,sx,h,sz,'muro');if(y<3)CTX.solid(x,z,sx/2,sz/2,0,4.8)};
  par(20,-4.7,12,.3);par(14,-.55,.3,8.6);par(26,-.55,.3,8.6);par(15.5,3.6,3,.3);par(24.5,3.6,3,.3);par(20,3.6,6,.3,4.35,.9);
  /* revestimento e piso autoiluminados */
  b(0x565b60,20,1.9,-4.53,11.6,3.2,.04,'box',true);
  for(const x of[14.17,25.83])b(0x4a4f55,x,1.9,-.55,.04,3.2,8.2,'box',true);
  b(0x34373b,20,.3,-.55,11.7,.04,8.2,'box',true);
  /* telhado de zinco, platibanda, claraboias e chaminés */
  b(0x8a6a58,20,4.9,-.55,12.3,.2,8.6);
  for(let x=14.5;x<26;x+=1)b(0x9b7a66,x,5.03,-.55,.12,.08,8.6);
  for(const x of[17,23])b(0x8fb4c4,x,5.08,-1.5,1.6,.1,1.2);
  for(const x of[18.8,20]){b(0x7a4a36,x,5.6,-3.6,.45,1.3,.45,'cyl');b(0x5a3426,x,6.35,-3.6,.7,.2,.7,'cone')}
  b(0xffffff,20,5.3,3.6,12.3,1,.35,'muro');b(0xd8d0c0,20,5.85,3.6,12.5,.12,.45);
  /* portas de enrolar recolhidas e batentes amarelos */
  b(0x73787d,20,3.75,3.82,6,.35,.2);
  for(const x of[16.95,23.05])b(0xeab308,x,2.1,3.62,.14,3.6,.4);
  for(const x of[17.5,22.5])b(0xfff4d6,x,4.72,-.8,.3,.08,4,'box',true);
  /* elevador lateral */
  for(const z of[-2.6,.6]){b(0x2b6cb0,24.9,1.7,z,.25,2.8,.25);b(0xeab308,24.3,.55,z,1.2,.12,.18)}
  CTX.solid(24.9,-1,.25,1.75,0,3);
  /* bancada, painel de ferramentas, pneus e compressor */
  b(0xb3261e,17,.8,-4.2,3,1,.7);b(0x9a6238,17,1.34,-4.2,3.1,.1,.8);b(0x2e2a33,17,2.3,-4.48,3,1.2,.06);
  for(let i=0;i<7;i++)b(0xc9ced4,15.9+i*.38,2.3+(i%2)*.15,-4.43,.09,.7,.05);
  CTX.solid(17,-4.2,1.55,.42,0,1.5);
  for(const [x,z,n] of[[14.8,1.8,4],[14.8,.8,3],[25.1,2.5,3]]){for(let i=0;i<n;i++)b(0x17171a,x,.45+i*.27,z,.8,.25,.8,'cyl');CTX.solid(x,z,.4,.4,0,1.5)}
  CTX.add('cyl',0xb3261e,22.8,.75,-4,.7,1.4,.7,0,Math.PI/2);b(0x2e2a33,22.8,1.25,-4,.6,.35,.45);CTX.solid(22.8,-4,.75,.38,0,1.5);
  for(const x of[14.5,25.5])b(0x9a4a22,x,.85,4.2,.6,1.1,.6,'cyl');
  const letreiro=CTX.mesh(new THREE.PlaneGeometry(7,1.5),new THREE.MeshBasicMaterial({map:CTX.tex(560,120,g=>{
    g.fillStyle='#e9dfc4';g.fillRect(0,0,560,120);g.strokeStyle='#8a2f1f';g.lineWidth=10;g.strokeRect(5,5,550,110);
    g.fillStyle='#8a2f1f';g.textAlign='center';g.font='900 54px sans-serif';g.fillText('OFICINA / TUNING',280,70);
    g.font='bold 22px sans-serif';g.fillText('AUTO MECÂNICA • PINTURA • NITRO',280,101);
  })}),20,4.75,3.8);letreiro.castShadow=false;
  const anel=CTX.mesh(new THREE.RingGeometry(1.55,1.72,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x22d3ee,transparent:true,opacity:.8}),CTX.OF.x,.335,CTX.OF.z);
  anel.castShadow=anel.receiveShadow=false;
  CTX.grade=null;
}

/* ===== MÓDULO: Delegacia (estrutura) ===== */
const DELEGACIA_SPAWN=window.DELEGACIA_SPAWN={x:50,y:0,z:-20.5,yaw:0};
{
  const B=(c,xa,xb,ya,yb,za,zb,glow=false,g='box')=>CTX.add(g,c,(xa+xb)/2,(ya+yb)/2,(za+zb)/2,xb-xa,yb-ya,zb-za,0,0,glow);
  const col=(xa,xb,za,zb,top=4.2)=>CTX.solid((xa+xb)/2,(za+zb)/2,(xb-xa)/2,(zb-za)/2,0,top);
  const movel=(c,xa,xb,ya,yb,za,zb)=>{B(c,xa,xb,ya,yb,za,zb);col(xa,xb,za,zb,yb)};
  const externa=(xa,xb,za,zb)=>{col(xa,xb,za,zb,6);B(0x454b55,xa,xb,0,2.9,za,zb);B(0x14254a,xa-.03,xb+.03,2.9,3.4,za-.03,zb+.03);B(0xdfe4e8,xa,xb,3.4,6,za,zb)};
  const forro=(xa,xb,za,zb)=>{B(0x8b949d,xa,xb,0,4.2,za,zb,true);B(0x22272e,xa-.01,xb+.01,0,.18,za-.01,zb+.01,true)};
  const interna=(xa,xb,za,zb)=>{forro(xa,xb,za,zb);col(xa,xb,za,zb)};
  /* pátio e vagas */
  B(0x55565c,43,57,-.02,.03,-18.5,-11.1);
  for(const x of[44.8,48.2,51.8,55.2])B(0xe8e8e8,x-.05,x+.05,.02,.04,-17.5,-12);
  /* casca */
  externa(43.5,56.5,-32.3,-32);externa(43.5,43.8,-32,-18.5);externa(56.2,56.5,-32,-18.5);
  externa(43.8,48.6,-18.8,-18.5);externa(51.4,56.2,-18.8,-18.5);
  B(0xdfe4e8,48.6,51.4,3.05,6,-18.8,-18.5);
  forro(43.8,56.2,-32,-31.96);forro(43.8,43.84,-32,-18.8);forro(56.16,56.2,-32,-18.8);forro(43.8,48.6,-18.84,-18.8);forro(51.4,56.2,-18.84,-18.8);
  B(0x6d7178,43.5,56.5,4.2,4.4,-32.3,-18.5);B(0x80848a,43.5,56.5,6,6.15,-32.3,-18.5);
  /* pilares de tijolo, janelas, marquise, telhado */
  for(const x of[43.6,48.4,51.6,56.4])B(0xffffff,x-.25,x+.25,0,6.6,-18.6,-18.35,false,'muro');
  for(const x of[45,46.9,53.1,55])for(const y of[1.3,4]){B(0xf4f4f4,x-.6,x+.6,y-.08,y+1.18,-18.52,-18.44);B(0x26425e,x-.5,x+.5,y,y+1.1,-18.5,-18.4)}
  B(0x2b3038,48.4,51.6,3.15,3.3,-18.5,-17.3);
  B(0xb9bec4,52.5,54.5,6.15,6.9,-29,-27.5);
  B(0x555a61,45.4,45.55,6.1,9.4,-30,-29.85);for(const y of[7.4,8.3,9.1])B(0x555a61,45,45.95,y,y+.08,-29.97,-29.88);
  /* bandeira do Brasil */
  B(0xcfd3d8,43.7,43.8,0,5.4,-17.1,-17);B(0x1f9d4a,43.8,45.2,4.4,5.35,-17.07,-17.04);
  CTX.add('box',0xf6d21f,44.5,4.875,-17.02,.5,.5,.02,0,Math.PI/4);CTX.add('ball',0x1d3f8f,44.5,4.875,-17,.34,.34,.06);
  /* divisórias: recepção | corredor, carceragem e operações */
  interna(43.8,48.5,-24.6,-24.45);interna(51.5,56.2,-24.6,-24.45);
  interna(51.45,51.6,-32,-28);interna(51.45,51.6,-25.8,-24.6);
  interna(48.4,48.55,-32,-28.5);
  for(const x of[46.5,53.5])for(const z of[-21.5,-28.5])B(0xfff8e8,x-.7,x+.7,4.15,4.19,z-.15,z+.15,true);
  B(0xfff8e8,49.6,50.4,4.15,4.19,-29,-27,true);
  /* recepção: balcão, computador, rádio, pastas e espera */
  movel(0x2d3b57,44.4,48.2,0,1.05,-22.9,-22.3);B(0xb08a5a,44.3,48.3,1.05,1.13,-23,-22.2);
  B(0x17191d,45.2,45.9,1.3,1.75,-22.75,-22.7);B(0x17191d,45.5,45.6,1.13,1.3,-22.75,-22.7);B(0x2e3238,45.2,45.9,1.13,1.16,-23,-22.82);
  B(0x1b1d20,47.5,47.75,1.13,1.33,-22.7,-22.5);B(0x1b1d20,47.68,47.71,1.33,1.6,-22.6,-22.57);
  for(let i=0;i<6;i++)B([0xe8d9a8,0x9cb4d0,0xd8d8d8][i%3],46.6,47.05,1.13+i*.045,1.17+i*.045,-22.7,-22.35);
  for(let i=0;i<4;i++){const z=-22.9+i*.75;B(0x1e4f8f,55.4,56,.42,.52,z,z+.6);B(0x1e4f8f,55.92,56.04,.52,1.05,z,z+.6);B(0x2b2e33,55.65,55.75,0,.42,z+.25,z+.35)}
  col(55.4,56.1,-22.9,-20,1);
  /* 2 celas: grades, beliche e pia */
  col(43.8,48.4,-28.6,-28.42,.9);
  for(let x=43.9;x<48.4;x+=.18)CTX.add('cyl',0x23262b,x,1.45,-28.5,.05,2.9,.05);
  for(const y of[.1,1.4,2.9])B(0x23262b,43.8,48.4,y,y+.09,-28.55,-28.45);
  B(0x6a6d72,43.8,48.4,2.99,4.2,-28.6,-28.45);
  interna(46.05,46.2,-32,-28.5);
  for(const x of[43.85,46.25]){for(const y of[.4,1.6]){movel(0x50555c,x,x+.85,y,y+.14,-31.9,-30);B(0x8fa0b5,x+.05,x+.8,y+.14,y+.25,-31.85,-30.05)}
    B(0x3a3f45,x,x+.08,0,1.75,-30.08,-30);movel(0xd5dade,x+1.55,x+2,.75,.95,-31.9,-31.55)}
  /* sala operacional: mesa, cadeiras, armários e equipamentos */
  movel(0x6e4a30,52.9,54.9,.72,.82,-29.4,-27.4);B(0x2b2e33,53.8,54,0,.72,-28.5,-28.3);
  for(const [x,z] of[[52.5,-28.9],[52.5,-27.9],[55.3,-28.9],[55.3,-27.9]]){B(0x1d2634,x-.25,x+.25,.42,.52,z-.25,z+.25);B(0x1d2634,x<54?x-.27:x+.19,x<54?x-.19:x+.27,.52,1.05,z-.25,z+.25)}
  for(let i=0;i<5;i++){const z=-31.3+i*.6;movel(0x66747f,55.7,56.15,0,2,z,z+.56);B(0x20252b,55.68,55.7,1.5,1.55,z+.15,z+.4)}
  movel(0x2b2e33,52,54.6,0,.8,-31.9,-31.45);
  for(const x of[52.4,53.3,54.2]){B(0x1c232c,x-.28,x+.28,1.05,1.75,-31.9,-31.75);B(0x39434f,x-.22,x+.22,1.12,1.35,-31.75,-31.7);for(const k of[-.17,.11])B(0x1c232c,x+k,x+k+.06,1.75,1.95,-31.87,-31.8)
    CTX.add('ball',0x23303f,x,1,-31.65,.34,.28,.34)}
  /* canvas: letreiro, piso, murais e mapa */
  const quadro=(w,h,x,y,z,ry,desenho,luz=true)=>{const o=CTX.mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:CTX.tex(512,Math.round(512*h/w),desenho),color:luz?0xbbbbbb:0xffffff}),x,y,z);o.rotation.y=ry;o.castShadow=false};
  quadro(5.4,1,50,5.35,-18.28,0,g=>{
    g.fillStyle='#f2f4f6';g.fillRect(0,0,512,95);g.fillStyle='#d4a72c';g.beginPath();g.moveTo(20,14);g.lineTo(74,14);g.lineTo(70,62);g.lineTo(47,86);g.lineTo(24,62);g.fill();
    g.fillStyle='#14254a';g.textAlign='center';g.font='bold 34px sans-serif';g.fillText('★',47,52);g.font='900 34px sans-serif';g.fillText('DELEGACIA DE POLÍCIA',290,60);
  },false);
  const mural=g=>{g.fillStyle='#7a5a3a';g.fillRect(0,0,512,320);g.fillStyle='#eee';for(let i=0;i<8;i++){const x=20+i%4*124,y=18+(i>3)*150;g.fillStyle=i%3?'#e9e9e4':'#f3df8a';g.fillRect(x,y,100,130);g.fillStyle='#555';for(let k=0;k<6;k++)g.fillRect(x+10,y+25+k*16,80-k%2*25,5)}};
  quadro(2,1.2,53.8,2.1,-24.62+.19,0,mural);quadro(2,1.2,43.86,2.1,-21,Math.PI/2,mural);
  quadro(2.8,1.7,54,2.55,-31.94,0,g=>{g.fillStyle='#cfd8c4';g.fillRect(0,0,512,320);g.fillStyle='#4a8fc2';g.fillRect(0,285,512,35);g.strokeStyle='#666';g.lineWidth=12;
    for(let i=1;i<6;i++){g.beginPath();g.moveTo(i*85,60);g.lineTo(i*85,285);g.stroke()}for(const y of[90,170,250]){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke()}
    g.fillStyle='#c22';for(const [x,y] of[[130,130],[300,210],[430,110]]){g.beginPath();g.arc(x,y,11,0,7);g.fill()}g.fillStyle='#222';g.font='bold 28px sans-serif';g.fillText('MAPA DA CIDADE',20,40)});
  const granito=CTX.tex(256,256,g=>{g.fillStyle='#a9abae';g.fillRect(0,0,256,256);CTX.grao(g,1400,['#8d9094','#c3c5c8','#9b9da0'],2,256);g.strokeStyle='#777a7e';g.lineWidth=3;g.strokeRect(0,0,256,256)});
  granito.wrapS=granito.wrapT=THREE.RepeatWrapping;granito.repeat.set(10,11);
  const piso=CTX.mesh(new THREE.PlaneGeometry(12.4,13.2).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:granito,roughness:.4,emissive:0xffffff,emissiveMap:granito,emissiveIntensity:.22}),50,.045,-25.4);piso.castShadow=false;
  CTX.criarPorta(50,-18.3,1.4,3,true,3.5,4.6);
  for(const f of CTX.PORTAS.at(-1).folhas)f.g.position.y=0;
  CTX.grade=null;
}

;const branco=CTX.mat(0xffffff);CTX.brilho={};
/* ===== Beco da Paz: parede, bancada, vigia e coleta ===== */
CTX.geos.baiano=new THREE.BoxGeometry(1,1,1);
CTX.especiais.baiano=CTX.mat(0xffffff,{map:CTX.tex(128,128,g=>{
  g.fillStyle='#a49d93';g.fillRect(0,0,128,128);
  for(let j=0;j<10;j++)for(let i=-1;i<5;i++){g.fillStyle=['#c8622f','#d2713a','#b9572b','#d97f45'][(i*3+j*5+8)%4];g.fillRect(i*32+(j%2)*16+1,j*12.8+1,30,11)}
})});
{const {x,z}=CTX.BECO,y=CTX.H(x,z),zm=z-1.75,yb=CTX.H(x,z-1.35);
  CTX.add('baiano',0xffffff,x,y+.8,zm,4.6,3.2,.3);CTX.solid(x,zm,2.3,.15,0,y+2.4);
  CTX.add('box',0x8a5a32,x-.5,yb+.85,z-1.35,1.8,.09,.55);CTX.solid(x-.5,z-1.35,.9,.28,0,yb+.9);
  for(const k of[-1.3,.3])CTX.add('box',0x4a3a30,x+k,yb+.4,z-1.35,.09,.85,.48);
  [0x3d5a40,0x2b2630,0x3f86c6].forEach((c,i)=>CTX.add('box',c,x-1.1+i*.55,yb+1.02,z-1.35,.36,.24,.3,i*.3));
  CTX.add('beco',0xffffff,x-.3,y+1.95,zm+.18,1.7,.55,.04);
  CTX.add('lampb',0xffd488,x+1.5,y+2.1,zm+.24,.2,.2,.2,0,0,true);CTX.halo('becos',x+1.5,y+2.1,zm+.3);
  CTX.pessoa(x+1.2,CTX.H(x+1.2,z-1),z-1,0,'empe',0x2f8f4e,0xa86b45,'parado');
  let pego=false;
  CTX.SPOTS.push({x:x-.5,z:z-.5,t:'🎒 Pegar equipamento',f:b=>{CTX.bip();b.textContent=pego?'Você já está equipado':'Equipamento coletado!';pego=true;CTX.espera=performance.now()+2000}});
}
/* ===== Loja de armas disfarçada de eletrônica ===== */
CTX.geos.letreiro=new THREE.BoxGeometry(1,1,1);
CTX.especiais.letreiro=CTX.mat(0xffffff,{map:CTX.tex(256,64,g=>{
  g.fillStyle='#174a4a';g.fillRect(0,0,256,64);g.fillStyle='#f6cf4d';g.textAlign='center';
  g.font='bold 22px sans-serif';g.fillText('ELETRÔNICA DO TIÃO',128,29);
  g.fillStyle='#fff';g.font='15px sans-serif';g.fillText('conserta-se TV e rádio',128,52);
})});
;CTX.tetoLoja=CTX.mesh(CTX.geos.box,CTX.matC(0x8f9398),CTX.LOJA.x,CTX.LOJA.y+2.65,CTX.LOJA.z);CTX.tetoLoja.scale.set(4.9,.1,3.9);
{const {x,z,y:y0}=CTX.LOJA,METAL=0x24262b,MAD=0x7a4a28;
  const p=(c,dx,y,dz,sx,sy,sz,rz=0,g='box',glow=false)=>CTX.add(g,c,x+dx,y0+y,z+dz,sx,sy,sz,0,rz,glow);
  const muro=(dx,dz,w,dp)=>{p(0xffffff,dx,.75,dz,w,3.5,dp,0,'baiano');CTX.solid(x+dx,z+dz,w/2,dp/2,0,y0+2.5)};
  muro(0,-1.7,4.6,.2);muro(-2.2,0,.2,3.4);muro(2.2,0,.2,3.4);muro(-1.15,1.7,2.1,.2);muro(1.75,1.7,.9,.2);
  p(CTX.FAV_CONC,0,-.04,0,4.4,.1,3.4,0,'casa');
  /* fachada: porta de enrolar, letreiro e sucata de disfarce */
  p(CTX.FAV_CONC,.6,2.4,1.7,1.4,.22,.24);p(0x8d9196,.6,2.15,1.74,1.38,.28,.1);
  p(0xffffff,-1.15,1.85,1.83,1.9,.5,.05,0,'letreiro');
  p(0x2b2630,-1.7,.28,2,.6,.5,.4);p(0x5a7894,-1.7,.3,2.21,.42,.32,.02);CTX.solid(x-1.7,z+2,.3,.2,0,y0+.6);
  p(0xd9dde0,-.6,.65,1.98,.55,1.3,.4);CTX.solid(x-.6,z+2,.28,.2,0,y0+1.3);
  /* balcão com munição e pistola */
  p(MAD,-.8,.47,-.35,2.4,.94,.5);p(0x3b2a1e,-.8,.98,-.35,2.5,.07,.62);CTX.solid(x-.8,z-.35,1.2,.27,0,y0+1.05);
  p(0x3d5a40,-1.6,1.12,-.35,.3,.2,.22);p(0x8a6a2c,-1.25,1.09,-.3,.24,.15,.2);
  p(METAL,-.4,1.05,-.3,.3,.05,.09);p(METAL,-.52,1.05,-.22,.09,.05,.14);
  /* expositor de armas na parede do fundo */
  p(0xb08a5a,-.2,1.6,-1.57,3.4,1.4,.05);
  const fuzil=(dx,y)=>{p(METAL,dx,y,-1.5,.5,.13,.07);p(METAL,dx+.45,y+.02,-1.5,.42,.045,.05);p(MAD,dx-.38,y-.03,-1.5,.3,.14,.07,.18);
    p(METAL,dx+.08,y-.15,-1.5,.09,.22,.06,.3);p(METAL,dx-.17,y-.12,-1.5,.07,.16,.06,-.35)};
  const pistola=(dx,y)=>{p(METAL,dx,y,-1.5,.3,.09,.06);p(METAL,dx-.1,y-.11,-1.5,.09,.18,.06,-.25)};
  fuzil(-1.05,2.05);fuzil(-1.05,1.55);fuzil(.45,2.05);for(const k of[.2,.7,1.2])pistola(k,1.5);
  /* quadros nas laterais */
  const quadro=(dx,dz,ceu,chao)=>{const f=dx<0?.03:-.03;p(0x3b2a1e,dx,1.65,dz,.05,.62,.82);p(ceu,dx+f,1.75,dz,.02,.3,.68);p(chao,dx+f,1.49,dz,.02,.22,.68)};
  quadro(-2.07,-.6,0x8ac4e8,0x4f8c3f);quadro(-2.07,.6,0xf4a26f,0x3b3440);quadro(2.07,-.4,0xe9c46a,0x7a3b2e);
  /* caixotes, lâmpada, vendedor e compra */
  p(0xa9773f,1.7,.3,-1.25,.6,.6,.6);p(0x8f6234,1.72,.82,-1.25,.45,.45,.45);CTX.solid(x+1.7,z-1.25,.3,.3,0,y0+1.1);
  p(0xffd488,-.2,2.4,0,.34,.08,.34,0,'lampv',true);CTX.halo('varandas',x-.2,y0+2.3,z);
  CTX.pessoa(x-.8,y0,z-1,0,'empe',0x2b2630,0xa86b45,'parado');
  CTX.SPOTS.push({x:x-.6,z,t:'🗂 Acessar Catálogo / Balcão',f:()=>CTX.abrirCatalogo()});
}
for(const [key,list] of Object.entries(CTX.lots)){
  const [g,luzinha,sombra,cel]=key.split('|'),glow=luzinha==='1';
  let m=CTX.especiais[g]??branco;
  if(glow){m=CTX.brilho[g]??=new THREE.MeshBasicMaterial();m.color.setScalar(g=='ball'?3.5:1.5)}
  const im=new THREE.InstancedMesh(CTX.geos[g],m,list.length);
  const c=new THREE.Color();
  list.forEach(([m,col],i)=>{im.setMatrixAt(i,m);im.setColorAt(i,c.set(col))});
  im.castShadow=sombra==='1'&&!/^(cyl|copa|gomo|folha|tufo|ball)$/.test(g);im.receiveShadow=!glow;im.computeBoundingSphere();
  CTX.scene.add(im);
}

for(const [x,z] of CTX.SEMAFOROS)CTX.solid(x,z,.1,.1);

CTX.criarInstancias();
}
