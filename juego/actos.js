'use strict'
// Actos 2 y 3. cap: 9 buscar los pedazos, 10 encuentro con el Cazador, 11 ir a la tormenta, 12 cruzarla, 13 el Refugio, 14 batalla o fuga, 15 epílogo
const LOBO={x:325,z:218,r:38},NOMBRES={nilo:'Nilo',berta:'Berta',vera:'Vera',simon:'Simón'}
// A quien se perdió por la Manada se le recuerda con toda la confianza
const fe=(k,n)=>E.perdidos[k]?2:E['lealtad'+n]||1,leal=()=>({nilo:fe('nilo','Nilo'),berta:fe('berta','Berta'),...(E.vera===2&&{vera:fe('vera','Vera')}),...(E.simon===2&&{simon:fe('simon','Simon')})})
const confianza=()=>Object.values(leal()).reduce((a,b)=>a+b,0)+(E.fiebre===2?1:0),traidor=()=>{const l=leal();return Object.keys(l).filter(k=>l[k]<2&&abordo(k)&&E.jefe!==k).sort((a,b)=>l[a]-l[b])[0]},traicion=()=>confianza()<=5&&!!traidor(),nFinales=()=>[1,2,4].filter(b=>E.finales&b).length

// ---------- Personajes
const nueva=(k,o,x,z)=>{gente[k]=muneco(o);gente[k].position.set(x,SUELO,z)}
nueva('remedios',{c:'#e8a13a',k:2,s:.78,h:'band',hc:'#e4572e',lg:1},227.4,63);nueva('fermin',{c:'#3f5f8a',k:3,s:.8,h:'band',hc:'#fdf0d5'},231.4,68.2);nueva('cosme',{c:'#7a4b9a',k:1,s:.86,h:'tri'},211.7,62.35);nueva('vera',VERA,221,57);nueva('simon',SIMON,190.2,170);nueva('padre',PADRE,328.2,218.6)
const VEC=[[317,220.6,'#6fb3a8',.7],[322.4,221.4,'#e8c48a',.5],[331.8,226.4,'#c76b52',.72],[335.6,228,'#7f8fb8',.52]].map(([x,z,c,s],i)=>{const g=muneco({c,s,k:i,hc:['#4b2a22','#a0412d','#2b2230','#c9a35a'][i]});g.position.set(x,SUELO,z);return g})
// Las cuatro cabezas de piedra, en el orden correcto
const CABEZAS=[['el pez',193.2,159.6],['el ave',200.8,160.6],['la luna',209.6,169],['el lobo',203.4,172.6]].map(([n,x,z],i)=>{
  const c='#9ba0b8',o=mk(b=>{b.box('#6b6f8a',0,0,0,1.3,.35,1.3).box(c,0,.35,0,.95,1.1,.85);b.at(0,1.45,0,PI/4)
    if(i===0)b.add(SP(8),c,0,.45,0,.75,.42,.3).add(CY(0,1,4),c,-.85,.45,0,.42,.5,.12,0,0,-PI/2);if(i===1)b.add(SP(8),c,0,.4,0,.4,.5,.4).add(CY(0,1,4),'#ffc857',.45,.55,0,.14,.4,.14,0,0,-PI/2).add(SP(10),c,-.05,.55,.55,.28,.08,.5,-.4).add(SP(10),c,-.05,.55,-.55,.28,.08,.5,.4)
    if(i===2)for(let k=0;k<7;k++){const a=.9+k*.75;b.add(IC(),c,cos(a)*.5,.6+sin(a)*.5,0,.14+.12*sin((k+.5)/7*PI))}if(i===3){b.at();lobo(b,0,.9,0,.8,c,'#1c2238')}b.at()})
  o.position.set(x,SUELO,z);const l=mk(b=>b.lit('#ffe08a',0,.95,.45,.4,.5,.06).lit('#ffe08a',.5,.95,0,.06,.5,.4));l.position.set(x,SUELO,z);return{n,x,z,l}})
const rollo=mk(b=>b.add(CY(1,1,8),CR,0,0,0,.13,.8,.13,0,0,PI/2).add(CY(1,1,8),'#e4572e',0,0,0,.15,.12,.15,0,0,PI/2));rollo.position.set(198,SUELO+1.15,165.4)
// La tortuga y su camino entre los barcos hundidos
const CAMINO=[[256,144],[264,150],[275,153],[286,153],[294,146],[294,134],[288.5,132]],tor={i:0,x:256,z:144,a:0,L:3.6,w:1.3,o:(()=>{const b=new Build();b.piel(pieza('concha'),'#5a9a5f').piel(pieza('tortuga'),'#9ccf7d');b.h=1;for(const s of[-1,1])b.add(SP(8),D,1.98,.47,s*.23,.07);b.h=0;return b.done(scene,H_TOR)})(),red:null}
tor.red=mk(b=>{for(let k=-3;k<=3;k++)b.box('#d9c9a0',k*.42,1.05-abs(k)*.13,0,.05,.05,2.6-abs(k)*.3).box('#d9c9a0',0,1.05-abs(k)*.15,k*.34,3-abs(k)*.4,.05,.05)});tor.o.add(tor.red);tor.o.scale.setScalar(1.25)

// ---------- Acto 2: buscar
async function actoDos(){
  await telon('','',()=>{E.cap=9;caza.modo=0;caza.frio=60;[caza.x,caza.z]=[235,138.3]})
  await charla([['Nilo','Mira el pergamino contra la luz. Tiene tres marcas.'],['Berta','Un puerto con una tortuga. Cuatro piedras con cara. Y barcos muertos. Muchos.'],['Berta','Bahía Tortuga queda al este. Allí se vende de todo, hasta nombres. No digas el tuyo.']])
  await cinta('tortuga');sigue();aviso('El mar se abrió. Busca los tres pedazos en el orden que quieras.',8000)}
async function pedazo(k,...l){E[k]=1;bien();await charla(l);sigue();const f=3-E.p2-E.p3-E.p4;aviso(f?'Pedazo del mapa conseguido. Faltan '+f+'.':'Ya tienes el mapa completo. Zarpa para unirlo.',7000)}
const COMPRA=()=>don('vera')?[7,6,4]:(enForma('vera')?[6,5,3]:[4,3,2]).map(v=>v+(pericia('vera')>1?1:0)+(via('vera',1)?1:0)+(E.cap>8?precioF():0))
async function hRemedios(){if(E.cap===36&&!(E.avisos&2))return avisar(1);foco=gente.remedios.position;let t='¡Pescado, madera, agua! Si flota, lo compro. Si se hunde, también, pero más barato.'
  for(;;){const [c,m,a]=COMPRA(),o=[];if(E.nc)o.push([`Vender ${min(3,E.nc)} de comida (+${min(3,E.nc)*c})`,()=>{const n=min(3,E.nc);E.nc-=n;E.oro+=n*c;practica('vera')}]);if(E.nm)o.push([`Vender ${min(3,E.nm)} de madera (+${min(3,E.nm)*m})`,()=>{const n=min(3,E.nm);E.nm-=n;E.oro+=n*m;practica('vera')}]);if(E.na)o.push([`Vender ${min(3,E.na)} de agua (+${min(3,E.na)*a})`,()=>{const n=min(3,E.na);E.na-=n;E.oro+=n*a;practica('vera')}])
    if(E.oro>=8)o.push(['Comprar 1 de madera (−8)',()=>{E.oro-=8;E.nm++}],['Comprar 1 de comida y 1 de agua (−8)',()=>{E.oro-=8;E.nc++;E.na++}]);if(E.oro>=6)o.push(['Comprar especias (−6)',()=>{E.oro-=6;E.esp++}]);if(E.cap>=27&&!(E.raras>>4&1)&&E.oro>=35)o.push(['Comprar pólvora seca (−35)',()=>{E.oro-=35;darRara(4)}]);o.push(['Nada más'])
    const r=await di('Remedios',t+' Tienes '+E.oro+' monedas.',o.map(q=>q[0]));if(!o[r][1])break;o[r][1]();suena('monedas');guardar();t=['Trato hecho.','Un placer.','Así me gusta.'][floor(Math.random()*3)]}
  await di('Remedios','El capitán del barco negro compra aquí leche para los niños del puerto. Raro, ¿no?',['Raro, sí']);sigue()}
// Una carpa abriga en el hielo, pero siendo roja se ve desde muy lejos
const PEPITO=[225.2,66.6];nueva('pepito',{c:'#57a868',k:1,s:.74,h:'band',hc:'#ffc857',b:'#4b2a22'},...PEPITO)
const carpaG=[[224.2,68,.45],[329.2,215.2,1],[151.2,-104.2,1]].map(([x,z,s])=>{const g=mk(b=>carpa(b,s));g.position.set(x,SUELO,z);return g})
async function hPepito(){foco=gente.pepito.position
  if(!E.carpa)await charla([['Pepito Pérez','¡Ey, capucha roja! Pepito Pérez, para servirte.'],['Pepito Pérez','Mira qué carpa. Roja, nuevecita. Te la regalo.'],['Berta','Nadie regala nada en este puerto.']])
  E.carpa=2-!await di('Pepito Pérez','De corazón. ¿La aceptas o no la aceptas?',['Sí, la acepto','No, gracias'])
  await charla(E.carpa===1?[['Pepito Pérez','¡Eso! Todo el mundo va a saber dónde están. Digo: van a estar muy bien.']]:[['Pepito Pérez','Cuando tengas frío, te vas a acordar de Pepito Pérez.']]);marca();sigue()}
async function hFermin(){if(pideAyuda('fermin'))return hAliado('fermin');foco=gente.fermin.position
  if(E.nivel>1){sigue();return verAstillero()}
  await di('Fermín','¿Eso es un barco o una bañera? Te hago una goleta. Dos velas, seis cañones.');const ok=E.oro>=40&&E.nm>=8,r=await di('Fermín','Son 40 monedas y 8 de madera. Tienes '+E.oro+' monedas y '+E.nm+' de madera.',ok?['Hazla','Todavía no']:['Volveré'])
  if(!ok||r)return sigue();E.oro-=40;E.nm-=8;E.nivel=2;E.casco=100;armarBarca();bien();await cinta('goleta')}
async function hCosme(){if(pideAyuda('cosme'))return hAliado('cosme');foco=gente.cosme.position;E.cosme=1;await venderMoneda()
  if(E.p2){await di('Cosme','No tengo nada más para ti. Y cierra la puerta al salir.');return sigue()}
  await charla([['Cosme','Colecciono cosas feas. Tengo un pedazo de mapa con sangre seca. Me encanta.'],['Cosme','El capitán del barco negro lo quiso. No me gusta cómo mira el mar: como si se le hubiera perdido alguien.']])
  const P=E.notas&4?40:60,ok=E.oro>=P,r=await di('Cosme',(P<60?'¿Cuarenta? ¿Quién te dijo cuarenta? Está bien, 40. ':'Para ti, 60 monedas. ')+'Está en mi patio, en el cofre, con dos guardias.'+(ok?'':' Tienes '+E.oro+'.'),ok?['Pagar '+P+' monedas','Lo pensaré']:['Lo pensaré']);if(!ok||r){sigue();return aviso('Junta '+P+' monedas en el mercado, o entra al patio sin que te vean',7000)}
  E.oro-=P;if(E.lealtadBerta)E.lealtadBerta=2;await carta2('Pagaste. Podías haberlo robado y pagaste. Tu padre no hacía eso.')}
const carta2=b=>pedazo('p2',[YO,'La letra es suya. «Éramos la Manada. Nuestro barco era La Loba. El gobernador puso precio a nuestras cabezas».'],['Berta',b])
async function robar(){foco={x:149,y:SUELO,z:37};E.lealtadVera=2;await carta2('Lo robaste limpio. Tu padre estaría orgulloso. No es un cumplido.')}
async function hVera(){foco=gente.vera.position
  await charla([['Vera','Miras la casa de Cosme como quien mira un pan.'],[YO,'¿Y tú quién eres?'],['Vera','Vera. Abro lo que está cerrado. El guardia de la puerta me debe dinero.']])
  const r=await di('Vera','Lo mando a jugar a los dados y tú entras. A cambio, me sacas de aquí.',['Eres de los nuestros','Vienes, pero te vigilo']);await di('Vera',r?'Me parece justo. Yo también te vigilo a ti.':'Sin preguntarme qué hice. Me gusta.')
  await alBarco('vera');E.vera=2;E.lealtadVera=max(E.lealtadVera||0,r?1:2);armarBarca();sigue();bien();aviso('Vera se une: vendes más caro y hay un guardia menos',7000)}
async function hSimon(){foco=gente.simon.position
  if(E.simon!==1)await charla([['Hombre con barba','¡Quieto! Casi pisas al contramaestre. Es ese cangrejo.'],[YO,'¿Cuánto tiempo llevas aquí?'],['Simón','Ni me acuerdo. Simón, artillero. Quince años en La Loba, con el Lobo.'],[YO,'El Lobo era mi padre.'],['Simón','Entonces el pergamino es tuyo. Está bajo las piedras. Hay una canción para abrirlas, pero la aprendí al revés.']])
  E.simon=1;await di('Simón','«El lobo le aúlla a la luna. La luna despierta al ave. El ave se come al pez». Tócalas al revés de como la canto.')
  const r=await di('Simón','¿Tienes sitio para un viejo y un cangrejo?',['Sitio y comida, siempre','Necesito un artillero. Nada más','Ahora no']);if(r===2)return sigue()
  await di('Simón',r?'Un artillero, sí. Al cangrejo se lo explico yo.':'¿Oíste, contramaestre? Volvemos a tener casa.');await alBarco('simon');E.simon=2;E.lealtadSimon=r?1:2;armarBarca();sigue();bien();aviso('Simón se une: los cañones cargan más rápido',7000)}
function tocar(i){const q=CABEZAS[i];if(i===E.toque){E.toque++;suena('piedra',null,null,1,i);if(E.toque===4){tiembla=.8;suena('losa');aviso('La losa del centro se abrió',6000)}else aviso('Los ojos de '+q.n.replace(/^\S+ /,'')+' se encienden')}else{E.toque=0;suena('piedra',null,null,1,9);aviso('Las piedras se apagan. Ese no era el orden.')}guardar()}
const tomarRollo=()=>{foco=rollo.position;return pedazo('p3',[YO,'«Escondí a las familias de la Manada donde no llega ningún mapa. Si alguien encuentra el Refugio, me encuentra a mí».'],['Nilo','Entonces no huía. Estaba cuidando a alguien.'])}
function redes(){tino(26,ok=>{if(!ok){suena('fallo');return aviso('La red se resiste. Otra vez')}E.redes++;suena('tela');if(E.redes<3)return aviso('Cortas un tramo. Quedan '+(3-E.redes));E.tortuga=1;tor.i=1;charla([['Nilo','¡Está libre! Es más vieja que todos nosotros juntos.'],['Berta','Nos está mirando. Creo que quiere que la sigamos.']]).then(()=>{sigue();aviso('Sigue a la tortuga')})})}
const registrar=()=>pedazo('p4',['Nilo','El último pedazo. Y un papel de la armada.'],[YO,'«Orden: capturar con vida a la capucha roja. Barco asignado: La Loba, velas negras».'],['Nilo','La Loba. Ese era el barco de tu padre.'],['Berta','O se lo quitaron, o…'],[YO,'No lo digas.'])
async function darFiebre(){if(!abordo('nilo')||don('nilo')){E.fiebre=1;return}E.fiebre=1;const o=[E.na>=3?'Darle toda el agua que pida (−3)':'Cuidarlo toda la noche','Que aguante. Hay que seguir'];await di('Berta','Para el barco. Nilo está ardiendo. Es fiebre.');const r=await di('Nilo','Estoy bien. No me dejen en una isla. Por favor.',o)
  if(!r){if(E.na>=3)E.na-=3;else{E.comida=max(25,E.comida-25);E.agua=max(25,E.agua-20)}E.fiebre=2;E.lealtadNilo=2;await di('Nilo','Soñé que tenía una familia grande y ruidosa. Y me desperté y ahí estaban.')}else{E.lealtadNilo=1;await di('Berta','Va a aguantar. Los niños siempre aguantan. Eso no lo hace estar bien.')}sigue()}
async function finDos(){E.cap=10;vel=0;let a=0;while(a<6.3&&agua(E.bx+cos(a)*8,E.bz+sin(a)*8)<3)a+=.4
  await cinta('loba',()=>{E.hora=.9;caza.modo=0;E.cazador=1;caza.x=E.bx+cos(a)*8;caza.z=E.bz+sin(a)*8;caza.a=E.bh})
  foco={x:caza.x,y:1.6,z:caza.z,zoom:9};await charla([['Nilo','Velas negras. Nadie respire.'],['Berta','Nos tiene a tiro. ¿Por qué no dispara?']])
  if(await di('Nilo','Y nosotros a ellos. ¿Qué hacemos?',['Esperar. Quiero oír qué dice',E.nivel>1?'¡Fuego! Disparar primero':'¡A toda vela! Embestirlo'])){E.herido=1;E.casco=max(25,E.casco-30);suena('canon');tiembla=.6;suena('impacto');await charla([['Berta','¡Le diste! ¡Le diste al capitán!'],['El Cazador','No respondan. ¡Que nadie responda!'],['Nilo','Está sangrando. Y no dispara. ¿Por qué no dispara?']]);marca()}
  await charla([['El Cazador','Capucha roja. Sigue navegando.'],[YO,'¿Qué?'],['El Cazador','Hoy no te vi. Mañana sí. Ve al sur, detrás de la tormenta. Y lleva cañones.'],['Nilo','Levantó la mano para despedirse. Llevaba un anillo de plata.']])
  foco=null;await telon('','',()=>{E.cazador=0});await actoTres()}
async function actoTres(){await telon('','',()=>{E.cap=11;E.cazador=0;caza.modo=0});await charla([['Berta','El mapa lleva al sureste, donde la tormenta no para nunca.'],E.nivel>1?['Nilo','Tenemos cañones. Tenemos vela. Tenemos miedo. Estamos listos.']:['Nilo','Con este barco no pasamos. Fermín, el de Bahía Tortuga, hace goletas.']]);sigue()}
// Al abrir una partida guardada a mitad de una escena
function retomar(){if(E.cap===8)actoDos();else if(E.cap===10){E.cap=9;guardar()}else if(E.cap===15)actoCuatro();else if(E.cap>15)retomar456()}

// ---------- Acto 3: la verdad
const ENTREGA='Que me lleven a mí. Y que dejen en paz a los demás'
async function hPadre(){foco=gente.padre.position
  if(E.cap===13&&!E.fin&&E.jefe!=='yo'){const va=abordo('yo');await charla([['El Cazador','Esa capucha. Sabía que iba a llegar. Pero tú no eres quien la llevaba.'],va?['Lobezno','Aquí estoy, papá. Ahora manda '+NOM[E.jefe]+'. Me ganó el puesto limpiamente.']:[YO,'Era de tu lobezno. Se lo llevó el mar. Yo la llevo por los dos.'],va?['El Lobo','Hola, lobezno. Cómo has crecido.']:['El Lobo','Dame un momento. Diez años cuidando que nadie llegara primero. Y llegó el mar.'],[YO,'¿Mataste al gobernador?'],['El Lobo','Sí. Iba a quemar este Refugio, con las familias de la Manada adentro.'],['El Lobo','La armada me dio a elegir: cazar esa capucha, o ver arder esto. Llegaba tarde a propósito.'],['Berta','Siento cortar la reunión. Hay luces en el agua. Nos siguieron.']])}
  else if(E.cap===13&&!E.fin)await charla([['El Cazador','Llegaste. Sabía que ibas a llegar.'],[YO,'Quítate el sombrero.'],['Tu padre','Hola, lobezno. Cómo has crecido.'],[YO,'Te lloré diez años. Y me perseguiste con cañones.'],['Tu padre','Si te cazaba yo, no te cazaba nadie más. Llegaba tarde a propósito.'],['Nilo','¡Nos embestiste!'],['Tu padre','Con veinte soldados mirándome. Contaba los segundos hasta verlos a flote.'],[YO,'¿Mataste al gobernador?'],['Tu padre','Sí. Iba a quemar este Refugio, con las familias de la Manada adentro.'],['Tu padre','Salí por la cocina con una capucha roja. Era igual a la tuya.'],['Tu padre','Cuando supe a quién culpaban, ya me tenían. O te cazaba, o ardía esto.'],['Berta','Siento cortar la reunión. Hay luces en el agua. Nos siguieron.']])
  if(E.herido&&E.fin!==9)await charla([['Tu padre','Me dejaste un recuerdo en el hombro. Buen tiro.'],['Berta','Entonces hoy vas a pelear con uno solo.']])
  if(E.carpa===1&&E.fin!==9)await charla([['Nilo','Fue la carpa, ¿verdad?'],['Tu padre','Pepito Pérez. Salcedo le paga por cada carpa que regala.']])
  if(traicion()){const k=traidor();await di(NOMBRES[k],'Fui yo. Dejé un farol encendido en la popa. Nunca supe si para ti yo era tripulación o carga.',['No hay tiempo para esto'])}
  const o=['Te perdono. Peleamos juntos','Vas a pagar por lo que hiciste. Te entrego'];if(confianza()>=6)o.push('Que crean que morimos. Nos vamos todos');else await di('Berta','Podríamos desaparecer. Pero para eso hay que confiar, y aquí no todos confían en ti.')
  o.push(ENTREGA)
  const r=await di('Tu padre','Es la almiranta Salcedo. Viene por los dos. Tú decides, lobezno.',o);if(o[r]===ENTREGA)return finTemprano('celda',()=>{E.fin=9;return hPadre()});E.fin=[2,1,3][r]
  if(E.fin===1)await charla([['Almiranta Salcedo','Entréguenlo y suban las manos.'],['Tu padre','Está bien. Yo también me habría entregado.'],['Almiranta Salcedo','Gracias. Ahora, el resto. Nadie sale vivo de esta isla.'],[YO,'¡A los cañones!']])
  if(E.fin===2)await charla([['Tu padre','La Loba por la izquierda. Tú por la derecha. '+(E.jefe==='yo'?'Como cuando eras así de alto.':'Sin miedo.')],...(E.jefe==='yo'?[[YO,'Nunca me dejaste disparar.'],['Tu padre','Hoy sí.']]:[[YO,'¿Y si fallo?'],['Tu padre','Entonces disparas otra vez.']])])
  if(E.fin===3)await charla([['Tu padre','Dejo La Loba ardiendo a la deriva, con mi sombrero en el timón. Que la encuentren.'],[YO,'Y mi capucha.'],['Berta','Las familias ya van en los botes, por el oeste. Hay que distraerlos y perderse.']])
  E.cap=14;E.rescate=0;E.casco=max(E.casco,80);sigue();aviso(E.fin===3?'Sube al barco y escapa hacia el oeste':'Sube al barco. ¡A pelear!',6000)}
// ---------- Cañones, rayos y remolinos
const bat={on:false,e:[],carga:0,aliada:0},SALIDA=[254,233.1],REMOLINOS=[[292.1,180.2],[306.9,165.6],[329.3,173.2],[290.9,205.4],[350.3,183.7],[318,197]]
const enemigo=()=>mk(b=>{ship(b,5.6,{w:2,h:1.15,masts:[.1,-.2],mh:4.6,sail:'#dfe7f2',stripe:'#3d5a98',flag:'#3d5a98',c:['#1c2238','#3d5a98','#8fa1c2','#c9a06a'],guns:3})}),flota4=Array.from({length:4},()=>{const o=enemigo();o.visible=false;return{o,x:0,z:0,a:0,hp:0,t:0,h:0}})
const anillo=new T.RingGeometry(.8,1,28);anillo.rotateX(-PI/2);const tiros=Array.from({length:14},()=>{const b=new T.Mesh(new T.SphereGeometry(.24,8,6),new T.MeshBasicMaterial({color:'#17131f'})),r=new T.Mesh(anillo,new T.MeshBasicMaterial({color:'#ff5a36',transparent:true,opacity:.9,depthWrite:false}));b.visible=r.visible=false;scene.add(b,r);return{b,r,t:9,d:1}})
const rayoG=mk(b=>{let x=0;for(let k=0;k<7;k++){const n=(rnd(k+9)-.5)*2;b.add(BX(),'#ffffff',(x+n)/2,k*2.2+1.1,0,.2,2.4,.2,0,0,(x-n)/2.4,true);x=n}});rayoG.visible=false;let relampago=0,prayo=2
const remo=REMOLINOS.map(([x,z])=>{const g=new T.Group();for(let k=0;k<6;k++){const q=new T.RingGeometry(.7+k*.6,.95+k*.6,20,1,k*1.1,3.6);q.rotateX(-PI/2);g.add(new T.Mesh(q,new T.MeshBasicMaterial({color:k<2?'#16324f':'#dff3f5',transparent:true,opacity:k<2?.8:.55-k*.05,depthWrite:false})))}g.position.set(x,.38,z);g.visible=false;scene.add(g);return g})
// Un proyectil cae en un punto marcado; al caer llama a fin(x,z)
function lanzar(x0,z0,x,z,d,fin,rojo=1,rayo=0){const q=tiros.find(t=>t.t>=t.d);if(!q)return;Object.assign(q,{x0,z0,x,z,d,fin,t:0,rayo});q.r.material.color.set(rojo?'#ff5a36':'#ffc857');q.r.position.set(x,.5,z);if(!rayo)suena(E.cap===19?'crujido':E.cap===21||E.cap===22?'lava':'canon',x0,z0)}
function golpe(n){E.casco-=n*(don('bruna')?.7:1)*(plato_(4)?.75:1)*(E.rincon&4?.85:1)*aguante()*dif();tiembla=.5;suena('impacto');hud()}
const alcance=(x,z,r,n)=>{if(!E.pie&&hypot(E.bx-x,E.bz-z)<r)golpe(n)}
function empezarBatalla(){const F=E.cap===26;bat.on=true;bat.carga=1;bat.amigos=F?ALIADAS.map(q=>q):[];bat.e=F?[...flota4.slice(0,E.salcedo===1?3:4),insignia]:flota4.slice(0,3+(traicion()||E.carpa===1?1:0));bat.e.forEach((q,i)=>{let a=2.2+i*1.1,n=0;do{a+=.5;q.x=E.bx+cos(a)*20;q.z=E.bz+sin(a)*20}while((agua(q.x,q.z)<4||q.x>LIM.x1||q.z>LIM.z1||q.z<LIM.z0||q.x<LIM.x0)&&n++<14);q.a=0;q.hp=q===insignia?20:F?6:5;q.t=2.5+i;q.h=0;q.o.visible=true});if(E.fin===2){bat.aliada=3;caza.a=PI;if(F)[caza.x,caza.z]=[52.5,32.7]}if(F)colocarAliadas();aviso(F?'¡No peleas solo! Hunde a la escuadra de Valdés.':E.fin===3?'No tienes que ganar. Tienes que llegar al oeste.':'Acércate y dispara. Sal de los círculos rojos.',6000)}
function finBatalla(){bat.on=false;bat.e.forEach(q=>q.o.visible=false);bat.e=[];tiros.forEach(t=>{t.t=t.d;t.b.visible=t.r.visible=false})}
const blanco=()=>bat.e.filter(q=>q.hp>0&&hypot(q.x-E.bx,q.z-E.bz)<alcanza()).sort((a,b)=>hypot(a.x-E.bx,a.z-E.bz)-hypot(b.x-E.bx,b.z-E.bz))[0]
const dar=q=>()=>{if(q.hp<=0)return;q.hp--;q.h=.5;salpica(q.x,q.z,16,1.3);for(let i=0;i<9;i++)chispa(q.x+Math.random()-.5,1.6,q.z+Math.random()-.5,Math.random()*4-2,3+Math.random()*3,Math.random()*4-2,.7,.16,i%2?'#ffb347':'#4b2a22',9,1);suena('impacto',q.x,q.z);if(!q.hp){suena('hundir',q.x,q.z);E.oro+=6;darRara(4);aviso('¡Barco hundido! +6 monedas');bien();hud()}}
function fuego(){const q=blanco();if(!q||bat.carga>0)return;bat.carga=(don('simon')?.75:enForma('simon')?1.1:1.7)*carga_();practica('simon');tiembla=.15;lanzar(E.bx,E.bz,q.x+cos(q.a)*2.2,q.z-sin(q.a)*2.2,.6,dar(q),0)}
// Un rayo cae cerca de tu rumbo; el círculo rojo avisa
const rayo=n=>{const d=vel*.9+Math.random()*3-1;lanzar(0,0,E.bx+cos(E.bh)*d+soplo[0]*1.4+Math.random()*3-1.5,E.bz-sin(E.bh)*d+soplo[1]*1.4+Math.random()*3-1.5,1.4,(x,z)=>{relampago=.35;rayoG.position.set(x,0,z);suena('rayo',x,z);alcance(x,z,2,n)},1,1)}
function pasoActos(dt){
  if(E.cap<9)return;pasoBusca(dt);if(modo!=='juego')return;const p=pos(),dl=hypot(p.x-LOBO.x,p.z-LOBO.z)
  if(E.cap===9&&E.pie&&!E.carpa&&hypot(E.x-PEPITO[0],E.z-PEPITO[1])<5.5&&pisable(E.x,E.z)){hPepito();return}
  if(E.cap===9&&!E.busca){if(!E.fiebre&&!E.pie&&E.p2+E.p3+E.p4===1&&agua(E.bx,E.bz)>3){darFiebre();return}if(E.p2&&E.p3&&E.p4&&!E.pie&&agua(E.bx,E.bz)>3){finDos();return}}
  if(E.tortuga===1){const [x,z]=CAMINO[tor.i],d=hypot(x-tor.x,z-tor.z),c_=hypot(p.x-tor.x,p.z-tor.z),c=c_<11,vt=4.2+2*suave((8-c_)/4);if(d<.5){if(tor.i===CAMINO.length-1){E.tortuga=2;aviso('La tortuga se detiene junto a un naufragio')}else tor.i++}else if(c){tor.x+=(x-tor.x)/d*vt*dt;tor.z+=(z-tor.z)/d*vt*dt;tor.a+=wrap(atan2(-(z-tor.z),x-tor.x)-tor.a,PI*2)*min(1,dt*3)}}
  // El barco no la atraviesa: si nada, se aparta ella; con la red, se aparta el barco; y cuando descansa, se sumerge y deja pasar
  tor.hondo=(tor.hondo||0)+((!E.pie&&E.tortuga===2?suave((6.4-hypot(tor.x-E.bx,tor.z-E.bz))/1.6):0)-(tor.hondo||0))*min(1,dt*2.4)
  if(!E.pie&&E.cap<14&&E.tortuga<2&&!(tor.salva>0)&&hypot(tor.x-E.bx,tor.z-E.bz)<8){const [q,nx,nz]=encima({x:E.bx,z:E.bz,a:E.bh},LARGO(),ANCHO(),tor,tor.L,tor.w),k=min(q,dt*8);if(q>0){if(E.tortuga===1&&agua(tor.x-nx*k,tor.z-nz*k)>1.2){tor.x-=nx*k;tor.z-=nz*k}else{E.bx+=nx*k;E.bz+=nz*k;vel*=1-min(1,dt*3)}}}
  if(!E.pie&&dl<LOBO.r&&(E.cap<11||E.cap===11&&(E.nivel<2||E.busca))){const a=atan2(E.bz-LOBO.z,E.bx-LOBO.x);E.bx=LOBO.x+cos(a)*LOBO.r;E.bz=LOBO.z+sin(a)*LOBO.r;vel*=.5;if($('toast').hidden)aviso(E.busca?'No con alguien perdido en el mar.':E.cap<11?'Una tormenta que no se acaba nunca. Sin el mapa completo es un suicidio.':'Las olas son demasiado grandes. Hace falta la goleta de Fermín.')}
  else if(E.cap===11&&dl<LOBO.r){E.cap=12;cinta('tormenta',()=>{E.hora=.9;E.casco=max(E.casco,70)}).then(()=>aviso('Un círculo rojo es un rayo a punto de caer. ¡Sal de ahí! Y no te acerques a los remolinos.',8000));return}
  if(E.cap===12){if((prayo-=dt)<0){prayo=1.5+Math.random();rayo(14)}
    if(E.pie){E.cap=13;caza.a=2.4;finBatalla();cinta('refugio',()=>{E.hora=.73}).then(()=>aviso('El barco negro está anclado aquí. Busca a su capitán.',6000));return}}
  if(E.cap>=12&&E.cap<15&&!E.pie)for(const [x,z] of REMOLINOS){const dx=x-E.bx,dz=z-E.bz,d=hypot(dx,dz)||1;if(d<5.5){const f=(5.5-d)*.75*dt;E.bx+=(dx/d-dz/d*.6)*f;E.bz+=(dz/d+dx/d*.6)*f;if(d<1.1){golpe(18);empuje=[-dx/d*14,-dz/d*14]}}}
  if(E.cap===14){if(!bat.on){if(!E.pie)empezarBatalla()}else batalla(dt)}
  if(E.cap>15)paso456(dt);if(modo!=='juego')return
  for(const q of tiros)if(q.t<q.d&&(q.t+=dt)>=q.d){if(!q.rayo&&agua(q.x,q.z)>0)salpica(q.x,q.z,12,1.2);q.fin(q.x,q.z)}
}
function batalla(dt){bat.carga-=dt;const vivos=bat.e.filter(q=>q.hp>0)
  for(const q of vivos){const dx=E.bx-q.x,dz=E.bz-q.z,d=hypot(dx,dz)||1,k=d>8?0:d>5?1:2,s=bat.e.indexOf(q)%2?1:-1;guiar(q,q.x+(k===2?-dx:k?-dz*s:dx),q.z+(k===2?-dz:k?dx*s:dz),E.cap===14&&E.fin===3?4.3:3.5,1.3,dt);for(const o of vivos)if(o!==q){const a=q.x-o.x,b=q.z-o.z,e=hypot(a,b)||1;if(e<4.5){q.x+=a/e*dt*2;q.z+=b/e*dt*2}}
    if((q.t-=dt)<0&&d<14&&!E.pie){q.t=(3.4+Math.random()*1.6)*(1-temible()*.3);const v=vel*1.1;lanzar(q.x,q.z,E.bx+cos(E.bh)*v+Math.random()*3-1.5,E.bz-sin(E.bh)*v+Math.random()*3-1.5,1.3,(x,z)=>alcance(x,z,1.9,8+temible()*6))}}
  if(E.fin===2&&vivos.length){const q=vivos.sort((a,b)=>hypot(a.x-caza.x,a.z-caza.z)-hypot(b.x-caza.x,b.z-caza.z))[0],d=hypot(q.x-caza.x,q.z-caza.z),dx=q.x-caza.x,dz=q.z-caza.z;guiar(caza,d>8?q.x:caza.x-dz,d>8?q.z:caza.z+dx,3.6,1.1,dt);if((bat.aliada-=dt)<0&&d<14){bat.aliada=E.herido?13:6;lanzar(caza.x,caza.z,q.x,q.z,.8,dar(q),0)}}
  bat.amigos.forEach((q,i)=>{if(!vivos.length)return;const o=[...vivos].sort((a,b)=>hypot(a.x-q.x,a.z-q.z)-hypot(b.x-q.x,b.z-q.z))[0],dx=o.x-q.x,dz=o.z-q.z,d=hypot(dx,dz)||1;guiar(q,d>8?o.x:q.x-dz,d>8?o.z:q.z+dx,3.3,1.3,dt);if((q.t-=dt)<0&&d<13){q.t=6.5+Math.random()*3;lanzar(q.x,q.z,o.x,o.z,.8,dar(o),0)}})
  if(E.cap===26){if(!vivos.length)ganarPuerto();return}
  if(E.fin===3?hypot(E.bx-SALIDA[0],E.bz-SALIDA[1])<6:!vivos.length)final()}
function perderActos(){
  if(E.cap>15)return perder456();
  if(E.cap===14&&E.casco<=0&&E.tortuga===2&&!E.rescate){E.rescate=1;E.casco=60;empuje=[-6,4];bien();tor.salva=6;aviso('¡La tortuga! Los levanta del agua sobre su espalda.',6000);hud();return}
  const b=E.cap===14,h=E.vida<=0;finBatalla();telon(h?'Te venció el mar':'Tu barco se hunde',b?'Las familias del Refugio te sacan del agua. Todavía no termina.':'La marea te devuelve, con lo poco que flotaba.',()=>{E.vida=80;E.casco=b?100:70;E.comida=max(45,E.comida);E.agua=max(45,E.agua);if(!b){E.nc=floor(E.nc/2);E.na=floor(E.na/2)}else E.rescate=0;[E.bx,E.bz]=b?[325,230.5]:E.cap===12?[278,158]:[217,73.5];E.pie=0;E.bh=b?PI:0;vel=0;caza.modo=0;caza.frio=12;if(E.cazador)[caza.x,caza.z]=[261.5,103.4]})}

// ---------- Finales
async function final(){finBatalla();sumaF('b',30);const f=E.fin;E.finales|=[0,1,2,4][f];foco=null;E.salcedo=0
  if(f!==3){foco={x:E.bx+4,y:1,z:E.bz+4};await charla([['Nilo','¡Hay alguien en el agua! Es la almiranta. Se está hundiendo.'],['Almiranta Salcedo','No les voy a pedir nada.']]);E.salcedo=1+await di('Berta','Quiso matarnos a todos. ¿Qué hacemos?',['Tírenle una cuerda','Que el mar decida']);await charla(E.salcedo===1?[['Almiranta Salcedo','¿Por qué?'],[YO,'Porque alguien tiene que ser el primero.']]:[['Nilo','Ya no se la ve.'],['Berta','Sus hombres sí nos vieron a nosotros.']]);marca()}
  await cinta([,'venganza','perdon','desaparecer'][f],()=>{E.cap=15;E.hora=.29;E.casco=100;E.vida=100;E.pie=0;E.bx=325;E.bz=231.5;E.bh=PI/2;vel=0;[caza.x,caza.z]=[337,238];caza.a=0});await actoCuatro()}
async function recordar(){foco={x:325,y:2,z:215};if(await di('El lobo de piedra','El lobo recuerda la noche de las luces en el agua. Si vuelves, vivirás otra vez todo lo que vino después.',['Volver a esa noche','Dejarlo así']))return sigue();E.cap=13;E.hora=.88;caza.a=2.4;E.fin=9;await hPadre()}

// ---------- Acciones y objetivos
function buscarActos(add,c){if(E.cap<9)return
  const g=(k,fn,r=2.3)=>add(gente[k].position.x,gente[k].position.z,r,'Hablar',fn)
  if(bat.on){const q=blanco();if(q&&!E.pie)c.push({d:0,x:q.x,z:q.z,fuego:1,t:bat.carga>0?'Cargando…':'¡Fuego!',fn:fuego});return}
  if(E.pie){g('pepito',E.carpa?irTienda:hPepito);g('remedios',hRemedios,2.7);g('fermin',hFermin,2.7);g('cosme',hCosme,2.8);if(E.vera!==2)g('vera',hVera);if(E.simon!==2)g('simon',hSimon);if(E.cap===13)g('padre',hPadre,3);if(!E.p2)add(213,55,1.7,'Robar el pergamino',robar)
    if(!E.p3){if(E.toque<4)CABEZAS.forEach((q,i)=>add(q.x,q.z,1.9,'Tocar '+q.n,TOCAR[i]));else add(198,165.4,2.2,'Tomar el pergamino',tomarRollo);add(194.4,167.6,1.6,'Leer la piedra',leer)}if(E.cap===50)add(325,214.6,3.2,'Mirar al lobo',recordar)}
  else{if(!E.tortuga)add(tor.x,tor.z,6.5,'Cortar las redes',redes);if(E.tortuga===2&&!E.p4)add(286,125,10,'Registrar el naufragio',registrar)}
  if(E.cap>15)buscar456(add,c)
}
const TOCAR=CABEZAS.map((_,i)=>()=>tocar(i)),leer=()=>aviso('Está tallado: «Primero lo que nada. Al final, lo que aúlla».',6000);for(const f of [robar,hPepito,tomarRollo,leer,redes,registrar,recordar,...TOCAR])f.va=1
function metaActos(s){const p=pos()
  if(E.busca)return s(textoBusca(),E.busca.x,E.busca.z);if(E.cap>15)return meta456(s)
  if(E.cap<=10){if(E.p2&&E.p3&&E.p4)return E.pie?s('Vuelve al barco para unir el mapa',E.bx,E.bz):s('Aléjate de la costa',NaN,0)
    if(E.tortuga===1)return s('Sigue a la tortuga',tor.x,tor.z)
    const l=[];if(!E.p2)l.push(s(E.cosme?'Compra el mapa a Cosme ('+(E.notas&4?40:60)+') o róbalo de su patio':'Busca a Cosme en Bahía Tortuga',E.cosme?213:211.7,E.cosme?55:62.35));if(!E.p3)l.push(E.toque===4?s('Toma el pergamino de la losa',198,165.4):E.simon?s('Toca las cuatro piedras en orden',198,164):s('Busca las cuatro cabezas de piedra',190.2,170));if(!E.p4)l.push(E.tortuga===2?s('Registra el naufragio',286,125):s('Busca el cementerio de barcos',256,144))
    const lista=l.map(q=>[hypot(q[1]-p.x,q[2]-p.z),q]).sort((a,b)=>a[0]-b[0]);return E.p2+E.p3+E.p4||lista[0][0]<24?lista[0][1]:l[0]}
  if(E.cap===11)return E.nivel<2?s(E.oro>=40&&E.nm>=8?'Pide la goleta a Fermín':`Para la goleta: ${min(40,E.oro)} de 40 monedas, ${min(8,E.nm)} de 8 maderas`,231.4,68.2):s('Entra en la tormenta',LOBO.x,LOBO.z)
  if(E.cap===12)return s('Llega a la isla del Lobo',LOBO.x,LOBO.z);if(E.cap===13)return s('Habla con el capitán',328.2,218.6)
  if(E.cap===14)return E.pie?s('¡Al barco!',E.bx,E.bz):E.fin===3?s('¡Escapa hacia el oeste!',...SALIDA):(q=>s('Barcos de la armada: '+q.length,q[0]?.x??NaN,q[0]?.z??0))(bat.e.filter(q=>q.hp>0).sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z)))
  return s('Vuelve al Refugio',325,217)}
function ambienteActos(dt){
  const a2=E.cap>=9,lej=hypot(mira.x-LOBO.x,mira.z-LOBO.z)<60;gente.vera.visible=E.vera!==2||!!gente.vera.sigue;gente.simon.visible=E.simon!==2||!!gente.simon.sigue;gente.padre.visible=E.cap===13||E.cap>14&&(E.fin!==1||E.cap>=25);capitan.visible=E.cap<11||bat.on;gente.pepito.visible=a2;puestoP.visible=E.carpa===1&&hypot(mira.x-PEPITO[0],mira.z-PEPITO[1])<40;carpaG.forEach((g,i)=>g.visible=i?E.carpa===1&&(i===1?E.cap>=13:E.cap>=16):a2&&E.carpa!==1);VEC.forEach((g,i)=>{const v=g.visible=E.cap>=13&&hypot(g.position.x-mira.x,g.position.z-mira.z)<30;if(v)andar(g,0,dt,i%2&&sin(reloj*.4+i)>.3?'habla':'')});ambiente456(dt);ambiente78(dt)
  CABEZAS.forEach((q,i)=>q.l.visible=!!E.p3||i<E.toque);rollo.visible=E.toque===4&&!E.p3;rollo.rotation.y=reloj;rollo.position.y=SUELO+1.2+sin(reloj*2)*.1
  if(!E.tortuga||E.tortuga===2&&!tor.salva&&E.cap<14){if(!E.tortuga)[tor.x,tor.z]=CAMINO[0];else [tor.x,tor.z]=CAMINO.at(-1)}
  if(tor.salva>0){tor.salva-=dt;tor.x=E.bx+cos(E.bh)*-1;tor.z=E.bz+sin(E.bh)}tor.o.visible=a2&&(E.cap<14||tor.salva>0);tor.red.visible=!E.tortuga;flota(tor.o,tor.x,tor.z,tor.a,1);{const q=tor.o.visible?hypot(tor.x-(tor.ux??tor.x),tor.z-(tor.uz??tor.z)):0;tor.ux=tor.x;tor.uz=tor.z;tor.va=(tor.va||0)+((dt&&q<2?q/dt:0)-(tor.va||0))*min(1,dt*6);if(dt&&tor.o.visible){nadar(tor.o,tor.salva>0?5:tor.va,dt);if(tor.va>1&&floor(tor.o.f/PI/2)!==floor((tor.o.f-dt*3)/PI/2)){for(const s of[-1,1])onda(tor.x+sin(tor.a)*s*1.7+cos(tor.a),tor.z+cos(tor.a)*s*1.7-sin(tor.a),.7)}}}tor.o.position.y-=tor.salva>0?.9:.1+1.5*(tor.hondo||0)
  if(E.cap>=13&&!bat.on&&E.cap!==15&&!caza.puerto){caza.x=246;caza.z=144}
  remo.forEach((g,i)=>{g.visible=lej&&E.cap>=11&&E.cap<15;g.rotation.y=-reloj*(1.6+i*.1)})
  for(const q of bat.e){q.h=max(0,q.h-dt);if(q.hp>0)flota(q.o,q.x,q.z,q.a,.6);else{q.o.position.y-=dt*.8;q.o.rotation.z+=dt*.25;if(q.o.position.y<-6)q.o.visible=false}if(q.h>0)q.o.position.y+=sin(q.h*40)*.12}
  for(const q of tiros){const v=q.t<q.d,k=min(1,q.t/q.d);q.b.visible=v&&!q.rayo;q.r.visible=v;if(v){q.b.position.set(q.x0+(q.x-q.x0)*k,1.4+sin(k*PI)*4-k,q.z0+(q.z-q.z0)*k);q.r.position.y=ola(q.x,q.z)+.25;q.r.scale.setScalar(2.6-k*.8)}}
  relampago=max(0,relampago-dt);rayoG.visible=relampago>.15;if(relampago>0&&!calm)hemi.intensity+=relampago*2
}
