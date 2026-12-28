import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CTX} from './config.js';

export function npcs1(){
CTX.montarCorpo=montarCorpo;
CTX.animar=animar;
CTX.sentar=sentar;
CTX.pessoa=pessoa;
CTX.gravar=gravar;
CTX.criarInstancias=criarInstancias;
CTX.updatePedestres=updatePedestres;
CTX.enviarInstancias=enviarInstancias;
/* ===== MÓDULO: personagens anatômicos (frente = +z, altura ~1,75) ===== */
const SEG=CTX.MOB?9:14,V3=new THREE.Vector3();
/* normais suaves, sem costura entre vértices coincidentes */
function suave(g){
  g.computeVertexNormals();
  const p=g.attributes.position,n=g.attributes.normal,m=new Map(),ch=[];
  for(let i=0;i<p.count;i++){
    ch[i]=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2000)).join();
    (m.get(ch[i])??m.set(ch[i],new THREE.Vector3()).get(ch[i])).add(V3.fromBufferAttribute(n,i));
  }
  for(let i=0;i<p.count;i++){V3.copy(m.get(ch[i])).normalize();n.setXYZ(i,V3.x,V3.y,V3.z)}
  return g;
}
function deformar(g,f){
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){V3.fromBufferAttribute(p,i);f(V3);p.setXYZ(i,V3.x,V3.y,V3.z)}
  return suave(g);
}
/* perfil [raio,altura] de baixo para cima; sx/sz achatam; dobra = vincos de tecido */
function corpo(pts,sx=1,sz=1,dobra=0){
  const c=new THREE.SplineCurve(pts.map(a=>new THREE.Vector2(...a))).getPoints(pts.length*2);
  c.forEach(v=>v.x=Math.max(0,v.x));
  return deformar(new THREE.LatheGeometry(c,SEG,Math.PI),v=>{
    const k=1+dobra*Math.sin(v.y*75+Math.atan2(v.x,v.z)*3)*Math.sin(Math.atan2(v.x,v.z)*5+v.y*20);
    v.x*=sx*k;v.z*=sz*k;
  });
}
const bola=(sx,sy,sz,x=0,y=0,z=0)=>new THREE.SphereGeometry(1,10,8).scale(sx,sy,sz).translate(x,y,z);
const capsula=(r,h,x,y,z,rz=0)=>new THREE.CapsuleGeometry(r,h,3,8).rotateZ(rz).translate(x,y,z);
const formaCabeca=(v,k=1)=>{
  let {x,y,z}=v;
  if(y<0){x*=1+y*.28;if(z<0)z*=1+y*.3;else if(y<-.5)z*=1.05}
  if(y<-.85)y=-.85+(y+.85)*.4;
  v.set(x*.102*k,y*.128*k,z*.112*k);
};
const casco=(borda,k)=>deformar(new THREE.SphereGeometry(1,18,14),v=>formaCabeca(v,v.y>borda(v)?k:.9));
const sapato=(sx,sy,sz)=>deformar(new THREE.SphereGeometry(1,14,10),v=>v.set(v.x*sx*(v.z<0?.88:1),Math.max(v.y,-.35)*sy*(v.z>.3?.8:1),v.z*sz));
const tronco=(cint,peito,omb)=>corpo([[0,-.03],[cint+.012,-.02],[cint,.09],[cint+.012,.18],[peito,.31],[omb,.41],[omb-.015,.47],[.11,.515],[.052,.54],[0,.545]],1.12,.66,.018);
;CTX.FORMAS={
  ombroJ:bola(.052,.052,.05),cotoveloJ:bola(.033,.033,.033),joelhoJ:bola(.05,.052,.05),
  cabeca:deformar(new THREE.SphereGeometry(1,20,16),formaCabeca),
  rosto:deformar(new THREE.SphereGeometry(1,18,18,Math.PI/2-1.1,2.2,.8,1.9),v=>formaCabeca(v,1.015)),
  nariz:bola(.012,.022,.017),
  orelhas:mergeGeometries([bola(.011,.027,.018,-.098,0,-.005),bola(.011,.027,.018,.098,0,-.005)]),
  pescoco:corpo([[.056,.49],[.047,.55],[.046,.63]]),
  tronco:tronco(.125,.168,.182),troncoF:tronco(.103,.157,.162),
  gola:new THREE.TorusGeometry(.056,.009,6,16).rotateX(Math.PI/2).scale(1,1,.9).translate(0,.536,0),
  alcas:mergeGeometries([capsula(.016,.06,-.09,.515,0,-1.25),capsula(.016,.06,.09,.515,0,1.25)]),
  bacia:corpo([[0,-.125],[.085,-.115],[.14,-.06],[.142,0],[.128,.06],[0,.07]],1.04,.72),
  saia:corpo([[.21,-.36],[.19,-.25],[.155,-.08],[.137,.03],[.122,.1]],1,.76,.05),
  braco:corpo([[0,-.325],[.033,-.31],[.036,-.27],[.046,-.17],[.049,-.1],[.052,-.03],[.053,.02],[.035,.05],[0,.058]]),
  manga:corpo([[.051,-.16],[.058,-.1],[.06,-.02],[.058,.025],[.04,.058],[0,.066]],1,1,.02),
  ante:corpo([[0,-.29],[.022,-.28],[.025,-.24],[.037,-.11],[.04,-.04],[.036,.005],[.022,.028],[0,.034]]),
  mao:mergeGeometries([bola(.018,.042,.031,0,-.3,0),capsula(.013,.028,0,-.345,.016),capsula(.013,.032,0,-.348,-.006),capsula(.011,.022,0,-.34,-.025),capsula(.01,.03,0,-.305,.034)]),
  coxa:corpo([[0,-.47],[.046,-.455],[.054,-.41],[.066,-.27],[.08,-.12],[.082,-.02],[.065,.05],[0,.07]],1,1,.012),
  short:corpo([[.082,-.29],[.087,-.18],[.092,-.04],[.078,.04],[0,.08]],1,1,.025),
  canela:corpo([[0,-.445],[.031,-.43],[.032,-.37],[.043,-.27],[.058,-.13],[.055,-.04],[.05,.02],[.03,.05],[0,.056]],1,1,.012),
  tenis:sapato(.058,.068,.128).translate(0,-.041,.045),sola:sapato(.065,.035,.138).translate(0,-.072,.045),
  pe:sapato(.043,.042,.108).translate(0,-.046,.045),chinelo:sapato(.057,.03,.128).translate(0,-.073,.045),
  tira:new THREE.TorusGeometry(.04,.007,5,12,Math.PI).translate(0,-.064,.075),
  cabelo:casco(v=>v.z>.35?.56:v.z>-.2?.12:-.42,1.085),
  topete:deformar(new THREE.SphereGeometry(1,14,10),v=>v.set(v.x*.075,v.y*.036+v.z*.012+.116,v.z*.062+.048)),
  coque:bola(.052,.048,.05,0,.1,-.085),
  longo:corpo([[.05,-.24],[.105,-.19],[.12,-.07],[.11,.04],[.07,.1]],1,.45,.04).translate(0,0,-.07),
  bone:mergeGeometries([casco(v=>.4-.15*Math.max(0,-v.z),1.15),
    new THREE.CylinderGeometry(.085,.085,.009,16,1,false,-Math.PI/2,Math.PI).scale(1,1,1.15).rotateX(.1).translate(0,.062,.088)]),
  palha:corpo([[.2,.062],[.19,.074],[.115,.08],[.1,.145],[.06,.168],[0,.17]]),
  oculos:mergeGeometries([bola(.028,.019,.006,-.037,.012,.117),bola(.028,.019,.006,.037,.012,.117),capsula(.003,.018,0,.018,.119,Math.PI/2),
    new THREE.BoxGeometry(.004,.005,.12).translate(-.102,.014,.055),new THREE.BoxGeometry(.004,.005,.12).translate(.102,.014,.055)])
};
const faixaTronco=(p,ini,arco)=>new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),8,ini,arco).scale(1.14,1,.69);
Object.assign(CTX.FORMAS,{
  peito:CTX.FORMAS.tronco,peitoF:CTX.FORMAS.troncoF,estampa:CTX.FORMAS.tronco,
  top:faixaTronco([[.156,.28],[.166,.33],[.165,.38]],0,Math.PI*2),
  abertura:faixaTronco([[.13,.02],[.14,.18],[.172,.31],[.186,.41],[.168,.47]],-.2,.4),
  bolso:new THREE.BoxGeometry(.03,.11,.09).translate(0,-.25,0),
  faixa:new THREE.TorusGeometry(.102,.011,5,16).rotateX(Math.PI/2).scale(1,1,1.1).translate(0,.055,0),
  raspado:casco(v=>v.z>.35?.6:v.z>-.2?.18:-.3,1.025),
  cacho:mergeGeometries([[0,.13,0],[-.07,.11,.04],[.07,.11,.04],[0,.12,.07],[-.1,.06,-.02],[.1,.06,-.02],[-.07,.09,-.08],[.07,.09,-.08],[0,.06,-.11],[-.08,0,-.08],[.08,0,-.08],[0,-.02,-.11]]
    .map(c=>new THREE.SphereGeometry(.058,6,5).translate(...c))),
  celular:new THREE.BoxGeometry(.078,.15,.014).translate(0,-.37,.04),
  caoCorpo:new THREE.CapsuleGeometry(.11,.26,3,8).rotateX(Math.PI/2),
  caoCabeca:mergeGeometries([bola(.09,.085,.09),bola(.045,.04,.07,0,-.02,.09)]),
  caoOrelhas:mergeGeometries([bola(.025,.06,.035,-.085,.02,0),bola(.025,.06,.035,.085,.02,0)]),
  caoRabo:new THREE.CylinderGeometry(.012,.025,.2,5).translate(0,.1,0),
  caoPata:new THREE.CylinderGeometry(.028,.022,.24,5).translate(0,-.12,0),
  coleira:new THREE.CylinderGeometry(.006,.006,1,4)
});
for(const f of['braco','coxa','canela','bacia'])CTX.FORMAS[f+'R']=CTX.FORMAS[f]; /* versões vestidas */
function rostoTex(fem){
  const t=CTX.tex(256,256,g=>{
    const oval=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
    g.lineCap='round';
    for(const x of[62,194])oval(x,135,22,14,fem?'#d9556030':'#a0453020');
    for(const x of[85,171]){
      oval(x,91,21,14,'#5a2a1a30');oval(x,94,16,9,'#f7f2ec');oval(x,94,8,8.5,'#4a2c1a');oval(x,94,4,4.5,'#0d0806');oval(x+3,91,2,2,'#fff');
      g.strokeStyle='#2a1810';g.lineWidth=fem?5:3.5;g.beginPath();g.moveTo(x-18,93);g.quadraticCurveTo(x,78,x+18,92);g.stroke();
      g.strokeStyle='#3a2216';g.lineWidth=fem?5:8;g.beginPath();g.moveTo(x-20,73);g.quadraticCurveTo(x,62,x+20,71);g.stroke();
    }
    oval(128,132,13,5,'#5a281830');
    oval(128,166,fem?23:25,fem?9:6,fem?'#b4404a':'#8c463ecc');
    g.strokeStyle='#4a1c1a';g.lineWidth=2.5;g.beginPath();g.moveTo(105,164);g.quadraticCurveTo(128,170,151,164);g.stroke();
  });
  return new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.7});
}
const tecido=CTX.superficie((g,h)=>{
  CTX.fundo(g,'#eee');CTX.fundo(h,'#ddd');
  for(let i=0;i<256;i+=4){g.fillStyle='#0000000d';g.fillRect(i,0,2,256);g.fillRect(0,i,256,2);h.fillStyle='#bbb';h.fillRect(i,0,2,256)}
  for(let i=0;i<26;i++){g.strokeStyle=i%2?'#00000014':'#ffffff55';g.lineWidth=5;const x=CTX.R01()*256,y=CTX.R01()*256;
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+25,y+12*CTX.R01(),x+55,y-6);g.stroke()}
},2,2,.7);
tecido.roughness=1;
const MAT_P={rosto:rostoTex(false),rostoF:rostoTex(true),
  pele:CTX.mat(0xffffff,{roughness:.62}),lente:CTX.mat(0xffffff,{roughness:.1,metalness:.7,envMapIntensity:2})};
CTX.FORMAS.rostoF=CTX.FORMAS.rosto;
MAT_P.estampa=new THREE.MeshStandardMaterial({roughness:.9,map:CTX.tex(128,128,g=>{
  g.fillStyle='#eee';g.fillRect(0,0,128,128);
  for(let i=0;i<40;i++){const x=(i*47)%128,y=(i*71)%128;g.fillStyle=i%3?'#555':'#fff';
    for(let k=0;k<5;k++){g.beginPath();g.arc(x+6*Math.cos(k*1.26),y+6*Math.sin(k*1.26),4,0,7);g.fill()}}
})});
MAT_P.estampa.map.repeat.set(2,1);
for(const [k,g] of Object.entries(CTX.FORMAS))CTX.Assets.guardar('geometria:'+k,g);
for(const [k,m] of Object.entries(MAT_P))CTX.Assets.guardar('material:'+k,m);
const VESTE=/R$|^(tronco|troncoF|manga|short|saia|bone|top|faixa|bolso)$/;
;CTX.materialDe=f=>MAT_P[f]??(f=='oculos'?MAT_P.lente:VESTE.test(f)?tecido:MAT_P.pele);
;CTX.semSombra=/rosto|nariz|orelhas|gola|alcas|tira|oculos/;

/* monta o esqueleto; "peca" decide se vira Mesh (jogador) ou instância (pedestre) */
function montarCorpo(e,peca){
  const no=(pai,x=0,y=0,z=0)=>{const o=new THREE.Object3D();o.position.set(x,y,z);pai.add(o);return o};
  const raiz=new THREE.Group(),quadril=no(raiz,0,.93),tr=no(quadril),cabeca=no(tr,0,.69);
  cabeca.scale.setScalar(.93); /* altura total ≈ 7,5 cabeças */
  const j={raiz,quadril,tronco:tr,cabeca,lados:[],fase0:(e.id??0)*1.7};
  const saia=e.baixo=='saia',calca=e.baixo=='calca',id=e.id??1,vest=saia&&(e.vestido??id%2==0);
  const baixo=vest?e.camisa:e.corBaixo,R=(f,v)=>v?f+'R':f;
  peca(quadril,'baciaR',baixo);
  if(saia)peca(quadril,'saia',baixo);
  peca(tr,e.nu?(e.mulher?'peitoF':'peito'):e.estampada?'estampa':e.mulher?'troncoF':'tronco',e.nu?e.pele:e.camisa);
  if(e.top)peca(tr,'top',e.camisa);
  if(e.estampada)peca(tr,'abertura',0xf5f0e6);
  peca(tr,'pescoco',e.pele);
  if(!e.nu){if(e.regata)peca(tr,'alcas',e.camisa);else peca(tr,'gola',e.camisa)}
  peca(cabeca,'cabeca',e.pele);
  peca(cabeca,e.mulher?'rostoF':'rosto',0xffffff);
  peca(cabeca,'nariz',e.pele,[0,-.018,.11]);
  peca(cabeca,'orelhas',e.pele);
  peca(cabeca,e.estilo=='raspado'?'raspado':e.estilo=='cacho'?'cacho':'cabelo',e.cabelo);
  if(e.faixa)peca(cabeca,'faixa',e.corChapeu);
  if(e.chapeu=='praia')peca(cabeca,'palha',e.corChapeu);
  else if(e.chapeu=='bone')peca(cabeca,'bone',e.corChapeu);
  else if(e.estilo?e.estilo=='coque':e.mulher&&!e.longo)peca(cabeca,'coque',e.cabelo);
  else if(!e.estilo&&!e.mulher&&id%2)peca(cabeca,'topete',e.cabelo);
  if(e.longo)peca(cabeca,'longo',e.cabelo);
  if(e.oculos??id%7==3)peca(cabeca,'oculos',0x15181f);
  for(const s of[-1,1]){
    const ombro=no(tr,s*(e.mulher?.185:.205),.45),cotovelo=no(ombro,0,-.29);
    const coxa=no(quadril,s*.078,-.03),joelho=no(coxa,0,-.42),pe=no(joelho,0,-.41);
    j.lados.push({s,ombro,cotovelo,coxa,joelho,pe});
    peca(ombro,'braco',e.pele);
    peca(ombro,'ombroJ',e.regata||e.nu?e.pele:e.camisa);
    peca(cotovelo,'cotoveloJ',e.pele);
    peca(joelho,'joelhoJ',calca?e.corBaixo:e.pele);
    if(!e.regata&&!e.nu)peca(ombro,'manga',e.camisa);
    peca(cotovelo,'ante',e.pele);
    peca(cotovelo,'mao',e.pele);
    peca(coxa,R('coxa',calca),calca?e.corBaixo:e.pele);
    if(e.baixo=='shorts')peca(coxa,'short',e.corBaixo);
    if(e.cargo)peca(coxa,'bolso',e.corBaixo,[s*.085,0,0]);
    peca(joelho,R('canela',calca),calca?e.corBaixo:e.pele);
    if(e.tenis){peca(pe,'tenis',e.corPe);peca(pe,'sola',0xf1ece2)}
    else{peca(pe,'pe',e.pele);peca(pe,'chinelo',e.corPe);peca(pe,'tira',e.corPe)}
  }
  return j;
}
/* respiração e balanço leve */
function respirar(j,m=0){
  const a=performance.now()/1000+j.fase0,k=1-m;
  j.tronco.position.y=Math.sin(a*2)*.006*k;
  j.tronco.rotation.z+=Math.sin(a*.8)*.022*k;
  j.cabeca.rotation.y+=Math.sin(a*.45)*.14*k;
}
/* caminhada (corre=0) e corrida (corre=1); m = intensidade, 0 parado */
function animar(j,fase,m,corre,noAr){
  const mix=THREE.MathUtils.lerp,amp=mix(.48,.85,corre)*m;
  for(const l of j.lados){
    const p=fase+(l.s>0?Math.PI:0),sn=Math.sin(p);
    l.coxa.rotation.x=noAr?(l.s>0?-.7:.15):-sn*amp-.12*corre*m;
    l.joelho.rotation.x=noAr?1:m*(.08+Math.max(0,Math.cos(p))*mix(.95,1.7,corre));
    l.pe.rotation.x=noAr?.2:sn*.18*m;
    l.ombro.rotation.set(sn*amp*.85,0,l.s*.1);
    l.cotovelo.rotation.x=-(.14+m*(mix(.2,1.35,corre)+Math.max(0,-sn)*.35));
  }
  j.tronco.rotation.set(mix(.04,.22,corre)*m,Math.sin(fase)*.13*m,Math.cos(fase)*.025*m);
  j.cabeca.rotation.set(-j.tronco.rotation.x*.6+Math.sin(fase*2)*.035*m,-j.tronco.rotation.y*.8,0);
  j.quadril.position.y=.91+(Math.abs(Math.cos(fase))*mix(.045,.085,corre))*m+.02*(1-m);
  respirar(j,m);
}
function sentar(j,joelhos){
  j.quadril.position.y=.13;j.tronco.rotation.x=-.22;j.cabeca.rotation.x=.18;
  for(const l of j.lados){
    l.coxa.rotation.set(joelhos?-2.05:-1.52,l.s*.08,0);l.joelho.rotation.x=joelhos?1.75:.1;
    l.ombro.rotation.set(.55,0,l.s*.2);l.cotovelo.rotation.x=-.15;
  }
}

/* ----- pedestres: uma InstancedMesh por forma ----- */
let semente=91;
const sorte=()=>(semente=(semente*16807)%2147483647)/2147483647;
const um=a=>a[Math.floor(sorte()*a.length)];
const PELES=[0x8d5a3b,0xc68a62,0x5e3b28,0xe0ac85,0xf0c4a0];
const CORES_BAIXO=[0x35425e,0x5b4a3c,0x2f4a4a,0xcbb994,0x3b3440,0x9c4a3c,0x4d7ea8];
const CABELOS=[0x231a17,0x4a2f20,0x8a5a2c,0x9a948e,0xc9973f];
;const fila={};CTX.pedestres=[];
function pessoa(x,y,z,ry,pose,camisa,pele,papel){
  z=CTX.av(z);
  const praia=pose=='sentada'||y<.2,mulher=sorte()<.5,partes=[],chance=n=>sorte()<n;
  papel??=pose=='sentada'?'sentada':'parado';
  const perfil=praia?'praia':papel=='corre'||papel=='alonga'?'esporte':z>24?um(['praia','casual','casual','esporte']):'casual';
  const e={camisa,pele,mulher,id:CTX.pedestres.length,baixo:'shorts',corBaixo:um(CTX.paint),tenis:false,
    corPe:um([0xe4574c,0x2b2630,0x3f86c6,0xf3ead8]),cabelo:um(CABELOS),oculos:chance(.12),chapeu:'',
    corChapeu:um([0xf0e6d2,0xb5533a,0x3f86c6,0x2f8f4e,0x2b2630]),
    estilo:um(mulher?['longo','longo','coque','cacho','curto']:['curto','curto','raspado','cacho'])};
  e.longo=e.estilo=='longo';
  if(perfil=='praia'){
    e.nu=true;e.oculos=chance(.35);
    if(mulher){e.top=true;if(chance(.4))e.baixo='saia',e.vestido=false}
    else if(chance(.35))e.chapeu='bone';
  }else if(perfil=='esporte'){
    e.tenis=true;e.regata=chance(.5);e.camisa=um([0x9be22d,0xff5a36,0x22c1dc,0xf2f2f2,0xe8418f]);
    e.corBaixo=um([0x22242c,0x35425e,0x2f4a4a]);
    if(chance(.5))e.faixa=true;else e.chapeu='bone';
  }else{
    e.tenis=chance(.6);
    if(mulher){e.baixo=um(['saia','saia','calca','shorts']);e.vestido=e.baixo=='saia'&&chance(.6);e.corBaixo=um(CORES_BAIXO)}
    else{e.estampada=chance(.4);e.baixo=um(['calca','calca','shorts']);e.cargo=e.baixo=='shorts';
      e.corBaixo=um(e.cargo?[0x6b6a45,0xa8966c,0x5b4a3c]:[0x35425e,0x4d7ea8,0xcbb994]);if(chance(.15))e.chapeu='bone'}
  }
  if(e.estilo=='cacho')e.chapeu='';
  const nova=(pai,f,cor,pos=[0,0,0])=>{
    const o=new THREE.Object3D();o.position.set(...pos);pai.add(o);
    partes.push({o,f,cor});return o;
  };
  const j=CTX.montarCorpo(e,nova);
  const k=.94+sorte()*.09;
  j.raiz.position.set(x,y,z);j.raiz.rotation.y=ry;j.raiz.scale.set(k,k,k);
  const p={j,partes,papel,fase:sorte()*6.28,vel:0,min:0,max:0,ry,bx:x,bz:z,ox:0,oz:0,olhar:0,
    agindo:['conversa','celular','alonga'].includes(papel),t:3+sorte()*10,foto:chance(.5)};
  if(papel=='celular')nova(j.lados.find(l=>l.s<0).cotovelo,'celular',0x15181f);
  if(papel=='cao'){
    const cor=um([0x8a5a2c,0x2b2630,0xe8dcc0,0xc9973f]);
    const c=nova(j.raiz,'caoCorpo',cor,[-.6,.33,.45]);
    const cab=nova(c,'caoCabeca',cor,[0,.14,.27]);nova(cab,'caoOrelhas',0x5b4a3c);
    const rabo=nova(c,'caoRabo',cor,[0,.05,-.22]);rabo.rotation.x=-.8;
    const patas=[[-.075,.15],[.075,.15],[-.075,-.15],[.075,-.15]].map(([a,b])=>nova(c,'caoPata',cor,[a,-.07,b]));
    p.cao={c,rabo,patas,guia:nova(j.raiz,'coleira',0xd8352a)};
  }
  if(pose=='sentada')CTX.sentar(j,sorte()<.5);else CTX.animar(j,p.fase,0,0);
  for(const q of partes){const l=fila[q.f]??=[];q.i=l.length;l.push(q)}
  CTX.pedestres.push(p);
  return p;
}
const instancias={},cor=new THREE.Color();
const vazio=new THREE.Matrix4().makeScale(0,0,0),miudo=/abertura|bolso|faixa|celular|coleira|caoPata|caoOrelhas|rosto|nariz|orelhas|gola|alcas|tira|oculos|mao|sola/;
let malhas;
function gravar(p){
  const n=p.nivel??2;
  if(n){p.j.raiz.updateMatrixWorld(true);if(p.cao&&!p.atropelado)esticarGuia(p)}
  for(const q of p.partes){const im=instancias[q.f];im.setMatrixAt(q.i,!n||(n==1&&miudo.test(q.f))?vazio:q.o.matrixWorld);im.userData.sujo=true}
}
function criarInstancias(){
  for(const [f,l] of Object.entries(fila)){
    const im=instancias[f]=new THREE.InstancedMesh(CTX.FORMAS[f],CTX.materialDe(f),l.length);
    l.forEach((q,i)=>im.setColorAt(i,cor.set(q.cor)));
    im.castShadow=false;im.receiveShadow=true;im.frustumCulled=false;CTX.scene.add(im);
  }
  CTX.pedestres.forEach(CTX.gravar);
}
const mao=new THREE.Vector3(),gola=new THREE.Vector3(),eixo=new THREE.Vector3(0,1,0),antes=new THREE.Vector3();
/* coleira: cilindro unitário esticado da mão ao pescoço do cão */
function esticarGuia(p){
  const {c,guia}=p.cao,r=p.j.raiz,braco=p.j.lados.find(l=>l.s<0).cotovelo;
  r.worldToLocal(mao.set(0,-.31,0).applyMatrix4(braco.matrixWorld));
  gola.copy(c.position);gola.y+=.09;gola.z+=.2;
  guia.position.copy(mao).add(gola).multiplyScalar(.5);
  gola.sub(mao);guia.scale.y=gola.length();
  guia.quaternion.setFromUnitVectors(eixo,gola.normalize());
  guia.updateMatrixWorld();
}
function gesto(p,a){
  const j=p.j,[d,e]=j.lados; /* direito, esquerdo */
  if(p.papel=='conversa'){
    const fala=Math.max(0,Math.sin(a*.9)),onda=Math.sin(a*4);
    d.ombro.rotation.x=-.45*fala;d.cotovelo.rotation.x=-.2-(1+.3*onda)*fala;
    e.cotovelo.rotation.x=-.25-.5*Math.max(0,Math.sin(a*.7+2));
    j.cabeca.rotation.x+=.07*Math.sin(a*2.6)*(1-fala);
  }else if(p.papel=='celular'){
    d.ombro.rotation.x=p.foto?-1.35:-.3;d.cotovelo.rotation.x=p.foto?-.35:-1.6;
    if(!p.foto){e.ombro.rotation.x=-.25;e.cotovelo.rotation.x=-1.35;j.cabeca.rotation.x=.4}
  }else if(p.papel=='alonga'){
    if(Math.floor(a/6)%2){ /* agachamento */
      const k=.5-.5*Math.cos(a*2.2);
      j.quadril.position.y-=.35*k;j.tronco.rotation.x=.4*k;
      for(const l of j.lados){l.coxa.rotation.x=-k;l.joelho.rotation.x=1.9*k;l.pe.rotation.x=-.9*k;l.ombro.rotation.x=-1.5*k}
    }else{ /* braços ao alto, inclinando para os lados */
      const k=.5-.5*Math.cos(a*1.6);
      for(const l of j.lados)l.ombro.rotation.set(0,0,l.s*(.15+2.7*k));
      j.tronco.rotation.z=.22*Math.sin(a*.8)*k;
    }
  }
}
;let quadro=0;CTX.tempo=0;let temAntes=false;
function updatePedestres(dtQ){
  quadro++;CTX.tempo+=dtQ;
  const correndo=CTX.walking&&!CTX.carro&&temAntes&&Math.hypot(CTX.P.x-antes.x,CTX.P.z-antes.z)/dtQ>3.5;
  const guiando=CTX.walking&&CTX.carro&&(Math.abs(CTX.V.v)>.5||CTX.buzinando);
  antes.set(CTX.P.x,CTX.P.y,CTX.P.z);temAntes=true;
  for(let i=0;i<CTX.pedestres.length;i++){
    const p=CTX.pedestres[i];
    if(p.atropelado)continue; /* queda e KO ficam com updateAtropelo() */
    const j=p.j,r=j.raiz,lider=p.lider;
    const d2=CTX.camera.position.distanceToSquared(r.position);
    const nivel=d2>900?1:2,mudou=nivel!==(p.nivel??2);
    p.nivel=nivel;
    /* perto: 60 Hz; longe ou atrás da câmera: intercalado */
    p.acc=(p.acc||0)+dtQ;
    if(CTX.walking&&(r.position.x-CTX.P.x)**2+(r.position.z-CTX.P.z)**2>10000)continue;
    if(!mudou&&(quadro+i)%2&&p.estado!='briga'&&p.tDano==null)continue;
    const dt=Math.min(p.acc,.15);p.acc=0;
    if(p.tDano!=null){CTX.reagirNPC(p,dt);continue}
    if(p.estado=='briga'){CTX.brigar(p,dt);continue}
    if(p.estado=='panico'||p.voltando){CTX.moverAssustado(p,dt);continue}
    /* estado */
    if(lider){p.agindo=lider.agindo;p.bx=lider.bx+p.ax;p.bz=lider.bz+p.az;p.dir=lider.dir}
    else if((p.papel=='conversa'||p.papel=='celular')&&p.vel&&(p.t-=dt)<0){
      p.agindo=!p.agindo;p.t=p.agindo?6+sorte()*6:8+sorte()*10;p.foto=sorte()<.5;
    }
    const anda=p.vel>0&&!p.agindo;
    if(anda&&!lider){
      p.bx+=p.dir*p.vel*dt;
      if(p.bx>p.max)p.dir=-1;
      if(p.bx<p.min)p.dir=1;
    }
    /* reação: olha e desvia; é só visual, não altera colisões */
    const dx=CTX.P.x-r.position.x,dz=CTX.P.z-r.position.z,dist=Math.hypot(dx,dz);
    if(Math.abs(CTX.P.y-r.position.y)<1.5&&((correndo&&dist<2.2)||(guiando&&dist<5)))p.olhar=1.2;
    p.olhar=Math.max(0,p.olhar-dt);
    let ox=0,oz=0;
    if(p.olhar&&p.papel!='sentada'){
      if(anda)oz=dz>0?-.7:.7;else{ox=-dx/(dist||1)*.6;oz=-dz/(dist||1)*.6}
    }
    const suavidade=Math.min(1,dt*5);
    p.ox+=(ox-p.ox)*suavidade;p.oz+=(oz-p.oz)*suavidade;
    r.position.x=p.bx+p.ox;r.position.z=p.bz+p.oz;
    let rumo=p.ry;
    if(anda)rumo=p.dir*Math.PI/2;
    else if(p.par||lider){const s=lider?-1:1,o=lider??p;rumo=Math.atan2(s*o.par.ax,s*o.par.az)}
    else if(p.papel=='celular')rumo=p.foto?0:Math.PI;
    const giro=rumo-r.rotation.y;
    r.rotation.y+=Math.atan2(Math.sin(giro),Math.cos(giro))*Math.min(1,dt*6);
    const corre=THREE.MathUtils.clamp((p.vel-1.8)/1.2,0,1);
    if(anda)p.fase+=p.vel*dt*(4.6-2.3*corre);
    /* pose: longe anima menos */
    if(!mudou&&(!nivel||(d2>(anda?3600:1600)&&(quadro+i)%4)))continue;
    if(nivel){
      if(p.papel=='sentada'){j.tronco.rotation.z=0;j.cabeca.rotation.y=0;respirar(j)}
      else{
        CTX.animar(j,p.fase,anda?.85+.15*corre:0,anda?corre:0);
        if(!anda)gesto(p,CTX.tempo+j.fase0);
        if(p.cao){
          const passo=anda?Math.sin(p.fase*2)*.6:0,d=j.lados.find(l=>l.s<0);
          d.ombro.rotation.set(-.4,0,-.15);d.cotovelo.rotation.x=-.3;
          p.cao.patas.forEach((q,n)=>q.rotation.x=n==0||n==3?passo:-passo);
          p.cao.rabo.rotation.z=.5*Math.sin(CTX.tempo*11+i);
        }
      }
      if(p.olhar){
        const a=Math.atan2(dx,dz)-r.rotation.y;
        j.cabeca.rotation.y=THREE.MathUtils.clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.3,1.3);
      }
    }
    CTX.gravar(p);
  }
  CTX.enviarInstancias();
}
function enviarInstancias(){
  malhas??=Object.values(instancias);
  for(let i=0;i<malhas.length;i++)if(malhas[i].userData.sujo){malhas[i].instanceMatrix.needsUpdate=true;malhas[i].userData.sujo=false}
}

for(let i=0;i<55;i++){
  const x=CTX.rnd(-57,57),z=CTX.rnd(31,37.5),c=CTX.pick(CTX.paint);
  CTX.add('cyl',0xf5f0e6,x,.8,z,.1,1.4,.1);
  for(let k=0;k<8;k++)CTX.add('gomo',k%2?0xfff4e0:c,x,1.6,z,2.2,.55,2.2,k*Math.PI/4);
  CTX.add('ball',0xfff4e0,x,1.9,z,.14,.14,.14);
  CTX.add('box',CTX.pick(CTX.paint),x+1.1,.19,z+.4,.7,.08,1.5,CTX.rnd(-.3,.3));
  const px=x-CTX.rnd(.8,1.8),pz=z+CTX.rnd(-1,1.5);
  const camisa=CTX.pick(CTX.paint),pele=CTX.pick([0x8d5a3b,0xc68a62,0x5e3b28]);
  CTX.pessoa(px,.145,pz,sorte()*6.28,um(['sentada','sentada','empe']),camisa,pele);
}
/* gente nas calçadas e no calçadão: parte fica parada, parte caminha */
const caminho=(z,a,b)=>!CTX.solids.some(o=>o.x+o.hw>a-.3&&o.x-o.hw<b+.3&&Math.abs(o.z-z)<o.hd+.3);
const PAPEIS={0:'cao',1:'cao',2:'cao',3:'corre',4:'corre',5:'corre',6:'corre',7:'corre',
  8:'conversa',10:'conversa',12:'conversa',14:'conversa',16:'celular',17:'celular',18:'celular',19:'celular',
  20:'alonga',21:'alonga',30:'conversa',32:'conversa',34:'celular',35:'celular'};
let dupla=null;
for(let i=0;i<60;i++){
  const orla=i<30,bloco=um(CTX.XB);
  let y=.25,z=25.7+sorte()*2.2,a=-55,b=55;
  if(!orla){
    const zc=um([CTX.ZB[0][0]+.4,CTX.ZB[0][1]-.3,CTX.ZB[1][0]+.4,CTX.ZB[1][1]-.3]),ba=Math.max(-56,bloco[0]+.6),bb=Math.min(56,bloco[1]-.6);
    if(caminho(zc,ba,bb)){y=.3;z=zc;a=ba;b=bb}
  }
  const lider=dupla;dupla=null;
  const papel=lider?'conversa':PAPEIS[i]??(sorte()<.65?'passeio':'parado');
  const fica=papel=='parado'||papel=='alonga',dir=sorte()<.5?-1:1;
  let x=a+sorte()*(b-a);
  /* o par anda lado a lado na orla e em fila nas calçadas estreitas */
  const ax=lider&&lider.bz<24?.95:0,az=lider&&!ax?.85:0;
  if(lider){x=lider.bx+ax;y=lider.j.raiz.position.y;z=lider.bz+az-(lider.bz>30?CTX.AV:0)}
  else if(papel=='conversa')z=z>24?Math.min(z,27):z;
  const p=CTX.pessoa(x,y,z,fica?sorte()*6.28:dir*Math.PI/2,'empe',um(CTX.paint),um(PELES),papel);
  if(!fica)Object.assign(p,{dir,min:a,max:b,vel:papel=='corre'?2.8+sorte()*.8:.8+sorte()*.6});
  if(lider){Object.assign(p,{lider,ax,az,vel:lider.vel});lider.par=p}
  else if(papel=='conversa')dupla=p;
}
}

export function npcs2(){
CTX.updateEnfermeira=updateEnfermeira;
CTX.updateCaixa=updateCaixa;
CTX.braco=braco;
CTX.updateRecepcionista=updateRecepcionista;
CTX.ground=ground;
CTX.pushOut=pushOut;

/* ===== NPC: recepcionista sentada ===== */
const RECEP={x:CTX.EMP.porta-.9,z:CTX.Q_SHOP.Z(10.7),olhar:0};
{
  const roupa=0x26324a,mats2=new Map();
  RECEP.j=CTX.montarCorpo({mulher:true,id:3,camisa:roupa,pele:0xc68a62,baixo:'calca',corBaixo:0x1d2027,tenis:true,corPe:0x17181c,cabelo:0x2a1a12,estilo:'coque',oculos:false},
    (pai,f,c,pos=[0,0,0])=>{
      if(f=='ante'||f=='braco'||f=='cotoveloJ')c=roupa;
      const base=CTX.materialDe(f),k=base.uuid+c;
      if(!mats2.has(k)){const m=base.clone();m.color.set(c);mats2.set(k,m)}
      CTX.mesh(CTX.FORMAS[f],mats2.get(k),...pos,pai).castShadow=false;
    });
  const j=RECEP.j;
  j.raiz.position.set(RECEP.x,.32,RECEP.z);j.quadril.position.y=.73;j.tronco.rotation.x=.1;
  for(const l of j.lados){l.coxa.rotation.set(-1.57,l.s*.04,0);l.joelho.rotation.x=1.57}
  CTX.scene.add(j.raiz);
  /* apoio para os pés e colisão alta (o jogador não sobe nela) */
  const apoio=CTX.matC(0x2c3038);
  CTX.mesh(new THREE.BoxGeometry(.56,.05,.28),apoio,RECEP.x,.495,CTX.Q_SHOP.Z(11.18));
  CTX.mesh(new THREE.BoxGeometry(.06,.05,.5),apoio,RECEP.x,.47,CTX.Q_SHOP.Z(10.8));
  CTX.solidoCasa(RECEP.x,CTX.Q_SHOP.Z(10.72),.46,.53,3);
}
/* ===== NPC: recepcionista do hospital, em pé ===== */
const ENF={x:44.25,z:15.72,olhar:0,pitch:0,posta:false};
{
  const jaleco=0xc3dcee,m3=new Map();
  ENF.j=CTX.montarCorpo({mulher:true,id:5,camisa:jaleco,pele:0xb67854,baixo:'calca',corBaixo:0x2c4a66,tenis:true,corPe:0xdfe3e6,cabelo:0x1d1310,estilo:'coque',oculos:false},
    (pai,f,c,pos=[0,0,0])=>{
      if(f=='ante'||f=='braco'||f=='cotoveloJ')c=jaleco;
      const base=CTX.materialDe(f),k=base.uuid+c;
      if(!m3.has(k)){const m=base.clone();m.color.set(c);m3.set(k,m)}
      CTX.mesh(CTX.FORMAS[f],m3.get(k),...pos,pai).castShadow=false;
    });
  ENF.j.raiz.position.set(ENF.x,.318,ENF.z);CTX.scene.add(ENF.j.raiz);
  CTX.solidoCasa(ENF.x,ENF.z,.28,.24,2.1);
}
function updateEnfermeira(dt){
  const j=ENF.j,k=CTX.luzes.ambiente/100;
  CTX.HOSP.mat.emissiveIntensity=.32+.18*k;CTX.HOSP.piso.emissiveIntensity=.18+.14*k;
  j.raiz.visible=Math.hypot(CTX.camera.position.x-ENF.x,CTX.camera.position.z-ENF.z)<40;
  const dx=CTX.P.x-ENF.x,dz=CTX.P.z-ENF.z,d=Math.hypot(dx,dz),perto=CTX.walking&&!CTX.carro&&d<13;
  if(ENF.posta&&(!perto||!j.raiz.visible))return;
  const t=performance.now()/1000,r=Math.sin(t*1.65),peso=Math.sin(t*.43)+Math.sin(t*.17)*.4;
  const porta=Math.sin(t*.23)+Math.sin(t*.09)*.5>.35,ve=perto&&d<4.5;
  const alvo=ve?THREE.MathUtils.clamp(Math.atan2(dx,dz),-1.2,1.2):porta?-.9:-.45;
  const q=Math.min(1,dt*2.4);
  ENF.olhar+=(alvo-ENF.olhar)*q;ENF.pitch+=((ve||porta?-.02:.3)-ENF.pitch)*q;
  j.quadril.position.x=peso*.016;j.quadril.rotation.z=peso*.022;
  for(const l of j.lados){l.coxa.rotation.z=-peso*.022;l.joelho.rotation.x=Math.max(0,peso*l.s)*.05}
  j.tronco.position.y=r*.005;j.tronco.rotation.set(.07+r*.01,ENF.olhar*.14,-peso*.018);
  j.cabeca.rotation.set(ENF.pitch+Math.sin(t*.71)*.022,ENF.olhar*.75,Math.sin(t*.47)*.03);
  j.raiz.updateMatrixWorld(true);
  const tecla=Math.max(0,Math.sin(t*.61))**5,ajeita=Math.max(0,Math.sin(t*.29+2))**8;
  for(const l of j.lados)CTX.braco(j,l,
    ENF.x+l.s*(.2-(l.s<0?0:ajeita*.1))+(l.s<0?Math.sin(t*3.1)*.025*tecla:0),
    1.47+(l.s<0?tecla*Math.abs(Math.sin(t*10))*.022:ajeita*.2),
    16.22+(l.s<0?tecla*.035:-ajeita*.06));
  ENF.posta=true;
}
/* ===== NPC: operador de caixa sentado ===== */
const OPER={x:44.45,z:1,olhar:0,posta:false};
{
  const camisa=0x2f855a,m4=new Map();
  OPER.j=CTX.montarCorpo({mulher:false,id:2,camisa,pele:0x9a6444,baixo:'calca',corBaixo:0x24262c,tenis:true,corPe:0x17181c,cabelo:0x15100d,estilo:'raspado',oculos:false},
    (pai,f,c,pos=[0,0,0])=>{
      const base=CTX.materialDe(f),k=base.uuid+c;
      if(!m4.has(k)){const m=base.clone();m.color.set(c);m4.set(k,m)}
      CTX.mesh(CTX.FORMAS[f],m4.get(k),...pos,pai).castShadow=false;
    });
  const j=OPER.j;
  j.raiz.position.set(OPER.x,.32,OPER.z);j.raiz.rotation.y=-Math.PI/2;j.quadril.position.y=.73;
  for(const l of j.lados){l.coxa.rotation.set(-1.57,l.s*.05,0);l.joelho.rotation.x=1.57}
  CTX.scene.add(j.raiz);CTX.solidoCasa(44.6,1,.4,.4,2);
}
function updateCaixa(dt){
  const j=OPER.j,dx=CTX.P.x-OPER.x,dz=CTX.P.z-OPER.z,d=Math.hypot(dx,dz),perto=CTX.walking&&!CTX.carro&&d<12;
  j.raiz.visible=Math.hypot(CTX.camera.position.x-OPER.x,CTX.camera.position.z-OPER.z)<40;
  if(OPER.posta&&(!perto||!j.raiz.visible))return;
  const t=performance.now()/1000,r=Math.sin(t*1.55);
  const a=Math.atan2(dx,dz)+Math.PI/2,alvo=perto&&d<4.5?THREE.MathUtils.clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.2,1.2):Math.sin(t*.31)*.55+Math.sin(t*.13)*.2;
  OPER.olhar+=(alvo-OPER.olhar)*Math.min(1,dt*2.3);
  j.tronco.position.y=r*.005;j.tronco.rotation.set(.09+r*.01,OPER.olhar*.12,Math.sin(t*.37)*.015);
  j.cabeca.rotation.set(.03+Math.sin(t*.67)*.03,OPER.olhar*.82,Math.sin(t*.49)*.025);
  j.raiz.updateMatrixWorld(true);
  const passa=Math.max(0,Math.sin(t*.55))**5,tecla=Math.max(0,Math.sin(t*.55+Math.PI))**5;
  for(const l of j.lados)CTX.braco(j,l,
    43.9-(l.s<0?tecla*.04:passa*.08),
    1.41+(l.s<0?tecla*Math.abs(Math.sin(t*10))*.022:passa*.07),
    OPER.z+l.s*.2+(l.s<0?0:-passa*.18));
  OPER.posta=true;
}
;CTX.ik={alvo:new THREE.Vector3(),dir:new THREE.Vector3(),polo:new THREE.Vector3(),u:new THREE.Vector3(),f:new THREE.Vector3(),q:new THREE.Quaternion(),baixo:new THREE.Vector3(0,-1,0)};
/* leva a mão até um ponto do mundo (ombro + cotovelo) */
function braco(j,l,x,y,z){
  const A=.29,B=.31,t=j.tronco.worldToLocal(CTX.ik.alvo.set(x,y,z)).sub(l.ombro.position);
  const d=Math.min(t.length(),A+B-.002),a=Math.acos(THREE.MathUtils.clamp((A*A+d*d-B*B)/(2*A*d),-1,1));
  CTX.ik.dir.copy(t).normalize();CTX.ik.polo.set(l.s*.55,-1,-.15);
  CTX.ik.polo.addScaledVector(CTX.ik.dir,-CTX.ik.polo.dot(CTX.ik.dir)).normalize();
  CTX.ik.u.copy(CTX.ik.dir).multiplyScalar(Math.cos(a)).addScaledVector(CTX.ik.polo,Math.sin(a));
  l.ombro.quaternion.setFromUnitVectors(CTX.ik.baixo,CTX.ik.u);
  CTX.ik.f.copy(CTX.ik.dir).multiplyScalar(d).addScaledVector(CTX.ik.u,-A).normalize().applyQuaternion(CTX.ik.q.copy(l.ombro.quaternion).invert());
  l.cotovelo.quaternion.setFromUnitVectors(CTX.ik.baixo,CTX.ik.f);
}
let recepPosta=false;
function updateRecepcionista(dt){
  const j=RECEP.j;
  j.raiz.visible=Math.hypot(CTX.camera.position.x-RECEP.x,CTX.camera.position.z-RECEP.z)<45;
  const perto=CTX.walking&&!CTX.carro&&CTX.P.y>-1&&CTX.P.x>CTX.EMP.x0-6&&CTX.P.x<CTX.EMP.x1+6&&CTX.P.z>CTX.EMP.z0-6&&CTX.P.z<CTX.EMP.z1+10;
  if(recepPosta&&(!perto||!j.raiz.visible))return;
  const t=performance.now()/1000,r=Math.sin(t*1.7),dx=CTX.P.x-RECEP.x,dz=CTX.P.z-RECEP.z;
  const ve=perto&&Math.hypot(dx,dz)<5&&dz>-.5;
  const alvo=ve?THREE.MathUtils.clamp(Math.atan2(dx,dz),-1.1,1.1):Math.sin(t*.33)*.5+Math.sin(t*.13)*.15;
  RECEP.olhar=THREE.MathUtils.lerp(RECEP.olhar,alvo,Math.min(1,dt*2.5));
  j.tronco.position.y=r*.005;j.tronco.rotation.set(.1+r*.01,RECEP.olhar*.1,Math.sin(t*.4)*.012);
  j.cabeca.rotation.set(-.06+Math.sin(t*.7)*.025,RECEP.olhar*.9,Math.sin(t*.5)*.025);
  j.raiz.updateMatrixWorld(true);
  /* a cada ~9 s a mão direita (lado -x) digita; a outra ajeita de leve */
  const tecla=Math.max(0,Math.sin(t*.7))**6;
  for(const l of j.lados)CTX.braco(j,l,
    RECEP.x+l.s*.19+Math.sin(t*.6+l.s)*.012,
    1.508+(l.s<0?tecla*Math.abs(Math.sin(t*11))*.022:Math.max(0,Math.sin(t*.27))**8*.05),
    CTX.Q_SHOP.Z(11.29)+(l.s<0?tecla*.045:0));
  recepPosta=true;
}

const SPAWN={x:CTX.Q_CASA.X(17.7),y:CTX.CASA.piso,z:CTX.Q_CASA.Z(12)};
;CTX.P={x:SPAWN.x,y:SPAWN.y,z:SPAWN.z,vy:0,air:false,walk:0};
;CTX.walking=false;CTX.yaw=Math.PI;CTX.pitch=.1;CTX.camZoomDist=3;
;CTX.ZMIN=1.6;CTX.ZMAX=5.5;CTX.MARG=.25;CTX.dest=new THREE.Vector3();
;CTX.saved=new THREE.Vector3();
function ground(x,z,y){
  const fundo=CTX.chaoSub(x,z,y);
  if(fundo!==null)return fundo;
  if(CTX.noMirante(x,z)||CTX.noPlato(x,z,y))return CTX.MIR_Y;
  if(z<-11){
    if(CTX.ladeiraPerto(x,z).d<3.2)return CTX.H(x,z)+.12;
    const onStair=CTX.stairs.some(([f,ini])=>z>ini-.3&&Math.abs(x-f(z))<.95);
    return CTX.H(x,z)+(onStair?.35:0);
  }
  if(z>=37)return .15;
  if(z>=32.8)return .25;
  if(CTX.naEmpresa(x,z))return .32;
  if(x>=CTX.XB[1][0]&&x<=CTX.XB[3][1]&&z>=CTX.ZB[0][0]&&z<=CTX.ZB[1][1])return .3;
  if(x>=CTX.CASA.x0&&x<=CTX.CASA.x1&&z>=CTX.CASA.z0){
    if(z<=CTX.CASA.varanda)return CTX.CASA.piso;
    if(z<=CTX.CASA.varanda+.3)return .325;
  }
  const sobe=CTX.rampa(x,z);
  if(sobe!==null)return sobe;
  const block=CTX.ZB.some(([c,d])=>z>=c&&z<=d)&&CTX.XB.some(([a,b])=>x>=a&&x<=b);
  return block?.3:0;
}
/* empurra o boneco para fora de um retângulo girado */
function pushOut(x,z,hw,hd,c,s){
  const R=.34,dx=CTX.P.x-x,dz=CTX.P.z-z;
  let lx=dx*c-dz*s,lz=dx*s+dz*c;
  const ox=hw+R-Math.abs(lx),oz=hd+R-Math.abs(lz);
  if(ox<=0||oz<=0)return;
  if(ox<oz)lx+=Math.sign(lx||1)*ox;else lz+=Math.sign(lz||1)*oz;
  CTX.P.x=x+lx*c+lz*s;CTX.P.z=z-lx*s+lz*c;
}

;CTX.keys={};CTX.$=id=>document.getElementById(id);
;CTX.joy=CTX.$('joy');CTX.knob=CTX.joy.firstChild;CTX.jumpBtn=CTX.$('pular');CTX.modeBtn=CTX.$('modo');
;CTX.touch=matchMedia('(pointer:coarse)').matches;CTX.jx=0;CTX.jy=0;CTX.jumpReq=false;CTX.joyId=null;
addEventListener('keydown',e=>{
  if(!CTX.walking)return;
  if(e.code=='Space'||e.code=='Enter'||e.code.startsWith('Arrow'))e.preventDefault();
  if(!e.repeat){
    if(e.code=='KeyF'||e.code=='Enter'||(e.code=='KeyE'&&!CTX.carro))CTX.alternarCarro();
    else if(CTX.carro){const a={KeyE:'sd',KeyQ:'se',KeyL:'farol',KeyX:'alerta'}[e.code];if(a)CTX.acaoVeiculo(a)}
    else if(e.code=='Space')CTX.jumpReq=true;
  }
  CTX.keys[e.code]=true;
});
addEventListener('keyup',e=>CTX.keys[e.code]=false);
addEventListener('blur',()=>{for(const k in CTX.keys)CTX.keys[k]=false});
;CTX.freio=false;
for(const b of[CTX.jumpBtn,CTX.$('soco'),CTX.$('entrar')]){
  b.addEventListener('pointerdown',()=>{b.classList.add('on');try{navigator.vibrate?.(12)}catch{}});
  for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>b.classList.remove('on'));
}
CTX.joy.addEventListener('lostpointercapture',()=>CTX.endJoy());
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){CTX.endJoy();CTX.drags.clear();CTX.freio=false;CTX.jumpReq=false;for(const k in CTX.keys)CTX.keys[k]=false;CTX.som?.suspend()}
  else CTX.som?.resume();
});
;CTX.puloAte=0;
}

export function npcs3(){
CTX.afastar=afastar;
CTX.guardarRotina=guardarRotina;
CTX.soltarDupla=soltarDupla;
CTX.assustar=assustar;
CTX.moverAssustado=moverAssustado;
CTX.atropelar=atropelar;
CTX.updateAtropelo=updateAtropelo;

/* ===== MÓDULO: atropelamento (arremesso, queda, KO e líquido) ===== */
const CONFIG_ATROPELO={
  enabled:true,
  velMin:3.5,      /* m/s: abaixo disso o carro não derruba */
  forca:.6,        /* multiplica o arremesso horizontal */
  elevacao:.7,     /* multiplica a subida */
  corLiquido:0x8b0a14,
  maxGotas:120,
  maxManchas:80
};
const RAIO_PANICO=18;
;CTX.CONFIG_PANICO={
  raio:RAIO_PANICO,             /* quem está a até essa distância do atropelamento foge */
  tempoMin:6,tempoMax:10,
  caidoMin:18,caidoMax:25,          /* segundos no chão */
  velForte:12,caidoForteMin:30,caidoForteMax:36,
  distLevantar:25,dotVisto:.2,      /* não levanta perto do jogador nem à vista */
  levantar:true,         /* false: fica KO para sempre, como antes */
  sustoVel:10,sustoRaio:4.5,sustoTempo:5,
  corrida:2.7            /* m/s (cerca de 2,2x a caminhada) */
};
const N_GOTAS=Math.max(1,CONFIG_ATROPELO.maxGotas),N_MANCHAS=Math.max(1,CONFIG_ATROPELO.maxManchas);
const gotasSangue=CTX.piscina(new THREE.IcosahedronGeometry(.055,0),CTX.mat(CONFIG_ATROPELO.corLiquido,{roughness:.35}),N_GOTAS);
const geoMancha=new THREE.CircleGeometry(1,18).rotateX(-Math.PI/2);
{const q=geoMancha.attributes.position; /* borda irregular */
for(let i=1;i<q.count;i++){const a=Math.atan2(q.getZ(i),q.getX(i)),k=1+.22*Math.sin(a*3)+.14*Math.sin(a*5+2);q.setXYZ(i,q.getX(i)*k,0,q.getZ(i)*k)}}
const manchasSangue=CTX.piscina(geoMancha,CTX.mat(CONFIG_ATROPELO.corLiquido,{roughness:.3,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),N_MANCHAS);
gotasSangue.castShadow=manchasSangue.castShadow=false;
const gotas=Array.from({length:N_GOTAS},()=>({viva:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:1}));
const manchas=Array.from({length:N_MANCHAS},()=>({x:0,y:0,z:0,r:0,alvo:0,giro:0}));
let nGota=0,nMancha=0,nCaidaGota=0;
const caidos=[],cima=new THREE.Vector3();
for(const p of CTX.pedestres){
  Object.assign(p,{estado:'normal',panicoTimer:0,caidoTimer:0,velX:0,velZ:0,voltando:false,imuneAte:0,desvioT:0,sombra:{x:0,y:0,z:0}});
  if(p.cao)p.cao.solto=new THREE.Group(); /* onde o cão fica se o dono cair */
}

function porMancha(i){
  const m=manchas[i];
  CTX.molde.position.set(m.x,m.y,m.z);CTX.molde.rotation.set(0,m.giro,0);CTX.molde.scale.set(m.r,1,m.r);CTX.molde.updateMatrix();
  manchasSangue.setMatrixAt(i,CTX.molde.matrix);manchasSangue.instanceMatrix.needsUpdate=true;
}
/* raio inicial r, crescendo até "alvo" */
function carimbar(x,z,r,alvo=r){
  const i=nMancha++%N_MANCHAS;
  Object.assign(manchas[i],{x,y:CTX.ground(x,z)+.045+(i%5)*.001,z,r,alvo,giro:CTX.R01()*6.28});
  porMancha(i);
}
function jorrar(x,y,z,vx,vz,n,abre){
  for(let i=0;i<n;i++){
    const g=gotas[nGota++%N_GOTAS],k=.2+CTX.R01()*.7;
    g.viva=true;g.x=x;g.y=y;g.z=z;g.s=.5+CTX.R01();
    g.vx=vx*k+(CTX.R01()-.5)*abre;g.vz=vz*k+(CTX.R01()-.5)*abre;g.vy=.8+CTX.R01()*abre;
  }
}
/* ===== pânico localizado ===== */
;CTX.SAIDA={x:0,z:0,bateu:false};
/* mesma ideia do pushOut, para qualquer NPC: devolve em SAIDA um ponto fora das paredes */
function afastar(x,z){
  CTX.SAIDA.bateu=false;
  for(const o of CTX.perto(x,z)){
    if(CTX.ignorado(o)||o.sub===1||o.base)continue;
    const dx=x-o.x,dz=z-o.z;
    let lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;
    const ox=o.hw+.3-Math.abs(lx),oz=o.hd+.3-Math.abs(lz);
    if(ox<=0||oz<=0)continue;
    if(ox<oz)lx+=Math.sign(lx||1)*ox;else lz+=Math.sign(lz||1)*oz;
    x=o.x+lx*o.c+lz*o.s;z=o.z-lx*o.s+lz*o.c;CTX.SAIDA.bateu=true;
  }
  CTX.SAIDA.x=x;CTX.SAIDA.z=z;
}
/* sorteio em "baralho": 40% sprint, 25% encolhido, 20% recuo, 15% braços */
const BARALHO=[];
for(const [tipo,n] of [['sprint_fuga',8],['encolhido',5],['recuo_olhando',4],['bracos_cima',3]])for(let i=0;i<n;i++)BARALHO.push(tipo);
let carta=BARALHO.length;
function sortearPanico(){
  if(carta>=BARALHO.length){
    for(let i=BARALHO.length-1;i>0;i--){const k=Math.floor(CTX.R01()*(i+1)),t=BARALHO[i];BARALHO[i]=BARALHO[k];BARALHO[k]=t}
    carta=0;
  }
  return BARALHO[carta++];
}
const DIR_CAM=new THREE.Vector3(),DIR_NPC=new THREE.Vector3();
/* longe do jogador E fora do olhar da câmera (DIR_CAM é atualizado por updateAtropelo) */
function foraDeVista(p){
  const j=CTX.carro?CTX.carro.g.position:CTX.walking?CTX.P:CTX.camera.position,d=CTX.CONFIG_PANICO.distLevantar;
  if((p.cx-j.x)**2+(p.cz-j.z)**2<d*d)return false;
  DIR_NPC.set(p.cx,p.cy,p.cz).sub(CTX.camera.position).normalize();
  return DIR_NPC.dot(DIR_CAM)<=CTX.CONFIG_PANICO.dotVisto;
}
/* lembra onde o NPC estava, para voltar depois */
function guardarRotina(p){
  if(p.estado!='normal'||p.voltando)return;
  p.casaX=p.bx;p.casaZ=p.bz;p.casaY=p.j.raiz.position.y;p.sentado=p.papel=='sentada';
}
function soltarDupla(p){
  const o=p.par||p.lider;
  if(o)o.par=o.lider=null;
  p.par=p.lider=null;
}
function assustar(p,tempo,x,z){
  if(p.atropelado)return;
  if(p.estado=='panico'){p.panicoTimer=Math.max(p.panicoTimer,tempo);return}
  CTX.guardarRotina(p);CTX.soltarDupla(p);
  p.bx=p.j.raiz.position.x;p.bz=p.j.raiz.position.z;p.ox=p.oz=0;
  p.estado='panico';p.voltando=false;p.medoX=x;p.medoZ=z;p.desvioT=0;
  const tipo=p.tipoPanico=sortearPanico();
  p.reacaoDelay=.05+CTX.R01()*.3;
  p.paraT=tipo=='encolhido'?3+CTX.R01()*2:0;p.recuoT=.8;
  p.lado=CTX.R01()<.5?-1:1; /* ombro por onde olha para trás */
  p.panicoTimer=Math.max(tempo,p.paraT+3);
  p.fuga=CTX.CONFIG_PANICO.corrida*(.9+CTX.R01()*.2)*(tipo=='sprint_fuga'?1.35:tipo=='recuo_olhando'?.8:1);
}
function alertar(x,z){
  const r2=CTX.CONFIG_PANICO.raio*CTX.CONFIG_PANICO.raio;
  for(let i=0;i<CTX.pedestres.length;i++){
    const p=CTX.pedestres[i];
    if(p.estado!='normal')continue;
    const q=p.j.raiz.position,dx=q.x-x,dz=q.z-z;
    if(dx*dx+dz*dz<=r2)CTX.assustar(p,CTX.CONFIG_PANICO.tempoMin+CTX.R01()*(CTX.CONFIG_PANICO.tempoMax-CTX.CONFIG_PANICO.tempoMin),x,z);
  }
}
/* chamado por updatePedestres para quem está fugindo ou voltando à rotina */
function moverAssustado(p,dt){
  const j=p.j,r=j.raiz,foge=p.estado=='panico';
  let dx,dz,d,vel;
  if(foge&&p.reacaoDelay>0){ /* ainda não percebeu: mantém a pose */
    if((p.reacaoDelay-=dt)>0)return;
    for(const l of j.lados)l.coxa.rotation.set(0,0,0);
  }
  if(foge){
    const c=CTX.carro?CTX.carro.g.position:null;
    dx=p.bx-(c?c.x:p.medoX);dz=p.bz-(c?c.z:p.medoZ);d=Math.hypot(dx,dz);
    p.panicoTimer-=dt;
    if(p.panicoTimer<=0){
      if(c&&d<CTX.CONFIG_PANICO.distLevantar)p.panicoTimer=1; /* carro ainda perto: continua fugindo */
      else{p.estado='normal';p.voltando=true;p.tempoVolta=0;p.desvioT=0;return}
    }
    vel=p.fuga;
  }else{
    dx=p.casaX-p.bx;dz=p.casaZ-p.bz;d=Math.hypot(dx,dz);
    p.tempoVolta+=dt;vel=1.1;
    if(d<.25||p.tempoVolta>60){
      p.voltando=false;
      if(d<.25){p.bx=p.casaX;p.bz=p.casaZ;r.position.set(p.bx,p.casaY,p.bz);if(p.sentado)CTX.sentar(j,p.fase%2<1);else CTX.animar(j,p.fase,0,0)}
      else{p.papel='parado';p.vel=0;p.ry=r.rotation.y;CTX.animar(j,p.fase,0,0)} /* não achou o caminho: fica por aqui */
      CTX.gravar(p);return;
    }
  }
  let ux=d>.01?dx/d:1,uz=d>.01?dz/d:0;
  if(p.desvioT>0){ /* contorna a parede */
    p.desvioT-=dt;
    const c=Math.cos(p.desvio),s=Math.sin(p.desvio),x=ux*c-uz*s;
    uz=ux*s+uz*c;ux=x;
  }
  const parado=foge&&p.paraT>0;
  if(parado){ /* encolhido: 1 a 2 passos para trás e depois trava */
    p.paraT-=dt;p.recuoT-=dt;
    vel=p.recuoT>0?.8:0;
  }
  const passo=vel*dt;
  CTX.afastar(THREE.MathUtils.clamp(p.bx+ux*passo,-58,58),THREE.MathUtils.clamp(p.bz+uz*passo,-10.5,47.5));
  if(passo>0&&p.desvioT<=0&&Math.hypot(CTX.SAIDA.x-p.bx,CTX.SAIDA.z-p.bz)<passo*.5){p.desvio=CTX.R01()<.5?-1.6:1.6;p.desvioT=.8}
  p.bx=CTX.SAIDA.x;p.bz=CTX.SAIDA.z;
  r.position.set(p.bx,r.position.y+(CTX.ground(p.bx,p.bz)-r.position.y)*Math.min(1,dt*12),p.bz);
  const giro=Math.atan2(parado?-ux:ux,parado?-uz:uz)-r.rotation.y; /* parado: encara o perigo */
  r.rotation.y+=Math.atan2(Math.sin(giro),Math.cos(giro))*Math.min(1,dt*10);
  p.fase+=vel*dt*(parado?5:foge?(p.tipoPanico=='sprint_fuga'?3:3.4):4.6);
  if(!foge)CTX.animar(j,p.fase,.85,0);
  else if(parado)poseEncolhido(p,vel>0);
  else if(p.tipoPanico=='bracos_cima'){ /* braços para o alto, agitados */
    CTX.animar(j,p.fase,1,1);
    for(const l of j.lados){
      const onda=Math.sin(p.fase*1.3+(l.s>0?Math.PI:0));
      l.ombro.rotation.set(-2.4+onda*.8,0,l.s*(.45+onda*.25));l.cotovelo.rotation.x=-.5-onda*.4;
    }
    j.tronco.rotation.x=.34;j.cabeca.rotation.x=-.25;
  }else if(p.tipoPanico=='recuo_olhando'){
    CTX.animar(j,p.fase,.85,.5);
    let a=Math.atan2(-dx,-dz)-r.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));
    if(Math.abs(a)>2.5)a=p.lado*Math.abs(a); /* não fica trocando de ombro */
    j.tronco.rotation.y=Math.sign(a)*Math.min(.4,Math.abs(a));
    j.cabeca.rotation.set(0,THREE.MathUtils.clamp(a-j.tronco.rotation.y,-1.25,1.25),0);
    for(const l of j.lados)if(l.s==p.lado){l.ombro.rotation.set(-.35,-l.s*.8,l.s*.08);l.cotovelo.rotation.x=-1.8}
  }else{ /* corrida atlética (também o encolhido, ao fugir) */
    CTX.animar(j,p.fase,1,1);
    for(const l of j.lados){
      const sn=Math.sin(p.fase+(l.s>0?Math.PI:0));
      l.ombro.rotation.set(sn*1.1,0,l.s*.12);l.cotovelo.rotation.x=-1.5-Math.max(0,-sn)*.3;
    }
    j.tronco.rotation.x=.42;j.cabeca.rotation.x=-.28;
  }
  if(p.cao){
    const a=Math.sin(p.fase*2)*.8;
    p.cao.patas.forEach((q,n)=>q.rotation.x=n==0||n==3?a:-a);
  }
  CTX.gravar(p);
}
/* agachado de leve, mãos protegendo a cabeça */
function poseEncolhido(p,andando){
  const j=p.j,treme=Math.sin(CTX.tempo*14+p.fase)*.04;
  CTX.animar(j,p.fase,andando?.35:0,0);
  j.quadril.position.y=.8;
  for(const l of j.lados){
    const passo=andando?Math.sin(p.fase+(l.s>0?Math.PI:0))*.25:0;
    l.coxa.rotation.x=-.55+passo;l.joelho.rotation.x=1.05;l.pe.rotation.x=-.5-passo;
    l.ombro.rotation.set(-1.1+treme,0,-l.s*.1);l.cotovelo.rotation.x=-2.2;
  }
  j.tronco.rotation.set(.38,0,0);j.cabeca.rotation.set(-.15+treme,0,0);
}
function atropelar(p,wx,wz,vel,lado,fx,fz,soco){
  p.semSangue=!!soco;p.tDano=p.golpe=null;
  const r=p.j.raiz,k=r.scale.y,forte=CTX.step(3,12,vel),h=(.8+.3*forte)*CONFIG_ATROPELO.forca;
  CTX.guardarRotina(p);CTX.soltarDupla(p);
  if(p.cao){ /* o cão fica onde está; a guia some */
    const {c,guia,solto}=p.cao;
    solto.position.copy(r.position);solto.rotation.set(0,r.rotation.y,0);solto.scale.copy(r.scale);
    solto.add(c);solto.updateMatrixWorld(true);guia.scale.setScalar(0);
  }
  r.rotation.order='YXZ';
  /* quem está sentado já começa inclinado e baixo, sem saltar para a pose em pé */
  const sentado=p.j.quadril.position.y<.5;
  if(sentado){r.rotation.x=-1.1;p.j.quadril.position.y=.91;p.j.tronco.rotation.set(0,0,0);p.j.cabeca.rotation.set(0,0,0);
    for(const l of p.j.lados)l.coxa.rotation.set(0,0,0)}
  p.atropelado=true;p.morto=!CTX.CONFIG_PANICO.levantar;p.estado='caido';p.voltando=false;
  {const C=CTX.CONFIG_PANICO,f=vel>C.velForte,min=f?C.caidoForteMin:C.caidoMin,max=f?C.caidoForteMax:C.caidoMax;
    p.caidoTimer=min+CTX.R01()*(max-min);}p.tempoQueda=0;p.olhar=0;p.queda='ar';p.quiques=0;
  p.cx=r.position.x;p.cy=r.position.y+(sentado?.55:.91)*k;p.cz=r.position.z;
  p.velX=wx*h-fz*lado*vel*.3;p.velZ=wz*h+fx*lado*vel*.3;p.vy=(1+4*forte)*CONFIG_ATROPELO.elevacao;
  p.giroX=-(3.5+6*forte);p.giroZ=lado*forte*6;
  p.yawAlvo=Math.atan2(-wx,-wz); /* de frente para o carro: cai de costas */
  p.sombra.x=p.cx;p.sombra.y=r.position.y;p.sombra.z=p.cz;
  p.bx=p.cx;p.bz=p.cz;
  caidos.push(p);
  if(soco)return;
  carimbar(p.cx,p.cz,.12+.1*forte);
  jorrar(p.cx,p.cy+.2,p.cz,wx,wz,Math.round(12+30*forte),2.5+2*forte);
  /* o carro sente o baque */
  CTX.V.v*=.96-.04*forte;CTX.V.sv-=.2+.3*forte;CTX.V.arfV-=.3*forte*Math.sign(CTX.V.v||1);
  alertar(p.cx,p.cz);
}
/* corpo no ar não atravessa parede nem sai do mapa */
function barrar(p){
  for(const o of CTX.perto(p.cx,p.cz)){
    if(CTX.ignorado(o)||o.sub===1||o.base)continue;
    const dx=p.cx-o.x,dz=p.cz-o.z;
    let lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;
    const ox=o.hw+.3-Math.abs(lx),oz=o.hd+.3-Math.abs(lz);
    if(ox<=0||oz<=0)continue;
    if(ox<oz)lx+=Math.sign(lx||1)*ox;else lz+=Math.sign(lz||1)*oz;
    p.cx=o.x+lx*o.c+lz*o.s;p.cz=o.z-lx*o.s+lz*o.c;
    p.velX*=-.25;p.velZ*=-.25;
  }
  p.cx=THREE.MathUtils.clamp(p.cx,-58,58);p.cz=THREE.MathUtils.clamp(p.cz,-55,49);
}
function posicionar(p){
  const r=p.j.raiz,h=.91*r.scale.y;
  cima.set(0,1,0).applyQuaternion(r.quaternion);
  r.position.set(p.cx-cima.x*h,p.cy-cima.y*h,p.cz-cima.z*h);
  p.bx=p.cx;p.bz=p.cz;
  p.sombra.x=p.cx;p.sombra.z=p.cz;p.sombra.y=CTX.ground(p.cx,p.cz);
}
function esparramar(p){
  const j=p.j;
  j.quadril.position.y=.91;j.tronco.position.y=0;j.tronco.rotation.set(0,0,0);
  j.cabeca.rotation.set(0,(CTX.R01()-.5)*1.6,0);
  for(const l of j.lados){
    l.ombro.rotation.set(0,0,l.s*(.5+CTX.R01()*1.6));l.cotovelo.rotation.x=-CTX.R01()*.9;
    l.coxa.rotation.set(0,0,l.s*(.08+CTX.R01()*.3));l.joelho.rotation.x=CTX.R01()*.6;l.pe.rotation.x=.3;
  }
}
function cair(p,dt){
  const r=p.j.raiz,k=r.scale.y;
  p.tempoQueda+=dt;
  if(p.queda=='ar'){
    p.vy-=18*dt;p.cy+=p.vy*dt;
    r.rotation.x+=p.giroX*dt;r.rotation.z+=p.giroZ*dt;
    const d=p.yawAlvo-r.rotation.y;r.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*10);
    const onda=Math.sin(p.tempoQueda*16);
    for(const l of p.j.lados){
      l.ombro.rotation.set(onda*l.s*.7,0,l.s*(1.5+onda*.5));l.cotovelo.rotation.x=-.6;
      l.coxa.rotation.x=-.4+onda*l.s*.5;l.joelho.rotation.x=.9;
    }
  }
  p.cx+=p.velX*dt;p.cz+=p.velZ*dt;
  barrar(p);
  const g=CTX.ground(p.cx,p.cz),altura=(.16+.75*Math.abs(Math.cos(r.rotation.x)*Math.cos(r.rotation.z)))*k;
  if(p.queda=='ar'){
    if(p.vy<0&&p.cy-altura<=g){
      p.cy=g+altura;
      if(!p.semSangue)carimbar(p.cx,p.cz,.18),jorrar(p.cx,g+.15,p.cz,p.velX,p.velZ,6,2);
      if(p.vy<-3.5&&p.quiques<1){p.quiques++;p.vy*=-.28;p.velX*=.55;p.velZ*=.55;p.giroX*=.4;p.giroZ*=.3}
      else{p.queda='chao';p.deitado=-Math.PI/2+Math.PI*Math.floor((r.rotation.x+Math.PI/2)/Math.PI+.35);esparramar(p)}
    }
  }else{
    const atrito=Math.exp(-6*dt),s=Math.min(1,dt*10);
    p.velX*=atrito;p.velZ*=atrito;
    r.rotation.x+=(p.deitado-r.rotation.x)*s;
    r.rotation.z-=Math.atan2(Math.sin(r.rotation.z),Math.cos(r.rotation.z))*s;
    p.cy=g+altura;
    if(Math.hypot(p.velX,p.velZ)<.15&&Math.abs(p.deitado-r.rotation.x)<.02){
      p.queda='ko';r.rotation.x=p.deitado;r.rotation.z=0;p.cy=g+.16*k;
      posicionar(p);
      cima.set(0,1,0).applyQuaternion(r.quaternion);
      if(!p.semSangue)carimbar(p.cx+cima.x*.45,p.cz+cima.z*.45,.12,.55); /* poça que cresce */
      return;
    }
  }
  posicionar(p);
}
function detectarAtropelo(){
  if(!CTX.carro)return;
  const vel=Math.hypot(CTX.V.v,CTX.V.l);
  if(vel<=CONFIG_ATROPELO.velMin)return;
  if(CTX.carro.g.position.y<-1)return; /* no subsolo não atinge quem está na rua */
  const c=CTX.carro.g.position,[fx,fz]=CTX.frente(CTX.V.a),wx=fx*CTX.V.v-fz*CTX.V.l,wz=fz*CTX.V.v+fx*CTX.V.l;
  const susto=vel>CTX.CONFIG_PANICO.sustoVel,r2=CTX.CONFIG_PANICO.sustoRaio*CTX.CONFIG_PANICO.sustoRaio;
  for(let i=0;i<CTX.pedestres.length;i++){
    const p=CTX.pedestres[i];
    if(p.atropelado)continue;
    const q=p.j.raiz.position,dx=q.x-c.x,dz=q.z-c.z,d2=dx*dx+dz*dz;
    if(d2>r2||Math.abs(q.y-c.y)>1.2)continue;
    const frenteRel=dx*fx+dz*fz,lado=-dx*fz+dz*fx;
    const acertou=Math.abs(frenteRel)<=1.35&&Math.abs(lado)<=.85&&dx*wx+dz*wz>=-.3*vel;
    if(acertou&&CTX.tempo>p.imuneAte)CTX.atropelar(p,wx,wz,vel,lado,fx,fz);
    else if(susto)CTX.assustar(p,CTX.CONFIG_PANICO.sustoTempo,c.x,c.z);
  }
}
/* o cão solto corre de volta para o dono */
function chamarCao(p,dt){
  const s=p.cao.solto,dx=p.cx-s.position.x,dz=p.cz-s.position.z,d=Math.hypot(dx,dz),k=Math.min(1,6*dt/(d||1));
  if(d<.01&&Math.abs(p.j.raiz.rotation.y-s.rotation.y)<.02)return false;
  s.position.x+=dx*k;s.position.z+=dz*k;s.position.y=CTX.ground(s.position.x,s.position.z);
  const giro=p.j.raiz.rotation.y-s.rotation.y;
  s.rotation.y+=Math.atan2(Math.sin(giro),Math.cos(giro))*Math.min(1,dt*6);
  s.updateMatrixWorld(true);return true;
}
/* levanta do chão; devolve true quando já está de pé */
function erguer(p,dt){
  const j=p.j,r=j.raiz,emPe=Math.PI*2*Math.round(p.deitado/(Math.PI*2));
  p.tLev=Math.min(1,p.tLev+dt/.7);
  const s=CTX.step(0,1,p.tLev),f=Math.exp(-5*dt),g=CTX.ground(p.cx,p.cz);
  r.rotation.x=p.deitado+(emPe-p.deitado)*s;r.rotation.z=0;
  p.cy=g+(.16+.75*s)*r.scale.y;
  for(const l of j.lados){
    l.ombro.rotation.x*=f;l.ombro.rotation.z*=f;l.coxa.rotation.z*=f;
    l.coxa.rotation.x=-Math.sin(Math.PI*s)*1.1;l.joelho.rotation.x=Math.sin(Math.PI*s)*1.8;
  }
  j.cabeca.rotation.y*=f;
  posicionar(p);
  if(p.tLev<1)return false;
  r.rotation.set(0,r.rotation.y,0);r.rotation.order='XYZ';r.position.set(p.cx,g,p.cz);
  for(const l of j.lados)l.coxa.rotation.set(0,0,0);
  if(p.cao){r.add(p.cao.c);p.cao.guia.scale.setScalar(1)}
  p.atropelado=false;p.imuneAte=CTX.tempo+1.5;p.vida=3;
  /* só levanta fora de vista: volta à rotina sem susto */
  p.estado='normal';p.voltando=true;p.tempoVolta=0;p.desvioT=0;
  CTX.animar(j,p.fase,0,0);
  return true;
}
function updateAtropelo(dt){
  if(!CONFIG_ATROPELO.enabled)return;
  detectarAtropelo();
  CTX.camera.getWorldDirection(DIR_CAM);
  for(let i=caidos.length-1;i>=0;i--){
    const p=caidos[i],nivel=CTX.camera.position.distanceToSquared(p.j.raiz.position)>900?1:2,mudou=nivel!==p.nivel;
    p.nivel=nivel;
    let mexeu=mudou;
    if(p.queda=='ar'||p.queda=='chao'){cair(p,dt);mexeu=true}
    if(CTX.CONFIG_PANICO.levantar&&p.queda!='ar'){
      if(p.cao&&chamarCao(p,dt))mexeu=true;
      if(p.queda!='levantar'){ /* imóvel no chão: não regrava instâncias à toa */
        p.caidoTimer-=dt;
        if(p.queda=='ko'&&p.caidoTimer<=0&&foraDeVista(p)){p.queda='levantar';p.tLev=0;p.deitado??=-Math.PI/2}
      }else{
        mexeu=true;
        if(erguer(p,dt)){caidos[i]=caidos[caidos.length-1];caidos.pop()}
      }
    }
    if(mexeu)CTX.gravar(p);
  }
  CTX.enviarInstancias();
  let mudou=false;
  for(let i=0;i<N_GOTAS;i++){
    const q=gotas[i];
    if(!q.viva)continue;
    mudou=true;
    q.vy-=18*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
    if(q.y<=CTX.ground(q.x,q.z)+.03){
      q.viva=false;gotasSangue.setMatrixAt(i,CTX.zero);
      if(nCaidaGota++%4==0)carimbar(q.x,q.z,.04+.05*q.s);
      continue;
    }
    CTX.molde.position.set(q.x,q.y,q.z);CTX.molde.rotation.set(0,0,0);CTX.molde.scale.setScalar(q.s);CTX.molde.updateMatrix();
    gotasSangue.setMatrixAt(i,CTX.molde.matrix);
  }
  if(mudou)gotasSangue.instanceMatrix.needsUpdate=true;
  for(let i=0;i<N_MANCHAS;i++){
    const m=manchas[i];
    if(m.r<m.alvo){m.r=Math.min(m.alvo,m.r+dt*.22);porMancha(i)}
  }
}
}
