// Rodada 2: beco escuro, fuga da polícia e rivais únicos
(()=>{
let ativo=false;
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),lam=c=>new T.MeshLambertMaterial({color:c}),
 caixa=(p,w,h,d,c,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m||lam(c));o.position.set(x,y,z);p.add(o);return o};
const CORES=[0xc0182a,0x1457d9,0xf2b705,0x15a34a,0x7b2fbe,0xff6a00,0x0ea5b7,0xe0218a,0xdddddd,0x111111];

function clona(g,cor){const c=g.clone(true);c.visible=true;c.children.filter(o=>o.userData.extra).forEach(o=>c.remove(o));c.traverse(o=>{if(!o.isMesh||cor==null)return;const m=o.material;if(m.color&&!o.userData.roda&&!o.parent?.userData.roda&&m.color.getHSL({}).l>.12){o.material=m.clone();o.material.color.set(cor);o.material.vertexColors=false}});return c}
// cada rival da história tem cor, faixa e aerofólio próprios
function enfeita(g,i){const c=CORES[i%10];caixa(g,3.6,.03,.3,CORES[(i+3)%10],0,1.42,0);caixa(g,.35,.08,1.9,c,-1.85,1.15+(i%3)*.18,0);for(const z of[-.7,.7])caixa(g,.1,.35+(i%3)*.18,.1,0x111111,-1.85,.95,z)}

// trajeto: reta, curva fechada à esquerda, reta
const R0=15,S1=240,ARCO=R0*PI/2;
function via(s,l=0){let x,z,a;if(s<S1){x=s;z=0;a=0}else if(s<S1+ARCO){a=(s-S1)/R0;x=S1+Math.sin(a)*R0;z=-R0+Math.cos(a)*R0}else{a=PI/2;x=S1+R0;z=-R0-(s-S1-ARCO)}return{x:x+Math.sin(a)*l,z:z+Math.cos(a)*l,a}}
const poe=(o,s,l,giro=0,y=.14)=>{const p=via(s,l);o.position.set(p.x,y,p.z);o.rotation.set(0,p.a+giro,0,'YZX');return p};

// céu, chão, pista e tipo de beirada de cada mapa
const TEMAS={0:[0x74b6ee,0x4f7a3a,0x44464c,'autodromo'],1:[0xf0a064,0x3f6a30,0x3c3e46,'bosque'],2:[0x9cc4e0,0x5d7a35,0x8a6a45,'mato'],3:[0xe8a86a,0xc08a55,0x6a5548,'canyon'],5:[0x0a0d1c,0x1c1d24,0x26272e,'cidade']};
function mundo(){const[c0,chao_,asfalto,tipo]=TEMAS[atual]||TEMAS[0],ceu=window.HIST&&S.noite?0x0a0d1c:c0;
 const cena=new T.Scene();cena.background=new T.Color(ceu);cena.fog=new T.Fog(ceu,40,150);const w=new T.Group();cena.add(w);cena.chao=w;
 cena.add(new T.HemisphereLight(0xffffff,0x303038,ceu<0x202040?.6:.85));const sol=new T.DirectionalLight(0xfff0d0,ceu<0x202040?.35:.8);sol.position.set(3,8,4);cena.add(sol);
 caixa(w,900,.1,900,chao_,200,-.12,-200);
 const pinha=(x,z,h)=>{const m=new T.Mesh(new T.ConeGeometry(h*.35,h,7),lam(0x2f6a2a));m.position.set(x,h/2+.3,z);w.add(m)};
 for(let s=0;s<560;s+=6){const m=via(s);caixa(w,6.4,.06,14,asfalto,m.x,-.04,m.z).rotation.y=m.a;
  for(const l of[-9,9]){const p=via(s,l),a=o=>{o.rotation.y=p.a;return o},q=via(s,l*1.7),h=6+(s*7%11);
  if(tipo==='cidade'){a(caixa(w,6,.25,3,0x77757a,p.x,.1,p.z));
   if(s%12===0){a(caixa(w,9,h,6,[0x2a2438,0x3a2b2b,0x1f2f3a][s%36/12],q.x,h/2,q.z));a(caixa(w,6,.8,6.1,0,q.x,h*.6,q.z,new T.MeshBasicMaterial({color:0x8a7a40})))}
   if(s%30===0){const u=via(s,l*.92);caixa(w,.8,1,.8,0x2f6b4a,u.x,.6,u.z)}}
  else if(tipo==='autodromo'){a(caixa(w,6,.8,.6,s%12?0xd8262c:0xf2f2f2,p.x,.4,p.z));
   if(s%18===0)for(let k=0;k<3;k++){const u=via(s,l*(1.7+k*.22));a(caixa(w,14,1+k*1.6,2,[0x8a8d94,0x2f6fd0,0xf6c514][k],u.x,(1+k*1.6)/2,u.z))}}
  else if(tipo==='canyon'){if(s%12===0)a(caixa(w,13,h*1.4,7,s%24?0xb0603a:0xc47a48,q.x,h*.7,q.z))}
  else{if(tipo==='bosque')a(caixa(w,6,.25,.15,0xc8ccd2,p.x,.7,p.z));pinha(p.x+(s%5)-2,p.z,2.5+s%3);if(s%12===0)pinha(q.x,q.z,5+s%4)}}}
 return cena}

// cartoon: sombra em degraus e contorno; realista: material com brilho
const bordas=new Map();
function estilo(cena){const real=!!window.realista,feitos=new Map();
 cena.traverse(o=>{if(!o.isMesh||!o.material?.isMeshLambertMaterial)return;const m=o.material;if(!feitos.has(m))feitos.set(m,new(real?T.MeshStandardMaterial:T.MeshToonMaterial)({color:m.color,vertexColors:m.vertexColors,...(real?{roughness:.6,metalness:.15}:{})}));o.material=feitos.get(m)});
 if(real)return;const preto=new T.LineBasicMaterial({color:0x0a0610});
 for(const g of cena.carros||[]){const lista=[];g.traverse(o=>{if(o.isMesh&&!o.material.transparent)lista.push(o)});
  for(const o of lista){if(!bordas.has(o.geometry))bordas.set(o.geometry,new T.EdgesGeometry(o.geometry,40));o.add(new T.LineSegments(bordas.get(o.geometry),preto))}}}

function faroisDe(g){const l=new T.Group();for(const z of[-.6,.6]){caixa(l,.08,.18,.35,0,2.3,.75,z,new T.MeshBasicMaterial({color:0xfff6c0}));const f=caixa(l,7,.7,.6,0,5.9,.7,z,new T.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.12,depthWrite:false}))}g.add(l);return l}

let AC;
function ronco(){const mudo=[...menuP.querySelectorAll('button')].some(b=>b.textContent==='Som: desligado');if(mudo)return{set(){},fim(){}};
 AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();
 const g=AC.createGain(),f=AC.createBiquadFilter(),d=AC.createWaveShaper();f.type='lowpass';g.gain.value=0;
 d.curve=Float32Array.from({length:256},(_,i)=>Math.tanh((i/128-1)*3));
 const os=[['sawtooth',1],['square',.5],['sawtooth',1.51]].map(([tipo,m])=>{const o=AC.createOscillator();o.type=tipo;o.connect(d);o.start();return[o,m]});
 d.connect(f);f.connect(g);g.connect(AC.destination);
 return{set(r){const n=AC.currentTime,hz=42+r*120;for(const[o,m]of os)o.frequency.setTargetAtTime(hz*m,n,.05);f.frequency.setTargetAtTime(250+r*1600,n,.05);g.gain.setTargetAtTime(.07+r*.09,n,.08)},
  fim(){g.gain.setTargetAtTime(0,AC.currentTime,.12);os.forEach(([o])=>o.stop(AC.currentTime+.6))}}}

function roda(dur,quadro,fim){ativo=true;pausado=true;
 const cam2=new T.PerspectiveCamera(60,innerWidth/innerHeight,.1,400),ui=document.createElement('div');
 ui.style.cssText='position:fixed;inset:0;z-index:7;border-block:9vh solid #000;color:#fff;font:italic bold 24px sans-serif;display:flex;align-items:flex-end;justify-content:center;text-shadow:0 2px 4px #000';
 document.body.appendChild(ui);let t=0,ant=performance.now(),acabou=false;
 const preto=document.createElement('div'),txt=document.createElement('div'),som=ronco();preto.style.cssText='position:fixed;inset:0;background:#000;pointer-events:none';txt.style.position='relative';ui.append(preto,txt);
 const sai=()=>{if(acabou)return;acabou=true;som.fim();ui.remove();preto.style.cssText+=';z-index:7;opacity:1;transition:opacity .7s';document.body.appendChild(preto);requestAnimationFrame(()=>requestAnimationFrame(()=>preto.style.opacity=0));setTimeout(()=>preto.remove(),900);removeEventListener('keydown',tec);ativo=false;fim()},tec=e=>e.key==='Enter'&&sai();
 ui.onclick=()=>t>1&&sai();addEventListener('keydown',tec);
 const desf=window.criaDesfoque(ui);let pronto=false;
 (function f(agora){if(acabou)return;const dt=Math.min(.05,Math.max(0,(agora-ant)/1000));ant=agora;t+=dt;
  if(cam2.aspect!==innerWidth/innerHeight){cam2.aspect=innerWidth/innerHeight;cam2.updateProjectionMatrix()}
  const r=quadro(t,dt,cam2);txt.textContent=r.txt||'';som.set(r.rpm??.6);preto.style.opacity=Math.max(0,1-t/.5,1-(dur-t)/.45);if(!pronto){pronto=true;estilo(r.w);R.compile(r.w,cam2);ant=performance.now()}desf(window.realista?r.blur||0:0);R.render(r.w,cam2);t<dur?requestAnimationFrame(f):sai()})(ant)}

// antes da corrida da história: nosso carro no beco, o rival chega, faróis acendem e saímos acelerando
function beco(cap,fim){const w=mundo(),eu=clona(carro),riv=clona(transito[0].g,CORES[cap%10]);enfeita(riv,cap);w.add(eu,riv);w.carros=[eu,riv];const luz=faroisDe(eu);
 const muro=[caixa(w,3,7,3,0x141018,24,3.5,4),caixa(w,3,7,3,0x141018,34,3.5,4)];
 roda(7.5,(t,dt,c)=>{const chega=Math.sin(Math.min(1,t/3.2)*PI/2),sai=Math.max(0,t-5.3),s=()=>(Math.random()-.5)*(t>3.6&&t<5.3?.07:0);
  poe(riv,-10+chega*44+sai*sai*14,-2+s(),(1-chega)*1.2);
  poe(eu,29+sai*sai*16,Math.max(-.0,6-sai*7)+s(),sai?Math.min(.7,sai)*Math.max(0,1-(sai-.7)):0);
  luz.visible=t>3.2&&!(t<3.6&&(t*14|0)%2);
  if(t<5.3){c.position.set(39-t*.5,1.6,-1);c.lookAt(29,1,3)}else{c.position.set(30,2.6,-5);c.lookAt(eu.position)}
  return{w,rpm:sai?Math.min(1,.4+sai*.35):t>3.6?.35+Math.abs(Math.sin(t*9))*.45:.1,txt:t<3.2?'O rival chegou…':t<5.3?'Ele te desafiou':'Acelera!'}},fim)}

// entrada: passarinho no céu, o carro passa por cima, imagens de TV e chegada
const AVE=new Image();AVE.src='data:image/png;base64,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';
function entrada(lancada,fim){const w=mundo(),eu=clona(carro);w.add(eu);w.carros=[eu];
 const quadros=[0,1,2].map(i=>{const c=document.createElement('canvas');c.width=64;c.height=48;c.getContext('2d').drawImage(AVE,-64*i,0);const x=new T.CanvasTexture(c);x.magFilter=x.minFilter=T.NearestFilter;return x});
 const ave=new T.Sprite(new T.SpriteMaterial({map:quadros[0],transparent:true,fog:false}));w.add(ave);
 roda(11,(t,dt,c)=>{if(c.near!==.05){c.near=.05;c.updateProjectionMatrix()}
  const passa=t>=3.2;w.chao.visible=passa;eu.visible=passa;ave.visible=!passa;let txt='';
  let x=-20+22*(t-3.2),giro=0,l=0;
  if(t>=8.2){const u=Math.min(2.5,t-8.2);x=90+22*(lancada?t-8.2:u-u*u/5);giro=lancada?0:Math.sin(u/2.5*PI)*1.1}
  else if(t>4.6){l=Math.sin((t-4.6)*2.6)*1.8;giro=-Math.cos((t-4.6)*2.6)*.22}
  eu.position.set(x,.14,l);eu.rotation.set(0,giro,0,'YZX');eu.children.forEach(o=>{if(o.userData.roda)o.rotation.z-=dt*(lancada||t<9.5?28:8)});
  if(!passa){const voo=Math.max(0,t-2.2),bica=t<1.1?Math.abs(Math.sin(t*9)):0,tam=(1.5+bica*.25)/(1+voo*voo);
   ave.material.map=quadros[voo?1+(t*14|0)%2:0];ave.material.rotation=t>1.1&&t<1.7?.18:0;
   ave.scale.set(tam*1.33,tam,1);ave.position.set(2.4+voo*2,1.75-bica*.18+voo*voo*2.2,voo*.6);
   c.position.set(0,1,0);c.lookAt(2.4,1.85,0)}
  else if(t<4.6){c.position.set(0,.1,0);c.lookAt(-1.4,2,.01)}
  else{if(t<6.3){c.position.set(34,1.8,7);txt='● Ao vivo'}else if(t<8.2){c.position.set(78,.55,-5);txt='● Ao vivo'}else{c.position.set(124-(t-8.2),1.2,4.5);txt=t>10?'Valendo!':''}
   c.lookAt(x,.9,l)}
  return{w,txt,blur:passa&&t<8.6?6:0,rpm:!passa?(t>2.2?.25:0):t<8.2?.6+Math.sin(t*3)*.15:lancada?.75:Math.max(.2,.8-(t-8.2)*.25)}},fim)}

// fuga antes da HQ final
function fuga(fim){const w=mundo(),eu=clona(carro),riv=clona(transito[0].g,CORES[9]);enfeita(riv,9);w.add(eu,riv);w.carros=[eu,riv];faroisDe(eu);
 const pol=[0,1,2,3,4].map(i=>{const g=clona(transito[0].g,i%2?0xf4f4f4:0x15171c);const a=caixa(g,.5,.2,.6,0,0,1.6,-.35,new T.MeshBasicMaterial({color:0xff2030})),b=caixa(g,.5,.2,.6,0,0,1.6,.35,new T.MeshBasicMaterial({color:0x2060ff}));w.add(g);w.carros.push(g);return{g,a,b,s:-12-i*7,l:[-3,3,0,-3,3][i],voo:0}});
 const obst=[[60,0,1],[105,-3,1],[140,3,1],[180,-3,1],[215,2,1],[290,-2,1]].map(([s,l,cam])=>{const g=new T.Group();if(cam){caixa(g,6,2.6,2.4,0xb9bcc4,-1,1.7,0);caixa(g,2,2.2,2.4,0xc0392b,3.2,1.4,0)}else{caixa(g,3.8,.8,1.9,0x3a7bd5,0,.7,0);caixa(g,2,.7,1.7,0x9fc4ee,-.3,1.4,0)}w.add(g);poe(g,s,l);return{s,l}});
 const PREGO=345;for(let i=0;i<14;i++){const p=via(PREGO,-6+i*.45),c=new T.Mesh(new T.ConeGeometry(.15,.45,4),lam(0xd0d4da));c.position.set(p.x,.25,p.z);w.add(c)}
 const desvia=(s,base)=>{let l=base;for(const o of obst){const d=o.s-s;if(d>-8&&d<22){const k=Math.min(1,(22-d)/12,(d+8)/6);l+=((o.l>0?-3.5:3.5)-l)*k}}return l};
 window.musicaCorrida?.play?.()?.catch?.(()=>{});
 roda(21,(t,dt,c)=>{const se=t<16?t*29:464+(1-(1-Math.min(1,(t-16)/3))**2)*42,esc=t>=19;
  const eL=esc?7:se>PREGO-30&&se<PREGO+20?3.5:desvia(se,2),eg=se>S1-8&&se<S1+ARCO+8?-.45:0;
  const ep=poe(eu,se,t>17?Math.min(9,(t-17)*5):eL,t<16?eg:t>18?-1.2:0);
  let rs=se+9;const furou=rs>PREGO;if(furou)rs=PREGO+(1-Math.exp(-(t-(PREGO-9)/29)*1.6))*18;
  const rp=poe(riv,rs,furou?-3:desvia(rs,-2),furou?Math.min(5,(t-11.6)*4):eg);if(furou)riv.position.y=-.06;
  pol.forEach((p,i)=>{p.a.visible=(t*8+i|0)%2===0;p.b.visible=!p.a.visible;
   const bate=i===2?1:0,curva=i<2;
   if(p.voo){p.voo+=dt;const k=p.voo;if(k<2.2){p.g.position.addScaledVector(p.v,dt);p.g.position.y=Math.max(.6,.14+k*9-k*k*6);p.g.rotation.x+=dt*7;p.g.rotation.z+=dt*4}return}
   let s=se-13-i*6;if(t>11.6&&i>1)s=Math.min(s,PREGO+4+i*3);
   if(t>15&&i>1)s=PREGO+4+i*3;
   p.s=s;poe(p.g,s,bate&&s>95?-3:desvia(s,p.l),eg);
   if((curva&&s>S1+2)||(bate&&s>101)){p.voo=.01;const a=via(s).a;p.v=V(Math.cos(a)*(curva?22:8),0,-Math.sin(a)*22+(bate?i:0))}});
  let txt='Polícia! Foge!';
  if(se>S1-25&&se<S1+45&&t<11){c.position.set(S1+27,2.4,-1-R0*.2);c.lookAt(pol[0].voo?pol[0].g.position:ep&&eu.position);txt='Curva fechada!'}
  else if(t>11.2&&t<15){const p=via(PREGO+34,7);c.position.set(p.x,3,p.z);c.lookAt(riv.position);txt=t<12.6?'Espinhos na pista!':'Pegaram o rival'}
  else if(t>16){const p=via(se+9,esc?-1:0);c.position.set(p.x,2.4,p.z);c.lookAt(eu.position);txt=esc?'Escapamos.':'Entra no beco!'}
  else{const p=via(se-9,eL*.5+Math.sin(t*.7)*3);c.position.set(p.x+(Math.random()-.5)*.08,3.4,p.z);c.lookAt(ep.x,1,ep.z)}
  eu.children.at(-1).visible=t<19.6;if(esc){w.fog.near=8;w.fog.far=45}
  return{w,txt,blur:t<16&&!(t>11.2&&t<15)?5:0,rpm:esc?.1:.65+Math.sin(t*2.3)*.2}},fim)}

const hq0=window.tocarHQ;if(hq0)window.tocarHQ=(k,depois)=>{if(k!==10)return hq0(k,depois);fuga(()=>hq0(k,depois))};

const larga2=larga;larga=function(){
 transito.forEach(q=>{if(q.extra){q.g.remove(q.extra);q.extra=null}});
 larga2();if(atual===4)return;
 const hist=window.HIST&&!window.ON,cap=hist?Math.min(9,window.HIST.f||0):0,tipo=window.tipoSaida();
 if(hist){transito.forEach((q,k)=>{if(k){q.g.visible=false;q.prog=-1e9;q.v=0}});const q=transito[0];q.extra=new T.Group();q.extra.userData.extra=1;enfeita(q.extra,cap);q.g.add(q.extra)}
 if(ativo||tipo==='simples')return;
 const depois=()=>{pausado=false;if(tipo==='lancada')window.lanca()};
 if(hist&&atual===5)beco(cap,depois);else entrada(tipo==='lancada',depois)};

// na história só o rival corre
const trafego2=trafego;trafego=function(dt){trafego2(dt);if(window.HIST&&!window.ON&&atual!==4)transito.forEach((q,k)=>{if(k){q.g.visible=false;q.prog=-1e9;q.v=q.atual=0}})};

// atalho no botão de gráficos para testar as cenas sem terminar a história
const b=document.createElement('button');b.textContent='Testar fuga';b.style.cssText='position:fixed;left:8px;bottom:8px;z-index:6';
b.onclick=()=>{b.blur();if(!ativo)fuga(()=>{pausado=false})};document.body.appendChild(b);
setInterval(()=>b.style.display=dirigindo&&!ativo?'block':'none',400);
})();
