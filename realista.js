// Modo Realista leve: cores de cinema, reflexo na lataria e sombra só do que é barato (liga/desliga no botão)
(()=>{
let on=localStorage.getItem('realista')==='1',n=0,estava=false;
const s=sol.shadow;s.mapSize.setScalar(1024);s.bias=-.0006;sc.add(sol.target);
// reflexo falso de céu e chão: uma textura minúscula, criada uma vez só
const face=cores=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createLinearGradient(0,0,0,64);
 cores.forEach((k,i)=>d.addColorStop(i/(cores.length-1),k));g.fillStyle=d;g.fillRect(0,0,64,64);return c};
const lado=face(['#5f86bd','#dbe7f2','#fff6e0','#57504a','#2b2826']),ceu=face(['#6f97cf','#5f86bd']),piso=face(['#35312e','#2b2826']);
const env=new T.CubeTexture([lado,lado,ceu,piso,lado,lado]);env.needsUpdate=true;
function reflexo(m){const a=m.material,k=m.userData.k;if(!a.isMeshPhongMaterial)return;
 const forca=/^(lataria|capo|teto|dianteira|traseira|saia|kit|aerofolio)$/.test(k)?.22:/^(roda|vidro)$/.test(k)?.4:0;if(!forca)return;
 const e=on?env:null;if(a.envMap===e)return;
 if(!a.userData.spec)a.userData.spec=a.specular.clone();
 a.envMap=e;a.combine=T.MixOperation;a.reflectivity=forca;a.specular.copy(a.userData.spec);if(on)a.specular.setHex(0x555555);a.needsUpdate=true}
function aplica(){sc.traverse(m=>{if(!m.isMesh)return;const a=m.material;if(!a||a.isMeshBasicMaterial||a.isShaderMaterial)return;
 reflexo(m);
 const k=m.userData.k,pesado=m.isInstancedMesh&&m.geometry.attributes.position.count>100,plano=/Plane/.test(m.geometry.type),c=on&&!a.transparent&&!plano&&!pesado&&k!=='rua'&&k!=='faixa';
 if(m.receiveShadow!==on){a.needsUpdate=true}m.castShadow=c;m.receiveShadow=on})}
const render0=R.render.bind(R);
R.render=(cen,c)=>{if(!on||cen!==sc||c!==cam)return render0(cen,c);
 if(n++%30===0||dirigindo!==estava){estava=dirigindo;aplica()}
 const pos=sol.position.clone(),si=sol.intensity,hi=hemi.intensity,alc=dirigindo?30:7;
 const dir=pos.clone().normalize();dir.y=Math.max(dir.y,.6);dir.normalize();
 const alvo=dirigindo?carro.position.clone():new T.Vector3();alvo.x=Math.round(alvo.x);alvo.z=Math.round(alvo.z);
 sol.target.position.copy(alvo);sol.target.updateMatrixWorld();sol.position.copy(dir).multiplyScalar(60).add(alvo);
 const k=s.camera;if(k.right!==alc){k.left=k.bottom=-alc;k.right=k.top=alc;k.far=150;k.updateProjectionMatrix()}
 sol.intensity=si*1.6;hemi.intensity=hi*.7;sol.castShadow=true;
 R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=n%2===0;
 render0(cen,c);sol.position.copy(pos);sol.intensity=si;hemi.intensity=hi};
const botoes=[];
function liga(v){on=v;localStorage.setItem('realista',v?'1':'0');R.shadowMap.enabled=v;R.shadowMap.type=T.BasicShadowMap;sol.castShadow=v;
 R.toneMapping=v?T.ACESFilmicToneMapping:T.NoToneMapping;R.toneMappingExposure=v?1.15:1;$('v').style.filter='';if(!v)R.shadowMap.autoUpdate=true;aplica();
 sc.traverse(m=>{if(m.material)m.material.needsUpdate=true});
 botoes.forEach(b=>b.textContent='Modo Realista: '+(v?'ligado':'desligado'))}
for(const pai of[$('m1'),menuP]){const b=document.createElement('button');b.onclick=()=>{liga(!on);b.blur()};pai.appendChild(b);botoes.push(b)}
liga(on);
})();
