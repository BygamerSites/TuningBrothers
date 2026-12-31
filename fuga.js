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

function mundo(ceu=0x0a0d1c){const cena=new T.Scene();cena.background=new T.Color(ceu);cena.fog=new T.Fog(ceu,40,150);const w=new T.Group();cena.add(w);cena.chao=w;
 w.add(new T.HemisphereLight(0x8090c8,0x202028,.8));const sol=new T.DirectionalLight(0x9ab0ff,.5);sol.position.set(3,8,4);w.add(sol);
 caixa(w,900,.1,900,0x1c1d24,200,-.1,-200);
 for(let s=0;s<560;s+=6)for(const l of[-9,9]){const p=via(s,l),a=(o)=>{o.rotation.y=p.a;return o};
  a(caixa(w,6,.25,3,0x77757a,p.x,.1,p.z));
  if(s%12===0){const q=via(s,l*1.7),h=6+(s*7%11);a(caixa(w,9,h,6,[0x2a2438,0x3a2b2b,0x1f2f3a][s%36/12],q.x,h/2,q.z));a(caixa(w,6,.8,6.1,0,q.x,h*.6,q.z,new T.MeshBasicMaterial({color:0x8a7a40})))}
  if(s%30===0){const q=via(s,l*.92);caixa(w,.8,1,.8,0x2f6b4a,q.x,.6,q.z)}
  if(s%30===18){const q=via(s,l*.92);caixa(w,.2,1.2,.2,0x6a4a2a,q.x,.6,q.z);const c=new T.Mesh(new T.IcosahedronGeometry(.9,0),lam(0x3f8a36));c.position.set(q.x,1.7,q.z);w.add(c)}}
 return cena}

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
 (function f(agora){if(acabou)return;const dt=Math.min(.05,Math.max(0,(agora-ant)/1000));ant=agora;t+=dt;
  if(cam2.aspect!==innerWidth/innerHeight){cam2.aspect=innerWidth/innerHeight;cam2.updateProjectionMatrix()}
  const r=quadro(t,dt,cam2);txt.textContent=r.txt||'';som.set(r.rpm??.6);preto.style.opacity=Math.max(0,1-t/.5,1-(dur-t)/.45);R.render(r.w,cam2);t<dur?requestAnimationFrame(f):sai()})(ant)}

// antes da corrida da história: nosso carro no beco, o rival chega, faróis acendem e saímos acelerando
function beco(cap,fim){const w=mundo(),eu=clona(carro),riv=clona(transito[0].g,CORES[cap%10]);enfeita(riv,cap);w.add(eu,riv);const luz=faroisDe(eu);
 const muro=[caixa(w,3,7,3,0x141018,24,3.5,4),caixa(w,3,7,3,0x141018,34,3.5,4)];
 roda(7.5,(t,dt,c)=>{const chega=Math.sin(Math.min(1,t/3.2)*PI/2),sai=Math.max(0,t-5.3),s=()=>(Math.random()-.5)*(t>3.6&&t<5.3?.07:0);
  poe(riv,-10+chega*44+sai*sai*14,-2+s(),(1-chega)*1.2);
  poe(eu,29+sai*sai*16,Math.max(-.0,6-sai*7)+s(),sai?Math.min(.7,sai)*Math.max(0,1-(sai-.7)):0);
  luz.visible=t>3.2&&!(t<3.6&&(t*14|0)%2);
  if(t<5.3){c.position.set(39-t*.5,1.6,-1);c.lookAt(29,1,3)}else{c.position.set(30,2.6,-5);c.lookAt(eu.position)}
  return{w,rpm:sai?Math.min(1,.4+sai*.35):t>3.6?.35+Math.abs(Math.sin(t*9))*.45:.1,txt:t<3.2?'O rival chegou…':t<5.3?'Ele te desafiou':'Acelera!'}},fim)}

// entrada: passarinho no céu, o carro passa por cima, imagens de TV e chegada
function entrada(lancada,fim){const w=mundo(0x74b6ee),eu=clona(carro),ave=new T.Group(),cab=new T.Group();w.add(eu,ave);
 const bola=(p,r,c,x,y,z)=>{const m=new T.Mesh(new T.SphereGeometry(r,12,9),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m};
 bola(ave,.2,0x8a5a32,0,0,0).scale.set(1.3,1,1);bola(ave,.15,0xe8b877,.07,-.05,0);cab.position.set(.22,.2,0);ave.add(cab);bola(cab,.14,0xa8743f,0,0,0);
 const bico=new T.Mesh(new T.ConeGeometry(.05,.18,6),new T.MeshBasicMaterial({color:0xf6a514}));bico.position.x=.19;bico.rotation.z=-PI/2;cab.add(bico);
 for(const z of[-.08,.08]){bola(cab,.035,0xffffff,.09,.04,z);bola(cab,.02,0x111111,.115,.04,z*1.15)}
 const asas=[-1,1].map(l=>{const g=new T.Group();g.position.set(0,.05,l*.16);caixa(g,.24,.03,.34,0x5c3a22,-.03,0,l*.17);ave.add(g);return g});
 caixa(ave,.25,.04,.16,0x5c3a22,-.33,.03,0);for(const z of[-.07,.07])caixa(ave,.03,.16,.03,0xf6a514,0,-.26,z);
 roda(11,(t,dt,c)=>{if(c.near!==.05){c.near=.05;c.updateProjectionMatrix()}
  const passa=t>=3.2;w.chao.visible=passa;eu.visible=passa;ave.visible=!passa;let txt='';
  let x=-20+22*(t-3.2),giro=0,l=0;
  if(t>=8.2){const u=Math.min(2.5,t-8.2);x=90+22*(lancada?t-8.2:u-u*u/5);giro=lancada?0:Math.sin(u/2.5*PI)*1.1}
  else if(t>4.6){l=Math.sin((t-4.6)*2.6)*1.8;giro=-Math.cos((t-4.6)*2.6)*.22}
  eu.position.set(x,.14,l);eu.rotation.set(0,giro,0,'YZX');eu.children.forEach(o=>{if(o.userData.roda)o.rotation.z-=dt*(lancada||t<9.5?28:8)});
  if(!passa){const voo=Math.max(0,t-2.4);ave.position.set(1.45+voo*voo*2,1.66+voo*voo*5,voo*voo);
   cab.rotation.z=t<1?-Math.abs(Math.sin(t*9))*1.1:0;cab.rotation.y=t>1&&t<1.8?PI*.75:0;
   ave.rotation.y=t<1.8?PI*.12:PI;asas.forEach((a,i)=>a.rotation.x=voo?Math.sin(t*34)*(i?1:-1):0);
   c.position.set(0,1,0);c.lookAt(1.45,1.66,0)}
  else if(t<4.6){c.position.set(0,.1,0);c.lookAt(-1.4,2,.01)}
  else{if(t<6.3){c.position.set(34,1.8,7);txt='● Ao vivo'}else if(t<8.2){c.position.set(78,.55,-5);txt='● Ao vivo'}else{c.position.set(124-(t-8.2),1.2,4.5);txt=t>10?'Valendo!':''}
   c.lookAt(x,.9,l)}
  return{w,txt,rpm:!passa?(t>2.2?.25:0):t<8.2?.6+Math.sin(t*3)*.15:lancada?.75:Math.max(.2,.8-(t-8.2)*.25)}},fim)}

// fuga antes da HQ final
function fuga(fim){const w=mundo(),eu=clona(carro),riv=clona(transito[0].g,CORES[9]);enfeita(riv,9);w.add(eu,riv);faroisDe(eu);
 const pol=[0,1,2,3,4].map(i=>{const g=clona(transito[0].g,i%2?0xf4f4f4:0x15171c);const a=caixa(g,.5,.2,.6,0,0,1.6,-.35,new T.MeshBasicMaterial({color:0xff2030})),b=caixa(g,.5,.2,.6,0,0,1.6,.35,new T.MeshBasicMaterial({color:0x2060ff}));w.add(g);return{g,a,b,s:-12-i*7,l:[-3,3,0,-3,3][i],voo:0}});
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
  return{w,txt,rpm:esc?.1:.65+Math.sin(t*2.3)*.2}},fim)}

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
