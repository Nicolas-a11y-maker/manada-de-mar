'use strict'
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,App=window.ManadaAndroid
// ---------- Estado. cap: 0 puerto, 1 bahía, 2 amanecer, 3 comida para Berta, 4 vela, 5 ir al faro, 6 encenderlo, 7 huida, 8 fin del acto
const KEY='manada-1',CLAVES=['cap','x','z','bx','bz','bh','pie','vida','comida','agua','casco','nc','na','nm','nivel','hora','dia','nilo','berta','tomas','cazador','pescados','mapa']
const nuevo=()=>({cap:0,x:-9.8,z:-8,bx:17.6,bz:6.3,bh:0,pie:1,vida:100,comida:80,agua:75,casco:100,nc:0,na:0,nm:0,nivel:0,hora:.05,dia:1,nilo:0,berta:0,tomas:0,cazador:0,pescados:0,mapa:0,oro:0,p2:0,p3:0,p4:0,vera:0,simon:0,cosme:0,fiebre:0,toque:0,redes:0,tortuga:0,rescate:0,fin:0,finales:0,tomadas:{}})
let E=nuevo(),hay=false
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&CLAVES.every(k=>Number.isFinite(d[k]))){E={...nuevo(),...d,tomadas:d.tomadas||{}};const n=nuevo();for(const k in n)if(k!=='tomadas'&&!Number.isFinite(E[k]))E[k]=n[k];hay=true}}catch{}
const guardar=()=>{try{localStorage.setItem(KEY,JSON.stringify(E))}catch{}}

// ---------- Personajes y barcos
const mk=f=>{const b=new Build();f(b);return b.done(scene)},sombraM=new T.MeshBasicMaterial({color:'#e4572e',depthFunc:T.GreaterDepth,depthWrite:false})
const ROPA={h:'hood',c:'#e4572e',s:.72},yo=mk(b=>person(b,0,0,0,0,ROPA));{const o=new T.Mesh(yo.children[0].geometry,sombraM);yo.children.forEach(c=>c.renderOrder=2);o.renderOrder=1;yo.add(o)}
const NILO={c:'#ffc857',k:1,s:.55,hc:'#a0412d'},BERTA={h:'chef',c:'#ffffff',k:3,s:.8},TOMAS={h:'band',c:'#7a4b9a',k:0,s:.76,hc:'#fdf0d5'}
const VERA={c:'#2f7f86',k:2,s:.68,hc:'#1c2238',h:'band'},SIMON={c:'#8a6a4b',k:1,s:.76,hc:'#dfe7f2'}
const gente={nilo:mk(b=>person(b,0,0,0,0,NILO)),berta:mk(b=>person(b,0,0,0,0,BERTA)),tomas:mk(b=>person(b,0,0,0,0,TOMAS))}
gente.nilo.position.set(52.2,SUELO,17.4);gente.berta.position.set(41.9,SUELO,58.7);gente.tomas.position.set(84.8,SUELO,53.4)
const barca=new T.Group();scene.add(barca);let tim=null,lampB=null
function armarBarca(){
  while(barca.children.length){const o=barca.children[0];o.traverse(q=>q.geometry?.dispose());barca.remove(o)}
  const g=mk(b=>{const L=[3.1,4.6,6.2][E.nivel],w=[1.25,1.8,2.2][E.nivel],y=ship(b,L,E.nivel>1?{w,h:1.05,cabin:0,masts:[.14,-.14],mh:5,stripe:'#e4572e',guns:3}:E.nivel?{w,h:.75,cabin:0,masts:[.02],mh:3.6,stripe:'#e4572e',nest:0}:{w,h:.5,cabin:0,masts:[]})
    if(!E.nivel)for(const s of[-1,1])b.add(BX(),WL,-.1,y+.32,s*1,.09,.07,1.6,s*.3).box(WL,-.1,y-.02,s*1.75,.26,.05,.5);b.box(WK,L*.38,y,0,.08,1.15,.08).lit('#ffd27a',L*.38,y+1.25,0,.24,.32,.24)
    if(E.nilo===2)person(b,L*.22,y,.22,PI/2,NILO);if(E.berta===2)person(b,L*.02,y,E.nivel?-.42:-.2,PI/2,{...BERTA,s:.68});if(E.vera===2)person(b,L*.24,y,-.35,PI/2,VERA);if(E.simon===2)person(b,-L*.2,y,.5,PI/2,{...SIMON,s:.66});if(E.nivel){barrel(b,-L*.12,y,.5,.2);crate(b,-L*.2,y,-.5,.32,.3)}lampB=[L*.38,y+1.4];tim=[-L*.34,y]})
  barca.add(g);const m=mk(b=>person(b,tim[0],tim[1],0,PI/2,{...ROPA,s:.62}));m.name='tim';barca.add(m)
}
const guardia=()=>mk(b=>person(b,0,0,0,0,{h:'guard',c:'#3d5a98',s:.8,torch:1}))
// Rondas del puerto, en casillas (columna, fila)
const RONDAS=[[[3,6],[3,2]],[[1,6],[5,6],[5,4]],[[7,2],[7,5],[8,6],[12,6]],[[11,9],[9,9],[7,9],[7,7]],[[12,7],[12,3],[10,3]]].map(p=>p.map(([i,j])=>cx(i,j))).map((p,i)=>({p,i:0,d:1,x:p[0][0],z:p[0][1],a:0,o:guardia(),esp:0,v:1.35+i*.08}))
RONDAS[3].p[0]=[10.1,8]
// Guardias del patio de Cosme. Al segundo lo distrae Vera
for(const [i,p] of [[[1,1],[4,1],[4,3]],[[3,5],[3,1]]].entries()){const q=p.map(c=>tx(...c));RONDAS.push({p:q,i:0,d:1,x:q[0][0],z:q[0][1],a:0,o:guardia(),esp:0,v:1.3,tor:i+1})}
const enPatio=(x,z)=>x>145.8&&x<153.8&&z>33.8&&z<40.4
const ALC=5.2,ANG=.5,RAY=16,conoG=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array((RAY+2)*3),3));const ix=[];for(let i=1;i<=RAY;i++)ix.push(0,i+1,i);g.setIndex(ix);return g}
for(const r of RONDAS){r.c=new T.Mesh(conoG(),new T.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide}));r.c.frustumCulled=false;scene.add(r.c)}
const lancha=()=>mk(b=>{const y=ship(b,3.6,{w:1.4,h:.6,cabin:0,masts:[],c:['#1c2238','#3d5a98','#8fa1c2','#c9a06a']});person(b,-.9,y,0,PI/2,{h:'guard',c:'#3d5a98',s:.62});b.box(WK,1.3,y,0,.08,1.5,.08).lit('#ffe08a',1.3,y+1.6,0,.36,.42,.36)})
const LANCHAS=[[[21,-6],[30,2],[24,10]],[[36,14],[27,20],[33,5]]].map((p,i)=>({p,i:0,x:p[0][0],z:p[0][1],a:0,o:lancha(),R:3.8}))
for(const l of LANCHAS){l.c=new T.Mesh(new T.CircleGeometry(l.R,30),new T.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.24,depthWrite:false}));l.c.rotation.x=-PI/2;scene.add(l.c)}
const caza={x:112,z:20,a:PI,o:mk(b=>{ship(b,9,{w:3.1,h:1.8,masts:[0,.3,-.2],mh:6.6,sail:'#2a2433',stripe:'#a32638',flag:'#a32638',c:['#17131f','#2c2433','#a32638','#594a55'],guns:4});b.lit('#ff6b3d',4.2,2.9,0,.4,.45,.4)}),i:0,modo:0,perd:0,frio:0}
const PADRE={h:'tri',c:'#a32638',s:.8},capitan=mk(b=>person(b,1.7,1.3,.6,PI/2,PADRE));caza.o.add(capitan)
const RUTA2=[[122,58],[136,86],[166,96],[184,72],[172,24],[136,22]],RUTA=[[104,60],[74,82],[50,42],[76,14],[112,20]]
const cajas=Array.from({length:12},(_,i)=>({o:mk(b=>i%3?barrel(b,0,-.2,0,.42):crate(b,0,-.25,0,.8,.3)),x:0,z:0,t:i%3,on:false,n:i}))
const gaviotas=Array.from({length:7},()=>mk(b=>b.box('#fff',0,0,0,.4,.14,.16).add(BX(),'#fff',0,.13,.3,.2,.04,.55,-.35).add(BX(),'#fff',0,.13,-.3,.2,.04,.55,.35)))
const peces=PESCA.map(([x,z],i)=>({x,z,q:3,esp:0,o:mk(b=>{for(let k=0;k<4;k++)b.at(cos(k*1.57)*.8,0,sin(k*1.57)*.8,-k*1.57-PI/2).add(SP(8),k%2?'#ff9d5c':'#ffc857',0,0,0,.34,.16,.13).add(CY(0,1,4),'#e4572e',-.4,0,0,.16,.3,.07,0,0,-PI/2)})}))
const espG=new T.CircleGeometry(.5,10);espG.rotateX(-PI/2);const estela=Array.from({length:34},()=>{const o=new T.Mesh(espG,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false}));o.visible=false;scene.add(o);return{o,t:9}});let ie=0
const aroG=new T.RingGeometry(.55,.72,24);aroG.rotateX(-PI/2);const aro=new T.Mesh(aroG,new T.MeshBasicMaterial({color:'#ffc857',transparent:true,opacity:.9,depthWrite:false,depthTest:false}));aro.renderOrder=3;scene.add(aro)
const NL=170,llP=new Float32Array(NL*6),llG=new T.BufferGeometry();llG.setAttribute('position',new T.BufferAttribute(llP,3));const lluvia=new T.LineSegments(llG,new T.LineBasicMaterial({color:'#cfe2ee',transparent:true,opacity:.5}));lluvia.frustumCulled=false;scene.add(lluvia)

// ---------- Sonido, todo generado
let ac=null,vol,mudo=false,prox=0,nota=0
function sonido(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A;vol=ac.createGain();vol.gain.value=mudo?0:.6;vol.connect(ac.destination)
  const n=ac.sampleRate*4,bf=ac.createBuffer(1,n,ac.sampleRate),d=bf.getChannelData(0);let v=0;for(let i=0;i<n;i++){v=v*.97+(Math.random()*2-1)*.03;d[i]=v*3*min(1,i/8000,(n-i)/8000)}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();s.buffer=bf;s.loop=true;f.type='lowpass';f.frequency.value=600;g.gain.value=.3;l.frequency.value=.13;lg.gain.value=.14;l.connect(lg);lg.connect(g.gain);s.connect(f);f.connect(g);g.connect(vol);s.start();l.start()}
function tono(fr,d=.25,v=.12,to=fr,at=0,type='triangle'){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(fr,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(vol);o.start(t);o.stop(t+d)}
const MEL=[57,0,60,62,64,0,62,60,57,0,55,57,0,0,52,0,57,0,60,62,64,0,67,65,64,0,62,0,57,0,0,0],BAJO=[45,45,41,41,43,43,40,40]
function musica(){if(!ac||ac.currentTime<prox)return;const p=peligro(),paso=p?.17:.3,hz=m=>440*2**((m-69)/12);prox=ac.currentTime+paso;const m=MEL[nota%32];if(m&&(p||floor(nota/32)%2===0))tono(hz(m),.5,.05);if(nota%4===0)tono(hz(BAJO[floor(nota/4)%8]),paso*4,.07);if(p&&nota%2===0)tono(90,.12,.14,45,0,'sine');nota++}
const bien=()=>[440,554,659].forEach((f,i)=>tono(f,.3,.09,f,i*.07))

// ---------- Mensajes y diálogos
let modo='menu',tt=0,foco=null
const espera=ms=>new Promise(r=>setTimeout(r,calm?min(ms,300):ms))
function aviso(s,ms=5000){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,ms)}
function di(quien,texto,ops=['Seguir']){return new Promise(ok=>{modo='habla';parar();$('toast').hidden=true;$('box').hidden=false;$('hud').hidden=true;$('who').textContent=quien;$('opts').textContent='';let n=0,t0=performance.now()-(calm?1e6:0);const p=$('say');p.textContent=''
  const iv=setInterval(()=>{const m=min(texto.length,floor((performance.now()-t0)/17));if(floor(m/4)>floor(n/4)&&m<texto.length)tono(170+quien.length*22+rnd(m)*60,.05,.025);n=m;p.textContent=texto.slice(0,n);if(n===texto.length){clearInterval(iv);ops.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>{tono(330,.08,.05);ok(i)};$('opts').append(b);if(!i)b.focus({preventScroll:true})})}},20);p.onclick=()=>t0=-1e6})}
async function charla(lineas){for(const l of lineas)await di(...l)}
function sigue(){$('box').hidden=true;$('hud').hidden=false;foco=null;modo='juego';hud();guardar()}
async function telon(t,s,fn,ms=2600){modo='telon';parar();$('toast').hidden=true;$('ft').textContent=t;$('fp').textContent=s;$('fade').classList.add('on');$('hud').hidden=true;$('box').hidden=true;await espera(800);fn?.();colocar();mira.set(pos().x,.8,pos().z);await espera(ms);$('fade').classList.remove('on');$('hud').hidden=false;modo='juego';hud();guardar()}

// ---------- Controles
const teclas={},MAPA={w:'u',arrowup:'u',s:'d',arrowdown:'d',a:'l',arrowleft:'l',d:'r',arrowright:'r'};let jx=0,jy=0,jp=null,vel=0,acc=null
function parar(){for(const k in teclas)teclas[k]=0;jx=jy=0;jp=null;$('stick').hidden=true}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey)return;if(modo==='habla'){$('opts').children[+k-1]?.click();return}if(modo==='pesca'&&(k===' '||k==='e'||k==='enter')&&!e.repeat){e.preventDefault();tirar();return}if(modo!=='juego')return
  if(MAPA[k]){teclas[MAPA[k]]=1;e.preventDefault()}else if((k==='e'||k===' '||k==='enter')&&!e.repeat&&e.target===document.body){e.preventDefault();accion()}else if(k==='1')comer();else if(k==='2')beber();else if(k==='escape')pausa()})
addEventListener('keyup',e=>{const k=MAPA[e.key.toLowerCase()];if(k)teclas[k]=0});addEventListener('blur',parar)
const cv=$('cv');cv.onpointerdown=e=>{if(modo!=='juego'||jp)return;try{cv.setPointerCapture(e.pointerId)}catch{}jp={id:e.pointerId,x:e.clientX,y:e.clientY};const s=$('stick');s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstChild.style.transform=''}
cv.onpointermove=e=>{if(!jp||e.pointerId!==jp.id)return;let x=e.clientX-jp.x,y=e.clientY-jp.y;const l=hypot(x,y),k=l>50?50/l:1;x*=k;y*=k;jx=x/50;jy=y/50;$('stick').firstChild.style.transform=`translate(${x}px,${y}px)`}
cv.onpointerup=cv.onpointercancel=e=>{if(jp&&e.pointerId===jp.id){jp=null;jx=jy=0;$('stick').hidden=true}}
function rumbo(){const x=(teclas.r?1:0)-(teclas.l?1:0)+jx,y=(teclas.d?1:0)-(teclas.u?1:0)+jy,l=hypot(x,y);if(l<.12)return[0,0,0];return[(x+y)/l*.7071,(y-x)/l*.7071,min(1,l)]}
$('act').onclick=()=>modo==='pesca'?tirar():accion();$('eat').onclick=()=>comer();$('drink').onclick=()=>beber()

// ---------- Sobrevivir
const pos=()=>E.pie?{x:E.x,z:E.z}:{x:E.bx,z:E.bz},peligro=()=>modo!=='menu'&&(caza.modo===1||alerta>.05||E.cap===7||E.cap===12||E.cap===14)
function comer(){if(!E.nc)return aviso('No te queda comida. Pesca o busca fruta en las islas.');E.nc--;E.comida=min(100,E.comida+(E.berta===2?48:32));tono(200,.1,.1,140);hud();guardar()}
function beber(){if(!E.na)return aviso('No te queda agua. Busca cocos o una fuente.');E.na--;E.agua=min(100,E.agua+36);tono(500,.15,.08,760);hud();guardar()}
function necesidades(dt){if(E.cap<2)return;const n=1+((E.nilo===2)+(E.berta===2)+(E.vera===2)+(E.simon===2))*.12;E.agua=max(0,E.agua-dt*100/270*n);E.comida=max(0,E.comida-dt*100/360*n);if(!E.agua||!E.comida)E.vida-=dt*(!E.agua&&!E.comida?2.6:1.4);else if(E.agua>45&&E.comida>45)E.vida=min(100,E.vida+dt*.9)
  E.hora+=dt/330;if(E.hora>=1){E.hora-=1;E.dia++}if(E.vida<=0||E.casco<=0)perder()}
function perder(){if(E.cap>=9)return perderActos();const hambre=E.vida<=0;telon(hambre?'Te venció el mar':'Tu barco se hunde',hambre?'Despiertas en una playa. Alguien te arrastró hasta aquí, o fue la marea.':'Te aferras a una tabla. La marea te devuelve, con lo poco que flotaba.',()=>{E.vida=70;E.casco=70;E.comida=max(45,E.comida);E.agua=max(45,E.agua);E.nc=floor(E.nc/2);E.na=floor(E.na/2);const f=E.cap===7;[E.bx,E.bz]=f?[91,62.5]:E.cap<=3?[52,22.2]:[40,67];E.bh=PI/2;E.pie=0;vel=0;caza.modo=0;caza.frio=8;[caza.x,caza.z]=f?[70,40]:RUTA[E.cap<=3?0:4]})}

// ---------- Acciones: siempre la más cercana
function buscar(){
  const c=[],p=pos(),add=(x,z,r,t,fn)=>{const d=hypot(x-p.x,z-p.z);if(d<r)c.push({d:fn===encender?d-4:t==='Hablar'||fn.va?d-1.5:d,x,z,t,fn})}
  if(E.pie){
    add(E.bx,E.bz,E.cap?3.3:3,'Subir al barco',subir)
    if(E.nilo!==2&&E.cap>=2)add(52.2,17.4,2,'Hablar',hNilo);if(E.berta!==2&&E.cap>=2)add(41.9,58.7,2,'Hablar',hBerta);if(E.cap>=2)add(84.8,53.4,2,'Hablar',hTomas);if(E.cap===6)add(83.4,51.9,2,'Encender · 5 maderas',encender)
    for(const [i,q] of COSAS.entries())if(!vacia(i))add(q.x,q.z,1.7,{coco:'Recoger cocos',madera:'Recoger madera',fruta:'Recoger fruta',fuente:'Llenar agua',cofre:'Abrir cofre'}[q.t],()=>tomar(i))
    if(E.cap>=2&&!E.nivel&&E.berta===2)add(E.bx,E.bz,4.2,'Poner vela · 6 maderas',vela);if(E.casco<95&&E.nm&&E.cap>=2)add(E.bx,E.bz,3.6,'Reparar · 1 madera',reparar)
  }else{
    const d=orilla(E.bx,E.bz);if(E.cap>=2&&d<2.7&&caja(E.bx,E.bz)>4&&playa())c.push({d:2.5,x:E.bx,z:E.bz,t:'Desembarcar',fn:bajar})
    if(E.cap>=2)peces.forEach(q=>{if(q.q)add(q.x,q.z,2.8,'Pescar',()=>pescar(q))})
  }
  buscarActos(add,c);if(bat.on)return c.find(q=>q.fuego)||null
  // Mejorar gana a subir solo si ya tienes la madera.
  c.sort((a,b)=>a.d-b.d);const v=c.find(q=>q.fn===vela);if(v&&E.nm>=6&&c[0].fn===subir)return v;const r=c.find(q=>q.fn===reparar);if(r&&E.casco<60&&c[0].fn===subir)return r;return c.find(q=>q.fn!==vela||E.nm>=6)||null
}
function accion(){if(acc&&modo==='juego')acc.fn()}
const vacia=i=>{const t=E.tomadas[i];return t!==undefined&&(COSAS[i].t==='cofre'||(E.dia+E.hora)-t<.5)}
function tomar(i){const q=COSAS[i];E.tomadas[i]=E.dia+E.hora;if(q.t==='coco'){E.na+=2;aviso('+2 de agua: cocos')}if(q.t==='madera'){E.nm+=2;aviso('+2 de madera')}if(q.t==='fruta'){E.nc+=2;aviso('+2 de comida: fruta')}if(q.t==='fuente'){E.na+=5;E.agua=100;aviso('Bebes hasta hartarte y llenas 5 de agua')}if(q.t==='cofre'){E.na+=2;E.nc+=2;E.nm+=3;if(E.cap>=9)E.oro+=15;aviso('Un cofre: +2 comida, +2 agua, +3 madera'+(E.cap>=9?', +15 monedas':''))}bien();hud();guardar()}
function playa(){const [gx,gz]=gradiente(orilla,E.bx,E.bz),d=orilla(E.bx,E.bz);for(let k=.8;k<3.2;k+=.3){const x=E.bx-gx*(d+k),z=E.bz-gz*(d+k);if(pisable(x,z))return[x,z]}return null}
function bajar(){const p=playa();if(!p)return;const [gx,gz]=gradiente(orilla,E.bx,E.bz),k=max(0,orilla(E.bx,E.bz)-1.2);E.bx-=gx*k;E.bz-=gz*k;[E.x,E.z]=p;E.pie=1;vel=0;tono(160,.12,.1,110);const I=ISLAS.find(i=>i.c.some(([x,z,r])=>hypot(E.x-x,E.z-z)<r));if(I&&I.n!=='Islote')aviso(I.n);guardar()}
function subir(){E.pie=0;vel=0;tono(130,.15,.1,190);if(E.cap===0){E.cap=1;alerta=0;aviso('Sal de la bahía. No entres en la luz de las lanchas.',6000)}guardar()}
function reparar(){E.nm--;E.casco=min(100,E.casco+20);tono(240,.08,.14,200,0,'square');tono(240,.08,.14,200,.15,'square');hud();guardar()}
function vela(){if(E.nm<6)return;E.nm-=6;E.nivel=1;armarBarca();bien();telon('Ahora tienes vela','Berta cose, Nilo sujeta y tú clavas. Ya no es una barca robada: es de ustedes.',()=>{if(E.cap===4)E.cap=5})}

// ---------- Pesca
let pez=null
function pescar(q){tino(30-min(8,E.pescados),ok=>{if(ok){E.nc++;E.pescados++;q.q--;if(!q.q)q.esp=80;bien();aviso(q.q?'¡Lo tienes! +1 comida':'¡Lo tienes! +1 comida. El banco se aleja')}else{tono(150,.2,.1,80);aviso('Se escapó. Prueba otra vez')}})}
function tino(w,fin){modo='pesca';parar();vel=0;pez={fin,t:0,a:12+Math.random()*(76-w),w,v:.55+Math.random()*.25};$('fz').style.left=pez.a+'%';$('fz').style.width=w+'%';$('fish').hidden=false;$('act').hidden=false;$('act').textContent='Tirar'}
function tirar(){if(!pez||pez.t<.25)return;const m=pez.m,ok=m>=pez.a&&m<=pez.a+pez.w,fin=pez.fin;pez=null;$('fish').hidden=true;modo='juego';fin(ok);hud();guardar()}

// ---------- Historia
const YO='Tú'
async function hNilo(){foco=gente.nilo.position
  await charla([['Niño','¡No te acerques! Tengo un cuchillo. Bueno, es una concha. Pero corta.'],[YO,'Tranquilo. Yo también huyo.'],['Niño','Ya lo sé. Tu cara está en todos los carteles. Soy Nilo. Servía la mesa del gobernador.']])
  await charla([['Nilo','Aquella noche estaba debajo de la mesa. Vi unas botas entrar. No eran las tuyas.'],['Nilo','No le vi la cara. Solo la mano. Llevaba un anillo de plata con un lobo.']])
  const r=await di('Nilo','¿Me llevas? No como mucho. Bueno, sí. Pero remo.',['Sube. Aquí nadie se queda atrás','Si trabajas, comes']);await di('Nilo',r?'Trato hecho. Pero la primera noche elijo yo dónde dormir.':'Nadie me había dicho eso nunca. No se lo cuentes a nadie, pero casi lloro.')
  E.nilo=2;E.lealtadNilo=r?1:2;E.cap=max(E.cap,3);armarBarca();E.cazador=1;await di('Nilo','Hay una cala con agua dulce al sur. Allí vive Berta. Cocinaba para la armada, hasta que dejó de aguantarla.');sigue();aviso('Nilo se une a tu manada');bien();setTimeout(()=>{if(modo==='juego')aviso('Velas negras en el horizonte. Si te ven, huye entre las rocas: su barco no cabe.',8000)},9000)}
async function hBerta(){foco=gente.berta.position
  if(!E.berta){await charla([['Berta','Si vienes a robar, la olla quema. Si vienes a comer, también.'],[YO,'Busco agua. Y gente en quien confiar.'],['Berta','Agua hay en la fuente, toma la que quieras. Confianza no regalo.']]);await di('Berta','Tráeme 3 de comida. Quien no sabe alimentarse no sabe cuidar de nadie.',['Hecho']);E.berta=1;E.cap=max(E.cap,3)}
  if(E.nc<3){await di('Berta','Te faltan '+(3-E.nc)+' de comida. Pesca donde veas saltar peces, o busca fruta.');sigue();return}
  const r=await di('Berta','Vaya. Ya tienes los 3. ¿Los conseguiste tú?',['Sí. Y los compartimos ahora','Son tuyos. Era el trato']);E.nc-=3;E.comida=100;await di('Berta',r?'Cumples. Con eso me vale. Los que comparten mucho suelen querer algo.':'Compartir la última comida es de tontos o de familia. Vamos a ver cuál eres.')
  await charla([['Berta','Conocí a tu padre, ¿sabes? Tenía tu misma forma de meterse en líos.'],[YO,'Mi padre murió en el mar.'],['Berta','Eso dicen. Pregúntale a Tomás, el del faro. Pero con esa barca no llegas. Necesita una vela.']])
  E.berta=2;E.lealtadBerta=r?1:2;E.cap=max(E.cap,E.nivel?5:4);armarBarca();sigue();aviso('Berta se une: ahora la comida alimenta más');bien()}
async function hTomas(){foco=gente.tomas.position
  if(E.cap<5){await di('Tomás','El faro está cerrado. Vuelve cuando tengas una tripulación y un barco que lo parezca.');sigue();return}
  if(E.cap>=7){await di('Tomás',E.cap===7?'¿Qué haces aquí todavía? ¡A la niebla, corre!':'El mapa está incompleto. Tu padre siempre lo hacía todo a trozos.');sigue();return}
  if(!E.tomas){await charla([['Tomás','Esa cara… Pensé que eras un fantasma. Eres igual que él.'],[YO,'¿Conocías a mi padre?'],['Tomás','Fuimos la misma tripulación. Nos llamaban la Manada. Todos llevábamos esto.'],['Tomás','Un anillo de plata. Con un lobo.'],['Nilo','Ese es. ¡Ese es el anillo que vi!']]);const r=await di('Tomás','Entonces fue uno de los nuestros. Solo quedamos dos con anillo. Yo no he salido de aquí en diez años.',['¿Quién es el otro?','¿Mi padre está vivo?']);await di('Tomás',r?'Me pidió que no te lo dijera nunca. Así que no te lo voy a decir. Pero mírame la cara.':'El otro es tu padre.');E.tomas=1}
  E.cap=6;await di('Tomás','Partió su mapa en cuatro. El primer pedazo está en lo alto del faro, pero sin luz no se sube. Trae 5 de madera y enciéndelo. Te aviso: lo verá todo el mundo. También ellos.');sigue();aviso('Reúne 5 maderas y enciende el faro')}
async function encender(){if(E.nm<5)return aviso('Te faltan '+(5-E.nm)+' maderas');E.nm-=5;await telon('Cae la noche','Después de diez años, el faro vuelve a arder.',()=>{E.hora=.88;E.cap=7;E.mapa=1});[caza.x,caza.z]=[66,38];caza.modo=1;caza.perd=0;caza.frio=5;foco=faroG.position;bien();await charla([[YO,'Un trozo de pergamino. La letra es suya. «Si lees esto, ya te están buscando. Perdóname».'],['Nilo','¡Velas negras! ¡Vienen hacia la luz!'],['Berta','Al barco. Hay niebla al sureste, ahí no nos verán. ¡Corre!']]);sigue()}
async function finActo(){E.cap=8;caza.modo=0;[caza.x,caza.z]=[74,82];caza.frio=40;await telon('Fin del acto 1','«La huida»',null,2200);foco=null
  await charla([['Nilo','Ya no los oigo.'],['Berta','Respira. Hoy comemos todos.'],[YO,'Mi padre está vivo. Y mató al gobernador.'],['Berta','O alguien quiere que lo creas. Quedan tres pedazos de mapa.'],['Nilo','Entonces quedan tres islas. ¿Cómo nos llamamos? Toda tripulación tiene un nombre.'],[YO,'Manada.']]);await actoDos()}

// ---------- Guardias y persecución
let alerta=0
function vigilar(dt){
  let visto=0;const en=E.cap===0;for(const r of RONDAS){const on=r.tor?E.cap>=9&&hypot(pos().x-152,pos().z-40)<40&&!(r.tor===2&&E.vera===2):E.cap<2;r.o.visible=r.c.visible=on;if(!on)continue
    if(r.esp>0){r.esp-=dt}else{const [tx,tz]=r.p[r.i],d=hypot(tx-r.x,tz-r.z),m=r.v*dt;if(d<=m){r.x=tx;r.z=tz;if(r.i+r.d<0||r.i+r.d>=r.p.length){r.d*=-1;r.esp=1.1}r.i+=r.d}else{r.x+=(tx-r.x)/d*m;r.z+=(tz-r.z)/d*m;r.w=atan2(tx-r.x,tz-r.z)}}
    r.a+=wrap((r.w??0)-r.a,PI*2)*min(1,dt*4);r.o.position.set(r.x,SUELO+(r.esp>0?0:abs(sin(reloj*7))*.06),r.z);r.o.rotation.y=r.a
    const p=r.c.geometry.attributes.position;p.setXYZ(0,r.x,SUELO+.07,r.z);for(let i=0;i<=RAY;i++){const a=r.a-ANG+i/RAY*ANG*2;let l=0;while(l<ALC&&!pared(r.x+sin(a)*l,r.z+cos(a)*l))l+=.25;p.setXYZ(i+1,r.x+sin(a)*l,SUELO+.07,r.z+cos(a)*l)}p.needsUpdate=true
    if(E.pie&&(r.tor?!E.p2&&enPatio(E.x,E.z):en)){const dx=E.x-r.x,dz=E.z-r.z,d=hypot(dx,dz);if(d<ALC&&(d<.9||abs(wrap(atan2(dx,dz)-r.a,PI*2))<ANG)&&seVe(r.x,r.z,E.x,E.z)){visto=max(visto,d<2?3:1.5)}}
    r.c.material.color.set(alerta>.3?'#ff7a4d':'#ffe08a')}
  for(const l of LANCHAS){l.o.visible=l.c.visible=E.cap<2;if(E.cap>1)continue;const [tx,tz]=l.p[l.i],d=hypot(tx-l.x,tz-l.z);if(d<.4)l.i=(l.i+1)%l.p.length;else{l.x+=(tx-l.x)/d*1.7*dt;l.z+=(tz-l.z)/d*1.7*dt;l.a+=wrap(atan2(-(tz-l.z),tx-l.x)-l.a,PI*2)*min(1,dt*2)}flota(l.o,l.x,l.z,l.a);l.c.position.set(l.x,.42,l.z);if(E.cap===1&&!E.pie&&hypot(E.bx-l.x,E.bz-l.z)<l.R)visto=2}
  alerta=visto&&modo==='juego'?min(1,alerta+visto*dt):max(0,alerta-dt*.6);$('eye').hidden=alerta<.04||modo!=='juego';$('eye').lastChild.firstChild.style.transform=`scaleX(${alerta})`;if(visto&&floor(reloj*6)!==floor((reloj-dt)*6))tono(700,.06,.06,700,0,'square')
  if(alerta>=1&&modo==='juego'){alerta=0;tono(300,.5,.15,90,0,'sawtooth');if(E.cap>=9)telon('Te atraparon','Los guardias de Cosme te sacan a empujones. Se cobran la molestia de tu bolsa.',()=>{E.oro=floor(E.oro*.7);E.x=153;E.z=47},1500);else telon('Te atraparon',E.cap?'Las lanchas te rodean. Esta vez logras saltar por la borda.':'Te encierran en una celda. La cerradura es más vieja que tú.',()=>{if(E.cap===0){E.x=-9.8;E.z=-8}else{E.bx=17.6;E.bz=6.3;E.bh=0;vel=0}},1500)}
}
function cazar(dt){
  if(!E.cazador||modo!=='juego')return;caza.frio=max(0,caza.frio-dt);const p=pos(),d=hypot(p.x-caza.x,p.z-caza.z),dn=hypot(E.bx-NIEBLA.x,E.bz-NIEBLA.z),oculto=E.pie||dn<NIEBLA.r||hypot(E.bx-158,E.bz-44)<24||orilla(E.bx,E.bz)<1.2,ve=noche(E.hora)>.5?10:15
  if(caza.modo===0){if(!oculto&&d<ve&&!caza.frio){caza.modo=1;caza.perd=0;aviso('¡El Cazador te vio! Huye entre las rocas o baja a tierra.');tono(110,.9,.2,70,0,'sawtooth')}}
  else{caza.perd=oculto||d>24?caza.perd+dt:max(0,caza.perd-dt);if(caza.perd>(E.cap===7?1e9:5)){caza.modo=0;caza.frio=14;aviso('Lo perdiste. Por ahora.');bien()}}
  let tx,tz;if(caza.modo&&!(E.pie&&d<9)){tx=p.x;tz=p.z}else{const R=E.cap>=9?RUTA2:RUTA;[tx,tz]=R[caza.i%R.length];if(hypot(tx-caza.x,tz-caza.z)<4)caza.i=(caza.i+1)%R.length}
  guiar(caza,tx,tz,(caza.modo?[3.75,5.1,5.8][E.nivel]:2.6)*(caza.frio>10&&!caza.modo?.7:1),1.1,dt)
  if(!E.pie&&d<3.4&&caza.golpe!==1){caza.golpe=1;setTimeout(()=>caza.golpe=0,3500);E.casco-=28;const a=atan2(E.bz-caza.z,E.bx-caza.x);empuje=[cos(a)*9,sin(a)*9];tiembla=.7;tono(80,.5,.35,35,0,'sawtooth');aviso('¡Te embiste! Repara el barco con madera cuando estés a salvo.');hud()}
  if(E.cap===7&&!E.pie&&dn<NIEBLA.r*.6)finActo()
}
const sign=v=>v<0?-1:1
// Lleva un barco grande hacia un punto: rodea islas y no entra entre rocas.
function guiar(b,tx,tz,vm,giro,dt){let ux=tx-b.x,uz=tz-b.z,l=hypot(ux,uz)||1;ux/=l;uz/=l;const o=agua(b.x,b.z);if(o<6){const [gx,gz]=gradiente(agua,b.x,b.z),k=(6-o)/6*2.2,s=sign(gx*uz-gz*ux);ux+=gx*k-gz*s*k*.8;uz+=gz*k+gx*s*k*.8}
  b.a+=wrap(atan2(-uz,ux)-b.a,PI*2)*min(1,dt*giro);let nx=b.x+cos(b.a)*vm*dt,nz=b.z-sin(b.a)*vm*dt;if(agua(nx,nz)<2.2){const [gx,gz]=gradiente(agua,nx,nz),f=2.2-agua(nx,nz);nx+=gx*f;nz+=gz*f}b.x=nx;b.z=nz}

// ---------- Movimiento
let empuje=[0,0],tiembla=0,reloj=0,paso=0,cara=0
const flota=(o,x,z,a,k=1)=>{o.position.set(x,ola(x,z),z);o.rotation.set((ola(x,z+1)-ola(x,z-1))*.3*k,a,(ola(x+1.5,z)-ola(x-1.5,z))*.28*k)}
function mover(dt){
  const [dx,dz,m]=rumbo()
  if(E.pie){const v=3.7*m*dt;if(m){cara+=wrap(atan2(dx,dz)-cara,PI*2)*min(1,dt*14);paso+=dt*m;if(pisable(E.x+dx*v,E.z))E.x+=dx*v;if(pisable(E.x,E.z+dz*v))E.z+=dz*v}else paso=0;return}
  if(m){const t=wrap(atan2(-dz,dx)-E.bh,PI*2);E.bh+=clamp(t,-2.3*dt,2.3*dt);const w=E.nivel?1+.18*cos(E.bh-.9):1,mx=[4,5.5,6.4][E.nivel]*w*m*max(.25,cos(t));vel+=(mx-vel)*min(1,dt*1.5)}else vel*=1-min(1,dt*.7)
  let nx=E.bx+(cos(E.bh)*vel+empuje[0])*dt,nz=E.bz+(-sin(E.bh)*vel+empuje[1])*dt;empuje=empuje.map(q=>q*(1-min(1,dt*3)));const r=[.8,1,1.25][E.nivel];for(let i=0;i<2;i++){const d=agua(nx,nz);if(d<r){const [gx,gz]=gradiente(agua,nx,nz);nx+=gx*(r-d);nz+=gz*(r-d);if(vel>3){E.casco-=vel*.6;tono(100,.15,.15,60);hud()}vel*=.9}}
  const X1=E.cap<9?126:LIM.x1,Z1=E.cap<9?112:LIM.z1;if(nx<LIM.x0||nx>X1||nz<LIM.z0||nz>Z1){nx=clamp(nx,LIM.x0,X1);nz=clamp(nz,LIM.z0,Z1);if($('toast').hidden)aviso('Más allá empieza otro mar. Todavía no.')}
  if(E.cap>=2&&caja(nx,nz)<14){const [gx,gz]=gradiente(caja,nx,nz);nx+=gx*(14-caja(nx,nz))*.1;nz+=gz*(14-caja(nx,nz))*.1;if($('toast').hidden)aviso('El puerto está lleno de guardias. Mejor no volver.')}
  E.bx=nx;E.bz=nz;if(vel>1&&floor(reloj*7)!==floor((reloj-dt)*7)){const e=estela[ie++%estela.length],s=ie%2?1:-1,L=[1.3,1.9,2.6][E.nivel];e.t=0;e.o.position.set(nx-cos(E.bh)*L+sin(E.bh)*s*.4,0,nz+sin(E.bh)*L+cos(E.bh)*s*.4)}
  for(const c of cajas)if(c.on&&hypot(c.x-nx,c.z-nz)<1.6){c.on=false;if(c.t===0){E.nm++;aviso('+1 madera')}else if(c.t===1){E.na++;aviso('+1 agua')}else{E.nc++;aviso('+1 comida')}tono(520,.15,.1,780);hud()}
}
function transitar(){if(modo!=='juego')return;if(E.cap===1&&hypot(E.bx-15,E.bz)>31){alerta=0;E.cap=2;telon('Amanece','Remaste toda la noche. No queda nada de comer y la boca te sabe a sal. A lo lejos se ve una palmera.',()=>{E.hora=.3;E.bx=max(E.bx,34);E.bz=clamp(E.bz,-6,24);E.agua=min(E.agua,58);E.comida=min(E.comida,62)})}}

// ---------- Objetivo
function meta(){
  const s=(c,x,z)=>[c,x,z];let m
  if(E.cap===0)m=s('Llega al muelle sin que te vean',E.bx,E.bz);else if(E.cap===1)m=s('Sal de la bahía',28,30);else if(E.cap===2)m=s(E.pie?'Mira quién hay en la isla':'Rema hasta la isla',52.2,17.4)
  else if(E.cap===3){if(!E.nilo)m=s('Habla con el niño de Cayo Palmera',52.2,17.4);else if(E.berta===1&&E.nc<3){const p=peces.filter(q=>q.q).sort((a,b)=>hypot(a.x-pos().x,a.z-pos().z)-hypot(b.x-pos().x,b.z-pos().z))[0];m=s('Consigue comida: '+E.nc+' de 3',p?.x??41.9,p?.z??58.7)}else m=s(E.berta?'Lleva la comida a Berta':'Busca a Berta en la cala',41.9,58.7)}
  else if(E.cap===4){if(E.nm<6){m=s('Reúne madera: '+E.nm+' de 6',...cerca('madera'))}else m=s('Pon la vela, junto a tu barco en tierra',E.bx,E.bz)}
  else if(E.cap===5)m=s('Navega a Punta Faro',84.8,53.4);else if(E.cap===6)m=E.nm<5?s('Madera para el faro: '+E.nm+' de 5',...cerca('madera')):s('Enciende el faro',83.4,51.9);else if(E.cap===7)m=E.pie?s('¡Al barco!',E.bx,E.bz):s('¡Piérdelos en la niebla!',NIEBLA.x,NIEBLA.z);else m=metaActos(s)
  return m
}
function cerca(t){const p=pos();let b=[pos().x,pos().z],d=1e9;COSAS.forEach((q,i)=>{if((q.t===t||(q.t==='cofre'))&&!vacia(i)){const e=hypot(q.x-p.x,q.z-p.z);if(e<d){d=e;b=[q.x,q.z]}}});return b}
function hud(){const b=(i,v)=>{const e=$(i);e.lastChild.firstChild.style.transform=`scaleX(${clamp(v/100,0,1)})`;e.classList.toggle('low',v<25)};b('bv',E.vida);b('bc',E.comida);b('ba',E.agua);b('bb',E.casco);$('nc').textContent=E.nc;$('na').textContent=E.na;$('nm').textContent=E.nm;$('no').textContent=E.oro;$('oro').hidden=E.cap<9;$('bars').hidden=$('inv').hidden=E.cap<2;$('goal').style.top=E.cap<2?'var(--st)':''}

// ---------- Cuadro a cuadro
const mira=new T.Vector3(),va=new T.Vector3(),c1=new T.Color();let zoom=8,panel=0,gris=E.cap===7?1:0
function colocar(){
  yo.visible=!!E.pie;yo.position.set(E.x,SUELO+(paso?abs(sin(paso*11))*.09:0)-(muelle(E.x,E.z)&&!enPuerto(E.x,E.z)?.05:0),E.z);yo.rotation.y=cara;flota(barca,E.bx,E.bz,E.bh);const t=barca.getObjectByName('tim');if(t)t.visible=!E.pie
  gente.nilo.visible=E.nilo!==2;gente.berta.visible=E.berta!==2
}
function cielo(){
  let i=0;while(i<HORAS.length-2&&HORAS[i+1][0]<=E.hora)i++;const a=HORAS[i],b=HORAS[i+1],k=(E.hora-a[0])/(b[0]-a[0]||1),l=(c,n)=>c.copy(a[n]).lerp(b[n],k)
  const g=c1.set('#22404f');l(mar.uH.value,1).lerp(g,gris*.7);l(mar.uO.value,2).lerp(g,gris*.4);l(hemi.color,3);l(hemi.groundColor,4);hemi.intensity=a[5]+(b[5]-a[5])*k;l(sol.color,6);sol.intensity=(a[7]+(b[7]-a[7])*k)*(1-gris*.35);scene.background.copy(mar.uH.value)
  const n=max(noche(E.hora),gris*.6),p=pos();luces.forEach(q=>q.intensity=0);if(n>.05){const ch=cos(E.bh),sh=sin(E.bh);if(lampB)luces[0].position.set(E.bx+ch*lampB[0],1.9,E.bz-sh*lampB[0]);luces[0].intensity=E.cap?n*1.3:n*.4
    if(E.cap<2)[...RONDAS].sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z)).slice(0,1).forEach(r=>{luces[1].position.set(r.x,2.2,r.z);luces[1].intensity=n});FAROLES.map(f=>[hypot(f[0]-p.x,f[2]-p.z),f]).sort((a,b)=>a[0]-b[0]).slice(0,2).forEach(([d,f],j)=>{if(d<24){luces[2+j].position.set(...f);luces[2+j].intensity=n*1.2}})}
}
function ambiente(dt){
  const p=pos();gris+=((E.cap===7||E.cap===12?1:E.cap===14?.8:E.cap===13?.25:0)-gris)*min(1,dt*.6);mar.uA.value=.1+gris*.14;lluvia.visible=gris>.15;if(lluvia.visible){for(let i=0;i<NL;i++){const y=13-((rnd(i)*13+reloj*13)%13),x=mira.x+rnd(i+300)*34-17,z=mira.z+rnd(i+600)*34-17;llP.set([x,y,z,x+.1,y+.6,z+.1],i*6)}llG.attributes.position.needsUpdate=true;lluvia.material.opacity=gris*.5}
  for(const e of estela){e.t+=dt;e.o.visible=e.t<2.2;if(e.o.visible){e.o.position.y=ola(e.o.position.x,e.o.position.z)+.06;e.o.scale.setScalar(.35+e.t*.55);e.o.material.opacity=.5*(1-e.t/2.2)}}
  // Cajas a la deriva: aparecen cerca, siempre en mar abierto
  if(E.cap>=2)for(const c of cajas){if(!c.on||hypot(c.x-p.x,c.z-p.z)>42){if(Math.random()<dt*.35||!c.x){const a=Math.random()*PI*2,r=17+Math.random()*20,x=p.x+cos(a)*r,z=p.z+sin(a)*r;if(agua(x,z)>1.5&&x>LIM.x0&&x<LIM.x1&&z>LIM.z0&&z<LIM.z1&&caja(x,z)>15){c.x=x;c.z=z;c.on=true}}}c.o.visible=c.on;if(c.on)flota(c.o,c.x,c.z,c.n+reloj*.1,2)}else cajas.forEach(c=>c.o.visible=false)
  peces.forEach((q,i)=>{if(!q.q&&(q.esp-=dt)<=0)q.q=3;q.o.visible=q.q>0&&E.cap>=2;q.o.position.set(q.x,ola(q.x,q.z)+abs(sin(reloj*1.6+i))*.45-.1,q.z);q.o.rotation.y=reloj*1.1+i});gaviotas.forEach((g,i)=>{const I=i<4?ISLAS[i%3].c[0]:PESCA[i%PESCA.length],a=reloj*.35+i*1.7,r=4+i%3;g.position.set(I[0]+cos(a)*r,5+i%3+sin(reloj+i)*.3,I[1]+sin(a)*r);g.rotation.y=-a-PI/2;g.visible=noche(E.hora)<.5&&E.cap>=2})
  COSAS.forEach((q,i)=>{const v=vacia(i);q.fr.visible=!v;if(q.t==='madera')q.o.visible=!v;if(q.t==='cofre')q.o.children[0].material=v?apagado:solid})
  faroG.visible=E.cap>=7;faroG.rotation.y=reloj*.6;hazM.opacity=.1+.2*noche(E.hora)+gris*.12;caza.o.visible=E.cazador>0||E.cap>=13&&!(E.cap===14&&E.fin===1)&&!(E.cap===15&&E.fin!==2);ambienteActos(dt);bruma.children.forEach((o,i)=>o.position.y=.9+rnd(i)+sin(reloj*.5+i)*.3);if(E.cazador)flota(caza.o,caza.x,caza.z,caza.a,.5)
  for(const [k,g] of Object.entries(gente)){const d=hypot(E.x-g.position.x,E.z-g.position.z);if(E.pie&&d<7)g.rotation.y+=wrap(atan2(E.x-g.position.x,E.z-g.position.z)-g.rotation.y,PI*2)*min(1,dt*5);g.position.y=SUELO+abs(sin(reloj*2.2+k.length))*.04}
}
const apagado=new T.MeshLambertMaterial({color:'#6a5040'})
let ant=0,lento=0,nf=0,tg=0,ratio=min(devicePixelRatio||1,1.75)
function talla(){ren.setPixelRatio(ratio);ren.setSize(innerWidth,innerHeight,false)}
function camara(dt){
  const p=pos(),as=innerWidth/innerHeight,h=modo==='habla',mn=modo==='menu';if(foco&&h)va.set((foco.x+p.x)/2,min(3,foco.y+.7),(foco.z+p.z)/2);else if(E.pie||mn)va.set(p.x,.8,p.z);else va.set(p.x+cos(E.bh)*vel*.45,.8,p.z-sin(E.bh)*vel*.45)
  const q=1-Math.exp(-dt*4);mira.lerp(va,q);const z=(h?(foco?.zoom||(foco===faroG.position?8:4.6)):mn?9:E.pie?7:bat.on?13:peligro()?11.5:9.5+E.nivel*.4)*(as<.8?1.25:1);zoom+=(z-zoom)*(1-Math.exp(-dt*2.5));const pn=h?$('box').offsetHeight:mn?$('menu').offsetHeight:0;panel+=(pn/innerHeight*zoom-panel)*q
  Object.assign(cam,{left:-zoom*as,right:zoom*as,top:zoom-panel,bottom:-zoom-panel});cam.updateProjectionMatrix();tiembla=max(0,tiembla-dt);const s=calm?0:tiembla*.35;cam.position.set(mira.x+60+sin(reloj*70)*s,mira.y+50,mira.z+60+sin(reloj*83)*s);cam.lookAt(mira.x+sin(reloj*70)*s,mira.y,mira.z+sin(reloj*83)*s)
  sol.position.set(mira.x-14,34,mira.z+20);sol.target.position.set(mira.x,0,mira.z);if(nf%15===0||modo==='telon')cercanas(mira.x,mira.z);marO.position.set(round(mira.x/CEL)*CEL,0,round(mira.z/CEL)*CEL)
}
function simular(dt){ // reglas del juego, sin dibujar
  mover(dt);vigilar(dt);if(modo!=='juego')return;necesidades(dt);if(modo!=='juego')return;transitar();if(modo==='juego')cazar(dt);if(modo==='juego')pasoActos(dt)
}
function cuadro(n){
  requestAnimationFrame(cuadro);const raw=(n-ant)/1000,dt=min(.05,raw);ant=n;reloj+=dt;mar.uT.value=reloj
  if(modo==='juego'){simular(dt);acc=buscar();$('act').hidden=!acc;if(acc)$('act').textContent=acc.t
    const [t,x,z]=meta(),p=pos();if($('gt').textContent!==t)$('gt').textContent=t;$('arrow').style.display=isNaN(x)?'none':'';const a=x-p.x,b=z-p.z;$('arrow').style.transform=`rotate(${atan2((a-b)*.707,-(a+b)*.707*.51)}rad)`;aro.visible=!!acc&&acc.fn!==bajar;if(acc)aro.position.set(acc.x,E.pie?SUELO+.1:.35,acc.z);aro.scale.setScalar(1+sin(reloj*5)*.1);if((tg+=dt)>.25){tg=0;hud()}if(floor(reloj/6)!==floor((reloj-dt)/6))guardar()}
  else{aro.visible=false;if(modo==='pesca'){pez.t+=dt;const u=(pez.t*pez.v)%2;pez.m=(u<1?u:2-u)*100;$('fm').style.left=pez.m+'%'}if(modo!=='pausa')vigilar(modo==='menu'||modo==='habla'?dt:0)}
  colocar();cielo();ambiente(dt);camara(dt);musica()
  // Si el móvil va justo, baja la resolución antes que los fotogramas. Va antes de dibujar: cambiar el tamaño borra el lienzo.
  if(raw<.2){lento+=raw;if(++nf===90){if(lento/nf>.026){if(ratio>.9){ratio=max(.9,ratio*.8);talla()}else if(sol.castShadow){sol.castShadow=false}}nf=lento=0}}
  ren.render(scene,cam)
}

// ---------- Menú, pausa y actualizaciones
function pausa(){if(modo!=='juego')return;guardar();modo='pausa';parar();$('hud').hidden=true;$('menu').hidden=false;$('mt').textContent='Día '+E.dia+'. Tu partida se guarda sola.';$('play').textContent='Seguir';$('fresh').hidden=false}
function empezar(){sonido();$('menu').hidden=true;$('hud').hidden=false;const p=modo==='pausa';modo='juego';hud();if(!p&&E.cap===0&&!E.intro){E.intro=1;foco=null;charla([['Guardia','¡El gobernador ha muerto! ¡Cierren el puerto! ¡Busquen la capucha roja!'],[YO,'La capucha roja es la mía. Y yo no he hecho nada.'],[YO,'Hay una barca en el muelle. Si esquivo las antorchas, llego.']]).then(()=>{sigue();aviso(matchMedia('(pointer:coarse)').matches?'Arrastra el dedo para moverte. No pises la luz de los guardias.':'Muévete con WASD. No pises la luz de los guardias.',7000)})}
  else if(!p)retomar()}
$('play').onclick=empezar;$('pause').onclick=pausa
$('snd').onclick=()=>{mudo=!mudo;if(vol)vol.gain.value=mudo?0:.6;$('snd').textContent='Sonido: '+(mudo?'no':'sí');$('snd').setAttribute('aria-pressed',!mudo)}
let seguro=false;$('fresh').onclick=()=>{if(!seguro){seguro=true;$('fresh').textContent='¿Borrar esta partida? Toca otra vez';setTimeout(()=>{seguro=false;$('fresh').textContent='Partida nueva'},4000);return}seguro=false;$('fresh').textContent='Partida nueva';E=nuevo();alerta=vel=gris=0;finBatalla();Object.assign(caza,{x:112,z:20,modo:0,frio:0,i:0});armarBarca();guardar();colocar();mira.set(E.x,.8,E.z);modo='menu';empezar()}
if(hay){$('play').textContent='Continuar';$('fresh').hidden=false;$('mt').textContent='Día '+E.dia+'. La manada te espera.'+(E.finales?' Finales vistos: '+nFinales()+' de 3.':'')}
$('ver').textContent='Versión '+VERSION.name+' · Actos 1, 2 y 3'
// La app de Android llama aquí con {name,notas} si hay versión nueva, o null si no la hay.
window.manadaUpdate=v=>{if(v){$('up').hidden=false;$('un').textContent='Hay una versión nueva: '+v.name+'. '+(v.notas||'');$('ub').textContent='Actualizar';$('ub').disabled=false;$('chk').hidden=true}else{$('chk').textContent='Tienes la última versión'}}
window.manadaError=s=>{$('chk').textContent='Buscar actualización';$('ub').disabled=false;$('ub').textContent='Reintentar';$('ver').textContent='Versión '+VERSION.name+' · '+s}
window.manadaAtras=()=>{if(modo==='juego'){pausa();return true}return false}
if(App){$('chk').hidden=false;$('chk').onclick=()=>{$('chk').textContent='Buscando…';App.buscar()};$('ub').onclick=()=>{guardar();$('ub').disabled=true;$('ub').textContent='Descargando…';App.instalar()}}
addEventListener('resize',()=>{talla();ren.render(scene,cam)});addEventListener('pagehide',guardar)
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(modo!=='menu')guardar();if(modo==='juego')pausa();ac?.suspend()}else ac?.resume()})
