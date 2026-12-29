// Modo Realista: sombras, reflexos, texturas e cor de cinema (liga/desliga no botão)
(()=>{
let on=localStorage.getItem('realista')==='1',n=0,face_=0;
const celular=matchMedia('(pointer:coarse)').matches;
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
  m.castShadow=on&&!a.transparent&&k!=='rua'&&k!=='faixa'&&!estrada_&&m!==instancias.faixa;a.shadowSide=on?T.BackSide:null;m.receiveShadow=on;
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
 R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
 // reflexo: só uma das 6 faces por vez
 if(dirigindo&&n%6===1){const v=carro.visible,fundo=sc.background,sombras=R.shadowMap.needsUpdate,antes_=R.getRenderTarget();carro.visible=false;sc.background=sc.fog?sc.fog.color:null;
  espelho.position.copy(carro.position);espelho.position.y+=1.2;espelho.updateMatrixWorld(true);R.shadowMap.needsUpdate=false;
  R.setRenderTarget(alvo_,face_);render0(sc,espelho.children[face_]);R.setRenderTarget(antes_);face_=(face_+1)%6;R.shadowMap.needsUpdate=sombras;carro.visible=v;sc.background=fundo}
 render0(cen,c);sol.position.copy(pos);sol.intensity=si;hemi.intensity=hi};
// chão invisível que só recebe sombra, para o carro na garagem
const sombra=new T.Mesh(new T.PlaneGeometry(30,9),new T.ShadowMaterial({opacity:.45}));sombra.rotation.x=-Math.PI/2;sombra.position.y=.012;sombra.receiveShadow=true;rua.add(sombra);
const botoes=[];
// filtro cinematográfico: cor no canvas e bordas escuras por baixo dos botões
const filme=document.createElement('div');filme.style.cssText='position:fixed;inset:0;pointer-events:none;display:none;background:radial-gradient(ellipse at 50% 48%,#0000 52%,#000a 115%),linear-gradient(#10405a26,#0000 45%,#ff8a3018)';$('v').after(filme);
function liga(v){on=v;R.setPixelRatio(v?Math.min(devicePixelRatio,1)*.85:Math.min(devicePixelRatio,2));size();if(!v)R.shadowMap.autoUpdate=true;localStorage.setItem('realista',v?'1':'0');R.shadowMap.enabled=v;R.shadowMap.type=T.PCFSoftShadowMap;sol.castShadow=v;
 R.toneMapping=v?T.ACESFilmicToneMapping:T.NoToneMapping;R.toneMappingExposure=1.25;sombra.visible=v;filme.style.display=v?'block':'none';$('v').style.filter=v?'contrast(1.12) saturate(1.12) sepia(.12)':'';aplica();
 sc.traverse(m=>{if(m.material)m.material.needsUpdate=true});
 botoes.forEach(b=>b.textContent='Modo Realista: '+(v?'ligado':'desligado'))}
for(const pai of[$('m1'),menuP]){const b=document.createElement('button');b.onclick=()=>{liga(!on);b.blur()};pai.appendChild(b);botoes.push(b)}
liga(on);
})();

// Detalhes: natureza, fogo e fumaça, câmeras, interior, barro, lataria de rali
(()=>{
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),al=()=>Math.random()-.5;
// junta várias peças numa geometria só
function junta(l){const p=[],n=[];for(let g of l){if(g.index)g=g.toNonIndexed();p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g}
function folhas(pos,nor){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g}
function folha(P,N,c,t){const u=V(al(),al(),al()).normalize().multiplyScalar(t),w=V(al(),al(),al()).cross(u).normalize().multiplyScalar(t*.5),n=c.clone().normalize();n.y+=.5;n.normalize();
 for(const q of[c.clone().add(u),c.clone().add(w),c.clone().sub(u),c.clone().add(u),c.clone().sub(u),c.clone().sub(w)]){P.push(q.x,q.y,q.z);N.push(n.x,n.y,n.z)}}
// copa: cachos de folhas separadas
const cp=[],cn=[];for(let i=0;i<14;i++){const c=V(al(),al(),al()).normalize().multiplyScalar(.4+Math.random()*.55);for(let j=0;j<16;j++)folha(cp,cn,c.clone().add(V(al(),al(),al()).multiplyScalar(.5)),.14)}
formas.copa=folhas(cp,cn);
// tronco com galhos (medidas antes da escala .7 x 3 x .7)
function galho(a,b,r){const d=b.clone().sub(a),g=new T.CylinderGeometry(r*.4,r,d.length(),5);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());return g}
const gs=[new T.CylinderGeometry(.35,.6,1,9)];for(let i=0;i<7;i++){const a=i*2.4,y=.5+i*.22,g=galho(V(0,y,0),V(Math.cos(a)*1.6,y+1.3,Math.sin(a)*1.6),.14);g.scale(1/.7,1/3,1/.7);gs.push(g)}
formas.tronco=junta(gs);
formas.pneu=junta([-.33,0,.33].map(y=>{const g=new T.TorusGeometry(.34,.16,8,18);g.rotateX(Math.PI/2);g.translate(0,y,0);return g}));
formas.guarda=junta([new T.ConeGeometry(1,1,16),new T.CylinderGeometry(1.25,1.25,.08,4).translate(0,-.48,0)]);
// pinheiro: andares de galhos com agulhas
const pp=[],pn=[];for(let i=0;i<11;i++){const y=-.42+i*.085,r=1-i*.08;for(let j=0;j<34;j++){const a=Math.random()*6.283,d=r*(.25+Math.random()*.75);folha(pp,pn,V(Math.cos(a)*d,y-d*.08+al()*.05,Math.sin(a)*d),.13)}}
const pinheiro=junta([folhas(pp,pn),new T.CylinderGeometry(.08,.14,1,6)]);
// chão: pedrinhas, flores e capim na beira da pista
const flor=junta([...Array(5)].map((_,i)=>new T.CircleGeometry(.5,6).rotateX(-Math.PI/2).translate(Math.cos(i*1.256)*.55,.6,Math.sin(i*1.256)*.55)).concat(new T.CylinderGeometry(.08,.08,1.2,4)));
const capim=junta([...Array(6)].map((_,i)=>new T.ConeGeometry(.12,1,3).translate(0,.5,0).rotateZ(al()).rotateY(i)));
function espalha(geo,n,cores,tam,perto,larg){const P=pista?.P;if(!P)return;const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}),n),d=new T.Object3D(),c=new T.Color();
 for(let i=0;i<n;i++){const k=Math.random()*(P.length-1)|0,p=P[k],q=P[k+1],l=p.distanceTo(q)||1,o=(pista.hw+perto+Math.random()*larg)*(i%2?1:-1),x=p.x-(q.z-p.z)/l*o,z=p.z+(q.x-p.x)/l*o,s=tam*(.5+Math.random());
  d.position.set(x,chao(x,z)+.02,z);d.rotation.set(0,Math.random()*6,0);d.scale.setScalar(s);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.set(cores[i%cores.length]))}
 m.frustumCulled=false;cena.add(m)}
function enfeita(){for(const k in instancias){const m=instancias[k];if(k==='copa'||k==='guarda')m.material.side=T.DoubleSide}
 cena.children.forEach(m=>{const q=m.geometry?.parameters,c=m.material?.color;if(q&&q.radius===1&&q.height===1&&q.radialSegments===7&&c&&c.g>c.r){m.geometry=pinheiro}});
 const n=celular?.5:1;
 espalha(new T.DodecahedronGeometry(1,0),2400*n,[0x8d877c,0x6f6a61,0xb0a898],.14,.2,7);
 espalha(flor,900*n,[0xffffff,0xffd21e,0xff5ca8,0x9b6bff],.16,1.5,11);
 espalha(capim,2600*n,[0x4f8a2e,0x6aa63a,0x3d7028],.55,1,13)}
const inst0=instancia;instancia=function(){inst0();enfeita()};
if(typeof montado!=='undefined')montado='';
// fogo e fumaça com partículas suaves
const bola=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let i=0;i<14;i++){const x=32+al()*24,y=32+al()*24,d=g.createRadialGradient(x,y,0,x,y,16);d.addColorStop(0,a);d.addColorStop(1,b);g.fillStyle=d;g.fillRect(0,0,64,64)}return new T.CanvasTexture(c)};
const tx=bola('#fff5','#fff0'),part=[...Array(180)].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));s.visible=false;sc.add(s);return s});let pi=0;
const fa0=faisca,cor=new T.Color();
faisca=function(x,y,z,c,tam,vx,vy,vz,vida){cor.set(c);const{r,g,b}=cor,fogo=(r>.9&&g>.15&&b<.35)||(b>.85&&r<.5),fum=Math.max(r,g,b)-Math.min(r,g,b)<.08&&tam>=.3&&r<.8;
 if(!fogo&&!fum)return fa0(...arguments);
 const s=part[pi++%part.length],u=s.userData,m=s.material;Object.assign(u,{t:0,d:vida*(fum?2:1),tam:tam*(fum?3:2.4),vx:vx*.6,vy:fum?1.8:vy*.4+1,vz:vz*.6,fum});
 m.color.copy(cor);m.blending=fum?T.NormalBlending:T.AdditiveBlending;m.rotation=Math.random()*6;s.position.set(x,y,z);s.visible=true};
function anima(dt){for(const s of part){if(!s.visible)continue;const u=s.userData,k=(u.t+=dt)/u.d;if(k>=1){s.visible=false;continue}
 s.position.x+=u.vx*dt;s.position.y+=u.vy*dt;s.position.z+=u.vz*dt;s.scale.setScalar(u.tam*(u.fum?.7+k*2.5:1.2-k*.7));s.material.opacity=(1-k)*(u.fum?.7:1)}}
// lataria: barro, pintura gasta e amassados
const U={uSuja:{value:0},uGasto:{value:0},uAmassa:{value:0}};let visual=+localStorage.getItem('visualRali')||0;
const RUIDO='float rd(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int n=0;n<8;n++){vec3 o=vec3(float(n&1),float((n>>1)&1),float((n>>2)&1)),w=mix(1.-f,f,o);a+=w.x*w.y*w.z*fract(sin(dot(i+o,vec3(12.9,78.2,37.7)))*43758.5);}return a;}';
function lataria(){carro?.traverse(o=>{if(!o.isMesh||o.userData.lat||!/^(lataria|capo|teto|dianteira|traseira|saia|kit)$/.test(o.userData.k))return;o.userData.lat=1;const m=o.material;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='varying vec3 vL;uniform float uAmassa;\n'+RUIDO+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;transformed+=(vec3(rd(position*4.),rd(position*4.+7.),rd(position*4.+13.))-.5)*uAmassa*.16;');
  s.fragmentShader='varying vec3 vL;uniform float uSuja,uGasto;\n'+RUIDO+'\n'+s.fragmentShader
  .replace('#include <color_fragment>','#include <color_fragment>\nfloat barro=clamp(smoothstep(.0,.25,uSuja*1.25-vL.y*.75+(rd(vL*7.)-.5)*.9+(rd(vL*23.)-.5)*.4-.05),0.,1.)*step(.01,uSuja);float risco=step(1.-uGasto*.38,rd(vL*vec3(3.,28.,9.)))*step(.01,uGasto);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33))),uGasto*.45);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.53,.5),risco);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.12,.055)*(.7+rd(vL*40.)*.6),barro);')
  .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\nspecularStrength*=(1.-barro)*(1.-uGasto*.6);')};
 m.customProgramCacheKey=()=>'rali';m.needsUpdate=true})}
const NOMES=['novo','empoeirado','rali com barro','surrado'];
for(const pai of[$('m1'),menuP]){const b=document.createElement('button');b.className='bvis';b.textContent='Lataria: '+NOMES[visual];b.onclick=()=>{visual=(visual+1)%4;localStorage.setItem('visualRali',visual);document.querySelectorAll('.bvis').forEach(e=>e.textContent='Lataria: '+NOMES[visual]);b.blur()};pai.appendChild(b)}
// câmeras
const CAMS=['Intermediária','Próxima','Distante','Dianteira','Interna'];let modoCam=+localStorage.getItem('camera')||0;
const bc=document.createElement('button');bc.style.cssText='position:fixed;right:10px;top:42%;z-index:7;display:none;opacity:.65';document.body.appendChild(bc);
function troca(){modoCam=(modoCam+1)%5;localStorage.setItem('camera',modoCam);nome()}
function nome(){bc.textContent='📷 '+CAMS[modoCam]+' (V)'}nome();bc.onclick=()=>{troca();bc.blur()};
addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat&&dirigindo)troca()});
function interior(){if(carro.userData.int)return carro.userData.int;const g=new T.Group();carro.add(g);carro.userData.int=g;
 const p=(geo,c,x,y,z,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,new T.MeshPhongMaterial({color:c,shininess:25}));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);g.add(m);return m},B=(a,b,c)=>new T.BoxGeometry(a,b,c);
 const tom=[0x1b1c21,0x3a1f1a,0x14233a,0x2e2a22][(S.marca||0)%4];g.userData.ag=[];
 p(B(.42,.22,1.75),tom,.62,.9,0);p(B(.5,.05,1.75),0x2a2c33,.58,1.02,0);p(B(.12,.12,.5),0x14151a,.46,1.08,-.38);
 for(const z of[-.5,-.27]){p(new T.CircleGeometry(.075,24),0x050507,.395,1.08,z,0,-Math.PI/2);p(new T.TorusGeometry(.075,.008,8,24),0xd0d4da,.39,1.08,z,0,Math.PI/2);g.userData.ag.push(p(B(.005,.065,.008).translate(0,.028,0),0xff3322,.385,1.08,z))}
 p(B(.02,.14,.28),0x2a6cff,.4,.98,.06);for(const z of[-.8,-.02,.2,.8])p(B(.03,.05,.12),0x555a64,.4,1,z);
 const vol=new T.Group();vol.position.set(.28,.98,-.38);vol.rotation.z=-.25;g.add(vol);g.userData.vol=vol;
 const anel=p(new T.TorusGeometry(.19,.028,10,32),0x101014,0,0,0,0,Math.PI/2);vol.add(anel);for(const a of[1.57,-1.57,3.14])vol.add(p(B(.025,.17,.035),0x3a3d45,0,Math.cos(a)*.09,Math.sin(a)*.09,a));
 for(const s of[-1,1]){p(B(.07,.82,.07),0x15161a,.66,1.32,s*.86,0,0,.82);p(B(1.5,.4,.08),0x202126,-.3,.8,s*.9)}
 p(B(.12,.07,1.75),0x15161a,.33,1.6,0);p(B(.04,.08,.28),0x0c0d10,.34,1.5,0);
 for(const z of[-.38,.38]){p(B(.16,.7,.5),tom,-.82,.95,z,0,0,.2);p(B(.5,.14,.5),0x23242a,-.55,.55,z)}
 return g}
// barro no parabrisa
let lama;function barro(){if(lama)return lama;const c=document.createElement('canvas');c.width=1024;c.height=576;const g=c.getContext('2d');
 const pingo=(x,y,r)=>{g.fillStyle=['#3a240fee','#54361add','#6b4724bb'][Math.random()*3|0];g.beginPath();for(let a=0;a<6.28;a+=.35){const q=r*(.7+Math.random()*.55);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()};
 for(let i=0;i<70;i++){const x=Math.random()*1024,y=Math.random()*470,r=12+Math.random()*Math.random()*85;pingo(x,y,r);for(let j=0;j<9;j++)pingo(x+al()*r*3.4,y+al()*r*3.4,2+Math.random()*7);if(r>40){g.fillStyle='#4a2f16aa';g.fillRect(x-4,y,8+al()*6,r*2)}}
 return lama=c.toDataURL()}
const breu0=breu.style.background;var acum=0;
const render1=R.render.bind(R);let antes=0;
R.render=(cen,c)=>{if(cen!==sc||c!==cam)return render1(cen,c);
 const agora=performance.now(),dt=Math.min(.05,(agora-antes)/1000);antes=agora;anima(dt);lataria();
 U.uSuja.value=Math.max([0,.3,.85,.65][visual],acum);U.uGasto.value=[0,.15,.3,.95][visual];U.uAmassa.value=[0,0,.25,.9][visual];
 let suja=false;try{suja=!!at&&breu.style.display==='block'&&/limpador/.test(JSON.stringify(at))}catch(e){}
 const fundoB=suja?'url('+barro()+') center/cover':breu0;if(breu.dataset.b!==String(suja)){breu.dataset.b=suja;breu.style.background=fundoB}
 const guia_=dirigindo&&!festa,modo=suja?4:modoCam,esc=[];bc.style.display=guia_?'block':'none';
 let fov=cam.fov,perto=cam.near;
 if(guia_&&modo){carro.updateMatrixWorld(true);const L=(x,y,z)=>carro.localToWorld(V(x,y,z));
  if(modo===1||modo===2){const p=carro.position.clone().add(V(0,1.2,0)),k=modo===1?.62:1.6;cam.position.sub(p).multiplyScalar(k).add(p);cam.lookAt(p)}
  else if(modo===3){cam.position.copy(L(2.45,.85,0));cam.lookAt(L(12,.7,0))}
  else{const i=interior();i.userData.vol.rotation.x=(tecla.a||tecla.arrowleft?-.9:0)+(tecla.d||tecla.arrowright?.9:0);
   carro.traverse(m=>{if(!m.isMesh||!m.visible)return;let dentro_=false;for(let q=m;q;q=q.parent)if(q===i)dentro_=true;if(!dentro_&&m.userData.k!=='capo'){m.visible=false;esc.push(m)}});
   cam.position.copy(L(-.4,1.36,-.34));cam.lookAt(L(8,.85,-.2));cam.fov=72;cam.near=.08;cam.updateProjectionMatrix()}}
 if(carro?.userData.int)carro.userData.int.visible=guia_&&modo===4;
 render1(cen,c);esc.forEach(m=>m.visible=true);
 if(cam.fov!==fov||cam.near!==perto){cam.fov=fov;cam.near=perto;cam.updateProjectionMatrix()}};

// cidade: detalhes nas casas e prédios, postes com fios e pessoas com braços e pernas
gente=function(x,y,z){const c=um([0xd03a2f,0x1268e8,0xf6c514,0x3ecb1e,0xeeeeee]);for(const l of[-1,1]){poe('muro',x+l*.13,y+.35,z,.17,.7,.2,0x26334d);poe('muro',x+l*.36,y+.95,z,.12,.62,.16,c)}poe('muro',x,y+1,z,.52,.65,.32,c);poe('muro',x,y+1.52,z,.32,.34,.32,0xd9a878);poe('muro',x,y+1.72,z,.36,.12,.36,0x3a2618)};
const caixa1=new T.BoxGeometry(1,1,1);
function lote(l){if(!l.length)return;const m=new T.InstancedMesh(caixa1,new T.MeshLambertMaterial(),l.length),d=new T.Object3D(),c=new T.Color();
 l.forEach(([x,y,z,a,b,e,k,r],i)=>{d.position.set(x,y,z);d.scale.set(a,b,e);d.rotation.set(0,r||0,0);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.set(k))});m.frustumCulled=false;cena.add(m)}
function cidade(){const l=[];
 for(const[x,y,z,w,h,d,,r=0]of lotes.casa||[]){const P=(u,v,n,a,b,e,k)=>l.push([x+u*Math.cos(r)+n*Math.sin(r),y+v,z-u*Math.sin(r)+n*Math.cos(r),a,b,e,k,r]);
  for(const f of[-1,1]){P(0,-h/2+1,f*d/2,1,2,.14,0x5a3520);for(const q of[-.3,.3]){P(q*w,.1,f*d/2,1.2,1.1,.12,0xf2eee4);P(q*w,.1,f*(d/2+.04),1,.9,.1,0x35546e);P(q*w,.1,f*(d/2+.07),.07,.9,.08,0xf2eee4)}}
  P(w*.28,h/2+1,0,.5,1.6,.5,0x8a4a38)}
 for(const[x,y,z,w,h,d,,r=0]of lotes.predio||[]){for(let v=-h/2+3;v<h/2;v+=3)l.push([x,y+v,z,w+.5,.16,d+.5,0xc9c3b8,r]);l.push([x,y+h/2+.5,z,w*.4,1,d*.4,0x55565c,r],[x,y+h/2+2,z,.12,2.5,.12,0x222222,r])}
 const P=pista?.P;let ant;if(P)for(let i=0;i<P.length-1;i+=14){const p=P[i],q=P[i+1],n=p.distanceTo(q)||1,o=pista.hw+2.6,x=p.x-(q.z-p.z)/n*o,z=p.z+(q.x-p.x)/n*o,y=chao(x,z);
  l.push([x,y+3.5,z,.22,7,.22,0x6b5138],[x,y+6.6,z,1.4,.12,.12,0x6b5138]);
  if(ant){const dx=x-ant[0],dz=z-ant[2],c=Math.hypot(dx,dz);if(c<60&&Math.abs(y-ant[1])<1.5)l.push([(x+ant[0])/2,(y+ant[1])/2+6.55,(z+ant[2])/2,c,.03,.03,0x151515,-Math.atan2(dz,dx)])}ant=[x,y,z]}
 lote(l)}
const inst1=instancia;instancia=function(){inst1();cidade()};
// carros: sulcos nos pneus, disco e pinça de freio, ponteiras de escapamento
function pecas(){if(!carro||carro.userData.pecas)return;carro.userData.pecas=1;carro.updateMatrixWorld(true);
 const add=(pai,g,c,x,y,z)=>{const m=new T.Mesh(g,new T.MeshPhongMaterial({color:c,shininess:90}));m.position.set(x,y,z);pai.add(m);return m};
 for(const w of carro.children.filter(m=>m.userData.roda)){const t=new T.Box3().setFromObject(w).getSize(V()),r=t.y/2;if(!(r>.2&&r<1.2))continue;
  for(const z of[-.09,0,.09])add(w,new T.TorusGeometry(r*.985,.012,5,36),0x050505,0,0,z);
  const f=Math.sign(w.position.z)||1;add(carro,new T.CylinderGeometry(r*.5,r*.5,.04,28).rotateX(Math.PI/2),0x8d9299,w.position.x,w.position.y,w.position.z-f*.08);
  add(carro,new T.BoxGeometry(r*.25,r*.45,.1),0xd11f1f,w.position.x-r*.42,w.position.y,w.position.z-f*.05)}
 for(const z of[-.55,.55]){add(carro,new T.CylinderGeometry(.09,.09,.28,16,1,true).rotateZ(Math.PI/2),0xcfd3d8,-2.27,.42,z).material.side=T.DoubleSide;add(carro,new T.CircleGeometry(.075,16),0x080808,-2.2,.42,z).rotation.y=-Math.PI/2}}
// pista: poeira, cascalho, marcas de pneu, poças e sujeira acumulando
const po=bola('#fff6','#fff0'),poeira=[...Array(90)].map(()=>{const m=new T.Sprite(new T.SpriteMaterial({map:po,transparent:true,depthWrite:false}));m.visible=false;sc.add(m);return m});let ip=0;
function solta(p,c,t,vy){const m=poeira[ip++%90];m.position.copy(p);m.material.color.set(c);m.userData={t:0,tam:t,vy};m.visible=true}
const marcas_=new T.InstancedMesh(new T.PlaneGeometry(.7,.28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x0b0b0b,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),600),dm=new T.Object3D();let im=0;
dm.scale.setScalar(0);dm.updateMatrix();for(let i=0;i<600;i++)marcas_.setMatrixAt(i,dm.matrix);marcas_.frustumCulled=false;sc.add(marcas_);
const pocas=new T.InstancedMesh(new T.CircleGeometry(1,20).rotateX(-Math.PI/2),new T.MeshPhongMaterial({color:0x51657a,shininess:200,specular:0xffffff,transparent:true,opacity:.7,depthWrite:false}),60);pocas.frustumCulled=false;pocas.visible=false;sc.add(pocas);let lp=[],pistaP;
function poeP(){pistaP=pista?.P;lp=[];if(!pistaP)return;for(let i=0;i<60;i++){const p=pistaP[(i+.5)/60*pistaP.length|0],x=p.x+al()*pista.hw,z=p.z+al()*pista.hw,t=.8+Math.random()*1.4;dm.position.set(x,chao(x,z)+.06,z);dm.rotation.set(0,Math.random()*6,0);dm.scale.set(t,1,t*.6);dm.updateMatrix();pocas.setMatrixAt(i,dm.matrix);lp.push([x,z,t])}pocas.instanceMatrix.needsUpdate=true}
// céu: nuvens
const nuv=[...Array(22)].map((_,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:po,transparent:true,depthWrite:false,fog:false}));m.userData={a:i*2.4,d:150+i*9,h:55+(i%5)*12};m.scale.set(70+(i%4)*25,22+(i%3)*8,1);sc.add(m);return m});
// gotas e limpador
const vid=document.createElement('canvas');vid.width=640;vid.height=360;vid.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:none';$('v').after(vid);const gv=vid.getContext('2d');
let ant_,fase=0;
function pistaFx(dt,t){pecas();
 nuv.forEach(m=>{const u=m.userData;m.visible=dirigindo;m.position.set(cam.position.x+Math.cos(u.a+t*.004)*u.d,u.h,cam.position.z+Math.sin(u.a+t*.004)*u.d);m.material.color.set(chuva.visible?0x6b7078:S.noite?0x2a3050:0xffd9c2)});
 poeira.forEach(m=>{if(!m.visible)return;const u=m.userData;u.t+=dt;if(u.t>.9){m.visible=false;return}m.position.y+=u.vy*dt;u.vy-=u.vy<0?6*dt:0;m.scale.setScalar(u.tam*(1+u.t*3));m.material.opacity=.6*(1-u.t/.9)});
 if(pista?.P!==pistaP)poeP();pocas.visible=dirigindo&&chuva.visible;
 const chove=dirigindo&&chuva.visible&&(modoCam>2||breu.dataset.b==='true');vid.style.display=chove&&breu.dataset.b!=='true'?'block':'none';
 if(vid.style.display==='block'){for(let i=0;i<4;i++){gv.fillStyle='#cfe4ff77';gv.beginPath();gv.arc(Math.random()*640,Math.random()*360,1+Math.random()*3,0,7);gv.fill()}
  const a0=Math.PI*(1.12+.76*(1-Math.cos(fase))/2);fase+=dt*4;const a1=Math.PI*(1.12+.76*(1-Math.cos(fase))/2);
  gv.globalCompositeOperation='destination-out';gv.lineWidth=250;gv.beginPath();gv.arc(320,400,190,Math.min(a0,a1)-.06,Math.max(a0,a1)+.06);gv.stroke();gv.globalCompositeOperation='source-over'}
 else gv.clearRect(0,0,640,360);
 if(!dirigindo||festa){ant_=null;acum=0;return}
 const p=carro.position,f=V(1,0,0).applyQuaternion(carro.quaternion),lado=V(0,0,1).applyQuaternion(carro.quaternion),mv=ant_?p.clone().sub(ant_):V();ant_=p.clone();
 const v=Math.abs(vel),rali=chuva.visible||(atual===3),desliza=v>8&&mv.lengthSq()>.001&&Math.abs(mv.clone().normalize().dot(lado))>.22;
 acum=Math.min(.9,acum+dt*v*(rali?.0006:.00008));
 for(const z of[-.8,.8]){const r=carro.localToWorld(V(-1.45,.15,z));
  if(desliza){dm.position.copy(r);dm.position.y=chao(r.x,r.z)+.05;dm.rotation.set(0,carro.rotation.y,0);dm.scale.setScalar(1);dm.updateMatrix();marcas_.setMatrixAt(im++%600,dm.matrix);marcas_.instanceMatrix.needsUpdate=true}
  if(v>6&&Math.random()<dt*(desliza?30:rali?22:6))solta(r,rali?0x8a6a45:desliza?0xdddddd:0xb5a68c,.35,.8);
  if(v>10&&rali&&Math.random()<dt*12)solta(r,0x4a3824,.1,3);
  if(pocas.visible&&v>5&&lp.some(([x,y,s])=>Math.hypot(r.x-x,r.z-y)<s))for(let i=0;i<3;i++)solta(r,0xbfe0ff,.3,2+Math.random()*2)}
 const ag=carro.userData.int?.userData.ag;if(ag){ag[0].rotation.x=-2.2+Math.min(4.4,v/90*4.4);ag[1].rotation.x=-2.2+(v%18)/18*3+Math.min(1,v/90)}}
const render2=R.render.bind(R);let ant2=0;
R.render=(cen,c)=>{if(cen===sc&&c===cam){const a=performance.now();pistaFx(Math.min(.05,(a-ant2)/1000),a/1000);ant2=a}render2(cen,c)};
})();
