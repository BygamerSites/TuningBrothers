// Rodada 2: beco escuro, fuga da polícia e rivais únicos
(()=>{
let ativo=false;
const PI=Math.PI,ss=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},V=(x,y,z)=>new T.Vector3(x,y,z),lam=c=>new T.MeshLambertMaterial({color:c}),
 caixa=(p,w,h,d,c,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m||lam(c));o.position.set(x,y,z);p.add(o);return o};
const CORES=[0xc0182a,0x1457d9,0xf2b705,0x15a34a,0x7b2fbe,0xff6a00,0x0ea5b7,0xe0218a,0xdddddd,0x111111];

function clona(g,cor){const c=g.clone(true);c.visible=true;c.children.filter(o=>o.userData.extra).forEach(o=>c.remove(o));c.traverse(o=>{if(!o.isMesh||cor==null)return;const m=o.material;if(m.color&&!o.userData.roda&&!o.parent?.userData.roda&&m.color.getHSL({}).l>.12){o.material=m.clone();o.material.color.set(cor);o.material.vertexColors=false}});return c}
// cada rival da história tem cor, faixa e aerofólio próprios
function enfeita(g,i){const c=CORES[i%10];caixa(g,.35,.08,1.9,c,-1.85,1.15+(i%3)*.18,0);for(const z of[-.7,.7])caixa(g,.1,.35+(i%3)*.18,.1,0x111111,-1.85,.95,z)}

// trajeto: reta, curva fechada à esquerda, reta
const R0=15,ARCO=R0*PI/2;let S1=240,trilha=null;
// caminho que segue a pista verdadeira, já nas coordenadas da cena
function preparaTrilha(){const P=pista.P,a0=Math.atan2(-(P[4].z-P[0].z),P[4].x-P[0].x),c=Math.cos(a0),n=Math.sin(a0),y0=chao(P[0].x,P[0].z);
 const pts=P.map(p=>({x:(p.x-P[0].x)*c-(p.z-P[0].z)*n,z:(p.x-P[0].x)*n+(p.z-P[0].z)*c,y:chao(p.x,p.z)-y0})),d=[0];
 for(let i=1;i<pts.length;i++)d[i]=d[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);
 const ang_=i=>Math.atan2(-(pts[i+1].z-pts[i].z),pts[i+1].x-pts[i].x);
 trilha=(s,l=0)=>{let i=0;while(i<pts.length-2&&d[i+1]<s)i++;const A=pts[i],B=pts[i+1],k=(s-d[i])/((d[i+1]-d[i])||1),a=ang_(i);
  return{x:A.x+(B.x-A.x)*k+Math.sin(a)*l,z:A.z+(B.z-A.z)*k+Math.cos(a)*l,y:A.y+(B.y-A.y)*Math.max(0,Math.min(1,k)),a}};
 // primeira curva fechada depois de 100 m: é onde a polícia bate
 S1=240;for(let q=100;q<300;q+=5){const v=trilha(q+30).a-trilha(q).a;if(Math.abs(Math.atan2(Math.sin(v),Math.cos(v)))>.6){S1=Math.max(150,q);break}}}
function via(s,l=0){if(trilha)return trilha(s,l);let x,z,a;if(s<S1){x=s;z=0;a=0}else if(s<S1+ARCO){a=(s-S1)/R0;x=S1+Math.sin(a)*R0;z=-R0+Math.cos(a)*R0}else{a=PI/2;x=S1+R0;z=-R0-(s-S1-ARCO)}return{x:x+Math.sin(a)*l,z:z+Math.cos(a)*l,a}}
const poe=(o,s,l,giro=0,y=.14)=>{const p=via(s,l);o.position.set(p.x,y+(p.y||0),p.z);o.rotation.set(0,p.a+giro,0,'YZX');return p};

// céu, chão, pista e tipo de beirada de cada mapa
const TEMAS={0:[0x74b6ee,0x4f7a3a,0x44464c,'autodromo'],1:[0xf0a064,0x3f6a30,0x3c3e46,'bosque'],2:[0x9cc4e0,0x5d7a35,0x8a6a45,'mato'],3:[0xe8a86a,0xc08a55,0x6a5548,'canyon'],5:[0x0a0d1c,0x1c1d24,0x26272e,'cidade']};
function mundo(real){const[c0,chao_,asfalto,tipo]=TEMAS[atual]||TEMAS[0],ceu=window.HIST&&S.noite?0x0a0d1c:c0;
 const cena=new T.Scene();cena.background=new T.Color(ceu);cena.fog=new T.Fog(ceu,40,150);const w=new T.Group();cena.add(w);cena.chao=w;
 cena.add(new T.HemisphereLight(0xffffff,0x303038,ceu<0x202040?.6:.85));const sol=new T.DirectionalLight(0xfff0d0,ceu<0x202040?.35:.8);sol.position.set(3,8,4);cena.add(sol);
 if(real)return cena;caixa(w,900,.1,900,chao_,200,-.12,-200);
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

// visual das cutscenes: céu em degradê, sombra no chão, postes e acabamento por estilo
function visual(cena,real){const w=cena.chao,cor=cena.fog.color,noite=cor.getHex()<0x202040;
 const tela=(W,H,f)=>{const c=document.createElement('canvas');c.width=W;c.height=H;f(c.getContext('2d'));return new T.CanvasTexture(c)};
 const alto=noite?'#03040c':real?'#3d6394':'#1f7ae0',meio='#'+cor.getHexString(),sol=noite?'#e8ecff':'#ffe27a';
 cena.background=tela(512,256,g=>{const d=g.createLinearGradient(0,0,0,160);d.addColorStop(0,alto);d.addColorStop(1,meio);g.fillStyle=d;g.fillRect(0,0,512,256);
});
 const sombra=tela(64,64,g=>{const d=g.createRadialGradient(32,32,real?4:26,32,32,31);d.addColorStop(0,real?'#000d':'#0009');d.addColorStop(1,'#0000');g.fillStyle=d;g.fillRect(0,0,64,64)});
 for(const c of cena.carros||[]){const s=new T.Mesh(new T.PlaneGeometry(6,3),new T.MeshBasicMaterial({map:sombra,transparent:true,depthWrite:false}));s.rotation.x=-PI/2;s.position.y=-.12;s.userData.sombra=1;c.add(s)}
 if(noite&&!cena.userData.real){const luz=new T.MeshBasicMaterial({color:0xffc774,transparent:true,opacity:real?.13:.22,depthWrite:false,blending:T.AdditiveBlending});
  for(let s=12;s<560;s+=24){const p=via(s,6),q=via(s,4);caixa(w,.14,5,.14,0x15161c,p.x,2.5,p.z);caixa(w,.5,.2,.5,0,p.x,5,p.z,new T.MeshBasicMaterial({color:0xffe2a8}));
   const chao=new T.Mesh(new T.CircleGeometry(3.2,20),luz);chao.rotation.x=-PI/2;chao.position.set(q.x,.012,q.z);w.add(chao)}}
 // carro: reflexo do céu no realista, tinta chapada no cartoon
 const degraus=tela(4,1,g=>['#555','#999','#ddd','#fff'].forEach((k,i)=>{g.fillStyle=k;g.fillRect(i,0,1,1)}));degraus.magFilter=degraus.minFilter=T.NearestFilter;degraus.generateMipmaps=false;
 const face=tela(64,64,g=>{const d=g.createLinearGradient(0,0,0,64);[alto,meio,'#ffffff','#25222a'].forEach((k,i)=>d.addColorStop([0,.4,.5,.56][i],k));g.fillStyle=d;g.fillRect(0,0,64,64)}).image,env=new T.CubeTexture(Array(6).fill(face));env.needsUpdate=true;
 for(const c of cena.carros||[])c.traverse(o=>{const m=o.material;if(!o.isMesh||!m.isMeshPhongMaterial)return;
  if(real){const n=o.material=m.clone();n.envMap=env;n.combine=T.MixOperation;n.reflectivity=m.transparent?.1:.25;n.shininess=90;n.specular.setHex(0x666666)}
  else o.material=new T.MeshToonMaterial({color:m.color,map:m.map,vertexColors:m.vertexColors,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,side:m.side,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits,gradientMap:degraus})})}

// carrocerias que só os dois chefes finais têm: 0 = cunha baixa, 1 = bruto alto
function chefe(g,tipo,cor){g.children.filter(o=>!o.userData.roda).forEach(o=>g.remove(o));
 const tinta=c=>new T.MeshPhongMaterial({color:c,shininess:80,specular:0x555555});
 const peca=(pts,larg,mat,k)=>{const f=new T.Shape();pts.forEach(([x,y],i)=>f[i?'lineTo':'moveTo'](x,y));const geo=new T.ExtrudeGeometry(f,{depth:larg,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1});geo.translate(0,0,-larg/2);const m=new T.Mesh(geo,mat);m.userData.k=k;g.add(m)};
 const vidro=tinta(0x0c1420),preto=tinta(0x101014);
 if(!tipo){peca([[-2.3,.3],[2.45,.25],[2.4,.45],[.7,.82],[-1.3,.95],[-2.3,1]],1.75,tinta(cor),'lataria');peca([[-1.2,.9],[.75,.8],[0,1.22],[-.6,1.22]],1.4,vidro,'vidro');
  peca([[-2.5,1.3],[-2,1.3],[-2,1.38],[-2.5,1.42]],2.1,preto,'aerofolio');for(const z of[-.7,.7])peca([[-2.3,.95],[-2.15,.95],[-2.15,1.3],[-2.3,1.3]],.08,preto,'aerofolio')}
 else{peca([[-2.25,.4],[2.25,.4],[2.3,1.1],[.9,1.2],[-2.25,1.2]],1.85,tinta(cor),'lataria');peca([[-1.6,1.2],[.8,1.2],[.45,1.75],[-1.35,1.75]],1.65,vidro,'vidro');peca([[-1.4,1.74],[.5,1.74],[.45,1.86],[-1.35,1.86]],1.7,preto,'teto');
  peca([[2.3,.4],[2.55,.45],[2.55,1],[2.3,1.05]],1.5,preto,'dianteira');peca([[1,1.18],[2,1.15],[1.9,1.42],[1.1,1.42]],.7,preto,'capo')}
 const farol=new T.MeshBasicMaterial({color:0xfff6c0}),lanterna=new T.MeshBasicMaterial({color:0xff2030});
 for(const z of[-.6,.6]){caixa(g,.06,.14,.4,0,tipo?2.62:2.47,tipo?.85:.38,z,farol);caixa(g,.06,.14,.4,0,-2.36,.85,z,lanterna)}}

// de noite na rua, a corrida fica escura entre os postes
let lampadas=null;const render2=R.render.bind(R);
R.render=(cen,c)=>{if(window.LEVE||cen!==sc||c!==cam)return render2(cen,c);
 const escuro=dirigindo&&atual!==4&&(atual===5||S.noite);if(!lampadas){if(!escuro)return render2(cen,c);lampadas=[0,1,2,3].map(()=>{const l=new T.PointLight(0xffb45a,0,20,2);sc.add(l);return l})}
 const perto=escuro?postes.map(p=>[(p[0]-carro.position.x)**2+(p[1]-carro.position.z)**2,p]).sort((a,b)=>a[0]-b[0]).slice(0,4):[];
 lampadas.forEach((l,i)=>{const q=perto[i];l.intensity=q?(window.realista?1.8:1.4):0;if(q){l.color.set(window.realista?0xffb45a:i%2?0x35d0ff:0xff4fa0);l.position.set(q[1][0],chao(q[1][0],q[1][1])+5,q[1][1])}});
 const a=sol.intensity,b=hemi.intensity;if(escuro){sol.intensity=a*.3;hemi.intensity=b*.45}render2(cen,c);sol.intensity=a;hemi.intensity=b};

// cada rival da história tem carroceria e pintura que o jogador não está usando
const PINTA=['#c0182a','#1457d9','#f2b705','#15a34a','#7b2fbe','#ff6a00','#0ea5b7','#e0218a','#dddddd','#111111'];
function rival(q,cap){const livres=marcas.map((_,i)=>i).filter(i=>i!==S.marca),antes={m:S.marca,k:S.cor.lataria,d:S.dec,f:S.f1,c:carro};
 S.marca=livres[cap%livres.length];S.cor.lataria={a:PINTA[cap%10],b:'#00e5ff',g:false,d:'x'};delete S.dec;S.f1=false;carro=null;
 montar();sc.remove(carro);q.g.clear();q.extra=null;q.g.add(carro);carro.position.set(0,.14,0);
 if(cap>=livres.length)chefe(carro,cap-livres.length,PINTA[cap%10]);
 if(cap===9)chamas(carro);
 S.marca=antes.m;S.cor.lataria=antes.k;S.f1=antes.f;if(antes.d)S.dec=antes.d;carro=antes.c}

// rival final: Hellcat preto com fogo nas duas laterais
function chamas(g){const cores=[0xff2a00,0xff7a00,0xffd000];for(const z of[-1,1])for(let i=0;i<9;i++){const k=i%3,len=.95-k*.18;
 const f=new T.Mesh(new T.ConeGeometry(.17-k*.03,len,6),new T.MeshBasicMaterial({color:cores[k]}));f.rotation.z=PI/2;f.scale.z=.2;
 f.position.set(1.35-i*.36-len/2,.62+k*.09,z*(1+k*.012));f.onBeforeRender=()=>{f.scale.y=1+Math.sin(performance.now()/70+i*2)*.18};g.add(f)}}
function hellcat(){const g=carroJogo(8,'#111111');chefe(g,1,0x111111);chamas(g);return g}
// a BMW do jogador: azul royal com prata no capô/teto/dianteira e faixa lateral (a mesma do começo da história)
function bmwDoJogador(){const g=carroJogo(3,'#1457d9');
 g.traverse(o=>{if(o.isMesh&&/^(capo|teto|dianteira)$/.test(o.userData.k)){o.material=o.material.clone();o.material.color.set(0xc8ced8);o.material.vertexColors=false}});
 for(const z of[-.99,.99])caixa(g,2.6,.16,.03,0xc8ced8,-.2,.72,z).rotation.z=.3;return g}

// cenas da história: andar/encarar usam posição e ângulo absolutos (nada acumula)
const olha=(p,x,z)=>{p.rotation.y=Math.atan2(-(z-p.position.z),x-p.position.x)};
function anda(p,t,ini,fim_,a,b){const k=ss((t-ini)/(fim_-ini)),f=k>0&&k<1?Math.sin(t*9)*.5:0;
 p.position.x=a[0]+(b[0]-a[0])*k;p.position.z=a[1]+(b[1]-a[1])*k;p.pernas.forEach((q,n)=>q.rotation.z=n?-f:f);if(k>0&&k<1)olha(p,b[0],b[1])}
const braco=(p,i,z,cot=0)=>{p.bracos[i].rotation.set(0,0,z);p.cotovelos[i].rotation.z=cot};

// as duas cenas da história acontecem no mapa de cidade que o jogo já tem (atual=5)
function mundoCidade(){const antes=atual;atual=5;preparaTrilha();const w=mundo(true);atual=antes;w.userData.real=1;return w}

// o carro quebra e o rival leva embora a BMW
window.cenaBMW=fim=>{const w=mundoCidade(),bmw=bmwDoJogador(),rv=hellcat();
 w.chao.add(bmw,rv);w.chao.carros=w.carros=[bmw,rv];const farol=faroisDe(bmw);faroisDe(rv);
 const eu=boneco(w,0,0,0,'piloto'),ele=boneco(w,0x222228,0,0);
 const fumo=[...Array(10)].map(()=>{const m=new T.Mesh(new T.SphereGeometry(.3,8,6),new T.MeshBasicMaterial({color:0xbbbbbb,transparent:true,depthWrite:false}));w.add(m);return m});
 roda(17,(t,dt,c)=>{const sai=Math.max(0,t-12.5),x=20+ss(t/4)*16;
  poe(bmw,x+sai*sai*6,-2+(t<3?Math.sin(t*9)*.08:0));poe(rv,10+ss((t-4)/3)*24,2);
  fumo.forEach((m,i)=>{const k=(t*.6+i/10)%1;m.visible=t>1&&t<10.5;m.position.set(bmw.position.x+1.7-k*.6,1+k*2.2,bmw.position.z+Math.sin(i*3)*.3);m.scale.setScalar(.5+k*1.6);m.material.opacity=.6*(1-k)});
  farol.visible=t<3?(t*7|0)%2===0:t>11.6;
  eu.visible=t>4.2;eu.position.set(40,0,-4);olha(eu,bmw.position.x,bmw.position.z);
  const d=ss((t-12.8)/1);braco(eu,0,2.3*d,1.6*d);braco(eu,1,2.3*d,1.6*d);
  ele.visible=t>7.4&&t<11;anda(ele,t,8,10.8,[34,.6],[36,-3.1]);if(t<8.6)olha(ele,40,-4);
  eu.vivo(t,1);ele.vivo(t,3,0,{fala:t<8.6?1:0});
  if(t<4){c.position.set(x+7,1.8,-6);c.lookAt(x,.8,-2)}else if(t<10.8){c.position.set(44,2.2,-6.5);c.lookAt(35,1,-1)}
  else{c.position.set(33,2.6,-10);c.lookAt(sai?Math.min(48,bmw.position.x):39,1,-2.5)}
  return{w,rpm:t<3?.2+Math.abs(Math.sin(t*11))*.25:t<12?.1:Math.min(1,.4+sai*.2),txt:t<4?'A BMW quebrou…':t<8?'':t<12?'“Belo carro. Agora é meu.”':'Ele levou seu carro embora!'}},fim,true)};

// vitória final: o rival devolve a BMW do jogador
window.cenaHellcat=fim=>{const w=mundoCidade(),h=bmwDoJogador();w.chao.add(h);w.chao.carros=w.carros=[h];const farol=faroisDe(h);
 const eu=boneco(w,0,0,0,'piloto'),ele=boneco(w,0x222228,0,0);
 roda(15,(t,dt,c)=>{const sai=Math.max(0,t-10.5),x=12+ss(t/3.5)*22;
  poe(h,x+sai*sai*5,-1.5);farol.visible=t<3.5||t>9.4;
  eu.visible=t<8.8;anda(eu,t,7,8.8,[38,-4],[34,-2.7]);if(t<7)olha(eu,35,-4);
  ele.visible=t>3.8;anda(ele,t,4,5.6,[34,-2.7],[36.6,-4]);if(t>=5.6)olha(ele,sai?h.position.x:38,sai?-1.5:-4);
  const e=ss((t-5.7)/.6)*(1-ss((t-7)/.6));braco(ele,1,1.35*e,.15*e);braco(eu,0,1.2*e,.2*e);
  if(t>=5.7&&!w.userData.chave){w.userData.chave=1;try{window.somToca?.('clique',.8)}catch(_){}}
  eu.vivo(t,1);ele.vivo(t,3,0,{fala:t>5.6&&t<7?1:0});
  if(sai&&ele.cabeca){ele.cabeca.rotation.z=-.4*ss(sai)}
  if(t<4){c.position.set(44,1.8,-7);c.lookAt(x,.8,-1.5)}else if(t<9){c.position.set(37.5,1.7,-8.5);c.lookAt(36.5,1,-3)}
  else{c.position.set(43,1.6,-5);c.lookAt(h.position)}
  return{w,rpm:t<3.5?.4:t<9.4?.1:Math.min(1,.4+sai*.25),canta:sai>.2&&sai<1.2,txt:t<4?'O último rival parou…':t<9?'“Sua BMW. Desculpe pelo que fiz.”':'A BMW é sua de novo!'}},fim,true)};

// modelos do próprio jogo: carros da garagem e os bonecos do pódio
function carroJogo(marca,cor){const a={m:S.marca,k:S.cor.lataria,d:S.dec,f:S.f1,c:carro};S.marca=marca;S.cor.lataria={a:cor,b:'#00e5ff',g:false,d:'x'};delete S.dec;S.f1=false;carro=null;
 montar();const g=carro;sc.remove(g);S.marca=a.m;S.cor.lataria=a.k;S.f1=a.f;if(a.d)S.dec=a.d;carro=a.c;return g}
function boneco(pai,roupa,x,z,tipo){const olhos=[],sob=[],capa=tipo==='piloto'?cores().c:0xf2f2f2;if(tipo==='piloto')roupa=cores().m;const p=new T.Group();p.position.set(x,0,z);pai.add(p);
 const peca=(g,geo,c,X,Y,Z)=>{const m=new T.Mesh(geo,lam(c));m.position.set(X,Y,Z);g.add(m);return m},cil=(a,b,h)=>new T.CylinderGeometry(a,b,h,12),bola=r=>new T.SphereGeometry(r,16,12),domo=(r,a)=>new T.SphereGeometry(r,18,10,0,PI*2,0,a),grupo=(g,X,Y,Z)=>{const q=new T.Group();q.position.set(X,Y,Z);g.add(q);return q},pele=0xf1c49b,pol=tipo==='policia',calca=pol?0x10182c:tipo?roupa:0x222233;
 const pescoco=grupo(p,0,1.95,0);
 p.joelhos=[];p.cotovelos=[];
 p.pernas=[-.19,.19].map(l=>{const q=grupo(p,0,.85,l);peca(q,cil(.15,.12,.45),calca,0,-.2,0);const j=grupo(q,0,-.42,0);p.joelhos.push(j);peca(j,bola(.12),calca,0,0,0);peca(j,cil(.12,.1,.4),calca,0,-.19,0);caixa(j,.38,.17,.22,0x111111,.07,-.36,0);return q});
 peca(p,cil(.34,.26,.85),roupa,0,1.27,0).scale.x=.7;peca(p,bola(.34),roupa,0,1.68,0).scale.set(.7,.5,1);peca(p,cil(.11,.12,.14),pele,0,1.87,0);
 peca(pescoco,bola(.27),pele,0,.15,0);peca(pescoco,bola(.045),pele,.27,.12,0);for(const l of[-.1,.1]){olhos.push(peca(pescoco,bola(.035),0x111111,.25,.18,l));sob.push(caixa(pescoco,.03,.03,.11,0x3a2418,.27,.24,l))}const boca=caixa(pescoco,.03,.03,.12,0x7a2a22,.26,.03,0);
 p.cabeca=pescoco;
 p.rosto=e=>{const s=e==='susto',d=e==='dor';olhos.forEach(o=>o.scale.set(1,s?1.8:d?.25:1,s?1.8:1));sob.forEach((b,i)=>{b.position.y=s?.3:.24;b.rotation.x=d?(i?.5:-.5):0});boca.scale.set(1,s?3.5:d?2.5:1,s?.7:1)};
 // vida continua: respiração, balanço de peso e cabeça olhando pros lados (nada de pose de zumbi)
 // vida continua: respiracao, balanco de peso e cabeca olhando pros lados (limites naturais, sem rodar 360 graus).
 // Cada quadro desfaz a oscilacao anterior e aplica a nova por cima da pose atual, entao nada acumula.
 p.vivo=(tt,fase=0,extra=0,est={})=>{const dv=p._dv||(p._dv=[]);for(const q of dv)q[0][q[1]]-=q[2];dv.length=0;
  const add=(o,k,v)=>{if(v){o[k]+=v;dv.push([o,k,v])}},respira=Math.sin(tt*2.3+fase),fa=est.fala||0,di=est.digita||0,mi=est.mira||0;
  add(p.position,'y',respira*.012+extra);
  p.bracos.forEach((b,i)=>{add(b.rotation,'x',Math.sin(tt*1.7+fase+i*2.1)*(.055+mi*.04));
   if(fa)add(b.rotation,'x',Math.max(0,Math.sin(tt*4.2+fase+i*1.9))*fa*.22);
   if(di)add(b.rotation,'x',Math.sin(tt*7+i*2.4)*.14)});
  p.cotovelos.forEach((c,i)=>{add(c.rotation,'z',Math.sin(tt*2.1+fase+i*1.7)*(.06+fa*.14));if(di)add(c.rotation,'z',Math.cos(tt*6+i*2)*.1)});
  p.joelhos.forEach((j,i)=>add(j.rotation,'z',Math.max(0,Math.sin(tt*1.9+fase+i*3.1))*.05));
  if(p.cabeca){const c=p.cabeca; // olhada para os lados: no maximo ~18 graus pra cada lado
   add(c.rotation,'y',Math.sin(tt*.9+fase)*(.3+mi*.12));
   add(c.rotation,'z',Math.sin(tt*1.3+fase*1.7)*.05);
   if(fa)add(c.rotation,'x',Math.max(0,Math.sin(tt*4.2+fase))*fa*.1); // assente a cabeca enquanto fala
   if(di)add(c.rotation,'x',.2+Math.sin(tt*1.8)*.04); // olha pra tela do computador
   if(est.olhaBaixo)add(c.rotation,'x',.22+Math.max(0,Math.sin(tt*3.4))*.1);
   c.position.y=1.95+respira*.012}};
 p.bracos=[-1,1].map(l=>{const b=grupo(p,0,1.62,l*.43);peca(b,bola(.13),roupa,0,0,0);peca(b,cil(.11,.09,.4),roupa,0,-.18,0);const c=grupo(b,0,-.38,0);p.cotovelos.push(c);peca(c,cil(.09,.07,.34),roupa,0,-.16,0);peca(c,bola(.1),pele,0,-.37,0);return b});
 if(tipo){caixa(p,.5,.1,.56,0x0b0b0d,0,.9,0);caixa(p,.04,.12,.14,0xd9b23a,.26,.9,0)}
 if(pol){caixa(p,.03,.5,.09,0x05070f,.245,1.45,0);caixa(p,.04,.15,.13,0xf6c514,.245,1.55,-.17);caixa(p,.05,.06,.06,0xfff1a8,.26,1.55,-.17);
  for(const l of[-.34,.34])caixa(p,.24,.06,.16,0x2c3a66,0,1.82,l);caixa(p,.2,.34,.12,0x0b0b0d,0,.74,.34);
  peca(pescoco,cil(.3,.28,.17),0x10182c,0,.38,0);peca(pescoco,cil(.33,.33,.05),0x1b274a,0,.48,0);caixa(pescoco,.22,.04,.36,0x050505,.33,.31,0);caixa(pescoco,.04,.1,.11,0xf6c514,.3,.39,0)}
 else if(tipo){ // capacete fechado: casco inteiro, viseira escura na frente e queixeira
  const casco=new T.Mesh(new T.SphereGeometry(.34,22,18),new T.MeshPhongMaterial({color:capa,shininess:85,specular:0x555555}));casco.scale.set(1.08,1.02,.96);casco.position.set(.02,.15,0);pescoco.add(casco);
  const viseira=new T.Mesh(new T.CylinderGeometry(.35,.35,.14,22,1,true,PI/2-.78,1.56),new T.MeshPhongMaterial({color:0x0a1420,shininess:170,specular:0xaaaaaa,side:T.DoubleSide,transparent:true,opacity:.95}));viseira.scale.set(1.08,1,.96);viseira.position.set(.02,.2,0);pescoco.add(viseira);
  const queixeira=new T.Mesh(new T.CylinderGeometry(.345,.33,.17,22,1,true,PI/2-.72,1.44),new T.MeshPhongMaterial({color:capa,shininess:85,specular:0x555555,side:T.DoubleSide}));queixeira.scale.set(1.08,1,.96);queixeira.position.set(.02,-.01,0);pescoco.add(queixeira);
  caixa(pescoco,.4,.035,.09,0xffffff,.02,.49,0);
  for(const l of[-.31,.31]){const fone=peca(pescoco,cil(.09,.09,.05),0x11131a,.02,.13,l);fone.rotation.x=PI/2}
  for(const l of[-.18,.18])caixa(p,.02,.75,.06,0xf2f2f2,.24,1.35,l)}
 else{peca(pescoco,domo(.29,PI/2),roupa,0,.2,0);caixa(pescoco,.24,.04,.32,roupa,.3,.22,0)}
 return p}
// piso com textura: granulado no realista, blocos chapados no cartoon
function piso(cor){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=cor;g.fillRect(0,0,64,64);
 if(window.realista)for(let i=0;i<700;i++){g.fillStyle=i%2?'#0003':'#fff2';g.fillRect(Math.random()*64,Math.random()*64,1.5,1.5)}else{g.strokeStyle='#201a30';g.lineWidth=3;g.strokeRect(0,0,32,64);g.strokeRect(32,0,32,64)}
 const x=new T.CanvasTexture(c);return new T.MeshLambertMaterial({map:x})}

// rua de verdade no mapa ilegal: calçada, faixas, postes, semáforos, carros parados, cavaletes e galera
const postes=[];
function cores(){const d={c:'#f2f2f2',m:'#c0182a'};try{return Object.assign(d,JSON.parse(localStorage.getItem('piloto')))}catch(e){return d}}
const uiP=ui;ui=function(){uiP();if(aba!=='carro')return;const c=$('c'),v=cores();el('h3',c,'Piloto');const r=el('div',c,null,null,'r');
 for(const[k,n]of[['c','Capacete'],['m','Macacão']]){el('b',r,n);const i=el('input',r);i.type='color';i.value=v[k];i.setAttribute('aria-label',n);i.oninput=()=>{v[k]=i.value;try{localStorage.setItem('piloto',JSON.stringify(v))}catch(e){}}}};
const monta1=monta;monta=function(n){monta1(n);postes.length=0;
 // chão com textura: grão no realista, manchas chapadas no cartoon
 {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),real=window.realista;g.fillStyle='#fff';g.fillRect(0,0,128,128);
  for(let i=0;i<(real?2200:45);i++){g.fillStyle=real?(i%2?'#0004':'#0002'):(i%2?'#d8d8d8':'#eeeeee');g.beginPath();g.arc(Math.random()*128,Math.random()*128,real?1.2:5+Math.random()*8,0,7);g.fill()}
  const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(150,140);
  cena.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.geometry.attributes.position.count>60000&&!m.material.map){m.material.map=tx;m.material.needsUpdate=true}})}
 if(n===4){ // campo de rua: galera, carros em volta e refletores
  const carros=[1,3,5,7].map((i,j)=>carroJogo(i,['#8c2f39','#2f5d8c','#d9d9d9','#3d3d45'][j]));
  for(let i=0;i<16;i++){const x=-75+(i%8)*21,lado=i<8?1:-1;boneco(cena,[0xc0182a,0x1457d9,0x222228,0x15a34a][i%4],x,lado*56).rotation.y=lado*PI/2;
   if(i%2){const c=carros[i%4].clone();c.position.set(x+6,.14,lado*62);c.rotation.y=PI/2;cena.add(c)}
   if(i%4===0){caixa(cena,.4,10,.4,0x23242a,x,5,lado*59);caixa(cena,2.4,.8,.5,0,x,10,lado*59,new T.MeshBasicMaterial({color:0xfff2c0}))}}
  return}
 if(n!==5)return; // calçada, postes, carros parados e cavaletes: só no mapa de rua
 if(n!==5)return;
 const terra=n===2,serra=n===3,calcada=!terra&&!serra;
 const P=pista.P,hw=pista.hw,lotes_={},M=new T.Object3D();
 const poe_=(cor,w,h,d,x,y,z,a)=>{(lotes_[cor]=lotes_[cor]||[]).push([w,h,d,x,y,z,a])};
 let s=0,k=0;const parados=[],pocas=[],torcida=[];
 for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz);if(!L)continue;s+=L;if(s<3)continue;s=0;k++;
  const a=Math.atan2(-dz,dx),nx=-dz/L,nz=dx/L,em=(l,cor,w,h,d,y,f=0)=>poe_(cor,w,h,d,B.x+nx*l+dx/L*f,y,B.z+nz*l+dz/L*f,a);
  if(k%2&&!terra)em(0,0xf2c230,1.8,.02,.18,.05);
  for(const l of[-1,1]){if(calcada){em(l*(hw+1.5),n?0xb8b8b4:0x9a9a96,3.4,n?.22:.8,.3,n?.11:.4);em(l*(hw+2.9),0x6f6d72,3.4,.18,2.6,.09)}
   if(serra&&l>0){em(l*(hw+1.5),0xc8ccd2,3.4,.3,.12,.7);em(l*(hw+1.5),0x55585e,.15,.8,.15,.4)}
   if(terra&&k%5===0){em(l*(hw+1.6),0x5a3a22,.18,1.4,.18,.7);em(l*(hw+1.6),0xffe2a8,.3,.35,.3,1.55)}
   if(k%8===0&&!terra){postes.push([B.x+nx*l*(hw+1.4),B.z+nz*l*(hw+1.4)]);em(l*(hw+1.9),0x23242a,.15,5,.15,2.5);em(l*(hw+1.4),0xffe2a8,.5,.18,1,5)}
   if(k%11===(l>0?3:8)&&parados.length<10)parados.push([B.x+nx*l*(hw+3),B.z+nz*l*(hw+3),a]);
   if(k%8===0&&k%24)pocas.push([B.x+nx*l*(hw-.5),B.z+nz*l*(hw-.5)])}
  if(k%8===0&&terra)postes.push([B.x+nx*(hw+1.6),B.z+nz*(hw+1.6)]);
  if(k%24===0&&(n===5||n===0)){em(hw+1.7,0x23242a,.18,4,.18,2);em(hw+1.7,0x101014,.35,1.1,.35,4.4);em(hw+1.5,0xff3030,.1,.25,.25,4.7)}
  if(k%30<3){em(-hw-1.1,0xf26b1d,1.6,.35,.15,.8);em(-hw-1.1,0x222222,.12,.7,.5,.35)}
  if(k<6||k%40<2)if(torcida.length<14)torcida.push([B.x+nx*(hw+2.8),B.z+nz*(hw+2.8),a])}
 const geo=new T.BoxGeometry(1,1,1);
 for(const cor in lotes_){const q=lotes_[cor],claro=cor==0xffe2a8||cor==0xff3030,m=new T.InstancedMesh(geo,claro?new T.MeshBasicMaterial({color:+cor}):cor==0xb8b8b4?piso('#b8b8b4'):cor==0x6f6d72?piso('#6f6d72'):new T.MeshLambertMaterial({color:+cor}),q.length);
  q.forEach(([w,h,d,x,y,z,a],i)=>{M.position.set(x,y+chao(x,z),z);M.rotation.set(0,a,0);M.scale.set(w,h,d);M.updateMatrix();m.setMatrixAt(i,M.matrix)});m.frustumCulled=false;cena.add(m)}
 const modelos=[0,2,4,6].map((i,j)=>carroJogo(i,['#8c2f39','#2f5d8c','#d9d9d9','#3d3d45'][j]));
 parados.forEach(([x,z,a],i)=>{const c=modelos[i%4].clone();c.position.set(x,chao(x,z)+.14,z);c.rotation.y=a;cena.add(c)});
 torcida.forEach(([x,z,a],i)=>{boneco(cena,[0xc0182a,0x1457d9,0x222228,0x15a34a][i%4],x,z).rotation.y=a});
 const luz=new T.MeshBasicMaterial({color:window.realista?0xffb45a:0xffe066,transparent:true,opacity:window.realista?.14:.28,depthWrite:false,blending:T.AdditiveBlending}),disco=new T.CircleGeometry(4,window.realista?28:8);
 if(n===5||S.noite)pocas.forEach(([x,z])=>{const d=new T.Mesh(disco,luz);d.rotation.x=-PI/2;d.position.set(x,chao(x,z)+.07,z);cena.add(d)})};

// cutscene no próprio mapa da corrida: empresta o cenário e devolve no fim
let emprestado=null;
function mapaReal(dest){const P=pista.P,a=Math.atan2(-(P[4].z-P[0].z),P[4].x-P[0].x),c=Math.cos(a),s=Math.sin(a),g=new T.Group(),itens=[...cena.children],pai=cena;
 g.rotation.y=-a;g.position.set(-(P[0].x*c-P[0].z*s),0,-(P[0].x*s+P[0].z*c)-(trilha?0:Math.max(0,pista.hw-2.5)));g.position.y=-chao(P[0].x,P[0].z);dest.userData.mapa=g;
 const ocultos=[];itens.forEach(o=>{g.add(o);o.traverse(m=>{if(m.material?.fog===false&&m.visible){m.visible=false;ocultos.push(m)}})});dest.add(g);emprestado=()=>{ocultos.forEach(m=>m.visible=true);itens.forEach(o=>pai.add(o));emprestado=null}}

// largada de rua: os dois lado a lado e alguém no meio baixa o braço
function sinal(lancada,fim){const w=mundo(true),eu=clona(carro),riv=clona(transito[0].g);w.add(eu,riv);w.carros=[eu,riv];w.userData.real=1;
 const gente=boneco(w,0xc0182a,9,-2),braco=gente.bracos[1];gente.rotation.y=PI;
 roda(7,(t,dt,c)=>{const r=Math.max(0,t-4.5),u=r<1?r*.4:.4+(r-1)*1.4,x=u*u*9;braco.rotation.x=-PI*(t<4.5?ss((t-2.6)/.6):1-ss(r/.25));
  const reb=Math.sin(r*7)*Math.exp(-r*1.3)*.4;poe(eu,x,1.8,reb);poe(riv,x*.93,-5.8,-reb*1.2);
  if(t<1.6){c.position.set(14-t,1,3.5);c.lookAt(1,.7,-1)}else if(t<3){c.position.set(3.6,.45,4);c.lookAt(1.2,.45,1.8)}
  else if(t<5){c.position.set(16,1.8,-2);c.lookAt(5,1,-2)}else{c.position.set(-7,1.5,-2);c.lookAt(x,.8,-2)}
  return{w,canta:u>0&&u<1,blur:u>.7?6:0,rpm:u?Math.min(1,.55+u*.3):.35+Math.abs(Math.sin(t*5))*.45,txt:t<3?'Rua fechada…':t<4.5?'Preparar…':'Vai!'}},fim,true)}

// cartoon: sombra em degraus e contorno; realista: material com brilho
const bordas=new Map();
function estilo(cena){const real=!!window.realista,feitos=new Map();visual(cena,real);
 if(real)return;cena.traverse(o=>{if(!o.isMesh||!o.material?.isMeshLambertMaterial)return;const m=o.material;if(!feitos.has(m))feitos.set(m,new T.MeshToonMaterial({color:m.color,vertexColors:m.vertexColors,map:m.map,emissive:m.emissive,emissiveMap:m.emissiveMap}));o.material=feitos.get(m)});
 const preto=new T.LineBasicMaterial({color:0x0a0610});
 for(const g of cena.carros||[]){const lista=[];g.traverse(o=>{if(o.isMesh&&!o.material.transparent)lista.push(o)});
  for(const o of lista){if(!bordas.has(o.geometry))bordas.set(o.geometry,new T.EdgesGeometry(o.geometry,40));o.add(new T.LineSegments(bordas.get(o.geometry),preto))}}}

function faroisDe(g){g.updateMatrixWorld(true);const lados=[new T.Box3(),new T.Box3()],cx=new T.Box3(),c=V(0,0,0),inv=new T.Matrix4().copy(g.matrixWorld).invert();
 g.traverse(o=>{if(!o.isMesh||!(o.userData.k==='farol'||o.material.color?.getHex()===0xfff6c0))return;
  o.geometry.computeBoundingBox();cx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv);cx.getCenter(c);if(c.x>1)lados[c.z<0?0:1].union(cx)});
 const l=new T.Group();lados.forEach((bx,i)=>{const p=bx.isEmpty()?V(2.3,.75,i?.6:-.6):bx.getCenter(V(0,0,0)),x=bx.isEmpty()?p.x:bx.max.x,larg=bx.isEmpty()?.35:Math.max(.12,Math.min(.45,bx.max.z-bx.min.z));
  caixa(l,.04,.1,larg,0,x+.02,p.y,p.z,new T.MeshBasicMaterial({color:0xfffbe0}));
  const f=new T.Mesh(new T.ConeGeometry(.75,7,16,1,true),new T.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.09,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));f.rotation.z=PI/2;f.position.set(x+3.52,p.y,p.z);l.add(f)});g.add(l);return l}

// peso, contra-esterço, fumaça e marcas nas cutscenes
let fumo;
function fisica(w,dt){if(!dt)return false;let canta=false;
 if(!fumo){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'#fffc');d.addColorStop(1,'#fff0');g.fillStyle=d;g.fillRect(0,0,64,64);fumo=new T.CanvasTexture(c)}
 const u=w.userData.fx||(w.userData.fx={fumaca:[],marcas:[]}),lim=(v,m)=>Math.max(-m,Math.min(m,v)),volta=a=>Math.atan2(Math.sin(a),Math.cos(a));
 for(const g of w.carros){if(!g.visible)continue;
  if(!g.userData.corpo){const c=new T.Group();g.children.filter(o=>!o.userData.roda&&!o.userData.sombra).forEach(o=>c.add(o));g.add(c);g.userData.corpo=c}
  const p=g.position,h=g.rotation.y,a=g.userData.ant;g.userData.ant={x:p.x,z:p.z,h,v:a?.v||0,ac:a?.ac||0};if(!a)continue;
  const dx=p.x-a.x,dz=p.z-a.z,passo=Math.hypot(dx,dz);if(passo>4)continue;
  const v=passo/dt,s=v>3?volta(Math.atan2(-dz,dx)-h):0,n=g.userData.ant,c=g.userData.corpo;n.v=v;n.ac=a.ac+((v-a.v)/dt-a.ac)*.1;
  c.rotation.x+=(lim(volta(h-a.h)/dt*v*.005,.09)-c.rotation.x)*.12;c.rotation.z+=(lim(n.ac*.004,.06)-c.rotation.z)*.12;c.position.y=v>3?Math.sin(p.x*3+p.z*3)*.012:Math.sin(performance.now()*.07)*.007;
  const frente=dx*Math.cos(h)-dz*Math.sin(h)<0?-1:1,rodar=Math.min(passo/.4,28*dt)*frente;
  g.children.forEach(o=>{if(!o.userData.roda)return;o.rotation.order='YZX';o.rotation.z-=rodar;if(o.position.x>0)o.rotation.y+=((g.userData.volante??(Math.abs(s)<1.6?lim(s,.4):0))-o.rotation.y)*Math.min(1,dt*12)});
  if((Math.abs(s)>.18&&Math.abs(s)<2.5&&v>4)||(n.ac>9&&v<18)){canta=true;
   for(const z of[-.95,.95]){const r=g.localToWorld(V(-1.4,.3,z));
    const m=caixa(w,Math.max(.3,passo*1.2),.01,.26,0,r.x,.01,r.z,new T.MeshBasicMaterial({color:0x08080a,transparent:true,opacity:.7}));m.rotation.y=Math.atan2(-dz,dx);u.marcas.push(m);if(u.marcas.length>240)w.remove(u.marcas.shift());
    const f=new T.Sprite(new T.SpriteMaterial({map:fumo,transparent:true,depthWrite:false,color:0xd8d8d8}));f.position.copy(r);f.userData.t=0;w.add(f);u.fumaca.push(f)}}}
 u.fumaca=u.fumaca.filter(f=>{const t=f.userData.t+=dt;if(t>1.2){w.remove(f);f.material.dispose();return false}f.position.y+=dt*.8;f.scale.setScalar(.7+t*2.6);f.material.opacity=.6*(1-t/1.2);return true});
 return canta}

let AC;
function ronco(){const mudo=[...menuP.querySelectorAll('button')].some(b=>b.textContent==='Som: desligado');if(mudo)return{set(){},fim(){}};
 AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();
 const g=AC.createGain(),f=AC.createBiquadFilter(),d=AC.createWaveShaper();f.type='lowpass';g.gain.value=0;
 d.curve=Float32Array.from({length:256},(_,i)=>Math.tanh((i/128-1)*3));
 const os=[['sawtooth',1],['square',.5],['sawtooth',1.51]].map(([tipo,m])=>{const o=AC.createOscillator();o.type=tipo;o.connect(d);o.start();return[o,m]});
 d.connect(f);f.connect(g);g.connect(AC.destination);
 const ruido=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),am=ruido.getChannelData(0);for(let i=0;i<am.length;i++)am[i]=Math.random()*2-1;
 const chia=AC.createBufferSource(),bp=AC.createBiquadFilter(),gp=AC.createGain();chia.buffer=ruido;chia.loop=true;bp.type='bandpass';bp.frequency.value=1100;bp.Q.value=9;gp.gain.value=0;chia.connect(bp);bp.connect(gp);gp.connect(AC.destination);chia.start();
 const amostra=AC.createBufferSource(),ga=AC.createGain();ga.gain.value=0;ga.connect(AC.destination);let tem=false,antes=false,fim_=false;
 fetch((window.leSon&&window.leSon('freesound_community-engine-47745.mp3'))||'freesound_community-engine-47745.mp3').then(x=>x.arrayBuffer()).then(x=>AC.decodeAudioData(x)).then(x=>{if(fim_)return;amostra.buffer=x;amostra.loop=true;amostra.connect(ga);amostra.start();tem=true}).catch(()=>{});
 const sopro=(freq,vol,dur,tipo)=>{const o=AC.createBufferSource(),fl=AC.createBiquadFilter(),v=AC.createGain(),n=AC.currentTime;o.buffer=ruido;fl.type=tipo;fl.frequency.value=freq;v.gain.setValueAtTime(vol,n);v.gain.exponentialRampToValueAtTime(.001,n+dur);o.connect(fl);fl.connect(v);v.connect(AC.destination);o.start(n);o.stop(n+dur)};
 sopro(700,.09,6,'bandpass'); // galera
 return{set(r,t=0,canta,calado){const n=AC.currentTime,rit=window.ritmo||1,fase=(t*.85)%1,andando=r>.45;
  // marchas sobem e cortam; parado, o limitador picota
  const corta=(andando&&fase>.9)||(r>.68&&!andando)&&(t*16|0)%2===0,hz=42+(andando?r*(.6+.65*fase):r)*135;
  gp.gain.setTargetAtTime(canta?.22:0,n,.04);bp.frequency.setTargetAtTime((950+Math.sin(t*23)*120)*rit,n,.02);for(const[o,m]of os)o.frequency.setTargetAtTime(hz*m*rit,n,.05);f.frequency.setTargetAtTime((250+r*1600)*rit,n,.05);g.gain.setTargetAtTime(corta?.015:(.07+r*.09)*(tem?.35:1),n,.02);if(tem){amostra.playbackRate.setTargetAtTime(hz/100*rit,n,.03);ga.gain.setTargetAtTime(corta?.08:.35+r*.4,n,.02)}if(calado){g.gain.setTargetAtTime(0,n,.02);ga.gain.setTargetAtTime(0,n,.02);gp.gain.setTargetAtTime(0,n,.02)}if(corta&&!antes&&r>.5)sopro(900,.4,.09,'lowpass');antes=corta},
  fim(){fim_=true;ga.gain.setTargetAtTime(0,AC.currentTime,.1);if(tem)amostra.stop(AC.currentTime+.5);gp.gain.setTargetAtTime(0,AC.currentTime,.05);chia.stop(AC.currentTime+.5);g.gain.setTargetAtTime(0,AC.currentTime,.12);os.forEach(([o])=>o.stop(AC.currentTime+.6))}}}

const RITMO=[[3790952,82,.731],[3458672,126,.36],[3170700,92.25,.65],[6312080,95.75,.58]];
function roda(dur,quadro,fim,comMusicaCutscene){if(comMusicaCutscene===true){window.musicaCorrida?.pause?.();window.tocaMusicaCutscene?.()}else if(comMusicaCutscene!=='manual')window.musicaCorrida?.play?.()?.catch?.(()=>{});ativo=true;pausado=true;
 const cam2=new T.PerspectiveCamera(60,innerWidth/innerHeight,.1,400),ui=document.createElement('div');
 ui.style.cssText='position:fixed;inset:0;z-index:7;border-block:9vh solid #000;color:#fff;font:italic bold 24px sans-serif;display:flex;align-items:flex-end;justify-content:center;text-shadow:0 2px 4px #000';
 document.body.appendChild(ui);let t=0,ant=performance.now(),acabou=false;
 const preto=document.createElement('div'),txt=document.createElement('div'),som=ronco();preto.style.cssText='position:fixed;inset:0;background:#000;pointer-events:none';txt.style.position='relative';ui.append(preto,txt);
 const sai=()=>{if(acabou)return;acabou=true;window.somFim?.();window.lento=window.ritmo=1;if(window.musicaCorrida)window.musicaCorrida.playbackRate=1;if(comMusicaCutscene===true)window.paraMusicaCutscene?.();$('v').style.filter=filtroAntes;hud.forEach(([e,v])=>e.style.visibility=v);emprestado?.();trilha=null;S1=240;som.fim();ui.remove();preto.style.cssText+=';z-index:7;opacity:1;transition:opacity .7s';document.body.appendChild(preto);requestAnimationFrame(()=>requestAnimationFrame(()=>preto.style.opacity=0));setTimeout(()=>preto.remove(),900);setTimeout(()=>{try{preto.remove()}catch(e){}},4500);setTimeout(()=>{try{preto.remove()}catch(e){}},12000);removeEventListener('keydown',tec);ativo=false;fim()},tec=e=>e.key==='Enter'&&sai();
 ui.onclick=()=>t>1&&sai();const pular=document.createElement('button');pular.id='pular';pular.textContent='Pular ⏭';pular.style.cssText='position:absolute;right:14px;top:calc(-9vh + 8px);z-index:2;font:bold 15px sans-serif;padding:8px 16px;border:2px solid #fff;border-radius:20px;background:#000a;color:#fff;cursor:pointer';pular.onclick=e=>{e.stopPropagation();sai()};ui.appendChild(pular);const hud=[...document.body.children].filter(e=>e!==ui&&e.id!=='pularTrailer'&&e.tagName!=='SCRIPT'&&e.tagName!=='CANVAS'&&!e.contains($('v'))).map(e=>[e,e.style.visibility]);hud.forEach(([e])=>e.style.visibility='hidden');addEventListener('keydown',tec);
 const desf=window.criaDesfoque(ui);let pronto=false,luzes_=null,fov=60;
 // acabamento de cinema: bordas escuras e correção de cor por estilo
 const grade=document.createElement('div');grade.style.cssText='position:absolute;inset:0;pointer-events:none;background:'+(window.realista
  ?'radial-gradient(ellipse at 50% 50%,#0000 45%,#000b 100%),linear-gradient(#10305a2e,#0000 45%,#ff8a3026)'
  :'radial-gradient(ellipse at 50% 50%,#0000 62%,#1a0636a8 100%),linear-gradient(#35d0ff14,#0000 50%,#ff4fa01f)');ui.prepend(grade);
 const filtroAntes=$('v').style.filter,noiteC=atual===5||S.noite,tardeC=atual===1||atual===3||atual===4;
 (function f(agora){if(acabou)return;try{let dt=Math.min(.05,Math.max(0,(agora-ant)/1000));ant=agora;const lento=window.lento||1;window.lento=1;window.ritmo=lento;const mus=window.musicaCorrida;if(mus&&!comMusicaCutscene){mus.preservesPitch=false;mus.playbackRate=Math.max(.5,lento)}dt*=lento;t+=dt;
  if(cam2.aspect!==innerWidth/innerHeight){cam2.aspect=innerWidth/innerHeight;cam2.updateProjectionMatrix()}
  const r=quadro(t,dt,cam2);txt.textContent=r.txt||'';const canta=fisica(r.w,dt);window.somCena?.(r.w,cam2,dt);som.set(r.rpm??.6,t,canta||r.canta,r.mudo);preto.style.opacity=Math.max(0,1-t/.5,1-(dur-t)/.45);if(!pronto){pronto=true;estilo(r.w);if(r.w.userData.real){mapaReal(r.w);const real=window.realista;if(atual===5||S.noite){
   r.w.traverse(o=>{if(o.parent===r.w&&o.isLight)o.intensity*=real?.35:.6});
   for(const x of[-8,12,32,52]){const l=new T.PointLight(real?0xffa850:x%40?0x35d0ff:0xff4fa0,real?1.6:1.3,real?18:15,real?2:1);l.position.set(x,5,trilha?via(x,6).z:-1);r.w.add(l)}}}try{R.compile(r.w,cam2)}catch(_e){}ant=performance.now();setTimeout(()=>{try{R.compile(r.w,cam2)}catch(_e){}},120)}desf(0);// luz de contorno seguindo os carros, em todas as cenas
  if(!luzes_){const real=window.realista;luzes_=[real?0xffb060:0xff4fa0,real?0x7fa8ff:0x35d0ff].map(k=>{const l=new T.PointLight(k,real?.45:1.1,14,real?2:1);r.w.add(l);return l})}
  const alvo=r.w.carros?.[0];if(alvo)luzes_.forEach((l,i)=>l.position.set(alvo.position.x+(i?3:-3),2.6,alvo.position.z+(i?2.5:-2.5)));
  // lente: aproximação lenta dentro de cada plano e leve câmera na mão
  const corte=cam2.userData.p&&cam2.userData.p.distanceTo(cam2.position)>2.5;fov=corte||!cam2.userData.p?58:Math.max(46,fov-dt*3.5);cam2.userData.p=cam2.position.clone();
  cam2.fov=fov;cam2.updateProjectionMatrix();cam2.rotateZ(Math.sin(t*1.7)*.006);cam2.rotateX(Math.sin(t*2.3)*.004);
  R.render(r.w,cam2);t<dur?requestAnimationFrame(f):sai()}catch(x){console.error(x);sai()}})(ant)}

// antes da corrida da história: nosso carro no beco, o rival chega, faróis acendem e saímos acelerando
function beco(cap,fim){const w=mundo(true),eu=clona(carro),riv=clona(transito[0].g);enfeita(riv,cap);w.add(eu,riv);w.carros=[eu,riv];w.userData.real=1;const luz=faroisDe(eu);faroisDe(riv);if(cap%3===2)caixa(w,7,3.2,2.6,0x2f6f8a,33,1.6,-8);
 // beco entre dois prédios com janelas
 for(const[x,cor]of[[21,0x3a2b2b],[33,0x2a2438]]){caixa(w,7,11,10,cor,x,5.5,8.5,new T.MeshLambertMaterial({color:cor,map:janelas,emissiveMap:luzes,emissive:window.realista?0xffc070:0x66e0ff}))}
 roda(9.5,(t,dt,c)=>{const chega=Math.sin(Math.min(1,t/3.2)*PI/2),sai=Math.max(0,t-6),um=v=>Math.max(0,Math.min(1,v)),s=()=>(Math.random()-.5)*(t>4.6&&t<6?.05:0);
  const tipo=cap%3,falta=1-chega;
  if(tipo===0){const m=1-ss(t/3.4);poe(riv,-10+chega*44+sai*sai*14,-2+Math.sin(t*2.8)*2.2*m+s(),-Math.cos(t*2.8)*.75*m)} // derrapando por trás
  else if(tipo===1)poe(riv,34+falta*40+sai*sai*14,-2+s(),t<5.6?PI*(1-um((t-4.6))):0); // faróis no escuro
  else poe(riv,34+sai*sai*14,-2-falta*9+s(),PI/2*-falta); // sai de trás do contêiner
  poe(eu,27+Math.max(0,sai-.8)**2*14,Math.max(0,7-sai*sai*5)+s(),PI/2*(1-ss((sai-.6)/.9))-Math.sin(um((sai-1.3)/1.4)*PI*2)*.45);
  luz.visible=t>3.2&&!(t<3.6&&(t*14|0)%2);
  if(t<3.2){c.position.set(39-t*.5,1.6,-3);c.lookAt(27,1,4)}
  else if(t<4.6){c.position.set(28.3-(t-3.2)*.3,.8,2.3);c.lookAt(27.2,.75,4.8)}
  else if(t<6){c.position.set(37,1.3,-6);c.lookAt(29,.8,1)}
  else if(t<7){c.position.set(eu.position.x+2.6,.45,eu.position.z-2.4);c.lookAt(eu.position.x,.5,eu.position.z)}
  else{c.position.set(32,2.2,-6);c.lookAt(eu.position)}
  return{w,canta:sai>.1&&sai<1.6,blur:sai>.8?6:0,rpm:sai?Math.min(1,.55+sai*.2):t>4.6?.4+Math.abs(Math.sin(t*5))*.45:.1,txt:t<3.2?'O rival chegou…':t<6?'Ele te desafiou':'Acelera!'}},fim,true)}

// som só da cena do passarinho: bicadas, motor chegando, passagem por cima da câmera
function somPassarinho(){const mudo=[...menuP.querySelectorAll('button')].some(b=>b.textContent==='Som: desligado');if(mudo||!AC)return()=>{};
 const n=AC.currentTime,sai=AC.createGain();sai.connect(AC.destination);let parado=false;
 const curva=(par,pts)=>{par.setValueAtTime(pts[0][1],n+pts[0][0]);for(const[t,v]of pts.slice(1))par.linearRampToValueAtTime(v,n+t)};
 const ruido=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const chiado=(ini,fim,tipo,freq,vol)=>{const o=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();o.buffer=ruido;o.loop=true;f.type=tipo;curva(f.frequency,freq);curva(g.gain,vol);o.connect(f);f.connect(g);g.connect(sai);o.start(n+ini);o.stop(n+fim)};
 // toc, toc, toc no vidro (no mesmo instante em que o bico desce)
 for(const t of[.175,.524,.873]){chiado(t,t+.06,'highpass',[[t,2500]],[[t,.6],[t+.05,0]]);const o=AC.createOscillator(),g=AC.createGain();curva(o.frequency,[[t,1900],[t+.08,900]]);curva(g.gain,[[t,.35],[t+.09,0]]);o.connect(g);g.connect(sai);o.start(n+t);o.stop(n+t+.1)}
 // vuuuu… tru-tu… VUUUMMM… uuhhmmm
 const giro=[[1.1,42],[2.4,75],[3.2,150],[3.3,95],[3.42,165],[3.52,110],[4.05,245],[4.2,190],[4.7,105],[6,70]];
 const vol=[[1.1,0],[2.4,.05],[3.2,.14],[3.3,.06],[3.42,.18],[3.52,.09],[4.1,.42],[4.7,.17],[6,0]];
 const forma=AC.createWaveShaper(),filtro=AC.createBiquadFilter(),g=AC.createGain();forma.curve=Float32Array.from({length:256},(_,i)=>Math.tanh((i/128-1)*3));filtro.type='lowpass';
 curva(filtro.frequency,[[1.1,180],[3.2,900],[4.1,3200],[4.7,700],[6,250]]);curva(g.gain,vol);forma.connect(filtro);filtro.connect(g);g.connect(sai);
 for(const[tipo,m]of[['sawtooth',1],['square',.5],['sawtooth',1.51]]){const o=AC.createOscillator();o.type=tipo;curva(o.frequency,giro.map(([t,h])=>[t,h*m]));o.connect(forma);o.start(n+1.1);o.stop(n+6)}
 chiado(3.3,5.4,'bandpass',[[3.3,300],[4.1,2200],[5.4,250]],[[3.3,0],[4.1,.5],[5.4,0]]); // vento da passagem
 fetch((window.leSon&&window.leSon('freesound_community-engine-47745.mp3'))||'freesound_community-engine-47745.mp3').then(x=>x.arrayBuffer()).then(x=>AC.decodeAudioData(x)).then(b=>{const agora=AC.currentTime-n;if(parado||agora>3)return;const o=AC.createBufferSource(),ga=AC.createGain();o.buffer=b;o.loop=true;curva(o.playbackRate,giro.map(([t,h])=>[t,h/100]));curva(ga.gain,vol.map(([t,v])=>[t,v*1.8]));o.connect(ga);ga.connect(sai);o.start(Math.max(AC.currentTime,n+1.1));o.stop(n+6)}).catch(()=>{});
 return()=>{parado=true;sai.gain.setTargetAtTime(0,AC.currentTime,.05);setTimeout(()=>sai.disconnect(),400)}}

// entrada: passarinho no céu, o carro passa por cima, imagens de TV e chegada
const AVE=new Image();AVE.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAAAwCAYAAABHTnUeAAAGnUlEQVR42u2cy2sbRxzHv7OzK9kJ8qMRMa19yM2QgKGhFJeaurcedNapUIMPuffgP6L0fyjU0FPPOfTWhhRKLgWH+NBTD7YhxsKv1o53d3Z7WM10drSyJO9jZpX5QpBirR6fmd9zZiTAysrKysrKysrKysrKysrKysrKyspq2rW7tRFb7vdTjo433el24s7n6/H7agwm8Os0fpPmn1TxJt99+2wA9uTgEADQO+7hh9/+ICY5wDc/viTTyl8mZx3n39EBz7V/1MPbEJjmbGASv46ob/r8O7reuHfcAwCcn13g/OwCG08ea3UCNRrubm3EZRpMlfxZLFVFf9Pn39Hh/S9e7eGvkwsAwH1KxK1uJyg6aprAr7PWr8P8O1XAnxwciprv5OAQ52cXuLm+xvnZBf5l5tj8sKh4FyMygX/Y564i+tdl/kvNABxarfturq8BQNzep8QoRxi3jDCVv+zybZrmvzQHePFqD/tHSZ3XXllGe2VZPPbwwyU0Z2fRnJ0FALitlkiFuhviUdFxXMPSxT/q81VV+9dl/ktxgJ1uJ3780YPMx774dA0AML8wh/mFOfF3t9USTZHpGhVhdfCbEvXrNv+lZYD2yrKAVdPikpvcX3KTgeArATwlmtoLTBJtq+Qf1/CrXPmpy/yX4gDf//ycZNWBJweH6B0na7+yPDCRGuWoUAdlGV+V/CYeZ6jT/FfWBHN4WXwgGtQ1rvyZJFoOKz/K5J+05NGx7l+H+Xd0wXOFl5fwWSiiQJ0lG2SZ/HU4xFaX+XereBM57S3d8o4eGK7OTo3KApMaG7/+9VXx/Hc1fBN2fU2d/1IGZqfbidUBODy9HLjOZ2Hm8+8tLOL57/oPyN3V+F5fzaNo/rsYvy7DL2P+d7c24jJ4KjsL5LZa8FmY+lcn5R38qvl1Gf8wRy2Cv4ylXqds75drPVVByFL3+f+X3OGvY7oTqNFfB78O4+fGWQV/kY5Q6EBtbya7eA8epjdB9o96otlRByBmAQj1ELMg+UDUw2drq6nr5GU1g0oiAEhNwq9/J3xl8I8z4boMXzd/Hu7SS6DecTa8f/NOAMviAzFOVtGcDYzir9r4d7c2xupLquDPkxEKGzQ5+rdXllPf+FEbIJ+FIt2pwIR6mG+3IW+ly0toJnx7LCsCytGvTP4vH7lajV8yNCJnQJ38ecajFAfIWgJTo4A6AAwA7Q+A51LcW1hMLZm9DZPakL/WL3tvjHKEqvm//nhRR9SPFdsZWf6UyV+EE7hFT77s/aO8vtGcAfd/qkSC87MLQNoW5/B8RcFU46+KX1PUzwqg8bDoX+H8E7Uf45951DjlHsSv1p7EALC2+kgceZXTn+z9vO5TU56aCnkUAJJtchWYryiYkAWmmX9EXU0A4Kc/T7XxS1lgwAHGzQiFZIDlxVYKntdsauprNGdE539b0xOzAAEAz6XJc/vAbquV2VDp1rTxT9pQ1oF/WEbIHUG2N9fj1adrA54vNz6q9/N6T5ZcA8rikYBHA/56ABCA4uWbfa1ZYHtzHatP1+Jp4J/Q8Amv/XXyP/vkA84/kdNyR8idAXjTo6Y94fX8Q0cOGk408HwGgEWOuN9AMJAe5YFMDY4BB+imgT/PGvtOt6OVX1qOJpPw8b/lih473U6sLnmpqS8IGTyXplKfHAH8KL0VoQ6SXA/KEq+rMQvsdDty0xdr4Cd9flj+uyn3Rpja8avwMQtwffMOIQtEvFJxaB+aOlEqpqmDk1pCcxtG1P+Wv978he0Eq+e9OTyH4GnOjxz4kZOkPsnjqROlUqEfOWJgMhX6qbMkutU77pGK+YnlZ2Y4gJz6BhqbPpgMyMFYfyD4fX4NUzyfgwb92HETMNEgmdAHSPykIn5i+YvhL/wsEE9/8vKWnOKyUp8MT50odV3MAlEDemAIQJOf0+inQN5kmSLLXy/+XA4g/9aL3Klzj6WSd6u3Ihqo6a//GB8EP3KSo7JIGl7Z4wNQrbvCQ/hJyfzE8hfHn8sBsjY9eGpqNGeSWq8P41IPTY8OXQYbVu9RJ0pKntBPpUETUv8t/KQkfmL5i+Uv9Tg0B+beHWbs+t2W/vjjTY+KlOchGYwAFIaLFMxPLH/x/LkcIOub/vybPf9c+7gJWApKbm5kaBlWvkbcdxvwwP73+r4zzC/MYdgvkFXZ/N3CT6gTkZz8BG6DWP5y+HN1EPIR1azU5VIPnttILVdmNT7DJF7D0J9MmYBfHNaakJ9Yfm8qfjLHysrKysrKysrKysoM/QflpQ5Llr/ERAAAAABJRU5ErkJggg==';
function entrada(lancada,fim){preparaTrilha();const w=mundo(true);w.userData.real=1;const eu=clona(carro);w.add(eu);w.carros=[eu];
 const quadros=[0,1,2].map(i=>{const c=document.createElement('canvas');c.width=64;c.height=48;c.getContext('2d').drawImage(AVE,-64*i,0);const x=new T.CanvasTexture(c);x.magFilter=x.minFilter=T.NearestFilter;return x});
 const ave=new T.Sprite(new T.SpriteMaterial({map:quadros[0],transparent:true,fog:false}));w.add(ave);
 let para=null;
 roda(11,(t,dt,c)=>{if(!para&&t>0)para=somPassarinho();if(c.near!==.05){c.near=.05;c.updateProjectionMatrix()}
  const passa=t>=3.2;w.chao.visible=passa;if(w.userData.mapa)w.userData.mapa.visible=passa;eu.visible=passa;ave.visible=!passa;let txt='';
  let x=-20+22*(t-3.2),giro=0,l=0;
  if(t>=8.2){const u=Math.min(2.5,t-8.2);x=90+22*(lancada?t-8.2:u-u*u/5);giro=lancada?0:Math.sin(u/2.5*PI)*1.1}
  else if(t>4.6){const m=ss((t-4.6)/.7)*ss((8.2-t)/.7);l=Math.sin((t-4.6)*2.6)*1.8*m;giro=-Math.cos((t-4.6)*2.6)*.55*m}
  const e=poe(eu,x,l,giro);
  if(!passa){const voo=Math.max(0,t-2.2),bica=t<1.1?Math.abs(Math.sin(t*9)):0,tam=(1.5+bica*.25)/(1+voo*voo);
   ave.material.map=quadros[voo?1+(t*14|0)%2:0];ave.material.rotation=t>1.1&&t<1.7?.18:0;
   ave.scale.set(tam*1.33,tam,1);ave.position.set(2.4+voo*2,1.75-bica*.18+voo*voo*2.2,voo*.6);
   c.position.set(0,1,0);c.lookAt(2.4,1.85,0)}
  else if(t<4.6){c.position.set(0,.1,0);c.lookAt(-1.4,2,.01)}
  else{if(t<6.3){const p=via(34,7);c.position.set(p.x,p.y+1.8,p.z);txt='● Ao vivo'}else if(t<8.2){const p=via(78,-5);c.position.set(p.x,p.y+.55,p.z);txt='● Ao vivo'}else{const p=via(124-(t-8.2),4.5);c.position.set(p.x,p.y+1.2,p.z);txt=t>10?'Valendo!':''}
   c.lookAt(e.x,e.y+.9,e.z)}
  return{w,txt,blur:passa&&t<8.6?6:0,rpm:!passa?(t>2.2?.25:0):t<8.2?.6+Math.sin(t*3)*.15:lancada?.75:Math.max(.2,.8-(t-8.2)*.25),mudo:t<5}},()=>{para?.();fim()},true)}

// fuga antes da HQ final
function fuga(fim,cap=9){preparaTrilha();if(window.HIST)rival(transito[0],cap);const w=mundo(true);w.userData.real=1;const eu=clona(carro),riv=clona(transito[0].g);enfeita(riv,cap);w.add(eu,riv);w.carros=[eu,riv];const luz=faroisDe(eu);
 const pol=[0,1,2,3,4].map(i=>{const g=clona(transito[1].g,i%2?0xf4f4f4:0x15171c);const a=caixa(g,.5,.2,.6,0,0,1.6,-.35,new T.MeshBasicMaterial({color:0xff2030})),b=caixa(g,.5,.2,.6,0,0,1.6,.35,new T.MeshBasicMaterial({color:0x2060ff}));w.add(g);w.carros.push(g);return{g,a,b,s:-12-i*7,l:[-3,3,0,-3,3][i],voo:0}});
 const obst=[[60,0,1],[105,-3,1],[140,3,1],[180,-3,1],[215,2,1],[290,-2,1]].map(([s,l,cam])=>{const g=new T.Group();if(cam){caixa(g,6,2.6,2.4,0xb9bcc4,-1,1.7,0);caixa(g,2,2.2,2.4,0xc0392b,3.2,1.4,0)}else{caixa(g,3.8,.8,1.9,0x3a7bd5,0,.7,0);caixa(g,2,.7,1.7,0x9fc4ee,-.3,1.4,0)}w.add(g);poe(g,s,l);return{s,l}});
 const PREGO=S1+105;for(let i=0;i<14;i++){const p=via(PREGO,-6+i*.45),c=new T.Mesh(new T.ConeGeometry(.15,.45,4),lam(0xd0d4da));c.position.set(p.x,p.y+.25,p.z);w.add(c)}
 const BECO=506,fundo=pista.hw+9,um=v=>Math.max(0,Math.min(1,v));
 for(const d of[-6,6]){const p=via(BECO+d,pista.hw+10);caixa(w,7,11,15,0x2a2438,p.x,p.y+5.5,p.z,new T.MeshLambertMaterial({color:0x5a4a55,map:janelas,emissiveMap:luzes,emissive:0x806040})).rotation.y=p.a}
 const desvia=(s,base)=>{let l=base;for(const o of obst){const d=o.s-s;if(d>-14&&d<30){const k=ss(Math.min((30-d)/20,(d+14)/12));l+=((o.l>0?-3.5:3.5)-l)*k}}return l};
 // vira o volante antes, joga a traseira e contra-esterça; f(s) é a posição lateral na pista
 const lim=(v,m)=>Math.max(-m,Math.min(m,v)),drift=(g,f,s)=>{const inc=x=>(f(x+4)-f(x-4))/8,a=Math.atan(inc(s));g.userData.volante=lim(-3*inc(s+12)+.9*a,.55);return lim(-1.9*a,.8)};
 window.musicaCorrida?.play?.()?.catch?.(()=>{});
 roda(24,(t,dt,c)=>{const se=t<16?t*29:464+(1-(1-um((t-16)/1.5))**2)*42,esc=t>=19.5,k=um((t-17.5)/1.8),entra=k*k*(3-2*k);
  const T0=PREGO/29,empurra=x=>ss((x-PREGO+14)/10);
  const lat=x=>{const d=x-PREGO,lado=2.6*ss((d+50)/22),encosta=ss((d+20)/6),volta=ss((d+5)/5),junto=lado+(2-lado)*encosta-3.5*empurra(x);return desvia(x,0)+junto+(2.4-junto)*volta},eL=lat(se),eg=-.45*ss((se-S1+14)/12)*ss((S1+ARCO+14-se)/12);
  eu.userData.volante=undefined;const meu=t<16?drift(eu,lat,se):0;
  const ep=poe(eu,se,eL+(fundo-eL)*entra,t<16?eg+meu:-PI/2*um(k*2));
  const furou=se>=PREGO,rs=furou?PREGO+(1-Math.exp(-(t-T0)*1.6))*18:se+9*(1-ss((se-PREGO+55)/40));
  const dl=x=>desvia(x,0)-3.5*empurra(x);
  riv.userData.volante=undefined;const dele=furou?0:drift(riv,dl,rs),tranco=.35*empurra(se);
  const rp=poe(riv,rs,dl(rs),eg+dele+tranco+(furou?Math.max(0,Math.min(5,(t-T0)*4)):0));if(furou)riv.position.y-=.2;
  if(se>PREGO-14&&se<PREGO-3){window.lento=Math.min(window.lento||1,.45);if(!w.userData.bateu){w.userData.bateu=1;window.somBatida?.(riv,c)}}
  pol.forEach((p,i)=>{p.g.userData.pol=1;p.a.visible=(t*8+i|0)%2===0;p.b.visible=!p.a.visible;
   const bate=i===2?1:0,curva=i<2;
   if(p.voo){p.voo+=dt;const k=p.voo,chao=via(p.s).y||0;
    if(i===0&&k<1.5)window.lento=Math.min(window.lento||1,.18+.82*(k/1.5)**3);
    if(k>=1.5&&!p.caiu){p.caiu=1;window.somBatida?.(p.g,c)}
    if(curva){if(k<1.5){p.g.position.x=p.de.x+p.v.x*k;p.g.position.z=p.de.z+p.v.z*k;p.g.position.y=p.de.y+6*k-3*k*k;p.g.rotation.x+=dt*5;p.g.rotation.z+=dt*2.5}else p.g.position.y=Math.max(chao+.6,p.de.y+2.25-(k-1.5)*7)}
    else if(k<2.2){p.g.position.addScaledVector(p.v,dt);p.g.position.y=Math.max(chao+.6,chao+.14+k*9-k*k*6);p.g.rotation.x+=dt*7;p.g.rotation.z+=dt*4}
    return}
   if(t>19.3&&i>2){p.s=455+(t-19.3)*34-(i-3)*11;poe(p.g,p.s,-1.5);return}
   let s=se-13-i*6;if(t>11.6&&i>1)s=Math.min(s,PREGO+4+i*3);
   if(t>15&&i>1)s=PREGO+4+i*3;
   p.s=s;const dp=drift(p.g,x=>desvia(x,p.l),s);poe(p.g,s,bate&&s>95?-3:desvia(s,p.l),eg+dp);
   if((curva&&s>S1+2)||(bate&&s>101)){p.voo=.01;window.somBatida?.(p.g,c);const a=via(s).a;p.v=V(Math.cos(a)*8,0,-Math.sin(a)*22+(bate?i:0));
     if(curva){const al=via(S1+27+i*3,-1.8+i*1.2);p.de=p.g.position.clone();p.v=V((al.x-p.de.x)/1.5,0,(al.z-p.de.z)/1.5)}}});
  let txt=se>PREGO-50&&se<PREGO?'Ultrapassa!':'Polícia! Foge!';
  if((se>S1-25&&se<S1+45||pol[0].voo&&pol[0].voo<2)&&t<11){const q=via(S1+27,-4);c.position.set(q.x,q.y+2.4,q.z);c.lookAt(pol[0].voo?pol[0].g.position:ep&&eu.position);const bt=pol[0].voo-1.5;if(bt>0&&bt<.4){c.position.x+=Math.sin(t*90)*(.4-bt)*.5;c.position.y+=Math.cos(t*75)*(.4-bt)*.4}txt='Curva fechada!'}
  else if(t>T0-.7&&t<T0+3){const p=via(PREGO+16,7);c.position.set(p.x,p.y+3,p.z);c.lookAt((riv.position.x+eu.position.x)/2,riv.position.y+.8,(riv.position.z+eu.position.z)/2);txt=se<PREGO?'Empurra ele!':t<T0+.8?'Espinhos na pista!':'Pegaram o rival'}
  else if(t>16){let p,alvo=eu.position;
   if(t<19.3){p=via(BECO+13,-4);c.position.set(p.x,p.y+2.4,p.z);txt='Entra no beco!'}
   else if(t<22){p=via(BECO+1.5,fundo+6);c.position.set(p.x,p.y+1.9,p.z);alvo=via(BECO,0);txt='Apaga os faróis…'}
   else{p=via(BECO-9,-5);c.position.set(p.x,p.y+2.8,p.z);txt='Escapamos.'}
   c.lookAt(alvo.x,(alvo.y||0)+.9,alvo.z)}
  else{const p=via(se-9,eL*.5+Math.sin(t*.7)*3);c.position.set(p.x+Math.sin(t*31)*.015,p.y+3.4,p.z);c.lookAt(ep.x,ep.y+1,ep.z)}
  luz.visible=t<19.3;if(esc){w.fog.near=8;w.fog.far=45}
  return{w,txt,blur:t<16&&!(t>T0-.7&&t<T0+3)?5:0,rpm:esc?.1:.65+Math.sin(t*2.3)*.2}},fim,true)}

// perseguição e captura: bloqueio na rua, cerco e mãos para o alto
function captura(fim){preparaTrilha();const w=mundo(true);w.userData.real=1;const eu=clona(carro);w.add(eu);w.carros=[eu];faroisDe(eu);
 const viatura=i=>{const g=clona(transito[1].g,i%2?0xf4f4f4:0x15171c);const luzes2=[0xff2030,0x2060ff].map((c,k)=>caixa(g,.5,.2,.6,0,0,1.6,k?.35:-.35,new T.MeshBasicMaterial({color:c})));g.userData.pol=1;w.add(g);w.carros.push(g);return{g,luzes2}};
 const atras=[0,1,2].map(viatura),bloqueio=[3,4].map(viatura);
 const nos=boneco(w,0xc0182a,0,0,'piloto'),guardas=[0,1,2].map(()=>boneco(w,0x1d2a50,0,0,'policia'));
 const algemas=new T.Group();nos.add(algemas);for(const z of[-.13,.13]){const a=new T.Mesh(new T.TorusGeometry(.1,.03,8,16),new T.MeshBasicMaterial({color:0xdfe6ee}));a.position.set(-.42,1.04,z);a.rotation.x=PI/2;algemas.add(a)}caixa(algemas,.04,.04,.2,0,-.42,1.04,0,new T.MeshBasicMaterial({color:0x9aa4ae}));
 const soco=new T.Group();w.add(soco);for(let i=0;i<4;i++)caixa(soco,.7,.07,.07,0,0,0,0,new T.MeshBasicMaterial({color:0xffe34a})).rotation.set(i*.8,i*.4,i*PI/4);
 const um=v=>Math.max(0,Math.min(1,v)),mix=(a,b,k)=>a+(b-a)*k;
 // ficar em (s,l) olhando para a direção (ds,dl) da pista
 const no=(o,s,l,ds=1,dl=0)=>{const p=via(s,l);o.position.set(p.x,p.y||0,p.z);o.rotation.set(0,p.a+Math.atan2(-dl,ds),0)};
 // pernas [coxa,joelho] e braços [ombro,cotovelo]
 const pose=(g,pe,br,tronco=0)=>{g.rotation.z=tronco;g.pernas.forEach((q,n)=>{q.rotation.z=pe[n][0];g.joelhos[n].rotation.z=pe[n][1]});g.bracos.forEach((b,n)=>{b.rotation.set(0,0,br[n][0]);g.cotovelos[n].rotation.z=br[n][1]})};
 const corre=(g,f,a=1)=>{const P=k=>[Math.sin(f+k)*.8*a,-Math.max(0,Math.cos(f+k))*1.4*a],B=k=>[-Math.sin(f+k)*.9*a,1.4*a];pose(g,[P(0),P(PI)],[B(0),B(PI)],-.18*a);g.position.y+=Math.abs(Math.cos(f))*.09*a};
 const RETO=[[0,0],[0,0]],JOELHO=[[0,-1.55],[0,-1.55]],PRESO=[[-.6,-.1],[-.6,-.1]],MIRA=[[1.45,.1],[1.3,.35]];
 let sirene=null;
 roda(18,(t,dt,c)=>{const so=(k,q,n,v)=>{if(t>=q&&!w.userData[k]){w.userData[k]=1;window.somToca?.(n,v)}};
  if(t>9.62){so('s1',9.62,'soco',1);so('s2',9.72,'dor',.9)}so('s3',12.8,'algema',.8);so('s4',13.1,'radio',1);window.abaixa=t>13.1;
  if((t>7.9&&t<11)||(t>14.3&&t<16.2)){const n=t/.27|0;if(n!==w.userData.passo){w.userData.passo=n;window.somToca?.('passo',.6)}}
  nos.rosto(t<9.62?'susto':t<12.4?'dor':'');const u=Math.max(0,Math.min(2,t-5)),se=t<5?t*28:140+28*u-7*u*u,par=u/2;
  const e=poe(eu,se,Math.sin(t*2.1)*2.5*(1-par),-Math.cos(t*2.1)*.65*(1-par)+par*.9);
  atras.forEach((p,i)=>poe(p.g,se-11-i*5*(1-par)-(i===2?3*par:0),[-3,3,0][i]*(1+par*.3)+Math.sin(t*2.1-.7-i*.3)*1.2*(1-par),-Math.cos(t*2.1-.7-i*.3)*.4*(1-par)+[-.5,.5,0][i]*par));
  bloqueio.forEach((p,i)=>poe(p.g,178,i?2.8:-2.8,PI/2));
  [...atras,...bloqueio].forEach((p,i)=>p.luzes2.forEach((l,k)=>l.visible=((t*7+i|0)+k)%2===0));
  const desce=t>7.6;nos.visible=desce;guardas.forEach(g=>g.visible=desce);
  const [g0,g1,g2]=guardas,fuge=um((t-7.8)/1.8),cai=um((t-9.65)/.7),ajoelha=ss((t-11.6)/.7),levanta=ss((t-13.6)/.6),leva=um((t-14.2)/1.8);
  algemas.visible=t>12.8;soco.visible=t>9.62&&t<9.95;
  // nós: corre, leva o soco, cai, é algemado e levado
  if(t<9.65){no(nos,168+5*fuge,3+2.8*fuge,5,2.8);if(fuge>0)corre(nos,fuge*17);else pose(nos,RETO,RETO)}
  else if(t<11.6){no(nos,173-1.2*ss(cai),5.8-.6*ss(cai),5,2.8);const q=cai*cai,solta=1-cai;
   pose(nos,[[.9*solta,-.8*solta],[.3,-.4]],[[2.2*solta+.5,.3],[1.6*solta+.3,.5]],1.45*q);nos.position.y+=.3*q+Math.sin(cai*PI)*.35}
  else if(t<13.6){no(nos,171.8,5.2,5,2.8);const br=ss((t-12.1)/.6);pose(nos,JOELHO.map(([a,b])=>[a,b*ajoelha]),PRESO.map(([a,b])=>[mix(.3,a,br),mix(.4,b,br)]),mix(1.45,-.2,ajoelha));nos.position.y+=mix(.3,-.4,ajoelha)}
  else{no(nos,171.8-6*leva,5.2-1.2*leva,-6,-1.2);if(leva>0)corre(nos,leva*12,.45);pose(nos,leva>0?nos.pernas.map((q,n)=>[q.rotation.z,nos.joelhos[n].rotation.z]):JOELHO.map(([a,b])=>[a,b*(1-levanta)]),PRESO,-.25);nos.position.y-=.4*(1-levanta)}
  nos.bracos.forEach((b,n)=>b.rotation.x=t>11.9?(n?.45:-.45)*ss((t-12.1)/.6):t>9.65?(n?-1:1)*.7*cai:0);
  // policial que dá o soco e depois algema
  const vem=ss((t-8)/1.4);
  if(t<10.6){no(g0,mix(177,173.9,vem),mix(7,6.3,vem),-5,-2.8);const arma=ss((t-9.1)/.35),bate=um((t-9.5)/.14);
   if(vem<1&&t>8)corre(g0,t*9,.6);else pose(g0,[[.45,-.3],[-.45,-.2]],[[mix(.5,-.7,arma)+2.25*bate,mix(1.2,2.1,arma)*(1-bate)],[.9,1.5]],-.25*bate)}
  else{const k=um((t-10.6)/1.3);if(t<13.6){no(g0,mix(173.9,170.75,k),mix(6.3,4.6,k)+Math.sin(k*PI)*2.4,k<1?-3.15:5,k<1?-1.7+2.4*PI*Math.cos(k*PI):2.8);if(k<1)corre(g0,k*10,.5);else{const d=ss((t-11.9)/.5);pose(g0,[[1.2*d,-1.8*d],[-.1,-1.5*d]],[[1.1*d,.4],[1*d,.6]],-.45*d);g0.position.y-=.35*d}}
   else{no(g0,173.05-6*leva,5.45-1.2*leva,-6,-1.2);if(leva>0)corre(g0,leva*12+1,.45);else pose(g0,RETO,RETO);g0.bracos[1].rotation.z=1.2;g0.cotovelos[1].rotation.z=.3}}
  // os outros dois correm das viaturas e cercam apontando
  [g1,g2].forEach((g,i)=>{const k=um((t-8.2-i*.3)/(2.6+i*.4)),s0=157-i*2,l0=i?7:-3,s1=i?174.5:169,l1=i?3.2:7.4;no(g,mix(s0,s1,k),mix(l0,l1,k)-(i?Math.sin(k*PI)*3.2:0),171.8-s1,5.2-l1);
   if(k>0&&k<1)corre(g,t*10+i*2,.9);else pose(g,[[.3,-.25],[-.3,-.1]],RETO);g.bracos.forEach((b,n)=>b.rotation.z=MIRA[n][0]);g.cotovelos.forEach((b,n)=>b.rotation.z=MIRA[n][1])});
  guardas.forEach((g,i)=>g.vivo(t,i*1.7,0,{mira:t>8.4?1:0,olhaBaixo:g===g0&&t>10.6&&t<13.6}));
  nos.vivo(t,4.2);
  if(soco.visible){const p=via(173.4,6);soco.position.set(p.x,(p.y||0)+2,p.z);soco.scale.setScalar(.5+(t-9.62)*3)}
  if(t>9.55&&t<9.95){window.lento=Math.min(window.lento||1,.35);}
  let p,alvo=e,txt;const olha=(s,l,y,S,L,Y)=>{p=via(s,l);c.position.set(p.x,(p.y||0)+y,p.z);const a=via(S,L);alvo={x:a.x,y:(a.y||0)+Y-1,z:a.z}};
  if(t<2.5){p=via(se+9,-3);c.position.set(p.x,p.y+.7,p.z);txt='Perdemos… polícia!'}
  else if(t<5){p=via(se-27,1);c.position.set(p.x,p.y+3,p.z);txt='Foge!'}
  else if(t<7.6){olha(164,-10,2,172,0,1);txt='Bloqueio!'}
  else if(t<9.1){olha(169,11,1.7,171.5,5,1.3);txt='Corre!'}
  else if(t<10.8){olha(171.6,9.6,1.6,173.2,5.8,1.5);txt=t>9.6?'POW!':'Para aí!';const b=t-9.62;if(b>0&&b<.3){c.position.y+=Math.sin(t*95)*(.3-b)*.5}}
  else if(t<13.7){olha(168.8,7.4,2.1,171.7,5.2,.9);txt=t>12.8?'Algemados.':'No chão!'}
  else{olha(172,12,2.6+(t-13.7)*.5,168.5,4.6,1.1);txt='📻 “Central, suspeito detido.”'}
  c.lookAt(alvo.x,(alvo.y||0)+1,alvo.z);
  return{w,txt,blur:t<6?5:0,canta:t>5&&t<6.8,rpm:t<5?.8:t<7?.4:.05}},()=>{try{sirene?.stop()}catch(x){}fim()},true);
 if(false){sirene=AC.createOscillator();const g=AC.createGain(),n=AC.currentTime;g.gain.value=.05;
  for(let i=0;i<20;i++)sirene.frequency.setValueAtTime(i%2?960:700,n+i*.6);sirene.connect(g);g.connect(AC.destination);sirene.start();sirene.stop(n+11)}}

function delegacia(fim){const w=mundo(true);w.fog=new T.Fog(0x9aa3b5,55,160);w.userData.parado=1;
 const placa=(txt,bg,fg,fs)=>{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.fillStyle=fg;g.font='bold '+(fs||62)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,68);return new T.MeshBasicMaterial({map:new T.CanvasTexture(c)})};
 const quadro=(txt,larg,alt,bg,fg,fs)=>{const m=new T.Mesh(new T.PlaneGeometry(larg,alt),placa(txt,bg,fg,fs));w.add(m);return m};
 // sala da delegacia: piso, paredes, rodape azul e faixa institucional
 caixa(w,34,.12,26,0,0,-.08,0,piso('#8b8e93'));
 caixa(w,26,7,.4,0x9aa7b8,0,3.5,-7);caixa(w,26,1.1,.46,0x1b274a,0,.55,-7);caixa(w,.4,7,20,0x8c99aa,-11,3.5,1);caixa(w,.46,1.1,20,0x1b274a,-11,.55,1);
 caixa(w,26,.18,.5,0xf2c230,0,6.9,-7);
 const letreiro=quadro('POLICIA',7,1.75,'#1b274a','#ffffff',76);letreiro.position.set(1,5.6,-6.78);
 const aviso=quadro('CARRO APREENDIDO',3.6,.9,'#f2c230','#111111',44);aviso.position.set(-7.5,4.4,-6.78);
 const poster=quadro('PROCURADO',1.7,2.1,'#e8e2d0','#8c1d18',52);poster.position.set(6.8,3.4,-6.78);poster.rotation.z=-.03;
 const relogio=new T.Mesh(new T.CylinderGeometry(.55,.55,.08,24),lam(0xf4f4f4));relogio.rotation.x=PI/2;relogio.position.set(-3.4,5,-6.75);w.add(relogio);
 caixa(w,.06,.4,.03,0x111111,-3.4,5.12,-6.7);caixa(w,.05,.5,.03,0x111111,-3.28,4.95,-6.7).rotation.z=-.9;
 for(const x of[-6,0,6])caixa(w,3.4,.12,.7,0,x,6.6,-1,new T.MeshBasicMaterial({color:0xfff6d8}));
 const luzTeto=new T.PointLight(0xfff0d0,.95,34,1.4);luzTeto.position.set(0,5.4,1);w.add(luzTeto);
 const luzMesa=new T.PointLight(0xffd9a0,.5,10,2);luzMesa.position.set(2.6,2.4,-1);w.add(luzMesa);
 // cela: o carro apreendido fica atras das barras
 const eu=clona(carro);eu.position.set(-5.5,.14,-4.6);eu.rotation.y=.12;w.add(eu);w.carros=[eu];
 for(let x=-10;x<=-1.1;x+=.55)caixa(w,.09,4.6,.09,0x2a2d33,x,2.3,-2.6);
 caixa(w,9.4,.16,.16,0x2a2d33,-5.5,4.65,-2.6);caixa(w,9.4,.16,.16,0x2a2d33,-5.5,.18,-2.6);
 const placaCela=quadro('DETENCAO',2.6,.65,'#111111','#f2c230',52);placaCela.position.set(-5.5,5.05,-2.5);
 // mesa do escrivao: computador, papeis, telefone e luminaria
 const mesa=new T.Group();mesa.position.set(2.6,0,-2.2);w.add(mesa);
 caixa(mesa,4.4,.16,1.7,0x6b4226,0,1.05,0);caixa(mesa,4,.95,1.3,0x54331e,0,.5,0);
 caixa(mesa,.9,.62,.08,0x111111,-1.1,1.55,-.35,new T.MeshBasicMaterial({color:0x9fd8ff}));caixa(mesa,.12,.3,.12,0x222222,-1.1,1.2,-.35);
 caixa(mesa,1.1,.05,.4,0x22252c,-1.05,1.16,.18);caixa(mesa,.55,.03,.75,0xf4f1e6,.9,1.15,.05).rotation.y=.3;caixa(mesa,.5,.03,.7,0xe8e2d0,1.35,1.15,-.25).rotation.y=-.2;
 caixa(mesa,.5,.14,.35,0x1b274a,1.8,1.2,.3);caixa(mesa,.16,.5,.16,0x333333,-1.95,1.35,-.45);caixa(mesa,.55,.1,.3,0,-1.85,1.62,-.4,new T.MeshBasicMaterial({color:0xffd98a}));
 caixa(w,1.1,.12,1,0x3a3f4a,2.4,.55,-.9);caixa(w,1.1,1,.12,0x3a3f4a,2.4,1.05,-1.35);
 // arquivos de aco e caixas de evidencia
 for(let i=0;i<3;i++){const x=6.8+i*1.5;caixa(w,1.25,2.6,.6,0x5a6068,x,1.3,-6.4);for(let y=.45;y<2.4;y+=.55)caixa(w,1,.06,.05,0x222222,x,y,-6.08)}
 for(let i=0;i<5;i++)caixa(w,.9,.65,.5,[0xc0182a,0x1457d9,0xf2b705,0x15a34a,0x777777][i],-10.4,1.6,-4+i*1.1);
 caixa(w,4.5,.14,.7,0x2f6f8a,-6,1,-.8);caixa(w,.18,.95,.6,0x222222,-7.9,.48,-.8);caixa(w,.18,.95,.6,0x222222,-4.1,.48,-.8);
 const pm=boneco(w,0x1d2a50,2.6,-3.4,'policia');pm.rotation.y=-PI/2;
 const escrivao=boneco(w,0x3a4a6a,4.6,-3.1,'policia');escrivao.rotation.y=-PI/2;escrivao.bracos[1].rotation.z=.9;
 const nos=boneco(w,0,1.4,-.7,'piloto');nos.rotation.y=PI/2+.15;nos.rosto('dor');
 roda(6,(t,dt,c)=>{window.tocaMusicaDelegacia?.();const k=ss(Math.min(1,t/5));c.position.set(7.5-4*k+Math.sin(t*1.3)*.12,3.1-1.1*k,7.5-4.2*k);c.lookAt(1.2,1.5,-2.2);
  pm.bracos[1].rotation.z=t>2?1.1+Math.sin(t*2.2)*.18:0;pm.rosto(t>3?'susto':'');if(t>3)nos.rosto('susto');
  pm.vivo(t,0,0,{fala:t>2?1:0});escrivao.vivo(t,2.3,0,{digita:1});nos.vivo(t,4.6);
  return{w,rpm:0,mudo:true,txt:t<3?'Delegacia…':'“Quer o carro? Paga a fiança.”'}},()=>cobra(fim))}
function cobra(fim){window.tocaMusicaDelegacia?.();const H=window.HIST&&window.HISTORIA?.H,valor=H?Math.min(400,Math.max(0,H.d)):400,o=document.createElement('div');
 o.style.cssText='position:fixed;inset:0;z-index:9;background:#000e;color:#fff;font:18px sans-serif;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:20px';
 o.innerHTML='<h2>🚔 Carro apreendido</h2><p>'+(H?'Dinheiro: R$ '+(H.inf?'∞':H.d):'Pague para liberar o carro.')+'</p>';document.body.appendChild(o);pausado=true;
 const fecha=preso=>{window.paraMusicaCutscene?.();if(H){if(!preso&&!H.inf)H.d-=valor;H.apreendido=preso;window.HIST.grava()}o.remove();pausado=false;if(!preso)window.somToca?.('liga',.7);fim();if(!dirigindo)ui()};
 const bt=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;o.appendChild(b)};
 bt(valor?'Pagar fiança: R$ '+valor:'Liberar (a Gabi pagou)',()=>fecha(false));if(H)bt('Agora não (carro fica preso)',()=>fecha(true))}
window.delegacia=delegacia;

const CHANCE=.3;let jaFugiu=false;
// a cena de fuga so existe no fim da fase 1 e da fase 4; nas outras, vai direto pra HQ/resultado
const faseAtual=()=>{const H=window.HISTORIA?.H;if(H&&typeof H.f==='number')return Math.min(9,H.f)+1;return null};
const base=telaFinal,final0=(ok,msg)=>{base(ok,msg);if(ok)return;const h=telaFim.querySelector('h1');window.somToca?.('perdeu',1);
 h?.animate([{transform:'scale(5) rotate(-12deg)',opacity:0},{transform:'scale(.85)',opacity:1,offset:.45},{transform:'translateX(-14px)',offset:.6},{transform:'translateX(12px)',offset:.72},{transform:'translateX(-6px)',offset:.85},{transform:'none'}],{duration:800,easing:'ease-out'});if(h){h.style.color='#ff3b30';h.style.textShadow='0 0 24px #000'}};telaFinal=function(ok,msg){
 if(window.ON||atual===4||ativo)return final0(ok,msg);
 if(!ok){pausado=true;return captura(()=>delegacia(()=>final0(ok,msg)))} // perdeu: sempre é pego
 const fase=faseAtual();if(fase!==1&&fase!==4)return final0(ok,msg);
 if(Math.random()>=CHANCE)return final0(ok,msg);
 jaFugiu=true;pausado=true;fuga(()=>final0(ok,msg),window.HIST?Math.min(9,window.HIST.f||0):9)};
const hq0=window.tocarHQ;if(hq0)window.tocarHQ=(k,depois)=>{// fuga so no fim da fase 1 e da fase 4 (vencidas); as outras fases vao direto pra HQ
 // derrota na pista não tem HQ
 if(dirigindo&&telaFim.textContent.includes('Perdeu'))return depois();
 const venceu=dirigindo&&telaFim.textContent.includes('Venceu');
 const fimDaFase=!jaFugiu&&venceu&&(k===1||k===4); // fim da fase 1 ou da fase 4 (k = numero da fase)
 if(!fimDaFase)return hq0(k,depois);fuga(()=>hq0(k,depois),k-1)};

const larga2=larga;larga=function(){jaFugiu=false;
 transito.forEach(q=>{if(q.extra){q.g.remove(q.extra);q.extra=null}});
 larga2();if(atual===4)return;
 const hist=window.HIST&&!window.ON,cap=hist?Math.min(9,window.HIST.f||0):0,tipo=window.tipoSaida();
 if(hist&&window.HIST.chefe){transito.forEach((q,k)=>{if(k){q.g.visible=false;q.prog=-1e9;q.v=0}});}if(hist&&window.HIST.chefe){const q=transito[0];rival(q,cap);q.extra=new T.Group();q.extra.userData.extra=1;enfeita(q.extra,cap);q.g.add(q.extra)}
 if(ativo||tipo==='simples')return;
 const depois=()=>{pausado=false;if(tipo==='lancada')window.lanca()};
 if(hist&&atual===5)beco(cap,depois);else(atual===5?sinal:entrada)(tipo==='lancada',depois)};

// na história só o rival corre
const trafego2=trafego;trafego=function(dt){trafego2(dt);if(window.HIST?.chefe&&!window.ON&&atual!==4)transito.forEach((q,k)=>{if(k){q.g.visible=false;q.prog=-1e9;q.v=q.atual=0}})};

// ===== TRAILER DE ABERTURA ("absolute cinema") =====
// Montagem com os trechos de tensão de todas as cutscenes, cortada no ritmo da
// música de cutscene (grade de 120 BPM, batida a cada 0,5s; downbeat fortíssimo
// em 57,84s). Cada plano é só o quadro da cena original com o tempo deslocado —
// as posições são absolutas, então o corte encaixa sem animar nada duas vezes.
window.trailer=()=>{
 if(window.__trailerFeito||!transito[0]||!transito[1])return;
 window.__trailerFeito=true;
 // no menu a pista ainda não foi montada (pista=null) e mapaReal/preparaTrilha
 // quebram sem ela: monta o mapa de cidade 5 (o das cutscenes) e restaura no fim
 const pistaAntes=pista,montadoAntes=montado;
 try{monta(5)}catch(e){}
 const antes={m:$('m').hidden,m1:$('m1').hidden,girar,menuP:menuP.style.visibility,atual};
 $('m').hidden=true;girar=false;menuP.style.visibility='hidden';
 // 'manual': roda() não toca nem para música nenhuma — quem manda aqui é o trailer
 const plano=(dur,quadro)=>roda(dur,(t,dt,c)=>quadro(t,dt,c),()=>{},'manual');
 const timers=[];
 const corta=(f,ms)=>{const id=setTimeout(f,ms);timers.push(id);return id};
 const cancelaCortes=()=>{timers.forEach(clearTimeout);timers.length=0};
 const gate=document.createElement('div');
 gate.style.cssText='position:fixed;inset:0;z-index:30;background:#000;color:#fff;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;text-align:center;cursor:pointer;font-family:sans-serif;padding:24px';
 gate.innerHTML='<div style="font-size:clamp(28px,6vw,54px);font-weight:900;letter-spacing:2px">🏎️ TUNING BROTHERS</div><div style="font-size:clamp(15px,2.5vw,22px);opacity:.85">Clique ou aperte Enter para assistir ao trailer</div><div style="font-size:13px;opacity:.5">com som 🔊 · dá pra pular a qualquer momento</div>';
 document.body.appendChild(gate);
 let comecou=false;
 const comeca=()=>{
  if(comecou)return;comecou=true;gate.remove();removeEventListener('keydown',viaTecla);removeEventListener('pointerdown',viaClique,true);
  // cala a música do menu durante o trailer (o atualiza() do áudio respeita o flag)
  window.__trailerTocando=true;window.musicaMenu?.pause?.();window.musicaCorrida?.pause?.();window.musicaDrift?.pause?.();
  window.__trailerTocando=true;window.__trailerGate=false;window.musicaMenu?.pause?.();window.musicaCorrida?.pause?.();window.musicaDrift?.pause?.();
  const CUT=window.musicaCutscene;
  const ini=CUT&&CUT.duration>60?57.84:0; // downbeat fortíssimo, já na grade de 0,5s
  if(CUT){try{CUT.currentTime=ini}catch(e){}CUT.loop=false;CUT.playbackRate=1;const p=CUT.play();if(p&&p.catch)p.catch(()=>{})}
  const titulo=()=>{
   document.getElementById('pularTrailer')?.remove();
   const el=document.createElement('div');
   el.style.cssText='position:fixed;inset:0;z-index:12;background:#000;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;color:#fff;font-family:sans-serif;text-align:center;opacity:1;transition:opacity .18s;cursor:pointer';
   el.innerHTML='<div style="font-size:clamp(34px,9vw,110px);font-weight:900;font-style:italic;letter-spacing:4px;line-height:1;text-shadow:0 0 34px #ff2e88,0 6px 0 #000">TUNING<br>BROTHERS</div><div style="font-size:clamp(12px,2vw,20px);letter-spacing:8px;opacity:.75">A ÚLTIMA CORRIDA COMEÇA AGORA</div>';
   document.body.appendChild(el);
   let fechou=false;
   const fim=()=>{if(fechou)return;fechou=true;el.style.transition='opacity .5s';el.style.opacity='0';setTimeout(()=>el.remove(),550);
    if(CUT){try{CUT.pause()}catch(e){}}
    window.__trailerTocando=false;
    $('m').hidden=antes.m;$('m1').hidden=antes.m1;girar=antes.girar;menuP.style.visibility=antes.menuP;
    try{if(pistaAntes){pista=pistaAntes;montado=montadoAntes}else{monta(antes.atual)}}catch(e){}
    size();const bt=$(antes.m1?'play':'livre');try{bt&&bt.focus()}catch(e){}};
   el.onclick=fim;
   const tec2=e=>{if(e.key==='Enter'){removeEventListener('keydown',tec2);fim()}};addEventListener('keydown',tec2);
   corta(fim,5200);
  };
  const fimTrailer=()=>{if(window.__trailerFim)return;window.__trailerFim=1;document.querySelectorAll('#pular').forEach(b=>b.click());setTimeout(titulo,650)};
  // pular: cancela os cortes agendados, fecha o plano atual e vai pro título
  const pularTudo=()=>{if(window.__trailerFim)return;window.__trailerFim=1;cancelaCortes();document.querySelectorAll('#pular').forEach(b=>b.click());setTimeout(titulo,650)};
   const botao=document.createElement('button');botao.id='pularTrailer';botao.textContent='Pular trailer ⏭';
   botao.style.cssText='position:fixed;right:14px;bottom:calc(9vh + 10px);z-index:9;font:bold 15px sans-serif;padding:8px 16px;border:2px solid #fff;border-radius:20px;background:#000a;color:#fff;cursor:pointer';
   botao.onclick=e=>{e.stopPropagation();pularTudo()};document.body.appendChild(botao);
  // (sem vigia: o fim natural e o corte agendado de 18,5s, que chama o titulo)
   // a montagem: cada bloco = um beat de 0,5s (2s, 1,5s, 1s...), acelerando até o título
   // 1) o rival chega no beco
  const w1=mundo(true),eu1=clona(carro),rv1=clona(transito[0].g);enfeita(rv1,4);w1.add(eu1,rv1);w1.carros=[eu1,rv1];w1.userData.real=1;const l1=faroisDe(eu1);faroisDe(rv1);
  for(const[x,cor]of[[21,0x3a2b2b],[33,0x2a2438]])caixa(w1,7,11,10,cor,x,5.5,8.5,new T.MeshLambertMaterial({color:cor,map:janelas,emissiveMap:luzes,emissive:window.realista?0xffc070:0x66e0ff}));
  plano(2,(t,dt,c)=>{const T=t+1.8,chega=Math.sin(Math.min(1,T/3.2)*PI/2),falta=1-chega,m=1-ss(T/3.4),s=()=>(Math.random()-.5)*(T>4.6&&T<6?.05:0);
   poe(rv1,-10+chega*44,-2+Math.sin(T*2.8)*2.2*m+s(),-Math.cos(T*2.8)*.75*m);poe(eu1,27,0);
   l1.visible=T>3.2&&!(T<3.6&&(T*14|0)%2);
   if(T<3.2){c.position.set(39-T*.5,1.6,-3);c.lookAt(27,1,4)}else{c.position.set(28.3-(T-3.2)*.3,.8,2.3);c.lookAt(27.2,.75,4.8)}
   return{w:w1,rpm:.25,txt:''}});
  // 2) mão abaixa, "Vai!"
  corta(()=>{
   const w2=mundo(true),e2=clona(carro),r2=clona(transito[0].g);w2.add(e2,r2);w2.carros=[e2,r2];w2.userData.real=1;
   const gente=boneco(w2,0xc0182a,9,-2),br=gente.bracos[1];gente.rotation.y=PI;
   plano(2,(t,dt,c)=>{const T=t+3.6,r=Math.max(0,T-4.5),u=r<1?r*.4:.4+(r-1)*1.4,x=u*u*9;br.rotation.x=-PI*(T<4.5?ss((T-2.6)/.6):1-ss(r/.25));
    const reb=Math.sin(r*7)*Math.exp(-r*1.3)*.4;poe(e2,x,1.8,reb);poe(r2,x*.93,-5.8,-reb*1.2);
    if(T<5){c.position.set(16,1.8,-2);c.lookAt(5,1,-2)}else{c.position.set(-7,1.5,-2);c.lookAt(x,.8,-2)}
    return{w:w2,canta:u>0&&u<1,rpm:u?Math.min(1,.55+u*.3):.5,txt:T<4.5?'Preparar…':'Vai!'}});
  },2000);
  // 3) o passarinho e o carro passando por cima da câmera
  corta(()=>{
   preparaTrilha();const w3=mundo(true);w3.userData.real=1;const e3=clona(carro);w3.add(e3);w3.carros=[e3];
   const quadros=[0,1,2].map(i=>{const cv=document.createElement('canvas');cv.width=64;cv.height=48;cv.getContext('2d').drawImage(AVE,-64*i,0);const x=new T.CanvasTexture(cv);x.magFilter=x.minFilter=T.NearestFilter;return x});
   const ave=new T.Sprite(new T.SpriteMaterial({map:quadros[0],transparent:true,fog:false}));w3.add(ave);
   plano(2,(t,dt,c)=>{const T=t+3.4,passa=T>=3.2;w3.chao.visible=passa;if(w3.userData.mapa)w3.userData.mapa.visible=passa;e3.visible=passa;ave.visible=!passa;
    let x=-20+22*(T-3.2),giro=0,l=0;
    if(T>4.6){const m=ss((T-4.6)/.7)*ss((8.2-T)/.7);l=Math.sin((T-4.6)*2.6)*1.8*m;giro=-Math.cos((T-4.6)*2.6)*.55*m}
    const e=poe(e3,x,l,giro);
    if(!passa){const voo=Math.max(0,T-2.2),bica=T<1.1?Math.abs(Math.sin(T*9)):0,tam=(1.5+bica*.25)/(1+voo*voo);
     ave.material.map=quadros[voo?1+(T*14|0)%2:0];ave.material.rotation=T>1.1&&T<1.7?.18:0;
     ave.scale.set(tam*1.33,tam,1);ave.position.set(2.4+voo*2,1.75-bica*.18+voo*voo*2.2,voo*.6);
     c.position.set(0,1,0);c.lookAt(2.4,1.85,0)}
    else if(T<4.6){c.position.set(0,.1,0);c.lookAt(-1.4,2,.01)}
    else{const p=via(34,7);c.position.set(p.x,p.y+1.8,p.z);c.lookAt(e.x,e.y+.9,e.z)}
    return{w:w3,rpm:passa?.6+Math.sin(T*3)*.15:.1,mudo:true,txt:passa?'● Ao vivo':''}});
  },4000);
  // 4) a BMW quebrando e o rival levando embora
  corta(()=>{
   const w4=mundoCidade(),bmw=bmwDoJogador(),rv=hellcat();w4.chao.add(bmw,rv);w4.chao.carros=w4.carros=[bmw,rv];const farol=faroisDe(bmw);faroisDe(rv);
   const eu=boneco(w4,0,0,0,'piloto'),ele=boneco(w4,0x222228,0,0);
   const fumo=[...Array(10)].map(()=>{const m=new T.Mesh(new T.SphereGeometry(.3,8,6),new T.MeshBasicMaterial({color:0xbbbbbb,transparent:true,depthWrite:false}));w4.add(m);return m});
   plano(2.5,(t,dt,c)=>{const T=t+11,sai=Math.max(0,T-12.5),x=20+ss(T/4)*16;
    poe(bmw,x+sai*sai*6,-2);poe(rv,10+ss((T-4)/3)*24,2);
    fumo.forEach((m,i)=>{const k=(T*.6+i/10)%1;m.visible=T<10.5;m.position.set(bmw.position.x+1.7-k*.6,1+k*2.2,bmw.position.z+Math.sin(i*3)*.3);m.scale.setScalar(.5+k*1.6);m.material.opacity=.6*(1-k)});
    farol.visible=T>11.6;
    eu.visible=T>4.2;eu.position.set(40,0,-4);olha(eu,bmw.position.x,bmw.position.z);
    const d=ss((T-12.8)/1);braco(eu,0,2.3*d,1.6*d);braco(eu,1,2.3*d,1.6*d);
    ele.visible=T>7.4&&T<11;anda(ele,T,8,10.8,[34,.6],[36,-3.1]);if(T<8.6)olha(ele,40,-4);
    eu.vivo(T,1);ele.vivo(T,3,0,{fala:T<8.6?1:0});
    c.position.set(33,2.6,-10);c.lookAt(sai?Math.min(48,bmw.position.x):39,1,-2.5);
    return{w:w4,rpm:Math.min(1,.4+sai*.2),txt:'Ele levou seu carro embora!'}});
  },6000);
  // 5) a devolução da BMW
  corta(()=>{
   const w5=mundoCidade(),h=bmwDoJogador();w5.chao.add(h);w5.chao.carros=w5.carros=[h];const farol=faroisDe(h);
   const eu=boneco(w5,0,0,0,'piloto'),ele=boneco(w5,0x222228,0,0);
   plano(2.5,(t,dt,c)=>{const T=t+9,sai=Math.max(0,T-10.5),x=12+ss(T/3.5)*22;
    poe(h,x+sai*sai*5,-1.5);farol.visible=T>9.4;
    eu.visible=T<8.8;anda(eu,T,7,8.8,[38,-4],[34,-2.7]);if(T<7)olha(eu,35,-4);
    ele.visible=T>3.8;anda(ele,T,4,5.6,[34,-2.7],[36.6,-4]);if(T>=5.6)olha(ele,sai?h.position.x:38,sai?-1.5:-4);
    const e=ss((T-5.7)/.6)*(1-ss((T-7)/.6));braco(ele,1,1.35*e,.15*e);braco(eu,0,1.2*e,.2*e);
    if(T>=5.7&&!w5.userData.chave){w5.userData.chave=1;try{window.somToca?.('clique',.8)}catch(_){}}
    eu.vivo(T,1);ele.vivo(T,3,0,{fala:T>5.6&&T<7?1:0});
    if(sai&&ele.cabeca)ele.cabeca.rotation.z=-.4*ss(sai);
    c.position.set(43,1.6,-5);c.lookAt(h.position);
    return{w:w5,rpm:Math.min(1,.4+sai*.25),canta:sai>.2&&sai<1.2,txt:'A BMW é sua de novo!'}});
  },8500);
  // 6) o soco e as algemas
  corta(()=>{
   preparaTrilha();const w6=mundo(true);w6.userData.real=1;const e6=clona(carro);w6.add(e6);w6.carros=[e6];faroisDe(e6);
   const viatura=i=>{const g=clona(transito[1].g,i%2?0xf4f4f4:0x15171c);const lz=[0xff2030,0x2060ff].map((cc,k)=>caixa(g,.5,.2,.6,0,0,1.6,k?.35:-.35,new T.MeshBasicMaterial({color:cc})));g.userData.pol=1;w6.add(g);w6.carros.push(g);return{g,luzes2:lz}};
   const atras=[0,1,2].map(viatura),bloqueio=[3,4].map(viatura);
   const nos=boneco(w6,0xc0182a,0,0,'piloto'),guardas=[0,1,2].map(()=>boneco(w6,0x1d2a50,0,0,'policia'));
   const algemas=new T.Group();nos.add(algemas);for(const z of[-.13,.13]){const a=new T.Mesh(new T.TorusGeometry(.1,.03,8,16),new T.MeshBasicMaterial({color:0xdfe6ee}));a.position.set(-.42,1.04,z);a.rotation.x=PI/2;algemas.add(a)}caixa(algemas,.04,.04,.2,0,-.42,1.04,0,new T.MeshBasicMaterial({color:0x9aa4ae}));
   const soco=new T.Group();w6.add(soco);for(let i=0;i<4;i++)caixa(soco,.7,.07,.07,0,0,0,0,new T.MeshBasicMaterial({color:0xffe34a})).rotation.set(i*.8,i*.4,i*PI/4);
   const um=v=>Math.max(0,Math.min(1,v)),mix=(a,b,k)=>a+(b-a)*k;
   const no=(o,s,l,ds=1,dl=0)=>{const p=via(s,l);o.position.set(p.x,p.y||0,p.z);o.rotation.set(0,p.a+Math.atan2(-dl,ds),0)};
   const pose=(g,pe,br,tronco=0)=>{g.rotation.z=tronco;g.pernas.forEach((q,n)=>{q.rotation.z=pe[n][0];g.joelhos[n].rotation.z=pe[n][1]});g.bracos.forEach((b,n)=>{b.rotation.set(0,0,br[n][0]);g.cotovelos[n].rotation.z=br[n][1]})};
   const corre=(g,f,a=1)=>{const P=k=>[Math.sin(f+k)*.8*a,-Math.max(0,Math.cos(f+k))*1.4*a],B=k=>[-Math.sin(f+k)*.9*a,1.4*a];pose(g,[P(0),P(PI)],[B(0),B(PI)],-.18*a);g.position.y+=Math.abs(Math.cos(f))*.09*a};
   const RETO=[[0,0],[0,0]],JOELHO=[[0,-1.55],[0,-1.55]],PRESO=[[-.6,-.1],[-.6,-.1]];
   plano(2.5,(t,dt,c)=>{const T=t+9,so=(k,q,n,v)=>{if(T>=q&&!w6.userData[k]){w6.userData[k]=1;window.somToca?.(n,v)}};
    so('s1',9.62,'soco',1);so('s2',9.72,'dor',.9);so('s3',12.8,'algema',.8);so('s4',13.1,'radio',1);window.abaixa=T>13.1;
    nos.rosto(T<9.62?'susto':T<12.4?'dor':'');const u=Math.max(0,Math.min(2,T-5)),se=T<5?T*28:140+28*u-7*u*u,par=u/2;
    const e=poe(e6,se,Math.sin(T*2.1)*2.5*(1-par),-Math.cos(T*2.1)*.65*(1-par)+par*.9);
    atras.forEach((p,i)=>poe(p.g,se-11-i*5*(1-par)-(i===2?3*par:0),[-3,3,0][i]*(1+par*.3)+Math.sin(T*2.1-.7-i*.3)*1.2*(1-par),-Math.cos(T*2.1-.7-i*.3)*.4*(1-par)+[-.5,.5,0][i]*par));
    bloqueio.forEach((p,i)=>poe(p.g,178,i?2.8:-2.8,PI/2));
    [...atras,...bloqueio].forEach((p,i)=>p.luzes2.forEach((l,k)=>l.visible=((T*7+i|0)+k)%2===0));
    const desce=T>7.6;nos.visible=desce;guardas.forEach(g=>g.visible=desce);
    const [g0,g1,g2]=guardas,fuge=um((T-7.8)/1.8),cai=um((T-9.65)/.7),ajoelha=ss((T-11.6)/.7),levanta=ss((T-13.6)/.6),leva=um((T-14.2)/1.8);
    algemas.visible=T>12.8;soco.visible=T>9.62&&T<9.95;
    if(T<9.65){no(nos,168+5*fuge,3+2.8*fuge,5,2.8);if(fuge>0)corre(nos,fuge*17);else pose(nos,RETO,RETO)}
    else if(T<11.6){no(nos,173-1.2*ss(cai),5.8-.6*ss(cai),5,2.8);const q=cai*cai,solta=1-cai;
     pose(nos,[[.9*solta,-.8*solta],[.3,-.4]],[[2.2*solta+.5,.3],[1.6*solta+.3,.5]],1.45*q);nos.position.y+=.3*q+Math.sin(cai*PI)*.35}
    else if(T<13.6){no(nos,171.8,5.2,5,2.8);const br=ss((T-12.1)/.6);pose(nos,JOELHO.map(([a,b])=>[a,b*ajoelha]),PRESO.map(([a,b])=>[mix(.3,a,br),mix(.4,b,br)]),mix(1.45,-.2,ajoelha));nos.position.y+=mix(.3,-.4,ajoelha)}
    else{no(nos,171.8-6*leva,5.2-1.2*leva,-6,-1.2);if(leva>0)corre(nos,leva*12,.45);pose(nos,leva>0?nos.pernas.map((q,n)=>[q.rotation.z,nos.joelhos[n].rotation.z]):JOELHO.map(([a,b])=>[a,b*(1-levanta)]),PRESO,-.25);nos.position.y-=.4*(1-levanta)}
    nos.bracos.forEach((b,n)=>b.rotation.x=T>11.9?(n?.45:-.45)*ss((T-12.1)/.6):T>9.65?(n?-1:1)*.7*cai:0);
    const vem=ss((T-8)/1.4);
    if(T<10.6){no(g0,mix(177,173.9,vem),mix(7,6.3,vem),-5,-2.8);const arma=ss((T-9.1)/.35),bate=um((T-9.5)/.14);
     if(vem<1&&T>8)corre(g0,T*9,.6);else pose(g0,[[.45,-.3],[-.45,-.2]],[[mix(.5,-.7,arma)+2.25*bate,mix(1.2,2.1,arma)*(1-bate)],[.9,1.5]],-.25*bate)}
    else{const k=um((T-10.6)/1.3);if(T<13.6){no(g0,mix(173.9,170.75,k),mix(6.3,4.6,k)+Math.sin(k*PI)*2.4,k<1?-3.15:5,k<1?-1.7+2.4*PI*Math.cos(k*PI):2.8);if(k<1)corre(g0,k*10,.5);else{const d=ss((T-11.9)/.5);pose(g0,[[1.2*d,-1.8*d],[-.1,-1.5*d]],[[1.1*d,.4],[1*d,.6]],-.45*d);g0.position.y-=.35*d}}
     else{no(g0,173.05-6*leva,5.45-1.2*leva,-6,-1.2);if(leva>0)corre(g0,leva*12+1,.45);else pose(g0,RETO,RETO);g0.bracos[1].rotation.z=1.2;g0.cotovelos[1].rotation.z=.3}}
    [g1,g2].forEach((g,i)=>{const k=um((T-8.2-i*.3)/(2.6+i*.4)),s0=157-i*2,l0=i?7:-3,s1=i?174.5:169,l1=i?3.2:7.4;no(g,mix(s0,s1,k),mix(l0,l1,k)-(i?Math.sin(k*PI)*3.2:0),171.8-s1,5.2-l1);
     if(k>0&&k<1)corre(g,T*10+i*2,.9);else pose(g,[[.3,-.25],[-.3,-.1]],RETO);g.bracos.forEach((b,n)=>b.rotation.z=[1.45,1.3][n]);g.cotovelos.forEach((b,n)=>b.rotation.z=[.1,.35][n])});
    guardas.forEach((g,i)=>g.vivo(T,i*1.7,0,{mira:T>8.4?1:0,olhaBaixo:g===g0&&T>10.6&&T<13.6}));
    nos.vivo(T,4.2);
    if(soco.visible){const p=via(173.4,6);soco.position.set(p.x,(p.y||0)+2,p.z);soco.scale.setScalar(.5+(T-9.62)*3)}
    if(T>9.55&&T<9.95)window.lento=Math.min(window.lento||1,.35);
    let p,alvo=e,txt;const olha2=(s,l,y,S,L,Y)=>{p=via(s,l);c.position.set(p.x,(p.y||0)+y,p.z);const a=via(S,L);alvo={x:a.x,y:(a.y||0)+Y-1,z:a.z}};
    if(T<9.1){olha2(169,11,1.7,171.5,5,1.3);txt='Corre!'}
    else if(T<10.8){olha2(171.6,9.6,1.6,173.2,5.8,1.5);txt=T>9.6?'POW!':'Para aí!';const b=T-9.62;if(b>0&&b<.3){c.position.y+=Math.sin(T*95)*(.3-b)*.5}}
    else if(T<13.7){olha2(168.8,7.4,2.1,171.7,5.2,.9);txt=T>12.8?'Algemados.':'No chão!'}
    else{olha2(172,12,2.6+(T-13.7)*.5,168.5,4.6,1.1);txt='📻 “Central, suspeito detido.”'}
    c.lookAt(alvo.x,(alvo.y||0)+1,alvo.z);
    return{w:w6,txt,rpm:.05}});
  },11000);
  // 7) a delegacia, câmera se aproximando
  corta(()=>{
   const w7=mundo(true);w7.fog=new T.Fog(0x9aa3b5,55,160);w7.userData.parado=1;
   const placa=(txt2,bg,fg,fs)=>{const cv=document.createElement('canvas');cv.width=512;cv.height=128;const g=cv.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.fillStyle=fg;g.font='bold '+(fs||62)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt2,256,68);return new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)})};
   const quadro2=(txt2,larg,alt,bg,fg,fs)=>{const m=new T.Mesh(new T.PlaneGeometry(larg,alt),placa(txt2,bg,fg,fs));w7.add(m);return m};
   caixa(w7,34,.12,26,0,0,-.08,0,piso('#8b8e93'));
   caixa(w7,26,7,.4,0x9aa7b8,0,3.5,-7);caixa(w7,26,1.1,.46,0x1b274a,0,.55,-7);caixa(w7,.4,7,20,0x8c99aa,-11,3.5,1);caixa(w7,.46,1.1,20,0x1b274a,-11,.55,1);
   caixa(w7,26,.18,.5,0xf2c230,0,6.9,-7);
   const letreiro=quadro2('POLICIA',7,1.75,'#1b274a','#ffffff',76);letreiro.position.set(1,5.6,-6.78);
   const aviso=quadro2('CARRO APREENDIDO',3.6,.9,'#f2c230','#111111',44);aviso.position.set(-7.5,4.4,-6.78);
   const poster=quadro2('PROCURADO',1.7,2.1,'#e8e2d0','#8c1d18',52);poster.position.set(6.8,3.4,-6.78);poster.rotation.z=-.03;
   const relogio=new T.Mesh(new T.CylinderGeometry(.55,.55,.08,24),lam(0xf4f4f4));relogio.rotation.x=PI/2;relogio.position.set(-3.4,5,-6.75);w7.add(relogio);
   caixa(w7,.06,.4,.03,0x111111,-3.4,5.12,-6.7);caixa(w7,.05,.5,.03,0x111111,-3.28,4.95,-6.7).rotation.z=-.9;
   for(const x of[-6,0,6])caixa(w7,3.4,.12,.7,0,x,6.6,-1,new T.MeshBasicMaterial({color:0xfff6d8}));
   const luzTeto=new T.PointLight(0xfff0d0,.95,34,1.4);luzTeto.position.set(0,5.4,1);w7.add(luzTeto);
   const luzMesa=new T.PointLight(0xffd9a0,.5,10,2);luzMesa.position.set(2.6,2.4,-1);w7.add(luzMesa);
   const e7=clona(carro);e7.position.set(-5.5,.14,-4.6);e7.rotation.y=.12;w7.add(e7);w7.carros=[e7];
   for(let x=-10;x<=-1.1;x+=.55)caixa(w7,.09,4.6,.09,0x2a2d33,x,2.3,-2.6);
   caixa(w7,9.4,.16,.16,0x2a2d33,-5.5,4.65,-2.6);caixa(w7,9.4,.16,.16,0x2a2d33,-5.5,.18,-2.6);
   const placaCela=quadro2('DETENCAO',2.6,.65,'#111111','#f2c230',52);placaCela.position.set(-5.5,5.05,-2.5);
   const mesa=new T.Group();mesa.position.set(2.6,0,-2.2);w7.add(mesa);
   caixa(mesa,4.4,.16,1.7,0x6b4226,0,1.05,0);caixa(mesa,4,.95,1.3,0x54331e,0,.5,0);
   caixa(mesa,.9,.62,.08,0x111111,-1.1,1.55,-.35,new T.MeshBasicMaterial({color:0x9fd8ff}));caixa(mesa,.12,.3,.12,0x222222,-1.1,1.2,-.35);
   caixa(mesa,1.1,.05,.4,0x22252c,-1.05,1.16,.18);caixa(mesa,.55,.03,.75,0xf4f1e6,.9,1.15,.05).rotation.y=.3;caixa(mesa,.5,.03,.7,0xe8e2d0,1.35,1.15,-.25).rotation.y=-.2;
   caixa(mesa,.5,.14,.35,0x1b274a,1.8,1.2,.3);caixa(mesa,.16,.5,.16,0x333333,-1.95,1.35,-.45);caixa(mesa,.55,.1,.3,0,-1.85,1.62,-.4,new T.MeshBasicMaterial({color:0xffd98a}));
   caixa(w7,1.1,.12,1,0x3a3f4a,2.4,.55,-.9);caixa(w7,1.1,1,.12,0x3a3f4a,2.4,1.05,-1.35);
   for(const x of[6.8,8.3,9.8]){caixa(w7,1.25,2.6,.6,0x5a6068,x,1.3,-6.4);for(let y=.45;y<2.4;y+=.55)caixa(w7,1,.06,.05,0x222222,x,1.3-1+y,-6.08)}
   for(let i=0;i<5;i++)caixa(w7,.9,.65,.5,[0xc0182a,0x1457d9,0xf2b705,0x15a34a,0x777777][i],-10.4,1.6,-4+i*1.1);
   caixa(w7,4.5,.14,.7,0x2f6f8a,-6,1,-.8);caixa(w7,.18,.95,.6,0x222222,-7.9,.48,-.8);caixa(w7,.18,.95,.6,0x222222,-4.1,.48,-.8);
   const pm=boneco(w7,0x1d2a50,2.6,-3.4,'policia');pm.rotation.y=-PI/2;
   const escrivao=boneco(w7,0x3a4a6a,4.6,-3.1,'policia');escrivao.rotation.y=-PI/2;escrivao.bracos[1].rotation.z=.9;
   const nos=boneco(w7,0,1.4,-.7,'piloto');nos.rotation.y=PI/2+.15;nos.rosto('dor');
   plano(1.5,(t,dt,c)=>{const T=t+2.8,k=ss(Math.min(1,T/5));c.position.set(7.5-4*k+Math.sin(T*1.3)*.12,3.1-1.1*k,7.5-4.2*k);c.lookAt(1.2,1.5,-2.2);
    pm.bracos[1].rotation.z=T>2?1.1+Math.sin(T*2.2)*.18:0;pm.rosto(T>3?'susto':'');if(T>3)nos.rosto('susto');
    pm.vivo(T,0,0,{fala:T>2?1:0});escrivao.vivo(T,2.3,0,{digita:1});nos.vivo(T,4.6);
    return{w:w7,rpm:0,mudo:true,txt:T<3?'Delegacia…':'“Quer o carro? Paga a fiança.”'}});
  },13500);
  // 8) a fuga: desvio dos obstáculos, espinhos e a virada no beco
  corta(()=>{
   preparaTrilha();if(window.HIST)rival(transito[0],9);const w8=mundo(true);w8.userData.real=1;const e8=clona(carro),r8=clona(transito[0].g);enfeita(r8,9);w8.add(e8,r8);w8.carros=[e8,r8];const l8=faroisDe(e8);
   const pol=[0,1,2,3,4].map(i=>{const g=clona(transito[1].g,i%2?0xf4f4f4:0x15171c);const a=caixa(g,.5,.2,.6,0,0,1.6,-.35,new T.MeshBasicMaterial({color:0xff2030})),b=caixa(g,.5,.2,.6,0,0,1.6,.35,new T.MeshBasicMaterial({color:0x2060ff}));w8.add(g);w8.carros.push(g);return{g,a,b,s:-12-i*7,l:[-3,3,0,-3,3][i],voo:0}});
   const obst=[[60,0,1],[105,-3,1],[140,3,1],[180,-3,1],[215,2,1],[290,-2,1]].map(([s,l,cam])=>{const g=new T.Group();if(cam){caixa(g,6,2.6,2.4,0xb9bcc4,-1,1.7,0);caixa(g,2,2.2,2.4,0xc0392b,3.2,1.4,0)}else{caixa(g,3.8,.8,1.9,0x3a7bd5,0,.7,0);caixa(g,2,.7,1.7,0x9fc4ee,-.3,1.4,0)}w8.add(g);poe(g,s,l);return{s,l}});
   const PREGO=S1+105;for(let i=0;i<14;i++){const p=via(PREGO,-6+i*.45),cc=new T.Mesh(new T.ConeGeometry(.15,.45,4),lam(0xd0d4da));cc.position.set(p.x,p.y+.25,p.z);w8.add(cc)}
   const BECO=506,fundo=pista.hw+9,um=v=>Math.max(0,Math.min(1,v));
   for(const d of[-6,6]){const p=via(BECO+d,pista.hw+10);caixa(w8,7,11,15,0x2a2438,p.x,p.y+5.5,p.z,new T.MeshLambertMaterial({color:0x5a4a55,map:janelas,emissiveMap:luzes,emissive:0x806040})).rotation.y=p.a}
   const desvia=(s,base)=>{let l=base;for(const o of obst){const d=o.s-s;if(d>-14&&d<30){const k=ss(Math.min((30-d)/20,(d+14)/12));l+=((o.l>0?-3.5:3.5)-l)*k}}return l};
   const lim=(v,m)=>Math.max(-m,Math.min(m,v)),drift=(g,f,s)=>{const inc=x=>(f(x+4)-f(x-4))/8,a=Math.atan(inc(s));g.userData.volante=lim(-3*inc(s+12)+.9*a,.55);return lim(-1.9*a,.8)};
   plano(2,(t,dt,c)=>{const T=t+8.5,se=T<16?T*29:464+(1-(1-um((T-16)/1.5))**2)*42,esc=T>=19.5,k=um((T-17.5)/1.8),entra=k*k*(3-2*k);
    const T0=PREGO/29,empurra=x=>ss((x-PREGO+14)/10);
    const lat=x=>{const d=x-PREGO,lado=2.6*ss((d+50)/22),encosta=ss((d+20)/6),volta=ss((d+5)/5),junto=lado+(2-lado)*encosta-3.5*empurra(x);return desvia(x,0)+junto+(2.4-junto)*volta},eL=lat(se),eg=-.45*ss((se-S1+14)/12)*ss((S1+ARCO+14-se)/12);
    e8.userData.volante=undefined;const meu=T<16?drift(e8,lat,se):0;
    const ep=poe(e8,se,eL+(fundo-eL)*entra,T<16?eg+meu:-PI/2*um(k*2));
    const furou=se>=PREGO,rs=furou?PREGO+(1-Math.exp(-(T-T0)*1.6))*18:se+9*(1-ss((se-PREGO+55)/40));
    const dl=x=>desvia(x,0)-3.5*empurra(x);
    r8.userData.volante=undefined;const dele=furou?0:drift(r8,dl,rs),tranco=.35*empurra(se);
    const rp=poe(r8,rs,dl(rs),eg+dele+tranco+(furou?Math.max(0,Math.min(5,(T-T0)*4)):0));if(furou)r8.position.y-=.2;
    if(se>PREGO-14&&se<PREGO-3){window.lento=Math.min(window.lento||1,.45);if(!w8.userData.bateu){w8.userData.bateu=1;window.somBatida?.(r8,c)}}
    pol.forEach((p,i)=>{p.g.userData.pol=1;p.a.visible=(T*8+i|0)%2===0;p.b.visible=!p.a.visible;
     const bate=i===2?1:0,curva=i<2;
     if(p.voo){p.voo+=dt;const kk=p.voo,chao=via(p.s).y||0;
      if(i===0&&kk<1.5)window.lento=Math.min(window.lento||1,.18+.82*(kk/1.5)**3);
      if(kk>=1.5&&!p.caiu){p.caiu=1;window.somBatida?.(p.g,c)}
      if(curva){if(kk<1.5){p.g.position.x=p.de.x+p.v.x*kk;p.g.position.z=p.de.z+p.v.z*kk;p.g.position.y=p.de.y+6*kk-3*kk*kk;p.g.rotation.x+=dt*5;p.g.rotation.z+=dt*2.5}else p.g.position.y=Math.max(chao+.6,p.de.y+2.25-(kk-1.5)*7)}
      else if(kk<2.2){p.g.position.addScaledVector(p.v,dt);p.g.position.y=Math.max(chao+.6,chao+.14+kk*9-kk*kk*6);p.g.rotation.x+=dt*7;p.g.rotation.z+=dt*4}
      return}
     if(T>19.3&&i>2){p.s=455+(T-19.3)*34-(i-3)*11;poe(p.g,p.s,-1.5);return}
     let s=se-13-i*6;if(T>11.6&&i>1)s=Math.min(s,PREGO+4+i*3);
     if(T>15&&i>1)s=PREGO+4+i*3;
     p.s=s;const dp=drift(p.g,x=>desvia(x,p.l),s);poe(p.g,s,bate&&s>95?-3:desvia(s,p.l),eg+dp);
     if((curva&&s>S1+2)||(bate&&s>101)){p.voo=.01;window.somBatida?.(p.g,c);const a=via(s).a;p.v=V(Math.cos(a)*8,0,-Math.sin(a)*22+(bate?i:0));
      if(curva){const al=via(S1+27+i*3,-1.8+i*1.2);p.de=p.g.position.clone();p.v=V((al.x-p.de.x)/1.5,0,(al.z-p.de.z)/1.5)}}});
    let txt=se>PREGO-50&&se<PREGO?'Ultrapassa!':'Polícia! Foge!';
    if((se>S1-25&&se<S1+45||pol[0].voo&&pol[0].voo<2)&&T<11){const q=via(S1+27,-4);c.position.set(q.x,q.y+2.4,q.z);c.lookAt(pol[0].voo?pol[0].g.position:ep&&e8.position);const bt=pol[0].voo-1.5;if(bt>0&&bt<.4){c.position.x+=Math.sin(T*90)*(.4-bt)*.5;c.position.y+=Math.cos(T*75)*(.4-bt)*.4}txt='Curva fechada!'}
    else if(T>T0-.7&&T<T0+3){const p=via(PREGO+16,7);c.position.set(p.x,p.y+3,p.z);c.lookAt((r8.position.x+e8.position.x)/2,r8.position.y+.8,(r8.position.z+e8.position.z)/2);txt=se<PREGO?'Empurra ele!':T<T0+.8?'Espinhos na pista!':'Pegaram o rival'}
    else if(T>16){let p,alvo=e8.position;
     if(T<19.3){p=via(BECO+13,-4);c.position.set(p.x,p.y+2.4,p.z);txt='Entra no beco!'}
     else if(T<22){p=via(BECO+1.5,fundo+6);c.position.set(p.x,p.y+1.9,p.z);alvo=via(BECO,0);txt='Apaga os faróis…'}
     else{p=via(BECO-9,-5);c.position.set(p.x,p.y+2.8,p.z);txt='Escapamos.'}
     c.lookAt(alvo.x,(alvo.y||0)+.9,alvo.z)}
    else{const p=via(se-9,eL*.5+Math.sin(T*.7)*3);c.position.set(p.x+Math.sin(T*31)*.015,p.y+3.4,p.z);c.lookAt(ep.x,ep.y+1,ep.z)}
    l8.visible=T<19.3;if(esc){w8.fog.near=8;w8.fog.far=45}
    return{w:w8,txt,blur:T<16&&!(T>T0-.7&&T<T0+3)?5:0,rpm:esc?.1:.65+Math.sin(T*2.3)*.2}});
  },15000);
  // 9) o beco outra vez, agora saindo acelerando — o clímax antes do título
  corta(()=>{
   const w9=mundo(true),e9=clona(carro),r9=clona(transito[0].g);enfeita(r9,4);w9.add(e9,r9);w9.carros=[e9,r9];w9.userData.real=1;const l9=faroisDe(e9);faroisDe(r9);
   for(const[x,cor]of[[21,0x3a2b2b],[33,0x2a2438]])caixa(w9,7,11,10,cor,x,5.5,8.5,new T.MeshLambertMaterial({color:cor,map:janelas,emissiveMap:luzes,emissive:window.realista?0xffc070:0x66e0ff}));
   plano(1.5,(t,dt,c)=>{const T=t+5.4,sai=Math.max(0,T-6),um=v=>Math.max(0,Math.min(1,v)),s=()=>(Math.random()-.5)*(T>4.6&&T<6?.05:0);
    poe(r9,34+sai*sai*14,-2+s(),0);
    poe(e9,27+Math.max(0,sai-.8)**2*14,Math.max(0,7-sai*sai*5)+s(),PI/2*(1-ss((sai-.6)/.9))-Math.sin(um((sai-1.3)/1.4)*PI*2)*.45);
    l9.visible=T>3.2&&!(T<3.6&&(T*14|0)%2);
    if(T<6){c.position.set(37,1.3,-6);c.lookAt(29,.8,1)}
    else if(T<7){c.position.set(e9.position.x+2.6,.45,e9.position.z-2.4);c.lookAt(e9.position.x,.5,e9.position.z)}
    else{c.position.set(32,2.2,-6);c.lookAt(e9.position)}
    return{w:w9,canta:sai>.1&&sai<1.6,rpm:sai?Math.min(1,.55+sai*.2):.4+Math.abs(Math.sin(T*5))*.45,txt:'Acelera!'}});
  },17000);
  corta(fimTrailer,18500);
 };
 const viaTecla=e=>{if(e.key==='Enter')comeca()};
 const viaClique=()=>comeca();
 gate.onclick=viaClique;
 addEventListener('keydown',viaTecla);
 addEventListener('pointerdown',viaClique,true);
};

})();
