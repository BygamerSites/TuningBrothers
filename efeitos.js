// Rodada 1: resolução pixelada, sensação de velocidade e cutscene de largada
(()=>{
const ls=(k,d)=>localStorage.getItem(k)??d,tela2d=document.getElementById('v');
let escala=+ls('pixel',55)/100,saida=ls('saida','derrapando'),base=R.getPixelRatio();
const poeRes=R.setPixelRatio.bind(R),aplica=()=>{poeRes(base*escala);tela2d.style.imageRendering=escala<.9?'pixelated':'auto';size()};
R.setPixelRatio=v=>{base=v;poeRes(v*escala)};

const box=document.createElement('div');
box.style.cssText='position:fixed;right:8px;bottom:8px;z-index:9;background:#000c;color:#fff;font:13px sans-serif;padding:8px;border-radius:8px';
box.innerHTML='<button>⚙ Gráficos</button><div hidden><p>Resolução <b></b><br><input type="range" min="20" max="100" step="5"></p><p>Largada<br><select><option value="derrapando">Chega derrapando</option><option value="lancada">Já acelerando</option><option value="simples">Sem cutscene</option></select></p><p><button type="button" class="btResetHist" style="opacity:.55;font-size:11px">Reiniciar modo história</button></p></div>';
document.body.appendChild(box);
const [bt,pn]=box.children,sl=box.querySelector('input'),sel=box.querySelector('select'),rot=box.querySelector('b');
bt.onclick=()=>{pn.hidden=!pn.hidden;bt.blur()};sl.value=escala*100;sel.value=saida;rot.textContent=sl.value+'%';
sl.oninput=()=>{escala=sl.value/100;rot.textContent=sl.value+'%';localStorage.setItem('pixel',sl.value);aplica()};
sel.onchange=()=>{saida=sel.value;localStorage.setItem('saida',saida);sel.blur()};
// botão escondido nos gráficos: reinicia o modo história (pergunta antes, com confirmação)
const btReset=box.querySelector('.btResetHist');
btReset.onclick=()=>{
 btReset.blur();
 const ov=document.createElement('div');
 ov.style.cssText='position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:center;justify-content:center;padding:16px';
 ov.innerHTML='<div style="background:#12102a;color:#fff;font:15px sans-serif;padding:18px;border-radius:10px;border:2px solid #ff2e88;max-width:420px;text-align:center">'
  +'<p style="margin:0 0 8px;font-size:18px;font-weight:bold">Reiniciar o modo história?</p>'
  +'<p style="margin:0 0 14px">Tem certeza? Isso apaga todo o progresso da história (fases, dinheiro e carros, principal e dev) e você volta do zero, na Fase 0 em Daytona. Não tem volta.</p>'
  +'<div style="display:flex;gap:10px;justify-content:center"><button type="button" class="sim" style="background:#c22b2b;color:#fff;border:0;padding:10px 16px;border-radius:8px;font:bold 15px sans-serif;cursor:pointer">Sim, reiniciar</button>'
  +'<button type="button" class="nao" style="background:#2a2750;color:#fff;border:0;padding:10px 16px;border-radius:8px;font:bold 15px sans-serif;cursor:pointer">Cancelar</button></div></div>';
 document.body.appendChild(ov);
 const fecha=()=>ov.remove();
 ov.querySelector('.nao').onclick=fecha;
 ov.onclick=e=>{if(e.target===ov)fecha()};
 ov.querySelector('.sim').onclick=()=>{
  try{localStorage.removeItem('historia2');localStorage.removeItem('historiaDev')}catch(_){}
  location.reload()};
};
aplica();

// realista: o que passa pelas bordas fica desfocado, o centro continua nítido
window.criaDesfoque=pai=>{const d=document.createElement('div'),m='radial-gradient(ellipse at 50% 55%,transparent 22%,#000 70%)';
 d.style.cssText=`position:fixed;inset:0;pointer-events:none;display:none;-webkit-mask-image:${m};mask-image:${m}`;pai.appendChild(d);let ant=0;
 return px=>{px=Math.round(px*2)/2;if(px===ant)return;ant=px;d.style.display=px?'block':'none';d.style.backdropFilter=d.style.webkitBackdropFilter=`blur(${px}px)`}};
const desfoque=window.criaDesfoque(document.body);document.body.insertBefore(document.body.lastChild,tela2d.nextSibling);

// linhas de velocidade + campo de visão abrindo
const fx=document.createElement('canvas');fx.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';document.body.appendChild(fx);
const g=fx.getContext('2d');let fov0=cam.fov,lancar=false;

// vibração da câmera em alta velocidade, contra-esterço e fumaça no drift
// na corrida: peso nas curvas; câmera "Próxima" vira perseguição rente ao chão
let rolo=0,rumo=0;
const render1=R.render.bind(R);R.render=(cen,c)=>{if(cen!==sc||c!==cam||!carro||!dirigindo||pausado||festa)return render1(cen,c);
 const p=cam.position.clone(),q=cam.quaternion.clone(),x=carro.rotation.x,y=carro.rotation.y;
 const giro=Math.atan2(Math.sin(y-rumo),Math.cos(y-rumo));rumo=y;rolo+=(Math.max(-.07,Math.min(.07,giro*vel*.006))-rolo)*.1;carro.rotation.x=x+rolo;
 if(localStorage.getItem('camera')==='1'){const fx=Math.cos(ang),fz=-Math.sin(ang),a=carro.position;cam.position.set(a.x-fx*6,a.y+.95,a.z-fz*6);cam.lookAt(a.x+fx*4,a.y+.7,a.z+fz*4)}
 const k=window.realista?Math.max(0,Math.abs(vel)-30)*.0012:0;cam.position.x+=(Math.random()-.5)*k;cam.position.y+=(Math.random()-.5)*k;
 render1(cen,c);cam.position.copy(p);cam.quaternion.copy(q);carro.rotation.x=x};
let ests=0;
const dirigir0=dirigir;dirigir=function(t){dirigir0(t);if(!carro||festa)return;
 const d=Math.atan2(Math.sin(deriva-ang),Math.cos(deriva-ang)),drift=Math.abs(vel)>8&&Math.abs(d)>.18&&Math.abs(d)<1.6;
 if(drift||ests)carro.children.forEach(o=>{if(o.userData.roda&&o.position.x>0){o.rotation.order='YZX';o.rotation.y=drift?Math.max(-.6,Math.min(.6,d)):0}});ests=drift;
 if(drift&&Math.random()<.6)for(const z of[-.95,.95])window.solta?.(carro.localToWorld(new T.Vector3(-1.4,.35,z)),0xdddddd,.6,1,.5,1.1)};

window.tipoSaida=()=>window.ON?window.ON.saida?.()||'derrapando':saida;
window.lanca=()=>lancar=true;
const larga1=larga;larga=function(){lancar=false;larga1()};
const dirigir1=dirigir;dirigir=function(t){dirigir1(t);
 if(lancar&&tempo>=0){lancar=false;const dx=Math.cos(ang),dz=-Math.sin(ang);vel=30;vx=dx*30;vz=dz*30;transito.forEach(q=>q.atual=Math.min(30,q.v))}};

(function quadro(){requestAnimationFrame(quadro);
 const W=innerWidth,H=innerHeight;if(fx.width!==W>>1||fx.height!==H>>1){fx.width=W>>1;fx.height=H>>1}
 g.clearRect(0,0,fx.width,fx.height);
 const f=dirigindo&&!festa&&!pausado?Math.max(0,Math.min(1,(Math.abs(vel)-22)/45)):0;
 const alvo=fov0+f*16;if(Math.abs(cam.fov-alvo)>.05){cam.fov+=(alvo-cam.fov)*.12;cam.updateProjectionMatrix()}
 const fr=dirigindo&&!festa&&!pausado?Math.max(0,Math.min(1,(Math.abs(vel)-14)/40)):0;
 desfoque(window.realista?fr*(tecla.shift?16:11):0);if(!f||window.realista)return;const cx=fx.width/2,cy=fx.height/2,r=Math.hypot(cx,cy);g.strokeStyle=`rgba(255,255,255,${.15+f*.45})`;g.lineWidth=1+f;g.beginPath();
 for(let i=0;i<f*50;i++){const a=Math.random()*7,d=r*(.55+Math.random()*.3),l=r*(.08+f*.25),c=Math.cos(a),s=Math.sin(a);g.moveTo(cx+c*d,cy+s*d);g.lineTo(cx+c*(d+l),cy+s*(d+l))}g.stroke()})();
})();
