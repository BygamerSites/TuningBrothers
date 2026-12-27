// Adesivos por parte (3 camadas, cor de preenchimento e de borda), conjuntos e faixa no parabrisa
(()=>{
const PARTES={lado:['Lateral',3.4],capo:['Capô',1.15],teto:['Teto',1],tras:['Traseira',2]};
let parte='lado';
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
 'Xadrez':(c,W)=>{for(let x=0;x<W;x+=40)for(let y=0;y<4;y++)if((x/40+y)%2===0&&Math.random()<.25+x/W)poli(c,[[x,48+y*40],[x+40,48+y*40],[x+40,88+y*40],[x,88+y*40]])},
 'Estrelas':(c,W)=>{for(let i=0;i<9;i++){const x=(i+.5)*W/9,y=60+(i*83)%150,r=18+i*3;poli(c,[...Array(10)].map((_,k)=>{const a=k*.628-1.57,q=k%2?r*.45:r;return[x+Math.cos(a)*q,y+Math.sin(a)*q]}))}},
 'Lâminas':(c,W)=>{for(let i=0;i<5;i++){const y=30+i*45;poli(c,[[W,y],[W*(.1+i*.12),y+35],[W,y+28]])}}};
const CONJ={'Fogo total':['Chamas','Chamas','Lâminas','Chamas','#ff6a00','#ffe14a'],'Sakura':['Flores','Flores','Flores','Flores','#ff5fa2','#ffffff'],'Tempestade':['Raios','Garras','Faixas','Raios','#1d9bf0','#ffffff'],'Corrida':['Faixas','Faixas','Faixas','Xadrez','#e01b24','#111111'],'Dragão':['Dragão','Garras','Ondas','Ondas','#111111','#e01b24'],'Maré':['Ondas','Estrelas','Lâminas','Ondas','#10b3a0','#0b2a4a']};
const vazio=()=>({lado:[],capo:[],teto:[],tras:[],faixa:'',corFaixa:'#ffffff'});
function atlas(){const cv=document.createElement('canvas');cv.width=1024;cv.height=1536;const C=cv.getContext('2d');
 Object.keys(PARTES).forEach((p,i)=>{for(const l of S.dec[p]){if(!l||!DES[l.d])continue;const t=document.createElement('canvas');t.width=PARTES[p][1]*256;t.height=256;const c=t.getContext('2d');c.fillStyle=l.a;c.strokeStyle=l.b;c.lineWidth=7;c.lineJoin='round';DES[l.d](c,t.width);C.drawImage(t,i%2*512,(i>>1)*512,512,512)}});
 if(S.dec.faixa){C.font='italic bold 90px cursive';C.textAlign='center';C.textBaseline='middle';C.fillStyle=S.dec.corFaixa;C.fillText(S.dec.faixa,256,1024+70,490)}
 return new T.CanvasTexture(cv)}
function camadas(g){const tx=atlas(),alvos=[];g.updateMatrixWorld(true);g.traverse(m=>{if(m.isMesh&&/^(lataria|capo|teto|dianteira|traseira|saia|kit|vidro)$/.test(m.userData.k))alvos.push(m)});
 const v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],n=new T.Vector3(),e=new T.Vector3(),lim=x=>Math.max(.002,Math.min(.998,x));
 for(const m of alvos){const ge=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(),pos=ge.attributes.position,uv=[],k=m.userData.k,cx=new T.Box3().setFromObject(m);
  for(let i=0;i<pos.count;i+=3){v.forEach((q,j)=>q.fromBufferAttribute(pos,i+j).applyMatrix4(m.matrixWorld));n.subVectors(v[2],v[1]).cross(e.subVectors(v[0],v[1]));
   const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z),mx=(v[0].x+v[1].x+v[2].x)/3,lado=az>=ax&&az>=ay;
   for(const q of v){let cel=-1,a=0,b=0;
    if(k==='vidro'){if(!lado&&mx>0){cel=4;a=.5-q.z/1.7;b=1-(cx.max.y-q.y)/(cx.max.y-cx.min.y||1)}}
    else if(lado){cel=0;a=(q.x+2.35)/4.7;if(n.z<0)a=1-a;b=(q.y-.15)/1.35}
    else if(k==='teto'){cel=2;a=(q.x+1.4)/1.9;b=q.z/1.8+.5}
    else if(mx>.4){cel=1;a=.5-q.z/2;b=(q.x-.6)/1.75}
    else if(mx<-.9){cel=3;a=q.z/2+.5;b=ax>ay?(q.y-.4)/.8:(q.x+2.35)/1.3}
    if(cel<0)uv.push(.999,.001);else uv.push((cel%2+lim(a))/2,(2-(cel>>1)+lim(b))/3)}}
  ge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh(m,ge,'decal',0,0,0,{map:tx,vertexColors:false,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})}}
const env0=envelopar;envelopar=g=>{if(S.ade)env0(g);if(S.dec)camadas(g)};
const muda=()=>{montar();save();ui()};
const ui0=ui;ui=function(){ui0();if(sec!=='carro'||aba!=='ade'||!$('c').querySelector('.st'))return;const c=$('c'),caixa=document.createElement('div');c.prepend(caixa);
 const linha=()=>el('div',caixa,null,null,'r'),cor=(p,v,fn,nome)=>{const i=el('input',p);i.type='color';i.value=v;i.title=nome;i.setAttribute('aria-label',nome);i.onchange=()=>{fn(i.value);muda()}};
 const d=S.dec||vazio();
 el('h3',caixa,'Conjuntos prontos');const r=linha();
 for(const[nome,x]of Object.entries(CONJ))el('button',r,nome,()=>{S.dec={...vazio(),faixa:d.faixa,corFaixa:d.corFaixa};Object.keys(PARTES).forEach((p,i)=>S.dec[p]=[{d:x[i],a:x[4],b:x[5]}]);muda()});
 el('button',r,'Limpar',()=>{delete S.dec;muda()});
 el('h3',caixa,'Por parte (até 3 camadas)');const rp=linha();
 for(const p in PARTES)el('button',rp,PARTES[p][0],()=>{parte=p;ui()},p===parte?'on':'');
 for(let i=0;i<3;i++){const l=d[parte][i],rl=linha(),grava=v=>{S.dec=S.dec||d;S.dec[parte][i]=v};el('b',rl,'Camada '+(i+1));
  const s=el('select',rl);for(const n of['Nenhum',...Object.keys(DES)])el('option',s,n).value=n;s.value=l?.d||'Nenhum';s.onchange=()=>{grava(s.value==='Nenhum'?null:{a:'#ff2e88',b:'#ffffff',...l,d:s.value});muda()};
  if(l){cor(rl,l.a,v=>l.a=v,'Preenchimento');cor(rl,l.b,v=>l.b=v,'Borda')}}
 el('h3',caixa,'Faixa no topo do parabrisa');const rf=linha(),t=el('input',rf);t.maxLength=22;t.value=d.faixa;t.placeholder='Seu patrocinador';t.onkeydown=e=>e.stopPropagation();t.onchange=()=>{S.dec=S.dec||d;S.dec.faixa=t.value;muda()};
 cor(rf,d.corFaixa,v=>{S.dec=S.dec||d;S.dec.corFaixa=v},'Cor da faixa');
 el('h3',caixa,'Adesivos clássicos')};
})();
