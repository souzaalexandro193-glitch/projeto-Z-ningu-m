import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CTX} from './config.js';

export function world1(){
CTX.resize=resize;
CTX.seguirSol=seguirSol;
CTX.grao=grao;
CTX.superficie=superficie;
CTX.mesh=mesh;
CTX.fio=fio;
CTX.add=add;
CTX.perto=perto;
CTX.ladeiraPerto=ladeiraPerto;
CTX.H=H;
CTX.tree=tree;
CTX.building=building;
/* ===== MÓDULO: pós-processamento ===== */
;CTX.composer=new EffectComposer(CTX.renderer,new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:CTX.MOB?0:2}));
CTX.composer.addPass(new RenderPass(CTX.scene,CTX.camera));
;CTX.bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.45,.5,1.15);
const bloomTam=CTX.bloom.setSize.bind(CTX.bloom);CTX.bloom.setSize=(w,h)=>bloomTam(w/2,h/2); /* meia resolução */
CTX.composer.addPass(CTX.bloom);
CTX.composer.addPass(new OutputPass());
function resize(){
  CTX.composer.setPixelRatio(CTX.dpr());CTX.composer.setSize(innerWidth,innerHeight);
  CTX.renderer.setPixelRatio(CTX.dpr());CTX.renderer.setSize(innerWidth,innerHeight);
  CTX.camera.aspect=innerWidth/innerHeight;
  CTX.camera.zoom=CTX.camera.fov>40?1:Math.min(1,CTX.camera.aspect/1.35);
  CTX.camera.updateProjectionMatrix();
}
addEventListener('resize',CTX.resize);CTX.resize();

;CTX.hemi=new THREE.HemisphereLight(0xaab4ff,0x8a5a48,1);CTX.scene.add(CTX.hemi);
;CTX.sun=new THREE.DirectionalLight(0xffb066,3.2);
CTX.sun.position.set(-90,48,45);CTX.sun.castShadow=false;
CTX.sun.shadow.mapSize.setScalar(CTX.PRESET=='quality'?2048:512);
Object.assign(CTX.sun.shadow.camera,{left:-95,right:95,top:80,bottom:-80,far:260});
CTX.sun.shadow.bias=-.0004;CTX.sun.shadow.normalBias=.15;
CTX.scene.add(CTX.sun,CTX.sun.target);
/* sombra só na área próxima do foco, presa à grade de texels para não tremer */
let raioSombra=0;
function seguirSol(f,r){
  const sc=CTX.sun.shadow.camera,t=2*r/CTX.sun.shadow.mapSize.x*4;
  if(r!==raioSombra){raioSombra=r;Object.assign(sc,{left:-r,right:r,top:r,bottom:-r,near:1,far:280});sc.updateProjectionMatrix()}
  CTX.sun.target.position.set(Math.round(f.x/t)*t,0,Math.round(f.z/t)*t);
  CTX.sun.position.copy(CTX.sun.target.position).addScaledVector(CTX.SOL,130);
}

/* ===== MÓDULO: atmosfera ===== */
CTX.scene.fog=new THREE.FogExp2(0xe3a083,.0021);
CTX.scene.environment=CTX.scene.background.clone();CTX.scene.environment.mapping=THREE.EquirectangularReflectionMapping;
CTX.scene.environmentIntensity=.35;
;CTX.SOL=CTX.sun.position.clone().normalize();
{;CTX.discoSol=new THREE.Mesh(new THREE.SphereGeometry(13,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(6,3,1.3),fog:false}));
CTX.discoSol.position.copy(CTX.SOL).multiplyScalar(650);CTX.scene.add(CTX.discoSol)}

/* ===== MÓDULO: texturas procedurais (cor + relevo/aspereza) ===== */
;CTX.R01=Math.random; /* não usa rnd(): o mapa continua idêntico */
function grao(g,n,cores,r,w=256){for(let i=0;i<n;i++){g.fillStyle=cores[i%cores.length];g.fillRect(CTX.R01()*w,CTX.R01()*w,r,r)}}
function superficie(paint,rx=1,ry=1,bump=1){
  let h;const map=CTX.tex(256,256,g=>{
    const c=document.createElement('canvas');c.width=c.height=256;h=c;paint(g,c.getContext('2d'));
  });
  const rel=new THREE.CanvasTexture(h);rel.wrapS=rel.wrapT=THREE.RepeatWrapping;
  const rug=CTX.tex(256,256,g=>{g.drawImage(h,0,0);g.fillStyle='#ebebeb99';g.fillRect(0,0,256,256)});rug.colorSpace=THREE.NoColorSpace;
  rel.colorSpace=THREE.NoColorSpace;map.repeat.set(rx,ry);rel.repeat.set(rx,ry);rug.repeat.set(rx,ry);
  return new THREE.MeshStandardMaterial({map,bumpMap:rel,roughnessMap:rug,bumpScale:bump,roughness:1});
}
;CTX.fundo=(g,c)=>{g.fillStyle=c;g.fillRect(0,0,256,256)};
const asfalto=(rx,ry)=>CTX.superficie((g,h)=>{
  CTX.fundo(g,'#57545c');CTX.fundo(h,'#ddd');
  for(const y of[60,190]){g.fillStyle='#2a283044';g.fillRect(0,y-14,256,28);h.fillStyle='#aaa';h.fillRect(0,y-14,256,28)}
  CTX.grao(g,5000,['#78757d','#3d3b43','#66636b'],2);CTX.grao(h,4000,['#fff','#999'],2);
},rx,ry,1.2);
const areia=CTX.superficie((g,h)=>{
  CTX.fundo(g,'#eecb8e');CTX.fundo(h,'#ddd');
  for(let y=0;y<256;y+=32)for(const [c,cor,dy] of[[g,'#d9b276',0],[h,'#999',0],[g,'#fbe0a8',8],[h,'#fff',8]]){
    c.strokeStyle=cor;c.lineWidth=7;c.beginPath();
    for(let x=0;x<=256;x+=8)c.lineTo(x,y+dy+6*Math.sin(x/256*Math.PI*4+y));c.stroke();
  }
  CTX.grao(g,3000,['#c9a066','#fff0c8'],2);
},12,1.4,1.5);
;CTX.pedras=CTX.superficie((g,h)=>{
  CTX.fundo(g,'#8d857a');CTX.fundo(h,'#555');
  for(let y=0;y<256;y+=8)for(let x=0;x<256;x+=8){
    const escuro=(y+22*Math.sin(x/256*Math.PI*2)+256)%64<28,v=CTX.R01()*18;
    g.fillStyle=escuro?`rgb(${45+v},${40+v},${50+v})`:`rgb(${225+v},${218+v},${204+v})`;
    for(const c of[g,h]){if(c==h)h.fillStyle='#eee';c.fillRect(x+CTX.R01(),y+CTX.R01(),6.5,6.5)}
  }
},20,1,1.5);
;CTX.reboco=CTX.superficie((g,h)=>{
  CTX.fundo(g,'#f4f0ea');CTX.fundo(h,'#ddd');CTX.grao(g,2500,['#ddd6cc','#fff'],3);CTX.grao(h,2500,['#fff','#aaa'],3);
  for(const [px,py] of[[0,200],[150,20],[190,216]])for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    g.fillStyle='#c9876a';h.fillStyle='#888';
    for(const c of[g,h])c.fillRect(px+i*22+(j%2)*11,py+j*11,20,9);
  }
},1,1,1.2);
;CTX.tijolo=CTX.superficie((g,h)=>{
  CTX.fundo(g,'#cfc5b4');CTX.fundo(h,'#444');
  for(let y=0,l=0;y<256;y+=32,l++)for(let x=-32*(l%2);x<256;x+=64){
    g.fillStyle=['#a8503a','#b85f42','#99452f'][(l+(x+64)/64)%3|0];g.fillRect(x+3,y+3,58,26);
    h.fillStyle='#ddd';h.fillRect(x+3,y+3,58,26);
  }
  CTX.grao(g,2500,['#7a382766','#e0a08855'],3);CTX.grao(h,2500,['#fff','#999'],2);
},1,1,2);
;CTX.telha=(rx,ry)=>CTX.superficie((g,h)=>{
  for(let x=0;x<256;x++){const v=Math.abs(Math.sin(x/32*Math.PI));
    g.fillStyle=`hsl(20,8%,${58+36*v}%)`;g.fillRect(x,0,1,256);h.fillStyle=`hsl(0,0%,${25+65*v}%)`;h.fillRect(x,0,1,256)}
  for(let y=0;y<256;y+=64){g.fillStyle='#0006';g.fillRect(0,y,256,6);h.fillStyle='#222';h.fillRect(0,y,256,6)}
  CTX.grao(g,1800,['#5b3a2a44','#fff5'],3);
},rx,ry,2.5);
const uvMundo=(geo,e=6)=>{
  const p=geo.attributes.position,uv=[];
  for(let i=0;i<p.count;i++)uv.push(p.getX(i)/e,p.getZ(i)/e);
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return geo;
};
const rua=asfalto(1,1);rua.side=THREE.DoubleSide;

let seed=7;
;CTX.rnd=(a=0,b=1)=>a+(b-a)*((seed=(seed*16807)%2147483647)/2147483647);
;CTX.pick=a=>a[Math.floor(CTX.rnd()*a.length)];
;CTX.mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o});
function mesh(geo,m,x=0,y=0,z=0,parent=CTX.scene){
  const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;
}
;const mats=new Map();CTX.matC=c=>mats.get(c)??mats.set(c,CTX.mat(c)).get(c);
;CTX.box=(w,h,d,c,x,y,z,p)=>{const o=CTX.mesh(CTX.geos.box,CTX.matC(c),x,y,z,p);o.scale.set(w,h,d);return o};

/* peças repetidas, agrupadas em InstancedMesh */
;CTX.geos={
  box:new THREE.BoxGeometry(1,1,1),
  cyl:new THREE.CylinderGeometry(.5,.5,1,8),
  cone:new THREE.ConeGeometry(.5,1,16),
  roof:new THREE.ConeGeometry(.707,1,4).rotateY(Math.PI/4),
  ball:new THREE.SphereGeometry(.5,14,10),
  copa:new THREE.SphereGeometry(.5,12,8),
  vidro:new THREE.BoxGeometry(1,1,1),muro:new THREE.BoxGeometry(1,1,1),beiral:new THREE.BoxGeometry(1,1,1),
  moita:new THREE.IcosahedronGeometry(.5,0),
  degrau:new THREE.BoxGeometry(1,1,1),beco:new THREE.BoxGeometry(1,1,1),lampv:new THREE.BoxGeometry(1,1,1),
  lampi:new THREE.SphereGeometry(.5,8,6),lampb:new THREE.SphereGeometry(.5,8,6),tufo:new THREE.ConeGeometry(.5,1,5,1,true),placa:new THREE.BoxGeometry(1,1,1),
  canal:new THREE.CylinderGeometry(.5,.5,1,6).rotateX(Math.PI/2),
  folha:new THREE.PlaneGeometry(1,1,10,4).rotateX(-Math.PI/2).translate(.5,0,0),
  gomo:new THREE.ConeGeometry(.5,1,3,1,true,0,Math.PI/4)
};
CTX.geos.casa=CTX.geos.box;
{const p=CTX.geos.copa.attributes.position,v=new THREE.Vector3();
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(1+.16*Math.sin(v.x*17)*Math.sin(v.y*19+1)*Math.sin(v.z*15+2));p.setXYZ(i,v.x,v.y,v.z)}
CTX.geos.copa.computeVertexNormals()}
{const p=CTX.geos.folha.attributes.position;
for(let i=0;i<p.count;i++){const u=p.getX(i),z=p.getZ(i);
  p.setXYZ(i,u,.22*Math.sin(u*2.5)-.35*u*u-Math.abs(z)*.2,z*Math.sin(Math.PI*(u*.9+.08))*(i%2?.7:1))}
CTX.geos.folha.computeVertexNormals()}
;CTX.lots={};
const dummy=new THREE.Object3D();dummy.rotation.order='YXZ';
;CTX.mute=false;CTX.det=false;

/* avenida da orla: tudo de z>=24.5 para a frente anda AV metros */
;CTX.AV=8;CTX.av=z=>z>=24.5?z+CTX.AV:z;
;CTX.halos={varandas:[],becos:[],igreja:[]};CTX.fios=[];CTX.pontos=[];
;CTX.halo=(canal,x,y,z)=>{if(!CTX.mute&&CTX.SCENARIO_QUALITY.enableExtraLights)CTX.halos[canal].push(x,y,CTX.av(z))};
/* catenária aproximada por 6 segmentos; tudo vira um único LineSegments */
function fio(a,b,queda){
  a=[a[0],a[1],CTX.av(a[2])];b=[b[0],b[1],CTX.av(b[2])];
  if(!CTX.SCENARIO_QUALITY.enableWires||CTX.mute)return;
  let ant=a;
  for(let i=1;i<=6;i++){
    const u=i/6,p=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-queda*4*u*(1-u),a[2]+(b[2]-a[2])*u];
    CTX.fios.push(...ant,...p);ant=p;
  }
}
function add(g,c,x,y,z,sx,sy,sz,ry=0,rz=0,glow=false){
  if(CTX.mute)return;
  dummy.position.set(x,y,CTX.av(z));dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,ry,rz);dummy.updateMatrix();
  const sombra=!CTX.det&&!glow&&Math.max(sx,sy,sz)>=1;
  const cel=''; /* um lote por geometria: menos draw calls */
  (CTX.lots[[g,glow?1:0,sombra?1:0,cel].join('|')]??=[]).push([dummy.matrix.clone(),c]);
}

/* obstáculos: retângulos girados; top serve para a câmera */
;CTX.solids=[];
/* grade espacial 2D, montada no primeiro uso */
const CEL=8,VAZIA=[];;CTX.grade=null;
const chave=(i,j)=>i*1000+j;
function perto(x,z){
  if(!CTX.grade){
    CTX.grade=new Map();
    for(const o of CTX.solids){
      const r=Math.hypot(o.hw,o.hd)+1;
      for(let i=Math.floor((o.x-r)/CEL);i<=Math.floor((o.x+r)/CEL);i++)
        for(let j=Math.floor((o.z-r)/CEL);j<=Math.floor((o.z+r)/CEL);j++){
          const k=chave(i,j);if(!CTX.grade.has(k))CTX.grade.set(k,[]);CTX.grade.get(k).push(o);
        }
    }
  }
  return CTX.grade.get(chave(Math.floor(x/CEL),Math.floor(z/CEL)))||VAZIA;
}
;CTX.solid=(x,z,hw,hd,r=0,top=0)=>!CTX.mute&&CTX.solids.push({x,z:CTX.av(z),hw,hd,c:Math.cos(r),s:Math.sin(r),top});

/* base da maquete */
/* base recortada em volta da garagem subterrânea (x -9..9, z -6..24) */
for(const [a,b,c,d,e,f] of[[-62,-9,-7,-1,-67,72],[9,62,-7,-1,-67,72],[-9,9,-7,-1,-67,-5],[-9,9,-7,-1,25,72],[-9,9,-7,-4.6,-5,25]])
  CTX.box(b-a,d-c,f-e,0x6b432c,(a+b)/2,(c+d)/2,(e+f)/2);
CTX.box(126,1,141,0x3d2618,0,-7.4,2.5);
CTX.box(120,1,55,0x8d9a58,0,-.56,-37.5);
{ /* laje do asfalto (topo em y=0), aberta só no poço da rampa; UV igual à original */
  const l=[[-60,2.65,-11,33],[6.9,60,-11,33],[2.65,6.9,-11,-5],[2.65,6.9,5,33]].map(([a,b,c,d])=>{
    const g=new THREE.BoxGeometry(b-a,.3,d-c).translate((a+b)/2,-.15,(c+d)/2),p=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+60)/120,(33-p.getZ(i))/44);
    return g;
  });
  CTX.mesh(mergeGeometries(l),asfalto(20,6));
}
CTX.box(120,1.15,11,0xffffff,0,-.43,34.5+CTX.AV).material=areia;

/* morro */
;CTX.step=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
;CTX.relevo=(x,z)=>(24*Math.exp(-((x+20)**2/420+(z+40)**2/230))+17*Math.exp(-((x-24)**2/380+(z+44)**2/180)))
  *CTX.step(-12,-23,z)*CTX.step(-65,-54,z)*CTX.step(60,46,Math.abs(x))*(1-CTX.step(40,43,x)*CTX.step(-37,-33,z));
/* ===== MÓDULO: ladeiras (ruas do morro) ===== */
;CTX.LADEIRAS=[
  [[-9,-10],[-6,-19],[-33,-24],[-8,-31],[-20,-39]],
  [[27,-10],[40,-22],[12,-29],[24,-37]]
];
/* curvas suaves + perfil de altura contínuo */
for(const l of CTX.LADEIRAS){
  let p=l;
  for(let n=0;n<2;n++)p=[p[0],...p.slice(1).flatMap((b,i)=>[.25,.75].map(t=>[p[i][0]+(b[0]-p[i][0])*t,p[i][1]+(b[1]-p[i][1])*t])),p.at(-1)];
  const r=[[...p[0]]];
  p.slice(1).forEach((b,i)=>{const a=p[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.5);for(let k=1;k<=n;k++)r.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])});
  r.forEach(q=>q[2]=CTX.relevo(q[0],q[1]));
  for(let n=0;n<14;n++){const y=r.map(q=>q[2]);for(let i=1;i<r.length-1;i++)r[i][2]=(y[i-1]+2*y[i]+y[i+1])/4}
  l.splice(0,l.length,...r);
}
const trechos=CTX.LADEIRAS.flatMap(l=>l.slice(1).map((b,i)=>[l[i],b]));
/* ponto do eixo da ladeira mais próximo de (x,z) */
function ladeiraPerto(x,z){
  let md=1e18,mx=0,mz=0;
  for(let i=0;i<trechos.length;i++){
    const a=trechos[i][0],b=trechos[i][1],dx=b[0]-a[0],dz=b[1]-a[1];
    const k=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
    const px=a[0]+dx*k,pz=a[1]+dz*k,d=(x-px)**2+(z-pz)**2;
    if(d<md){md=d;mx=px;mz=pz}
  }
  return {d:Math.sqrt(md),x:mx,z:mz};
}
;CTX.LOJA={x:-42,z:-30};CTX.LOJA.y=CTX.relevo(CTX.LOJA.x,CTX.LOJA.z+1.6);
/* terreno aplainado onde a rua passa */
function H(x,z){
  if(Math.abs(x-CTX.LOJA.x)<3&&Math.abs(z-CTX.LOJA.z)<2.4)return CTX.LOJA.y; /* piso da loja */
  if(x>43&&x<58&&z>-34&&z<-10)return 0; /* lote da delegacia */
  let md=1e9,s=0,w=0;
  for(const [a,b] of trechos){
    const dx=b[0]-a[0],dz=b[1]-a[1],k=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
    const d=Math.hypot(x-a[0]-dx*k,z-a[1]-dz*k),p=1/(d**6+.01);
    s+=(a[2]+(b[2]-a[2])*k)*p;w+=p;if(d<md)md=d;
  }
  return md>=6.4?CTX.relevo(x,z):THREE.MathUtils.lerp(s/w,CTX.relevo(x,z),CTX.step(3.4,6.4,md));
}

const terr=new THREE.PlaneGeometry(120,54,160,80).rotateX(-Math.PI/2).translate(0,0,-38);
const tp=terr.attributes.position,cols=[];
for(let i=0;i<tp.count;i++){
  const h=CTX.H(tp.getX(i),tp.getZ(i));tp.setY(i,h);
  const c=new THREE.Color(h>18?0x55793f:CTX.pick([0x6f8f45,0x769448,0x82914a]));cols.push(c.r,c.g,c.b);
}
terr.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
terr.computeVertexNormals();
CTX.mesh(terr,CTX.mat(0xffffff,{vertexColors:true}));

;CTX.acaso=(x,z,n=0)=>Math.abs(Math.sin(x*91.7+z*13.1+n*7.3)*4375.5)%1;
function tree(x,y,z,s=1){
  CTX.solid(x,z,.18*s,.18*s);
  CTX.pick([0,1,2]);const a=CTX.rnd(0,3),v=Math.floor(CTX.acaso(x,z)*3);
  const tons=[[0x3f7a3a,0x55933f,0x32662f],[0x4f8c3f,0x6fa34a,0x3f7a3a],[0x2f6b42,0x468a4c,0x255738]][v];
  CTX.add('cyl',0x6d4a30,x,y+.65*s,z,.34*s,1.3*s,.34*s);
  for(const k of[-1,1])CTX.add('cyl',0x6d4a30,x+Math.cos(a)*k*.3*s,y+1.45*s,z-Math.sin(a)*k*.3*s,.15*s,.95*s,.15*s,a,-k*.65);
  CTX.add('copa',tons[0],x,y+2.25*s,z,2.3*s,1.7*s,2.3*s,a);
  for(const k of[-1,1])CTX.add('copa',tons[k<0?1:2],x+Math.cos(a)*k*.8*s,y+(1.9+k*.12)*s,z-Math.sin(a)*k*.8*s,1.6*s,1.25*s,1.6*s,a+k);
  for(let i=0;i<2;i++)CTX.add('tufo',0x5f8a3c,x+Math.cos(a+i*3)*.35*s,y+.15,z+Math.sin(a+i*3)*.35*s,.3,.35,.3,i);
}
/* mirante no alto do morro (frente = +z, por onde se entra) */
;CTX.MIR={x:-21,z:-43.5,hw:2.5,hd:2};
;CTX.noMirante=(x,z,m=0)=>Math.abs(x-CTX.MIR.x)<CTX.MIR.hw+m&&Math.abs(z-CTX.MIR.z)<CTX.MIR.hd+m;
;CTX.MIR_Y=Math.max(...[-2.5,-1.25,0,1.25,2.5].map(d=>CTX.H(CTX.MIR.x+d,CTX.MIR.z+CTX.MIR.hd)))+.08;
const stair=z=>-18+5*Math.sin(z*.28);
const stair2=z=>24+4*Math.sin((z+39)*.3);
;CTX.stairs=[[stair,-42],[stair2,-39.5],
  [z=>-36+2*Math.sin(z*.5),-36],[z=>-3+2.5*Math.sin(z*.4),-40],[z=>40+2*Math.sin(z*.45),-38]];
const travessa=x=>-27.5+1.5*Math.sin(x*.25);
/* barra entre dois pontos */
function barra(a,b,cor,e){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=Math.hypot(dx,dz);
  CTX.add('box',cor,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.hypot(h,dy),e,e,Math.atan2(-dz,dx),Math.atan2(dy,h));
}
function criarEscadarias(){
  const tons=[0xd9d0c0,0xc9bfae,0xd2c8b4,0xbfb7a8];
  CTX.stairs.forEach(([f,ini],n)=>{
    const ant=[null,null];
    for(let i=0,z=ini;z<-12;z+=.4,i++){
      const x=f(z),y=CTX.H(x,z),ry=Math.atan2(f(z+.2)-f(z-.2),.4);
      if(CTX.ladeiraPerto(x,z).d<=3.3){ant.fill(null);continue}
      CTX.add('degrau',tons[(i+Math.floor(i/8))%4],x,y-.1,z,1.8,.9,.55,ry);
      const frente=CTX.H(f(z-.4),z-.4)<y?-.26:.26;
      CTX.add('box',n?0xe9b44c:0xf3ead8,x+Math.sin(ry)*frente,y+.36,z+Math.cos(ry)*frente,1.82,.04,.07,ry);
      CTX.det=true;
      if(i%3==0)for(const k of[0,1]){
        const px=x+(k?1:-1)*Math.cos(ry)*.98,pz=z-(k?1:-1)*Math.sin(ry)*.98,topo=[px,CTX.H(x,z)+1.25,pz];
        CTX.add('box',0x3f4a55,px,y+.7,pz,.07,1.15,.07);
        if(ant[k])barra(ant[k],topo,n?0x2f79c4:0x3f4a55,.08);
        ant[k]=topo;
      }
      const lado=i%16<8?1:-1,qx=x+lado*1.4,qz=z,qy=CTX.H(qx,qz);
      if(CTX.SCENARIO_QUALITY.enableMicroProps&&i%8==4){
        CTX.add('cyl',0xb5613f,qx,qy+.2,qz,.34,.4,.34);CTX.add('moita',0x4f8c3f,qx,qy+.52,qz,.5,.45,.5,i);
        CTX.add('tufo',0x7b9a48,x-lado*1.25,CTX.H(x-lado*1.25,z)+.18,z,.3,.42,.3,i);
      }
      CTX.det=false;
      if(CTX.SCENARIO_QUALITY.enableExtraLights&&i%12==6){
        CTX.add('box',0x2e2a33,qx,qy+1,qz,.09,2,.09);CTX.add('lampb',0xffd488,qx,qy+2.05,qz,.24,.24,.24,0,0,true);
        CTX.halo('becos',qx,qy+2.05,qz);
      }
    }
  });
}
criarEscadarias();
;CTX.nearStair=(x,z)=>(x>-45&&x<47&&Math.abs(z-travessa(x))<2.1)||CTX.stairs.some(([f])=>[-1.2,0,1.2].some(o=>Math.abs(x-f(z+o))<2.2));

;CTX.paint=[0xe4574c,0xf29e38,0xf6cf4d,0x4fb3a9,0x3f86c6,0xe87ea1,0x9a6fc0,0x8cc265,0xf3ead8,0xd9774f];
/* reboco claro, terracota, azul desbotado, amarelo pastel, verde, rosa */
const TINTAS=[0xf3ead8,0xc4673f,0x8aaec4,0xf2dc8f,0x9dbb8a,0xe3a08c,0xe4574c,0x4fb3a9];
/* ===== MÓDULO: factories do morro ===== */
function kitCasa(c){
  const {px,pz,h,w,d,r}=c,co=Math.cos(r),se=Math.sin(r);
  c.s=n=>CTX.acaso(px,pz,n);
  c.peca=(g,cor,dx,y,dz,sx,sy,sz,rz=0,glow=false)=>CTX.add(g,cor,px+dx*co+dz*se,y,pz-dx*se+dz*co,sx,sy,sz,r,rz,glow);
  c.janela=(x,y,on=false,lw=.38,lh=.44)=>{
    c.peca(on?'box':'vidro',on?0xffc766:0x6f8fb0,x,y,d/2+.01,lw,lh,.04,0,on);
    CTX.det=true;
    c.peca('box',0xf5f0e6,x,y-lh/2-.03,d/2+.07,lw+.12,.06,.15);c.peca('box',0xf5f0e6,x,y+lh/2+.03,d/2+.05,lw+.1,.06,.11);
    for(const k of[-1,1])c.peca('box',0xf5f0e6,x+k*(lw/2+.02),y,d/2+.05,.045,lh,.1);
    CTX.det=false;
  };
  c.porta=(x,alt=.9)=>{c.peca('box',0x6d4330,x,h+alt/2,d/2+.02,.3,alt,.05);c.peca('box',0xf5f0e6,x,h+alt+.04,d/2+.06,.42,.07,.14)};
}
/* corpo, muro de arrimo, ar-condicionado e antena; devolve o topo */
function corpoCasa(c,t){
  const {px,pz,h,w,d,r}=c,tijolinho=c.s(4)<.16;
  c.peca(tijolinho?'muro':'casa',tijolinho?0xffffff:TINTAS[Math.floor(c.s(5)*TINTAS.length)],0,h+(t-1.6)/2,0,w,t+1.6,d);
  CTX.solid(px,pz,w/2,d/2,r,h+t+.6);
  const base=CTX.H(px+Math.sin(r)*(d/2+.2),pz+Math.cos(r)*(d/2+.2));
  if(h-base>.25)c.peca(c.s(6)<.5?'muro':'casa',0xb8aa98,0,(base+h)/2-.15,d/2+.12,w*1.14,h-base+.3,.2);
  if(h-base>.8&&c.s(22)<.35)for(let i=0;i<5;i++)c.peca('box',CTX.paint[(i*3+Math.floor(c.s(23)*9))%10],w*(i/5-.4),(base+h)/2-.1+(i%2)*.18,d/2+.23,w*.17,.3+(i%3)*.12,.02,(i-2)*.3);
  CTX.det=true;
  if(c.s(7)<.35){
    c.peca('box',0xe8e8e4,w/2+.08,h+t*.55,0,.17,.24,.36);
    c.peca('box',0x55525c,w/2+.17,h+t*.55,0,.02,.16,.26);
  }
  if(c.s(8)<.45){
    c.peca('box',0x55525c,-w*.3,h+t+1,-d*.25,.03,1.3,.03);
    for(let i=0;i<3;i++)c.peca('box',0x55525c,-w*.3,h+t+1.3+i*.13,-d*.25,.44-i*.1,.022,.022);
  }
  CTX.det=false;
  if(!CTX.mute&&c.s(17)<.45)CTX.pontos.push([px,h+t+.25,pz]);
  criarViela(c,t);
  return h+t;
}
function criarViela(c,t){
  const {h,w,d}=c,lado=c.s(18)<.5?1:-1,x=lado*(w/2+.22);
  const mundo=(dx,dz)=>[c.px+dx*Math.cos(c.r)+dz*Math.sin(c.r),c.pz-dx*Math.sin(c.r)+dz*Math.cos(c.r)];
  const [wx,wz]=mundo(x,d*.25),chao=CTX.H(wx,wz),y=Math.max(h,chao);
  if(CTX.SCENARIO_QUALITY.enableExtraLights&&c.s(16)<.18){
    c.peca('lampb',0xffc766,lado*(w/2+.07),y+1.1,d*.25,.14,.18,.14,0,true);CTX.halo('becos',wx,y+1.1,wz);
  }
  if(!CTX.SCENARIO_QUALITY.enableMicroProps)return;
  CTX.det=true;
  if(c.s(12)<.2){c.peca('box',0xa9773f,x,chao+.19,0,.38,.38,.38);c.peca('box',0x8f6234,x,chao+.52,.03,.28,.28,.28)}
  else if(c.s(13)<.18){c.peca('cyl',0x2f7a5a,x,chao+.3,-d*.2,.34,.6,.34);c.peca('cyl',0x2e2a33,x,chao+.63,-d*.2,.38,.07,.38)}
  if(c.s(14)<.09)c.peca('beco',0xffffff,w*.28,h+t-.2,d/2+.04,.62,.22,.04);
  if(c.s(15)<.2)c.peca('muro',0xffffff,x,chao+.2,d*.45,.18,.75,d*.6);
  CTX.det=false;
}
function varal(c,topo){
  const y=topo+.85,x=c.w*.45,z=c.d*.25;
  const p=dx=>[c.px+dx*Math.cos(c.r)+z*Math.sin(c.r),y,c.pz-dx*Math.sin(c.r)+z*Math.cos(c.r)];
  CTX.det=true;
  for(const k of[-1,1])c.peca('box',0x55525c,k*x,topo+.5,z,.04,.72,.04);
  for(let i=0;i<4;i++)c.peca('box',[0xf5f0e6,0xe4574c,0x3f86c6,0xf6cf4d][(i+Math.floor(c.s(19)*4))%4],-x*.7+i*x*.47,y-.2,z,.26,.34,.02);
  CTX.det=false;
  CTX.fio(p(-x),p(x),.04);
}
function laje(c,topo,caixa){
  if(CTX.SCENARIO_QUALITY.enableWires&&c.s(11)<.4)varal(c,topo);
  c.peca('box',0xbdb3a6,0,topo+.08,0,c.w*1.08,.16,c.d*1.08);
  if(caixa){c.peca('cyl',0x2f79c4,c.w*.2,topo+.46,-c.d*.15,.7,.6,.7);c.peca('cyl',0x2866a6,c.w*.2,topo+.8,-c.d*.15,.76,.08,.76)}
}
function telhado(c,topo){
  const {w,d}=c;
  if(c.s(9)<.3){c.peca('beiral',0xb9bcc0,0,topo+.18,0,w*1.2,.07,d*1.2,.11);return} /* fibrocimento */
  const cor=[0xb5533a,0xc4673f,0x8f4232][Math.floor(c.s(10)*3)];
  c.peca('beiral',0xc4673f,0,topo+.03,0,w*1.22,.09,d*1.22);
  c.peca('roof',cor,0,topo+.45,0,w*1.14,.8,d*1.14);
  CTX.det=true;
  for(let i=0;i<8;i++)c.peca('canal',0xa84f33,w*1.22*((i+.5)/8-.5),topo+.08,d*.6,.16,.14,.2);
  CTX.det=false;
}
function sacada(c,y,larg){
  const z=c.d/2+.42;
  if(c.s(20)<.6){
    c.peca('lampv',0xffc766,larg*.4,y+.55,c.d/2+.06,.1,.14,.08,0,true);
    CTX.halo('varandas',c.px+Math.sin(c.r)*(c.d/2+.15),y+.55,c.pz+Math.cos(c.r)*(c.d/2+.15));
  }
  c.peca('box',0xd9d0c0,0,y,c.d/2+.22,larg,.08,.44);
  CTX.det=true;
  c.peca('box',0x3b3440,0,y+.34,z,larg,.05,.05);
  for(let i=0;i<6;i++)c.peca('box',0x3b3440,larg*(i/5-.5),y+.18,z,.035,.3,.035);
  CTX.det=false;
}
function criarCasaSimples(c){
  const t=1.25+c.s(1)*.35,topo=corpoCasa(c,t);
  c.porta(0,.85);c.janela(-c.w*.3,c.h+.65,c.luzes[0]);c.janela(c.w*.3,c.h+.65,c.luzes[1]);
  telhado(c,topo);
}
function criarSobrado(c){
  const topo=corpoCasa(c,2.35+c.s(1)*.3);
  c.porta(-c.w*.26);c.janela(c.w*.22,c.h+.62,c.luzes[0],.5);
  for(const k of[-.24,.24])c.janela(c.w*k,c.h+1.75,c.luzes[1]&&k>0,.38,.6);
  sacada(c,c.h+1.18,c.w*.96);
  if(c.s(2)<.6)telhado(c,topo);else laje(c,topo,true);
}
function criarPredioMorro(c){
  const n=c.s(1)<.5?3:4,topo=corpoCasa(c,n*1.05+.1);
  c.porta(0,.8);
  for(let i=0;i<n;i++)for(const k of[-.29,.29])c.janela(c.w*k,c.h+.62+i*1.05,(i+(k>0))%3==0&&c.luzes[i%2],.36,.42);
  for(let i=1;i<n;i++)if(i%2)sacada(c,c.h+.2+i*1.05,c.w*.9);
  laje(c,topo,true);
}
function criarComercioEsquina(c){
  const {h,w,d}=c,topo=corpoCasa(c,1.55),z=d/2;
  c.peca('box',0x2b2630,0,h+.45,z+.02,w*.72,.9,.04);
  CTX.det=true;
  for(let i=0;i<6;i++)c.peca('box',0x8d8a92,w*.72*(i/5-.5),h+.45,z+.06,.03,.9,.03);
  CTX.det=false;
  const cor=[0xe4574c,0x3f86c6,0x2f8f4e,0xf29e38][Math.floor(c.s(2)*4)],n=7,l=w*1.04/n;
  for(let i=0;i<n;i++){
    const x=-w*.52+l*(i+.5),tom=i%2?0xfff4e0:cor;
    c.peca('box',tom,x,h+1.06,z+.27,l,.05,.54);c.peca('box',tom,x,h+.98,z+.53,l,.14,.03);
  }
  c.peca('box',cor,0,h+1.34,z+.04,w*.8,.26,.05);
  laje(c,topo,c.s(3)<.5);
}
function criarObra(c){
  const {w,d,h}=c;
  const topo=corpoCasa({...c,s:n=>n==4?0:c.s(n)},2.3);
  c.porta(-w*.25);c.janela(w*.22,h+.65,c.luzes[0]);c.janela(w*.22,h+1.7,c.luzes[1]);
  c.peca('box',0x9a9690,0,h+1.18,0,w*1.04,.14,d*1.04);c.peca('box',0x9a9690,0,topo+.06,0,w*1.06,.14,d*1.06);
  for(const i of[-1,1])for(const k of[-1,1]){
    c.peca('box',0x9a9690,i*w/2,h+1.15,k*d/2,.18,2.4,.18);
    for(const q of[-.05,.05])c.peca('box',0x6b4a3a,i*w/2+q,topo+.42,k*d/2,.025,.6,.025);
  }
  if(c.s(9)<.5)c.peca('beiral',0xb9bcc0,0,topo+.75,0,w*.9,.06,d*.9,.1);
}
function criarEscalonado(c){
  const {w,d,h}=c,t=1.4,topo=corpoCasa(c,t),l=c.s(2)<.5?1:-1,cor=TINTAS[Math.floor(c.s(21)*TINTAS.length)];
  c.porta(l*w*.2);c.janela(-l*w*.25,h+.75,c.luzes[0],.5,.36);
  c.peca('casa',cor,-l*w*.14,topo+.6,-d*.18,w*.72,1.2,d*.64);
  c.peca('vidro',0x6f8fb0,-l*w*.25,topo+.65,d*.15,.34,.52,.04);c.peca('box',0x6d4330,l*w*.08,topo+.45,d*.15,.3,.86,.04);
  c.peca('beiral',0xbdb3a6,-l*w*.14,topo+1.24,-d*.18,w*.8,.1,d*.72);
  c.peca('box',0x3b3440,0,topo+.4,d/2,w,.05,.05);for(let i=0;i<5;i++)c.peca('box',0x3b3440,w*(i/4-.5),topo+.2,d/2,.04,.4,.04);
  for(let i=0;i<6;i++)c.peca('degrau',0xc9bfae,l*(w/2+.16),h+(i+.5)*t/12,d*.4-i*d*.13,.3,(i+1)*t/6,d*.13);
  for(const k of[-.3,.1])c.peca('cyl',0xb5613f,w*k,topo+.14,d*.34,.2,.24,.2),c.peca('moita',0x4f8c3f,w*k,topo+.36,d*.34,.3,.3,.3);
}
function criarVaranda(c){
  criarSobrado(c);
  for(const k of[-1,1])c.peca('box',0xd9d0c0,k*c.w*.45,c.h+.6,c.d/2+.4,.09,1.2,.09);
}
/* ===== MÓDULO: favela (tijolo aparente, lajes, caixas d'água, passagens) ===== */
;CTX.BECO={x:4,z:travessa(4)};CTX.FAV_CONC=0xa9a49a;const FAV_CORES=[0x9d9a94,0xe8e4da,0x8aaec4,0xd6a94e,0xa8c9a0,0xd99a7a];
function criarBarraco(c){
  kitCasa(c);
  const {px,pz,h,w,d,r}=c,n=1+Math.floor(c.s(1)*2.4),t=n*1.15+.15,topo=h+t,tij=c.s(4)<.68;
  c.peca(tij?'baiano':'casa',tij?0xffffff:FAV_CORES[Math.floor(c.s(5)*6)],0,h+(t-1.6)/2,0,w,t+1.6,d);
  CTX.solid(px,pz,w/2,d/2,r,topo+.6);
  for(const i of[-1,1])for(const k of[-1,1])c.peca('box',CTX.FAV_CONC,i*w/2,h+(t-1.6)/2,k*d/2,.13,t+1.6,.13);
  c.porta(-w*.25,.85);
  for(let a=1;a<=n;a++){
    const y=h+a*1.15-.48,on=c.s(30+a)<.4,x=w*(a%2?.22:-.22);
    c.peca('box',CTX.FAV_CONC,0,h+a*1.15+.08,0,w*1.07,.11,d*1.07);
    c.janela(x,y,on,.46,.42);
    if(a>1)c.janela(-x,y,c.s(40+a)<.25,.3,.3);
    if(on&&c.s(50+a)<.3)CTX.halo('varandas',px+Math.sin(r)*(d/2+.15),y,pz+Math.cos(r)*(d/2+.15));
  }
  const base=CTX.H(px+Math.sin(r)*(d/2+.2),pz+Math.cos(r)*(d/2+.2));
  if(h-base>.25)c.peca('baiano',0xd8c0b0,0,(base+h)/2-.15,d/2+.12,w*1.1,h-base+.3,.2);
  CTX.det=true;
  const v=c.s(6);
  if(v<.45)for(const k of[-1,1]){ /* mureta de bloco */
    c.peca('baiano',0xffffff,0,topo+.4,k*(d/2-.07),w,.5,.14);c.peca('baiano',0xffffff,k*(w/2-.07),topo+.4,0,.14,.5,d);
  }else if(v>.68){ /* Eternit parcial sobre pontaletes */
    for(const k of[-1,1])c.peca('box',0x6b625a,-w*.4,topo+.5,k*d*.4,.07,.85,.07);
    c.peca('beiral',0xb9bcc0,-w*.15,topo+.95,0,w*.75,.06,d*1.15,.07);
    c.peca('box',0xb5613f,-w*.3,topo+1.05,d*.2,.24,.1,.14);
  }
  if(c.s(7)<.5)for(const i of[-1,1])for(const k of[-1,1])c.peca('box',0x5b3a2c,i*w/2,topo+.55,k*d/2,.025,.9,.025);
  if(c.s(8)<.65){ /* caixa d'água sobre base de tijolo */
    const q=.55+c.s(23)*.35,x=w*.22,z=-d*.18;
    c.peca('baiano',0xffffff,x,topo+.3,z,q*.8,.34,q*.8);
    c.peca('cyl',0x1f62c9,x,topo+.47+q*.36,z,q,q*.72,q);c.peca('cyl',0x2f79d8,x,topo+.5+q*.74,z,q*1.08,.07,q*1.08);
  }
  if(c.s(9)<.3){
    c.peca('box',0x55525c,-w*.3,topo+.8,-d*.3,.03,1.5,.03);
    for(let i=0;i<3;i++)c.peca('box',0x55525c,-w*.3,topo+1.15+i*.15,-d*.3,.46-i*.1,.025,.025);
  }else if(c.s(10)<.25)c.peca('ball',0xd9dde0,w*.3,topo+.55,d*.3,.55,.55,.12);
  if(c.s(11)<.25)c.peca('box',0xe8e8e4,w/2+.1,h+t*.55,0,.18,.26,.38);
  CTX.det=false;
  if(CTX.SCENARIO_QUALITY.enableWires&&c.s(12)<.25)varal(c,topo);
  if(!CTX.mute&&c.s(17)<.4)CTX.pontos.push([px,topo+.25,pz]);
  criarViela(c,t);
}
for(let z=-54;z<-13;z+=2.15)for(let x=-52;x<53;x+=2.25){
  const px=x+CTX.rnd(-.25,.25),pz=z+CTX.rnd(-.25,.25),h=CTX.H(px,pz);
  if(h<.4||CTX.nearStair(px,pz)||Math.hypot(px-24,pz+44)<5||Math.hypot(px-CTX.BECO.x,pz-CTX.BECO.z)<3.4||Math.hypot(px-CTX.LOJA.x,pz-CTX.LOJA.z)<4.2)continue;
  CTX.mute=CTX.ladeiraPerto(px,pz).d<4.6||CTX.noMirante(px,pz,1.4);
  if(h>21||CTX.rnd()<.07){CTX.mute=CTX.mute||(Math.abs(px+21)<8&&Math.abs(pz+50.5)<7.5);CTX.tree(px,h-.3,pz,CTX.rnd(.7,1.1));continue}
  criarBarraco({px,pz,h,w:CTX.rnd(1.8,2.25),d:CTX.rnd(1.6,2.05),r:CTX.rnd(-.18,.18)});
}
CTX.mute=false;
/* "buracos": casas que avançam sobre as escadarias */
CTX.stairs.forEach(([f,ini],n)=>{
  for(let z=Math.max(ini,-36)+n%3*2;z<-16;z+=9){
    const x=f(z),y=Math.max(CTX.H(f(z-1.2),z-1.2),CTX.H(f(z+1.2),z+1.2))+2.7,ry=Math.atan2(f(z+.4)-f(z-.4),.8),co=Math.cos(ry),se=Math.sin(ry);
    if(CTX.ladeiraPerto(x,z).d<5||CTX.H(x,z)<.5||Math.hypot(x-CTX.BECO.x,z-CTX.BECO.z)<5)continue;
    for(const k of[-1.32,1.32]){
      const qx=x+co*k,qz=z-se*k,b=CTX.H(qx,qz)-.4;
      CTX.add('baiano',0xffffff,qx,(b+y)/2,qz,.34,y-b,2.4,ry);CTX.solid(qx,qz,.17,1.2,ry,y);
    }
    CTX.add('box',CTX.FAV_CONC,x,y+.1,z,3,.2,2.5,ry);CTX.add('casa',FAV_CORES[(n+Math.round(-z))%6],x,y+.85,z,2.8,1.3,2.3,ry);
    CTX.add('box',0xffc766,x+se*1.16,y+.9,z+co*1.16,.5,.42,.04,ry,0,true);
    CTX.add('lampb',0xffc766,x,y-.06,z,.22,.1,.22,0,0,true);CTX.halo('becos',x,y-.15,z);
  }
});
/* asfalto das ladeiras (6,4 m), meio-fio, guard-rail */
for(const l of CTX.LADEIRAS){
  const v=[],idx=[];
  l.forEach(([x,z],k)=>{
    const a=l[Math.max(0,k-1)],b=l[Math.min(l.length-1,k+1)],len=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;
    for(const q of[-3.2,-1.6,0,1.6,3.2])v.push(x-uz*q,CTX.H(x-uz*q,z+ux*q)+.12,z+ux*q);
    if(k<l.length-1)for(let j=0;j<4;j++){const i=k*5+j;idx.push(i,i+1,i+5,i+1,i+6,i+5)}
    if(k%2&&z<-11)CTX.add('box',0xf2d777,x,CTX.H(x,z)+.15,z,1,.04,.16,Math.atan2(-uz,ux));
    if(!k)return;
    for(const lado of[-1,1]){
      const na=(p,o,q)=>[p[0]-o[1]*q,p[1]+o[0]*q],m=l[k-1],n=Math.hypot(x-m[0],z-m[1]),o=[(x-m[0])/n,(z-m[1])/n];
      const [px,pz]=na(m,o,lado*3.3),[qx,qz]=na([x,z],o,lado*3.3),cx=(px+qx)/2,cz=(pz+qz)/2;
      if(cz>-12||CTX.nearStair(cx,cz)||CTX.ladeiraPerto(cx,cz).d<3.1)continue;
      const p=[px,CTX.H(px,pz)+.17,pz],q=[qx,CTX.H(qx,qz)+.17,qz];
      barra(p,q,0xcfc8ba,.2);
      if(CTX.H(cx-o[1]*lado*2.5,cz+o[0]*lado*2.5)<CTX.H(cx,cz)-.9){
        const ry=Math.atan2(-o[1],o[0]),rz=Math.atan2(q[1]-p[1],n);
        CTX.add('box',0xaaa49a,cx,(p[1]+q[1])/2+.3,cz,n+.1,.65,.24,ry,rz);CTX.solid(cx,cz,n/2,.12,ry,(p[1]+q[1])/2+.7);
      }
    }
  });
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();
  CTX.mesh(uvMundo(g),rua).castShadow=false;
}
/* travessa de pedestres: piso, canaleta, túneis, fiação e placas */
for(let x=-44,i=0;x<46;x+=.7,i++){
  const z=travessa(x),y=CTX.H(x,z);
  if(y<.5||CTX.ladeiraPerto(x,z).d<3.4||CTX.noMirante(x,z,1))continue;
  const ry=Math.atan2(travessa(x-.35)-travessa(x+.35),.7),rz=Math.atan2(CTX.H(x+.35,travessa(x+.35))-CTX.H(x-.35,travessa(x-.35)),.7);
  CTX.add('degrau',i%2?0xc9bfae:0xbdb3a6,x,y-.14,z,.78,.34,2.2,ry,rz);
  CTX.add('box',0x4a4742,x,y+.045,z+.65,.75,.02,.14,ry,rz);
  if(i%11==0)CTX.fio([x,y+3,z-1.8],[x+1.2,CTX.H(x,z+1.8)+2.8,z+1.8],.25);
  if(i%17==8){
    for(const k of[-1.2,1.2])CTX.add('box',0x9a9690,x,CTX.H(x,z+k)+1.25,z+k,.2,2.6,.2);
    CTX.add('casa',TINTAS[i%TINTAS.length],x,y+2.65,z,1.7,.25,2.7,ry);
  }
  if(i%13==4&&Math.abs(x-CTX.BECO.x)>3&&Math.abs(x-CTX.LOJA.x)>3){CTX.add('cyl',0x2f7a5a,x,y+.3,z-1.25,.34,.6,.34);CTX.add('box',0xa9773f,x+.5,y+.2,z-1.25,.38,.38,.38)}
  }

/* igrejinha no alto */
;CTX.ch=CTX.H(24,-44);
CTX.solid(24,-45,2.5,3,0,CTX.ch+5.5);CTX.solid(24,-41.5,1.1,1.1,0,CTX.ch+9);
CTX.box(5,5,6,0xfaf3e3,24,CTX.ch+1,-45);
CTX.mesh(CTX.geos.roof,CTX.mat(0xb5533a),24,CTX.ch+4.5,-45).scale.set(5.4,2,6.4);
CTX.box(2.2,8,2.2,0xfaf3e3,24,CTX.ch+2.5,-41.5);
CTX.mesh(CTX.geos.roof,CTX.mat(0x3f86c6),24,CTX.ch+7.7,-41.5).scale.set(2.6,2.4,2.6);
CTX.box(.2,1.4,.2,0x4a3a30,24,CTX.ch+9.5,-41.5);CTX.box(.9,.2,.2,0x4a3a30,24,CTX.ch+9.7,-41.5);
CTX.box(1,1.8,.1,0x6d4a30,24,CTX.ch+.9,-40.35);

seed=1959789639; /* parte baixa: mesma sequência aleatória de antes do morro novo */
/* cidade: ruas, quadras e prédios */
/* ETAPA 2: ruas internas com 6 m (eram 4) */
;CTX.SX=[-50,-30,-10,10,30,50];CTX.SZ=[-8,8,26];
;CTX.MR=3; /* meia largura da rua */
;CTX.AVC=(CTX.SZ[2]-CTX.MR+32.8)/2; /* eixo da avenida da orla */
for(const z of[CTX.SZ[0],CTX.SZ[1]])for(let x=-58;x<59;x+=3)if(CTX.SX.every(v=>Math.abs(x-v)>CTX.MR+1)&&!(z==CTX.SZ[1]&&x>CTX.SX[0]+CTX.MR&&x<CTX.SX[3]-CTX.MR))CTX.add('box',0xf2d777,x,.02,z,1.4,.04,.18);
for(const x of CTX.SX){
  if(x==CTX.SX[1]||x==CTX.SX[2])continue; /* ruas absorvidas pelo shopping */
  for(let z=-4;z<CTX.SZ[2]-CTX.MR;z+=3)if(Math.abs(z-CTX.SZ[1])>CTX.MR+1)CTX.add('box',0xe8e4da,x,.02,z,.18,.04,1.4);
  for(const z of[CTX.SZ[1],CTX.SZ[2]])for(let k=-2.25;k<2.5;k+=.9)CTX.add('box',0xe8e4da,x+k,.02,z-CTX.MR-.6,.45,.04,1.1);
}
const winMap=lit=>{
  let s=3;
  return CTX.tex(128,128,g=>{
    g.fillStyle=lit?'#000':'#fff';g.fillRect(0,0,128,128);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      s=(s*73)%101;const on=s<28;
      g.fillStyle=lit?(on?'#ffc36b':'#000'):(on?'#ffe0a8':'#2c3c5c');
      g.fillRect(i*32+7,j*32+8,18,18);
    }
  });
};
const day=winMap(false),night=winMap(true);
/* G = aspereza, B = metalicidade: parede fosca, vidro espelhado */
const vidro=CTX.tex(128,128,g=>{
  g.fillStyle='rgb(0,225,0)';g.fillRect(0,0,128,128);g.fillStyle='rgb(0,20,200)';
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.fillRect(i*32+7,j*32+8,18,18);
});vidro.colorSpace=THREE.NoColorSpace;
;CTX.walls=[0xf1e3cc,0xe9b7a0,0xb9d3cf,0xf4d58a,0xd8d2e4,0xffffff,0xd98b6a].map(c=>CTX.mat(c,{map:day,emissive:0xffffff,emissiveMap:night,emissiveIntensity:1.3,roughnessMap:vidro,metalnessMap:vidro,roughness:1,metalness:1,envMapIntensity:2.5}));
const top=CTX.mat(0x9b928a);
const relevoJanela=CTX.tex(128,128,g=>{
  g.fillStyle='#999';g.fillRect(0,0,128,128);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*32+7,y=j*32+8;g.fillStyle='#fff';g.fillRect(x-3,y-3,24,25);g.fillStyle='#222';g.fillRect(x,y,18,18)}
});relevoJanela.colorSpace=THREE.NoColorSpace;
for(const m of CTX.walls){m.bumpMap=relevoJanela;m.bumpScale=2.5}
;CTX.blocos=new Map();
function juntar(m,g,ini,n){
  if(CTX.mute)return;
  const p=g.clone();p.clearGroups();p.setIndex(Array.from(g.index.array.slice(ini,ini+n)));
  (CTX.blocos.get(m)??CTX.blocos.set(m,[]).get(m)).push(p);
}
/* ===== MÓDULO: arquitetura brasileira (mesmos lotes e colisões) ===== */
{const g=new THREE.BoxGeometry(1,1,1),p=g.attributes.position;
for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setZ(i,0);
g.computeVertexNormals();CTX.geos.duas=g;CTX.geos.janela=CTX.geos.box}
;CTX.matJanela=CTX.mat(0x8a7a5a,{emissive:0xffc36b,emissiveIntensity:.5,roughness:.25,metalness:.4});
for(const c of[0xb9bcc0,0x9fb0c4]){const m=CTX.walls[0].clone();m.color.set(c);CTX.walls.push(m)} /* cinza e azul-acinzentado */
const APTO=[CTX.walls[0],CTX.walls[7],CTX.walls[6],CTX.walls[8]];
const peleVidro=noite=>{
  const t=CTX.tex(128,256,g=>{
    g.fillStyle=noite?'#000':'#3d6f9e';g.fillRect(0,0,128,256);
    for(let i=0;i<4;i++)for(let j=0;j<8;j++){
      if(noite){if((i*5+j*3)%7<3){g.fillStyle='#ffd89a';g.fillRect(i*32+3,j*32+6,26,20)}}
      else{g.fillStyle=(i+j)%3?'#4a82b5':'#5f9ac9';g.fillRect(i*32+2,j*32+2,28,27)}
    }
    if(!noite){g.fillStyle='#c9d2da';for(let i=0;i<=128;i+=32)g.fillRect(i-1,0,3,256);for(let j=0;j<=256;j+=32)g.fillRect(0,j-2,128,5)}
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
};
;CTX.matTorre=CTX.mat(0xffffff,{map:peleVidro(false),emissive:0xffffff,emissiveMap:peleVidro(true),emissiveIntensity:.6,metalness:.8,roughness:.12,envMapIntensity:2.4});
const CORES_CASA=[0xf4f4ee,0xe9b84f,0x7f9fc4,0xe08a6a,0xa8dcc4,null,0xf6e3a1]; /* null = tijolinho */
let nCasa=0;
/* janela: moldura clara + vidro; 2 em cada 3 acendem */
function janela(x,y,z,l,a,n,lado){
  CTX.add('box',0xf5f0e6,x,y,z,lado?.08:l+.14,a+.14,lado?l+.14:.08);
  CTX.add(n%3?'janela':'vidro',n%3?0xffffff:0x5a7894,x+(lado?lado*.04:0),y,z+(lado?0:.04),lado?.05:l,a,lado?l:.05);
}
function casa(x,z,w,d,andares){
  const n=nCasa++,cor=CORES_CASA[(n*3)%7],g=cor===null?'muro':'casa',c=cor??0xffffff;
  const FH=2.1,H=andares*FH,bd=d-1.1,bz=z-.55,f=z+d/2,ff=f-1.1,px=x-w*.2,porta=[0x6d4330,0x2f6b8a,0x8a3b32,0x3d6b4a][n%4];
  CTX.add(g,c,x,.3+H/2,bz,w,H,bd);
  CTX.det=true;
  CTX.add('box',0xf5f0e6,px,1.12,ff+.02,.8,1.64,.06);CTX.add('box',porta,px,1.08,ff+.05,.66,1.54,.06);
  janela(x+w*.22,1.4,ff+.01,w*.28,.75,n);
  for(let i=1;i<andares;i++)for(const s of[-1,1])janela(x+s*w*.22,.3+i*FH+1.15,ff+.01,w*.24,.8,n+s+i);
  for(const s of[-1,1])janela(x+s*(w/2+.01),1.4+(andares-1)*FH,bz,.9,.7,n+s,s);
  /* varanda com pilares e muro baixo de divisa */
  CTX.add('beiral',andares>1?0xe6ddd0:0xc4623f,x,2.42,ff+.48,w,.12,1.05);
  for(const s of[-1,1])CTX.add('box',0xf5f0e6,x+s*(w/2-.1),1.34,f-.16,.13,2.08,.13);
  if(andares>1){
    CTX.add('box',0xf5f0e6,x,2.95,f-.14,w,.07,.07);
    for(let k=0;k<6;k++)CTX.add('box',0xf5f0e6,x-w/2+.08+k*(w-.16)/5,2.71,f-.14,.05,.46,.05);
  }
  for(const [a,b] of[[x-w/2,px-.45],[px+.45,x+w/2]])if(b-a>.1){
    CTX.add('casa',c,(a+b)/2,.58,f-.07,b-a,.56,.12);CTX.add('box',0xf5f0e6,(a+b)/2,.89,f-.07,b-a,.07,.18);
  }
  CTX.det=false;
  const topo=.3+H,telha=[0xc4623f,0xb5533a,0xd07a48][n%3],tipo=n%3;
  if(tipo==0)CTX.add('duas',telha,x,topo+.55,bz,w+.3,1.1,bd+.4);
  else if(tipo==1)CTX.add('roof',telha,x,topo+.5,bz,w+.4,1,bd+.4);
  else{CTX.add('casa',c,x,topo+.2,bz,w+.04,.4,bd+.04);CTX.add('box',0xf5f0e6,x,topo+.44,bz,w+.14,.09,bd+.14);CTX.add('box',0x9b928a,x,topo+.5,bz,w-.25,.05,bd-.25)}
  const cx=x+w*.24,cz=bz-bd*.24,cy=topo+(tipo==2?.85:1.1);
  CTX.add('cyl',0x2f79c4,cx,cy,cz,.8,.6,.8);CTX.add('cyl',0x2866a6,cx,cy+.33,cz,.9,.08,.9);
  return topo+1.6;
}
function apartamento(x,z,w,h,d,o,dx,dz,est){
  const andares=THREE.MathUtils.clamp(Math.round(h/2),3,6),FH=1.5,H=andares*FH,f=z+d/2;
  const acento=[0xb5533a,0x3b4654,0xf1e3cc,0x2f5f7a][est],laje=[0xe6ddd0,0x8d9096,0xf3ead8,0xf5f5f5][est];
  const g=new THREE.BoxGeometry(w,H,d),uv=g.attributes.uv;
  for(let i=0;i<24;i++){const across=i<8?d:w;uv.setXY(i,uv.getX(i)*Math.round(across/1.3)/4+o,uv.getY(i)*andares/4)}
  g.translate(x,H/2+.3,z);
  juntar(APTO[est],g,0,12);juntar(top,g,12,12);juntar(APTO[est],g,24,12);
  for(let i=1;i<=andares;i++)CTX.add('box',laje,x,.3+i*FH,z,w+.14,.1,d+.14);
  /* hall de entrada */
  CTX.add('box',acento,x,1.05,f+.03,w,1.5,.07);CTX.add('vidro',0x6a8cab,x,.98,f+.08,w*.5,1.36,.05);
  CTX.add('box',0xf5f0e6,x,.98,f+.12,.06,1.36,.03);CTX.add('beiral',acento,x,1.85,f+.38,w*.72,.12,.75);
  CTX.det=true;
  if(est==1)CTX.add('box',acento,x,.3+FH+(H-FH)/2,f+.05,.34,H-FH,.1);
  for(let i=1;i<andares;i++){
    const y=.3+i*FH;
    const vaos=est==1?[[(i%2?-1:1)*w*.3,w*.34]]:est==2?[[-w*.25,w*.34],[w*.25,w*.34]]:[[0,w*(est?.72:.88)]];
    for(const [off,l] of vaos){
      CTX.add('box',laje,x+off,y+.02,f+.27,l,.09,.55);
      if(est==2)CTX.add('box',acento,x+off,y+.26,f+.52,l,.4,.06);
      else if(est==3)CTX.add('vidro',0x9fd0e8,x+off,y+.27,f+.52,l,.42,.04);
      else for(let k=0;k<4;k++)CTX.add('box',0x3b3440,x+off+l*(k/3-.5),y+.26,f+.52,.04,.42,.04);
      if(est!=2)CTX.add('box',0x3b3440,x+off,y+.49,f+.52,l,.05,.05);
    }
  }
  CTX.det=false;
  CTX.add('box',laje,x,H+.45,z,w+.2,.3,d+.2);
  CTX.add('casa',laje,x+dx,H+1,z+dz,1.4,.9,1.3);
  CTX.add('cyl',0x2f79c4,x-w*.22,H+.95,z-d*.25,.9,.7,.9);
  return H+1.6;
}
/* térreo entrável do Prédio Empresarial */
/* ===== QUARTEIRÕES: tudo derivado dos eixos SX / SZ ===== */
;CTX.XB=[[-60,CTX.SX[0]-CTX.MR],...CTX.SX.slice(1).map((s,i)=>[CTX.SX[i]+CTX.MR,s-CTX.MR]),[CTX.SX[5]+CTX.MR,60]];
;CTX.ZB=[[CTX.SZ[0]+CTX.MR,CTX.SZ[1]-CTX.MR],[CTX.SZ[1]+CTX.MR,CTX.SZ[2]-CTX.MR]];
const arred=v=>Math.round(v*1000)/1000;
/* quadro = deslocamento de uma planta; os primitivos abaixo recebem coordenadas DA PLANTA */
function quadroPlanta(dx,dz){
  dx=arred(dx);dz=arred(dz);
  const X=v=>arred(v+dx),Z=v=>arred(v+dz);
  const somar=(g,c,x,y,z,...r)=>CTX.add(g,c,x+dx,y,z+dz,...r);
  return {dx,dz,X,Z,add:somar,
    bloco:(g,c,xa,xb,ya,yb,za,zb)=>somar(g,c,(xa+xb)/2,(ya+yb)/2,(za+zb)/2,xb-xa,yb-ya,zb-za),
    solid:(x,z,...r)=>CTX.solid(x+dx,z+dz,...r),
    solidoCasa:(x,z,hw,hd,top)=>CTX.solidoCasa(x+dx,z+dz,hw,hd,top),
    halo:(c,x,y,z)=>CTX.halo(c,x+dx,y,z+dz),
    mesh:(g,m,x=0,y=0,z=0,pai)=>pai?CTX.mesh(g,m,x,y,z,pai):CTX.mesh(g,m,x+dx,y,z+dz)};
}
/* cada planta foi desenhada com a borda do seu quarteirão nestes valores (hoje o deslocamento é 0) */
;CTX.Q_CASA=quadroPlanta(CTX.XB[4][0]-11,CTX.ZB[1][0]-8);        /* casa + garagem: canto do quarteirão */
;CTX.Q_SHOP=quadroPlanta((CTX.XB[1][0]+CTX.XB[3][1])/2+18,(CTX.ZB[0][0]+CTX.ZB[1][1])/2-7); /* shopping: centro do superquarteirão */
;CTX.Q_SUB=quadroPlanta((CTX.XB[3][0]+CTX.XB[3][1])/2,CTX.ZB[0][0]+6); /* subsolo: centro X do quarteirão */
;CTX.PLANTA={
  emp:{x0:-42.4,x1:2.4,z0:-6,z1:18.6,porta:-20.3},
  casa:{x0:12,x1:19.4,z0:9.4,z1:16,varanda:17.4,piso:.35,meio:12.9},
  porta:{a:17.2,b:18.4,z:15.875},
  garagem:{x0:19.65,x1:25,z0:11,z1:19.1,piso:.3,cx:22.325},
  sub:{x0:-9,x1:9,z0:10,z1:24,piso:-4.5,teto:-.3,rx0:2.65,rx1:6.9,rz0:-6,aberto:4}
};
;CTX.EMP={x0:CTX.Q_SHOP.X(CTX.PLANTA.emp.x0),x1:CTX.Q_SHOP.X(CTX.PLANTA.emp.x1),z0:CTX.Q_SHOP.Z(CTX.PLANTA.emp.z0),z1:CTX.Q_SHOP.Z(CTX.PLANTA.emp.z1),porta:CTX.Q_SHOP.X(CTX.PLANTA.emp.porta)};
;CTX.naEmpresa=(x,z)=>x>CTX.EMP.x0&&x<CTX.EMP.x1&&z>CTX.EMP.z0&&z<CTX.EMP.z1;
function building(x,z,w,h,d,i,j,k){
  CTX.pick(CTX.walls);const o=CTX.rnd(),dx=CTX.rnd(-.8,.8),dz=CTX.rnd(-.8,.8); /* mesma sequência de sorteio de antes */
  const centro=i==3&&j==0;
  let topo;
  if(centro&&k==1)return; /* aqui fica o shopping térreo */
  if(!centro&&(j==0?(i+k)%3!=0:(i+k)%4==2))topo=apartamento(x,z,w,h,d,o,dx,dz,(i+k*2+j)%4);
  else topo=casa(x,z,w,d,!centro&&(j==0||h>6)?2:1);
  CTX.solid(x,z,w/2,d/2,0,topo);
}
;const G0=CTX.PLANTA.garagem;CTX.C0=CTX.PLANTA.casa;CTX.D0=CTX.PLANTA.porta;
;CTX.GARAGEM={x0:CTX.Q_CASA.X(G0.x0),x1:CTX.Q_CASA.X(G0.x1),z0:CTX.Q_CASA.Z(G0.z0),z1:CTX.Q_CASA.Z(G0.z1),piso:G0.piso,cx:CTX.Q_CASA.X(G0.cx),aberta:false,manual:null,ang:0};
}

export function world2(){

/* calçadão de ondas, praia */
CTX.mesh(new THREE.BoxGeometry(120,.4,4.4),CTX.pedras,0,.05,27+CTX.AV);
function palm(x,z){
  const h0=CTX.rnd(3.8,5),e=.85+CTX.acaso(x,z)*.35,h=h0*(.85+CTX.acaso(x,z,1)*.35);
  CTX.solid(x,z,.2,.2);CTX.solids[CTX.solids.length-1].duro=true; /* tronco para o carro */
  const lx=(CTX.acaso(x,z,2)-.5)*1.7,lz=.25+CTX.acaso(x,z,3)*.7,N=7;
  for(let i=0;i<N;i++){
    const u=(i+.5)/N,q=(.38-.16*u)*e;
    CTX.add('cyl',i%2?0x8a6544:0x79563a,x+lx*u*u,h*u,z+lz*u*u,q,h/N*1.08,q,0,-lx*2*u/h);
  }
  const tx=x+lx,tz=z+lz;
  for(let i=0;i<10;i++)CTX.add('folha',i%2?0x3c8a48:0x55a34c,tx,h,tz,(2.3+(i%3)*.25)*e,2*e,e,i*.628+x,i%2?.28:-.05);
  for(let i=0;i<3;i++)CTX.add('ball',0x7a5a2a,tx+Math.cos(i*2.1)*.2,h-.15,tz+Math.sin(i*2.1)*.2,.34,.4,.34);
}
for(let x=-56;x<58;x+=8)palm(x+CTX.rnd(-1,1),28.6);
}

export function world3(){

/* ===== MÓDULO: vegetação rasteira ===== */
function criarVegetacao(){
  const livreDe=(x,z)=>!CTX.solids.some(o=>Math.abs(o.x-x)<o.hw+.2&&Math.abs(o.z-z)<o.hd+.2);
  CTX.det=true;
  for(let i=0;i<650;i++){
    const x=CTX.acaso(i,1)*112-56,z=-13-CTX.acaso(i,2)*47,h=CTX.H(x,z);
    if(h<.2||CTX.ladeiraPerto(x,z).d<3.6||CTX.nearStair(x,z)||CTX.noMirante(x,z,.5)||Math.hypot(x-CTX.LOJA.x,z-CTX.LOJA.z)<3.6||!livreDe(x,z))continue;
    const e=.5+CTX.acaso(i,3)*.6,cor=[0x4f7d38,0x668f3e,0x3d6b34][i%3];
    CTX.add('moita',cor,x,h+.18*e,z,e,.65*e,e,i);
    for(let k=1;k<3;k++)CTX.add('tufo',0x7b9a48,x+Math.cos(i+k*2)*.5,h+.16,z+Math.sin(i+k*2)*.5,.28,.4,.28,k);
  }
  CTX.det=false;
}
/* ===== MÓDULO: orla e praça ===== */
function criarBanco(x,y,z){
  CTX.add('box',0x9a6238,x,y+.45,z,1.4,.08,.42);CTX.add('box',0x9a6238,x,y+.8,z+.2,1.4,.3,.06);
  for(const k of[-.6,.6])CTX.add('box',0x2e2a33,x+k,y+.22,z,.08,.44,.4);
  CTX.solid(x,z,.75,.25);
}
function criarLixeira(x,y,z){CTX.add('cyl',0x2f7a5a,x,y+.4,z,.44,.8,.44);CTX.add('cyl',0x2e2a33,x,y+.84,z,.5,.09,.5);CTX.solid(x,z,.24,.24)}
function criarQuiosque(x,z,cor){
  CTX.add('box',0xb98455,x,.6,z,2,.95,1.1);CTX.add('box',0xe8d3a8,x,1.11,z,2.25,.09,1.35);
  for(const a of[-1,1])for(const b of[-1,1])CTX.add('cyl',0x6d4a30,x+a,1.3,z+b*.6,.11,2.5,.11);
  CTX.add('cone',0xc9a45c,x,2.95,z,3.4,.95,2.4);CTX.add('box',cor,x,2.42,z-.68,2.3,.2,.05);
  for(let i=0;i<3;i++)CTX.add('ball',[0x5f9a3a,0xf29e38,0xf6cf4d][i],x-.5+i*.5,1.3,z-.2,.28,.3,.28);
  CTX.solid(x,z,1.15,.7,0,3.4);
}
function criarAderecosOrla(){
  [-36,-4,28,44].forEach((x,i)=>{criarQuiosque(x,29.95,CTX.paint[i*2]);criarLixeira(x+1.55,.14,29.8)});
  for(let x=-39;x<50;x+=26){
    CTX.add('cyl',0x8d8a92,x,1.1,24.72,.08,1.8,.08);CTX.add('placa',0xffffff,x,2.15,24.72,1.5,.55,.06);
    CTX.solid(x,24.72,.08,.08);
  }
  /* praça central, ao lado dos caminhos */
  for(const x of[3.4]){const z=(CTX.ZB[1][0]+CTX.ZB[1][1])/2+1.4;criarBanco(x,.3,z);criarLixeira(x+1.2,.3,z)}
}
function criarMirante(){
  const {x,z,hw,hd}=CTX.MIR,y=CTX.MIR_Y;
  for(let i=0;i<10;i++)CTX.add('box',i%2?0xa8714a:0x96623f,x-hw+hw/5*(i+.5),y-.07,z,hw/5,.14,hd*2);
  for(const a of[-1,0,1])for(const b of[-1,1]){
    const px=x+a*(hw-.15),pz=z+b*(hd-.15),base=CTX.H(px,pz)-.3;
    CTX.add('cyl',0x8d857d,px,(base+y)/2,pz,.24,Math.max(.2,y-base),.24);
  }
  /* guarda-corpo atrás e nas laterais */
  for(const ky of[.5,1]){
    for(const a of[-1,1])CTX.add('box',0xf5f0e6,x+a*2,y+ky,z-hd,1,.08,.08);
    for(const a of[-1,1])CTX.add('box',0xf5f0e6,x+a*hw,y+ky,z,.08,.08,hd*2);
  }
  for(let i=0;i<=8;i++)if(i<2||i>6)CTX.add('box',0xf5f0e6,x-hw+i*hw/4,y+.5,z-hd,.08,1,.08);
  for(const a of[-1,1])for(let i=1;i<=5;i++)CTX.add('box',0xf5f0e6,x+a*hw,y+.5,z-hd+i*hd*.4,.08,1,.08);
  for(const a of[-1,1])CTX.solid(x+a*2,z-hd,.5,.08,0,y+1.1);
  for(const a of[-1,1])CTX.solid(x+a*hw,z,.08,hd,0,y+1.1);
  CTX.add('cyl',0xf5f0e6,x-hw,y+2,z+hd,.1,4,.1);CTX.add('box',0xf6cf2f,x-hw+.55,y+3.65,z+hd,1.1,.6,.05);
  CTX.add('cyl',0x45414a,x+1.9,y+.5,z-hd+.45,.12,1,.12);CTX.add('box',0x2a272e,x+1.9,y+1.05,z-hd+.45,.4,.2,.34);
}
function criarPostesEFios(){
  for(const l of CTX.LADEIRAS){
    let ant=null;
    for(let i=1;i<l.length-1;i+=3){
      const [ax,az]=l[i],[bx,bz]=l[i+1],len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len;
      for(const q of[0]){
        const x=ax+ux*q-uz*3.6,z=az+uz*q+ux*3.6;
        if(CTX.noMirante(x,z,1)||CTX.ladeiraPerto(x,z).d<3.4){ant=null;continue}
        const y=CTX.H(x,z),topo=[x,y+3.3,z];
        CTX.add('cyl',0x6b625a,x,y+1.65,z,.16,3.4,.16);CTX.add('box',0x55504a,x,y+3.2,z,.7,.07,.07,Math.atan2(ux,uz));
        if(CTX.SCENARIO_QUALITY.enableExtraLights){CTX.add('lampb',0xffd488,x+uz*.3,y+2.9,z-ux*.3,.26,.2,.26,0,0,true);CTX.halo('becos',x+uz*.3,y+2.85,z-ux*.3)}
        if(ant){CTX.fio(ant,topo,.3);CTX.fio([ant[0],ant[1]-.25,ant[2]],[x,y+3.05,z],.45)}
        ant=topo;
      }
    }
  }
  /* liga casas vizinhas */
  const usado=new Set();
  CTX.pontos.forEach((a,i)=>{
    let melhor=-1,menor=6;
    CTX.pontos.forEach((b,j)=>{const d=Math.hypot(a[0]-b[0],a[2]-b[2]);if(j!=i&&!usado.has(j)&&d>2&&d<menor&&Math.abs(a[1]-b[1])<3){menor=d;melhor=j}});
    if(melhor>=0){usado.add(i);CTX.fio(a,CTX.pontos[melhor],.1+menor*.05)}
  });
  if(CTX.fios.length){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(CTX.fios,3));
    CTX.scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x17131c})));
  }
}
function iluminarIgreja(){
  CTX.matC(0xfaf3e3).emissive.set(0xff9a45);
  CTX.add('lampi',0xffe2a8,24,CTX.ch+9.7,-41.36,.75,.08,.08,0,0,true);CTX.add('lampi',0xffe2a8,24,CTX.ch+9.5,-41.36,.08,1.2,.08,0,0,true);
  for(const x of[-2.3,-1.2,1.2,2.3]){CTX.add('lampi',0xffc766,24+x,CTX.ch+.15,-40.2,.25,.18,.25,0,0,true);CTX.halo('igreja',24+x,CTX.ch+.6,-40.1)}
  for(const y of[5.2,7,9.7])CTX.halo('igreja',24,CTX.ch+y,-40.2);
}
/* ===== MÓDULO: Cristo Redentor (tudo em 1 malha) ===== */
const PL={x:-21,z:-50.5,hw:6,hd:5};
;CTX.noPlato=(x,z,y)=>Math.abs(x-PL.x)<PL.hw&&Math.abs(z-PL.z)<PL.hd&&(y===undefined||y>CTX.MIR_Y-2.5);
;CTX.pedraMat=new THREE.MeshStandardMaterial({color:0xd8d3c4,roughness:.75,metalness:.05,emissive:0xffd29a,emissiveIntensity:0,
  map:CTX.tex(256,256,g=>{
    g.fillStyle='#eeeae0';g.fillRect(0,0,256,256);
    for(let i=0;i<2600;i++){g.fillStyle=['#c9c6b855','#ffffff66','#a9ab9d44'][i%3];g.fillRect(CTX.R01()*256,CTX.R01()*256,1+CTX.R01()*3,1+CTX.R01()*3)}
  })});
/* à noite os refletores pegam mais a frente (+z) e as faces de baixo */
CTX.pedraMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',
  '#include <emissivemap_fragment>\nvec3 wN=inverseTransformDirection(normal,viewMatrix);totalEmissiveRadiance*=clamp(.5+.55*wN.z-.3*wN.y,.1,1.);')};
function criarCristo(){
  const gs=[],y0=CTX.MIR_Y,{x:cx}=PL,cz=-50.3;
  const p=(g,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{g.scale(sx,sy,sz);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);gs.push(g);return g};
  const bx=(w,h,d,x,y,z,rz=0,rx=0)=>p(new THREE.BoxGeometry(w,h,d),x,y,z,rx,0,rz);
  const cl=(a,b,h,n,x,y,z,rx=0,rz=0)=>p(new THREE.CylinderGeometry(a,b,h,n),x,y,z,rx,0,rz);
  /* platô, pilares e maciço */
  bx(12,.6,10,cx,y0-.32,PL.z);bx(4.4,12,4.4,cx,y0-6.6,cz);
  for(const i of[-5.5,5.5])for(const k of[-4.5,4.5]){const b=CTX.H(cx+i,PL.z+k)-.5;cl(.35,.45,y0-b,8,cx+i,(y0+b)/2,PL.z+k)}
  /* pedestal escalonado (6 m) */
  [6.4,5.6,4.8].forEach((l,i)=>bx(l,.35,l,cx,y0+.17+i*.35,cz));
  cl(1.9,2.4,4.6,8,cx,y0+3.35,cz);cl(2.6,2.4,.35,8,cx,y0+5.82,cz);
  const b=y0+6;
  /* túnica com caneluras */
  const t=new THREE.LatheGeometry([[2.1,0],[1.85,.4],[1.55,3],[1.33,6],[1.3,8],[1.52,9.6],[1.55,10.6],[1.2,11.2],[.45,11.6]].map(([r,h])=>new THREE.Vector2(r,h)),72);
  const a=t.attributes.position;
  for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),k=1+.09*Math.abs(Math.sin(Math.atan2(x,z)*11))*(1-a.getY(i)/13);a.setX(i,x*k);a.setZ(i,z*k*.68)}
  t.computeVertexNormals();p(t,cx,b,cz);
  /* manto: faixas em V no peito e panos longos */
  for(const k of[-1,1]){
    bx(.55,4.2,.22,cx+k*.62,b+9.1,cz+1,k*-.27);
    bx(.3,6.4,.18,cx+k*.5,b+4.3,cz+1.08,k*.04,-.035);
    /* manga larga + antebraço: caimento ondulado */
    const m=new THREE.BoxGeometry(1,1,1,14,1,1),q=m.attributes.position;
    for(let i=0;i<q.count;i++){
      const u=q.getX(i)+.5,alto=q.getY(i)>0;
      q.setXYZ(i,k*(.9+u*5.9),alto?11.05-u*.25:11.05-(2.7-u*1.7)-.16*Math.abs(Math.sin(u*16)),q.getZ(i)*(1.25-u*.5));
    }
    if(k<0){const ix=m.index.array;for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]]}
    m.computeVertexNormals();p(m,cx,b,cz);
    /* mão aberta: punho, palma, quatro dedos e polegar */
    cl(.24,.3,.5,10,cx+k*6.95,b+10.45,cz,0,Math.PI/2);
    bx(.62,.62,.2,cx+k*7.45,b+10.45,cz);
    for(let i=0;i<4;i++)bx(i%3?.62:.48,.13,.17,cx+k*(8+(i%3?.06:0)),b+10.22+i*.153,cz);
    bx(.55,.15,.17,cx+k*7.55,b+10.92,cz,k*.5);
  }
  /* cabeça inclinada para a cidade: montada na origem e girada no pescoço */
  const ini=gs.length;
  cl(.4,.46,.8,12,0,.2,0);
  p(new THREE.SphereGeometry(.72,20,16),0,1.15,.05,0,0,0,.88,1.2,.95);
  const c=new THREE.SphereGeometry(.84,28,18),v=c.attributes.position;
  for(let i=0;i<v.count;i++){const o=1+.06*Math.sin(v.getY(i)*14+v.getX(i)*5);v.setXYZ(i,v.getX(i)*o,v.getY(i)*o,v.getZ(i)*o)}
  c.computeVertexNormals();p(c,0,1.32,-.18,0,0,0,.98,1.12,.92);
  for(const k of[-1,1]){
    for(let i=0;i<3;i++)p(new THREE.SphereGeometry(.27,10,8),k*(.62+i*.05),.95-i*.36,-.08,0,0,0,.85,1.2,1);
    bx(.3,.09,.12,k*.24,1.36,.7,k*-.08);bx(.26,.1,.18,k*.17,.82,.68,k*-.25);
  }
  bx(.15,.46,.2,0,1.12,.74,0,-.12);
  p(new THREE.ConeGeometry(.45,.9,10),0,.36,.48,Math.PI-.18,0,0,1,1,.6);
  for(const g of gs.slice(ini)){g.rotateX(.2);g.translate(cx,b+11.5,cz+.05)}
  const grupo=new THREE.Group(),malha=new THREE.Mesh(mergeGeometries(gs),CTX.pedraMat);
  malha.castShadow=malha.receiveShadow=true;grupo.add(malha);CTX.scene.add(grupo);
  /* colisões: pedestal e parapeito do platô */
  CTX.solid(cx,cz,3.2,3.2,0,b);
  const mureta=(x,z,w,d)=>{CTX.add('box',0xcfc8ba,x,y0+.45,z,w,.9,d);CTX.solid(x,z,w/2,d/2,0,y0+1)};
  mureta(cx,PL.z-PL.hd+.1,12,.2);
  for(const k of[-1,1]){mureta(cx+k*5.9,PL.z,.2,10);mureta(cx+k*4.25,PL.z+PL.hd-.1,3.5,.2)}
  /* refletores (canal Igreja), sem luz dinâmica */
  for(const i of[-2.9,-1.1,1.1,2.9]){CTX.add('lampi',0xffc766,cx+i,y0+1.2,cz+2.9,.3,.2,.3,0,0,true);CTX.halo('igreja',cx+i,y0+1.5,cz+3)}
}
/* ===== MÓDULO: sinalização viária (2 draw calls + postes instanciados) ===== */
function criarSinalizacao(){
  const tinta=[],placas=[];
  const chao=(x,z,w,d)=>tinta.push(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(x,.015,z));
  /* atlas: 0 PARE, 1 limite 40, 2 pedestres, 3 direções */
  const atlas=CTX.tex(512,128,g=>{
    g.clearRect(0,0,512,128);g.textAlign='center';g.textBaseline='middle';
    const poli=(cx,n,r,a0,cor)=>{g.fillStyle=cor;g.beginPath();for(let i=0;i<n;i++){const a=a0+i*2*Math.PI/n;g.lineTo(cx+r*Math.cos(a),64+r*Math.sin(a))}g.fill()};
    const txt=(t,x,y,px,cor)=>{g.fillStyle=cor;g.font=`bold ${px}px sans-serif`;g.fillText(t,x,y)};
    poli(64,8,62,Math.PI/8,'#fff');poli(64,8,56,Math.PI/8,'#c4221f');txt('PARE',64,66,34,'#fff');
    poli(192,32,62,0,'#c4221f');poli(192,32,48,0,'#fff');txt('40',192,66,52,'#111');
    poli(320,4,63,0,'#111');poli(320,4,58,0,'#f4c51b');txt('🚶',320,66,54,'#111');
    g.fillStyle='#1d4f91';g.fillRect(386,14,124,100);
    ['↓ PRAIA','→ CENTRO','↑ MORRO'].forEach((t,i)=>txt(t,448,36+i*29,20,'#fff'));
  });
  const placa=(tipo,x,z,ry)=>{
    const g=new THREE.PlaneGeometry(.8,.8),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,(uv.getX(i)+tipo)/4);
    placas.push(g.rotateY(ry).translate(x,2.35,z));
    const zb=z>30?z-CTX.AV:z; /* add/solid já somam AV */
    CTX.add('box',0x8d9096,x-Math.sin(ry)*.04,1.2,zb-Math.cos(ry)*.04,.07,2.4,.07);CTX.solid(x,zb,.07,.07,0,2.8);
  };
  /* zebra atravessando as ruas horizontais; x = centro da faixa */
  const zebra=(x,a,b)=>{for(let z=a+.45;z<b-.3;z+=.7)chao(x,z,1.3,.35)};
  /* avenida da orla: exatamente 3 faixas (Shopping, rua x=9, rua x=27), com retenção nas duas mãos */
  for(const x of[CTX.EMP.porta,CTX.XB[4][0]+.9,CTX.XB[5][0]+.9]){
    zebra(x,CTX.ZB[1][1],32.8);
    chao(x-1.3,(CTX.AVC+32.8)/2,.22,32.8-CTX.AVC-.3);chao(x+1.3,(CTX.AVC+CTX.ZB[1][1])/2,.22,32.8-CTX.AVC-.3);
    placa(2,x-1.2,33.15,-Math.PI/2);placa(2,x+1.2,CTX.ZB[1][1]-.4,Math.PI/2);
  }
  /* internas: só nos dois acessos principais do cruzamento com z=6 */
  for(const x of[CTX.XB[4][0]+.9,CTX.XB[5][0]+.9]){zebra(x,CTX.ZB[0][1],CTX.ZB[1][0]);chao(x-.95,CTX.SZ[1]+CTX.MR/2,.22,CTX.MR-.25);chao(x+.95,CTX.SZ[1]-CTX.MR/2,.22,CTX.MR-.25)}
  for(const sx of[CTX.SX[0],CTX.SX[3],CTX.SX[4],CTX.SX[5]])for(const [interna,a,b] of[[true,CTX.ZB[0][1],CTX.ZB[1][0]],[false,CTX.ZB[1][1],32.8]]){
    if(interna&&sx==CTX.SX[0])continue;
    placa(0,sx-CTX.MR-.35,b+.35,-Math.PI/2);placa(0,sx+CTX.MR+.35,a-.35,Math.PI/2);
  }
  for(const x of[-36,0,36]){placa(1,x,33.15,-Math.PI/2);placa(1,x,CTX.ZB[0][0]+.35,Math.PI/2)}
  for(const sx of[CTX.SX[3],CTX.SX[4]])placa(3,sx+CTX.MR+.4,CTX.ZB[0][0]+.4,0);
  /* eixo amarelo da avenida (malha própria: não passa pelo deslocamento AV) */
  const eixo=[];
  for(let x=-58;x<59;x+=3)if([CTX.EMP.porta,CTX.XB[4][0]+.9,CTX.XB[5][0]+.9].every(v=>Math.abs(x-v)>2.2))eixo.push(new THREE.PlaneGeometry(1.4,.18).rotateX(-Math.PI/2).translate(x,.016,CTX.AVC));
  CTX.scene.add(new THREE.Mesh(mergeGeometries(eixo),new THREE.MeshStandardMaterial({color:0xf2d777,roughness:.85})));
  const t=new THREE.Mesh(mergeGeometries(tinta),new THREE.MeshStandardMaterial({color:0xe9e7df,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  t.receiveShadow=true;
  CTX.scene.add(t,new THREE.Mesh(mergeGeometries(placas),new THREE.MeshStandardMaterial({map:atlas,alphaTest:.5,side:THREE.DoubleSide,roughness:.6,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.18})));
}
criarVegetacao();criarAderecosOrla();criarSinalizacao();criarCristo();criarMirante();criarPostesEFios();iluminarIgreja();

/* mar */
CTX.box(120,1.6,22,0x9a8a62,0,-1.3,51);
/* ===== MÓDULO: água (ondas, reflexo do sol, espuma) ===== */
;CTX.agua=new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,fog:true,
  uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),uT:{value:0},uLuz:{value:1},uSol:{value:CTX.SOL},
    raso:{value:new THREE.Color(0x55d6c2)},fundo:{value:new THREE.Color(0x12507f)},
    ceu:{value:new THREE.Color(0x6a6fa8)},hor:{value:new THREE.Color(0xf7a878)}},
  vertexShader:`uniform float uT;varying vec3 w;
  #include <fog_pars_vertex>
  void main(){w=(modelMatrix*vec4(position,1.)).xyz;
    w.y+=.16*sin(w.x*.35+uT*1.3)*sin(w.z*.6-uT*1.7)*smoothstep(48.,52.,w.z)*(1.-smoothstep(67.,70.,w.z));
    vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }`,
  fragmentShader:`uniform float uT,uLuz;uniform vec3 uSol,raso,fundo,ceu,hor;varying vec3 w;
  #include <fog_pars_fragment>
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){
    vec2 p=w.xz;
    float a=ru(p*.9+uT*.5),dx=ru(p*.9+vec2(.3,0)+uT*.5)-a,dz=ru(p*.9+vec2(0,.3)+uT*.5)-a;
    vec3 n=normalize(vec3(-dx*.7-.07*cos(w.x*.9+w.z*.4+uT*1.6),1.,-dz*.7-.09*cos(w.z*1.4-uT*2.)));
    vec3 v=normalize(cameraPosition-w),r=reflect(-v,n);
    float s=smoothstep(48.,58.,w.z),fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);
    vec3 c=mix(mix(raso,fundo,s),mix(hor,ceu,clamp(r.y*2.,0.,1.)),fr);
    c+=vec3(3.5,1.9,.8)*pow(max(dot(r,uSol),0.),120.)+vec3(.5,.25,.1)*pow(max(dot(r,uSol),0.),12.);
    float d=w.z-48.,q=ru(p*3.+vec2(0,uT));
    float beira=1.-smoothstep(.2,1.3,d-.7*sin(uT*1.4+w.x*.13)+q*.5);
    float onda=smoothstep(.8,.97,fract((w.z+uT*.9+sin(w.x*.2)*.7)/3.5))*(1.-smoothstep(2.,9.,d));
    float e=clamp(beira+onda*smoothstep(.25,.7,q),0.,1.);
    gl_FragColor=vec4(mix(c,vec3(.92),e)*uLuz,max(mix(.4,.94,s),e));
    #include <fog_fragment>
  }`
});
const mar=new THREE.Mesh(new THREE.PlaneGeometry(120,22,120,30).rotateX(-Math.PI/2),CTX.agua);
mar.position.set(0,.02,51+CTX.AV);CTX.scene.add(mar);
;CTX.boats=[[-35,58],[-6,64],[22,56],[44,63]].map(([x,z],i)=>{
  const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=CTX.rnd(-.6,.6);CTX.scene.add(b);
  CTX.box(3.6,.7,1.4,CTX.paint[i],0,.35,0,b);CTX.box(1.1,.7,1,0xf5f0e6,-.6,1,0,b);
  CTX.box(.12,2.6,.12,0x6d4a30,.5,1.9,0,b);
  if(i%2)CTX.mesh(new THREE.ConeGeometry(.9,2.2,3),CTX.mat(0xfff4e0),.9,2.1,0,b).scale.z=.15;
  return b;
});
}

export function world4(){
CTX.desenhar=desenhar;

/* ===== MÓDULO: iluminação percentual ===== */
const spriteHalo=CTX.tex(64,64,g=>{
  const d=g.createRadialGradient(32,32,0,32,32,32);
  d.addColorStop(0,'#fff');d.addColorStop(.25,'#fff8');d.addColorStop(1,'#fff0');g.fillStyle=d;g.fillRect(0,0,64,64);
});
const matHalo={};
for(const [canal,tam] of[['varandas',1.2],['becos',2.2],['igreja',3.6]]){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(CTX.halos[canal],3));
  matHalo[canal]=new THREE.PointsMaterial({map:spriteHalo,color:0xffb45e,size:tam,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  if(CTX.halos[canal].length)CTX.scene.add(new THREE.Points(g,matHalo[canal]));
}
const pontuais=[];
if(CTX.PRESET=='quality')for(const [canal,x,y,z] of[['igreja',24,CTX.ch+4,-37.5],['becos',-16,CTX.H(-16,-27)+4,-27]]){
  const l=new THREE.PointLight(0xffa858,0,18,1.6);l.position.set(x,y,z);CTX.scene.add(l);pontuais.push([canal,l]);
}
/* quadros-chave do ambiente: dia 20%, pôr do sol 65%, noite 100% */
const CLIMAS=[
  {k:.2,sol:3.4,corSol:0xfff2dc,hemi:1.5,nevoa:0xcfd8e8,env:.55,agua:1.12,ceu:['#3f7fd0','#76ace6','#b5d8f0','#f2ead8']},
  {k:.65,sol:3.2,corSol:0xffb066,hemi:1,nevoa:0xe3a083,env:.35,agua:1,ceu:['#4d5c99','#b77f9e','#f4a26f','#ffd9a0']},
  {k:1,sol:.5,corSol:0x8ea6ff,hemi:.6,nevoa:0x1d2444,env:.12,agua:.32,ceu:['#050a1c','#101a3a','#252f58','#463d63']}
];
const c1=new THREE.Color(),c2=new THREE.Color(),mistura=(a,b,t)=>c1.set(a).lerp(c2.set(b),t);
function aplicarAmbiente(v){
  v=Math.max(v,.2);
  const [a,b]=v<.65?[CLIMAS[0],CLIMAS[1]]:[CLIMAS[1],CLIMAS[2]],t=(v-a.k)/(b.k-a.k),n=p=>a[p]+(b[p]-a[p])*t;
  CTX.sun.intensity=n('sol');CTX.sun.color.copy(mistura(a.corSol,b.corSol,t));
  CTX.hemi.intensity=n('hemi');CTX.scene.environmentIntensity=n('env');CTX.agua.uniforms.uLuz.value=n('agua');
  CTX.scene.fog.color.copy(mistura(a.nevoa,b.nevoa,t));
  CTX.discoSol.material.color.setRGB(6,3,1.3).multiplyScalar(v<.65?1:1-.9*t);
  const céu=CTX.scene.background,g=céu.image.getContext('2d'),d=g.createLinearGradient(0,0,0,256);
  [0,.4,.7,1].forEach((s,i)=>d.addColorStop(s,'#'+mistura(a.ceu[i],b.ceu[i],t).getHexString()));
  g.fillStyle=d;g.fillRect(0,0,4,256);céu.needsUpdate=true;
}
;CTX.luzes={varandas:65,becos:65,igreja:65,ambiente:65};
const CANAL={box:'varandas',lampv:'varandas',ball:'becos',lampb:'becos',lampi:'igreja'};
const BASE={box:1.5,lampv:1.8,ball:3,lampb:2.2,lampi:2};
window.setPercentualLighting=(o={})=>{
  for(const c in CTX.luzes){const v=Number(o[c]??o.global);if(Number.isFinite(v))CTX.luzes[c]=Math.min(100,Math.max(0,v))}
  const k=c=>CTX.luzes[c]/100;
  for(const [g,m] of Object.entries(CTX.brilho))m.color.setScalar(BASE[g]*(.12+k(CANAL[g])*1.1));
  for(const m of CTX.walls)m.emissiveIntensity=1.7*k('varandas');
  const acesas=k('varandas')*(.25+1.6*Math.max(0,k('ambiente')-.35)/.65);
  CTX.matJanela.emissiveIntensity=acesas;CTX.matTorre.emissiveIntensity=acesas*1.3;
  CTX.luzCasa.material.opacity=.55*k('varandas')*k('ambiente')**2;
  CTX.matC(0xfaf3e3).emissiveIntensity=.5*k('igreja')**2;
  CTX.pedraMat.emissiveIntensity=.65*k('igreja')*k('ambiente')**2;
  for(const [c,m] of Object.entries(matHalo)){m.opacity=.6*k(c)**2;m.visible=m.opacity>.02}
  for(const [c,l] of pontuais)l.intensity=14*k(c)**2;
  aplicarAmbiente(k('ambiente'));
  for(const i of document.querySelectorAll('#luzP input'))if(i.dataset.c in CTX.luzes)i.value=CTX.luzes[i.dataset.c];
  return {...CTX.luzes};
};
CTX.$('luzBt').addEventListener('click',()=>{CTX.$('luzP').hidden=!CTX.$('luzP').hidden;CTX.$('luzBt').blur()});
let transLuz=0;
CTX.$('luzP').addEventListener('input',e=>clearInterval(transLuz));
CTX.$('luzP').addEventListener('input',e=>setPercentualLighting({[e.target.dataset.c]:e.target.value}));
CTX.$('luzP').addEventListener('change',e=>e.target.blur());
for(const b of document.querySelectorAll('#luzP button'))b.addEventListener('click',()=>{
  const de={...CTX.luzes},v=+b.dataset.v;let n=0;
  clearInterval(transLuz);
  transLuz=setInterval(()=>{
    const k=++n/12,q={};for(const c in de)q[c]=de[c]+(v-de[c])*k;
    setPercentualLighting(q);if(n>=12){clearInterval(transLuz);setPercentualLighting({global:v})}
  },50);
  document.querySelector('[data-c=global]').value=v;b.blur();
});
setPercentualLighting({global:65});

/* ===== desempenho: sombras leves, FPS e auto-ajuste ===== */
const blobs=new THREE.InstancedMesh(new THREE.CircleGeometry(1,12).rotateX(-Math.PI/2),
  new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.32,depthWrite:false}),CTX.cars.length+CTX.pedestres.length);
blobs.frustumCulled=false;CTX.scene.add(blobs);
const bm=new THREE.Object3D();
function porBlob(i,pos,ry,sx,sz){
  bm.position.set(pos.x,pos.y+.04,pos.z);bm.rotation.y=ry;bm.scale.set(sx,1,sz);bm.updateMatrix();blobs.setMatrixAt(i,bm.matrix);
}
const badge=document.createElement('div');
badge.style.cssText='position:fixed;left:50%;top:max(4px,env(safe-area-inset-top));transform:translateX(-50%);z-index:9;padding:3px 8px;border-radius:8px;background:#000a;color:#fff;font:12px system-ui;pointer-events:none';
badge.hidden=true;document.body.append(badge);
let toques=0,ultimoToque=0; /* três toques no topo central mostram o FPS */
addEventListener('pointerdown',e=>{
  if(e.clientY>50||Math.abs(e.clientX-innerWidth/2)>80)return;
  toques=e.timeStamp-ultimoToque<500?toques+1:1;ultimoToque=e.timeStamp;
  if(toques==3){CTX.perfConfig.showFps=!CTX.perfConfig.showFps;toques=0}
});
CTX.renderer.info.autoReset=false;
let soma=0,quadros=0;
function desenhar(raw){
  const sombra=CTX.perfConfig.shadows;
  blobs.visible=sombra=='blob';
  if(blobs.visible){
    let i=0;
    for(const c of CTX.cars)porBlob(i++,c.g.position,c.g.rotation.y,2.5*c.g.scale.x,1.2*c.g.scale.x);
    for(const q of CTX.pedestres){const e=q.nivel===0?0:.32;porBlob(i++,q.atropelado?q.sombra:q.j.raiz.position,0,e,e)}
    blobs.instanceMatrix.needsUpdate=true;
  }
  CTX.renderer.info.reset();
  if(CTX.perfConfig.bloom)CTX.composer.render();else CTX.renderer.render(CTX.scene,CTX.camera);
  soma+=raw;quadros++;
  if(soma<1)return;
  const fps=quadros/soma;soma=quadros=0;
  badge.hidden=!CTX.perfConfig.showFps;
  if(CTX.perfConfig.showFps)badge.textContent=Math.round(fps)+' FPS, '+CTX.renderer.info.render.calls+' draw calls · '+CTX.P.x.toFixed(1)+', '+CTX.P.y.toFixed(1)+', '+CTX.P.z.toFixed(1);

}

/* ===== qualidade: Baixo / Médio / Alto ===== */
const NIVEIS={baixo:{dpr:1,sombra:0,composer:false,msaa:0},medio:{dpr:1.5,sombra:0,composer:true,msaa:2},alto:{dpr:2,sombra:1024,composer:true,msaa:2}};
function aplicarQualidade(nome){
  if(!NIVEIS[nome])nome='medio';
  const q=NIVEIS[nome],sombra=q.sombra>0;
  CTX.perfConfig.maxDpr=q.dpr;CTX.perfConfig.bloom=q.composer;
  if(CTX.renderer.shadowMap.enabled!==sombra){
    CTX.renderer.shadowMap.enabled=CTX.sun.castShadow=sombra;
    CTX.scene.traverse(o=>{for(const m of[].concat(o.material||[]))m.needsUpdate=true});
  }
  if(sombra)CTX.sun.shadow.mapSize.setScalar(q.sombra);
  if(CTX.sun.shadow.map){CTX.sun.shadow.map.dispose();CTX.sun.shadow.map=null}
  for(const rt of[CTX.composer.renderTarget1,CTX.composer.renderTarget2]){rt.samples=q.msaa;rt.dispose()}
  if(!q.composer)CTX.bloom.dispose();
  CTX.resize();
  CTX.$('qual').value=nome;
  try{localStorage.setItem('cb3d.qualidade',nome)}catch{}
}
let salvo=null;try{salvo=localStorage.getItem('cb3d.qualidade')}catch{}
aplicarQualidade(CTX.URLP.get('q')||(CTX.PRESET=='60fps'?'baixo':salvo));
CTX.$('qual').addEventListener('change',e=>aplicarQualidade(e.target.value));

;CTX.clock=new THREE.Clock();
;CTX.t=0;CTX.nQuadro=0;
;CTX.green={x:false,z:false};CTX.FAIXA={x:[-59,59],z:[-11,CTX.SZ[2]+1]};
}
