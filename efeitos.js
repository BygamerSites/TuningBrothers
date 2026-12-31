// Rodada 1: resolução pixelada, sensação de velocidade e cutscene de largada
(()=>{
const ls=(k,d)=>localStorage.getItem(k)??d,tela2d=document.getElementById('v');
let escala=+ls('pixel',100)/100,saida=ls('saida','derrapando'),base=R.getPixelRatio();
const poeRes=R.setPixelRatio.bind(R),aplica=()=>{poeRes(base*escala);tela2d.style.imageRendering=escala<.9?'pixelated':'auto';size()};
R.setPixelRatio=v=>{base=v;poeRes(v*escala)};

const box=document.createElement('div');
box.style.cssText='position:fixed;right:8px;bottom:8px;z-index:9;background:#000c;color:#fff;font:13px sans-serif;padding:8px;border-radius:8px';
box.innerHTML='<button>⚙ Gráficos</button><div hidden><p>Resolução <b></b><br><input type="range" min="20" max="100" step="5"></p><p>Largada<br><select><option value="derrapando">Chega derrapando</option><option value="lancada">Já acelerando</option><option value="simples">Sem cutscene</option></select></p></div>';
document.body.appendChild(box);
const [bt,pn]=box.children,sl=box.querySelector('input'),sel=box.querySelector('select'),rot=box.querySelector('b');
bt.onclick=()=>{pn.hidden=!pn.hidden;bt.blur()};sl.value=escala*100;sel.value=saida;rot.textContent=sl.value+'%';
sl.oninput=()=>{escala=sl.value/100;rot.textContent=sl.value+'%';localStorage.setItem('pixel',sl.value);aplica()};
sel.onchange=()=>{saida=sel.value;localStorage.setItem('saida',saida);sel.blur()};
aplica();

// linhas de velocidade + campo de visão abrindo
const fx=document.createElement('canvas');fx.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';document.body.appendChild(fx);
const g=fx.getContext('2d');let fov0=cam.fov,cut=null,lancar=false;

// passarinho
const ave=new T.Group(),peca=(geo,cor,x,y,z,p=ave)=>{const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:cor}));m.position.set(x,y,z);p.add(m);return m};
peca(new T.SphereGeometry(.25,8,6),0x8a5a32,0,.3,0);
const cabeca=new T.Group();cabeca.position.set(.2,.55,0);ave.add(cabeca);
peca(new T.SphereGeometry(.16,8,6),0xa8743f,0,0,0,cabeca);peca(new T.ConeGeometry(.06,.2,5),0xf6a514,.22,0,0,cabeca).rotation.z=-Math.PI/2;
for(const z of[-.09,.09])peca(new T.SphereGeometry(.03,5,4),0x111111,.11,.05,z,cabeca);
const asas=[-1,1].map(l=>peca(new T.BoxGeometry(.25,.04,.4),0x5c3a22,0,.35,l*.35));

function fimCut(){if(!cut)return;sc.remove(ave);cine.style.display='none';lancar=cut.tipo==='lancada';cut=null;tempo=-3}
const larga1=larga;larga=function(){larga1();cut=null;lancar=false;sc.remove(ave);
 const tipo=window.ON?window.ON.saida?.()||'derrapando':saida;if(atual===4||tipo==='simples')return;
 const P=pista.P,a=Math.atan2(-(P[1].z-P[0].z),P[1].x-P[0].x);cut={t:0,tipo,a};cine.style.display='block'};
const pula=()=>{if(cut&&cut.t>.6)fimCut()};cine.addEventListener('click',pula);addEventListener('keydown',e=>e.key==='Enter'&&pula());

function poe(o,x,z,a,dy=.14){o.position.set(x,chao(x,z)+dy,z);o.rotation.set(0,a,0,'YZX')}
function cena(dt){const q=cut;q.t+=dt;const t=q.t,a=q.a,dx=Math.cos(a),dz=-Math.sin(a),X=saiX,Z=saiZ,y=chao(X,Z),
  rival=transito[0]?.g,lan=q.tipo==='lancada',suave=v=>{v=Math.max(0,Math.min(1,v));return 1-(1-v)**3},
  em=(f,l)=>[X+dx*f-dz*l,Z+dz*f+dx*l],olha=(f,l,h,tx,ty,tz)=>{const[x,z]=em(f,l);cam.position.set(x,y+h,z);cam.lookAt(tx,ty,tz)};
 let[cx,cz]=em(0,0),ca=a,legenda='';
 if(t<2.6){ // passarinho bica, encara a câmera, vê o carro e foge
  const[bx,bz]=em(7,3),voo=Math.max(0,t-1.8);sc.add(ave);poe(ave,bx+voo*3,bz+voo*2,a+Math.PI,voo*voo*9);
  cabeca.rotation.z=t<.9?-Math.abs(Math.sin(t*11))*.9:0;cabeca.rotation.y=t>.9&&t<1.4?-1.3:0;
  asas.forEach((w,i)=>w.rotation.x=voo?Math.sin(t*40)*(i?1:-1):0);
  [cx,cz]=em(-60+Math.max(0,t-1.6)*50,0);
  olha(9.5,4.2,.7,bx,y+.5+voo*voo*6,bz)}
 else if(t<5){ // rival chega
  sc.remove(ave);const k=suave((t-2.6)/2);[cx,cz]=em(-45,0);
  if(rival){rival.visible=true;const[rx,rz]=em(-40*(1-k),4);poe(rival,rx,rz,a+(lan?0:(1-k)*1.4));olha(8,-2,1,rx,y+1,rz)}else olha(8,-2,1,X,y+1,Z);
  legenda='O rival chegou…'}
 else if(t<7.6){ // nosso carro entra
  const k=suave((t-5)/2);[cx,cz]=em(-35*(1-k),0);ca=a+(lan?0:Math.sin(k*Math.PI)*1.3);
  if(rival){const[rx,rz]=em(lan?(1-k)*8:0,4);poe(rival,rx,rz,a)}
  if(!lan&&k<.95)for(const l of[-1,1])faisca(cx-dx*1.6+dz*l,y+.3,cz-dz*1.6-dx*l,0xcccccc,.5,0,3,0,.6);
  olha(lan?2:7,-7,lan?1.6:1.1,cx,y+.8,cz);legenda=lan?'Volta de aquecimento':'Chegando de lado'}
 else{ // motor tremendo
  const s=()=>(Math.random()-.5)*.06;cx+=s();cz+=s();
  if(rival){const[rx,rz]=em(s(),4+s());poe(rival,rx,rz,a)}
  olha(6.5-(t-7.6),1.8,.9,X,y+.9,Z);legenda='Acelera!';
  faisca(cx-dx*2.3,y+.4,cz-dz*2.3,Math.random()<.5?0xff7a00:0x999999,.3,-dx*4,1,-dz*4,.3)}
 poe(carro,cx,cz,ca);luz.position.set(cx,y+.3,cz);luzIn.position.set(cx,y+1.25,cz);
 carro.children.forEach(w=>{if(w.userData.roda)w.rotation.z-=dt*(t<7.6?25:6)});
 cine.querySelector('b').textContent=legenda+'  (toque para pular)';
 animarCacos(dt);R.render(sc,cam);if(t>9.4)fimCut()}

const dirigir1=dirigir;dirigir=function(t){
 if(cut&&!festa){tempo=-9;return cena(Math.min(.05,(t-antes)/1000||.016))}
 dirigir1(t);
 if(lancar&&tempo>=0){lancar=false;const dx=Math.cos(ang),dz=-Math.sin(ang);vel=30;vx=dx*30;vz=dz*30;transito.forEach(q=>q.atual=Math.min(30,q.v))}};

(function quadro(){requestAnimationFrame(quadro);
 const W=innerWidth,H=innerHeight;if(fx.width!==W>>1||fx.height!==H>>1){fx.width=W>>1;fx.height=H>>1}
 g.clearRect(0,0,fx.width,fx.height);
 if(!dirigindo){if(cut){cut=null;sc.remove(ave);cine.style.display='none'}}
 const f=dirigindo&&!cut&&!festa&&!pausado?Math.max(0,Math.min(1,(Math.abs(vel)-22)/45)):0;
 const alvo=fov0+f*16;if(Math.abs(cam.fov-alvo)>.05){cam.fov+=(alvo-cam.fov)*.12;cam.updateProjectionMatrix()}
 if(!f)return;const cx=fx.width/2,cy=fx.height/2,r=Math.hypot(cx,cy);g.strokeStyle=`rgba(255,255,255,${.15+f*.45})`;g.lineWidth=1+f;g.beginPath();
 for(let i=0;i<f*50;i++){const a=Math.random()*7,d=r*(.55+Math.random()*.3),l=r*(.08+f*.25),c=Math.cos(a),s=Math.sin(a);g.moveTo(cx+c*d,cy+s*d);g.lineTo(cx+c*(d+l),cy+s*(d+l))}g.stroke()})();
})();
