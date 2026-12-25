'use strict'
// La vida entre isla e isla: sucesos cortos (de 30 a 60 segundos) y lo que se platica en cubierta
let ev=null,tEv=36,aOscuras=0,corr=0,nieEv=0,platicaM=null,tPl=7
const SIN_SUCESOS=[7,10,12,13,14,15,19,22,23,25,26,30,31,35,36,38],marCalmo=()=>!E.pie&&E.cap>=3&&!SIN_SUCESOS.includes(E.cap)&&!bat.on&&caza.modo!==1&&!E.busca&&E.tortuga!==1
// Lo que empuja al barco de más: seguir a los delfines, una corriente comprada, la mesa de cartas
const impulso=()=>(corr?1.28:1)*(E.corriente>0?1.15:1)*(E.rincon&8?1.08:1)*(E.brio>0?1.1:1)*(plato_(6)?1.07:1)*alCompas()*lona()*(via('tu',2)?1.05:1)*ganas()*(1-averia()*.28)*(1-min(.15,malos().length*(via('tu',2)?.025:.05)))
// Un solo viento para todo: vela, telas, hojas, humo, capa y sonido. Gira despacio con las horas y sopla a rachas
const aire={a:.9,f:.5,s:0},aFavor=()=>{const c=cos(E.bh-aire.a);return E.nivel?1+.18*c*min(1,.5+.7*aire.f)*(c<0?contra():1):1}
function pasoAire(dt){const g=sin(reloj*.23)+sin(reloj*.61+1.3)*.6+sin(reloj*1.7)*.22;{const d=E.dia+E.hora;aire.a=d*4+sin(d*5)*1.6+sin(reloj*.05)*.2} // en un par de días sopla desde todos lados
  aire.f=clamp(.5+g*.2+gris*.35+friV*.4,.12,1.3);luzU.uV.value.set(cos(aire.a),-sin(aire.a),E.dentro?.08:aire.f);luzU.uPj.value.set(E.x,E.z,E.pie&&!nada&&!E.dentro?1:0)
  // Las rachas se ven pasar sobre el agua
  if(dt&&!E.dentro&&aire.f>.62&&(aire.s-=dt)<0){aire.s=.16/aire.f;const x=mira.x+Math.random()*24-12,z=mira.z+Math.random()*24-12;if(agua(x,z)>1)for(let i=0;i<5;i++)chispa(x+cos(aire.a)*i*.17,.32,z-sin(aire.a)*i*.17,cos(aire.a)*4.2,0,-sin(aire.a)*4.2,.75,.07,'#ffffff',0,.5)}}
// Un punto de mar abierto hacia adelante
function mirarMar(r0,r1,ang){const [Z0,Z1]=limZ();for(let i=0;i<50;i++){const a=E.bh+(Math.random()*2-1)*ang,r=r0+Math.random()*(r1-r0),x=E.bx+cos(a)*r,z=E.bz-sin(a)*r;if(x>LIM.x0+4&&x<(E.cap<9?174:LIM.x1-4)&&z>Z0+4&&z<Z1-4&&agua(x,z)>5&&agua((x+E.bx)/2,(z+E.bz)/2)>2&&caja(x,z)>20&&!(E.cap<12&&hypot(x-LOBO.x,z-LOBO.z)<LOBO.r+8))return[x,z]}return null}

// ---------- Lo que aparece en el agua. Se arma la primera vez que hace falta
const armado={},arma_=(k,f)=>armado[k]||=f()
const H_DEL=[[-1,0,0,0],[0,-.42,0,0],[1,-.5,0,0]]
const delfin=()=>{const b=new Build();b.piel(pieza('delfin'),'#c9dce8');for(const s of[-1,1])b.add(SP(8),D,.56,.05,s*.165,.026);const o=b.done(scene,H_DEL);o.f=0;return o}
const tortugaM=()=>{const b=new Build();b.piel(pieza('concha'),'#6f9a4f').piel(pieza('tortuga'),'#b4cf86');b.h=1;for(const s of[-1,1])b.add(SP(8),D,1.98,.47,s*.23,.07);b.h=0;const o=b.done(scene,H_TOR);o.scale.setScalar(.62);return o}
const balsa=()=>mk(b=>{for(let i=0;i<4;i++)b.add(CY(1,1,9),i%2?WL:WD,0,.02,(i-1.5)*.3,.15,1.7,.15,0,0,PI/2);for(const s of[-1,1])b.add(CY(1,1,6),'#d9c39a',s*.55,.1,0,.045,1.25,.045,PI/2);barrel(b,-.3,.12,.1,.3);b.add(CY(.6,1,9),'#7fc7a8',.42,.32,-.05,.1,.34,.1,.2,0,.5).add(CY(1,1,8),'#c9a36a',.32,.53,-.08,.05,.09,.05,.2,0,.5).add(CY(1,1,6),WK,.62,.55,.3,.035,.95,.035).add(telaG(),'#e4572e',.86,.86,.3,.46,.34,1)})
const RUMBOS_=['este','noreste','norte','noroeste','oeste','suroeste','sur','sureste'],haciaDonde=(x,z)=>RUMBOS_[(round(atan2(-(z-E.bz),x-E.bx)/(PI/4))+8)%8]

// Las botellas de Rita: una historia por entregas
const RITA=[['Botella con carta','«Me llamo Rita. Tengo doce años y soy grumete del Santa Olga. Mi hermano Teo se fue con los piratas y mi madre dice que ya no es de la familia. Yo digo que sí».'],['Tabla con letras','Alguien escribió con carbón: «El Santa Olga chocó anoche. Estoy en una balsa con un barril y una gallina. La gallina manda».'],['Botella con carta','«Día 3. Comí pescado crudo. La gallina también. Nos miramos con respeto. Si alguien ve a un muchacho con una cicatriz en la ceja, díganle que Rita lo busca».'],['Cajón a la deriva','Adentro hay un dibujo: una niña, una gallina con sombrero y un barco de velas negras. Abajo dice: «Pasó de largo. Creo que nos vio llorar».'],['Botella con carta','«Día 9. Un guardacostas me ofreció sopa si le decía dónde se esconden los piratas. Le dije que en el fondo de mi zapato. No me dio sopa».'],['Barril con ropa','Una camisa grande, con una nota cosida: «Teo la dejó en un puerto. Una señora la tenía de trapo. La cambié por la gallina. Ya me arrepentí».'],['Botella con carta','«Día 21. ¡Encontré a la gallina! Viajaba en un barco de Bahía Tortuga, muy bien vestida. El capitán dice que me lleva. Dice que conoce a un Teo».'],['La última botella','«Día 30. Tiene la cicatriz en la ceja y ronca igual. Lloramos feo. Si encuentras esto, gracias por leer. Te dejo lo que junté: a mí ya no me hace falta». Con la carta hay 20 monedas.']]
function recogerResto(){const n=E.restos%RITA.length,[t,s]=RITA[n],otra=E.restos>=RITA.length;E.restos++;salpica(ev.x,ev.z,10,.8);suena('tronco');let g;if(otra){E.nm+=2;E.nc++;g='Tablas y un barril: +2 madera, +1 comida.'}else if(n===7){E.oro+=20;g='+20 monedas'}else if(n%3===0){E.na+=2;g='También había 2 de agua.'}else if(n%3===1){E.nm+=2;g='También había 2 de madera.'}else{E.nc+=2;g='También había 2 de comida.'}practica('nilo');if(E.cap>21)darRara(1);finSuceso();if(otra){bien();aviso(g);return guardar()}suena('pagina');if(n===7)escribe('Rita encontró a su hermano. Me enteré por una botella. Hoy el mar me cayó bien.');papelito('resto',t,[s,g])}

// ---------- Cada suceso: cómo empieza, qué pasa mientras dura, y qué se ve
const SUCESOS={
  resto:{listo:()=>1,pon(){const p=mirarMar(14,19,.7);if(!p)return;ev={k:'resto',x:p[0],z:p[1],t:55,o:[arma_('balsa',balsa)]};aviso(adapta('Algo flota al '+haciaDonde(...p)+'. Tiene un trapo rojo.'))},
    paso(dt){const [o]=ev.o;flota(o,ev.x,ev.z,ev.t*.05,2)},
    busca:add=>add(ev.x,ev.z,3.4,'Recoger',recogerResto)},
  banco:{listo:()=>1,pon(){const p=mirarMar(11,15,.6);if(!p)return;ev={k:'banco',x:p[0],z:p[1],a:E.bh,t:42,can:0,o:arma_('banco',()=>Array.from({length:8},(_,k)=>{const g=pez3(PECES[k%4]);g.children.forEach(c=>{if(c.isMesh){c.material=sombraP;c.castShadow=c.receiveShadow=false}});g.scale.set(1.3,.05,1.3);return g}).concat(pez3(PECES[1])))};aviso('¡Un banco de peces huye! Ponte encima y echa la red.')},
    paso(dt){const d=hypot(ev.x-E.bx,ev.z-E.bz),l=d||1;if(d<9)ev.can+=dt;guiar(ev,ev.x+(d<11?(ev.x-E.bx)/l:cos(ev.a))*9,ev.z+(d<11?(ev.z-E.bz)/l:-sin(ev.a))*9,d<11?max(1.5,[3.3,4.4,5][E.nivel]-ev.can*.13):1.2,1.7,dt)},
    ve(dt){const n=ev.o.length-1;ev.o.forEach((g,k)=>{if(k===n){const u=(reloj*.75)%2,q=min(1,u);g.visible=u<1;if(u<.05&&dt)salpica(ev.x,ev.z,5,.6);g.position.set(ev.x+cos(ev.a)*(u*2-1),sin(q*PI)*1.2,ev.z-sin(ev.a)*(u*2-1));g.rotation.set(0,ev.a,cos(q*PI),'YZX');colear(g,reloj*22,.9);return}const f=reloj*2+k*1.7,x=ev.x+cos(k*2.4)*(.5+k*.14)+sin(f)*.2,z=ev.z+sin(k*2.4)*(.5+k*.14)+cos(f*.8)*.2;g.position.set(x,ola(x,z)+.055,z);g.rotation.y=ev.a+sin(f)*.25;colear(g,reloj*15+k*2,1.1)})},
    busca:add=>add(ev.x,ev.z,3.6,'Echar la red',echarRed)},
  guias:{listo:()=>1,pon(){const p=mirarMar(8,11,.6);if(!p)return;const tt_=E.sucesos%2;ev={k:'guias',tt:tt_,x:p[0],z:p[1],a:E.bh,t:40,jun:0,o:tt_?arma_('tortugas',()=>[tortugaM(),tortugaM()]):arma_('delfines',()=>[delfin(),delfin(),delfin()])};aviso(tt_?'Dos tortugas viejas. Conocen las corrientes: síguelas de cerca.':'¡Delfines! Síguelos de cerca y el barco volará.')},
    paso(dt){const d=hypot(ev.x-E.bx,ev.z-E.bz),[,mx,mz]=meta(),lejos_=!isNaN(mx)&&hypot(mx-ev.x,mz-ev.z)>12;corr=d<9.5&&vel>1?1:0;if(corr)ev.jun+=dt;guiar(ev,lejos_?mx:ev.x+cos(ev.a)*20,lejos_?mz:ev.z-sin(ev.a)*20,d<8?max(4.4,vel+.5):d<14?vel*.75+.6:1.2,1.5,dt);if(!isNaN(mx)&&!lejos_||d>30)ev.t=0;if(ev.t<=0&&ev.jun>14){darRara(2);practica('nilo');E.corriente=max(E.corriente,45);bien();aviso(ev.tt?'Las tortugas te dejan en una corriente rápida.':'Los delfines se despiden. Te dejan en una corriente rápida.')}},
    ve(dt){ev.o.forEach((g,i)=>{const s=(i-(ev.o.length-1)/2)*1.7,c=cos(ev.a),n=sin(ev.a),x=ev.x+n*s-c*abs(s)*.6,z=ev.z+c*s+n*abs(s)*.6;if(ev.tt){flota(g,x,z,ev.a,.6);g.position.y-=.05;if(dt)nadar(g,4,dt);return}
      const T=2.5+i*.35,u=((reloj+i*.9)%T)/1.15,q=min(1,u),y=u<1?sin(q*PI)*1.25-.12:-.34+sin(reloj*3+i)*.05;if(dt&&(u<1)!==!!g.sal){g.sal=u<1?1:0;salpica(x,z,8,.75)}g.position.set(x,y+ola(x,z)*.5,z);g.rotation.set(0,ev.a,u<1?cos(q*PI)*.95:0,'YZX');g.scale.setScalar(1.15);g.f+=dt*(u<1?7:11);g.h[1].rotation.z=sin(g.f)*.3;g.h[2].rotation.z=sin(g.f-.8)*.45})}},
  niebla:{listo:()=>mira.z>ZN+20,pon(){const p=mirarMar(17,22,1.2);if(!p)return;ev={k:'niebla',x:p[0],z:p[1],t:55,to:1.5,eco:[],o:[arma_('boya',()=>{const o=BOYAS[0].o.clone();scene.add(o);return o})]};aviso('Un banco de niebla. Suena una campana… y sus ecos. La de verdad es la más fuerte.',7000)},
    paso(dt){if((ev.to-=dt)<0){ev.to=3.4;suena('boya',ev.x,ev.z,1.8);onda(ev.x,ev.z,2.6);ev.rep=1.1;ev.lado=Math.random()*6.28}if(ev.rep>0&&(ev.rep-=dt)<=0)suena('boya',E.bx+cos(ev.lado)*15,E.bz+sin(ev.lado)*15,.6)
      if(hypot(ev.x-E.bx,ev.z-E.bz)<3.8){E.oro+=8;E.na++;darRara(6);practica('nilo');bien();aviso('Encontraste la boya. Alguien dejó un frasco colgado: +8 monedas y +1 agua.');finSuceso();hud()}else if(ev.t<=0)aviso('La niebla se levantó sola. La campana ya no suena.')},
    ve(){const [o]=ev.o;o.visible=hypot(ev.x-mira.x,ev.z-mira.z)<30;flota(o,ev.x,ev.z,1,1.6);o.rotation.z+=ev.to>2.2?sin(ev.to*11)*.16:0}},
  borrasca:{listo:()=>E.cap>=16&&E.casco>45&&mira.z>ZN+20,pon(){ev={k:'borrasca',x:E.bx,z:E.bz,t:28,to:4,casco:E.casco,o:[]};suena('rayo',E.bx+14,E.bz);aviso('¡Borrasca! Cambia de rumbo y sal de los círculos rojos.',6000)},
    paso(dt){if(ev.t>2&&(ev.to-=dt)<0){ev.to=1.2+Math.random()*.8;rayo(11)}if(ev.t<=0){bien();practica('simon',2);if(E.casco>=ev.casco-10)darRara(0);aviso(E.casco<ev.casco-10?'Pasó la borrasca. El barco pide madera.':'Pasó la borrasca. Buen timón.')}}},
  patrulla:{listo:()=>caza.frio<20&&(E.fardo>1||noche(E.hora)>.35&&E.cap<27),pon(){const p=mirarMar(19,23,1);if(!p)return;const o=arma_('patrulla',()=>{const o=lancha(),c=new T.Mesh(luzG_,luzM_);c.scale.setScalar(9.5);scene.add(c);return[o,c]});ev={k:'patrulla',x:p[0],z:p[1],a:atan2(-(E.bz-p[1]),E.bx-p[0])+(Math.random()<.5?-.3:.3),t:48,ve:0,vio:0,o};suena('alerta');aviso(voz('Nilo')&&enForma('nilo')?'Nilo: «¡Patrulla al '+haciaDonde(...p)+'! Apaga el farol y recoge la vela».':'¡Patrulla! Apaga el farol y recoge la vela.',7000)},
    paso(dt){const d=hypot(ev.x-E.bx,ev.z-E.bz),brilla=!aOscuras||abs(vel)>2.2,lx=ev.x+cos(ev.a)*3,lz=ev.z-sin(ev.a)*3;ev.vio=brilla&&d<(via('nilo',2)?14:17)?min(3,ev.vio+dt):max(0,ev.vio-dt*.7);const va_=ev.vio>1;guiar(ev,va_?E.bx:ev.x+cos(ev.a+sin(ev.t*.35)*.5)*12,va_?E.bz:ev.z-sin(ev.a+sin(ev.t*.35)*.5)*12,va_?3.5:2.1,va_?1.3:.7,dt)
      // Nunca se monta sobre tu barco: lo rodea y sigue
      {const m=[3.6,4.6,5.8][E.nivel],x=ev.x-E.bx,z=ev.z-E.bz,l=hypot(x,z)||1;if(l<m+1.5){const t=atan2(z,x)+dt*.6*(ev.s||=rnd(ev.x)<.5?-1:1);if(!va_)ev.a+=wrap(atan2(-z,x)-ev.a,PI*2)*min(1,dt*.9);if(l<m){ev.x=E.bx+cos(t)*m;ev.z=E.bz+sin(t)*m}}}
      ev.ve=hypot(lx-E.bx,lz-E.bz)<4?ev.ve+dt*(brilla?1:.22)*dif():max(0,ev.ve-dt);if(ev.ve>1.5)return embargo();if(d>34||ev.t<=(via('simon',2)?16:0)){ev.t=0;practica('nilo');practica('tu');bien();aviso(aOscuras?'Pasaron de largo. A oscuras, el mar es tuyo.':'La patrulla se quedó atrás.')}},
    ve(){const [o,c]=ev.o;flota(o,ev.x,ev.z,ev.a);c.position.set(ev.x+cos(ev.a)*3,.42,ev.z-sin(ev.a)*3)}}}
const echarRed=()=>{const q=ev;tino(38-min(8,E.pescados),ok=>{if(ev!==q)return;salpica(q.x,q.z,ok?26:10,1.3);if(ok){E.nc+=3;practica('berta');E.pescados++;bien();aviso('¡Red llena! +3 comida')}else{suena('fallo');aviso('Se colaron por un agujero de la red.')}finSuceso();hud()})}
const apagarFarol=()=>{aOscuras=aOscuras?0:1;suena(aOscuras?'tapa':'prende',null,null,.7);if(aOscuras&&abs(vel)>2.2)aviso('A oscuras. Ahora recoge la vela: la espuma también se ve.')}
function embargo(ya){if(E.fardo>1&&!ya)return void inspeccion();finSuceso();vel=avance=0;parar();cuenta(1);sumaF('b',12);if(cubre())return;const m=ceil_(E.oro*.3),c=min(2,E.nc),w=min(2,E.nm),f=E.fardo;E.oro-=m;E.nc-=c;E.nm-=w;E.fardo=0;caza.frio=max(caza.frio,30);telon('Embargo','«En nombre del gobernador». Se llevan '+[m&&m+' monedas',c&&c+' de comida',w&&w+' de madera',f&&(f>1?'la carga fina':'el fardo escondido')].filter(Boolean).join(', ')+(m+c+w+f?'':'solo tu paciencia')+'. Y ni un recibo.',null,3400)}
const ceil_=Math.ceil
function finSuceso(){if(!ev)return;for(const o of ev.o)o.visible=false;ev=null;corr=0;aOscuras=0;tEv=(45+Math.random()*30)*(via('nilo',1)?.6:1)}
function pasoTravesia(dt){if(E.corriente>0)E.corriente=max(0,E.corriente-dt)
  if(!marCalmo()){if(ev)finSuceso();aOscuras=0;return}
  if(ev){ev.t-=dt;SUCESOS[ev.k].paso(dt);if(ev&&ev.t<=0)finSuceso()}
  else if(vel>1.5&&(tEv-=dt)<0){tEv=9;const K=['resto','banco','guias','abordaje','borrasca','patrulla','resto','niebla'];if(E.fardo>1&&caza.frio<20){SUCESOS.patrulla.pon();if(ev){for(const o of ev.o)o.visible=true;return platicar(dt)}}for(let i=0;i<8&&!ev;i++){const k=K[(E.sucesos+i)%8];if(!SUCESOS[k].listo())continue;SUCESOS[k].pon();if(ev){E.sucesos+=i+1;for(const o of ev.o)o.visible=true}}}
  platicar(dt)}
function verTravesia(dt){nieEv+=((ev?.k==='niebla'?.86:0)-nieEv)*min(1,dt*.9);if(ev)SUCESOS[ev.k].ve?.(modo==='juego'?dt:0)}
function buscarTravesia(add,c){if(!ev)return;if(ev.k==='patrulla')c.push({d:3.4,x:E.bx,z:E.bz,t:aOscuras?'Encender el farol':'Apagar el farol',fn:apagarFarol});else SUCESOS[ev.k].busca?.(add)}

// ---------- Cháchara de cubierta: lo que dejó la última isla, y lo que se quedó en la cabeza de una nota
const DE_ISLA={'Cayo Palmera':()=>[['nilo','Dormí doce noches en esa playa. Las palmeras roncan.'],['berta','Las palmeras no roncan, criatura. Eras tú.']],
  'Cala de la Sal':()=>[['berta','Tres años saqué sal de esa cala. Todavía me pica la nariz.'],['nilo','Por eso la sopa sabe a llorar.']],
  'Punta Faro':()=>[['nilo','¿Tomás no se aburre allá arriba?'],['berta','Quien espera a alguien no se aburre. Se cansa.']],
  'Bahía Tortuga':()=>[E.carpa===1?['berta','Esa carpa huele a trampa. Y a pies.']:E.carpa===2?['nilo','Era una carpa bonita… No digo nada. Solo digo que era bonita.']:['nilo','Había un señor de verde que me miraba mucho.'],E.p2?['vera','Cosme cuenta sus cofres dos veces. Hoy le va a faltar uno.']:['berta','No le compres nada a Cosme sin contar los dedos después.'],['simon','El mercado era mejor cuando nadie pagaba.']],
  'Isla de las Cabezas':()=>[['simon','Esas cabezas me conocen por mi nombre. Yo a ellas también.'],['nilo','A mí una me guiñó un ojo.'],['simon','Esa es Gertrudis. Lo hace con todos.']],
  'Cementerio de barcos':()=>[['berta','Reconocí uno. El Paloma. Ahí me casé.'],['nilo','¿Y qué pasó?'],['berta','Que se hundió. El barco también.']],
  'El Refugio':()=>[E.fin===1?['nilo','El Refugio se siente grande sin él.']:['nilo','Nunca había estado en un sitio donde nadie me preguntara de quién soy.'],['bruna','Buenas chimeneas. Malos inviernos. Así deben ser las casas.'],['berta','Hay treinta bocas ahí. Alguien tiene que hacer cuentas.']],
  'Boca Fría':()=>[['bruna','¿Vieron la hoguera? Antes de ustedes, ahí se sentaba uno solo.'],['nilo','No siento la nariz. ¿La tengo?'],['bruna','La tienes. Fea, pero la tienes.']],
  'El barco helado':()=>[['nilo','Copo mordió el timón. Creo que quiere manejar.'],['berta','Peor que tú no lo va a hacer.']],
  'Isla Brasa':()=>[E.pio===2?['nilo','No puedo dejar de pensar en el farol del viejo Pío.']:['nilo','Se me derritió una suela. La guardo de recuerdo.'],['bruna','Demasiado calor. La gente se vuelve blanda.']],
  'Isla Callada':()=>[E.libro===3?['berta','Quemar nombres no los hace pesar menos.']:E.libro?['nilo','Dije el mío en voz alta. Sonó más largo.']:['nilo','¿Por qué hablan tan bajito?'],['berta','Cuando te borran, aprendes a no hacer ruido.']]}
// k: quién; al terminar, confía más en ti
const HONDAS=[[3,'nilo','Nilo',[['nilo','¿Leíste lo que rayé en la pared de esa casa?'],['yo','Decía: «Volveré con un barco».'],['nilo','Mentí. Pensaba volver solo. Con barco es mejor.']]],
  [4,'berta','Berta',[['yo','Encontré una receta tuya. Decía «para mi hija».'],['berta','…'],['berta','Se fue en el barco de las seis. Yo llegué a las seis y diez. Por eso cocino temprano.']]],
  [5,'vera','Vera',[['yo','Había un cartel tuyo. «Se busca: Vera. Robó un pan».'],['vera','Eran dos. El otro se lo di a quien hizo el cartel.'],['vera','Nadie me había preguntado nunca. Solo cobraban.']]],
  [6,'simon','Simón',[['yo','Leí lo del cañón que no disparaste.'],['simon','Era un barco de gobernador. Lleno de cocineras. Bajé la mecha y me bajaron el sueldo.'],['simon','El cangrejo dice que hice bien. Es un cangrejo listo.']]],
  [7,'bruna','Bruna',[['yo','«Bruna salió a buscarlos. Volvió sola». ¿Quieres hablar de eso?'],['bruna','No.'],['bruna','Eran cuatro. Por eso enciendo hogueras. Ya hablé. Gracias.']]]]
const quienM=k=>E.jefe===k?barca.getObjectByName('tim'):remeros.find(o=>o.quien===k&&o.visible)
function decirMar(l,fin){platicaM={l:l.filter(([k])=>quienM(k)),i:0,t:0,fin}}
function platicar(dt){const q=platicaM;if(ev?.k==='patrulla')return
  if(q){if((q.t-=dt)>0)return;tCh=max(tCh,14);const [k,t]=q.l[q.i++]||[];if(!k){platicaM=null;q.fin?.();return}const g=quienM(k);if(g)globo(g,t,NOM[k]);if(g?.est)g.est.hab=2.5;q.t=2.3+t.length*.055;return}
  if((tPl-=dt)>0||vel<1)return;tPl=5
  const s=E.isla*100+E.cap;if(E.isla&&E.dichoIsla!==s){E.dichoIsla=s;const f=DE_ISLA[ISLAS[E.isla-1]?.n];if(f){decirMar(f());tPl=22;return}}
  for(const [b,k,n,l] of HONDAS)if((E.notas>>b&1)&&!(E.platicas>>b&1)&&abordo(k)&&E.jefe!==k){tPl=22;return decirMar(l,()=>{E.platicas|=1<<b;E['lealtad'+n]=2;bien();aviso(n+' confía más en ti.');guardar()})}}
