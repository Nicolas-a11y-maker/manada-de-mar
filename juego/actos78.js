'use strict'
// Actos 7 y 8, y el final. cap: 31 seguir las campanas en la niebla, 32 bajar a Isla Callada, 33 juntar las hojas del libro, 34 decidir, 36 avisar a las islas,
// 37 el plan, 38 las cinco olas, 39 el amanecer, 50 mar libre
nueva('nerea',{c:'#5f7488',k:3,s:.76,hc:'#e9edf2',lg:1},310.4,325.4);nueva('ines',{c:'#57a868',k:2,s:.7,hc:'#f0f0f0',lg:1},328.2,218.6)
const BRUMOSA={x:292,z:320,r:62},BOYAS=[[216.1,298.2],[248.9,328.3],[282.8,295.8]].map(([x,z],i)=>({x,z,i,o:mk(b=>{b.add(CY(.8,1,12),'#c44f36',0,.05,0,.85,.6,.85).add(CY(1,1,12),CR,0,.2,0,.86,.14,.86);for(let k=0;k<4;k++)b.add(CY(1,1,5),WK,cos(k*PI/2+.78)*.4,1.05,sin(k*PI/2+.78)*.4,.05,1.5,.05,sin(k*PI/2+.78)*-.22,0,cos(k*PI/2+.78)*.22);b.add(CY(.45,1,10),'#d9a03a',0,1.15,0,.24,.36,.24).box(WK,0,1.75,0,.5,.08,.5).lit('#ffd27a',0,1.98,0,.26,.32,.26)})}))
// El Olvido: el barco gris que ronda la niebla con su luz
const RONDA7=[[231,316.2],[251.7,304.5],[266.6,316.5],[269.4,298.7],[251.5,289.6],[233.8,298.4]],olvido={o:mk(b=>{ship(b,6.4,{w:2.2,h:1.4,masts:[.05,-.2],mh:5.2,sail:'#9fb1ba',stripe:'#7b8f9a',flag:'#9fb1ba',c:['#46525c','#66757f','#8b9aa3','#a9b5bb'],cabin:0});b.lit('#a8fff0',3,2.1,0,.34,.42,.34).box('#46525c',3,1.2,0,.08,.8,.08)}),x:251.5,z:289.6,a:0,i:4,L:6.4,w:1.2,R:4.8}
olvido.c=new T.Mesh(new T.CircleGeometry(olvido.R,32),new T.MeshBasicMaterial({color:'#b5fff0',transparent:true,opacity:.3,depthWrite:false}));olvido.c.rotation.x=-PI/2;scene.add(olvido.c)
const HOJAS=[[326.6,338.4],[301.4,340.4],[264,349.6],[347.6,299]].map(([x,z],i)=>{const o=mk(b=>{b.add(rocaG(i),'#8b90a8',0,.2,0,.55,.35,.5).box('#6b6f8a',0,.3,0,.7,.1,.5)}),h=mk(b=>b.box('#fff3d2',0,0,0,.42,.03,.56).box('#8a4b2f',0,.02,-.12,.28,.02,.04).box('#8a4b2f',0,.02,0,.3,.02,.04).box('#8a4b2f',0,.02,.12,.22,.02,.04));o.position.set(x,SUELO,z);return{x,z,h}})
const CALLADOS=[[314.4,328.4,'#8b98a5',.72],[306.6,331,'#9aa39b',.7],[316.6,323.4,'#7d8896',.5],[320.8,334.8,'#a39c92',.74],[305.6,336.6,'#e8a13a',.76],[308.2,334.4,'#3f8f86',.74],[303,334.6,'#c76b52',.78]].map(([x,z,c,s],i)=>{const g=muneco({c,s,k:i%4,h:i>3?'band':'',hc:['#c9ced6','#5a5f6b','#8d8f9f','#3b3f4a','#fdf0d5','#ffc857','#7fb7d6'][i]});g.position.set(x,SUELO,z);g.rotation.y=i;return g})
const lilaH=muneco({c:'#e4572e',h:'hood',s:.5,k:1,hc:'#4b2a22'});lilaH.position.set(12.6,SUELO,3)

// ---------- Acto 7: la niebla
async function actoSiete(){await cinta('callada',()=>{Object.assign(E,{cap:31,boyas:0,hojas:0,libro:0,avisos:0,marea:0,olas:0,capucha:0,busca:null,hora:.42,pie:0,bx:198,bz:256,bh:-.7,calor:100});vel=0;E.casco=100;E.vida=max(E.vida,80);E.comida=max(E.comida,50);E.agua=max(E.agua,50);muelleA=null})
  await charla([['Tomás','Hace cuatro días salieron tres botes al sureste. Desde el faro solo se ve niebla.'],['Nilo','Aquí no hay viento. Ni gaviotas. Ni nada.'],[YO,'Escuchen. Eso es una campana.']])
  sigue();aviso(E.campanaN===1?'La campana de Pepito contesta a la otra: la flecha no se pierde.':E.campanaN===2?'La campana de Pepito está rajada: suena a cacerola y llama la atención. Guíate por la otra.':'No se ve nada: guíate por la campana. Cuando suena, la flecha apunta hacia ella.',9000)}
let tB=0,campT=1,senal=0,oculto7=0
function reaparecer(){const b=BOYAS[E.boyas-1];E.pie=0;[E.bx,E.bz]=b?[b.x-2,b.z-2]:[201.1,277.2];vel=0;olvido.i=4;olvido.x=176;olvido.z=198}
function pasoNiebla(dt){const b=BOYAS[E.boyas],o=olvido,[tx_,tz_]=RONDA7[o.i];tB+=dt;senal-=dt
  if((campT-=dt)<0){campT=3.4;senal=1.3;suena('boya',b.x,b.z,1.7);onda(b.x,b.z,2.6)}
  if(hypot(tx_-o.x,tz_-o.z)<3)o.i=(o.i+1)%RONDA7.length;guiar(o,tx_,tz_,2.3*dif()*(E.campanaN===2?1.2:1),.9,dt);if(Math.random()<dt*.3)suena('crujido',o.x,o.z,2.5)
  if(!E.pie&&hypot(E.bx-b.x,E.bz-b.z)<4){E.boyas++;tB=0;campT=2;suena('marca');guardar();if(E.boyas>2){E.cap=32;return aviso('¡Tierra! Hay luces al sureste. Desembarca.',7000)}return aviso(E.boyas===1?'Suena otra campana, más adentro. Cuidado: algo ronda con una luz fría.':'Una más. No dejes que la luz te toque.',7000)}
  if(hypot(pos().x-ISLA7.x,pos().z-ISLA7.z)<15){E.cap=32;return}
  oculto7=!E.pie&&hypot(E.bx-(o.x+cos(o.a)*2.6),E.bz-(o.z-sin(o.a)*2.6))<o.R?oculto7+dt*dif():max(0,oculto7-dt)
  if(oculto7>.55){oculto7=0;suena('atrapado');telon('El Olvido','Una luz fría te cubre la cara. Por un momento no recuerdas adónde ibas, ni cómo te llamas. Después, otra vez, la campana.',reaparecer,3600)}}
const ISLA7={x:313,z:331}
async function hNerea(){foco=gente.nerea.position;const y=E.jefe==='yo'
  if(E.cap<=32){E.cap=32;await charla([['Mujer de gris','No digas tu nombre. Aquí se pierde enseguida.'],[YO,'Buscamos tres botes de pescadores.'],['Mujer de gris','Están bien. Lo que no encuentran es la salida. Nadie la encuentra.'],['Nilo','¿Y el barco de la luz fría? ¿Es un fantasma?'],['Mujer de gris','Es mi gente. Rondan para que nadie llegue. Ya nos encontraron una vez.'],['Nerea','Me llamo Nerea. Llevaba los libros del puerto. Si alguien estorbaba, yo tachaba su nombre. Sin nombre no hay casa, ni pan, ni tumba.'],['Nerea','Un día abrí el libro y el tachado era el mío.']])
    await di('Nerea','Del Libro de los Borrados quedan cuatro hojas: dos en esta isla y dos en los islotes. No me atrevo a leerlas.',['Las traeremos']);E.cap=33;sigue();return aviso('Busca las cuatro hojas. Brillan entre la niebla.',7000)}
  const n=contar(E.hojas,4);if(E.cap===33&&n<4){await di('Nerea',['Todavía ninguna. No hay prisa. Aquí el tiempo tampoco tiene nombre.','Una hoja. Reconozco mi letra. Ojalá no la reconociera.','Dos. Ya hay gente en la puerta, escuchando.','Falta una. Creo que sé cuál es.'][n]);return sigue()}
  if(E.cap!==34){await di('Nerea',E.libro===1?'Todas las noches leemos una hoja. Ya nadie baja la voz.':'Estoy escribiendo tu página. Es larga. No te quejes.');return sigue()}
  await charla([[YO,'Las cuatro. Hay cuarenta y siete nombres.'],['Nerea','Cuarenta y ocho. El último es el mío.']])
  await ordenar();E.libro=1+await di('Nerea','¿Qué hacemos con ellas?',['Leer los nombres en voz alta, todos juntos','Son tuyas. Escríbelos otra vez, uno por uno','Quemarlas. Lo pasado, pasado']);marca()
  await cinta([,'nombres','tinta','ceniza'][E.libro],()=>{E.hora=.4;E.cap=35;nieblaV=0;E.x=213;E.z=221})
  await charla(E.libro===3?[['Nilo','La niebla se fue. Pero ella no nos mira.'],['Nilo','Dijo que el mar ya se había ido así otra vez. Y cerró la puerta.']]:[['Nerea','Ya no la necesitamos. La niebla, digo.'],['Nilo','¡Se ve todo! ¡Se ve el Refugio! Estaban al lado.'],['Nerea','Esperen. Esto ya lo vi, cuando era chica. Se fue la niebla. Y detrás, el mar.'],['Nerea','Después volvió todo junto. La llamamos la Ola.']]);await actoOcho()}
// Las hojas se ordenan leyendo: cada una nombra lo que pasó antes. Alma, Marina, los Paz, la cocina
const ORDEN=[3,0,1,2],QUIENES=['Marina, la de las redes','Los hermanos Paz','La cocina del gobernador','Alma y su lobezno'],misHojas=()=>PAGINAS.map((f,i)=>[QUIENES[i],f()[0][1]]).filter((_,i)=>E.hojas>>i&1)
async function ordenar(){if(E.orden)return;await charla([['Nerea','Están revueltas. Ya no sé cuál fue primero. Ayúdame a ordenarlas.'],['Nilo','Cada hoja habla de otra.']]);let mal=0,n=0
  while(n<4){const q=ORDEN.slice(n).sort((a,b)=>a-b),r=await di('Nerea',['¿A quién borraron primero?','¿Y después?','¿Quién siguió?','Y queda…'][n],[...q.map(i=>QUIENES[i]),...(n<3?['Volver a leerlas']:[])]);if(r===q.length){await charla(misHojas().map(([,t])=>['Hoja rota',t]));continue}
    if(q[r]===ORDEN[n]){suena('pagina');n++;continue}mal++;suena('fallo');await di('Nerea',n===0?'No. A esa la borraron porque alguien ya faltaba. ¿Quién faltaba?':n===1?'Mmm. Las redes ya no tenían dueña cuando pasó eso. ¿Qué fue de ella?':'No puede ser. Esa hoja habla de gente que todavía no se había ido.')}
  E.orden=mal?2:1;bien();await di('Nerea',mal?'Ahí está. Ahora sí es una historia, y no cuatro manchas.':'A la primera. Gracias. Hasta me acuerdo del mar de entonces.')}
const TESTIGOS=[[0,['Marina me remendó una red. Fue el año después de que se llevaran a la Loba.','Cuando preguntó lo del impuesto, todos miramos el piso. Yo también.']],[1,['Los Paz pescaban frente a mi casa. Usaban las redes viejas de Marina, para que no se perdieran.','Eran dos. Reían igual.']],[3,['Me trajeron a los cinco. Yo lavaba platos en la cocina grande. Dejábamos pan para los Paz en la ventana.','Una mañana el pan seguía ahí.']]]
const PAGINAS=[()=>[['Hoja rota','«Marina, la que remendaba redes. Preguntó por qué subía el impuesto. No existe». Al margen: «La Loba lo habría preguntado antes, pero ya no estaba».']],
  ()=>[['Hoja rota','«Los hermanos Paz. Escondieron a un chico en su barca, bajo las redes de Marina. Ella ya no podía reclamarlas. No existen».'],['Nilo','Yo conocí a ese chico. Bueno. Era yo.']],
  ()=>[['Hoja rota','«Toda la cocina del gobernador, menos una. Le guardaban pan a la familia Paz, que ya no iba a volver. No existen».'],...(abordo('berta')?[['Berta','Menos una. Yo había salido a comprar sal.']]:[[YO,'Menos una. Berta nunca nos lo contó.']])],
  ()=>[['Hoja rota','«Alma, la Loba. Y su lobezno, de dos años. No existen». La página lleva el número uno.'],[YO,E.jefe==='yo'?'Ese es mi nombre. Me borraron antes de que aprendiera a escribirlo.':'Es quien cosió esta capucha. Y quien la llevaba.']]]
async function tomarHoja(i){foco={x:HOJAS[i].x,y:SUELO,z:HOJAS[i].z};E.hojas|=1<<i;suena('pagina');await charla(PAGINAS[i]());if(E.hojas===15)E.cap=34;sigue();bien();aviso(E.hojas===15?'Tienes las cuatro. Vuelve con Nerea.':'Hoja encontrada. Van '+contar(E.hojas,4)+' de 4.')}

// ---------- Acto 8: la Ola
const TIEMPO=()=>[340,250,210][AJ.dif]
// Quien quemó el libro se entera tarde; Valdés estorba o ayuda, según lo que se hizo con él
async function actoOcho(){await cinta('marea',()=>{Object.assign(E,{cap:36,avisos:0,avante:0,marea:TIEMPO()*(E.libro===3?.6:1)*[1,1,.8,1.15][E.juicio]*(E.orden===1?1.15:1),olas:0,capucha:0,hora:.45,pie:0,bx:301,bz:312,bh:PI/2,casco:100});vel=0;muelleA=null;E.comida=max(E.comida,50);E.agua=max(E.agua,50)})
  await charla([['Nilo','Miren la orilla. El agua se está yendo.'],[YO,'¿Cuánto tarda en volver?'],...(E.libro===3?[['Berta','Quien lo sabía ya no nos habla. Mejor suponer que poco.']]:[['Nerea','Cuando yo era chica, menos de un día.'+(E.orden===1?' Lo anoté. Ahora que todo está en su sitio, lo recuerdo bien: tenemos un poco más de lo que creen.':'')]]),...(E.juicio===2?[['Nilo','¡Y falta la campana de aviso! Anoche vieron a Valdés remando con algo tapado.']]:E.juicio===3?[['Berta','Valdés ya mandó avisar a los botes de pesca. Quién lo diría.']]:[]),['Berta','Hay que avisar a todos. El Refugio, Bahía Tortuga, el faro. ¡Vamos!']]);sigue();aviso('Avisa a las tres islas antes de que vuelva el mar.',7000)}
const AVISAN=[['ines','El Refugio','Doña Inés',[['Doña Inés','¿Otra vez correr? Mis piernas ya se saben el camino.'],['Doña Inés','¡Toquen la campana! ¡Todos a los barcos, y que alguien traiga mis gallinas!']]],['remedios','Bahía Tortuga','Remedios',[['Remedios','¿Una ola? ¿De qué tamaño? No me lo digas. Cierro.'],['Remedios','Hoy no vendo: hoy se regala. ¡Arriba, todo el mundo!']]],['tomas','Punta Faro','Tomás',[['Tomás','Desde arriba se ven peces donde nunca hubo playa. Ya me lo temía.'],['Tomás','Enciendo el faro de día. Que lo vea hasta quien no sepa leer.']]]]
async function avisar(i){const [k,,,l]=AVISAN[i];foco=gente[k].position;await charla(l);E.avisos|=1<<i;suena('campana');if(E.avisos===7){E.cap=37;E.oro+=20;sigue();return aviso('Todos avisados. Te dan 20 monedas para el viaje. Ve al puerto: Alma tiene un plan.',7000)}sigue();aviso('Van '+contar(E.avisos,3)+' de 3. El mar sigue bajando.')}
function pasoMarea(dt){if(E.busca)return;E.marea-=dt;if(E.marea<=0)telon('Volvió el mar','Fue tan rápido que nadie llegó a gritar. Despiertas de golpe, con la mano en el timón. Todavía hay tiempo. Esta vez lo sabes.',()=>{E.marea=TIEMPO()*.75;E.pie=0;[E.bx,E.bz]=[294.6,287];vel=0},3600)}
async function hPlan(){foco=gente.alma.position;if(E.cap!==37)return hDespues()
  await charla([['Alma','El puerto no aguanta. Lo construí yo.'],['Tu padre','A una ola se le mira a la cara, lobezno. De frente pasa por debajo. De lado, te parte.'],['Bruna','¿Salir? ¿Hacia ella?'],[YO,'Hacia ella. Todos los barcos, juntos.'],])
  E.avante=1+await di('Alma','¿Quién abre camino?',['La capucha roja','La Loba. Mi padre conoce esa ola','Nadie. Que cada barco se salve como pueda']);if(E.avante===2)await charla([['Tu padre','Por fin me dejas ir adelante.'],['Alma','Vuelve.'],['Tu padre','Siempre llego tarde. Pero llego.']]);if(E.avante===3)await charla([['Nilo','¿Cada quien por su lado? Eso no es una Manada.'],['Alma','…']]);marca()
  await cinta([,'adentro','adentroLobo','adentroSolos'][E.avante],()=>{E.cap=38;E.olas=0;ponerOlas()});aviso('La ola llega desde arriba. ¡Pon la proa hacia ella! De lado, te rompe.',8000)}
// La ola avanza hacia abajo de la pantalla. p: dónde va; el barco debe mirarla de frente
const ALTAS=[1.8,2.5,3.2,4,5.6],oleo={s:-999,t:4,on:0,ok:0},RAIZ=Math.SQRT1_2
const lugarO=(x,z)=>(x+z)*RAIZ,frente=()=>RAIZ*(sin(E.bh)-cos(E.bh))
function ponerOlas(){Object.assign(E,{pie:0,bx:310,bz:6,bh:PI*.75,casco:100,vida:max(E.vida,85),hora:.245});vel=0;muelleA=null;Object.assign(oleo,{t:4.5,on:0});ALIADAS.forEach((q,i)=>{q.x=E.bx+[-7,8,3][i];q.z=E.bz+[8,-6,9][i];q.a=PI*.75})}
function pasoOlas(dt){const o=oleo,n=min(E.olas,4),p=lugarO(E.bx,E.bz);if(E.pie){E.pie=0}
  E.bx=clamp(E.bx+dt*.9,LIM.x0,345);E.bz+=dt*.9;E.bh+=sin(reloj*.8+n*1.7)*dt*.38*dif();if(E.bz>44){E.bz=44}if(E.bz<-40)E.bz=-40
  if(!o.on){if((o.t-=dt)<0){o.on=1;o.s=p-52;o.dado=0;suena('granOla',null,null,.5+n*.14);aviso(n===4?'Es más alta que la torre. ¡De frente! ¡DE FRENTE!':['¡Ahí viene la primera! Proa hacia arriba.','¡Otra! ¡De frente!','¡Aguanten! ¡La proa hacia ella!','¡Esta es grande! ¡De frente!'][n],4500)}return}
  o.s+=dt*(12.5+n*.5);if(!o.dado&&o.s>p-1){o.dado=1;const f=frente();salpica(E.bx,E.bz,26,1.8);tiembla=.3+n*.08;suena('salpica',null,null,2.2)
    if(f>.72){suena('marca');aviso(n===4?'Suben, suben… y del otro lado hay cielo.':['¡Bien! Así, de frente.','¡Los demás te copian!','¡Eso es! ¡Una menos!','¡Pasó! Respiren.'][n],3000)}else{golpe((16+n*3)*(1.35-f)*[1,1,.7,1.25][E.avante]*[1,.6,1.25][E.cuerdas]);if(E.cuerdas===2&&!n)aviso('¡Las cuerdas de Pepito se rompieron! Estaban podridas.',4000);vel*=.3;empuje=[5,5];if(E.casco>0)aviso('¡Los agarró de lado! La próxima, de frente.',3500)}}
  if(o.s>p+34){o.on=0;o.t=3.4;E.olas++;guardar();if(E.olas>4)finOlas()}}
async function finOlas(){await cinta([,'calma','calmaLobo','calmaSolos'][E.avante||1],()=>{E.cap=39;E.hora=.31;amarrarPuerto();E.casco=100});await charla(E.avante===2?[['Nilo','El puerto está mojado. Pero está.'],['Alma','Dijo que llegaba tarde. Voy a esperar un rato más.']]:E.avante===3?[['Nilo','El puerto está mojado. Y medio vacío.'],['Berta','Sobró sopa. Nunca había sobrado sopa.']]:[['Nilo','El puerto está mojado. Pero está.'],['Berta','Entonces hay que hacer sopa. Mucha.']]);sigue();aviso('Alma te espera en la plaza.',6000)}

// ---------- El final
async function hDespues(){foco=gente.alma.position
  if(E.cap>39){await di('Alma',E.capucha===2?'Lila ya navega mejor que tú. No se lo digas. Bueno, díselo.':'¿Otra vez al mar? Abrígate. Y vuelve para la sopa.');return sigue()}
  await charla([['Alma','Mira a tu alrededor. Ya nadie corre.'],['Lila','¿Puedo tocar la capucha? ¿Es verdad que es mágica?'],['Alma','Es tela. La cosí yo. Lo otro lo ponía quien la llevaba.']])
  E.capucha=1+await di('Alma','¿Qué vas a hacer con ella, ahora que nadie te busca?',['Colgarla junto a la puerta, por si alguien la necesita','Dársela a Lila','Devolvérsela al mar']);await epilogo()}
const CAPUCHA=[,'La capucha roja cuelga de un gancho, junto a la puerta del Refugio. Dos veces hizo falta. Las dos veces volvió.','A Lila le quedaba enorme. Berta le hizo un nudo por detrás. Dicen que hay una capitana de nueve años que no le tiene miedo a nada, y que canta mal.','Flotó un rato, roja, y la corriente se la llevó. Meses después, en una isla que nadie conoce, alguien que huía encontró algo con qué taparse.'],LIBRO=[,'En la Isla Callada ya nadie habla bajito. Cada noche leen un nombre, y alguien contesta: aquí.','Nerea terminó el libro nuevo. Tiene una sola regla: en él no se puede tachar.','En la Isla Callada siguen hablando bajito. Hay cuarenta y ocho nombres que ya nadie puede leer.']

// ---------- Reglas, acciones y objetivos
const TOMAN=HOJAS.map((_,i)=>cerc(()=>tomarHoja(i)))
function paso78(dt){const c=E.cap;if(c===31)pasoNiebla(dt);else if(c===36)pasoMarea(dt);else if(c===38)pasoOlas(dt)}
function buscar78(add){if(!E.pie)return;const c=E.cap,g=(k,fn,r=2.3)=>add(gente[k].position.x,gente[k].position.z,r,'Hablar',fn)
  if(c>=31)g('nerea',hNerea);if(c===33)HOJAS.forEach((h,i)=>{if(!(E.hojas>>i&1))add(h.x,h.z,2.2,'Tomar la hoja',TOMAN[i])});if(c>=32&&c<35)TESTIGOS.forEach(([i,l])=>add(CALLADOS[i].position.x,CALLADOS[i].position.z,1.9,'Preguntar',l.fn||=()=>globo(CALLADOS[i],turno(l),'Vecino '+i)));if(c===36&&!(E.avisos&1))g('ines',()=>avisar(0));if(c>=37)g('alma',hPlan)}
const reloj_=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')
function meta78(s){const c=E.cap,p=pos(),cer=l=>l.sort((a,b)=>hypot(a[0]-p.x,a[1]-p.z)-hypot(b[0]-p.x,b[1]-p.z))[0]
  if(c===31){const b=BOYAS[E.boyas];return s('Sigue la campana: '+(E.boyas+1)+' de 3',senal>0||tB>30||E.campanaN===1?b.x:NaN,b.z)}if(c===32)return s('Busca a alguien en Isla Callada',310.4,325.4)
  if(c===33)return s('Hojas del libro: '+contar(E.hojas,4)+' de 4',...cer(HOJAS.filter((_,i)=>!(E.hojas>>i&1)).map(h=>[h.x,h.z])));if(c===34)return s('Lleva las hojas a Nerea',310.4,325.4)
  if(c===36)return s('Avisa a las islas: '+contar(E.avisos,3)+' de 3 · '+reloj_(max(0,E.marea)),...cer(AVISAN.filter((_,i)=>!(E.avisos>>i&1)).map(([k])=>[gente[k].position.x,gente[k].position.z])))
  if(c===37)return E.pie?s('Habla con Alma en la plaza',10.4,1.4):s('Ve al puerto',17.4,6)
  if(c===38)return oleo.on&&!oleo.dado?s('Ola '+(E.olas+1)+' de 5: ¡proa hacia ella!',E.bx-20,E.bz-20):s('Ola '+(min(E.olas,4)+1)+' de 5: prepárate',NaN,0)
  if(c===39)return s('Habla con Alma en la plaza',10.4,1.4);return s('El mar es tuyo',NaN,0)}

// ---------- Lo que se ve: la niebla, la marea, la ola y la gente
let nubeN=''
function ambiente78(dt){const c=E.cap,en=modo!=='menu',cerca7=en&&hypot(mira.x-ISLA7.x,mira.z-ISLA7.z)<44
  const nt=en&&c>=31&&c<=34?suave((BRUMOSA.r-hypot(mira.x-BRUMOSA.x,mira.z-BRUMOSA.z))/16)*(c===31?1:.8):0;nieblaV+=(nt-nieblaV)*min(1,dt*1.2);const f=$('niebla'),op=max(nieblaV,en&&modo!=='cine'?max(rafV,nieEv):0)*(modo==='habla'?.6:1);f.hidden=op<.02;if(!f.hidden){f.classList.toggle('cerca',modo==='habla');f.style.opacity=op.toFixed(2);const n=round(max(noche(E.hora),gris*.3)*8)/8,q=[196-130*n,208-128*n,214-104*n].map(round)+'';if(q!==nubeN){nubeN=q;f.style.setProperty('--n',`rgb(${q})`);f.style.setProperty('--m',`rgba(${q},.45)`)}}
  const mt=en?c===36?.3+.6*(1-clamp(E.marea/250,0,1)):c===37?.95:0:0;mareaV+=(mt-mareaV)*min(1,dt*(en?.5:9));if(mareaV<.004)mareaV=0
  BOYAS.forEach((b,i)=>{b.o.visible=en&&c>=31&&hypot(b.x-mira.x,b.z-mira.z)<34;if(b.o.visible){flota(b.o,b.x,b.z,i,1.6);const k=c===31&&i===E.boyas&&senal>0?sin(senal*11)*.16*senal:0;b.o.rotation.z+=k}})
  const o=olvido;if(c>31){o.x=326;o.z=320;o.a=1.1}o.o.visible=en&&c>=31&&hypot(o.x-mira.x,o.z-mira.z)<34;o.c.visible=o.o.visible&&c===31;if(o.o.visible){flota(o.o,o.x,o.z,o.a,.7);o.c.position.set(o.x+cos(o.a)*2.6,.36,o.z-sin(o.a)*2.6);o.c.material.opacity=.5+.12*sin(reloj*2)}
  HOJAS.forEach((h,i)=>{h.h.visible=en&&c===33&&!(E.hojas>>i&1);if(h.h.visible){h.h.position.set(h.x,SUELO+.85+sin(reloj*2+i)*.1,h.z);h.h.rotation.set(.5,reloj*.8+i,sin(reloj*3+i)*.2);if(Math.random()<dt*5)chispa(h.x+Math.random()-.5,SUELO+.6,h.z+Math.random()-.5,0,.9,0,1.1,.12,'#ffe9a8',0,1)}})
  gente.nerea.visible=cerca7;gente.ines.visible=en&&c>=36&&c!==39;CALLADOS.forEach((g,i)=>{g.visible=cerca7&&!(i>3&&c>=36);if(g.visible)andar(g,0,dt,sin(reloj*.4+i*1.9)>.35?i%2?'habla':'saluda':'')})
  const pl=en&&c>=39&&hypot(mira.x,mira.z)<40,li=VECINOS[2].g;lilaH.visible=pl&&c>39&&E.capucha===2;if(pl&&!lilaH.visible){li.visible=true;li.position.copy(lilaH.position);li.rotation.y=-1.9;andar(li,0,dt,modo==='habla'&&hablante==='Lila'?'habla':'')}if(lilaH.visible){lilaH.rotation.y=.5;andar(lilaH,0,dt,'saluda')}
  if(E.avante===2){if(c===38){caza.a=PI*.75;caza.x=E.bx-10;caza.z=E.bz-10;caza.o.visible=en;capitan.visible=true;flota(caza.o,caza.x,caza.z,caza.a,.6)}else if(c>38){gente.padre.visible=false;if(modo!=='cine')caza.o.visible=false}}
  const w=oleo,u=mar.uOl.value;if(en&&c===38&&w.on){const p=lugarO(E.bx,E.bz);u.set(ALTAS[min(E.olas,4)]*suave((w.s-p+52)/16)*suave((p+34-w.s)/14),w.s,.026)}else u.x*=1-min(1,dt*4)
  if(en&&c===38&&E.avante!==3)ALIADAS.forEach((q,i)=>{const tx=E.bx+[-7,8,3][i],tz=E.bz+[8,-6,9][i];q.x+=(tx-q.x)*min(1,dt*.7);q.z+=(tz-q.z)*min(1,dt*.7);q.a=PI*.75+sin(reloj*.6+i)*.12;q.o.visible=true;flota(q.o,q.x,q.z,q.a,1)})
}
