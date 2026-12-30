// Modo Realista: sombras, reflexos, texturas e cor de cinema (liga/desliga no botão)
(()=>{
let on=localStorage.getItem('realista')==='1',n=0,face_=0;
const celular=true; // sombra de 1024 para todos
// reflexo de estúdio/céu, usado na garagem e no cenário
const face=i=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 const d=g.createLinearGradient(0,0,0,128);
 if(i===2){g.fillStyle='#9fc4f0';g.fillRect(0,0,128,128)}else if(i===3){g.fillStyle='#35332f';g.fillRect(0,0,128,128)}
 else{d.addColorStop(0,'#8fb6e8');d.addColorStop(.5,'#eef2f6');d.addColorStop(.52,'#6a655e');d.addColorStop(1,'#2a2825');g.fillStyle=d;g.fillRect(0,0,128,128)}
 g.fillStyle='#fff';if(i===2){g.fillRect(20,30,88,16);g.fillRect(20,82,88,16)}else if(i!==3)g.fillRect(24,26,80,8);return c};
const estudio=new T.CubeTexture([0,1,2,3,4,5].map(face));estudio.needsUpdate=true;
// reflexo ao vivo do cenário no seu carro
const alvo_=new T.WebGLCubeRenderTarget(128),espelho=new T.CubeCamera(1,500,alvo_);
function textura(base,var_,pedras,rep){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256);
 for(let i=0;i<im.data.length;i+=4){const v=base+(Math.random()-.5)*var_+(Math.random()<pedras?45:0);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}
 g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());return t}
const asfalto=textura(215,70,.04,1),solo=textura(205,100,.01,1);
function uvChao(m){const g=m.geometry;if(g.userData.uvReal)return;g.userData.uvReal=1;m.updateMatrixWorld(true);const p=g.attributes.position,v=new T.Vector3(),uv=[];
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);uv.push(v.x/7,v.z/7)}g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))}
function aplica(){const meus=new Set();carro?.traverse(o=>meus.add(o));
 sc.traverse(m=>{if(!m.isMesh)return;const a=m.material;if(!a||!(a.isMeshPhongMaterial||a.isMeshLambertMaterial))return;
  const o=a.userData.o||(a.userData.o={map:a.map,env:a.envMap,r:a.reflectivity,c:a.combine,s:a.shininess});
  const k=m.userData.k,g=m.geometry;let env=o.env,r=o.r,mapa_=o.map,estrada_=false;
  if(on){
   const brilho={vidro:.55,roda:.6,lataria:.36,capo:.36,teto:.36,dianteira:.22,traseira:.22,kit:.2,saia:.15,aerofolio:.2,retrovisor:.3}[k];
   const piso=m.parent===cena&&!m.isInstancedMesh;
   const estrada=k==='rua'||(piso&&g.type==='BufferGeometry'&&g.index&&!g.attributes.color);
   const terra=piso&&g.parameters?.width>1000;
   if(brilho){env=meus.has(m)&&dirigindo?alvo_.texture:estudio;r=brilho;a.combine=T.MixOperation;if(a.isMeshPhongMaterial)a.shininess=160}
   estrada_=!!(estrada||terra);
   if(estrada||terra){uvChao(m);mapa_=estrada?asfalto:solo}
  }else{a.combine=o.c;if(o.s!=null)a.shininess=o.s}
  const muda=a.envMap!==env||a.map!==mapa_||m.userData.real!==on;
  a.envMap=env;a.reflectivity=r;a.map=mapa_;m.userData.real=on;
  m.castShadow=on&&!m.userData.semSombra&&!a.transparent&&k!=='rua'&&k!=='faixa'&&!estrada_&&m!==instancias.faixa;a.shadowSide=on?T.BackSide:null;m.receiveShadow=on;
  if(muda)a.needsUpdate=true})}
sc.add(sol.target);const s=sol.shadow;s.mapSize.setScalar(celular?1024:2048);s.bias=-.0004;s.normalBias=.04;
const render0=R.render.bind(R);let estava=false;
R.render=(cen,c)=>{if(!on||cen!==sc||c!==cam)return render0(cen,c);
 if(n++%60===0||dirigindo!==estava){estava=dirigindo;aplica()}
 const pos=sol.position.clone(),si=sol.intensity,hi=hemi.intensity,alc=dirigindo?32:7;
 const dir=pos.clone().normalize();dir.y=Math.max(dir.y,.75);dir.normalize();
 // prende a área da sombra na grade do mapa para as bordas não tremerem
 const lado=new T.Vector3(0,1,0).cross(dir).normalize(),cima=dir.clone().cross(lado),px_=alc*2/s.mapSize.x,p=carro.position,alvoS=p.clone();
 for(const e of[lado,cima]){const d=p.dot(e);alvoS.addScaledVector(e,Math.round(d/px_)*px_-d)}
 sol.target.position.copy(alvoS);sol.target.updateMatrixWorld();sol.position.copy(dir).multiplyScalar(60).add(alvoS);s.normalBias=dirigindo?.08:.02;
 const k=s.camera;if(k.right!==alc){k.left=k.bottom=-alc;k.right=k.top=alc;k.far=150;k.updateProjectionMatrix()}
 sol.intensity=si*1.45;hemi.intensity=hi*.8;
 // sombra atualiza quadro sim, quadro não
 R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=n%2===0;
 // reflexo: só uma das 6 faces por vez
 if(!window.LEVE&&dirigindo&&n%12===1){const v=carro.visible,fundo=sc.background,sombras=R.shadowMap.needsUpdate,antes_=R.getRenderTarget();carro.visible=false;sc.background=sc.fog?sc.fog.color:null;
  espelho.position.copy(carro.position);espelho.position.y+=1.2;espelho.updateMatrixWorld(true);R.shadowMap.needsUpdate=false;
  R.setRenderTarget(alvo_,face_);render0(sc,espelho.children[face_]);R.setRenderTarget(antes_);face_=(face_+1)%6;R.shadowMap.needsUpdate=sombras;carro.visible=v;sc.background=fundo}
 render0(cen,c);sol.position.copy(pos);sol.intensity=si;hemi.intensity=hi};
// chão invisível que só recebe sombra, para o carro na garagem
const sombra=new T.Mesh(new T.PlaneGeometry(30,9),new T.ShadowMaterial({opacity:.45}));sombra.rotation.x=-Math.PI/2;sombra.position.y=.012;sombra.receiveShadow=true;rua.add(sombra);
const botoes=[];
// filtro cinematográfico: cor no canvas e bordas escuras por baixo dos botões
const filme=document.createElement('div');filme.style.cssText='position:fixed;inset:0;pointer-events:none;display:none;background:radial-gradient(ellipse at 50% 48%,#0000 52%,#000a 115%),linear-gradient(#10405a26,#0000 45%,#ff8a3018)';$('v').after(filme);
function liga(v){on=v;R.setPixelRatio(v?Math.min(devicePixelRatio,1)*.85:Math.min(devicePixelRatio,2));size();if(!v)R.shadowMap.autoUpdate=true;localStorage.setItem('realista',v?'1':'0');R.shadowMap.enabled=v;R.shadowMap.type=T.PCFShadowMap;sol.castShadow=v;
 R.toneMapping=v?T.ACESFilmicToneMapping:T.NoToneMapping;R.toneMappingExposure=1.25;sombra.visible=v;filme.style.display=v?'block':'none';$('v').style.filter=v?'contrast(1.12) saturate(1.12) sepia(.12)':'';aplica();
 sc.traverse(m=>{if(m.material)m.material.needsUpdate=true});
 botoes.forEach(b=>b.textContent='Modo Realista: '+(v?'ligado':'desligado'))}
for(const pai of[$('m1'),menuP]){const b=document.createElement('button');b.onclick=()=>{liga(!on);b.blur()};pai.appendChild(b);botoes.push(b)}
liga(on);
})();
