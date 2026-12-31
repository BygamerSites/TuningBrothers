// Modo Realista sem sombra em tempo real: luz de fim de tarde, cores de cinema, reflexo e bordas escurecidas
(()=>{
let on=localStorage.getItem('realista')==='1',n=0;
// céu e chão de mentira para o reflexo, criados uma vez só
const face=cores=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createLinearGradient(0,0,0,64);
 cores.forEach((k,i)=>d.addColorStop(i/(cores.length-1),k));g.fillStyle=d;g.fillRect(0,0,64,64);return c};
const lado=face(['#4a74ad','#8fabd0','#d5dbe2','#77706a','#38332f']),ceu=face(['#4a74ad','#4a74ad']),piso=face(['#38332f','#38332f']);
const env=new T.CubeTexture([lado,lado,ceu,piso,lado,lado]);env.needsUpdate=true;
function reflexos(){sc.traverse(m=>{const a=m.material,k=m.userData.k;if(!m.isMesh||!a||!a.isMeshPhongMaterial)return;
 const forca=/^(lataria|capo|teto|dianteira|traseira|saia|kit|aerofolio)$/.test(k)?.32:/^(roda|vidro)$/.test(k)?.35:0,e=on?(/^(roda|vidro)$/.test(k)||forca?window.envCarro||env:env):null;
 if(!forca||a.envMap===e)return;
 if(!a.userData.orig)a.userData.orig={s:a.specular.clone(),b:a.shininess};
 a.envMap=e;a.combine=T.MixOperation;a.reflectivity=forca;a.specular.copy(a.userData.orig.s);a.shininess=a.userData.orig.b;
 if(on){a.specular.setHex(0x555555);a.shininess=80}a.needsUpdate=true})}
// bordas escuras e tom quente: uma camada parada por cima da imagem
const filtro=document.createElement('div');
filtro.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(255,170,90,.05) 40%,rgba(10,8,20,.5) 100%)';
$('v').after(filtro);
// ofuscamento: um clarão que segue o sol na tela
const brilho=document.createElement('div');
brilho.style.cssText='position:fixed;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:0';$('v').after(brilho);
const sp=new T.Vector3(),frente=new T.Vector3();let clima='';
function ambiente(){const noite=!!S.noite||atual===5,tom=noite?'rgba(60,90,200,.14)':atual<3?'rgba(255,235,190,.08)':'rgba(255,135,55,.14)';
 if(clima!==tom){clima=tom;filtro.style.background=`radial-gradient(ellipse at 50% 45%,${tom} 35%,rgba(10,8,20,${noite?.65:.45}) 100%)`}
 let f=0;if(!window.LEVE&&!noite&&dirigindo){astro.getWorldPosition(sp);cam.getWorldDirection(frente);
  const a=frente.dot(sp.clone().sub(cam.position).normalize());
  if(a>.5){f=Math.min(1,(a-.5)*2.2);sp.project(cam);const x=(sp.x+1)*50,y=(1-sp.y)*50;
   brilho.style.background=`radial-gradient(circle at ${x.toFixed(0)}% ${y.toFixed(0)}%,#fffbe8 0,rgba(255,215,140,.6) 7%,rgba(255,160,70,.18) 24%,rgba(255,150,60,0) 60%)`}}
 brilho.style.opacity=(f*.4).toFixed(2)}
const render0=R.render.bind(R),quente=new T.Color(0xffd9ad),antes=new T.Color();
R.render=(cen,c)=>{if(!on||cen!==sc||c!==cam)return render0(cen,c);
 if(n++%60===0||ult!==window.envCarro){ult=window.envCarro;reflexos()}
 const si=sol.intensity,hi=hemi.intensity;antes.copy(sol.color);
 sol.color.multiply(quente);sol.intensity=si*1.15;hemi.intensity=hi*.45;
 ambiente();render0(cen,c);sol.color.copy(antes);sol.intensity=si;hemi.intensity=hi};
const botoes=[];let ult;
function liga(v){on=window.realista=v;localStorage.setItem('realista',v?'1':'0');
 R.toneMapping=v?T.ACESFilmicToneMapping:T.NoToneMapping;R.toneMappingExposure=v?.95:1;$('v').style.filter='';filtro.style.display='none';brilho.style.display=v?'':'none';
 reflexos();sc.traverse(m=>{if(m.material)m.material.needsUpdate=true});
 botoes.forEach(b=>b.textContent='Modo não cartoon: '+(v?'ligado':'desligado'))}
for(const pai of[$('m1'),menuP]){const b=document.createElement('button');b.onclick=()=>{liga(!on);b.blur()};pai.appendChild(b);botoes.push(b)}
liga(on);
})();
