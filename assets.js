import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {clone as clonarEsqueleto} from 'three/addons/utils/SkeletonUtils.js';
import {CTX,ARQUIVOS} from './config.js';

export function assets1(){
CTX.tex=tex;

/* ===== AssetRegistry + AssetCache (memória + IndexedDB) ===== */
const AssetCache=(()=>{
  let banco;
  const abrir=()=>banco??=new Promise(ok=>{
    const prazo=setTimeout(()=>ok(null),1500); /* nunca trava o jogo */
    const fim=v=>{clearTimeout(prazo);ok(v)};
    try{
      const r=indexedDB.open('cidade-brasileira-3d',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('assets');
      r.onsuccess=()=>fim(r.result);r.onerror=r.onblocked=()=>fim(null);
    }catch(e){fim(null)}
  });
  const op=async(modo,f)=>{
    const db=await abrir();if(!db)return;
    return new Promise(ok=>{
      try{
        const t=db.transaction('assets',modo),r=f(t.objectStore('assets'));
        t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>ok();
      }catch(e){ok()}
    });
  };
  return{
    ler:k=>op('readonly',s=>s.get(k)),
    apagar:k=>op('readwrite',s=>s.delete(k)),
    /* grava e remove as versões antigas do mesmo id */
    gravar:(id,k,v)=>op('readwrite',s=>{
      s.delete(IDBKeyRange.bound(id+'@',id+'@\uffff'));s.put(v,k);
    }),
    limpar:()=>op('readwrite',s=>s.clear())
  };
})();
;CTX.Assets=(()=>{
  const defs=new Map(),memoria=new Map(),protegidos=new WeakSet(),origem={};
  function proteger(o){
    if(!o)return o;
    if(o.isTexture||o.isBufferGeometry){protegidos.add(o);return o}
    if(o.isMaterial){protegidos.add(o);for(const v of Object.values(o))if(v?.isTexture)protegidos.add(v);return o}
    o.traverse?.(n=>{if(n.geometry)proteger(n.geometry);if(n.material)[].concat(n.material).forEach(proteger)});
    return o;
  }
  /* asset já pronto em memória (procedural) */
  const guardar=(id,valor)=>(memoria.set(id,Promise.resolve(valor)),proteger(valor),valor);
  /* asset binário: {versao(), produzir() -> dado gravável, montar(dado) -> objeto} */
  const registrar=(id,def)=>{defs.set(id,def);memoria.delete(id)};
  async function carregar(id){
    const d=defs.get(id);if(!d)throw new Error('asset não registrado: '+id);
    const chave=id+'@'+d.versao(),salvo=await AssetCache.ler(chave);
    if(salvo){
      try{const o=await d.montar(salvo);origem[id]='indexeddb';d.liberar?.();return o}
      catch(e){console.warn('Cache inválido, recriando:',id,e);await AssetCache.apagar(chave)}
    }
    const dado=await d.produzir(),o=await d.montar(dado);
    origem[id]='origem';d.liberar?.();
    AssetCache.gravar(id,chave,dado);
    return o;
  }
  function obter(id){
    if(!memoria.has(id))memoria.set(id,carregar(id).catch(e=>{memoria.delete(id);throw e}));
    return memoria.get(id);
  }
  /* cópia independente de um personagem (geometria e material compartilhados) */
  async function clonar(id){
    const g=await obter(id),copia=clonarEsqueleto(g.scene??g);
    return{cena:copia,clips:g.animations??[]};
  }
  /* remove da cena; só libera da GPU o que não é compartilhado */
  function descartar(obj,mixer){
    if(!obj)return;
    mixer?.stopAllAction();mixer?.uncacheRoot(obj);obj.removeFromParent();
    obj.traverse(n=>{
      n.skeleton?.dispose();
      if(n.geometry&&!protegidos.has(n.geometry))n.geometry.dispose();
      for(const m of [].concat(n.material??[]))if(!protegidos.has(m)){
        for(const v of Object.values(m))if(v?.isTexture&&!protegidos.has(v))v.dispose();
        m.dispose();
      }
    });
  }
  /* fontes: bloco Base64 do HTML ou arquivo em /assets */
  const base64=id=>({versao:()=>'2-'+(ARQUIVOS.get(id)?.byteLength??0),liberar:()=>{},produzir:()=>{
    const b=ARQUIVOS.get(id);if(!b)throw new Error('arquivo ausente: '+id);
    return b.slice(0);
  }});





  const arquivo=(url,versao='1')=>({versao:()=>versao,produzir:async()=>{
    const r=await fetch(url);if(!r.ok)throw new Error(r.status+' '+url);return r.arrayBuffer();
  }});
  return{registrar,obter,guardar,clonar,descartar,proteger,base64,arquivo,origem,
    listar:()=>[...new Set([...defs.keys(),...memoria.keys()])],limparCache:AssetCache.limpar};
})();
window.Assets=CTX.Assets;
let nTex=0;
function tex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return CTX.Assets.guardar('textura:'+(++nTex),t);
}
CTX.scene.background=CTX.tex(4,256,g=>{
  const d=g.createLinearGradient(0,0,0,256);
  [[0,'#4d5c99'],[.4,'#b77f9e'],[.7,'#f4a26f'],[1,'#ffd9a0']].forEach(s=>d.addColorStop(...s));
  g.fillStyle=d;g.fillRect(0,0,4,256);
});

;CTX.camera=new THREE.PerspectiveCamera(32,1,1,1500);
;CTX.controls=new OrbitControls(CTX.camera,CTX.renderer.domElement);
CTX.controls.target.set(0,2,-2);
CTX.camera.position.set(95,80,150);
CTX.controls.enableDamping=true;
CTX.controls.maxPolarAngle=1.45;
CTX.controls.minDistance=35;CTX.controls.maxDistance=420;
CTX.controls.autoRotate=true;CTX.controls.autoRotateSpeed=.35;
CTX.controls.addEventListener('start',()=>CTX.controls.autoRotate=false);
}
