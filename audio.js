
import {CTX,ARQUIVOS} from './config.js';

export function audio1(){
CTX.somTiro=somTiro;
CTX.somRecarga=somRecarga;
CTX.vehicleAudio=vehicleAudio;

/* ===== vehicleAudio: Web Audio procedural ===== */
;CTX.A={ctx:null,mudo:false};
function iniciarAudio(){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!CTX.A.ctx){
    const c=CTX.A.ctx=new AC(),ganho=(v,dest)=>{const g=c.createGain();g.gain.value=v;g.connect(dest);return g};
    const osc=(tipo,f,dest)=>{const o=c.createOscillator();o.type=tipo;o.frequency.value=f;o.connect(dest);o.start();return o};
    CTX.A.geral=ganho(1,c.destination);CTX.A.motor=ganho(0,CTX.A.geral);
    CTX.A.filtro=c.createBiquadFilter();CTX.A.filtro.type='lowpass';CTX.A.filtro.connect(CTX.A.motor);
    CTX.A.o1=osc('sawtooth',45,CTX.A.filtro);CTX.A.o2=osc('triangle',23,CTX.A.filtro);
    CTX.A.buzina=ganho(0,CTX.A.geral);osc('square',405,CTX.A.buzina);osc('square',510,CTX.A.buzina);
    CTX.A.mar=ganho(0,CTX.A.geral);iniciarMar(c);iniciarTiro(c);iniciarRecarga(c);iniciarSirene(c);
    /* multidão: fonte -> filtro -> ganho -> geral (o botão de som já silencia) */
    CTX.A.multidao=ganho(0,CTX.A.geral);
    CTX.A.multFiltro=c.createBiquadFilter();CTX.A.multFiltro.type='lowpass';CTX.A.multFiltro.frequency.value=7000;CTX.A.multFiltro.Q.value=.5;
    CTX.A.multFiltro.connect(CTX.A.multidao);iniciarMultidao(c);
  }
  if(CTX.A.ctx.state=='suspended')CTX.A.ctx.resume();
}
for(const n of['pointerdown','pointerup','keydown'])addEventListener(n,iniciarAudio);
document.addEventListener('visibilitychange',()=>CTX.A.ctx&&(document.hidden?CTX.A.ctx.suspend():CTX.A.ctx.resume()));
/* som do mar: laço sem emenda (o fim se mistura com o começo por 2 s) */
/* rajada: um estampido do MP3 por bala; a cauda só sobra depois da última */
const TIRO={som:null,n:0,cauda:null};
async function iniciarTiro(c){
  try{
    const b=ARQUIVOS.get('tiro-mp3').slice(0);
    TIRO.som=await new Promise((ok,erro)=>c.decodeAudioData(b,ok,erro));
  }catch(e){console.warn('Som de tiro indisponível.',e)}
}
function trechoTiro(de,dur,quando,fade){
  const c=CTX.A.ctx,f=c.createBufferSource(),g=c.createGain();f.buffer=TIRO.som;
  g.gain.setValueAtTime(0,quando);g.gain.linearRampToValueAtTime(.8,quando+.003);
  g.gain.setValueAtTime(.8,quando+dur-fade);g.gain.linearRampToValueAtTime(0,quando+dur);
  f.connect(g).connect(CTX.A.geral);f.start(quando,de,dur);return f;
}
function somTiro(){
  if(!TIRO.som||!CTX.A.ctx){CTX.tom('sawtooth',230,40,.12,.3);return}
  if(CTX.A.mudo)return;
  const t=CTX.A.ctx.currentTime;TIRO.cauda?.stop();
  trechoTiro([.783,1.232][TIRO.n++&1],.19,t,.06);
  TIRO.cauda=trechoTiro(1.8,.8,t+.16,.5);
}
/* recarga: começa 0,1 s depois, para o último clique fechar junto com o pente cheio (1,4 s) */
let recargaSom=null;
async function iniciarRecarga(c){
  try{
    const b=ARQUIVOS.get('recarga-mp3').slice(0);
    recargaSom=await new Promise((ok,erro)=>c.decodeAudioData(b,ok,erro));
  }catch(e){console.warn('Som de recarga indisponível.',e)}
}
function somRecarga(){
  if(!recargaSom||!CTX.A.ctx){CTX.tom('square',700,200,.08,.15);return}
  if(CTX.A.mudo)return;
  const f=CTX.A.ctx.createBufferSource();f.buffer=recargaSom;f.connect(CTX.A.geral);f.start(CTX.A.ctx.currentTime+.1);
}
/* laço da sirene: só o trecho com som, emendado por crossfade */
;CTX.sireneGanho=null;
async function iniciarSirene(c){
  try{
    const b=ARQUIVOS.get('sirene-mp3').slice(0);
    const som=await new Promise((ok,erro)=>c.decodeAudioData(b,ok,erro));
    const sr=som.sampleRate,ch=som.getChannelData(0);let i0=0,i1=ch.length-1;
    while(i0<i1&&Math.abs(ch[i0])<.1)i0++;while(i1>i0&&Math.abs(ch[i1])<.1)i1--;
    const f=Math.floor(sr*.12),n=i1-i0-f,laco=c.createBuffer(som.numberOfChannels,n,sr);
    for(let k=0;k<som.numberOfChannels;k++){
      const de=som.getChannelData(k).subarray(i0,i1),para=laco.getChannelData(k);
      para.set(de.subarray(0,n));
      for(let i=0;i<f;i++){const a=i/f*Math.PI/2;para[i]=de[i]*Math.sin(a)+de[n+i]*Math.cos(a)}
    }
    const fonte=c.createBufferSource(),g=c.createGain();g.gain.value=0;fonte.buffer=laco;fonte.loop=true;
    fonte.connect(g).connect(CTX.A.geral);fonte.start();CTX.sireneGanho=g;
  }catch(e){console.warn('Som de sirene indisponível.',e)}
}
async function iniciarMar(c){
  try{
    const b=ARQUIVOS.get('mar-mp3').slice(0);

    const som=await new Promise((ok,erro)=>c.decodeAudioData(b,ok,erro));
    const f=Math.floor(som.sampleRate*2),n=som.length-f,laco=c.createBuffer(som.numberOfChannels,n,som.sampleRate);
    for(let k=0;k<som.numberOfChannels;k++){
      const de=som.getChannelData(k),para=laco.getChannelData(k);
      para.set(de.subarray(0,n));
      for(let i=0;i<f;i++){const a=i/f*Math.PI/2;para[i]=de[i]*Math.sin(a)+de[n+i]*Math.cos(a)}
    }
    const fonte=c.createBufferSource();fonte.buffer=laco;fonte.loop=true;fonte.connect(CTX.A.mar);fonte.start();
    
  }catch(e){console.warn('Som do mar indisponível.',e)}
}
/* mais alto perto da água, abafado dentro das casas */
function volumeDoMar(){
  const o=CTX.carro?CTX.carro.g.position:CTX.walking?CTX.P:CTX.camera.position;
  const perto=Math.min(1,Math.max(0,1-(48-o.z)/70));
  return(.035+.22*perto*perto)*(CTX.walking&&!CTX.carro&&CTX.isInsideHouse(o.x,o.z)?.35:1);
}
/* ===== som de multidão (./som_multidao.mp3) ===== */
const DIST_MAX_MULTIDAO=38,VOLUME_MAX_MULTIDAO=.12,RAIO_NPC2=22*22;
async function iniciarMultidao(c){
  try{
    let dados;
    const tag=document.getElementById('multidao-mp3');
    if(tag){ /* versão com o áudio embutido */
      const bin=atob(tag.textContent.trim()),b=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);
      dados=b.buffer;
    }else{
      if(location.protocol==='file:')return; /* o navegador bloqueia fetch em file:// */
      const r=await fetch('./som_multidao.mp3');
      if(!r.ok)return;
      dados=await r.arrayBuffer();
    }
    const orig=await new Promise((ok,erro)=>c.decodeAudioData(dados,ok,erro));
    /* mono (metade da memória), emenda de 2 s e normalização: a gravação é muito baixa */
    const f=Math.floor(orig.sampleRate*2),n=orig.length-f;
    if(n<=f)return;
    const e=orig.getChannelData(0),d=orig.getChannelData(orig.numberOfChannels>1?1:0);
    const laco=c.createBuffer(1,n,orig.sampleRate),para=laco.getChannelData(0);
    for(let i=0;i<n;i++)para[i]=(e[i]+d[i])*.5;
    for(let i=0;i<f;i++){const a=i/f*Math.PI/2;para[i]=para[i]*Math.sin(a)+(e[n+i]+d[n+i])*.5*Math.cos(a)}
    let pico=0;
    for(let i=0;i<n;i++){const v=Math.abs(para[i]);if(v>pico)pico=v}
    if(pico>0){const k=Math.min(8,.9/pico);for(let i=0;i<n;i++)para[i]*=k}
    const fonte=c.createBufferSource();fonte.buffer=laco;fonte.loop=true;fonte.connect(CTX.A.multFiltro);fonte.start();
    tag?.remove();
  }catch(e){/* sem o áudio, o jogo segue normalmente */}
}
/* 1 no centro, 0 a partir de DIST_MAX_MULTIDAO */
const pertoMultidao=(dx,dz)=>{const d2=dx*dx+dz*dz;return d2>=DIST_MAX_MULTIDAO*DIST_MAX_MULTIDAO?0:1-Math.sqrt(d2)/DIST_MAX_MULTIDAO};
function volumeDaMultidao(){
  const o=CTX.carro?CTX.carro.g.position:CTX.walking?CTX.P:CTX.controls.target,x=o.x,y=o.y,z=o.z;
  /* garagem subterrânea, casa e garagem da casa: silêncio */
  if(y<-1)return 0;
  if(CTX.walking&&!CTX.carro&&(CTX.isInsideHouse(x,z)||(x>CTX.GARAGEM.x0&&x<CTX.GARAGEM.x1&&z>CTX.GARAGEM.z0&&z<CTX.GARAGEM.z1)))return 0;
  /* some entre 3 m e 6 m de altura (morro, mirante, Cristo) */
  const altura=Math.min(1,Math.max(0,(6-y)/3));
  if(!altura)return 0;
  /* zonas: praça, calçadão (faixa ao longo de X) e shopping (dentro, ou vazando pela porta) */
  let k=Math.max(
    pertoMultidao(x,z-17),
    pertoMultidao(x-Math.max(-30,Math.min(30,x)),z-33),
    CTX.naEmpresa(x,z)?1:pertoMultidao(x-CTX.EMP.porta,z-CTX.EMP.z1));
  /* pedestres em estado normal por perto */
  let n=0;
  for(let i=0;i<CTX.pedestres.length;i++){
    const p=CTX.pedestres[i];
    if(p.estado!=='normal'||p.atropelado)continue;
    const q=p.j.raiz.position,dx=q.x-x,dz=q.z-z;
    if(dx*dx+dz*dz<=RAIO_NPC2)n++;
  }
  k=Math.max(k,Math.min(1,Math.max(0,(n-1)/8)));
  k*=altura;
  return k*k*VOLUME_MAX_MULTIDAO*(CTX.carro?.45:1);
}
function vehicleAudio(){
  CTX.buzinando=!!CTX.carro&&!!(CTX.keys.KeyH||CTX.segurado('buz'));
  const x=Math.min(.999,Math.abs(CTX.V.v)/18)*4,marcha=Math.floor(x),rpm=CTX.carro?.22+.78*(x-marcha):0;
  if(CTX.A.ctx){
    const t=CTX.A.ctx.currentTime,f=42+rpm*85+marcha*9+(CTX.TUN.boost?70:0);
    CTX.A.geral.gain.setTargetAtTime(CTX.A.mudo?0:1,t,.02);
    CTX.A.mar.gain.setTargetAtTime(volumeDoMar(),t,.4);
    CTX.A.multidao.gain.setTargetAtTime(volumeDaMultidao(),t,.5);
    CTX.A.multFiltro.frequency.setTargetAtTime(CTX.carro?1400:7000,t,.3);
    CTX.A.motor.gain.setTargetAtTime(CTX.carro?(CTX.V.gas?.085:.04):0,t,.08);
    CTX.A.o1.frequency.setTargetAtTime(f,t,.06);CTX.A.o2.frequency.setTargetAtTime(f*.5,t,.06);
    CTX.A.filtro.frequency.setTargetAtTime(220+rpm*900+(CTX.V.gas?300:0)+(CTX.TUN.boost?1400:0),t,.08);
    CTX.A.buzina.gain.setTargetAtTime(CTX.buzinando?.07:0,t,.01);
  }
  return rpm;
}
}
