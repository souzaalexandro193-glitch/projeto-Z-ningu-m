
import {CTX,ARQUIVOS,concluir} from './config.js';
import * as config from './config.js';
import * as assets from './assets.js';
import * as world from './world.js';
import * as interiors from './interiors.js';
import * as npcs from './npcs.js';
import * as vehicles from './vehicles.js';
import * as player from './player.js';
import * as hud from './hud.js';
import * as audio from './audio.js';

export function main1(){

CTX.renderer.setAnimationLoop(()=>{
  CTX.mapa(performance.now());
  const raw=CTX.clock.getDelta(),dt=Math.min(raw,.05);CTX.t+=dt;
  CTX.protagonista.update(dt);CTX.updateSoco(dt);
  const phase=CTX.t%12;CTX.green.x=phase<4.5;CTX.green.z=phase>6&&phase<10.5;CTX.nQuadro++;
  let iC=0;
  for(const c of CTX.cars){
    if(c.modo!='transito')continue;
    iC++;
    if(CTX.walking&&(c.g.position.x-CTX.P.x)**2+(c.g.position.z-CTX.P.z)**2>10000)continue;
    const faixa=CTX.FAIXA[c.axis],min=faixa[0],max=faixa[1],len=max-min;
    if(c.fator===undefined||(CTX.nQuadro+iC)%2==0){
    const passo=c.v*dt*2;let move=passo;
    if(!CTX.green[c.axis])for(const s of c.axis=='x'?CTX.SX:CTX.SZ){
      const d=(s-c.pos)*c.dir-CTX.MR-1.3;
      if(d>=0&&d<move)move=d;
    }
    for(const o of CTX.cars){
      if(o===c||o.modo!='transito'||o.axis!=c.axis||o.lane!=c.lane)continue;
      const gap=(((o.pos-c.pos)*c.dir)%len+len)%len;
      if(gap<3)move=0;
    }
    if(CTX.walking&&!CTX.carro&&CTX.P.y<1.5){
      const ahead=((c.axis=='x'?CTX.P.x:CTX.P.z)-c.pos)*c.dir,off=Math.abs((c.axis=='x'?CTX.P.z:CTX.P.x)-c.lane);
      if(off<1.1&&ahead>0&&ahead<3)move=0;
    }
    for(const o of CTX.cars){
      if(o.modo=='transito')continue;
      const q=o.g.position,ahead=((c.axis=='x'?q.x:q.z)-c.pos)*c.dir,off=Math.abs((c.axis=='x'?q.z:q.x)-c.lane);
      if(q.y<1.5&&off<1.6&&ahead>0&&ahead<3.2)move=0;
    }
    c.fator=passo?move/passo:0;
    }
    c.pos+=c.v*dt*c.fator*c.dir;
    if(c.pos>max)c.pos-=len;
    if(c.pos<min)c.pos+=len;
    c.g.position.set(c.axis=='x'?c.pos:c.lane,0,c.axis=='x'?c.lane:c.pos);
    c.g.scale.setScalar(Math.max(.01,Math.min(1,(c.pos-min)/1.5,(max-c.pos)/1.5)));
  }
  CTX.agua.uniforms.uT.value=CTX.t;
  CTX.boats.forEach((b,i)=>{b.position.y=.12*Math.sin(CTX.t*1.5+i*2);b.rotation.z=.05*Math.sin(CTX.t+i)});
  CTX.updatePedestres(dt);
  if(!CTX.carro){if(CTX.walking)CTX.updateWalk(dt);else CTX.controls.update()}
  CTX.updateVehicle(dt,CTX.t);
  CTX.updateAtropelo(dt);
  CTX.updateAviso();
  CTX.updateFuzil(Math.min(.05,(performance.now()-CTX.FZ.ant)/1000));
  CTX.updateCasa(dt);
  CTX.updateGaragem(dt);
  CTX.updateEmpresa(dt);
  CTX.updateRecepcionista(dt);
  CTX.updateEnfermeira(dt);
  CTX.updateCaixa(dt);
  CTX.atualizarDebug();
  if(CTX.walking)CTX.seguirSol(CTX.P,32);else CTX.seguirSol(CTX.controls.target,95);
  CTX.GAME_STATE.time=CTX.t;CTX.GAME_STATE.mode=CTX.carro?'driving':CTX.walking?'walking':'cinematic';
  if(CTX.carro)CTX.GAME_STATE.speedKmh=CTX.kmhAntes||0;
  CTX.emit('update',dt);
  CTX.desenhar(raw);
});
}

const FONTES={
 "soco-fbx": "./soco.fbx",
 "npc-fbx": "./soco_npc.fbx",
 "dano-fbx": "./dano_soco.fbx",
 "multidao-mp3": "./som_multidao.mp3",
 "tiro-mp3": "./assets/tiro.mp3",
 "recarga-mp3": "./assets/recarga.mp3",
 "sirene-mp3": "./assets/sirene.mp3",
 "mar-mp3": "./assets/som_mar.mp3",
 "glb": "./assets/protagonista.glb",
 "rifle-fbx": "./rifle_anim.fbx",
 "mirar-fbx": "./mirar.fbx",
 "atirar-fbx": "./atirar.fbx"
};
const barra=document.getElementById('cargaBarra'),pct=document.getElementById('cargaPct'),etapa=document.getElementById('cargaEtapa');
function progresso(p,txt){barra.style.width=pct.textContent=Math.round(p)+'%';if(txt)etapa.textContent=txt}
/* rAF para pintar a barra; o timeout evita parar com a aba em segundo plano */
const nextFrame=()=>new Promise(r=>{let f=false;const ok=()=>{if(!f){f=true;r()}};requestAnimationFrame(()=>setTimeout(ok));setTimeout(ok,120)});
const PASSOS=[
  ["Preparando o motor...",config.config1],
  ["Carregando texturas...",assets.assets1],
  ["Construindo cidade...",world.world1],
  ["Montando os prédios...",interiors.interiors1],
  ["Construindo cidade...",world.world2],
  ["Preparando personagens...",npcs.npcs1],
  ["Construindo cidade...",world.world3],
  ["Preparando veículos...",vehicles.vehicles1],
  ["Montando os prédios...",interiors.interiors2],
  ["Preparando o protagonista...",player.player1],
  ["Preparando personagens...",npcs.npcs2],
  ["Preparando o protagonista...",player.player2],
  ["Montando o HUD...",hud.hud1],
  ["Preparando o protagonista...",player.player3],
  ["Preparando veículos...",vehicles.vehicles2],
  ["Montando o HUD...",hud.hud2],
  ["Preparando o áudio...",audio.audio1],
  ["Preparando veículos...",vehicles.vehicles3],
  ["Preparando personagens...",npcs.npcs3],
  ["Preparando veículos...",vehicles.vehicles4],
  ["Preparando o protagonista...",player.player4],
  ["Construindo cidade...",world.world4],
  ["Preparando veículos...",vehicles.vehicles5],
  ["Montando o HUD...",hud.hud3],
  ['Finalizando...',main1]
];
async function iniciar(){
  let feitos=0;const lista=Object.entries(FONTES);
  progresso(0,'Baixando modelos e sons...');
  await Promise.all(lista.map(async([id,url])=>{
    try{const r=await fetch(url);if(!r.ok)throw new Error(r.status);ARQUIVOS.set(id,await r.arrayBuffer())}
    catch(e){console.warn('Arquivo indisponível:',url,e)}
    progresso(++feitos/lista.length*40);
  }));
  for(let i=0;i<PASSOS.length;i++){
    progresso(40+i/PASSOS.length*60,PASSOS[i][0]);await nextFrame();
    PASSOS[i][1]();
  }
  concluir();progresso(100,'Pronto!');await nextFrame();
  document.getElementById('carga').remove();
}
iniciar().catch(e=>{console.error(e);etapa.textContent='Erro ao carregar: '+e.message});
