import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {CTX,pronto} from './config.js';

export function player1(){

/* jogador: mesmo corpo, materiais compartilhados por cor */
const materiais=new Map();
;CTX.CFG={camisa:0xf6cf2f,pele:0xc68a62,baixo:'shorts',corBaixo:0x2f4a78,tenis:true,corPe:0x2f8f4e,cabelo:0x231a17,chapeu:'bone',corChapeu:0x2f8f4e};
;CTX.PECA=(pai,f,c,pos=[0,0,0])=>{
    const base=CTX.materialDe(f),k=base.uuid+c;
    if(!materiais.has(k)){const m=base.clone();m.color.set(c);materiais.set(k,m);CTX.Assets.proteger(m)}
    CTX.mesh(CTX.FORMAS[f],materiais.get(k),...pos,pai).castShadow=!CTX.semSombra.test(f);
  };
;CTX.jogador=CTX.montarCorpo(CTX.CFG,CTX.PECA);
;CTX.man=CTX.jogador.raiz;CTX.man.visible=false;CTX.man.rotation.y=0;CTX.man.position.set(CTX.Q_CASA.X(17.7),CTX.CASA.piso,CTX.Q_CASA.Z(12));CTX.scene.add(CTX.man);
CTX.animar(CTX.jogador,0,0,0);
CTX.Assets.guardar('modelo:boneco',CTX.montarCorpo); /* fábrica procedural */
CTX.Assets.guardar('animacao:procedural/corpo',CTX.animar);
/* ===== MÓDULO: protagonista GLB (se falhar, fica o boneco procedural) ===== */
;CTX.protagonista=(()=>{
  let modelo=null,mixer=null,atual=null,mao=null,usar=true,noAr=0,tempo=0,vel=0,nSalvos=0;
  const acoes={},ossos={},salvos=[],ant=new THREE.Vector3();
  let soco=null,socando=false,dano=null,levando=false,base=null;
  /* recorte (s) do clipe e velocidade: o braço estica ~0,2 s depois do toque */
  const SOCO={ini:.27,fim:1.07,vel:1.6};
  const eixo=new THREE.Vector3(),qp=new THREE.Quaternion(),qr=new THREE.Quaternion();
  const draco=new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  /* decodifica as texturas direto da memória: o carregador padrão usa URLs blob:,
     que alguns visualizadores (como a prévia de apps) bloqueiam e deixam o modelo branco */
  const texturasDiretas=parser=>({name:'texturas_diretas',loadTexture(i){
    const j=parser.json,img=j.images[j.textures[i].source];
    return parser.getDependency('bufferView',img.bufferView)
      .then(buf=>createImageBitmap(new Blob([buf],{type:img.mimeType}),{premultiplyAlpha:'none'}))
      .then(bm=>{const t=new THREE.Texture(bm);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t});
  }});
  const carregar=gltf=>{
    const m=gltf.scene;
    m.traverse(o=>{
      if(o.isMesh){o.castShadow=o.receiveShadow=false;o.frustumCulled=true}
      if(o.isBone)ossos[o.name.replace(/^mixamorig\d*:?/,'')]=o;
    });
    m.updateMatrixWorld(true);
    const caixa=new THREE.Box3().setFromObject(m),k=1.75/(caixa.max.y-caixa.min.y);
    m.scale.setScalar(k);m.position.y=-caixa.min.y*k;
    mixer=new THREE.AnimationMixer(m);
    for(const c of gltf.animations){
      CTX.Assets.guardar('animacao:'+c.name.toLowerCase(),c);
      acoes[c.name.toLowerCase()]=mixer.clipAction(c);
    }
    CTX.Assets.proteger(m);
    atual=acoes.idle;atual?.play();
    mao=ossos.RightHand||null;
    modelo=m;aplicar(usar);
    mixer.addEventListener('finished',e=>{if(e.action===soco&&socando)voltar()});
    carregarSoco();carregarDano();carregarRifle();
  };
  let rifle=null,fuzilOn=false,pesoR=0,tR=0;const qR=new THREE.Quaternion();
  let mira=null,tiro=null,pesoA=0,pesoF=0,tA=0,tF=9,mirando=false;
  async function lerPose(id,url){
    try{
      let buf;const e=document.getElementById(id);
      if(e)buf=Uint8Array.from(atob(e.textContent.trim()),c=>c.charCodeAt(0)).buffer;
      else{const r=await fetch(url);if(!r.ok)throw 0;buf=await r.arrayBuffer()}
      const {FBXLoader}=await import('three/addons/loaders/FBXLoader.js');
      const clip=prepararClip(new FBXLoader().parse(buf,''),id,0,99);
      return{dur:clip.duration,t:clip.tracks.filter(t=>/(Spine\d?|Neck|Head|Shoulder|Arm|Hand\w*)\.quaternion$/.test(t.name))
        .map(t=>[modelo.getObjectByName(t.name.slice(0,-11)),t.createInterpolant()]).filter(a=>a[0])};
    }catch(e){console.warn(url+' indisponível.');return null}
  }
  async function carregarRifle(){
    [rifle,mira,tiro]=await Promise.all([lerPose('rifle-fbx','./rifle_anim.fbx'),lerPose('mirar-fbx','./mirar.fbx'),lerPose('atirar-fbx','./atirar.fbx')]);
    /* acha o quadro em que a mão está mais alta (arma apontada) para segurar a pose ali */
    const h=ossos.RightHand;
    if(mira&&h){
      const antes=mira.t.map(([o])=>o.quaternion.clone()),v=new THREE.Vector3();let topo=-1e9;mira.alto=0;
      for(let i=0;i<=30;i++){
        const t=mira.dur*i/30;for(const [o,it] of mira.t)o.quaternion.fromArray(it.evaluate(t));
        modelo.updateMatrixWorld(true);const y=h.getWorldPosition(v).y;
        if(y>topo+.01){topo=y;mira.alto=t}
      }
      mira.t.forEach(([o],i)=>o.quaternion.copy(antes[i]));modelo.updateMatrixWorld(true);
    }
  }
  function camada(p,t,peso){
    if(!p||peso<.01)return;
    for(const [o,it] of p.t){
      const k=salvos[nSalvos++]??=[null,new THREE.Quaternion()];k[0]=o;k[1].copy(o.quaternion);
      o.quaternion.slerp(qR.fromArray(it.evaluate(t)),peso);
    }
  }
  /* mira/tiro: as duas mãos no fuzil, por IK de ombro e cotovelo */
  const V=()=>new THREE.Vector3(),mD=V(),mL=V(),mR=V(),mT=V(),mP=V(),mA=V(),mB=V(),mC=V(),mU=V(),mW=V(),qA=new THREE.Quaternion(),qB=new THREE.Quaternion(),qC=new THREE.Quaternion();
  function girar(o,de,para,peso){
    qA.setFromUnitVectors(de.normalize(),para.normalize());
    o.parent.getWorldQuaternion(qB).invert();o.getWorldQuaternion(qC);
    const k=salvos[nSalvos++]??=[null,new THREE.Quaternion()];k[0]=o;k[1].copy(o.quaternion);
    o.quaternion.slerp(qB.multiply(qA).multiply(qC),peso);
    o.updateWorldMatrix(false,true);
  }
  function levar(l,alvo,polo,peso){
    const o=ossos[l+'Arm'],c=ossos[l+'ForeArm'],m=ossos[l+'Hand'];
    o.getWorldPosition(mA);c.getWorldPosition(mB);m.getWorldPosition(mC);
    const A=mA.distanceTo(mB),B=mB.distanceTo(mC);
    mU.copy(alvo).sub(mA);const d=THREE.MathUtils.clamp(mU.length(),Math.abs(A-B)+.001,A+B-.001);mU.normalize();
    const cs=THREE.MathUtils.clamp((A*A+d*d-B*B)/(2*A*d),-1,1);
    polo.addScaledVector(mU,-polo.dot(mU)).normalize();
    mW.copy(mU).multiplyScalar(A*cs).addScaledVector(polo,A*Math.sqrt(1-cs*cs));
    girar(o,mB.sub(mA),mW,peso);
    c.getWorldPosition(mB);m.getWorldPosition(mC);
    girar(c,mC.sub(mB),mW.copy(alvo).sub(mB),peso);
  }
  function juntarMaos(peso){
    if(peso<.01||!['LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand'].every(n=>ossos[n]))return;
    CTX.man.updateWorldMatrix(true,true);
    if(mirando)CTX.camera.getWorldDirection(mD);else mD.set(0,0,1).applyQuaternion(CTX.man.quaternion);
    ossos.RightArm.getWorldPosition(mR);ossos.LeftArm.getWorldPosition(mL);mL.sub(mR).setY(0).normalize(); /* direita -> esquerda */
    mT.copy(mR).addScaledVector(mD,.14).addScaledVector(mL,.15);mT.y-=.12;
    mP.copy(mL).multiplyScalar(-.5);mP.y=-1;levar('Right',mT,mP,peso);
    ossos.RightHand.getWorldPosition(mT).addScaledVector(mD,.23);
    mP.copy(mL).multiplyScalar(.35);mP.y=-1;levar('Left',mT,mP,peso);
  }
  /* camadas: carregar -> mirar (loop) -> atirar (uma vez por tiro) */
  function poseFuzil(dt){
    const ok=fuzilOn&&!socando&&!levando,passo=(v,alvo,seg)=>v+THREE.MathUtils.clamp(alvo-v,-dt/seg,dt/seg);
    tF+=dt;
    pesoR=passo(pesoR,ok?1:0,.15);
    pesoA=passo(pesoA,ok&&mirando?1:0,.15);
    pesoF=passo(pesoF,ok&&tiro&&tF<tiro.dur?1:0,tiro&&tF<tiro.dur?.06:.12);
    if(vel>.25&&rifle)tR=(tR+dt*THREE.MathUtils.clamp(vel/1.5,.7,1.8))%rifle.dur;
    if(mira)tA=mirando||pesoA>0?Math.min(tA+dt,mira.alto??mira.dur):0;
    if(rifle)camada(rifle,tR,pesoR);
    else if(pesoR>.01){dobrar('RightArm',-.9*pesoR);dobrar('LeftArm',-1.1*pesoR)}
    camada(mira,tA,pesoA);
    if(tiro)camada(tiro,Math.min(tF,tiro.dur),pesoF);
    juntarMaos(Math.max(pesoA,pesoF));
  }
  /* adapta o FBX do Mixamo ao esqueleto do GLB e cria a ação */
  function prepararClip(fbx,nome,ini,fim){
    const clip=fbx.animations[0],t0=Math.min(ini,clip.duration*.5),t1=Math.min(fim,clip.duration);
    const n=Math.max(2,Math.round((t1-t0)*30)+1),trilhas=[];
    for(const tr of clip.tracks){
      const i=tr.name.lastIndexOf('.'),prop=tr.name.slice(i+1);
      const nome=tr.name.slice(0,i).replace(/^.*\|/,'').replace(/^mixamorig\d*:?/,''),osso=ossos[nome];
      /* só rotações; do quadril aproveita apenas a altura (X e Z travados: sem teleporte) */
      if(!osso||(prop!='quaternion'&&!(prop=='position'&&nome=='Hips')))continue;
      const it=tr.createInterpolant(),tempos=[],valores=[];
      for(let k=0;k<n;k++){
        const tempoK=(t1-t0)*k/(n-1),v=Array.from(it.evaluate(t0+tempoK));
        if(prop=='position'){
          const p=osso.position,r=v[1]/p.y;
          v[0]=p.x;v[2]=p.z;if(!(r>.6&&r<1.4))v[1]=p.y; /* outra escala: ignora */
        }
        tempos.push(tempoK);valores.push(...v);
      }
      const Tipo=prop=='quaternion'?THREE.QuaternionKeyframeTrack:THREE.VectorKeyframeTrack;
      trilhas.push(new Tipo(osso.name+'.'+prop,tempos,valores));
    }
    if(!trilhas.length)throw new Error('nenhum osso compatível');
    return new THREE.AnimationClip(nome,t1-t0,trilhas);
  }
  /* guarda no IndexedDB o clipe já processado: nas próximas vezes nem baixa o FBXLoader */
  async function carregarSoco(){
    const fonte=CTX.Assets.base64('soco-fbx');
    CTX.Assets.registrar('animacao:soco',{
      versao:()=>[fonte.versao(),SOCO.ini,SOCO.fim].join('-'),
      liberar:fonte.liberar,
      produzir:async()=>{
        const {FBXLoader}=await import('three/addons/loaders/FBXLoader.js');
        return THREE.AnimationClip.toJSON(prepararClip(new FBXLoader().parse(fonte.produzir(),''),'soco',SOCO.ini,SOCO.fim));
      },
      montar:json=>THREE.AnimationClip.parse(json)
    });
    try{
      soco=mixer.clipAction(await CTX.Assets.obter('animacao:soco'));
      soco.setLoop(THREE.LoopOnce,1);soco.clampWhenFinished=false;
    }catch(e){console.warn('Soco FBX indisponível, usando o golpe simples.',e)}
  }
  async function carregarDano(){
    const fonte=CTX.Assets.base64('dano-fbx'); /* não libera: os NPCs usam a mesma fonte */
    CTX.Assets.registrar('animacao:dano',{versao:fonte.versao,montar:j=>THREE.AnimationClip.parse(j),produzir:async()=>
      THREE.AnimationClip.toJSON(prepararClip(await CTX.lerFBX('dano-fbx'),'dano',0,.9))});
    try{dano=mixer.clipAction(await CTX.Assets.obter('animacao:dano'));dano.setLoop(THREE.LoopOnce,1)}
    catch(e){console.warn('Animação de dano indisponível.',e)}
  }
  function apanhar(){
    const de=socando?soco:atual;socando=false;
    if(!dano||!modelo||!usar)return;
    if(levando){dano.reset().play();return}
    levando=true;dano.reset().setEffectiveTimeScale(1.2).play();de?.crossFadeTo(dano,.08,false);
  }
  function socar(){
    if(!soco||!modelo||!usar)return false;
    if(levando){dano.fadeOut(.1);levando=false}
    socando=true;
    atual?.fadeOut(.1);
    soco.reset().setEffectiveTimeScale(SOCO.vel).fadeIn(.1).play();
    return true;
  }
  /* devolve o corpo para parado/andar/correr */
  function voltar(acao=soco){
    socando=levando=false;acao.fadeOut(.15);
    atual=base||acoes.idle;atual?.reset().fadeIn(.15).play();
  }
  function cancelarSoco(){
    if(!socando&&!levando)return;
    socando=levando=false;soco?.stop();dano?.stop();atual?.reset().play();
  }
  const falhou=e=>console.warn('Modelo do protagonista indisponível, usando o boneco procedural.',e);
  /* GLB: IndexedDB; o Base64 do HTML só é usado na primeira abertura */
  const lerGLB=bytes=>new Promise((ok,erro)=>
    new GLTFLoader().setDRACOLoader(draco).register(texturasDiretas).parse(bytes,'',ok,erro));
  CTX.Assets.registrar('modelo:protagonista',{...CTX.Assets.base64('glb'),montar:lerGLB});
  CTX.Assets.obter('modelo:protagonista').then(g=>pronto.then(()=>carregar(g))).catch(falhou);

  function aplicar(v){
    usar=v;if(!modelo)return;
    CTX.man.add(modelo);modelo.visible=v;CTX.jogador.quadril.visible=!v;
  }
  /* gira um osso em torno do eixo lateral do personagem (independe do rig) */
  function dobrar(nome,ang){
    const o=ossos[nome];if(!o)return;
    const s=salvos[nSalvos++]??=[null,new THREE.Quaternion()];s[0]=o;s[1].copy(o.quaternion);
    o.parent.getWorldQuaternion(qp);
    qr.setFromAxisAngle(eixo,ang);
    o.quaternion.premultiply(qp).premultiply(qr).premultiply(qp.invert());
  }
  function tocar(a){
    if(!a||a===atual)return;
    a.reset().play();atual?.crossFadeTo(a,.15,false);atual=a;
  }
  function update(dt){
    if(!modelo||!usar||!CTX.man.visible||dt<=0){cancelarSoco();ant.copy(CTX.man.position);return}
    const d=Math.hypot(CTX.man.position.x-ant.x,CTX.man.position.z-ant.z);ant.copy(CTX.man.position);
    vel+=((d>2?0:d/dt)-vel)*Math.min(1,dt*12); /* d>2 = teleporte */
    tempo+=dt;
    const corre=vel>3.2,anda=vel>.25;
    let a=!anda?acoes.idle:(corre&&acoes.run)||acoes.walk;
    if(CTX.P.air&&acoes.jump)a=acoes.jump;
    base=a;
    if(socando){if((soco.getClip().duration-soco.time)/SOCO.vel<=.15||!soco.isRunning())voltar()}
    else if(levando){if((dano.getClip().duration-dano.time)/1.2<=.15||!dano.isRunning())voltar(dano)}
    else tocar(a);
    if(atual===acoes.walk)atual.timeScale=THREE.MathUtils.clamp(vel/1.5,.7,2.6);
    /* o mixer só regrava o que muda: desfaz as poses manuais antes */
    while(nSalvos){const s=salvos[--nSalvos];s[0].quaternion.copy(s[1])}
    mixer.update(dt);
    poseFuzil(dt);
    noAr+=((CTX.P.air&&!acoes.jump?1:0)-noAr)*Math.min(1,dt*14);
    CTX.man.updateWorldMatrix(true,true);
    eixo.set(1,0,0).applyQuaternion(CTX.man.quaternion);
    if(noAr>.02){
      for(const l of['Left','Right']){dobrar(l+'UpLeg',-.7*noAr);dobrar(l+'Leg',1.1*noAr);dobrar(l+'Arm',-.6*noAr)}
    }else if(!anda)dobrar('Spine1',Math.sin(tempo*1.8)*.018);
    else if(corre&&!acoes.run)dobrar('Spine',.14);
    const k=CTX.forcaGolpe();if(k)golpeSimples(k);
  }
  /* gancho para armas/itens: prende um objeto (medidas em metros) na mão direita */
  function equiparNaMao(obj){
    if(!mao)return false;
    const e=new THREE.Vector3();mao.getWorldScale(e);
    obj.scale.divide(e);mao.add(obj);return true;
  }
  /* braço direito à frente, por código (usado só sem o FBX) */
  function golpeSimples(k){dobrar('RightArm',-1.45*k);dobrar('RightForeArm',-.2*k)}
  return{mirar:v=>{mirando=v},tiro:()=>{tF=0},armar:v=>{fuzilOn=v},osso:n=>usar&&modelo?ossos[n]:null,update,aplicar,equiparNaMao,socar,apanhar,golpeSimples,usaGLB:()=>!!modelo&&usar};
})();
}

export function player2(){
CTX.lerFBX=lerFBX;
CTX.aplicarPose=aplicarPose;
CTX.reagirNPC=reagirNPC;
CTX.brigar=brigar;
CTX.updateSoco=updateSoco;
/* ===== soco desarmado ===== */
;CTX.socoBtn=CTX.$('soco');
const GOLPE={t:-1,simples:false,acertou:false};
function pedirSoco(){
  if(!CTX.walking||CTX.carro||CTX.P.air||CTX.LUTA.atordoado>0)return;
  if(GOLPE.t>=0&&GOLPE.t<.45){if(GOLPE.t>.25)GOLPE.fila=true;return}
  GOLPE.t=0;GOLPE.acertou=false;GOLPE.simples=!CTX.protagonista.socar();
}
CTX.socoBtn.addEventListener('pointerdown',e=>{e.preventDefault();if(CTX.FZ.sel){CTX.FZ.gatilho=true;try{CTX.socoBtn.setPointerCapture(e.pointerId)}catch{}}else pedirSoco()});
for(const n of['pointerup','pointercancel','lostpointercapture'])CTX.socoBtn.addEventListener(n,()=>CTX.FZ.gatilho=false);
addEventListener('keydown',e=>{if(e.code=='KeyJ'&&!e.repeat)pedirSoco()});
;CTX.forcaGolpe=()=>GOLPE.t<0||!GOLPE.simples?0:Math.sin(Math.PI*Math.min(1,GOLPE.t/.4));
/* impacto: quem está logo à frente leva o susto que já existe no jogo */
/* ===== briga ===== */
;const POSE={};CTX.LUTA={atordoado:0,apanhou:9};
const PV=new THREE.Vector3(),PQ=new THREE.Quaternion();
async function lerFBX(id){
  const {FBXLoader}=await import('three/addons/loaders/FBXLoader.js');
  return new FBXLoader().parse(CTX.Assets.base64(id).produzir(),'');
}
/* converte o esqueleto Mixamo em 16 valores por quadro para os pivôs do boneco */
function assarPose(fbx,ini,fim){
  const m=new THREE.AnimationMixer(fbx);m.clipAction(fbx.animations[0]).play();
  const P=n=>fbx.getObjectByName('mixamorig'+n).getWorldPosition(new THREE.Vector3());
  const n=Math.round((fim-ini)*30)+1,d=new Float32Array(n*16),q=new THREE.Quaternion(),e=new THREE.Euler();
  let h0;
  for(let k=0;k<n;k++){
    m.setTime(ini+k/30);fbx.updateMatrixWorld(true);
    const t=P('Neck').sub(P('Hips')),om=P('LeftArm').sub(P('RightArm')),c=P('Head').sub(P('Neck'));
    e.set(Math.atan2(t.z,t.y),Math.atan2(-om.z,om.x),-Math.atan2(t.x,t.y));
    q.setFromEuler(e).invert();c.applyQuaternion(q);
    const h=Math.atan2(c.z,c.y);h0??=h;
    d.set([e.x,e.y,e.z,h-h0],k*16);
    ['Right','Left'].forEach((l,i)=>{
      const cot=P(l+'ForeArm');
      cot.clone().sub(P(l+'Arm')).normalize().applyQuaternion(q).toArray(d,k*16+4+i*6);
      P(l+'Hand').sub(cot).normalize().applyQuaternion(q).toArray(d,k*16+7+i*6);
    });
  }
  return d;
}
for(const [nome,id,ini,fim] of [['soco','npc-fbx',.9,1.9],['dano','dano-fbx',0,.9]]){
  const fonte=CTX.Assets.base64(id),chave='animacao:npc/'+nome;
  CTX.Assets.registrar(chave,{versao:()=>fonte.versao()+'-'+ini+'-'+fim,montar:d=>d,produzir:async()=>assarPose(await CTX.lerFBX(id),ini,fim)});
  CTX.Assets.obter(chave).then(d=>POSE[nome]=d).catch(e=>console.warn('Animação de NPC indisponível:',nome,e));
}
function aplicarPose(j,nome,t){
  const d=POSE[nome];
  if(!d){ /* reserva sem FBX */
    const k=Math.sin(Math.PI*Math.min(1,t/.7));
    if(nome=='dano'){j.tronco.rotation.x=-.3*k;j.cabeca.rotation.x=-.4*k}
    else for(const l of j.lados)if(l.s<0)l.ombro.rotation.x=-1.5*k;
    return;
  }
  const n=d.length/16,x=Math.min(n-1,t*30),a=Math.floor(x)*16,b=Math.min(n-1,Math.floor(x)+1)*16,w=x%1;
  const v=i=>d[a+i]+(d[b+i]-d[a+i])*w;
  j.tronco.rotation.set(v(0),v(1),v(2));j.cabeca.rotation.set(v(3),0,0);
  for(const l of j.lados){
    const o=l.s<0?4:10;
    l.ombro.quaternion.setFromUnitVectors(CTX.ik.baixo,PV.set(v(o),v(o+1),v(o+2)).normalize());
    PV.set(v(o+3),v(o+4),v(o+5)).normalize().applyQuaternion(PQ.copy(l.ombro.quaternion).invert());
    l.cotovelo.quaternion.setFromUnitVectors(CTX.ik.baixo,PV);
  }
}
;CTX.limparCotovelos=j=>{for(const l of j.lados)l.cotovelo.rotation.set(-.15,0,0)};
let ultimoBaque=0;
function baque(){
  if(CTX.A.mudo||performance.now()-ultimoBaque<80)return;
  ultimoBaque=performance.now();
  CTX.som??=new AudioContext();CTX.som.resume();
  const o=CTX.som.createOscillator(),g=CTX.som.createGain(),t=CTX.som.currentTime;
  o.type='triangle';o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(45,t+.1);
  g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);
  o.connect(g).connect(CTX.som.destination);o.start(t);o.stop(t+.15);
}
function empurrarNPC(p,dx,dz){
  const r=p.j.raiz;
  CTX.afastar(r.position.x+dx,r.position.z+dz);
  p.bx=r.position.x=CTX.SAIDA.x;p.bz=r.position.z=CTX.SAIDA.z;p.ox=p.oz=0;
}
/* impacto do soco do jogador: só o NPC mais próximo à frente */
function acertarSoco(){
  const fx=Math.sin(CTX.man.rotation.y),fz=Math.cos(CTX.man.rotation.y);
  let p=null,menor=1.5;
  for(const q of CTX.pedestres){
    if(q.atropelado)continue;
    const r=q.j.raiz.position,dx=r.x-CTX.P.x,dz=r.z-CTX.P.z,d=Math.hypot(dx,dz);
    if(d<menor&&Math.abs(r.y-CTX.P.y)<1.2&&dx*fx+dz*fz>=d*.4){p=q;menor=d}
  }
  if(!p)return;
  baque();
  p.vida=(p.vida??3)-1;
  if(p.vida<=0){p.tDano=null;CTX.limparCotovelos(p.j);CTX.atropelar(p,fx*2,fz*2,2,0,fx,fz,true);return}
  if(p.estado!='briga'){
    CTX.guardarRotina(p);CTX.soltarDupla(p);
    if(CTX.pedestres.indexOf(p)%2==0){p.estado='briga';p.voltando=false;p.recarga=.4;p.golpe=null}
    else{CTX.assustar(p,CTX.CONFIG_PANICO.sustoTempo,CTX.P.x,CTX.P.z);p.reacaoDelay=0}
  }
  p.golpe=null;p.tDano=0;
  CTX.animar(p.j,0,0,0);empurrarNPC(p,fx*.22,fz*.22);
}
/* quem apanha: recuo de cabeça e tronco */
function reagirNPC(p,dt){
  p.tDano+=dt;
  CTX.aplicarPose(p.j,'dano',p.tDano*1.2);
  if(p.tDano>=.7){p.tDano=null;CTX.limparCotovelos(p.j)}
  CTX.gravar(p);
}
function brigar(p,dt){
  const j=p.j,r=j.raiz,dx=CTX.P.x-r.position.x,dz=CTX.P.z-r.position.z,d=Math.hypot(dx,dz);
  if(!CTX.walking||d>22||(CTX.carro&&Math.abs(CTX.V.v)>2)||Math.abs(CTX.P.y-r.position.y)>2){
    p.estado='normal';p.voltando=true;p.tempoVolta=0;p.desvioT=0;p.golpe=null;CTX.limparCotovelos(j);return;
  }
  const giro=Math.atan2(dx,dz)-r.rotation.y;
  r.rotation.y+=Math.atan2(Math.sin(giro),Math.cos(giro))*Math.min(1,dt*10);
  p.recarga-=dt;
  let anda=0;
  if(p.golpe==null&&d>1.6&&!CTX.carro){
    const passo=Math.min(CTX.CONFIG_PANICO.corrida*dt,d-1.5);
    empurrarNPC(p,dx/d*passo,dz/d*passo);
    p.fase+=passo*3.4;anda=1;
  }
  r.position.y+=(CTX.ground(p.bx,p.bz)-r.position.y)*Math.min(1,dt*12);
  CTX.animar(j,p.fase,anda,anda);
  if(p.golpe==null&&d<=1.6&&p.recarga<=0&&!CTX.carro){p.golpe=0;p.bateu=false;p.recarga=1.1}
  if(p.golpe!=null){
    p.golpe+=dt;
    CTX.aplicarPose(j,'soco',p.golpe*1.35);
    if(!p.bateu&&p.golpe>=.38){
      p.bateu=true;
      const fx=Math.sin(r.rotation.y),fz=Math.cos(r.rotation.y);
      if(d<1.8&&!CTX.carro&&dx*fx+dz*fz>d*.4)apanharJogador(fx,fz);
    }
    if(p.golpe>=.75){p.golpe=null;CTX.limparCotovelos(j)}
  }
  CTX.gravar(p);
}
function apanharJogador(fx,fz){
  if(CTX.LUTA.apanhou<.9)return; /* sem travar o jogador com vários agressores */
  GOLPE.fila=false;
  baque();CTX.protagonista.apanhar();
  GOLPE.t=-1;CTX.LUTA.atordoado=.35;CTX.LUTA.apanhou=0;
  CTX.P.x+=fx*.18;CTX.P.z+=fz*.18; /* a colisão do próximo quadro corrige paredes */
}
function updateSoco(dt){
  CTX.LUTA.atordoado-=dt;CTX.LUTA.apanhou+=dt;
  const oculto=!CTX.walking||!!CTX.carro;
  if(CTX.socoBtn.hidden!==oculto)CTX.socoBtn.hidden=oculto;
  if(oculto||CTX.P.air){GOLPE.t=-1;GOLPE.fila=false;return}
  if(GOLPE.t<0)return;
  GOLPE.t+=dt;
  if(!GOLPE.acertou&&GOLPE.t>=.2){GOLPE.acertou=true;acertarSoco()}
  if(GOLPE.fila&&GOLPE.t>=.45){GOLPE.fila=false;GOLPE.t=-1;pedirSoco()}
  if(GOLPE.t>.55)GOLPE.t=-1;
}
}

export function player3(){
CTX.interior=interior;
CTX.seguir=seguir;

/* interior coberto: [altura do teto, distância máxima] */
function interior(){
  const x=CTX.P.x,z=CTX.P.z;
  if(CTX.P.y<-1)return[CTX.SUB.teto,3];
  if(CTX.isInsideHouse(x,z))return[3.2,2.4];
  if(CTX.naGaragem(x,z))return[3.3,2.8];
  if(CTX.naEmpresa(x,z))return[5.45,4];
  if(x>43.5&&x<56.5&&z>-32&&z<-18.5)return[4.15,2.8]; /* delegacia */
  if(Math.abs(x-40)<6&&(Math.abs(z-15.2)<4||Math.abs(z+.6)<4))return[3.8,2.8]; /* hospital e mercadinho */
  if(x>CTX.OF.x0&&x<CTX.OF.x1&&z>CTX.OF.z0&&z<CTX.OF.z1)return[4.3,3];
  return null;
}

/* fração livre do segmento olho->câmera contra uma caixa (folga m); 1 = livre */
function corte(o,dx,dy,dz,m){
  const ex=CTX.eye.x-o.x,ez=CTX.eye.z-o.z,hw=o.hw+m,hd=o.hd+m,y0=(o.sub===1?-99:o.base||0)-m,y1=(o.top||0)+m;
  const px=ex*o.c-ez*o.s,pz=ex*o.s+ez*o.c,vx=dx*o.c-dz*o.s,vz=dx*o.s+dz*o.c;
  let a=0,b=1,u,v;
  u=(-hw-px)/(vx||1e-9);v=(hw-px)/(vx||1e-9);a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));
  u=(-hd-pz)/(vz||1e-9);v=(hd-pz)/(vz||1e-9);a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));
  u=(y0-CTX.eye.y)/(dy||1e-9);v=(y1-CTX.eye.y)/(dy||1e-9);a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));
  if(a>b)return 1;
  return a>0?a:m?corte(o,dx,dy,dz,0):1;
}

/* ===== MÓDULO: câmera em terceira pessoa (usa o ponto "eye") ===== */
function seguir(d,maxY,dt){
  CTX.ray.set(Math.sin(CTX.yaw)*Math.cos(CTX.pitch),Math.sin(CTX.pitch),Math.cos(CTX.yaw)*Math.cos(CTX.pitch));
  const lado=.55*CTX.FZ.k; /* mira: por cima do ombro direito */
  CTX.dest.copy(CTX.eye).addScaledVector(CTX.ray,d);
  CTX.dest.x+=Math.cos(CTX.yaw)*lado;CTX.dest.z-=Math.sin(CTX.yaw)*lado;
  CTX.dest.y=Math.min(CTX.dest.y,maxY);
  const dx=CTX.dest.x-CTX.eye.x,dy=CTX.dest.y-CTX.eye.y,dz=CTX.dest.z-CTX.eye.z,len=Math.hypot(dx,dy,dz);
  let t=1;
  for(let k=0;k<=2;k++)for(const o of CTX.perto(CTX.eye.x+dx*k/2,CTX.eye.z+dz*k/2))
    if(CTX.vale(o,CTX.P.y)&&Math.max(o.hw,o.hd)>.2)t=Math.min(t,corte(o,dx,dy,dz,CTX.MARG));
  for(let q=.25;q<t*len;q+=.25){const f=q/len;
    if(CTX.eye.y+dy*f<CTX.ground(CTX.eye.x+dx*f,CTX.eye.z+dz*f,CTX.P.y)+.25){t=Math.max(0,q-.25)/len;break}}
  /* aproxima na hora; volta a afastar suavemente */
  const livre=t*len;
  CTX.P.cd=livre<(CTX.P.cd??livre)?livre:THREE.MathUtils.lerp(CTX.P.cd??livre,livre,Math.min(1,dt*5));
  CTX.camera.position.copy(CTX.eye).addScaledVector(CTX.dest.sub(CTX.eye),CTX.P.cd/(len||1));
  if(CTX.P.cd<1.1)CTX.camera.position.y=Math.min(maxY,CTX.camera.position.y+(1.1-CTX.P.cd)*.5);
  CTX.prenderCamera();
  const c=CTX.camera.position,cl=THREE.MathUtils.clamp;
  if(CTX.P.y>-1&&CTX.naEmpresa(CTX.P.x,CTX.P.z)){c.x=cl(c.x,CTX.EMP.x0+.4,CTX.EMP.x1-.4);c.z=cl(c.z,CTX.EMP.z0+.4,CTX.EMP.z1-.4)}
  if(CTX.isInsideHouse(CTX.P.x,CTX.P.z)){c.x=cl(c.x,CTX.CASA.x0+.45,CTX.CASA.x1-.45);c.z=cl(c.z,CTX.CASA.z0+.45,CTX.CASA.z1-.45)}
  const o=len?lado*CTX.P.cd/len:0;
  CTX.camera.lookAt(CTX.dest.set(CTX.eye.x+Math.cos(CTX.yaw)*o,CTX.eye.y,CTX.eye.z-Math.sin(CTX.yaw)*o));
}
}

export function player4(){
CTX.abrirCatalogo=abrirCatalogo;
CTX.tom=tom;
CTX.updateFuzil=updateFuzil;
CTX.trocarRoupa=trocarRoupa;
CTX.bip=bip;
CTX.updateAviso=updateAviso;
/* ===== FUZIL: catálogo, slot, modelo e disparo ===== */
document.body.insertAdjacentHTML('beforeend',`<style>
#slot{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:30;padding:9px 16px;border-radius:12px;border:1px solid #38bdf859;background:#0b0e14d9;color:#fff;font:700 14px sans-serif}
#cat{position:fixed;inset:0;z-index:99;display:flex;align-items:center;padding:12px;background:#0006;font:13px sans-serif;color:#e8eef7}
#cat[hidden],#slot[hidden]{display:none}
#cat>div{width:100%;max-width:460px;max-height:100%;overflow:auto;background:rgba(11,14,20,.9);backdrop-filter:blur(8px);border:1px solid rgba(56,189,248,.35);border-radius:14px;padding:14px}
#cat h2{margin:0;font-size:15px;letter-spacing:1px;color:#38bdf8}#cat small{opacity:.6}
#cat .c{border:1px solid #ffffff1f;border-radius:10px;padding:10px;margin-top:8px}
#cat .b{display:grid;grid-template-columns:64px 1fr;gap:6px;align-items:center}#cat meter{width:100%;height:8px}
#cat button{background:#38bdf8;color:#04121c;border:0;border-radius:8px;padding:10px;font-weight:700}
#cat #fx{float:right;background:#ffffff1a;color:#fff}</style>
<button id="slot" hidden></button><div id="cat" hidden><div><button id="fx">X</button>
<h2>CATÁLOGO RESERVADO // ELETRÔNICOS</h2><small>Atendimento só no balcão</small>
<div class="c"><svg viewBox="0 0 120 36" width="180" fill="#cbd5e1"><path d="M2 12h20l6-3h38v-4h6v4h14v3h32v4H86v5H64l6 13h-10l-6-13h-8l-4 10h-8l3-10H24L4 29z"/></svg>
<div><b>Fuzil de Assalto</b> · <span id="st">DISPONÍVEL</span></div>
<div class="b">Dano<meter value=".8"></meter>Cadência<meter value=".7"></meter>Alcance<meter value=".75"></meter></div>
<button id="pegar" style="width:100%;margin-top:8px">PEGAR / EQUIPAR FUZIL</button></div>
<div class="c">🔒 Item reservado · Em breve</div><div class="c">🔒 Item reservado · Em breve</div></div></div>`);
function abrirCatalogo(){CTX.FZ.menu=true;CTX.FZ.gatilho=false;CTX.$('st').textContent=CTX.FZ.sel?'EQUIPADO':'DISPONÍVEL';CTX.$('cat').hidden=false}
function fecharCatalogo(){CTX.FZ.menu=false;CTX.$('cat').hidden=true}
CTX.$('fx').onclick=fecharCatalogo;addEventListener('keydown',e=>{if(e.code=='Escape'&&CTX.FZ.menu)fecharCatalogo()});
function tom(tipo,f0,f1,dur,vol,atraso=0){
  if(CTX.A.mudo)return;CTX.som??=new AudioContext();CTX.som.resume();
  const o=CTX.som.createOscillator(),g=CTX.som.createGain(),t=CTX.som.currentTime+atraso;
  o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(CTX.som.destination);o.start(t);o.stop(t+dur);
}
function selecionar(v){CTX.FZ.sel=v;CTX.FZ.gatilho=false;CTX.protagonista.armar(v);CTX.hudArma({tem:v,ativa:v,pente:CTX.FZ.pente,reserva:CTX.FZ.reserva})}
CTX.$('pegar').onclick=()=>{if(!CTX.FZ.tem){CTX.FZ.tem=true;CTX.FZ.pente=30;CTX.FZ.reserva=120}else CTX.FZ.reserva=120;
  CTX.tom('square',1800,500,.05,.15);CTX.tom('square',900,250,.07,.2,.12);fecharCatalogo();selecionar(true)};
CTX.$('slot').onclick=()=>selecionar(!CTX.FZ.sel);
function recarregar(){if(CTX.FZ.sel&&!CTX.FZ.rec&&CTX.FZ.pente<30&&CTX.FZ.reserva){CTX.FZ.rec=1.4;CTX.somRecarga()}}
CTX.recBtn.addEventListener('pointerdown',recarregar);
const fuzil=new THREE.Group();
{const esc=CTX.matC(0x202226),mad=CTX.matC(0x5b3a22);
 for(const [m,x,y,z,a,b,c,r=0] of[[esc,0,.02,.08,.06,.09,.34],[esc,0,.035,.47,.03,.03,.46],[mad,0,.01,.32,.055,.065,.18],[mad,0,-.01,-.2,.05,.1,.24,-.15],
   [esc,0,-.09,.15,.04,.13,.07,-.25],[esc,0,-.18,.19,.04,.09,.07,-.55],[esc,0,-.07,-.01,.035,.1,.045,.3],[esc,0,.09,.2,.015,.05,.02],[esc,0,.09,.66,.012,.06,.012]]){
   const p=new THREE.Mesh(CTX.geos.box,m);p.position.set(x,y,z);p.scale.set(a,b,c);p.rotation.x=r;fuzil.add(p)}}
fuzil.visible=false;CTX.scene.add(fuzil);
const traco=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xffd070}));
traco.visible=false;traco.frustumCulled=false;CTX.scene.add(traco);
const clarao=new THREE.Mesh(new THREE.SphereGeometry(.09,6,4),new THREE.MeshBasicMaterial({color:0xffe08a}));
clarao.visible=false;CTX.scene.add(clarao);
const mirarBtn=CTX.correrBtn.cloneNode(false);mirarBtn.id='mirar';mirarBtn.classList.remove('ativo','on');mirarBtn.hidden=true;mirarBtn.setAttribute('aria-label','Mirar');
mirarBtn.innerHTML='<svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.2"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/></svg>';
CTX.correrBtn.after(mirarBtn);
document.body.insertAdjacentHTML('beforeend',`<style>
#mirar{position:fixed;width:var(--m,60px);height:var(--m,60px);right:calc(var(--dir,24px) + var(--s,74px) + var(--m,60px) + 8px);bottom:calc(var(--bx,48px) + var(--m,60px) + 4px);border-radius:50%;padding:0;color:#fff;touch-action:none}
#mirar[hidden],#cruz[hidden]{display:none}#mirar.ativo{color:#fbbf24;border-color:#ef4444}
#cruz{position:fixed;left:50%;top:50%;width:22px;height:22px;margin:-11px;border:2px solid #fff9;border-radius:50%;pointer-events:none;transition:.15s}
#cruz.p{width:8px;height:8px;margin:-4px;background:#ef4444}</style><div id="cruz" hidden></div>`);
function mirar(v){CTX.FZ.mira=v&&CTX.FZ.sel&&CTX.walking&&!CTX.carro;CTX.protagonista.mirar(CTX.FZ.mira);mirarBtn.classList.toggle('ativo',CTX.FZ.mira);CTX.$('cruz').classList.toggle('p',CTX.FZ.mira)}
mirarBtn.addEventListener('pointerdown',e=>{e.preventDefault();mirar(!CTX.FZ.mira)});
addEventListener('keydown',e=>{if((e.code=='KeyC'||e.code=='KeyV')&&!e.repeat)mirar(!CTX.FZ.mira)});
addEventListener('contextmenu',e=>{if(CTX.FZ.sel&&CTX.walking&&!CTX.carro){e.preventDefault();if(e.pointerType!='touch')mirar(!CTX.FZ.mira)}});
const VD=new THREE.Vector3(),VE=new THREE.Vector3(),VF=new THREE.Vector3();
function disparar(){
  CTX.FZ.pente--;CTX.FZ.espera=.14;CTX.FZ.coice=1;CTX.somTiro();
  CTX.protagonista.tiro();CTX.FZ.giro=.45;
  const O=new THREE.Vector3(CTX.P.x,CTX.P.y+1.35,CTX.P.z),D=new THREE.Vector3(Math.sin(CTX.man.rotation.y),0,Math.cos(CTX.man.rotation.y));
  if(CTX.FZ.mira){CTX.camera.getWorldDirection(D);const a=O.clone().sub(CTX.camera.position).dot(D);O.copy(CTX.camera.position).addScaledVector(D,a)}
  const fx=D.x,fz=D.z,T=new THREE.Vector3();
  let alvo=null,dist=65;
  for(const q of CTX.pedestres){if(q.atropelado)continue;const r=q.j.raiz.position;T.set(r.x,r.y+1,r.z).sub(O);const a=T.dot(D);
    if(a>0&&a<dist){T.addScaledVector(D,-a);if(Math.hypot(T.x,T.z)<.55&&Math.abs(T.y)<1.05){alvo=q;dist=a}}}
  for(let l=.6;l<dist;l+=.5){const x=O.x+D.x*l,y=O.y+D.y*l,z=O.z+D.z*l;
    if(CTX.ground(x,z,CTX.P.y)>y||CTX.perto(x,z).some(o=>y<o.top&&y>(o.base||0)&&Math.abs((x-o.x)*o.c-(z-o.z)*o.s)<o.hw&&Math.abs((x-o.x)*o.s+(z-o.z)*o.c)<o.hd)){dist=l;alvo=null;break}}
  const p=traco.geometry.attributes.position;
  p.setXYZ(0,fuzil.position.x+fx*.6,fuzil.position.y,fuzil.position.z+fz*.6);p.setXYZ(1,O.x+D.x*dist,O.y+D.y*dist,O.z+D.z*dist);
  clarao.position.set(p.getX(0),p.getY(0),p.getZ(0));p.needsUpdate=true;
  if(alvo){alvo.vida=(alvo.vida??3)-2;
    if(alvo.vida<=0){alvo.tDano=null;CTX.limparCotovelos(alvo.j);CTX.atropelar(alvo,fx*2,fz*2,2,0,fx,fz,true)}
    else{CTX.guardarRotina(alvo);CTX.soltarDupla(alvo);CTX.assustar(alvo,CTX.CONFIG_PANICO.sustoTempo,CTX.P.x,CTX.P.z);alvo.reacaoDelay=0;alvo.tDano=0}}
  CTX.hudArma({pente:CTX.FZ.pente});
}
function updateFuzil(dt){
  CTX.FZ.ant=performance.now();
  const ape=CTX.walking&&!CTX.carro;
  CTX.$('slot').hidden=!ape||!CTX.FZ.tem;
  if(CTX.FZ.tem)CTX.$('slot').textContent=CTX.FZ.sel?`🔫 Fuzil ${CTX.FZ.pente}/${CTX.FZ.reserva}${CTX.FZ.rec?' ⟳':''}`:'✊ Punho';
  CTX.FZ.espera-=dt;CTX.FZ.coice*=Math.max(0,1-dt*18);traco.visible=CTX.FZ.espera>.09;
  if(CTX.FZ.rec&&(CTX.FZ.rec-=dt)<=0){CTX.FZ.rec=0;const n=Math.min(30-CTX.FZ.pente,CTX.FZ.reserva);CTX.FZ.pente+=n;CTX.FZ.reserva-=n;CTX.hudArma({pente:CTX.FZ.pente,reserva:CTX.FZ.reserva})}
  fuzil.visible=ape&&CTX.FZ.sel&&CTX.man.visible;
  mirarBtn.hidden=CTX.$('cruz').hidden=!fuzil.visible||CTX.FZ.menu;
  if(CTX.FZ.mira&&!fuzil.visible)mirar(false);
  const passo=Math.min(dt,.05)*7;CTX.FZ.k+=THREE.MathUtils.clamp((CTX.FZ.mira?1:0)-CTX.FZ.k,-passo,passo);
  CTX.FZ.giro-=dt;clarao.visible=fuzil.visible&&CTX.FZ.espera>.09;
  if(fuzil.visible&&(CTX.FZ.mira||CTX.FZ.gatilho||CTX.FZ.giro>0))CTX.man.rotation.y=CTX.yaw+Math.PI;
  if(!fuzil.visible){CTX.FZ.gatilho=false;return}
  const d=CTX.protagonista.osso('RightHand'),e=CTX.protagonista.osso('LeftHand');
  VF.set(Math.sin(CTX.man.rotation.y),0,Math.cos(CTX.man.rotation.y));
  if(d&&e){d.getWorldPosition(VD);e.getWorldPosition(VE);VE.sub(VD);if(VE.lengthSq()<.01)VE.copy(VF)}
  else{VD.copy(CTX.man.position).addScaledVector(VF,.3);VD.y+=1.1;VE.copy(VF)}
  if(CTX.FZ.mira)CTX.camera.getWorldDirection(VE);
  fuzil.position.copy(VD).addScaledVector(VF,-.05*CTX.FZ.coice);fuzil.lookAt(VE.add(fuzil.position));
  if(CTX.FZ.gatilho&&!CTX.FZ.menu&&!CTX.FZ.rec&&CTX.FZ.espera<=0){if(CTX.FZ.pente>0)disparar();else recarregar()}
}
;let roupa=0;CTX.som=undefined;CTX.espera=0;let spot;
function trocarRoupa(){
  roupa=(roupa+1)%CTX.ROUPAS.length;CTX.man.clear();
  const n=CTX.montarCorpo({...CTX.CFG,...CTX.ROUPAS[roupa]},CTX.PECA);CTX.man.add(n.quadril);
  Object.assign(CTX.jogador,n,{raiz:CTX.man});CTX.animar(CTX.jogador,0,0,0);
  CTX.protagonista.aplicar(roupa==0); /* roupa 0 = modelo GLB; as demais = boneco */
}
function bip(){
  CTX.som??=new AudioContext();CTX.som.resume();
  const o=CTX.som.createOscillator(),g=CTX.som.createGain(),t=CTX.som.currentTime;
  o.frequency.setValueAtTime(660,t);o.frequency.setValueAtTime(990,t+.09);
  g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);
  o.connect(g).connect(CTX.som.destination);o.start(t);o.stop(t+.26);
}
const botao=document.createElement('button');botao.hidden=true;
botao.style.cssText='position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:9;padding:12px 18px;border:0;border-radius:14px;background:#000b;color:#fff;font:600 15px system-ui';
document.body.append(botao);
botao.onclick=()=>spot?.f(botao);
addEventListener('keydown',e=>{if(e.code=='KeyF'&&!e.repeat&&!botao.hidden)spot?.f(botao)});
function updateAviso(){
  CTX.tetoLoja.visible=!(Math.abs(CTX.P.x-CTX.LOJA.x)<2.3&&Math.abs(CTX.P.z-CTX.LOJA.z)<1.8); /* teto some lá dentro */
  spot=CTX.walking&&!CTX.carro&&CTX.P.y>-1?CTX.SPOTS.find(s=>Math.hypot(CTX.P.x-s.x,CTX.P.z-s.z)<2.2):null;
  botao.hidden=!spot;
  if(spot&&performance.now()>CTX.espera&&botao.textContent!==spot.t)botao.textContent=spot.t;
  const b=CTX.$('entrar'),noCarro=CTX.walking&&!CTX.carro&&CTX.carroPerto(),naPorta=CTX.walking&&!CTX.carro&&!noCarro&&CTX.portaPerto();
  const noPortao=CTX.walking&&!CTX.carro&&!noCarro&&!naPorta&&CTX.pertoGaragem(),ver=noCarro||naPorta||noPortao;
  b.hidden=!ver;
  if(!ver)return;
  const txt=noPortao?(CTX.touch?'Toque aqui para ':'Pressione E ou toque aqui para ')+(CTX.GARAGEM.aberta?'fechar':'abrir')+' a garagem':naPorta?(CTX.touch?'Toque aqui para ':'Pressione E ou toque aqui para ')+(CTX.PORTA.aberta?'fechar':'abrir')+' a porta':CTX.carro?(CTX.touch?'Toque aqui para sair':'Pressione E ou toque aqui para sair')
    :(CTX.touch?'Toque aqui para entrar':'Pressione E ou toque aqui para entrar');
  if(b.textContent!==txt)b.textContent=txt;
}
}
