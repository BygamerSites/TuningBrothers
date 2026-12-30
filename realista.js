// Modo Realista sem sombra em tempo real: luz de fim de tarde, cores de cinema, reflexo e bordas escurecidas
(()=>{
let on=localStorage.getItem('realista')==='1',n=0;
// céu e chão de mentira para o reflexo, criados uma vez só
const face=cores=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createLinearGradient(0,0,0,64);
 cores.forEach((k,i)=>d.addColorStop(i/(cores.length-1),k));g.fillStyle=d;g.fillRect(0,0,64,64);return c};
const lado=face(['#3f6fb5','#cfe0f5','#ffffff','#6b5a48','#211d1a']),ceu=face(['#8fb3e6','#3f6fb5']),piso=face(['#2e2925','#211d1a']);
const env=new T.CubeTexture([lado,lado,ceu,piso,lado,lado]);env.needsUpdate=true;
function reflexos(){sc.traverse(m=>{const a=m.material,k=m.userData.k;if(!m.isMesh||!a||!a.isMeshPhongMaterial)return;
 const forca=/^(lataria|capo|teto|dianteira|traseira|saia|kit|aerofolio)$/.test(k)?.35:/^(roda|vidro)$/.test(k)?.55:0,e=on?env:null;
 if(!forca||a.envMap===e)return;
 if(!a.userData.orig)a.userData.orig={s:a.specular.clone(),b:a.shininess};
 a.envMap=e;a.combine=T.MixOperation;a.reflectivity=forca;a.specular.copy(a.userData.orig.s);a.shininess=a.userData.orig.b;
 if(on){a.specular.setHex(0x888888);a.shininess=140}a.needsUpdate=true})}
// bordas escuras e tom quente: uma camada parada por cima da imagem
const filtro=document.createElement('div');
filtro.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(255,170,90,.05) 40%,rgba(10,8,20,.5) 100%)';
$('v').after(filtro);
const render0=R.render.bind(R),quente=new T.Color(0xffd9ad),antes=new T.Color();
R.render=(cen,c)=>{if(!on||cen!==sc||c!==cam)return render0(cen,c);
 if(n++%60===0)reflexos();
 const si=sol.intensity,hi=hemi.intensity;antes.copy(sol.color);
 sol.color.multiply(quente);sol.intensity=si*1.9;hemi.intensity=hi*.55;
 render0(cen,c);sol.color.copy(antes);sol.intensity=si;hemi.intensity=hi};
const botoes=[];
function liga(v){on=window.realista=v;localStorage.setItem('realista',v?'1':'0');R.shadowMap.enabled=false;
 R.toneMapping=v?T.ACESFilmicToneMapping:T.NoToneMapping;R.toneMappingExposure=v?1.2:1;$('v').style.filter='';filtro.style.display=v?'':'none';
 reflexos();sc.traverse(m=>{if(m.material)m.material.needsUpdate=true});
 botoes.forEach(b=>b.textContent='Modo Realista: '+(v?'ligado':'desligado'))}
for(const pai of[$('m1'),menuP]){const b=document.createElement('button');b.onclick=()=>{liga(!on);b.blur()};pai.appendChild(b);botoes.push(b)}
liga(on);
})();
