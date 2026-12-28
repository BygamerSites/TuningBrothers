// Adesivos livres: escolha o lado, a posição, o tamanho, a rotação e as cores
(()=>{
// nome, largura e altura da área em unidades do carro
const PARTES={ambos:['Os dois lados',4.7,1.35],dir:['Lado direito',4.7,1.35],esq:['Lado esquerdo',4.7,1.35],capo:['Capô',2,1.75],teto:['Teto',1.9,1.8],tras:['Traseira',2,1.3]};
const CEL={dir:0,esq:1,capo:2,teto:3,tras:4};
let sel=0;
// cada desenho preenche uma área W x 256
const forma=(c,f)=>{c.beginPath();f();c.closePath();c.fill();c.stroke()};
const poli=(c,p)=>forma(c,()=>p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y)));
const flor=(c,x,y,r)=>{for(let i=0;i<5;i++){const a=i*1.2566;forma(c,()=>{c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a-.8)*r*1.3,y+Math.sin(a-.8)*r*1.3,x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8);c.quadraticCurveTo(x+Math.cos(a+.8)*r*1.3,y+Math.sin(a+.8)*r*1.3,x,y)})}c.beginPath();c.arc(x,y,r*.18,0,7);c.stroke()};
const DES={
 'Chamas':(c,W)=>{for(let k=0;k<3;k++){const y=70+k*65,L=W*(.95-k%2*.2);forma(c,()=>{c.moveTo(W,y-35);c.bezierCurveTo(W*.7,y-70,W*.6,y+25,W-L,y-25);c.bezierCurveTo(W*.55,y+50,W*.7,y-5,W,y+35)})}},
 'Flores':(c,W)=>{const n=Math.round(W/110);for(let i=0;i<n;i++){flor(c,(i+.5)*W/n,80+(i%2)*90,48-i%3*8);flor(c,(i+.9)*W/n,190-(i%2)*120,18)}},
 'Garras':(c,W)=>{for(let i=0;i<3;i++){const x=W*.3+i*W*.14;poli(c,[[x+90,10],[x+30,110],[x+45,130],[x-70,250],[x-5,135],[x-20,115]])}},
 'Raios':(c,W)=>poli(c,[[0,150],[W*.35,60],[W*.33,115],[W*.68,30],[W*.66,100],[W,20],[W*.62,180],[W*.64,120],[W*.3,215],[W*.33,150]]),
 'Faixas':(c,W)=>{poli(c,[[0,70],[W,50],[W,110],[0,130]]);poli(c,[[0,155],[W,135],[W,160],[0,180]])},
 'Ondas':(c,W)=>{for(let k=0;k<2;k++)forma(c,()=>{c.moveTo(0,256);for(let x=0;x<W;x+=120){c.quadraticCurveTo(x+70,70+k*70,x+95,150+k*45);c.quadraticCurveTo(x+60,120+k*60,x+120,215+k*20)}c.lineTo(W,256)})},
 'Dragão':(c,W)=>{const y=x=>128+Math.sin(x/W*9)*60;forma(c,()=>{for(let x=0;x<=W*.82;x+=10)c.lineTo(x,y(x)-8-x/W*30-(x%60<20?18:0));for(let x=W*.82;x>=0;x-=10)c.lineTo(x,y(x)+8+x/W*30)});const h=W*.82,v=y(h);poli(c,[[h-10,v-40],[h+20,v-95],[h+35,v-45],[W,v-20],[h+50,v],[W-10,v+30],[h-10,v+35]]);c.beginPath();c.arc(h+35,v-20,7,0,7);c.stroke()},
 'Xadrez':(c,W)=>{for(let x=0;x<W;x+=40)for(let y=0;y<4;y++)if((x/40+y)%2===0&&(x*7+y*13)%11<3+x/W*11)poli(c,[[x,48+y*40],[x+40,48+y*40],[x+40,88+y*40],[x,88+y*40]])},
 'Estrelas':(c,W)=>{for(let i=0;i<9;i++){const x=(i+.5)*W/9,y=60+(i*83)%150,r=18+i*3;poli(c,[...Array(10)].map((_,k)=>{const a=k*.628-1.57,q=k%2?r*.45:r;return[x+Math.cos(a)*q,y+Math.sin(a)*q]}))}},
 'Lâminas':(c,W)=>{for(let i=0;i<5;i++){const y=30+i*45;poli(c,[[W,y],[W*(.1+i*.12),y+35],[W,y+28]])}}};
const vazio=()=>({lista:[],faixa:'',corFaixa:'#ffffff'});
const item=(o={})=>({d:'Chamas',p:'ambos',x:50,y:50,w:1.4,h:.5,r:0,a:'#ff2e88',b:'#ffffff',inv:false,txt:'TUNING',...o});
// converte os adesivos salvos no formato antigo (por parte)
function dados(){const d=S.dec;if(!d)return vazio();if(!d.lista){d.lista=[];for(const[velho,p]of[['lado','ambos'],['capo','capo'],['teto','teto'],['tras','tras']])for(const l of d[velho]||[])if(l)d.lista.push(item({...l,p,w:PARTES[p][1]*.7,h:PARTES[p][2]*.6}));for(const k of['lado','capo','teto','tras'])delete d[k]}return d}
function um(c,l,cel,x){const[,W,H]=PARTES[l.p],px=1024/W,py=512/H;c.save();c.beginPath();c.rect(cel%2*1024,(cel>>1)*512,1024,512);c.clip();
 c.translate(cel%2*1024+x/100*1024,(cel>>1)*512+(1-l.y/100)*512);c.scale(px,py);c.rotate(l.r*Math.PI/180);if(l.inv)c.scale(-1,1);
 c.fillStyle=l.a;c.strokeStyle=l.b;c.lineJoin='round';
 if(l.d==='Texto'){c.scale(l.w/1000,l.h/200);c.font='italic 900 180px sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=14;c.strokeText(l.txt,0,0,1000);c.fillText(l.txt,0,0,1000)}
 else if(DES[l.d]){const L=Math.max(60,256*l.w/l.h);c.scale(l.w/L,l.h/256);c.translate(-L/2,-128);c.lineWidth=7;DES[l.d](c,L)}
 c.restore()}
function pinta(cv){const c=cv.getContext('2d'),d=dados();c.clearRect(0,0,cv.width,cv.height);
 for(const l of d.lista){if(l.p==='ambos'){um(c,l,0,l.x);um(c,l,1,100-l.x)}else um(c,l,CEL[l.p],l.x)}
 if(d.faixa){c.font='italic bold 130px cursive';c.textAlign='center';c.textBaseline='middle';c.fillStyle=d.corFaixa;c.fillText(d.faixa,1536,1024+90,980)}}
function camadas(g){const cv=document.createElement('canvas');cv.width=2048;cv.height=1536;pinta(cv);const tx=new T.CanvasTexture(cv);g.tx=tx;
 const alvos=[];g.updateMatrixWorld(true);g.traverse(m=>{if(m.isMesh&&/^(lataria|capo|teto|dianteira|traseira|saia|kit|vidro)$/.test(m.userData.k))alvos.push(m)});
 const v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],n=new T.Vector3(),e=new T.Vector3(),lim=x=>Math.max(.002,Math.min(.998,x));
 for(const m of alvos){const ge=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(),pos=ge.attributes.position,uv=[],k=m.userData.k,cx=new T.Box3().setFromObject(m);
  for(let i=0;i<pos.count;i+=3){v.forEach((q,j)=>q.fromBufferAttribute(pos,i+j).applyMatrix4(m.matrixWorld));n.subVectors(v[2],v[1]).cross(e.subVectors(v[0],v[1]));
   const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z),mx=(v[0].x+v[1].x+v[2].x)/3,lado=az>=ax&&az>=ay;
   for(const q of v){let cel=-1,a=0,b=0;
    if(k==='vidro'){if(!lado&&mx>0){cel=5;a=.5-q.z/1.7;b=1-(cx.max.y-q.y)/(cx.max.y-cx.min.y||1)}}
    else if(lado){cel=n.z<0?1:0;a=(q.x+2.35)/4.7;if(n.z<0)a=1-a;b=(q.y-.15)/1.35}
    else if(k==='teto'){cel=3;a=(q.x+1.4)/1.9;b=q.z/1.8+.5}
    else if(mx>.4){cel=2;a=.5-q.z/2;b=(q.x-.6)/1.75}
    else if(mx<-.9){cel=4;a=q.z/2+.5;b=ax>ay?(q.y-.2)/1.3:(q.x+2.35)/1.3}
    if(cel<0)uv.push(.999,.001);else uv.push((cel%2+lim(a))/2,(2-(cel>>1)+lim(b))/3)}}
  ge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh(m,ge,'decal',0,0,0,{map:tx,vertexColors:false,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})}}
envelopar=camadas;
const muda=()=>{montar();save();ui()};
const ui0=ui;ui=function(){ui0();if(sec!=='carro'||aba!=='ade'||!$('c').querySelector('.st'))return;
 const c=$('c'),caixa=document.createElement('div');c.prepend(caixa);const d=dados(),linha=()=>el('div',caixa,null,null,'r');
 const guarda=()=>{S.dec=d},l=d.lista[sel=Math.max(0,Math.min(sel,d.lista.length-1))];
 let previa;
 // atualiza só a textura, sem remontar o carro
 const vivo=()=>{const t=carro.tx;if(t){pinta(t.image);t.needsUpdate=true}if(previa&&l){const g=previa.getContext('2d'),cel=CEL[l.p]??0;g.clearRect(0,0,320,160);if(t)g.drawImage(t.image,cel%2*1024,(cel>>1)*512,1024,512,0,0,320,160)}};
 const controle=(tipo,rot,v,fn,extra={})=>{const r=linha();el('b',r,rot);const i=el('input',r);Object.assign(i,{type:tipo,...extra});i.value=v;i.setAttribute('aria-label',rot);i.onkeydown=e=>e.stopPropagation();i.oninput=()=>{fn(tipo==='range'?+i.value:i.value);vivo()};i.onchange=()=>save();return i};
 const escolha=(rot,ops,v,fn)=>{const r=linha();el('b',r,rot);const s=el('select',r);for(const[k,n]of ops)el('option',s,n).value=k;s.value=v;s.onchange=()=>{fn(s.value);muda()}};
 el('h3',caixa,'Meus adesivos');const topo=linha();
 el('button',topo,'+ Novo',()=>{guarda();d.lista.push(item());sel=d.lista.length-1;muda()},'on');
 el('button',topo,'Apagar todos',()=>{delete S.dec;muda()});
 const nomes=linha();d.lista.forEach((q,i)=>el('button',nomes,(i+1)+'. '+q.d,()=>{sel=i;ui()},i===sel?'on':''));
 if(l){
  escolha('Desenho',[...Object.keys(DES),'Texto'].map(k=>[k,k]),l.d,v=>l.d=v);
  escolha('Local',Object.entries(PARTES).map(([k,x])=>[k,x[0]]),l.p,v=>l.p=v);
  if(l.d==='Texto')controle('text','Texto',l.txt,v=>l.txt=v,{maxLength:20});
  el('p',caixa,'Arraste no quadro para posicionar.');
  previa=el('canvas',caixa);previa.width=320;previa.height=160;previa.style.cssText='width:100%;touch-action:none;cursor:move;background:#8884;border-radius:8px';
  let sx,sy;const arrasta=e=>{const q=previa.getBoundingClientRect(),lim=v=>Math.round(Math.max(0,Math.min(100,v)));l.x=lim((e.clientX-q.left)/q.width*100);l.y=lim(100-(e.clientY-q.top)/q.height*100);sx.value=l.x;sy.value=l.y;vivo()};
  previa.onpointerdown=e=>{previa.setPointerCapture(e.pointerId);arrasta(e)};previa.onpointermove=e=>{if(e.buttons)arrasta(e)};previa.onpointerup=()=>save();
  sx=controle('range','Horizontal',l.x,v=>l.x=v,{min:0,max:100});sy=controle('range','Vertical',l.y,v=>l.y=v,{min:0,max:100});
  controle('range','Largura',l.w,v=>l.w=v,{min:.1,max:4.7,step:.05});controle('range','Altura',l.h,v=>l.h=v,{min:.05,max:1.8,step:.05});
  controle('range','Rotação',l.r,v=>l.r=v,{min:-180,max:180});
  controle('color','Cor',l.a,v=>l.a=v);controle('color','Borda',l.b,v=>l.b=v);
  const r=linha();el('button',r,'Inverter',()=>{l.inv=!l.inv;muda()});
  el('button',r,'Duplicar',()=>{d.lista.splice(++sel,0,{...l,x:Math.min(100,l.x+8)});muda()});
  el('button',r,'Trazer p/ frente',()=>{d.lista.push(...d.lista.splice(sel,1));sel=d.lista.length-1;muda()});
  el('button',r,'Apagar',()=>{d.lista.splice(sel,1);muda()})}
 el('h3',caixa,'Faixa no parabrisa');
 controle('text','Texto',d.faixa,v=>{guarda();d.faixa=v},{maxLength:22}).onchange=muda;
 controle('color','Cor',d.corFaixa,v=>{guarda();d.corFaixa=v});
 vivo()};
})();
