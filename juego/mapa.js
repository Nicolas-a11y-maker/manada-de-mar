'use strict'
// El mapa. Empieza en blanco: solo se dibuja por donde ya pasaste. E.vis guarda, por cuadros de 10, lo que ya se vio
const MA={x:-70,z:-270,c:10,w:71,h:85},VE=23
let visN=0
// El mapa creció (1.15): lo ya descubierto pasa a la hoja nueva, fila por fila
if(E.vis.length===45*63)E.vis=Array.from({length:MA.h},(_,j)=>E.vis.slice(j*45,j*45+45).padEnd(MA.w,'0')).join('')
function destapar(x,z,r){const v=E.vis.length===MA.w*MA.h?[...E.vis]:Array(MA.w*MA.h).fill('0');let c=0;for(let j=max(0,floor((z-r-MA.z)/MA.c));j<=min(MA.h-1,(z+r-MA.z)/MA.c);j++)for(let i=max(0,floor((x-r-MA.x)/MA.c));i<=min(MA.w-1,(x+r-MA.x)/MA.c);i++){const k=j*MA.w+i;if(v[k]==='0'&&hypot(MA.x+(i+.5)*MA.c-x,MA.z+(j+.5)*MA.c-z)<r){v[k]='1';c++}}if(c||E.vis.length!==v.length)E.vis=v.join('');return c}
const visto=(x,z)=>E.vis[floor((z-MA.z)/MA.c)*MA.w+floor((x-MA.x)/MA.c)]==='1'
// Quien ya venía jugando no empieza de cero: se destapa por donde la historia lo llevó
const PASADO=[[0,-20,0],[2,20,20],[3,66,20],[4,51,78],[6,113,73],[9,150,90],[9,216,58],[13,325,218],[16,110,-74],[17,84,-97],[17,142,-94],[17,130,-124],[19,140,-217],[21,54,210],[21,38,206],[27,0,0],[32,216,228],[36,310,325]]
function explorar(){if(E.dentro)return;if(!E.vis){for(const [c,x,z] of PASADO)if(E.cap>=c)destapar(x,z,30);if(E.cap>=9){for(const [ok,x,z] of[[E.p3,204,166],[E.p4,262,146]])if(ok)destapar(x,z,30)}}const p=pos();destapar(p.x,p.z,E.rincon&8&&!E.pie?32:VE)}
function porciento(){let n=0,t=0;for(let j=0;j<MA.h;j++)for(let i=0;i<MA.w;i++){const x=MA.x+(i+.5)*MA.c,z=MA.z+(j+.5)*MA.c;if(TIERRA.slice(0,-1).some(([a,b,r])=>a>-65&&hypot(a-x,b-z)<r+12)){t++;if(E.vis[j*MA.w+i]==='1')n++}}return round(n/t*100)}

const carta=document.createElement('div');carta.id='carta';carta.hidden=true;carta.setAttribute('role','dialog');carta.setAttribute('aria-label','Mapa');carta.innerHTML='<canvas id="cartaC" aria-label="Mapa del mar que ya recorriste"></canvas><p id="cartaT"></p><div id="cartaB"><button id="cartaY">Dónde estoy</button><button id="cartaX">Cerrar</button></div>';document.body.append(carta)
let mundoM=null;const K2=3.2,vm={x:0,z:0,k:3},nombresM=[]
// El dibujo entero se hace una vez, a tinta y acuarela; encima va la niebla de lo que falta
function pintarMundo(){const c=document.createElement('canvas');c.width=MA.w*MA.c*2.6;c.height=MA.h*MA.c*2.6;const g=c.getContext('2d');g.scale(2.6/K2,2.6/K2);const W_=MA.w*MA.c*K2,H_=MA.h*MA.c*K2,X=x=>(x-MA.x)*K2,Z=z=>(z-MA.z)*K2;g.fillStyle='#a9c9bd';g.fillRect(0,0,W_,H_)
  {const d=g.createLinearGradient(0,Z(-60),0,Z(0));d.addColorStop(0,'#c9dde0');d.addColorStop(1,'#c9dde000');g.fillStyle=d;g.fillRect(0,0,W_,Z(0))}
  g.strokeStyle='#5e8f8a55';g.lineWidth=2;for(let k=0;k<2000;k++){const x=rnd(k)*W_,y=rnd(k+.5)*H_;g.beginPath();g.moveTo(x-9,y);g.quadraticCurveTo(x-4.5,y-6,x,y);g.quadraticCurveTo(x+4.5,y-6,x+9,y);g.stroke()}
  const grupos=[[PLAYA,'',-15,-6],...ISLAS.map(I=>[I.c,I.t||'',0,0,I])],mancha=(cs,d,col)=>{g.fillStyle=col;for(const [x,z,r] of cs){g.beginPath();for(let a=0;a<=40;a++){const u=a/40*PI*2,q=(r+d+(azar2(x+cos(u)*r*.4,z+sin(u)*r*.4)-.5)*1.6)*K2;g.lineTo(X(x)+cos(u)*q,Z(z)+sin(u)*q)}g.fill()}}
  for(const [cs] of grupos){mancha(cs,3.2,'#8fb8ad');mancha(cs,1.7,'#7aa89f')}
  for(const [cs,t] of grupos){mancha(cs,.55,'#5b3a22');mancha(cs,0,t==='hielo'?'#f7f4ea':t==='fuego'?'#8d6d5c':'#e9cf95');mancha(cs,-1.5,t==='hielo'?'#e4ecef':t==='fuego'?'#6f544c':'#a8b872')}
  g.fillStyle='#d3bd90';g.fillRect(X(-9),Z(-10),X(PX)-X(-9),Z(12)-Z(-10));g.fillStyle='#8a5a3a';g.fillRect(X(PX),Z(3),X(20)-X(PX),Z(5)-Z(3))
  g.strokeStyle='#cdb07a';g.lineCap=g.lineJoin='round';for(const [w,...p] of CALLES){g.lineWidth=w*K2*1.3;g.beginPath();p.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke()}
  const casa=(x,z,w,c)=>{const q=w*K2*.52;g.fillStyle='#3a2413';g.fillRect(X(x)-q-1.2,Z(z)-q*.7-1.2,q*2+2.4,q*1.7+2.4);g.fillStyle='#f3dfb4';g.fillRect(X(x)-q,Z(z)-q*.2,q*2,q*1.1);g.fillStyle=c;g.beginPath();g.moveTo(X(x)-q*1.25,Z(z)-q*.1);g.lineTo(X(x),Z(z)-q*1.2);g.lineTo(X(x)+q*1.25,Z(z)-q*.1);g.fill()}
  for(const [x,z,w] of CASITAS)casa(x,z,w,['#b5432e','#8f3b3b','#c4683a'][floor(abs(x*3))%3]);for(const [x,z] of[[84,52],[215,49],[222,52],[224,65],[211,66],[206,62],[229,71],[283,166],[290,160],[302,178],[276,240],[284,245],[292,244]].filter(([x,z])=>orilla(x,z)<-1))casa(x,z,2.6,'#8f3b3b');for(const I of ISLAS)for(const [i,[x,z,w]] of (I.casas||[]).entries())casa(x,z,w,I.tejas[i%I.tejas.length])
  g.lineWidth=1.8*K2;g.strokeStyle='#8a5a3a';for(const [x,z,u,v] of PUENTES){g.beginPath();g.moveTo(X(x),Z(z));g.lineTo(X(u),Z(v));g.stroke()}
  for(const [x,z,r] of IGLESIAS_M){g.fillStyle='#3a2413';g.fillRect(X(x)-9,Z(z)-9,18,20);g.fillStyle='#efe6d2';g.fillRect(X(x)-7.5,Z(z)-6,15,15.500);g.fillStyle='#5b6a8c';g.beginPath();g.moveTo(X(x)-10,Z(z)-5);g.lineTo(X(x),Z(z)-16);g.lineTo(X(x)+10,Z(z)-5);g.fill();g.strokeStyle='#3a2413';g.lineWidth=2;g.beginPath();g.moveTo(X(x),Z(z)-25);g.lineTo(X(x),Z(z)-15);g.moveTo(X(x)-4,Z(z)-21);g.lineTo(X(x)+4,Z(z)-21);g.stroke()}
  {const [x,z]=VOLCAN;g.fillStyle='#4b3a40';g.beginPath();g.moveTo(X(x)-24,Z(z)+15);g.lineTo(X(x)-6,Z(z)-20);g.lineTo(X(x)+6,Z(z)-20);g.lineTo(X(x)+24,Z(z)+15);g.fill();g.fillStyle='#ff7a2a';g.fillRect(X(x)-6,Z(z)-22,12,5)}
  g.fillStyle='#5b4a3a';for(const [x,z,r] of ROCAS){g.beginPath();g.arc(X(x),Z(z),r*K2*.8,0,7);g.fill()}
  // Borde a tinta en las letras del papel
  return c}
const IGLESIAS_M=[[IGLESIA[0],IGLESIA[1]],[216.7,65.6],[313.6,227.9],[461.6,42.4]]
function nieblaMapa(){const c=document.createElement('canvas');c.width=MA.w;c.height=MA.h;const g=c.getContext('2d'),d=g.createImageData(MA.w,MA.h);for(let i=0;i<MA.w*MA.h;i++){const k=i*4,q=rnd(i)*14;d.data[k]=205+q;d.data[k+1]=172+q;d.data[k+2]=118+q;d.data[k+3]=E.vis[i]==='1'?0:255}g.putImageData(d,0,0);return c}
let nieblaMp=null,volverM=null
function abrirMapa(vuelta=seguir){if(vuelta===seguir&&(modo!=='juego'||ocupado))return;explorar();guardar();modo='pausa';parar();$('hud').hidden=true;cerrar();mundoM||=pintarMundo();nieblaMp=nieblaMapa();volverM=vuelta;pagina='mapa';vuelve=cerrarMapa;carta.hidden=false;suena('pagina');const p=E.dentro?{x:E.sale[0],z:E.sale[1]}:pos();vm.k=innerHeight/130;vm.x=p.x;vm.z=p.z;dibujarMapa();$('cartaX').focus({preventScroll:true})}
function cerrarMapa(){carta.hidden=true;pagina=null;volverM()}
// Un punto del mundo, en la pantalla
const enMapa=(x,z)=>[innerWidth/2+(x-vm.x)*vm.k,innerHeight/2+(z-vm.z)*vm.k]
function dibujarMapa(){if(carta.hidden)return;const c=$('cartaC'),r=min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(c.width!==round(W*r)||c.height!==round(H*r)){c.width=round(W*r);c.height=round(H*r)}const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);const m0=min(W/(MA.w*MA.c),H/(MA.h*MA.c))*.94;vm.k=clamp(vm.k,m0,H/55);vm.x=clamp(vm.x,MA.x,MA.x+MA.w*MA.c);vm.z=clamp(vm.z,MA.z,MA.z+MA.h*MA.c)
  g.fillStyle='#d4b37d';g.fillRect(0,0,W,H);const [x0,y0]=enMapa(MA.x,MA.z),w=MA.w*MA.c*vm.k,h=MA.h*MA.c*vm.k;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(mundoM,x0,y0,w,h);g.drawImage(nieblaMp,x0,y0,w,h)
  // Lo que falta: papel viejo con ondas y signos de pregunta
  g.save();g.globalAlpha=.55;g.strokeStyle='#a5804a';g.fillStyle='#9a7440';g.lineWidth=1.2;g.textAlign='center';for(let j=0;j<MA.h;j+=2)for(let i=(j>>1)%2;i<MA.w;i+=2){if(E.vis[j*MA.w+i]==='1')continue;const [x,y]=enMapa(MA.x+(i+.5)*MA.c,MA.z+(j+.5)*MA.c);if(x<-20||y<-20||x>W+20||y>H+20)continue;const q=vm.k*2.2;if(rnd(i*7+j)<.12){g.font=`400 ${max(12,vm.k*6)}px Pirata,serif`;g.fillText('?',x,y+q)}else{g.beginPath();g.moveTo(x-q,y);g.quadraticCurveTo(x-q/2,y-q*.6,x,y);g.quadraticCurveTo(x+q/2,y-q*.6,x+q,y);g.stroke()}}g.restore()
  const sombra=(t,x,y,s,col='#3a2413')=>{g.font=`400 ${s}px Pirata,serif`;g.textAlign='center';g.lineWidth=4;g.strokeStyle='#f6e8c4d9';g.lineJoin='round';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)}
  // Primero los puertos; de lejos, el nombre que taparía a otro espera a que te acerques
  const s=clamp(vm.k*4.4,15,25),puestos_=[],rotulo=(n,x,z,s)=>{const [X,Y]=enMapa(x,z);g.font=`400 ${s}px Pirata,serif`;const w=g.measureText(n).width/2+4;if(puestos_.some(q=>abs(q[0]-X)<q[2]+w&&abs(q[1]-Y)<s))return;puestos_.push([X,Y,w]);sombra(n,X,Y,s)}
  if(visto(-20,0))rotulo('El Puerto',-26,31,s*1.15);const es=I=>Object.values(PUERTOS_F).some(q=>q[0]===I.n);for(const I of [...ISLAS].sort((a,b)=>es(b)-es(a)))if(I.n!=='Islote'&&visto(...I.c[0]))rotulo(I.n,I.c[0][0],max(...I.c.map(c=>c[1]+c[2]))+5,s)
  if(E.cap>=11&&E.cap<13&&visto(LOBO.x,LOBO.z)){const [x,y]=enMapa(LOBO.x,LOBO.z);sombra('La tormenta',x,y,s,'#8e2b1c')}
  if(E.reliq>>2&1){g.textAlign='center';g.textBaseline='middle';RELIQ.forEach(([a,b],i)=>{if(!hayR(i))return;const [x,y]=enMapa(a,b);sombra('✕',x,y,clamp(vm.k*4.4,18,28),'#2f7f86')});g.textBaseline='alphabetic'}
  // El barco, tú y a dónde vas
  const {hora}=E,barc=enMapa(E.bx,E.bz),yo_=E.dentro?enMapa(...E.sale):enMapa(pos().x,pos().z),t=clamp(vm.k*3.6,15,26);const [mt,mx,mz]=E.dentro?['Sal cuando quieras',NaN,0]:meta()
  if(!isNaN(mx)){let [x,y]=enMapa(mx,mz);const f=x<26||y<26||x>W-26||y>H-26;x=clamp(x,26,W-26);y=clamp(y,26,H-26);g.lineWidth=5;g.strokeStyle='#f6e8c4';for(const col of['#f6e8c4','#c4411b']){g.strokeStyle=col;g.lineWidth=col==='#c4411b'?4:8;g.lineCap='round';g.beginPath();g.moveTo(x-8,y-8);g.lineTo(x+8,y+8);g.moveTo(x+8,y-8);g.lineTo(x-8,y+8);g.stroke()}}
  g.save();g.translate(...barc);g.rotate(-E.bh);g.fillStyle='#5b3a22';g.strokeStyle='#fdf0d5';g.lineWidth=2.5;g.beginPath();g.moveTo(t*.75,0);g.quadraticCurveTo(t*.2,-t*.42,-t*.6,-t*.3);g.lineTo(-t*.6,t*.3);g.quadraticCurveTo(t*.2,t*.42,t*.75,0);g.closePath();g.stroke();g.fill();g.fillStyle='#fdf0d5';g.fillRect(-t*.1,-t*.34,t*.16,t*.68);g.restore()
  if(E.pie){g.fillStyle='#c4411b';g.strokeStyle='#fdf0d5';g.lineWidth=3;g.beginPath();g.arc(...yo_,t*.32,0,7);g.stroke();g.fill()}sombra('Tú',yo_[0],yo_[1]-t*.75,clamp(s,16,22),'#c4411b')
  $('cartaT').textContent=mt+' · Mapa descubierto: '+porciento()+' %'
  // Rosa de los vientos
  g.save();g.translate(W-58,66);for(let i=0;i<8;i++){g.rotate(PI/4);g.fillStyle=i%2?'#8e2b1c':'#3a2413';g.beginPath();g.moveTo(0,i%2?-34:-22);g.lineTo(6,-6);g.lineTo(0,0);g.lineTo(-6,-6);g.fill()}g.restore();sombra('N',W-58,26,18)}
{const c=$('cartaC'),D_=new Map();let d0=0;c.addEventListener('pointerdown',e=>{try{c.setPointerCapture(e.pointerId)}catch{}D_.set(e.pointerId,[e.clientX,e.clientY]);d0=0});c.addEventListener('pointermove',e=>{const a=D_.get(e.pointerId);if(!a)return;const n=[e.clientX,e.clientY];if(D_.size===1){vm.x-=(n[0]-a[0])/vm.k;vm.z-=(n[1]-a[1])/vm.k}D_.set(e.pointerId,n);if(D_.size===2){const [p,q]=[...D_.values()],d=hypot(p[0]-q[0],p[1]-q[1]);if(d0)vm.k*=d/d0;d0=d}dibujarMapa()});for(const t of['pointerup','pointercancel'])c.addEventListener(t,e=>{D_.delete(e.pointerId);d0=0});c.addEventListener('wheel',e=>{vm.k*=Math.exp(-e.deltaY*.0015);dibujarMapa()},{passive:true})}
$('cartaX').onclick=()=>{suena('boton');cerrarMapa()};$('cartaY').onclick=()=>{const p=E.dentro?{x:E.sale[0],z:E.sale[1]}:pos();vm.x=p.x;vm.z=p.z;vm.k=innerHeight/90;dibujarMapa()}
addEventListener('resize',dibujarMapa);alTocar('mapaB',()=>abrirMapa())
