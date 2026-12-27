// Modo online: o aparelho que cria a sala é o servidor (conexão direta com PeerJS/WebRTC)
(()=>{
const PRE='garagemtuning1-',MAX=6,PUB=8;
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
  host=true;eu=eu0('h');sala={codigo,publica,jogadores:[eu],cfg:{modo:'corrida',pista:0,vari:0,voltas:3,meta:5000,limite:5,colisao:true},correndo:false};
  peer.on('connection',recebe);peer.on('disconnected',()=>{if(peer&&!peer.destroyed)peer.reconnect()});lobby()}catch(e){sair('Não deu para criar a sala. Confira a internet.')}}
function recebe(c){let id=null;
 c.on('data',m=>{if(!m||!sala)return;
  if(m.t==='info')return c.send({t:'info',nome:eu.nome,n:sala.jogadores.length,correndo:sala.correndo});
  if(m.t==='entra'&&!id){if(sala.correndo||sala.jogadores.length>=MAX)return c.send({t:'nao',msg:sala.correndo?'A corrida já começou.':'Sala cheia.'});
   id=c.peer;conns[id]=c;sala.jogadores.push({id,nome:String(m.nome).slice(0,16),carro:m.carro,nomeCarro:String(m.nomeCarro)});c.send({t:'voce',id});return atualizaSala()}
  if(!id)return;
  if(m.t==='carro'){const j=sala.jogadores.find(j=>j.id===id);j.carro=m.carro;j.nomeCarro=String(m.nomeCarro);atualizaSala()}
  else if(m.t==='p'){m.id=id;todos(m,id);chegou(m)}
  else if(m.t==='fim'){m.id=id;terminou(m)}});
 c.on('close',()=>{if(!id||!sala)return;delete conns[id];sala.jogadores=sala.jogadores.filter(j=>j.id!==id);todos({t:'saiu',id});tira(id);if(R_){delete R_.res[id];confere()}atualizaSala()})}
const todos=(m,menos)=>{for(const id in conns)if(id!==menos&&conns[id].open)conns[id].send(m)};
function atualizaSala(){todos({t:'sala',sala});if(!R_&&!d.querySelector('.pod'))lobby()}
const manda=m=>{if(host){if(m.t==='carro')atualizaSala();else if(m.t==='p'){m.id='h';todos(m)}else if(m.t==='fim'){m.id='h';terminou(m)}}else if(conn?.open)conn.send(m)};

// ---------- entrar ----------
async function listar(){espera('Procurando salas…');try{await carregaPeer();const p0=await novoPeer();peer=p0;const achadas=[];
  peer.on('error',()=>{});
  for(let i=0;i<PUB;i++){const c=peer.connect(PRE+'PUB'+i);c.on('open',()=>c.send({t:'info'}));c.on('data',m=>{achadas.push({...m,codigo:'PUB'+i});c.close()})}
  setTimeout(()=>{if(peer!==p0)return;p0.destroy();peer=null;const p=pagina('Salas públicas');if(!achadas.length)E('p',p,'Nenhuma sala aberta agora.');
   achadas.forEach(s=>E('button',p,`Sala de ${s.nome}, ${s.n}/${MAX}${s.correndo?' (correndo)':''}`,()=>entrar(s.codigo)).disabled=s.correndo||s.n>=MAX);
   E('button',p,'Atualizar',listar);E('button',p,'Voltar',()=>inicio())},5000)}catch(e){sair('Não deu para procurar salas. Confira a internet.')}}
async function entrar(codigo){espera('Entrando na sala…');try{await carregaPeer();peer=await novoPeer();host=false;const p0=peer;
  peer.on('error',()=>{if(peer===p0&&!sala)sair('Sala não encontrada.')});
  conn=peer.connect(PRE+codigo,{reliable:true});const t=setTimeout(()=>{if(peer===p0&&!sala)sair('A sala não respondeu.')},15000);
  conn.on('open',()=>{const j=eu0();conn.send({t:'entra',nome:j.nome,carro:j.carro,nomeCarro:j.nomeCarro});eu=j});
  conn.on('data',m=>{if(m.t==='nao')sair(m.msg);else if(m.t==='voce'){clearTimeout(t);eu.id=m.id}else if(m.t==='sala'){sala=m.sala;if(!R_&&!d.querySelector('.pod'))lobby()}
   else if(m.t==='largar'){sala=m.sala;largar()}else if(m.t==='p')chegou(m);else if(m.t==='saiu')tira(m.id);else if(m.t==='res')podio(m.lista)});
  conn.on('close',()=>sair('O dono da sala saiu.'))}catch(e){sair('Não deu para entrar. Confira a internet.')}}

function lobby(){const p=pagina('Sala de espera'),c=sala.cfg;
 E('p',p,sala.publica?'Sala pública':'Sala privada. Código: '+sala.codigo).style.fontSize='26px';
 E('b',p,`Jogadores ${sala.jogadores.length}/${MAX}`);sala.jogadores.forEach(j=>E('div',p,`${j.nome}: ${j.nomeCarro}${j.id==='h'?' (dono)':''}`));
 eventoCarro(p);const muda=(k,v)=>{c[k]=v;atualizaSala()},off=!host,drift=c.modo==='drift';
 escolha(p,'Modalidade',[['corrida','Corrida'],['drift','Drift']],c.modo,v=>{c.pista=v==='drift'?3:0;c.vari=0;muda('modo',v)},off);
 if(!drift)escolha(p,'Mapa',[0,1,2,5].map(i=>[i,NOMES[i]]),c.pista,v=>{c.vari=0;muda('pista',+v)},off);
 escolha(p,'Traçado',VARS[c.pista].map((n,i)=>[i,n]),c.vari,v=>muda('vari',+v),off);
 if(drift)escolha(p,'Pontos para vencer',[1000,3000,5000,10000,20000].map(n=>[n,n]),c.meta,v=>muda('meta',+v),off);
 else escolha(p,'Voltas',[1,2,3,5,7,10].map(n=>[n,n]),c.voltas,v=>muda('voltas',+v),off);
 escolha(p,'Tempo máximo',[[2,'2 min'],[3,'3 min'],[5,'5 min'],[10,'10 min'],[20,'20 min']],c.limite,v=>muda('limite',+v),off);
 escolha(p,'Colisão entre jogadores',[[1,'Ligada'],[0,'Desligada']],+c.colisao,v=>muda('colisao',v==='1'),off);
 if(!drift&&c.pista<2)E('p',p,'Nesta pista o pneu gasta. Pare no PIT para trocar.');
 if(host)E('button',p,sala.jogadores.length<2?'Esperando outro jogador…':'Iniciar corrida',()=>{sala.correndo=true;todos({t:'largar',sala});largar()},'p').disabled=sala.jogadores.length<2;
 else E('p',p,'Esperando o dono iniciar…');
 E('button',p,'Sair da sala',()=>sair())}

// ---------- corrida ----------
function modelo(cfg){const s0=S,c0=carro;S=JSON.parse(JSON.stringify(cfg));carro=null;montar();const g=carro;sc.remove(g);S=s0;carro=c0;recolor();return g}
function esconde(on){for(const b of menuP.querySelectorAll('button'))if(/Reiniciar|Trocar mapa|Voltar à garagem/.test(b.textContent))b.style.display=on?'none':'';sairB.style.display=on?'':'none'}
function largar(){const c=sala.cfg;d.hidden=true;tela(0);
 antes={S,atual,hist:window.HIST};window.HIST={grava(){}};S=meuCarro();S.var=c.vari;S.noite=false;atual=c.pista;montado='';montar();
 R_={cfg:c,outros:{},res:{},fim:false,inicio:0,envio:0,ver:0};window.ON=API;modo(true);esconde(true);
 const P=pista.P,a=Math.atan2(-(P[1].z-P[0].z),P[1].x-P[0].x),vaga=Math.max(0,sala.jogadores.findIndex(j=>j.id===eu.id)),lado=(vaga-(sala.jogadores.length-1)/2)*2.8;
 poeCarro(P[0].x+Math.sin(a)*lado,P[0].z+Math.cos(a)*lado,a);
 for(const j of sala.jogadores)if(j.id!==eu.id){const g=new T.Group();try{g.add(modelo(j.carro))}catch(e){}
  const tag=document.createElement('canvas');tag.width=256;tag.height=64;const x=tag.getContext('2d');x.font='bold 36px sans-serif';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=6;x.strokeText(j.nome,128,44);x.fillText(j.nome,128,44);
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(tag),transparent:true,depthWrite:false}));s.scale.set(5,1.25,1);s.position.y=3;g.add(s);g.visible=false;mapa.add(g);
  R_.outros[j.id]={g,nome:j.nome,x:0,y:0,z:0,a:0,pr:0}}
 if(host)R_.relogio=setInterval(()=>{if(R_.inicio&&performance.now()-R_.inicio>c.limite*60000+1000)fecha();else if(!R_.inicio&&tempo>=0)R_.inicio=performance.now()},500)}
function chegou(m){const o=R_?.outros[m.id];if(!o)return;Object.assign(o,{tx:+m.x,ty:+m.y,tz:+m.z,ta:+m.a,pr:+m.pr,acabou:m.acabou});if(!o.g.visible){o.x=o.tx;o.y=o.ty;o.z=o.tz;o.a=o.ta;o.g.visible=true}}
function tira(id){const o=R_?.outros[id];if(o){mapa.remove(o.g);delete R_.outros[id]}}
function acaba(explodiu){if(!R_||R_.fim)return;R_.fim=true;carro.visible=false;
 manda({t:'fim',tempo:explodiu||!R_.inicio?null:(performance.now()-R_.inicio)/1000,pr:progresso(),explodiu});
 if(R_){R_.botao=E('button',$('d'),'',()=>R_.ver++);R_.botao.id='assiste'}}
const progresso=()=>R_.cfg.modo==='drift'?pontos|0:prog|0;
function terminou(m){if(!R_)return;R_.res[m.id]=m;confere()}
function confere(){if(host&&R_&&sala.jogadores.every(j=>R_.res[j.id]))fecha()}
function fecha(){const lista=sala.jogadores.map(j=>{const r=R_.res[j.id]||{},o=R_.outros[j.id];return{nome:j.nome,carro:j.nomeCarro,tempo:r.tempo??null,pr:r.pr??(j.id==='h'?progresso():o?.pr||0),explodiu:r.explodiu||false}})
  .sort((a,b)=>(a.tempo??1e9)-(b.tempo??1e9)||b.pr-a.pr);
 sala.correndo=false;todos({t:'res',lista});podio(lista);todos({t:'sala',sala})}
function volta(){if(!R_)return;clearInterval(R_.relogio);Object.keys(R_.outros).forEach(tira);R_.botao?.remove();R_=null;window.ON=null;esconde(false);carro.visible=true;window.HIST=antes.hist;modo(false);
 S=antes.S;atual=antes.atual;montado='';montar();ui();tela(2)}
function podio(lista){volta();const p=pagina('Resultado'),pod=E('div',p,null,null,'pod');
 [1,0,2].forEach(i=>{const r=lista[i];if(!r)return;const b=E('div',pod,`${i+1}º ${r.nome}`);b.style.height=[130,100,80][i]+'px'});
 lista.forEach((r,i)=>E('div',p,`${i+1}º ${r.nome} (${r.carro}): ${r.tempo!=null?tempoTxt(r.tempo):r.explodiu==='pneu'?'pneus estourados':r.explodiu?'carro explodiu':'não terminou'}`));
 E('button',p,'Voltar para a sala',lobby,'p');E('button',p,'Sair da sala',()=>sair())}

const API={
 quadro(){const r=R_;if(!r)return;const c=r.cfg,agora=performance.now(),N=pista.N;
  transito.forEach(q=>q.g.visible=false);
  if(tempo>=0&&!r.inicio)r.inicio=agora;
  for(const o of Object.values(r.outros)){if(!o.g.visible)continue;const k=.25;o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;o.z+=(o.tz-o.z)*k;o.a+=Math.atan2(Math.sin(o.ta-o.a),Math.cos(o.ta-o.a))*k;
   o.g.position.set(o.x,o.y,o.z);o.g.children[0].rotation.y=o.a;
   if(c.colisao&&!r.fim&&!o.acabou&&Math.abs(o.y-cy)<1.8){const dx=px-o.x,dz=pz-o.z,dist=Math.hypot(dx,dz);if(dist<2.8&&dist>0){px+=dx/dist*(2.8-dist)*.6;pz+=dz/dist*(2.8-dist)*.6;vel*=.97}}}
  if(!r.fim&&tempo>0&&(c.modo==='drift'?pontos>=c.meta:prog>=(pista.ab?N-6:N*c.voltas)))acaba(false);
  if(R_!==r)return;
  if(agora-r.envio>66){r.envio=agora;manda({t:'p',x:px,y:cy,z:pz,a:ang,pr:progresso(),acabou:r.fim})}
  const resta=r.inicio?Math.max(0,c.limite*60-(agora-r.inicio)/1000):c.limite*60,lugar=1+Object.values(r.outros).filter(o=>o.pr>progresso()).length;
  let txt=c.modo==='drift'?`${pontos|0} / ${c.meta} pts`:`${lugar}º`+(pista.ab?'':`  volta ${Math.min(c.voltas,Math.max(1,Math.floor(prog/N)+1))}/${c.voltas}`);
  if(r.fim){vel=vx=vz=0;for(const k in tecla)tecla[k]=0;
   const vivos=Object.values(r.outros).filter(o=>o.g.visible&&!o.acabou),o=vivos[r.ver%(vivos.length||1)];
   if(o){const fx=Math.cos(o.a),fz=-Math.sin(o.a);cam.position.set(o.x-fx*11,o.y+5,o.z-fz*11);cam.lookAt(o.x,o.y+1.2,o.z)}
   txt=o?'Assistindo '+o.nome:'Esperando os outros…';if(r.botao){r.botao.textContent='Ver outro piloto';r.botao.hidden=vivos.length<2}}
  hud.textContent=(tempo<0?Math.ceil(-tempo)+'… ':'')+txt+'  '+tempoTxt(resta).split('.')[0]}};

const fimJogo=fim;fim=function(ok,msg){if(!R_)return fimJogo(ok,msg);
 if(/destru/.test(msg))acaba(true);else if(/estour/.test(msg))acaba('pneu');else if(/caiu/.test(msg)){const q=pista.P[idx],n=pista.P[(idx+1)%pista.N];poeCarro(q.x,q.z,Math.atan2(-(n.z-q.z),n.x-q.x))}};
function sair(msg){const p=peer;peer=null;conn=null;conns={};sala=null;host=false;if(R_)volta();p?.destroy();inicio(msg)}
function fechar(){d.hidden=true;tela(2)}
const sairB=document.createElement('button');sairB.textContent='Sair da sala';sairB.style.display='none';sairB.onclick=()=>{pausa(false);sair()};menuP.appendChild(sairB);
const botao=[...document.querySelectorAll('#m2 button')].find(b=>/Modo online/.test(b.textContent));
botao.disabled=false;botao.innerHTML='Modo online<small>Até 6 jogadores, com o carro do modo história</small>';botao.onclick=()=>{tela(0);inicio()};
})();
