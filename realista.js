// Modo Realista leve: só sombras nítidas e lado escuro dos objetos (liga/desliga no botão)
(()=>{
let on=localStorage.getItem('realista')==='1',n=0,estava=false;
const s=sol.shadow;s.mapSize.setScalar(1024);s.bias=-.0006;sc.add(sol.target);
function aplica(){sc.traverse(m=>{if(!m.isMesh)return;const a=m.material;if(!a||a.isMeshBasicMaterial||a.isShaderMaterial)return;
 const k=m.userData.k,plano=/Plane/.test(m.geometry.type),c=on&&!a.transparent&&!plano&&k!=='rua'&&k!=='faixa';
 if(m.receiveShadow!==on){a.needsUpdate=true}m.castShadow=c;m.receiveShadow=on})}
const render0=R.render.bind(R);
R.render=(cen,c)=>{if(!on||cen!==sc||c!==cam)return render0(cen,c);
 if(n++%60===0||dirigindo!==estava){estava=dirigindo;aplica()}
 const pos=sol.position.clone(),si=sol.intensity,hi=hemi.intensity,alc=dirigindo?30:7;
 const dir=pos.clone().normalize();dir.y=Math.max(dir.y,.6);dir.normalize();
 const alvo=dirigindo?carro.position.clone():new T.Vector3();alvo.x=Math.round(alvo.x);alvo.z=Math.round(alvo.z);
 sol.target.position.copy(alvo);sol.target.updateMatrixWorld();sol.position.copy(dir).multiplyScalar(60).add(alvo);
 const k=s.camera;if(k.right!==alc){k.left=k.bottom=-alc;k.right=k.top=alc;k.far=150;k.updateProjectionMatrix()}
 sol.intensity=si*1.35;hemi.intensity=hi*.6;sol.castShadow=true;
 R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=n%2===0;
 render0(cen,c);sol.position.copy(pos);sol.intensity=si;hemi.intensity=hi};
const botoes=[];
function liga(v){on=v;localStorage.setItem('realista',v?'1':'0');R.shadowMap.enabled=v;R.shadowMap.type=T.BasicShadowMap;sol.castShadow=v;
 R.toneMapping=T.NoToneMapping;$('v').style.filter='';if(!v)R.shadowMap.autoUpdate=true;aplica();
 sc.traverse(m=>{if(m.material)m.material.needsUpdate=true});
 botoes.forEach(b=>b.textContent='Modo Realista: '+(v?'ligado':'desligado'))}
for(const pai of[$('m1'),menuP]){const b=document.createElement('button');b.onclick=()=>{liga(!on);b.blur()};pai.appendChild(b);botoes.push(b)}
liga(on);
})();
