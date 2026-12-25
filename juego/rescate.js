'use strict'
// El rescate de la plaza. A Candelario, el farolero, lo enjaularon por apagar las luces para que escaparas.
// Se saca como quieras: la llave del carcelero dormido, forzar el candado (y rezar), o un barril que se lleva a todos a mirar. O te vas sin él.
// E.preso: 0 no lo sabes, 1 sigue en la jaula, 2 tienes la llave, 3 libre, 4 te fuiste sin él
const JAULA=[-10.8,.4],DORMILON=[-12.7,1.35],BARRIL=[-23.6,-5.1],LUZJ=[JAULA[0]+.62,SUELO+2.1,JAULA[1]+.72]
let jau=null,desp=0,barr_=0,tR=0,tZ=3
function armarJaula(){const g=new T.Group(),b=new Build(SUELO),p=new Build(SUELO),pu=new T.Group();g.position.set(JAULA[0],0,JAULA[1]);b.liso=p.liso=1
  // Una carreta vieja con barrotes de palo, ninguno del todo derecho
  for(let i=0;i<4;i++)b.add(cajaB(1.86,.09,.31),tono2(WL,.86+rnd(i)*.24),0,SUELO+.52,-.5+i*.33,1.86,.09,.31,0,(rnd(i+4)-.5)*.02)
  for(const s of[-1,1]){b.add(CY(1,1,14),WK,-.1,SUELO+.4,s*.76,.4,.09,.4,PI/2).add(CY(1,1,12),'#a8683c',-.1,SUELO+.4,s*.81,.31,.05,.31,PI/2).add(CY(1,1,6),WD,1.35,SUELO+.42,s*.36,.04,1.2,.04,0,0,PI/2-.2)
    b.add(CY(1,1,8),WD,0,SUELO+1.86,s*.62,.055,1.9,.055,0,0,PI/2)}
  for(const s of[-1,1])b.add(CY(1,1,8),WD,s*.86,SUELO+1.86,0,.05,1.3,.05,PI/2)
  const palo=(q,x,z,k)=>q.add(CY(.86,1,7),k%3?'#8a5a38':'#9c6b44',x,SUELO+1.2,z,.036,1.32,.036,(rnd(k)-.5)*.07,0,(rnd(k+9)-.5)*.07)
  for(let i=0;i<7;i++)palo(b,-.84+i*.28,-.6,i);for(let i=1;i<4;i++)for(const s of[-1,1])palo(b,s*.85,-.6+i*.3,i+s*5+20);for(const i of[0,1,5,6])palo(b,-.84+i*.28,.6,i+30)
  for(let i=0;i<5;i++)b.add(cajaB(.42,.07,1.42),tono2('#7b4a2e',.85+rnd(i+2)*.3),-.8+i*.4,SUELO+1.95+rnd(i)*.03,0,.42,.07,1.42,(rnd(i)-.5)*.05)
  for(let i=0;i<3;i++)palo(p,.14+i*.28,0,i+50);for(const y of[.7,1.68])p.add(CY(1,1,7),WD,.42,SUELO+y,0,.036,.86,.036,0,0,PI/2);p.add(SP(8),'#59627c',.8,SUELO+1.18,.05,.07,.085,.045)
  b.add(CY(1,1,6),WK,.62,SUELO+1.98,.72,.03,.36,.03,PI/2).lit('#ffd27a',.62,SUELO+1.78,.86,.2,.28,.2)
  b.done(g);p.done(pu);pu.position.set(-.42,0,.6);g.add(pu)
  const asi=mk(b=>crate(b,DORMILON[0],SUELO,DORMILON[1]-.05,.52,.1)),bar=mk(b=>{b.add(CY(1,1,14),'#8a5a38',0,0,0,.34,.8,.34,PI/2);for(const s of[-.26,0,.26])b.add(CY(1,1,14),'#4b2a22',0,0,s,.352,.05,.352,PI/2)})
  const can=muneco({c:'#7d8a4e',s:.76,k:3,b:'#8d8fa0',hc:'#8d8fa0',pn:'#4a3f3a'}),gua=muneco({h:'guard',c:'#3d5a8c',s:.8,k:1,b:'#6b4a34',hc:'#6b4a34'}),lla=mk(b=>b.add(CY(1,1,10),'#ffc857',0,0,0,.075,.02,.075,PI/2).add(CY(1,1,6),'#ffc857',0,-.15,0,.018,.24,.018).add(BX(),'#ffc857',.04,-.24,0,.07,.045,.02))
  scene.add(g);can.position.set(JAULA[0]+.15,SUELO+.57,JAULA[1]);gua.position.set(DORMILON[0],SUELO,DORMILON[1]);can.casa=gua.casa=1
  jau={g,pu,asi,bar,can,gua,lla,k:0,r:null,i:0};bar.position.set(BARRIL[0],SUELO+.34,BARRIL[1])}
// La jaula estorba; el barril, hasta que rueda
{const t=tapaPaso;tapaPaso=(x,z)=>t?.(x,z)||E.cap<2&&!!jau&&(abs(x-JAULA[0])<1.18&&abs(z-JAULA[1])<.98||hypot(x-DORMILON[0],z-DORMILON[1])<.42&&!desp||hypot(x-BARRIL[0],z-BARRIL[1])<.55&&!barr_)}
const rondan=()=>RONDAS.filter(r=>r.o.visible&&!r.tor&&r.m!==2)
// Algo sonó: los que lo oyen dejan su ronda y van a ver
function ruido_(x,z,R,terco){for(const r of rondan())if(hypot(r.x-x,r.z-z)<R){r.m=1;r.ruta=null;r.esp2=1.7;r.terco=terco;r.ult=[x+rnd(r.x)*1.6-.8,z+rnd(r.z)*1.6-.8]}
  const c=rondan().sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0];if(c)globo(c.o,terco?'¿Qué fue eso? ¡Vengan!':'Algo sonó en la jaula.','Guardia');suena('alerta')}
function despertar(seg){if(desp<=0)globo(jau.gua,uno_(['¿Eh? ¿Quién anda?','¡No estaba dormido!','¿Mm? ¿Ya es de día?']),'Carcelero');desp=max(desp,seg)}
function empujar(){barr_=.01;suena('tronco',...BARRIL,1.4);aviso('¡Todos van a ver qué sonó! Corre a la plaza.',4000);setTimeout(()=>{if(modo==='juego')ruido_(BARRIL[0]-2,BARRIL[1]+2.4,30,8)},700);desp=17;jau.va=[-16.6,2.2]}
function tomarLlave(){E.preso=2;suena('llave');bien();globo(jau.can,'Qué manos. Ahora, la jaula.','Candelario');guardar()}
function forzar(){tino(24,ok=>{if(ok)return abrirJaula();suena('impacto',...JAULA,.5);aviso('El candado cruje.',2500);despertar(9);ruido_(...JAULA,13,0)})}
function abrirJaula(){E.preso=3;suena('llave');suena('crujido',...JAULA);bien();jau.can.sigue=1;jau.t=0;aviso('Candelario está libre.',4000);guardar()}
function buscarRescate(add){if(E.cap||!jau||E.preso>2)return
  if(E.preso<2&&desp<=0)add(DORMILON[0],DORMILON[1]+.3,1.35,'Tomar la llave',tomarLlave);add(JAULA[0]+.1,JAULA[1]+1.25,1.3,E.preso===2?'Abrir la jaula':'Forzar el candado',E.preso===2?abrirJaula:forzar);if(!barr_)add(...BARRIL,1.6,'Empujar el barril',empujar)}
// Subir a la barca con él todavía preso es una decisión, no un olvido
async function dejarlo(){const r=await di('Tú','Candelario sigue en la jaula. Lo encerraron por ayudarme.',['Volver por él','Irme sin él']);sigue();if(r){E.preso=4;marca();subir()}}
const metaRescate=()=>E.preso===1?['Saca al farolero de la jaula',...JAULA]:E.preso===2?['Abre la jaula',...JAULA]:null
function pasoRescate(dt){if(E.cap){if(jau?.can.sigue&&E.cap<2)jau.can.sigue=0;return}if(!jau)return
  const p=pos(),d=hypot(p.x-JAULA[0],p.z-JAULA[1]),dd=hypot(p.x-DORMILON[0],p.z-DORMILON[1])
  if(E.preso<1&&d<11){E.preso=1;hud();guardar()}
  if(E.preso===1&&d<8.5&&!tR){tR=1;globo(jau.can,'Psst, aquí. Apagué los faroles para que pasaras… y mira.','Candelario',4600);setTimeout(()=>{if(modo==='juego'&&E.preso===1)aviso('El carcelero duerme con la llave al cinto. Agáchate y quítasela, o fuerza el candado.',8000)},4800)}
  // De pie y andando cerca, el carcelero se despierta
  if(desp<=0&&E.preso<3&&dd<2.5&&!agachado&&(jx||jy)&&(jau.oye=(jau.oye||0)+dt)>.5){despertar(8);ruido_(...DORMILON,9,0)}else if(agachado||dd>2.5)jau.oye=0
  if(desp>0&&(desp-=dt)<=0)jau.va=null
  if(barr_&&(barr_+=dt)>50&&hypot(p.x-BARRIL[0],p.z-BARRIL[1])>14)barr_=0
  if(E.preso===3&&jau.can.sigue)escapar(dt)}
// Libre, corre al muelle y apaga cada farol por el que pasa
const SALIDA_C=[17.3,3.6]
function escapar(dt){const j=jau,g=j.can,p=g.position;if((j.t+=dt)<.9){g.rotation.y+=wrap(PI*.12-g.rotation.y,PI*2)*min(1,dt*8);return}
  if(!j.r){p.x=JAULA[0];p.z=JAULA[1]+1.4;p.y=SUELO;globo(g,'Nadie conoce estas luces como yo. ¡Al muelle!','Candelario',3000);j.r=[...sendero(p.x,p.z,...SALIDA_C,2e4),SALIDA_C];j.i=1}
  const t=j.r[j.i];if(t){j.v=hypot(p.x-E.x,p.z-E.z)>9?1.9:3.3;if(llegar(g,t[0],t[1],j.v,dt))j.i++}else{j.v=0;mirame(g,E.x,E.z,dt);if(!j.adios&&hypot(p.x-E.x,p.z-E.z)<4){j.adios=1;globo(g,'Vete. Alguien tiene que quedarse a apagar faroles.','Candelario',5000)}}
  for(const f of FAROLES)if(f[3]!==0&&f[1]>1.9&&f[0]<14&&f[2]>-12&&hypot(f[0]-p.x,f[2]-p.z)<3.4)oscurecer(f,130)}
function oscurecer(f,t){f[3]=0;apagados.push({f,x:f[0],z:f[2],t});suena('tapa',f[0],f[2],.7);alArmar()}
// Seis noches de prisión después, te devuelve el favor: entra a Puerto Real con las luces apagadas
function favor(){if(E.preso===3&&noche(E.hora)>.3){for(const f of FAROLES)if(f[3]!==0&&f[1]>1.9&&f[0]<14&&f[2]>-12&&f[0]>-16)oscurecer(f,260);aviso('Alguien va apagando los faroles delante de ti. Candelario no olvida.',7000);return true}
  if(E.preso===4)aviso('En la plaza queda una jaula vacía. Nadie sabe qué fue del farolero.',7000);return E.preso===4}
function verRescate(dt){const on=E.cap<2&&modo!=='menu'&&!cine&&hypot(mira.x-JAULA[0],mira.z-JAULA[1])<46;if(on&&!jau)armarJaula();if(!jau)return
  const j=jau,luz=on&&E.cap<2;if(luz!==FAROLES.includes(LUZJ)){if(luz)FAROLES.push(LUZJ);else FAROLES.splice(FAROLES.indexOf(LUZJ),1);alArmar()}
  j.g.visible=j.asi.visible=j.bar.visible=on;j.gua.visible=on&&!E.dentro;j.can.visible=on&&!E.dentro&&(E.preso<3||E.preso===4||!!j.r||j.t<.9);j.lla.visible=on&&E.preso<2&&desp<=0
  if(!on)return;const ab=E.preso===3?1:0;j.k+=(ab-j.k)*min(1,dt*4);j.pu.rotation.y=-j.k*1.9
  if(!j.can.sigue){const q=j.can.position;if(E.preso<3||E.preso===4){q.set(JAULA[0]+.15,SUELO+.57,JAULA[1]);j.r=null;j.t=0;j.adios=0;const c=hypot(E.x-q.x,E.z-q.z)<9;j.can.rotation.y+=wrap((c?atan2(E.x-q.x,E.z-q.z):.5)-j.can.rotation.y,PI*2)*min(1,dt*4);andar(j.can,0,dt,c&&E.preso<2?'saluda':'')}}else andar(j.can,j.t<.9||!j.r?0:j.v||0,dt,j.adios?'saluda':'')
  // El carcelero: dormido en su cajón; si algo lo despierta, se levanta a mirar y luego vuelve a caer rendido
  const g=j.gua,q=g.position;let v=0;if(desp>0){g.asiento=0;const [x,z]=j.va||[DORMILON[0]+.5,DORMILON[1]+.9];v=1.6;if(llegar(g,x,z,v,dt)){v=0;g.rotation.y+=sin(reloj*1.3)*dt*.9}andar(g,v,dt,v?'guardia':'otea')}
  else if(hypot(q.x-DORMILON[0],q.z-DORMILON[1])>.05){g.asiento=0;v=1.5;llegar(g,...DORMILON,v,dt);andar(g,v,dt,'guardia')}
  else{g.asiento=1;g.rotation.y+=wrap(.45-g.rotation.y,PI*2)*min(1,dt*5);andar(g,0,dt,'');g.h[2].rotation.x+=.5+sin(reloj*1.5)*.05;g.h[1].rotation.x+=.12;if(modo==='juego'&&(tZ-=dt)<0&&hypot(E.x-q.x,E.z-q.z)<12){tZ=7+rnd(reloj)*5;globo(g,uno_(['Zzz…','Zzz… cinco minutos más…','Zzz… que no se escape… zzz…']),'Carcelero',2600)}}
  j.lla.position.set(q.x+.26,SUELO+.72,q.z+.24);j.lla.rotation.y=reloj*.6
  const r=barr_?min(1,barr_/2.6):0,e=1-(1-r)*(1-r);j.bar.position.set(BARRIL[0]-e*2.6,SUELO+.34+abs(sin(e*13))*.09*(1-r),BARRIL[1]+e*3);j.bar.rotation.set(0,-.72,0);j.bar.children[0].rotation.z=e*11}
