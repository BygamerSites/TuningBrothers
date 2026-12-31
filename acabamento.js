// Acabamento: suspensão, luz de freio, piloto, tremida de impacto, onomatopeias e neblina
(()=>{
const tex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'#fff');d.addColorStop(.3,'#fff9');d.addColorStop(1,'#fff0');g.fillStyle=d;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const freios=[-.6,.6].map(z=>{const s=new T.Sprite(new T.SpriteMaterial({map:tex,color:0xff1a10,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.scale.set(.9,.55,1);s.visible=false;s.userData.z=z;sc.add(s);return s});
let antes=performance.now(),vAnt=0,ac=0,merg=0,vm=0,treme=0,freia=0,ultimo=0;

// capacete e ombros do piloto, visíveis pelos vidros
function piloto(){if(!carro||carro.userData.piloto||S.f1)return;const g=new T.Group();
 const p=(geo,c,y)=>{const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}));m.position.y=y;g.add(m)};
 p(new T.SphereGeometry(.17,16,12),0xe8382f,1.17);p(new T.CylinderGeometry(.14,.22,.3,10),0x20242c,.93);
 g.position.set(-.35,0,-.34);carro.add(g);carro.userData.piloto=g}

function onomatopeia(forte){const agora=performance.now();if(window.realista||agora-ultimo<700)return;ultimo=agora;
 const d=document.createElement('div');d.textContent=forte?'CRASH!':'POW!';
 d.style.cssText=`position:fixed;left:${30+Math.random()*40}%;top:${28+Math.random()*18}%;z-index:6;pointer-events:none;font:900 italic ${forte?64:44}px Impact,sans-serif;color:#ffe227;-webkit-text-stroke:3px #111;text-shadow:5px 5px 0 #e8382f`;
 document.body.appendChild(d);
 d.animate([{transform:'scale(.2) rotate(-14deg)'},{transform:'scale(1.15) rotate(5deg)',offset:.25},{transform:'scale(1) rotate(-3deg)',offset:.75},{transform:'scale(1.3)',opacity:0}],650).onfinish=()=>d.remove()}

const danificar0=danificar;danificar=function(v){if(tempo>=0&&!pausado){treme=Math.min(.22,treme+v*.012);if(v>4)onomatopeia(v>14)}danificar0(v)};

const render0=R.render.bind(R);R.render=(cen,c)=>{if(cen!==sc||c!==cam||!carro)return render0(cen,c);
 const agora=performance.now(),dt=Math.max(.001,Math.min(.05,(agora-antes)/1000));antes=agora;
 const correndo=dirigindo&&!pausado&&!festa,v=Math.abs(vel);
 ac+=((correndo?(v-vAnt)/dt:0)-ac)*Math.min(1,dt*8);vAnt=v;
 // mola da suspensão: mergulha na freada e senta na arrancada
 const alvo=Math.max(-.045,Math.min(.035,ac*.0022));vm+=((alvo-merg)*90-vm*11)*dt;merg+=vm*dt;
 freia=correndo&&ac<-7&&v>2?.15:Math.max(0,freia-dt);
 piloto();
 if(window.realista&&sc.fog){const noite=S.noite||atual===5;sc.fog.color.lerp(new T.Color(noite?0x0c1022:atual<3?0xb9c8d8:0xd8a27c),.04)}
 const z=carro.rotation.z,p=cam.position.clone();carro.rotation.z=z+(correndo?merg:0);carro.updateMatrixWorld(true);
 for(const s of freios){s.visible=freia>0;if(freia>0)s.position.copy(carro.localToWorld(new T.Vector3(-2.3,.82,s.userData.z)))}
 if(treme>.003){cam.position.x+=(Math.random()-.5)*treme;cam.position.y+=(Math.random()-.5)*treme;treme*=Math.exp(-9*dt)}
 render0(cen,c);carro.rotation.z=z;cam.position.copy(p)};
})();

// proteção: se algo der erro num quadro, o jogo continua em vez de travar
{const d=dirigir;dirigir=function(t){try{d(t)}catch(e){console.error(e)}}}
