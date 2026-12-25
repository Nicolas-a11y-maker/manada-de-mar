'use strict'
// Las escenas de todo el juego. Pasan en el mundo de tu partida, con quien va contigo, y una voz las cuenta.
// en: alrededor de qué gira la cámara ('barco', 'loba', 'yo', un nombre de gente o [x,z,ángulo]). o: [grados,distancia,altura] al empezar y al terminar; 0° es de frente.
// m: [altura,adelante,al lado] de lo que se mira. va: el barco navega y llega justo a donde está. tras(t,dt,c): retoques después de dibujar a todos
const sitio=q=>Array.isArray(q)?{x:q[0],z:q[1],a:(q[2]||0)*PI/180}:q==='barco'?{x:E.bx,z:E.bz,a:E.bh+PI/2}:q==='loba'?{x:caza.x,z:caza.z,a:caza.a+PI/2}:q==='yo'?{x:E.x,z:E.z,a:cara}:{x:gente[q].position.x,z:gente[q].position.z,a:gente[q].rotation.y}
// Cuánto puede retroceder un barco en línea recta sin tocar tierra
function recta(x,z,a,l){let d=0;while(d<l&&agua(x-cos(a)*(d+3),z+sin(a)*(d+3))>1.4)d+=.5;return d}
function enVivo(c,p,t,s,real){
  E={...real,...p.con,hora:p.hora??real.hora};vel=0;remando=0
  if(p.va){p.vb??=recta(E.bx,E.bz,E.bh,p.va*p.d)/p.d;const k=(t-p.d)*p.vb;E.bx+=cos(E.bh)*k;E.bz-=sin(E.bh)*k;vel=p.vb;remando=1;}
  p.pasa2?.(t,c);const q=sitio(p.en||'barco'),[a0,r0,h0,a1=a0,r1=r0,h1=h0]=p.o,k=calm?1:s,a=q.a+(a0+(a1-a0)*k)*PI/180,r=r0+(r1-r0)*k,[y,f=0,l=0]=p.m||[1.2]
  ojoC.set(q.x+sin(a)*r,h0+(h1-h0)*k,q.z+cos(a)*r);veC.set(q.x+sin(q.a)*f+cos(q.a)*l,y,q.z+cos(q.a)*f-sin(q.a)*l)
  // Si tu barco se mete entre la cámara y lo que se cuenta, se quita
  const X=veC.x-ojoC.x,Z=veC.z-ojoC.z,u=clamp(((E.bx-ojoC.x)*X+(E.bz-ojoC.z)*Z)/(X*X+Z*Z),0,.8);barca.visible=(p.en||'barco')==='barco'||hypot(ojoC.x+X*u-E.bx,ojoC.z+Z*u-E.bz)>LARGO()*.75}
// Pone a la gente en su sitio para un plano: [quién,x,z,ángulo,pose]
const junta=(...l)=>(t,dt)=>l.forEach(([k,x,z,a,pose=''])=>{const g=gente[k];pon3(g,x,z,a*PI/180);andar(g,0,dt,pose)})
const lobaEn=(x,z,a,v=0)=>(t,c)=>{const k=v*(t-c.p.d/2);caza.a=a*PI/180;caza.x=x+cos(caza.a)*k;caza.z=z-sin(caza.a)*k}
const verLoba=(t,dt,c)=>{c.p.pasa2?.(t,c);caza.o.visible=true;capitan.visible=true;flota(caza.o,caza.x,caza.z,caza.a,.5)}

// Valdés se va en un bote de remos
let boteV=null
function bogar(t,dt){if(!boteV){let y=0;boteV=mk(b=>{y=ship(b,3.1,{w:1.25,h:.5,cabin:0,masts:[]});b.box(WL,-.62,y+.1,0,.24,.06,1);barrel(b,.5,y,.1,.2)});const m=boteV.m=muneco({h:'tri',c:'#e8e0d0',k:1,s:.8,b:'#2b2230'},boteV);m.position.set(-.62,y,0);m.rotation.y=PI/2;m.remos=remosEn(boteV,-.62,y,.8/.62)}
  const m=boteV.m,f=m.fase=(m.fase||0)+dt*3.1;boteV.visible=true;flota(boteV,21.5+t*1.15,8.2,-.06,.6);m.rema=1;andar(m,0,dt,'remo');for(const [r,s] of m.remos)girarRemo(r,s,f,1);agarrar(m,dt)
  if(floor(f/PI)!==floor((f-dt*3.1)/PI)&&cos(f)>0)for(const s of[-1,1])salpica(boteV.position.x-.4,8.2+s*1.7,6,.5);arrastra(estela,boteV.position.x,boteV.position.z,-.06,1.3,.5,2.4,dt)}
const PUERTO_C=[8,2],REF=[325,218],BAH=[222,62],FARO=[113,73]
// Los cinco encargos de la Manada: quien pidió algo lo cumple aquí, a la vista
const solos=()=>{for(const k in gente)gente[k].visible=false},AGUA_Q=[43,89.2]
const navega=(k,f,x,z,a,v)=>(t,c)=>{const o=arma_(k,f),u=v*(t-c.p.d/2);o.visible=true;flota(o,x+cos(a)*u,z-sin(a)*u,a,.8);return o}
const CINTAS={
 encNilo:['maravilla',{d:7,hora:.36,en:AGUA_Q,o:[150,5.5,1.4,120,4.6,1.7],m:[.8],tras(t,dt,c){solos();const o=navega('barquita',barquita,...AGUA_Q,2.75,.5)(t,c),q=npc('quique',QUIQUE);q.visible=true;q.asiento=1;q.position.set(o.position.x-cos(o.rotation.y)*.35,o.position.y+.2,o.position.z+sin(o.rotation.y)*.35);q.rotation.y=o.rotation.y+PI/2;andar(q,0,dt,t>2?'saluda':'')},dicen:['Nilo había prometido volver con un barco. Volvió con dos.']},{d:6,hora:.36,en:[46.4,84.2],o:[-20,3.6,1.5,-38,3.1,1.3],m:[1],tras(t,dt,c){solos();navega('barquita',barquita,...AGUA_Q,2.75,.5)(7+t,c);junta(['nilo',46.4,84.2,-28,'saluda'])(t,dt)},dicen:['Dijo que el dibujo de la vela es un perro. Nadie se atrevió a preguntar.']}],
 encBerta:['recuerdo',{d:7,hora:.75,en:[116.9,78.6],o:[20,4.4,1.5,-12,3.7,1.4],m:[1.05],tras(t,dt,c){solos();junta(['berta',116.4,78.4,75,t>3?'habla':''])(t,dt);const a=npc('amparo',AMPARO);pon3(a,117.4,78.9,-105*PI/180);andar(a,0,dt,'');navega('seis',seis,121.5,84.5,.3,.35)(t,c)},dicen:['Berta llegó a las seis menos cuarto. Once años tarde, y quince minutos antes.']},{d:6,hora:.77,en:[116.9,78.6],o:[-38,3.4,1.1,-22,3,1.2],m:[1],tras(t,dt,c){solos();junta(['berta',116.4,78.4,75,'remueve'])(t,dt);const a=npc('amparo',AMPARO);pon3(a,117.4,78.9,-105*PI/180);andar(a,0,dt,t>1.5?'come':'')},dicen:['No dijo nada. Le sirvió un plato. Su hija tampoco dijo nada. Pidió otro.']}],
 encVera:['puerto',{d:7,hora:.31,en:PAN,o:[15,4.6,1.6,38,3.8,1.3],m:[1.05],tras(t,dt){solos();const a=npc('anselmo',ANSELMO);pon3(a,...PAN,.6);andar(a,0,dt,t<3?'recoge':'come')},dicen:['Al amanecer había dos panes en la puerta. Por una vez, no faltaba nada.']},{d:6,hora:.32,en:[227.4,57.2],o:[40,3.6,1.3,20,3.1,1.2],m:[1.1],tras(t,dt){solos();npc('anselmo',ANSELMO).visible=false;junta(['vera',227.4,57.2,40,t>3?'come':''])(t,dt)},dicen:['Don Anselmo arrancó el cartel. Vera vació su bolsa esa misma noche.']}],
 encSimon:['epico',{d:6.5,hora:.4,va:.6,o:[55,9,1.6,80,8,1.9],m:[1.2],pasa2(t,c){for(const [i,s] of[.6,2.2,3.8].entries())if(t>s&&(c.p.n_|0)<=i){c.p.n_=i+1;suena('canon');const x=E.bx+sin(E.bh)*(9+i),z=E.bz+cos(E.bh)*(9+i)+i*2-2;salpica(x,z,34,2)}},dicen:['Tantos años después, Simón disparó. Tres salvas, a nadie.']},{d:7,hora:.4,en:[250,110],o:[30,9.5,1.5,55,8.5,1.8],m:[1.7],tras(t,dt,c){const o=navega('cocinas',cocinas,250,110,.35,.8)(t,c);for(const m of o.children)if(m.pose)andar(m,0,dt,m.pose);if(Math.random()<dt*2.2)suena('losa',250,110,.5)},dicen:['Desde un barco le contestaron golpeando ollas. Eran ellas: las cocineras.']}],
 encBruna:['norte',{d:7.5,hora:.95,en:FAROLITOS[1],o:[20,8,1.9,-8,7,2.3],m:[.7],tras(){arma_('farolitos',()=>FAROLITOS.map(farolito)).forEach((o,i)=>{o.visible=true;const a=i*1.6+reloj*.05;flota(o,FAROLITOS[1][0]+sin(a)*1.5,FAROLITOS[1][1]+cos(a)*1.2,a,1)})},dicen:['Cuatro faroles, cuatro nombres. Bruna los dijo en voz alta por primera vez.']},{d:7,hora:.95,va:.5,o:[70,7,1.4,45,6,1.7],m:[1.5],dicen:['Y cantó. Faltaban tres voces, así que las pusimos nosotros.']}],
 // La noche del comienzo, vista por la Urraca: dos capuchas rojas y una mano que señala
 urraca:['misterio',{d:5.4,hora:.05,en:[-4,2],o:[60,6,1.3,40,5,1.5],m:[1.3],con:{cap:0},tras(t,dt){solos();yo.visible=false;[['roja1',-8.2+t*1.45,2.5,2.2],['roja2',-5.4+t*.72,3.3,1.2]].forEach(([k,x,z,v])=>{const g=npc(k,ROJA);pon3(g,x,z,PI/2);andar(g,v,dt,'')})},dicen:['La noche que huí, por el puerto corrían dos capuchas rojas.']},{d:7.5,hora:.05,en:PLAZA_U,o:[25,4.6,1.4,5,3.7,1.25],m:[1.05],con:{cap:0},tras(t,dt){solos();yo.visible=false;for(const k of['roja1','roja2'])npc(k,ROJA).visible=false;const g=mujerU();pon3(g,...PLAZA_U,.5);andar(g,0,dt,t>1.4?'señala':'')},dicen:['Ella señaló a quien corría más despacio. Le pagaron con una barca.']}],
 // ---------- Acto 1
 amanecer:['maravilla',{d:6,va:1.5,o:[150,6.5,1.5,115,6,1.9],m:[1],dicen:['Remé toda la noche. No quedaba nada de comer, y la boca me sabía a sal.']},{d:5,en:[62.2,16.4],o:[-78,14,1.2,-68,9.5,1.6],m:[2],dicen:['Al amanecer, a lo lejos, vi una palmera.']}],
 vela:['maravilla',{d:6,o:[60,7,1.4,105,6.4,2.2],m:[1.9],dicen:['Berta cosió, Nilo sujetó y yo clavé. Tres días con las manos rotas.']},{d:5,o:[20,8.5,1,5,7.5,1.3],m:[2.4],dicen:['Ya no era una barca robada. Era nuestra.']}],
 faro:['epico',{d:6,hora:.88,faro:1,foco:20,en:[112.4,71.4],o:[25,13,1.4,5,12,1.9],m:[4.6],dicen:['Después de diez años, el faro volvió a arder.']},{d:6,hora:.88,faro:1,en:'loba',o:[35,13,1.2,20,10,1.5],m:[2.6],pasa2:lobaEn(85,49,-50,1.6),tras:verLoba,dicen:['Lo vio todo el mundo. También ellos.']}],
 bruma:['misterio',{d:6,o:[140,7,1.7,120,6,1.6],m:[1.1],dicen:['La niebla nos tragó. Nadie remó. Nadie respiró.']},{d:6,en:'loba',o:[70,11,1.1,40,10,1.3],m:[2.4],pasa2:lobaEn(154.9,137.2,20,1.8),tras:verLoba,dicen:['La Loba pasó de largo, tan cerca que se oían sus cuerdas.']}],
 // ---------- Actos 2 y 3
 tortuga:['puerto',{d:7,en:BAH,hora:.4,o:[14,27,4.5,24,18,2.6],m:[1.6],dicen:['Al este está Bahía Tortuga. Allí se compra y se vende de todo, hasta los nombres.']}],
 goleta:['maravilla',{d:6,o:[75,10,1.3,120,9.5,2.6],m:[2.6],dicen:['Fermín trabajó tres noches. Nilo pintó la vela.']},{d:4.5,o:[12,11,1.1,4,10,1.4],m:[2.9],dicen:['Ahora sí parecíamos piratas.']}],
 loba:['misterio',{d:6.5,o:[150,8,2,110,7,1.8],m:[1.3],dicen:['El viento se detuvo. Pusimos los cuatro pedazos sobre la mesa. El dibujo era un lobo.']},{d:6,en:'loba',o:[24,13,1,12,10.5,1.3],m:[3],tras:verLoba,dicen:['Entonces, algo tapó la luna.']}],
 tormenta:['peligro',{d:6,va:2.6,o:[35,9,1.2,15,8,1.6],m:[1.9],dicen:['El mapa lo decía bien claro: sigue al lobo, y no mires atrás.']}],
 refugio:['recuerdo',{d:7,en:REF,o:[0,30,3.4,-12,21,2.4],m:[2.2],dicen:['Navegamos un día entero. En el centro de la tormenta no hay viento.']},{d:6,en:[323,220],o:[20,8,1.7,48,7,1.5],m:[1.3],dicen:['Hay casas, niños y olor a pan.']}],
 venganza:['triste',{d:7,hora:.8,o:[150,11,2,130,9,2.4],m:[2],dicen:['La almiranta cayó, y la verdad se supo. Mi padre cruzó el puerto con cadenas, sin bajar la cabeza.']},{d:6,hora:.86,en:[17,4],o:[70,9,1.4,60,8,1.5],m:[1.3],dicen:['Mi nombre quedó limpio. Algunas noches, eso pesa más que la culpa.']}],
 perdon:['epico',{d:7,hora:.29,va:2,o:[25,12,1.3,55,11,2.2],m:[2.2,0,-2],tras:verLoba,pasa2:(t,c)=>{caza.a=E.bh;caza.x=E.bx+sin(E.bh)*7-cos(E.bh)*3;caza.z=E.bz+cos(E.bh)*7+sin(E.bh)*3},dicen:['La Loba y nuestra goleta volvieron juntas. Nadie en el mar se atrevió a preguntar cuál de las dos mandaba.']}],
 desaparecer:['misterio',{d:7,hora:.9,en:'loba',o:[60,14,1.4,40,11,1.8],m:[2.6],pasa2:lobaEn(295.7,248.4,20,.3),tras(t,dt,c){verLoba(t,dt,c);capitan.visible=false;for(let i=0;i<3;i++)if(Math.random()<dt*26)chispa(caza.x+Math.random()*6-3,1.5+Math.random()*2,caza.z+Math.random()*2-1,0,2+Math.random()*2,0,1.2,.24,i?'#ff8a35':'#ffd76a',-1,1)},dicen:['Encontraron un barco quemado, un sombrero y una capucha roja. Los dieron por muertos.']},{d:5,hora:.29,va:2.2,o:[165,9,2,150,11,3],m:[1.6],dicen:['Por fin, nadie nos buscaba.']}],
 // ---------- Actos 4, 5 y 6
 norte:['norte',{d:6.5,va:2,o:[40,10,1.4,65,9,1.9],m:[2],dicen:['Cinco días de viaje hacia el norte. El aire empezó a morder.']},{d:5.5,en:[153,-108],o:[-10,22,2.4,8,17,1.9],m:[1.5],dicen:['Quien se pierde aquí, no hace ruido.']}],
 helado:['norte',{d:7,en:[136.4,-221,26],o:[60,17,2,35,13,2.6],m:[2.6],dicen:['El barco de mi madre llevaba diez años dentro del hielo.']},{d:6,en:[136.4,-221,26],o:[110,9,2.6,95,7.4,2.8],m:[2.2],dicen:['Estaba vacío y ordenado. Quien se va con prisa no dobla las mantas. Estaba viva.']}],
 brasa:['fuego',{d:7,en:[47,298],hora:.5,o:[75,46,3,62,36,2.4],m:[5],foco:30,dicen:['Al suroeste, donde la tierra respira humo, había una isla que no salía en ningún mapa.']}],
 volcan:['triste',{d:7,hora:.76,en:[47,298],foco:30,o:[70,52,2.4,58,44,3],m:[6],tras:humo,dicen:['El volcán se quedó con la isla.']},{d:5.5,hora:.76,va:1.8,o:[150,8,2,130,7,1.8],m:[1.4],dicen:['Pero no con nadie. Contamos tres veces. Estábamos todos.']}],
 volcanPio:['triste',{d:7,hora:.76,en:[47,298],foco:30,o:[70,52,2.4,58,44,3],m:[6],tras:humo,dicen:['El volcán se quedó con la isla.']},{d:6,hora:.76,va:1.8,o:[150,8,2,130,7,1.8],m:[1.4],dicen:['Y con el viejo Pío. Contamos tres veces, y las tres veces faltó uno.']}],
 campana:['epico',{d:6.5,hora:.24,en:[10,9.6],o:[40,11,1.3,20,9,1.5],m:[3.6],pasa2:toque,dicen:['La campana sonó una vez, y se abrió una ventana. Sonó otra, y se abrieron todas.']},{d:6,hora:.24,en:'barco',o:[20,12,1.4,0,11,2],m:[2.2],dicen:['La misma campana que sonó la noche en que huí.']}],
 victoria:['epico',{d:6,hora:.33,en:[24,10],o:[70,18,3,50,15,2.2],m:[1.8],dicen:['El barco dorado bajó la bandera. Nadie disparó más.']},{d:5,hora:.33,en:PUERTO_C,o:[60,9,1.6,35,8,1.6],m:[1.2],dicen:['En el muelle, la gente ya no corría.']}],
 justicia:['puerto',{d:8,en:PUERTO_C,o:[35,8,1.6,65,7.5,2],m:[1.2],dicen:['El puerto entero habló, uno por uno. Tardaron tres días. Nadie se fue a dormir antes de que terminara el último.']}],
 destierro:['misterio',{d:8,en:[27,9],o:[120,9,1.2,140,13,2],m:[.9],tras(t,dt,c){flota4[3].o.visible=false;gente.valdes.visible=false;bogar(t,dt)},dicen:['Valdés se alejó remando, sin mirar atrás. Le dimos agua para tres días y una brújula. Fue más de lo que él había dado.']}],
 mesa:['puerto',{d:8,en:PUERTO_C,o:[-28,7,1.4,-6,6.6,1.7],m:[1.2],dicen:['Valdés sirvió la sopa. La primera noche se le cayeron cuatro platos. Al año, preguntaba si alguien quería más.']}],
 // ---------- Actos 7 y 8
 callada:['niebla',{d:7,va:1.6,o:[130,8,1.5,105,7,1.7],m:[1.5],dicen:['Tres botes salieron a pescar al sureste, y ninguno volvió. Desde el faro solo se veía niebla.']}],
 nombres:['recuerdo',{d:8,en:[308,333],hora:.7,o:[30,9,1.5,60,8,1.7],m:[1.1],dicen:['Leímos los nombres en la playa, primero en voz baja. Con cada nombre, alguien levantaba la mano.']},{d:5,en:[313,331],hora:.4,o:[20,24,2.4,5,30,4],m:[1.6],dicen:['Al llegar al último, se veía el horizonte.']}],
 tinta:['recuerdo',{d:7,en:'nerea',hora:.93,o:[42,3,1.5,28,2.8,1.4],m:[1.05],dicen:['Nerea escribió toda la noche. No tachó nada.']},{d:5,en:[313,331],hora:.3,o:[20,24,2.4,5,30,4],m:[1.6],dicen:['Cuando dejó la pluma, por la ventana entraba el sol.']}],
 ceniza:['triste',{d:7,en:[308,333],hora:.93,o:[30,8,1.4,45,7,1.5],m:[.9],tras(t,dt){for(let i=0;i<3;i++)if(Math.random()<dt*30)chispa(308+Math.random()-.5,.8,333+Math.random()-.5,.2,1.6+Math.random()*1.4,0,1.5,.12,i?'#ff8a35':'#fff3d2',-1,1)},dicen:['Las hojas ardieron en un minuto. Eran cuarenta y ocho nombres.']},{d:6,en:'nerea',hora:.93,o:[28,3,1.4,40,2.7,1.35],m:[1.05],dicen:['Nerea no dijo nada. Nadie en esa isla me volvió a decir nada.']}],
 marea:['misterio',{d:7,en:[310,346],hora:.45,o:[10,15,1.8,-10,12,1.4],m:[.6],dicen:['El mar se estaba yendo. Nunca pensé que eso diera más miedo que una tormenta.']}],
 adentro:['epico',{d:8,va:2,o:[20,13,1.4,-10,12,2.4],m:[2.2],dicen:['Cuarenta barcos salieron detrás de una vela. Panaderas, guardias, niños, gallinas. Nadie preguntó de qué isla era nadie.']}],
 adentroLobo:['epico',{d:7,en:'loba',o:[25,14,1.3,5,12,1.8],m:[3],pasa2(t){caza.a=PI*.75;const k=1.8*(t-7);caza.x=E.bx-9+cos(caza.a)*k;caza.z=E.bz-9-sin(caza.a)*k},tras:verLoba,dicen:['Mi padre puso La Loba delante de todos. No pidió permiso.']},{d:5,va:2,o:[20,13,1.4,-10,12,2.4],m:[2.2],tras:verLoba,pasa2(){caza.a=E.bh;caza.x=E.bx+sin(E.bh)*9-cos(E.bh)*5;caza.z=E.bz+cos(E.bh)*9+sin(E.bh)*5},dicen:['Los demás copiamos su rumbo.']}],
 adentroSolos:['triste',{d:7,va:2,o:[160,12,3,140,14,4],m:[1.6],dicen:['Cada barco salió por su lado. Cuarenta velas, cuarenta rumbos. Nunca vi un mar tan lleno y tan solo.']}],
 calma:['maravilla',{d:7,en:[24,10],hora:.31,o:[80,20,3,60,16,2.4],m:[1.6],dicen:['Contamos los barcos. Cuarenta. Los contamos otra vez, porque nadie se lo creía. Cuarenta.']}],
 calmaLobo:['triste',{d:7,en:[24,10],hora:.31,o:[80,20,3,60,16,2.4],m:[1.6],dicen:['Contamos los barcos. Treinta y nueve. La última ola fue para La Loba.']},{d:6,en:[72,8],hora:.27,o:[-90,30,1.6,-90,26,1.4],m:[2],dicen:['Pasó por encima de ella, y por debajo de nosotros. Él sabía que iba a ser así.']}],
 calmaSolos:['triste',{d:7,en:[24,10],hora:.31,o:[80,20,3,60,16,2.4],m:[1.6],dicen:['Salieron cuarenta barcos. Volvieron veintitrés. Nadie supo a quién seguir.']}],
 // ---------- Los finales que llegan antes
 celda:['triste',{d:7,hora:.28,en:[17,4],o:[75,10,1.4,60,8.5,1.5],m:[1.3],dicen:['Me entregué al amanecer. Salcedo cumplió su palabra: nadie tocó el Refugio.']},{d:7,hora:.93,faro:1,foco:22,en:[112.4,71.4],o:[25,24,1.6,15,19,1.8],m:[4.2],dicen:['Desde mi celda se ve un pedacito de mar. Todas las noches, alguien enciende el faro para mí.']},{d:7,hora:.95,en:[...INICIO,90],o:[8,2.7,1.5,-6,2.4,1.4],m:[1.5],con:{pie:1,x:INICIO[0],z:INICIO[1]},tras(t){cara=.95;yo.rotation.y=.95},dicen:['Y una noche, la cerradura hizo clic. En el suelo, del otro lado, había una concha.']}],
 collar:['misterio',{d:7,hora:.76,en:'barco',o:[50,10,1.4,30,9,1.8],m:[2],dicen:['Firmé. Valdés me dio un sueldo, una casaca azul y La Loba.']},{d:7,hora:.9,en:'loba',o:[30,13,1.2,12,11,1.5],m:[3],pasa2:lobaEn(165.8,84.7,20,1.6),tras:verLoba,dicen:['Encontrar a la Manada fue fácil. Yo sabía dónde dormían.']},{d:8,hora:.05,en:[-4,2],o:[60,6,1.2,40,5,1.4],m:[1.1],rondas:1,con:{cap:0},dicen:['Años después, alguien huyó de este puerto con una capucha roja. Y el gobernador me mandó a mí.']}],
 trono:['triste',{d:7,en:[8.4,1.6],hora:.7,o:[20,6,1.5,0,5,1.5],m:[1.1],con:{pie:1,x:8.4,z:1.6},tras:solo,dicen:['Treinta sillas. Me senté en la del centro.']},{d:7,en:[17,4],hora:.76,o:[70,10,1.6,55,12,2.4],m:[1.2],con:{pie:1,x:17.4,z:4},tras:solo,dicen:['Primero se fue Nilo. Después, los demás. Berta me dejó la sopa servida.']},{d:8,en:[8.4,1.6],hora:.95,o:[-15,3.2,1.5,5,2.7,1.4],m:[1.15],con:{pie:1,x:8.4,z:1.6},rondas:1,tras:solo,dicen:['Anoche oí gritar en la calle: el gobernador ha muerto. Todavía no es verdad. Todavía.']}]}
function humo(t,dt){for(let i=0;i<4;i++)if(Math.random()<dt*22)chispa(47+Math.random()*3-1.5,10,298+Math.random()*3-1.5,.8,2.5+Math.random()*2,-.3,3.4,i?.9:.3,i?'#3a3038':'#ff8a35',-.4,i?.55:1,1.6)}
function toque(t,c){const n=floor(t/1.6);if(n!==c.p.n&&n<4){c.p.n=n;suena('campana',null,null,1.1)}}
function solo(){cara=PLAZA_A;yo.rotation.y=PLAZA_A;for(const k in gente)gente[k].visible=false;PLAZA.forEach(g=>g.visible=false);lilaH.visible=false}
const PLAZA_A=.5

// ---------- Rodar una escena dentro de la partida
const rodar=(planos,tema)=>new Promise(ok=>{const g=new T.Group();scene.add(g);let real=E;const cz=[caza.x,caza.z,caza.a,caza.o.visible]
  const luz=new T.Sprite(new T.SpriteMaterial({map:luzT,color:'#ffc36a',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));luz.position.set(112.4,SUELO+6.2,71.4);g.add(luz);luz.visible=false
  $('hud').hidden=$('box').hidden=$('toast').hidden=true;parar();modo='cine';sombraM.visible=marcaM.visible=false;planos=planos.map((p,i)=>({abre:36,...p,...(i===planos.length-1&&{negro:'sale'})}))
  cine={planos,i:-1,t:0,p:{d:0},a:{},g,cg:new T.Group(),destello:luz,faro:0,foco:5,tema,vivo:1,dice:null,
    fin(vista){if(!cine)return;scene.remove(g);luz.material.dispose();E=real;[caza.x,caza.z,caza.a]=cz;caza.o.visible=cz[3];for(const k in gente)gente[k].dice=0;sol.castShadow=cal>0;marO.visible=true;recoger();modo='telon';colocar();ok(vista)}}
  $('cine').hidden=false;otroPlano(cine);cuadroCine(0)})
// La pantalla se va a negro, cambia lo que tenga que cambiar (fn) y al volver ya es la escena
async function cinta(id,fn){modo='telon';saltando=false;parar();$('toast').hidden=true;$('ft').textContent=$('fp').textContent='';$('fade').classList.add('on');$('hud').hidden=$('box').hidden=true;await espera(750);soltar();fn?.();colocar();const [tema,...p]=typeof id==='string'?CINTAS[id]:id,v=rodar(p,tema);$('fade').classList.remove('on');await v
  const q=pos();mira.set(q.x,.8,q.z);panel=0;$('hud').hidden=false;modo='juego';hud();guardar()}

// ---------- Las conversaciones también son cine: la cámara baja y busca a quien habla
const cabeza=(o,v)=>{o.updateWorldMatrix(true,false);return v.setFromMatrixPosition(o.matrixWorld)},pA=new T.Vector3(),pB=new T.Vector3(),pC=new T.Vector3()
let traidos=[]
// Quien va en el barco baja a hablar si estás en tierra
function acercar(o){if(!E.pie||o.parent!==barca)return;const de=foco&&!foco.zoom?atan2(foco.x-E.x,foco.z-E.z):cara;for(const [a,r] of [[.95,1],[-.95,1],[1.5,1],[-1.5,1],[2.3,1.1],[-2.3,1.1]]){const x=E.x+sin(de+a)*r,z=E.z+cos(de+a)*r;if(!pisable(x,z)||traidos.some(q=>hypot(q[0].position.x-x,q[0].position.z-z)<.7)||foco&&hypot(foco.x-x,foco.z-z)<.75)continue
  traidos.push([o,o.position.clone(),o.rotation.y]);scene.add(o);o.asiento=0;o.scale.multiplyScalar(1/.84);o.position.set(x,SUELO,z);andar(o,0,1);return}}
function soltar(){if(girado){girado[0].rotation.y=girado[1];girado=null}for(const [o,p,r] of traidos)if(remeros.includes(o)){barca.add(o);o.position.copy(p);o.rotation.y=r;o.scale.multiplyScalar(.84)}else scene.remove(o);traidos=[];if(cine&&!cine.planos){const p=pos();recoger();mira.set(p.x,.8,p.z);zoom*=.82;panel=0}}
function quienHabla(){const q=hablante||'',n=q.split(' · ').pop();if(q.startsWith('Tú'))return E.pie?yo:barca.getObjectByName('tim');const ac=campa?.g.find(m=>NOM[m.k]===n);if(ac)return ac.g;const r=remeros.find(o=>NOM[o.quien]===n);if(r)return acercar(r),r
  if(/Cazador|padre|Lobo$/.test(n)&&!gente.padre.visible&&caza.o.visible)return capitan;if(/padre|El Lobo|Cazador/.test(n)&&gente.padre.visible)return gente.padre;const g=foco&&[...Object.values(gente),...VECINOS.map(v=>v.g),...PUEBLO.map(v=>v.g)].find(g=>g?.position===foco);if(g&&g.visible)return g;return Object.entries(gente).find(([k,g])=>g.visible&&n.toLowerCase().startsWith(k)&&hypot(g.position.x-pos().x,g.position.z-pos().z)<14)?.[1]||null}
// Para no tapar a nadie se mira la forma real de lo que hay cerca (paredes, techos, árboles, velas): se juntan sus triángulos y se lanzan rayos desde cada sitio posible de la cámara
function triangulos(x,y,z,R){const l=[],c=new T.Vector3(x,y,z),e=new T.Sphere(),v=[0,1,2].map(()=>new T.Vector3()),ver=o=>{if(!o.visible||o.isSkinnedMesh)return;if(o.isMesh&&(o.material===solid||o.material===vidrio||o.material===glow)){const g=o.geometry,P=g.attributes.position,I=g.index;if(!g.boundingSphere)g.computeBoundingSphere();e.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(e.center.distanceTo(c)<e.radius+R)for(let i=0,n=I?I.count:P.count;i<n;i+=3){v.forEach((q,k)=>q.fromBufferAttribute(P,I?I.getX(i+k):i+k).applyMatrix4(o.matrixWorld));const [a,b,d]=v;if(min(a.x,b.x,d.x)<x+R&&max(a.x,b.x,d.x)>x-R&&min(a.z,b.z,d.z)<z+R&&max(a.z,b.z,d.z)>z-R)l.push(a.x,a.y,a.z,b.x-a.x,b.y-a.y,b.z-a.z,d.x-a.x,d.y-a.y,d.z-a.z)}}for(const h of o.children)ver(h)};scene.updateMatrixWorld();ver(scene);return l}
// ¿Algo corta el tramo de o a d? (Möller-Trumbore)
function tapaRayo(l,ox,oy,oz,X,Y,Z){for(let i=0;i<l.length;i+=9){const ax=l[i+3],ay=l[i+4],az=l[i+5],bx=l[i+6],by=l[i+7],bz=l[i+8],px=Y*bz-Z*by,py=Z*bx-X*bz,pz=X*by-Y*bx,det=ax*px+ay*py+az*pz;if(abs(det)<1e-9)continue;const f=1/det,sx=ox-l[i],sy=oy-l[i+1],sz=oz-l[i+2],u=f*(sx*px+sy*py+sz*pz);if(u<0||u>1)continue;const qx=sy*az-sz*ay,qy=sz*ax-sx*az,qz=sx*ay-sy*ax,v=f*(X*qx+Y*qy+Z*qz);if(v<0||u+v>1)continue;const t=f*(bx*qx+by*qy+bz*qz);if(t>0&&t<1)return true}return false}
// La mejor cámara para ver el punto x,y,z: empieza por lo preferido (ángulo a, distancia r, altura h) y se aparta lo justo para que no estorbe nada. Devuelve [ángulo, distancia, altura, cuánto estorba]
function mejorToma(x,y,z,a0,o,{radios=[2.5,3.1,1.9],alturas=[.2,.75,1.5,2.4],giros=[.5,-.5,.95,-.95,1.4,-1.4,.1,2,-2,2.6,-2.6]}={}){
  const l=triangulos(x,y,z,max(...radios)+.6),c=[];radios.forEach((r,i)=>alturas.forEach((h,j)=>giros.forEach((k,n)=>c.push([i*1.1+j*1.5+n*.25,a0+k,r,h]))));c.sort((p,q)=>p[0]-q[0])
  let b=null;for(const [p,a,r,h] of c){if(b&&p>=b[0])break;const s=sin(a),n=cos(a),X=x+s*r,Z=z+n*r,Y=y+h;let m=p;if(Y<SUELO+.35)m+=20
    // Cabeza, hombros y pecho a la vista; y nada pegado al lente a los lados
    for(const [u,v,w] of [[0,0,14],[.24,-.05,5],[-.24,-.05,5],[0,-.45,5],[0,.22,5]])if(m<(b?.[0]??99)&&tapaRayo(l,X,Y,Z,(x+n*u-X)*.95,y+v-Y,(z-s*u-Z)*.95))m+=w
    for(const [u,v] of [[.5,0],[-.5,0],[.25,.3],[-.25,.3],[.25,-.3],[-.25,-.3]])if(m<(b?.[0]??99)&&tapaRayo(l,X,Y,Z,(-s+n*u)*min(1.5,r*.6),-h/r*min(1.5,r*.6)+v,(-n-s*u)*min(1.5,r*.6)))m+=4
    if(m<(b?.[0]??99)&&(estorba(X,Z,o,Y)))m+=13;if(!b||m<b[0])b=[m,a,r,h]}
  return[b[1],b[2],b[3],b[0]]}
// ¿Hay alguien entre la cámara y quien habla?
const estorba=(x,z,o,y)=>[yo,capitan,...Object.values(gente),...remeros,...(campa?.g.map(m=>m.g)||[]),barca.getObjectByName('tim')].some(g=>{if(g===o||!g?.visible||!E.pie&&g===yo)return false;cabeza(g,pC);const X=pA.x-x,Z=pA.z-z,u=clamp(((pC.x-x)*X+(pC.z-z)*Z)/(X*X+Z*Z),0,1);return u>0&&u<.97&&hypot(x+X*u-pC.x,z+Z*u-pC.z)<.4&&(y===undefined||y+(pA.y-y)*u<pC.y+1.25*(g.h?.[0]?.y0||.4)/.6*.62)})
let toma=null,girado=null
function encuadrar(){ // elige dónde va la cámara para esta frase
  const o=quienHabla(),p=pos(),otro=o===yo||o?.name==='tim'?foco||(E.pie?null:remeros[0]&&cabeza(remeros[0],pC)):E.pie?yo.position:cabeza(barca.getObjectByName('tim'),pC)
  // Quien habla no se ve (gritos de lejos, una carta, un lugar): se mira el lugar, o a quien escucha
  if(!o||foco?.zoom&&!/Tú/.test(hablante)&&o!==capitan){const c=foco||{x:p.x,z:p.z},r=foco?.zoom?foco.zoom*1.9:E.pie?3.6:6+E.nivel*1.6,y=foco?.zoom?2.4:E.pie?1.25:1.3;pA.set(c.x,y,c.z);const [a,R,h]=mejorToma(c.x,y,c.z,foco?atan2(p.x-c.x,p.z-c.z):E.pie?cara:E.bh+PI/2+1,E.pie&&!foco?yo:null,{radios:[r,r*1.3,r*.8],alturas:[.5,1.3,2.6,4.5]});return{x:c.x,z:c.z,y,a,r:R,h:y+h}}
  cabeza(o,pA);const e=o.scale.y||1,barco=!E.pie&&o!==capitan,alto=pA.y+(barco?.95:1.12)*(barco?.84:1)*(o.quien==='nilo'||hablante==='Nilo'?.86:1.02),D=otro?atan2(otro.x-pA.x,otro.z-pA.z):o.rotation.y
  if(o===capitan)return{x:pA.x,z:pA.z,y:alto,a:caza.a+PI/2+.7,r:3.4,h:alto+1.1}
  if(barco){const s=E.bh+PI/2,[a,r,h]=mejorToma(pA.x,alto,pA.z,s,o,{radios:[2.9+E.nivel*.35,2.3,3.9],alturas:[.32,1,1.8],giros:[1.15,-1.15,.6,-.6,1.75,-1.75,2.4,-2.4,.1].sort((k,q)=>abs(wrap(s+k-D,PI*2))-abs(wrap(s+q-D,PI*2)))});return{gira:o,x:pA.x,z:pA.z,y:alto-.12,a,r,h:alto+h}}
  // Siempre del mismo lado de la línea entre los dos: así cada quien sigue mirando hacia donde miraba
  const L=cine?.linea,m=L?(cos(D-L[0])<0?-1:1)*L[1]:1,[a,r,h]=mejorToma(pA.x,alto,pA.z,D,o,{giros:[.5,.95,.1,1.4,-.5,-.95,2,-1.4,-2,2.6,-2.6].map(k=>k*m)});if(cine&&!L)cine.linea=[D,sin(a-D)<0?-1:1];return{x:pA.x,z:pA.z,y:alto-.08,a,r,h:alto+h-.08}}
// Nadie habla metido dentro de otro: si están pegados, quien llega da un paso atrás, al hueco libre más cercano
const lejosDeTodos=(x,z,d,yo_)=>[...Object.values(gente),...VECINOS.map(v=>v.g),...traidos.map(q=>q[0])].every(g=>!g.visible||g===yo_||hypot(g.position.x-x,g.position.z-z)>=d)
function separar(){if(!E.pie||lejosDeTodos(E.x,E.z,.95))return;const a0=foco&&!foco.zoom?atan2(E.x-foco.x,E.z-foco.z):cara+PI,x0=foco&&!foco.zoom?foco.x:E.x,z0=foco&&!foco.zoom?foco.z:E.z
  for(const r of[1.05,1.3,1.6])for(const k of[0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7,2.3,-2.3,3.1]){const x=x0+sin(a0+k)*r,z=z0+cos(a0+k)*r;if(pisable(x,z)&&lejosDeTodos(x,z,.95)){E.x=x;E.z=z;return}}}
function platica(dt){
  if(!cine){separar();cine={foco:3};sombraM.visible=marcaM.visible=false;if(E.pie&&foco&&!foco.zoom)cara=atan2(foco.x-E.x,foco.z-E.z);toma=null}
  const cl=hablante+'|'+(foco?.x??'');if(!toma||toma.cl!==cl&&modo==='habla'){const l=cine.tomas||={},p=pos(),v=l[cl];toma=l[cl]=v&&hypot(v.px-p.x,v.pz-p.z)<.2&&abs(wrap(v.bh-E.bh,PI*2))<.15&&!van.length?v:{...encuadrar(),cl,t:0,px:p.x,pz:p.z,bh:E.bh}}
  const q=toma,as=innerWidth/innerHeight;q.t+=dt;const r=q.r*(1-(calm?0:.07*suave(q.t/7))),a=q.a+(calm?0:sin(q.t*.25)*.05);ojoC.set(q.x+sin(a)*r,max(q.h,.9),q.z+cos(a)*r);veC.set(q.x,q.y,q.z);// A bordo, quien habla se vuelve hacia nosotros
  if(girado&&girado[0]!==q.gira){girado[0].rotation.y=girado[1];girado=null}if(q.gira){girado||=[q.gira,q.gira.rotation.y];q.gira.rotation.y=q.a-.5-barca.rotation.y}
  for(const [o] of traidos){const g=foco||pos();o.rotation.y=atan2(g.x-o.position.x,g.z-o.position.z)}
  mira.set(q.x,.8,q.z);const W=innerWidth,A=innerHeight,lado=W>A,b=$('box'),h1=lado?b.offsetWidth:b.offsetHeight+b.offsetTop;q.H=(q.H??h1)+(h1-(q.H??h1))*min(1,dt*6);const H=q.H,alto=lado?1:max(.35,(A-H)/A),f=40*PI/180;Object.assign(camC,{fov:min(80,2*Math.atan(Math.tan(f/2)*max(1,.62/(lado?(W-H)/A:as)*.8)/alto)*180/PI),aspect:as});camC.setViewOffset(W,A,lado?H/2:0,lado?0:-H/2,W,A)
  camC.position.copy(ojoC);camC.lookAt(veC);camC.updateProjectionMatrix();camC.updateMatrixWorld();{const n=$('papel');cab.copy(veC).project(camC);n.classList.toggle('muda',!lado&&$('opts').childElementCount>1);punta(n,(cab.x+1)/2*W-b.offsetLeft-n.offsetLeft,(1-cab.y)/2*A-b.offsetTop-n.offsetTop,n.offsetWidth,n.offsetHeight,lado?90:0)}cine.foco=ojoC.distanceTo(veC);if(!q.lej){q.lej=1;repartirLejanos()}moverLejanos(dt,!(nieblaV>.4));aro.visible=false;luzCine(E.hora,.6,1.3)}

// ---------- Decisiones que pesan y finales
let tMarca=0
function marca(){const m=$('marca');m.hidden=true;void m.offsetWidth;m.hidden=false;clearTimeout(tMarca);tMarca=setTimeout(()=>m.hidden=true,3600)}
const FINALES={celda:'La celda',collar:'El collar',trono:'El trono',entera:'La Manada entera',aullido:'El último aullido',separados:'Cada quien por su lado',farol:'Un farol encendido'},KEYF='manada-finales'
const finalesVistos=()=>{try{const l=JSON.parse(localStorage.getItem(KEYF));return Array.isArray(l)?l.filter(k=>FINALES[k]):[]}catch{return[]}}
function anotarFinal(id){const l=finalesVistos();if(!l.includes(id))l.push(id);try{localStorage.setItem(KEYF,JSON.stringify(l))}catch{}return l.length}
const tituloFinal=(id,n)=>'«'+FINALES[id]+'». Llevas '+n+' de '+Object.keys(FINALES).length+' finales. Lo que elijas cambia cómo termina.'
const otraVez=()=>nuevaPartida(null),alMenuP=()=>ola2(null,()=>{finBatalla();caza.modo=0;alerta=0;abrirMenu(4)})
// Un final que llega antes de tiempo: se puede volver al momento de decidir
async function finTemprano(id,volver){marca();await cinta([...CINTAS[id],...ecos(id)]);foco=null;const r=await di('Fin',tituloFinal(id,anotarFinal(id)),['Volver a la decisión','Empezar otra historia','Menú principal']);if(!r)return volver();sigue();return r===1?otraVez():alMenuP()}
const AUSENTES={yo:'Hay un farol rojo en el muelle. Se enciende todas las noches, y nadie dice quién lo hace.',nilo:'Hay un farol pequeño en el muelle, con el nombre de Nilo. Se enciende todas las noches.',berta:'Hay un farol en el muelle, con el nombre de Berta. Debajo, siempre, alguien deja un plato de sopa.',vera:'Hay un farol en el muelle, con el nombre de Vera. Ninguna puerta del puerto se cierra con llave.',simon:'Hay un farol en el muelle, con el nombre de Simón. Un cangrejo duerme al lado.',bruna:'Hay un farol en el muelle, con el nombre de Bruna. En invierno, en el norte, arden otros tres.'}
const FALTAS={pio:'Falta el viejo Pío. Hubo tiempo de volver por él, y no volvimos.',libro:'Faltan cuarenta y ocho nombres. Los quemé yo.',salcedo:'Falta una cuerda en el agua: la que no le tiramos a Salcedo.'}
const faltas=()=>[E.pio===2&&'pio',E.libro===3&&'libro',E.salcedo===2&&'salcedo'].filter(Boolean),ausentes=()=>Object.keys(AUSENTES).filter(k=>E.perdidos[k])
const cualFinal=()=>E.avante===3?'separados':E.avante===2?'aullido':faltas().length||ausentes().length?'farol':'entera'
const RUEDA=(t,dt)=>{const l=[...manada().filter(k=>k!=='yo'),...(E.avante===2?[]:['padre']),'alma'];junta(...l.map((k,i)=>[k,PUERTO_C[0]+sin(i*6.28/l.length)*1.7,PUERTO_C[1]+cos(i*6.28/l.length)*1.7,i*360/l.length+180,['habla','','saluda'][i%3]]))(t,dt);if(!E.perdidos.yo||E.jefe!=='yo'){yo.visible=true}}
const MUELLE_F={en:[13.6,3.05,40],hora:.93,o:[30,4.2,1.5,10,3.4,1.6],m:[1.9]}
const ULTIMOS={
 entera:['maravilla',{d:7,en:PUERTO_C,hora:.72,o:[60,7.5,2,20,6,1.6],m:[1.1],tras:RUEDA,dicen:['No faltó nadie. Treinta sillas no alcanzaron, y hubo que cenar en el suelo.']},{d:8,en:[112.4,71.4],hora:.8,faro:1,foco:22,o:[25,17,1.4,0,24,2.4],m:[4.4],dicen:['Si alguna vez huyes de algo, busca una luz en la costa. Siempre dejamos una encendida.']}],
 aullido:['triste',{d:8,en:'loba',hora:.9,o:[35,15,1.2,10,12,1.8],m:[3],pasa2:lobaEn(86,98,20,1.4),tras:verLoba,dicen:['Nadie volvió a ver La Loba. Pero en las noches de tormenta, delante del primer barco, siempre va otro.']},{d:7,en:[112.4,71.4],hora:.93,faro:1,foco:22,o:[25,17,1.4,0,24,2.4],m:[4.4],dicen:['El faro sigue encendido. Así sabrá volver.']}],
 separados:['triste',{d:7,en:PUERTO_C,hora:.76,o:[20,8,1.6,50,11,2.6],m:[1],tras(){for(const k in gente)gente[k].visible=false;PLAZA.forEach((g,i)=>g.visible=i<1);lilaH.visible=VECINOS[2].g.visible=false},dicen:['El puerto sigue en pie, medio vacío. Cada quien se salvó como pudo.']},{d:7,en:'barco',hora:.76,o:[165,9,2,175,16,4],m:[1.4],dicen:['A veces pasa una vela a lo lejos. Nadie saluda.']}],
 farol:['recuerdo',{d:6,en:PUERTO_C,hora:.76,o:[60,7.5,2,20,6,1.6],m:[1.1],tras:RUEDA,dicen:['Somos Manada. También por los que faltan.']},{d:7,...MUELLE_F,dicen:['Por eso, todas las noches, dejamos una luz encendida.']}]}
async function epilogo(){foco=null;const id=cualFinal(),l={...leal(),bruna:E.lealtadBruna||2},[tema,...u]=ULTIMOS[id],p=[]
  p.push([,{d:7,en:[325,217],hora:.4,o:[20,14,2,5,10,1.7],m:[1.8]},{d:7,en:[12.6,3,30],hora:.4,o:[15,3.2,1.2,-15,2.6,1.1],m:[.8]},{d:7,en:'barco',hora:.76,o:[90,6,1.2,120,9,1.8],m:[.5]}][E.capucha])
  Object.assign(p[0],{negro:'entra',dicen:['Años después.',CAPUCHA[E.capucha]]});let i=0
  for(const k of ['nilo','berta','vera','simon','bruna'])if(E[k]===2&&!E.perdidos[k]&&k!==E.jefe){const n=i++;p.push({en:[8.4,1.6,20],hora:.4+n*.06,o:[n%2?25:-25,3.1,1.35,n%2?-5:5,2.7,1.3],m:[k==='nilo'?.95:1.15],abre:34,tras(t,dt){for(const q in gente)gente[q].visible=false;PLAZA.forEach((g,j)=>g.visible=hypot(g.position.x-8.4,g.position.z-1.6)>2);junta([k,8.4,1.6,20,l[k]>1?'habla':''])(t,dt)},dicen:[DESTINO[k][l[k]>1?1:0]]})}
  for(const k of ausentes())p.push({...MUELLE_F,dicen:[AUSENTES[k]]});for(const k of faltas())p.push({...MUELLE_F,o:[-20,4.4,1.4,-5,3.6,1.6],dicen:[FALTAS[k]]})
  p.push(...ecos(id));p.push({en:[313,331],hora:.4,o:[20,22,2.6,5,17,2.2],m:[1.6],dicen:[LIBRO[E.libro||1],...(VERDAD[E.verdad]?[VERDAD[E.verdad]]:[])]})
  await cinta([tema,...p,...u],()=>{E.hora=.72;E.capucha===2&&(lilaH.visible=true);E.cap=50;pasarDiario()})
  const r=await di('Fin',tituloFinal(id,anotarFinal(id)),['Seguir navegando','Empezar otra historia']);sigue();if(r)return otraVez();aviso('El mar es tuyo. En el Refugio, el lobo de piedra recuerda otros finales.',9000)}
// Todo lo que lee la voz: lo usan herramientas/voces.js y la prueba. Con otra persona al mando cambian algunas palabras, y eso también se graba
function narrado(){const s=new Set(),pon=t=>{s.add(t);s.add(LOBOS.reduce((s,[a,b])=>s.replaceAll(a,b),t))};for(const c of [COMIENZO,...Object.values(CINTAS),...Object.values(ULTIMOS)])for(const p of c)for(const l of p.dicen||[])if(typeof l==='string')pon(l);else if(!l[1])s.add(l[2])
  for(const o of [CAPUCHA,LIBRO,VERDAD.slice(1,3),Object.values(AUSENTES),Object.values(FALTAS),Object.values(DESTINO).flat(),Object.values(HUELLA).flat().filter(Boolean),['Años después.']])o.forEach(pon)
  for(const f of [vigilar,caer,despedir,finManada,atraparPuerto,paso456,pasoNiebla,pasoMarea,perderActos,perder456,dormirCampa])for(const [,q] of String(f).matchAll(/telon\((.*?)(?:\(\)=>|null)/g))for(const [,x] of q.matchAll(/'([^']{25,})'/g))pon(x)
  return[...s]}
