// Modo online: o aparelho que cria a sala é o servidor (conexão direta com PeerJS/WebRTC)
(()=>{
const PRE='garagemtuning1-',PUB=8;
const maxS=()=>sala?.cfg.modo==='tuning'?20:6;
let peer=null,host=false,conns={},conn=null,eu=null,sala=null,R_=null,carroKey=null,antes=null;
const d=document.createElement('div');d.id='on';d.hidden=true;document.body.appendChild(d);
document.head.insertAdjacentHTML('beforeend',`<style>#on{position:fixed;inset:0;z-index:8;overflow:auto;background:#0c0a1c;padding:16px}#on[hidden]{display:none}
#on>div{max-width:460px;margin:auto;display:flex;flex-direction:column;gap:8px}#on h2{font-size:44px;margin:0}#on button,#on select,#on input{font:inherit;font-size:20px;padding:8px 12px;color:#eef;background:#24204a;border:1px solid #45407a;border-radius:4px}
#on button.p{background:#ff2e88}#on button:disabled{opacity:.5}#on label{display:flex;justify-content:space-between;align-items:center;gap:8px}
.pod{display:flex;align-items:flex-end;justify-content:center;gap:6px;text-align:center}.pod div{width:31%;background:#24204a;border-top:5px solid #f6c514;padding:6px}
#assiste{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:4;font-size:20px;pointer-events:auto}</style>`);
const E=(tag,par,txt,fn,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(fn)e.onclick=fn;if(cls)e.className=cls;par.appendChild(e);return e};
function pagina(titulo){d.hidden=false;d.innerHTML='';const p=E('div',d);E('h2',p,titulo);return p}
const escolha=(p,rotulo,lista,valor,fn,off)=>{const l=E('label',p,rotulo),s=E('select',l);lista.forEach(([v,n])=>E('option',s,n).value=v);s.value=valor;s.disabled=!!off;s.onchange=()=>fn(s.value);return s};
const tempoTxt=s=>`${s/60|0}:${(s%60).toFixed(2).padStart(5,'0')}`;
const meuCarro=()=>{const c=JSON.parse(JSON.stringify(HISTORIA.H.carros[carroKey]));c.nome=S.nome;return c};
const eventoCarro=p=>escolha(p,'Seu carro',Object.keys(HISTORIA.H.carros).map(k=>[k,HISTORIA.nomeCarro(k)]),carroKey,v=>{carroKey=v;if(sala){eu.carro=meuCarro();eu.nomeCarro=HISTORIA.nomeCarro(v);manda({t:'carro',carro:eu.carro,nomeCarro:eu.nomeCarro})}});

function carregaPeer(){return window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function novoPeer(id){return new Promise((ok,no)=>{const p=new Peer(id,window.PEER_OPT||{});const t=setTimeout(()=>{p.destroy();no({type:'tempo'})},10000);
 p.on('open',()=>{clearTimeout(t);ok(p)});p.on('error',e=>{clearTimeout(t);if(!p.open){p.destroy();no(e)}})})}

function inicio(aviso){const p=pagina('Modo online');if(aviso)E('p',p,aviso);
 if(!Object.keys(HISTORIA.H.carros).length){E('p',p,'Só entra carro do modo história. Compre o seu primeiro carro lá e volte aqui.');E('button',p,'Voltar',fechar);return}
 if(!HISTORIA.H.carros[carroKey])carroKey=HISTORIA.H.at||Object.keys(HISTORIA.H.carros)[0];eventoCarro(p);
 E('button',p,'Criar sala pública',()=>criar(true),'p');E('button',p,'Criar sala privada',()=>criar(false),'p');
 E('button',p,'Ver salas públicas',listar);
 const i=E('input',p);i.placeholder='Código da sala';i.maxLength=6;i.setAttribute('aria-label','Código da sala');
 E('button',p,'Entrar com código',()=>{const c=i.value.trim().toUpperCase();if(c)entrar(c)});
 E('button',p,'Voltar',fechar)}
function espera(txt){const p=pagina('Modo online');E('p',p,txt);E('button',p,'Cancelar',()=>sair())}
const eu0=id=>({id,nome:S.nome||'Piloto',carro:meuCarro(),nomeCarro:HISTORIA.nomeCarro(carroKey)});

// ---------- host ----------
async function criar(publica){espera('Criando a sala…');try{await carregaPeer();let codigo;
  for(let i=0;i<PUB&&!peer;i++){codigo=publica?'PUB'+i:Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,'X');
   try{peer=await novoPeer(PRE+codigo)}catch(e){if(e.type!=='unavailable-id')throw e}}
  if(!peer)return sair('Todas as salas públicas estão ocupadas. Crie uma privada.');
  host=true;eu=eu0('h');sala={codigo,publica,jogadores:[eu],cfg:{modo:'corrida',pista:0,vari:0,voltas:3,meta:5000,limite:5,colisao:true,nitro:true},correndo:false};
  peer.on('connection',recebe);peer.on('disconnected',()=>{if(peer&&!peer.destroyed)peer.reconnect()});lobby()}catch(e){sair('Não deu para criar a sala. Confira a internet.')}}
function recebe(c){let id=null;
 c.on('data',m=>{if(!m||!sala)return;
  if(m.t==='info')return c.send({t:'info',nome:eu.nome,n:sala.jogadores.length,max:maxS(),correndo:sala.correndo});
  if(m.t==='entra'&&!id){if(sala.correndo||sala.jogadores.length>=maxS())return c.send({t:'nao',msg:sala.correndo?'A corrida já começou.':'Sala cheia.'});
   id=c.peer;conns[id]=c;sala.jogadores.push({id,nome:String(m.nome).slice(0,16),carro:m.carro,nomeCarro:String(m.nomeCarro)});c.send({t:'voce',id});return atualizaSala()}
  if(!id)return;
  if(m.t==='carro'){const j=sala.jogadores.find(j=>j.id===id);j.carro=m.carro;j.nomeCarro=String(m.nomeCarro);atualizaSala()}
  else if(m.t==='p'){m.id=id;todos(m,id);chegou(m)}
  else if(m.t==='fim'){m.id=id;terminou(m)}
  else if(m.t==='pronto')pronto(id);else if(m.t==='tun'||m.t==='voto'||m.t==='vaga'){m.id=id;recebeTun(m)}});
 c.on('close',()=>{if(!id||!sala)return;delete conns[id];sala.jogadores=sala.jogadores.filter(j=>j.id!==id);todos({t:'saiu',id});tira(id);if(R_){delete R_.res[id];confere()}if(tun){if(tun.l&&!tun.show)tun.l=tun.l.filter(j=>j.id!==id);delete tun.vagas[id];anda()}if(tun){if(tun.votos.h)recebeTun({t:'voto',id:'h',para:tun.votos.h});else if(tun.carros.h)recebeTun({t:'tun',id:'h',carro:tun.carros.h})}atualizaSala()})}
const todos=(m,menos)=>{for(const id in conns)if(id!==menos&&conns[id].open)conns[id].send(m)};
function atualizaSala(){todos({t:'sala',sala});if(!R_&&!palco&&!d.querySelector('.pod'))lobby()}
const manda=m=>{if(host){if(m.t==='carro')atualizaSala();else if(m.t==='pronto')pronto('h');else if(m.t==='p'){m.id='h';todos(m)}else if(m.t==='fim'){m.id='h';terminou(m)}}else if(conn?.open)conn.send(m)};

// ---------- entrar ----------
async function listar(){espera('Procurando salas…');try{await carregaPeer();const p0=await novoPeer();peer=p0;const achadas=[];
  peer.on('error',()=>{});
  for(let i=0;i<PUB;i++){const c=peer.connect(PRE+'PUB'+i);c.on('open',()=>c.send({t:'info'}));c.on('data',m=>{achadas.push({...m,codigo:'PUB'+i});c.close()})}
  setTimeout(()=>{if(peer!==p0)return;p0.destroy();peer=null;const p=pagina('Salas públicas');if(!achadas.length)E('p',p,'Nenhuma sala aberta agora.');
   achadas.forEach(s=>E('button',p,`Sala de ${s.nome}, ${s.n}/${s.max||6}${s.correndo?' (correndo)':''}`,()=>entrar(s.codigo)).disabled=s.correndo||s.n>=(s.max||6));
   E('button',p,'Atualizar',listar);E('button',p,'Voltar',()=>inicio())},5000)}catch(e){sair('Não deu para procurar salas. Confira a internet.')}}
async function entrar(codigo){espera('Entrando na sala…');try{await carregaPeer();peer=await novoPeer();host=false;const p0=peer;
  peer.on('error',()=>{if(peer===p0&&!sala)sair('Sala não encontrada.')});
  conn=peer.connect(PRE+codigo,{reliable:true});const t=setTimeout(()=>{if(peer===p0&&!sala)sair('A sala não respondeu.')},15000);
  conn.on('open',()=>{const j=eu0();conn.send({t:'entra',nome:j.nome,carro:j.carro,nomeCarro:j.nomeCarro});eu=j});
  conn.on('data',m=>{if(m.t==='nao')sair(m.msg);else if(m.t==='voce'){clearTimeout(t);eu.id=m.id}else if(m.t==='sala'){sala=m.sala;if(!R_&&!palco&&!d.querySelector('.pod'))lobby()}
   else if(m.t==='largar'){sala=m.sala;largar()}else if(m.t==='vagas'||m.t==='palco'||m.t==='lend')mostra(m);else if(m.t==='vence')vence(m.l);else if(m.t==='vai'){if(R_)R_.vai=true}else if(m.t==='p')chegou(m);else if(m.t==='saiu')tira(m.id);else if(m.t==='res')podio(m.lista)});
  conn.on('close',()=>sair('O dono da sala saiu.'))}catch(e){sair('Não deu para entrar. Confira a internet.')}}

function lobby(){const p=pagina('Sala de espera'),c=sala.cfg;
 E('p',p,sala.publica?'Sala pública':'Sala privada. Código: '+sala.codigo).style.fontSize='26px';
 E('b',p,`Jogadores ${sala.jogadores.length}/${maxS()}`);sala.jogadores.forEach(j=>E('div',p,`${j.nome}: ${j.nomeCarro}${j.id==='h'?' (dono)':''}`));
 eventoCarro(p);const muda=(k,v)=>{c[k]=v;atualizaSala()},off=!host,drift=c.modo==='drift';
 escolha(p,'Modalidade',[['corrida','Corrida'],['drift','Drift'],['futebol','Futebol'],['tuning','Disputa de tuning']],c.modo,v=>{c.pista=v==='drift'?3:v==='futebol'?4:0;c.vari=0;muda('modo',v)},off);
 if(c.modo==='tuning')escolha(p,'Tempo para editar',[1,3,5,10,15].map(n=>[n,n+' min']),c.edita||5,v=>muda('edita',+v),off);
 if(!drift&&(c.modo==='corrida'))escolha(p,'Mapa',[0,1,2,5].map(i=>[i,NOMES[i]]),c.pista,v=>{c.vari=0;muda('pista',+v)},off);
 if(c.modo==='corrida'||drift)escolha(p,'Traçado',VARS[c.pista].map((n,i)=>[i,n]),c.vari,v=>muda('vari',+v),off);
 if(drift)escolha(p,'Pontos para vencer',[1000,3000,5000,10000,20000].map(n=>[n,n]),c.meta,v=>muda('meta',+v),off);
 else if(c.modo==='corrida')escolha(p,'Voltas',[1,2,3,5,7,10].map(n=>[n,n]),c.voltas,v=>muda('voltas',+v),off);
 escolha(p,'Tempo máximo',[[2,'2 min'],[3,'3 min'],[5,'5 min'],[10,'10 min'],[20,'20 min']],c.limite,v=>muda('limite',+v),off);
 if(c.modo==='corrida')escolha(p,'Largada',[['derrapando','Chega derrapando'],['lancada','Já acelerando'],['simples','Sem cutscene']],c.saida||'derrapando',v=>muda('saida',v),off);
 escolha(p,'Nitro',[[1,'Ligado'],[0,'Desligado']],+c.nitro,v=>muda('nitro',v==='1'),off);
 escolha(p,'Colisão entre jogadores',[[1,'Ligada'],[0,'Desligada']],+c.colisao,v=>muda('colisao',v==='1'),off);
 if(!drift&&c.pista<2)E('p',p,'Nesta pista o pneu gasta. Pare no PIT para trocar.');
 if(host)E('button',p,sala.jogadores.length<2?'Esperando outro jogador…':sala.jogadores.length>maxS()?'Jogadores demais para este modo':'Iniciar',()=>{sala.correndo=true;sala.cfg.edita=sala.cfg.edita||5;todos({t:'largar',sala});largar()},'p').disabled=sala.jogadores.length<2||sala.jogadores.length>maxS();
 else E('p',p,'Esperando o dono iniciar…');
 E('button',p,'Sair da sala',()=>sair())}

// ---------- dano e destroços ----------
function pintaDano(g,dano,queimado){g?.traverse(m=>{if(!m.isMesh||!m.material.color)return;const u=m.userData;u.c0=u.c0||m.material.color.clone();u.r0=u.r0||m.rotation.clone();
 m.material.color.copy(u.c0).multiplyScalar(queimado?.22:1-dano*.005);m.rotation.copy(u.r0);if(dano>35&&/dianteira|capo|aerofolio/.test(u.k)){m.rotation.z+=.06*dano/50;m.rotation.x+=.08*dano/50}m.visible=!(dano>70&&/dianteira|saia/.test(u.k))})}
const CORES=[0xff3b00,0xff8a00,0xffd21e],al=()=>Math.random()-.5;
function destroco(g,m){const caminhao_=caminhao.clone(),gente_=bombeiros.map(b=>b.clone());caminhao_.visible=false;gente_.forEach(b=>b.visible=false);mapa.add(caminhao_,...gente_);
 pintaDano(g,100,true);
 if(m.tipo==='pneu')g?.traverse(w=>{if(!w.userData.roda)return;const p=w.position;w.position.set(p.x*1.5,.2,p.z*1.9);w.rotation.set(Math.PI/2,0,0)});
 for(let i=0;i<50;i++)faisca(m.x,m.y+1,m.z,i%4?CORES[i%3]:0x222222,.2+Math.random()*.4,al()*18,4+Math.random()*10,al()*18,1);
 return{...m,t0:performance.now(),caminhao_,gente_}}
function removeDestroco(d){if(d)mapa.remove(d.caminhao_,...d.gente_)}
// onde o carro destruído fica: quem caiu no cânion fica capotado
const deita=(g,carroceria,m)=>{const caiu=m.tipo==='caiu';g.position.set(m.x,m.y+(caiu?1.6:.14),m.z);carroceria?.rotation.set(caiu?Math.PI:0,m.a,0,'YZX')};
function anima(d){const t=(performance.now()-d.t0)/1000,{x,y,z,a}=d,fx=Math.cos(a),fz=-Math.sin(a),forca=t<4?1:Math.max(0,1-(t-4)/3);
 for(let i=0;i<4*forca;i++)faisca(x+al()*3,y+.9+al(),z+al()*1.6,CORES[i%3],.25+Math.random()*.4*forca,al()*2,12,al()*2,.45);
 if(Math.random()<(t<7?.3:.05))faisca(x+al()*2,y+2,z+al()*2,0x333338,.7,al()*2,16,al()*2,1.2);
 const chega=Math.min(1,t/2.5),dist=11+40*(1-chega)*(1-chega);d.caminhao_.visible=true;d.caminhao_.position.set(x-fx*dist,chao(x-fx*dist,z-fz*dist),z-fz*dist);d.caminhao_.rotation.y=a;
 if(t>2.5)d.gente_.forEach((b,i)=>{const l=i?1:-1,k=Math.min(1,(t-2.5)/.8),bx_=x-fx*(9-k*4)-fz*l*3.5,bz=z-fz*(9-k*4)+fx*l*3.5,h=Math.atan2(-(z-bz),x-bx_),g=chao(bx_,bz);b.visible=true;b.position.set(bx_,g,bz);b.rotation.y=h;
  if(t>3.3&&t<7&&Math.random()<.7)faisca(bx_+Math.cos(h),g+1.3,bz-Math.sin(h),Math.random()<.7?0x4fb8ff:0xdff4ff,.18,Math.cos(h)*11+al()*2,6+al()*2,-Math.sin(h)*11+al()*2,.45)})}
const riscos=()=>carro.children.filter(m=>m.userData.risco);
function poeRiscos(g,lista){if(!g)return;g.children.filter(m=>m.userData.risco).forEach(m=>g.remove(m));
 for(const[x,y,z,rz,w]of lista.slice(0,24)){const m=obj(new T.BoxGeometry(+w||.5,.025,.02),new T.MeshBasicMaterial({color:0xd8d8d8}),+x,+y,+z,g);m.rotation.z=+rz;m.userData.risco=1}}

// ---------- corrida ----------
// o host só solta o semáforo quando todos carregaram a corrida (ou depois de 25 s)
function pronto(id){if(R_&&id)R_.prontos[id]=1;solta()}
function solta(forca){if(!host||!R_||R_.vai||!sala)return;if(forca||sala.jogadores.every(j=>R_.prontos[j.id])){R_.vai=true;todos({t:'vai'})}}
function modelo(cfg){const s0=S,c0=carro,ceu=$('v').style.background;S=JSON.parse(JSON.stringify(cfg));carro=null;montar();const g=carro;sc.remove(g);S=s0;carro=c0;recolor();$('v').style.background=ceu;return g}
function esconde(on){for(const b of menuP.querySelectorAll('button'))if(/Reiniciar|Trocar mapa|Voltar à garagem/.test(b.textContent))b.style.display=on?'none':'';sairB.style.display=on?'':'none'}
function largar(){fimPalco();const c=sala.cfg;if(c.modo==='tuning')return oficina();d.hidden=true;tela(0);
 antes={S,atual,hist:window.HIST};window.HIST={grava(){}};S=meuCarro();S.var=c.vari;S.noite=false;atual=c.pista;montado='';montar();
 R_={cfg:c,outros:{},res:{},prontos:{},ordem:{},criado:performance.now(),fim:false,inicio:0,envio:0,ver:0};window.ON=API;API.saida=()=>c.saida;modo(true);esconde(true);
 const fut=c.modo==='futebol',P=fut?[{x:0,z:0},{x:1,z:0}]:pista.P,a=Math.atan2(-(P[1].z-P[0].z),P[1].x-P[0].x),vaga=Math.max(0,sala.jogadores.findIndex(j=>j.id===eu.id)),lado=(vaga-(sala.jogadores.length-1)/2)*2.8;
 if(fut)poeCarro(vaga%2?35:-35,((vaga>>1)-1)*9,vaga%2?Math.PI:0);else poeCarro(P[0].x+Math.sin(a)*lado,P[0].z+Math.cos(a)*lado,a);
 for(const j of sala.jogadores)if(j.id!==eu.id){const g=new T.Group();try{g.add(modelo(j.carro))}catch(e){}
  const tag=document.createElement('canvas');tag.width=256;tag.height=64;const x=tag.getContext('2d');x.font='bold 36px sans-serif';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=6;x.strokeText(j.nome,128,44);x.fillText(j.nome,128,44);
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(tag),transparent:true,depthWrite:false}));s.scale.set(5,1.25,1);s.position.y=3;g.add(s);g.visible=false;mapa.add(g);
  R_.outros[j.id]={g,nome:j.nome,carro:j.carro,x:0,y:0,z:0,a:0,pr:0}}
 if(host)R_.relogio=setInterval(()=>{if(performance.now()-R_.criado>25000)solta(true);else solta();if(R_.inicio&&performance.now()-R_.inicio>c.limite*60000+1000)fecha();else if(!R_.inicio&&tempo>=0)R_.inicio=performance.now()},500)}
function chegou(m){const o=R_?.outros[m.id];if(!o)return;
 if(m.bola&&!host)[golX,golZ,golVX,golVZ,gols[0],gols[1]]=m.bola.map(Number);
 const ag=performance.now();if(o.tx!=null&&ag>o.quando)o.vv=Math.hypot(m.x-o.tx,m.z-o.tz)/(ag-o.quando)*1000;o.quando=ag;Object.assign(o,{tx:+m.x,ty:+m.y,tz:+m.z,ta:+m.a,pr:+m.pr,acabou:m.acabou});if(!o.g.visible){o.x=o.tx;o.y=o.ty;o.z=o.tz;o.a=o.ta;o.g.visible=true}
 const c=o.g.children.find(f=>!f.isSprite);if(o.des)return;
 if(m.rs)poeRiscos(c?.children[0],m.rs);
 if(+m.dn!==(o.dn||0)){o.dn=+m.dn||0;pintaDano(c,o.dn)}
 if(m.mo){o.des=destroco(c,m.mo);deita(o.g,c,o.des)}}
function tira(id){const o=R_?.outros[id];if(o){mapa.remove(o.g);removeDestroco(o.des);delete R_.outros[id]}}
function acaba(morte){const r=R_;if(!r||r.fim)return;r.fim=true;
 const res={t:'fim',tempo:morte||!r.inicio?null:(performance.now()-r.inicio)/1000,pr:progresso(),explodiu:morte};
 if(morte){r.morto={tipo:morte,x:px,y:morte==='caiu'?chao(px,pz):cy,z:pz,a:ang};queda=0;vel=vx=vz=0;r.des=destroco(carro,r.morto);deita(carro,carro,r.morto);r.envio=0}
 else carro.visible=false;
 manda(res);
 if(R_===r){r.botao=E('button',$('d'),'',()=>r.ver++);r.botao.id='assiste';r.botao.hidden=true}}
const progresso=()=>R_.cfg.modo==='drift'?pontos|0:prog|0;
function terminou(m){if(!R_)return;R_.res[m.id]=m;if(m.explodiu)R_.mortoAte=performance.now()+8000;confere()}
function confere(){const r=R_;if(host&&r&&sala.jogadores.every(j=>r.res[j.id]))setTimeout(()=>{if(R_===r&&sala)fecha()},Math.max(0,(r.mortoAte||0)-performance.now()))}
function fecha(){const lista=sala.jogadores.map(j=>{const r=R_.res[j.id]||{},o=R_.outros[j.id];return{id:j.id,nome:j.nome,carro:j.nomeCarro,tempo:r.tempo??null,pr:r.pr??(j.id==='h'?progresso():o?.pr||0),explodiu:r.explodiu||false}})
  .sort((a,b)=>(a.tempo??1e9)-(b.tempo??1e9)||b.pr-a.pr);
 sala.correndo=false;todos({t:'res',lista});podio(lista);todos({t:'sala',sala})}
function volta(){if(!R_)return;clearInterval(R_.relogio);Object.keys(R_.outros).forEach(tira);removeDestroco(R_.des);R_.botao?.remove();R_=null;window.ON=null;esconde(false);carro.visible=true;window.HIST=antes.hist;modo(false);
 S=antes.S;atual=antes.atual;montado='';montar();ui();tela(2)}
// cena do pódio: os 3 primeiros comemorando ao lado dos carros
let palco=null;
function fimPalco(){if(!palco)return;cancelAnimationFrame(palco.quadro);palco.botao.remove();palco=null;$('m').style.display=''}
function cutscene(lista,depois){fimPalco();d.hidden=true;$('m').style.display='none';
 const cena_=new T.Scene();cena_.background=new T.Color(0x14102e);cena_.add(new T.HemisphereLight(0xbfd4ff,0x403040,.9));
 const luz_=new T.DirectionalLight(0xfff0d0,.8);luz_.position.set(3,8,10);cena_.add(luz_);
 const bloco=(w,h,l,cor,x,y,z,pai=cena_)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshLambertMaterial({color:cor}));m.position.set(x,y,z);pai.add(m);return m};
 bloco(60,.2,30,0x2b2b33,0,-.1,0);
 const pilotos=lista.slice(0,3).map((r,i)=>{const x=[0,-5,5][i],h=[2.4,1.7,1.1][i],cor=[0xf6c514,0xc9d1d9,0xc9744e][i];
  bloco(3.6,h,3,0x3a3566,x,h/2,0);bloco(3.6,.2,3,cor,x,h,0);
  const tela_=document.createElement('canvas');tela_.width=512;tela_.height=128;const g=tela_.getContext('2d');g.font='bold 56px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=8;g.strokeText(`${i+1}º ${r.nome}`,256,80);g.fillText(`${i+1}º ${r.nome}`,256,80);
  const nome=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(tela_),transparent:true}));nome.scale.set(4.4,1.1,1);nome.position.set(x,h+3.6,0);cena_.add(nome);
  const piloto=new T.Group();piloto.position.set(x,h+.1,.3);cena_.add(piloto);const roupa=[0xff2e88,0x1d9bf0,0x3ecb1e][i];
  for(const l of[-.25,.25])bloco(.32,.8,.35,0x222233,l,.4,0,piloto);bloco(.9,.9,.5,roupa,0,1.25,0,piloto);bloco(.6,.6,.6,0xf1c49b,0,2.02,0,piloto);bloco(.66,.22,.66,roupa,0,2.38,0,piloto);
  const bracos=[-1,1].map(l=>{const b=new T.Group();b.position.set(l*.6,1.6,0);piloto.add(b);bloco(.24,.9,.28,roupa,0,.4,0,b);return b});
  if(!i){bloco(.5,.5,.5,0xf6c514,.45,1.15,0,bracos[0]);bloco(.18,.2,.18,0xf6c514,.45,.8,0,bracos[0])}
  const j=r.cfg||sala?.jogadores.find(j=>j.id===r.id)?.carro;if(j||r.g)try{const c=r.g?r.g.clone():modelo(j);c.visible=true;c.position.set(x,.14,4);c.rotation.y=-.5;cena_.add(c)}catch(e){}
  return{piloto,bracos,h,i}});
 const confete=Array.from({length:160},(_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(.18,.3),new T.MeshBasicMaterial({color:[0xff2e88,0xf6c514,0x1d9bf0,0x3ecb1e,0xffffff][i%5],side:T.DoubleSide}));m.position.set((Math.random()-.5)*18,Math.random()*10,(Math.random()-.5)*7);cena_.add(m);return m});
 const camera=new T.PerspectiveCamera(45,1,.1,100),t0=performance.now();let antes_=t0;
 const acaba_=()=>{fimPalco();d.hidden=false;depois()};
 const botao=E('button',document.body,'Pular ▶',acaba_);botao.style.cssText='position:fixed;left:16px;bottom:16px;z-index:9;font:bold 20px sans-serif;padding:10px 18px;color:#fff;background:#ff2e88;border:0;border-radius:6px';
 palco={botao};
 const passo=()=>{const agora=performance.now(),t=(agora-t0)/1000,dt=Math.min(.05,(agora-antes_)/1000);antes_=agora;
  for(const p of pilotos){p.piloto.position.y=p.h+.1+Math.abs(Math.sin(t*5+p.i*1.7))*[.6,.35,.25][p.i];p.bracos.forEach((b,k)=>b.rotation.z=(k?-1:1)*(.45+Math.sin(t*8+p.i)*.3))}
  confete.forEach((m,i)=>{m.position.y-=dt*(1.5+i%4*.4);m.rotation.x+=dt*3;m.rotation.y+=dt*2;if(m.position.y<0)m.position.y=10});
  const el=R.domElement,asp=el.clientWidth/el.clientHeight||1.6,k=Math.min(1,t/5),dist=(20-6*k)*Math.max(1,1.5/asp);
  camera.aspect=asp;camera.updateProjectionMatrix();camera.position.set(Math.sin(t*.35)*5*(1-k*.5),4.6,dist);camera.lookAt(0,2.6,0);
  R.render(cena_,camera);if(t>10)return acaba_();palco.quadro=requestAnimationFrame(passo)};
 palco.quadro=requestAnimationFrame(passo)}

function podio(lista){volta();cutscene(lista,()=>resultado(lista))}
function resultado(lista){const p=pagina('Resultado'),pod=E('div',p,null,null,'pod');
 [1,0,2].forEach(i=>{const r=lista[i];if(!r)return;const b=E('div',pod,`${i+1}º ${r.nome}`);b.style.height=[130,100,80][i]+'px'});
 lista.forEach((r,i)=>E('div',p,`${i+1}º ${r.nome} (${r.carro}): ${r.tempo!=null?tempoTxt(r.tempo):r.explodiu==='pneu'?'pneus estourados':r.explodiu==='caiu'?'caiu no cânion':r.explodiu?'carro explodiu':'não terminou'}`));
 E('button',p,'Voltar para a sala',lobby,'p');E('button',p,'Sair da sala',()=>sair())}

// pódio das corridas contra bots: os três primeiros, depois a tela final
const final0=telaFinal;telaFinal=function(ok,msg){final0(ok,msg);const lugar=parseInt(msg),fora=/Desclass/.test(msg);
 if(window.ON||atual>2||!(fora||/º lugar/.test(msg)))return;
 const lista=window.botsPodio(),eu_={nome:S.nome||'Você',cfg:S};lista.splice(fora?lista.length:lugar-1,0,eu_);
 $('d').hidden=true;cutscene(lista,()=>{d.hidden=true;$('d').hidden=false})};

// ---------- disputa de tuning ----------
let tun=null;
function oficina(){d.hidden=true;tela(0);tun={antes:S,carros:{},votos:{},vagas:{},hist:window.HIST};window.HIST=null;$('t').style.display='none';
 S=Object.assign(JSON.parse(JSON.stringify(S)),{marca:0,nivel:0,ade:0,aero:0,kit:0,f1:false});delete S.dec;montar();$('livre').onclick();
 const barra=E('button',document.body,'',()=>entrega());barra.style.cssText='position:fixed;left:8px;bottom:8px;z-index:9;font:bold 18px sans-serif;padding:8px 16px;background:#ff2e88;color:#fff;border:0;border-radius:6px';
 const fim_=performance.now()+sala.cfg.edita*60000;tun.barra=barra;
 tun.rel=setInterval(()=>{const s=Math.max(0,Math.ceil((fim_-performance.now())/1000));barra.textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}  Terminei`;if(!s)entrega()},250)}
function encerra(){if(!tun||!tun.barra)return;clearInterval(tun.rel);tun.barra.remove();tun.barra=null;const c=JSON.parse(JSON.stringify(S));S=tun.antes;window.HIST=tun.hist;$('t').style.display='';save();montar();tela(2);return c}
function entrega(){const c=encerra();if(!c)return;espera('Esperando os outros terminarem…');envia({t:'tun',carro:c})}
const NOTAS=[[-1,'Bad'],[0,'Meh'],[1,'Good'],[3,'★ Legendary']];
const envia=m=>host?recebeTun({...m,id:'h'}):conn.send(m);
const difunde=m=>{todos(m);mostra(m)};
function recebeTun(m){if(!tun||!host)return;
 if(m.t==='tun')tun.carros[m.id]=m.carro;
 else if(m.t==='vaga'){const v=+m.v;if(tun.l&&!tun.show&&v>=0&&v<20&&!Object.values(tun.vagas).includes(v)){tun.vagas[m.id]=v;difunde({t:'vagas',l:tun.l,vagas:tun.vagas})}}
 else if(m.t==='voto'){const j=tun.l?.[tun.i];if(!j||m.i!==tun.i||m.id===j.id||!NOTAS.some(n=>n[0]===m.n))return;const k=m.id+'>'+j.id;if(k in tun.votos)return;tun.votos[k]=m.n;
  if(m.n===3)difunde({t:'lend',quem:sala.jogadores.find(q=>q.id===m.id)?.nome,dono:j.nome})}
 anda()}
// o host decide quando passar de fase
function anda(){if(!tun||!host)return;const ids=sala.jogadores.map(j=>j.id),agora=performance.now();
 if(!tun.l){if(!ids.every(i=>tun.carros[i]))return;tun.l=sala.jogadores.map(j=>({id:j.id,nome:j.nome,cfg:tun.carros[j.id]}));tun.desde=agora;tun.host=setInterval(anda,500);return difunde({t:'vagas',l:tun.l,vagas:tun.vagas})}
 if(!tun.show){if(!ids.every(i=>i in tun.vagas)&&agora-tun.desde<30000)return;
  for(const j of tun.l)if(!(j.id in tun.vagas))tun.vagas[j.id]=[...Array(20).keys()].find(v=>!Object.values(tun.vagas).includes(v));
  tun.show=true;tun.i=0;tun.desde=agora;return difunde({t:'palco',i:0,l:tun.l,vagas:tun.vagas})}
 const j=tun.l[tun.i],todosVotaram=ids.every(i=>i===j.id||i+'>'+j.id in tun.votos),t=agora-tun.desde;
 if(!(todosVotaram&&t>8000)&&t<20000)return;
 if(++tun.i<tun.l.length){tun.desde=agora;return difunde({t:'palco',i:tun.i,l:tun.l,vagas:tun.vagas})}
 const l=tun.l.map(x=>{const v=Object.entries(tun.votos).filter(([k])=>k.endsWith('>'+x.id)).map(e=>e[1]);return{...x,pontos:v.reduce((a,b)=>a+b,0),notas:NOTAS.map(([n,r])=>`${r}: ${v.filter(q=>q===n).length}`).join(', ')}}).sort((a,b)=>b.pontos-a.pontos);
 clearInterval(tun.host);sala.correndo=false;todos({t:'vence',l});todos({t:'sala',sala});vence(l)}
function mostra(m){if(m.t==='vagas')estaciona(m);else if(m.t==='palco')apresenta(m);else if(m.t==='lend')festejo(m)}
function estaciona(m){encerra();const p=pagina('Escolha sua vaga'),g=E('div',p);g.style.cssText='display:grid;grid-template-columns:repeat(5,1fr);gap:6px';
 for(let v=0;v<20;v++){const dono=Object.keys(m.vagas).find(i=>m.vagas[i]===v),n=m.l.find(j=>j.id===dono)?.nome;E('button',g,n||'P'+(v+1),()=>envia({t:'vaga',v}),dono===eu.id?'p':'').disabled=!!dono&&dono!==eu.id}
 E('p',p,'30 segundos; quem não escolher recebe uma vaga livre.')}
const lugar=v=>[(v%5-2)*6,.14,((v/5|0)-1.5)*8];
// ---------- apresentação no ritmo da música ----------
let show=null;
function batida(){const a=show.som,t=a.currentTime,n=show.n++,o=a.createOscillator(),g=a.createGain(),mudo=[...menuP.querySelectorAll('button')].some(b=>b.textContent==='Som: desligado');
 if(mudo)return;o.frequency.setValueAtTime(n%2?330:150,t);o.frequency.exponentialRampToValueAtTime(40,t+.18);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(a.destination);o.start();o.stop(t+.23);
 const b=a.createOscillator(),gb=a.createGain();b.type='sawtooth';b.frequency.value=[55,55,65,49][(n/4|0)%4];gb.gain.setValueAtTime(.12,t+.22);gb.gain.exponentialRampToValueAtTime(.001,t+.45);b.connect(gb).connect(a.destination);b.start(t+.22);b.stop(t+.46)}
function fimShow(){if(!show)return;cancelAnimationFrame(show.quadro);show.ui.remove();show.som.close();show=null;$('m').style.display=''}
function abreShow(m){fimPalco();d.hidden=true;$('m').style.display='none';window.musicaMenu?.pause();window.musicaCorrida?.pause();
 const cena_=new T.Scene();cena_.background=new T.Color(0x0c0a1c);cena_.add(new T.HemisphereLight(0xbfd4ff,0x302030,.8));const luz_=new T.DirectionalLight(0xffffff,.7);luz_.position.set(4,9,6);cena_.add(luz_);
 const bloco=(w,l,cor,x,y,z)=>{const q=new T.Mesh(new T.BoxGeometry(w,.02,l),new T.MeshLambertMaterial({color:cor}));q.position.set(x,y,z);cena_.add(q)};
 bloco(60,50,0x26262e,0,-.02,0);for(let v=0;v<20;v++){const[x,,z]=lugar(v);for(const dx of[-2.8,2.8])bloco(.12,6,0xf0f0e8,x+dx,0,z)}
 for(const j of m.l)try{const c=modelo(j.cfg);c.position.set(...lugar(m.vagas[j.id]));c.rotation.y=-Math.PI/2;cena_.add(c)}catch(e){}
 const ui_=E('div',document.body);ui_.style.cssText='position:fixed;inset:0;z-index:9;pointer-events:none;color:#fff;font:bold 22px sans-serif;text-align:center;text-shadow:0 2px 6px #000';
 const titulo=E('div',ui_),aviso_=E('div',ui_),barra=E('div',ui_);titulo.style.padding='14px';aviso_.style.cssText='font-size:32px;color:#ffd21e';barra.style.cssText='position:absolute;bottom:18px;left:0;right:0;display:flex;gap:8px;justify-content:center;flex-wrap:wrap';
 const confete=Array.from({length:120},(_,i)=>{const q=new T.Mesh(new T.PlaneGeometry(.16,.28),new T.MeshBasicMaterial({color:i%3?0xffd21e:0xffffff,side:T.DoubleSide}));q.visible=false;cena_.add(q);return q});
 show={cena_,ui:ui_,titulo,aviso_,barra,confete,som:new(window.AudioContext||window.webkitAudioContext)(),n:0,batidas:-1,festa:0,alvo:[0,0,0],t0:performance.now()};show.som.resume();
 const camera=new T.PerspectiveCamera(45,1,.1,200),BPM=128,passo=()=>{const h=show;if(!h)return;const agora=performance.now(),t=(agora-h.t0)/1000,bt_=t*BPM/60,n=bt_|0,f=bt_-n;
  if(n!==h.batidas){h.batidas=n;batida()}
  // corta a câmera a cada 4 batidas e dá um "soco" de zoom em cada uma
  const[x,,z]=h.alvo,c=(n>>2)%5,p=(bt_%4)/4,[cx,cy_,cz,ly]=[[6-p*3,.6,6,.7],[-7,2+p,2-p*4,.6],[p*4-2,6-p,5,0],[2.6,.5+p*.3,3.6+p,.5],[Math.cos(p*2)*8,3,Math.sin(p*2)*8,.7]][c];
  const el=R.domElement;camera.aspect=el.clientWidth/el.clientHeight||1.6;camera.fov=45-6*Math.pow(1-f,3)+(camera.aspect<1?18:0);camera.updateProjectionMatrix();camera.position.set(x+cx,cy_,z+cz);camera.lookAt(x,ly,z);
  h.cena_.background.setHSL(((n>>2)*.17)%1,.5,.06+.08*(1-f));
  const festa=agora<h.festa;h.confete.forEach((q,i)=>{q.visible=festa;if(!festa)return;q.position.set(x+Math.sin(i*7.3)*5,6-((t*3+i*.37)%6),z+Math.cos(i*3.1)*4);q.rotation.set(t*4+i,t*3,0)});if(!festa)h.aviso_.textContent='';
  R.render(h.cena_,camera);h.quadro=requestAnimationFrame(passo)};
 show.quadro=requestAnimationFrame(passo)}
function apresenta(m){if(!show)abreShow(m);const j=m.l[m.i],h=show;h.alvo=lugar(m.vagas[j.id]);h.t0=performance.now();h.batidas=-1;h.festa=0;
 h.titulo.textContent=`Carro de ${j.nome} (${m.i+1}/${m.l.length})`;h.barra.innerHTML='';
 if(j.id===eu.id)return void E('div',h.barra,'Seu carro: os outros estão votando');
 for(const[n,r]of NOTAS){const b=E('button',h.barra,`${r} (${n>0?'+':''}${n})`,()=>{envia({t:'voto',i:m.i,n});h.barra.textContent='Voto enviado'});b.style.cssText=`pointer-events:auto;font:bold 20px sans-serif;padding:12px 18px;border:0;border-radius:8px;color:#fff;background:${['#c0262d','#5a5a70','#1f9d4c','#c99400'][NOTAS.findIndex(q=>q[0]===n)]}`}}
function festejo(m){if(!show)return;show.festa=performance.now()+4000;show.aviso_.textContent=`★ LEGENDARY! ${m.quem} deu para o carro de ${m.dono} ★`}
function vence(l){fimShow();tun=null;cutscene(l,()=>{const p=pagina('Pontuação');l.forEach((j,i)=>E('div',p,`${i+1}º ${j.nome}: ${j.pontos} ponto(s). ${j.notas}`));E('button',p,'Voltar para a sala',lobby,'p');E('button',p,'Sair da sala',()=>sair())})}

const API={
 nitro:()=>!!R_?.cfg.nitro,
 outros:()=>R_?Object.values(R_.outros).filter(o=>o.g.visible):[],
 painel(){const r=R_;if(!r)return null;const c=r.cfg,drift=c.modo==='drift',eu_={nome:eu.nome,pr:progresso(),eu:1,id:eu.id,acabou:r.fim,des:r.morto};
  const l=[eu_,...Object.entries(r.outros).map(([id,o])=>({nome:o.nome,pr:o.pr||0,id,acabou:o.acabou,des:o.des}))];
  for(const j of l)if(j.acabou&&!j.des&&!r.ordem[j.id])r.ordem[j.id]=Object.keys(r.ordem).length+1;
  l.sort((a,b)=>(r.ordem[a.id]||99)-(r.ordem[b.id]||99)||b.pr-a.pr);
  const resta=r.inicio?Math.max(0,c.limite*60-(performance.now()-r.inicio)/1000):c.limite*60;
  return{topo:(drift?`${pontos|0} / ${c.meta} pts`:pista.ab?'Corrida':`Volta ${Math.min(c.voltas,Math.max(1,Math.floor(prog/pista.N)+1))}/${c.voltas}`)+'  '+tempoTxt(resta).split('.')[0],
   linhas:l.map((j,i)=>({eu:j.eu,txt:`${i+1}º ${j.nome}${j.des?' 💥':drift?' '+j.pr:''}`}))}},
 quadro(){const r=R_;if(!r)return;const c=r.cfg,agora=performance.now(),N=pista?.N||1;
  if(!r.avisou){r.avisou=1;manda({t:'pronto'})}
  if(!r.vai)tempo=-6;
  transito.forEach(q=>q.g.visible=false);
  if(tempo>=0&&!r.inicio)r.inicio=agora;
  for(const o of Object.values(r.outros)){if(!o.g.visible)continue;const k=.25;o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;o.z+=(o.tz-o.z)*k;o.a+=Math.atan2(Math.sin(o.ta-o.a),Math.cos(o.ta-o.a))*k;
   if(o.des){anima(o.des);o.x=o.des.x;o.y=o.des.y;o.z=o.des.z}else{o.g.position.set(o.x,o.y,o.z);o.g.children[0].rotation.y=o.a;
    if(o.dn>35&&Math.random()<o.dn/250)faisca(o.x+Math.cos(o.a)*1.5,o.y+1.3,o.z-Math.sin(o.a)*1.5,o.dn>70?0x222222:0x999999,.35,al(),12,al(),.7)}
   if(c.colisao&&!r.fim&&(!o.acabou||o.des)&&Math.abs(o.y-cy)<1.8){const dx=px-o.x,dz=pz-o.z,dist=Math.hypot(dx,dz);if(dist<2.8&&dist>0){px+=dx/dist*(2.8-dist)*.6;pz+=dz/dist*(2.8-dist)*.6;vel*=.97}}}
  if(c.modo==='futebol'){transito.forEach(q=>q.x=1e5);
   if(host&&tempo>0){for(const o of Object.values(r.outros)){const dx=golX-o.x,dz=golZ-o.z,q=Math.hypot(dx,dz);if(q<4.6&&q>0){const f=Math.min(40,(o.vv||0)*1.25+6);golVX=dx/q*f;golVZ=dz/q*f}}
    if(Math.max(...gols)>=3||r.inicio&&agora-r.inicio>c.limite*60000){const g=gols[0]>=gols[1]?0:1,l=sala.jogadores.map((j,i)=>({id:j.id,nome:j.nome,carro:`time ${i%2+1}, ${gols[0]} x ${gols[1]}`,tempo:null,pr:i%2===g?1:0,explodiu:false})).sort((a,b)=>b.pr-a.pr);sala.correndo=false;todos({t:'res',lista:l});todos({t:'sala',sala});return podio(l)}}}
  if(c.modo!=='futebol'&&!r.fim&&tempo>0&&(c.modo==='drift'?pontos>=c.meta:prog>=(pista.ab?N-6:N*c.voltas)))acaba(false);
  if(R_!==r)return;
  if(agora-r.envio>66){r.envio=agora;const m={t:'p',x:px,y:cy,z:pz,a:ang,pr:progresso(),acabou:r.fim,dn:dano,mo:r.morto},rs=riscos();
   if(host&&c.modo==='futebol')m.bola=[golX,golZ,golVX,golVZ,...gols];
   if(rs.length!==(r.nr||0)){r.nr=rs.length;m.rs=rs.map(q=>[q.position.x,q.position.y,q.position.z,q.rotation.z,q.geometry.parameters.width])}manda(m)}
  let txt=r.vai?'':'Esperando todos os jogadores carregarem…';
  const vendo=r.morto&&agora-r.des.t0<8000;
  if(r.morto){const m=r.morto;px=m.x;pz=m.z;cy=m.y;ang=m.a;queda=0;deita(carro,carro,m);anima(r.des)}
  if(vendo){vel=vx=vz=0;const g=r.morto.a+Math.PI*.6+(agora-r.des.t0)/3000,m=r.morto;cam.position.set(m.x+Math.cos(g)*16,m.y+6,m.z-Math.sin(g)*16);cam.lookAt(m.x,m.y+1.2,m.z);
   txt='Bombeiros a caminho!';r.botao&&(r.botao.hidden=true)}
  else if(r.fim){vel=vx=vz=0;for(const k in tecla)tecla[k]=0;
   const vivos=Object.values(r.outros).filter(o=>o.g.visible&&!o.acabou),o=vivos[r.ver%(vivos.length||1)];
   if(o){const fx=Math.cos(o.a),fz=-Math.sin(o.a);cam.position.set(o.x-fx*11,o.y+5,o.z-fz*11);cam.lookAt(o.x,o.y+1.2,o.z)}
   txt=o?'Assistindo '+o.nome:'Esperando os outros…';if(r.botao){r.botao.textContent='Ver outro piloto';r.botao.hidden=vivos.length<2}}
  if(c.modo==='futebol'&&r.vai)txt=`Time 1  ${gols[0]} x ${gols[1]}  Time 2 (você: time ${sala.jogadores.findIndex(j=>j.id===eu.id)%2+1})`;
  hud.textContent=txt}};

const fimJogo=fim;fim=function(ok,msg){if(!R_)return fimJogo(ok,msg);
 if(/destru/.test(msg))acaba(true);else if(/estour/.test(msg))acaba('pneu');else if(/caiu/.test(msg))acaba('caiu')};
const danifica0=danificar;danificar=v=>{if(!R_?.fim)danifica0(v)};
function sair(msg){fimPalco();fimShow();encerra();clearInterval(tun?.host);tun=null;const p=peer;peer=null;conn=null;conns={};sala=null;host=false;if(R_)volta();p?.destroy();inicio(msg)}
function fechar(){d.hidden=true;tela(2)}
const sairB=document.createElement('button');sairB.textContent='Sair da sala';sairB.style.display='none';sairB.onclick=()=>{pausa(false);sair()};menuP.appendChild(sairB);
const botao=[...document.querySelectorAll('#m2 button')].find(b=>/Modo online/.test(b.textContent));
botao.disabled=false;botao.innerHTML='Modo online<small>Até 6 jogadores, com o carro do modo história</small>';botao.onclick=()=>{tela(0);inicio()};
})();
