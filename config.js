import * as THREE from 'three';
export const CTX={};
/* bytes dos arquivos, preenchido por main.js antes da montagem */
export const ARQUIVOS=new Map();
let liberar;
export const pronto=new Promise(r=>liberar=r);
export const concluir=()=>liberar();

export function config1(){
;CTX.GAME_STATE={mode:"cinematic",inCar:false,car:null,speedKmh:0,time:0};
const ganchos={};
window.GAME={state:CTX.GAME_STATE,on:(n,f)=>(ganchos[n]??=[]).push(f)};
;CTX.emit=(n,a)=>{for(const f of ganchos[n]||[])try{f(a,CTX.GAME_STATE)}catch(e){console.error(e)}};


/* ===== CONFIGURAÇÃO DO CENÁRIO ===== */
;CTX.SCENARIO_QUALITY={
  enableWires:true,       // fiação aérea e varais
  enableExtraLights:true, // luzes de becos/igreja, halos e 2 PointLights
  enableMicroProps:true   // vasos, placas, caixotes e lixeiras de viela
};
;CTX.MOB=matchMedia('(pointer:coarse)').matches;
/* ===== perfil de desempenho: ?preset=60fps|quality  ?fps=1 ===== */
;CTX.URLP=new URLSearchParams(location.search);CTX.PRESET=CTX.URLP.get('preset')||'auto';
;CTX.perfConfig=window.perfConfig={
  preset:CTX.PRESET,
  maxDpr:CTX.PRESET=='60fps'?1:2,
  shadows:'directional', /* 'off' | 'blob' | 'directional' */
  bloom:CTX.PRESET=='quality'||(CTX.PRESET=='auto'&&!CTX.MOB),
  showFps:CTX.URLP.get('fps')=='1'
};
;CTX.dpr=()=>Math.min(window.devicePixelRatio||1,CTX.perfConfig.maxDpr);

;CTX.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
CTX.renderer.setPixelRatio(CTX.dpr());
CTX.renderer.outputColorSpace=THREE.SRGBColorSpace;
CTX.renderer.shadowMap.enabled=false;
CTX.renderer.shadowMap.type=THREE.BasicShadowMap;
CTX.renderer.toneMapping=THREE.ACESFilmicToneMapping;
document.body.prepend(CTX.renderer.domElement);
;CTX.scene=new THREE.Scene();
}
