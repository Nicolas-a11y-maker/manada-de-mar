'use strict'
// Vínculos: un encargo íntimo por persona, quién rema bien junto a quién, y Copo, que avisa del peligro.

// ---------- Quién se entiende con quién. Las claves van en orden alfabético
const PARES={
  'berta+nilo':[1,[['berta','El remo se agarra con las dos manos.'],['nilo','¿Y con cuál me rasco?'],['berta','…Yo te rasco. Rema.']],[['nilo','Uno.'],['berta','Dos. Vas mejorando, criatura.']]],
  'nilo+vera':[1,[['vera','Si remas sin ruido, llegas antes.'],['nilo','¿Eso es de remar o de robar?'],['vera','Sí.']],[['nilo','¡Mira, sin salpicar!'],['vera','Casi me das envidia.']]],
  'bruna+simon':[1,[['simon','¡A la una, a las dos…!'],['bruna','A las tres.'],['simon','Con esta mujer da gusto.']],[['bruna','El cangrejo rema más que ayer.'],['simon','Lo hace por ti.']]],
  'berta+vera':[-1,[['berta','Falta un pan. Y mira quién rema a mi lado.'],['vera','Cuenta otra vez. Esta vez, con los ojos abiertos.']],[['berta','Guardé dos panes. Uno es tuyo.'],['vera','Ya lo sabía. Lo dejé donde estaba.']]],
  'bruna+vera':[-1,[['bruna','¿Por qué cuentas las salidas?'],['vera','¿Por qué no las cuentas tú?']],[['bruna','Tres salidas. Hoy conté yo.'],['vera','Cuatro. Pero ibas bien.']]],
  'nilo+simon':[-1,[['simon','Ese muchacho le habló feo al cangrejo.'],['nilo','¡Él empezó!']],[['nilo','El cangrejo me saludó.'],['simon','Te dio permiso para remar. Es un honor.']]],
  'berta+bruna':[-1,[['bruna','La sopa está caliente. Demasiado.'],['berta','Pues sóplale. Como hace la gente.']],[['berta','Te guardé la sopa fría. Como te gusta.'],['bruna','…Está perfecta. No lo cuentes.']]]}
const parDe=(a,b)=>[a,b].sort().join('+'),fia=k=>(E[claveL(k)]||1)>1
// 1: se ayudan · −1: chocan · .5: hicieron las paces · 0: ni bien ni mal
const trato_=p=>{const q=PARES[p],l=p.split('+');return!q?0:q[0]>0?1:l.every(fia)?.5:-1}
const LLEVA={1:'Se ayudan. El barco va más rápido.','.5':'Hicieron las paces. Reman parejo.',0:'Ni bien ni mal.'}
const aBordo=()=>{const l=otros().filter(k=>NOM[k]&&k!=='yo'),p=E.par.split('+');return p.length===2&&p.every(k=>l.includes(k))?[...p,...l.filter(k=>!p.includes(k))]:l}
const filas=()=>{const l=aBordo();return[...l,...otros().filter(k=>!l.includes(k))]}
const parAhora=()=>{const l=aBordo();return l.length>1?parDe(l[0],l[1]):''}
// Lo que se nota en la velocidad
const alCompas=()=>1+trato_(parAhora())*.05
// Los de adelante se miran, o se dan la espalda
let tratoV=9
function sentar(){const t=trato_(parAhora()),l=parAhora().split('+');tratoV=t;for(const o of remeros){o.sitio0??=o.sitio[2];const s=Math.sign(o.sitio[1]||1);o.sitio[2]=o.sitio0+(l.includes(o.quien)?t<0?-s*.75:t>0?s*.3:0:0)}}
function verPares(dicho){vuelve=verManada;const l=aBordo(),d=document.createElement('div'),hoy=parAhora(),n=[];d.className='gente';l.forEach((a,i)=>l.slice(i+1).forEach(b=>n.push(parDe(a,b))));n.sort((a,b)=>trato_(b)-trato_(a));const neutro=n.filter(p=>!PARES[p]&&p!==hoy)
  for(const p of n.filter(p=>!neutro.includes(p))){const q=p.split('+'),f=document.createElement('div'),t=document.createElement('div'),s=trato_(p),m=q.filter(k=>!fia(k)).map(k=>NOM[k]),b=boton(p===hoy?'Reman juntos':'Juntar',()=>{E.par=p;armarBarca();suena('tabla');guardar();verPares(NOM[q[0]]+' y '+NOM[q[1]]+' reman adelante.')},p===hoy?'':'go'),h=parrafo(q.map(k=>NOM[k]).join(' y '));h.className='firma';b.disabled=p===hoy;t.append(h,parrafo(s<0?'Chocan, y el barco va más lento. '+(m.length>1?'Ninguno confía':'A '+m[0]+' le falta confiar')+' todavía.':LLEVA[s]));f.append(t,b);d.append(f)}
  hoja('pares','Quién rema adelante',parrafo(typeof dicho==='string'?dicho:'La confianza sube junto al fuego, y cumpliendo lo que piden.'),d,boton('Volver',verManada))}

// ---------- Un encargo por persona. Se pide cuando confía, y se cumple con las manos
const ORD=['nilo','berta','vera','simon','bruna'],CALITA=[43.2,83.2],MUELLE_B=[116.5,78.4],PAN=[225,54.2],BOYAS_S=[[262,118],[270,113],[279,112]],FAROLITOS=[[106,-88],[113,-83],[121,-84],[128,-81]]
const ENC={
  nilo:{cap:9,pide:'¿Te acuerdas de la pared de aquella casa? Quique la leyó también. Le juré que volvía con un barco para él.',si:'Lleva tres de madera a la Cala de la Sal. Las barcas chiquitas también cuentan.',meta:()=>['Arma la barca de Quique · '+E.encP+' de 3',...CALITA]},
  berta:{cap:16,pide:'Me llegó una carta. Dice: «Paso por Punta Faro en el barco de las seis». Es la letra de mi hija. No quiero llegar a las seis y diez.',si:'Hay que estar en Punta Faro antes de las seis de la tarde.',meta:()=>{const h=E.hora*24;return[h<18?'Llega a Punta Faro antes de las seis · son las '+floor(h):'Mañana, en Punta Faro, antes de las seis',...MUELLE_B]}},
  vera:{cap:16,pide:'Debo dos panes. Los debo desde los nueve años. Quiero pagarlos sin que nadie me dé las gracias.',si:'De noche, en Bahía Tortuga: dos de comida en la puerta de don Anselmo. Que no te vea.',meta:()=>[noche(E.hora)>.35?'Deja dos panes donde don Anselmo, sin que te vea':'Vuelve de noche con dos de comida',...PAN]},
  simon:{cap:16,listo:()=>E.nivel>1,pide:'Quince años sin tocar un cañón. Quiero dispararlo una vez. A nadie. A tres boyas, para saber que era yo quien decidía.',si:'Las boyas están cerca del Cementerio de barcos. Dispara cuando queden justo al costado.',meta:()=>{const i=BOYAS_S.findIndex((_,i)=>!(E.encP>>i&1));return['Tres salvas con Simón · '+contar(E.encP,3)+' de 3',...BOYAS_S[max(0,i)]]}},
  bruna:{cap:21,pide:'En mi tierra se suelta un farol por cada quien que el agua no devolvió. Yo nunca solté los míos. Son cuatro.',si:'De noche, frente a Boca Fría. Cuatro faroles.',meta:()=>{const i=FAROLITOS.findIndex((_,i)=>!(E.encP>>i&1));return[noche(E.hora)>.35?'Suelta los faroles de Bruna · '+contar(E.encP,4)+' de 4':'Vuelve de noche frente a Boca Fría',...FAROLITOS[max(0,i)]]}}}
if(!ENC[E.enc])E.enc=''
const cumplido=k=>!!(E.encs>>ORD.indexOf(k)&1),puedeEnc=()=>!SIN_CAMPA.includes(E.cap)&&!SIN_SUCESOS.includes(E.cap)&&!E.busca&&!bat.on,sirve=k=>abordo(k)&&E.jefe!==k
// Quien quiere pedir algo hoy: de uno en uno, y con un día entre encargo y encargo
const quierePedir=()=>E.enc||!puedeEnc()||E.dia<=E.encD?'':ORD.find(k=>!cumplido(k)&&sirve(k)&&fia(k)&&E.cap>=ENC[k].cap&&(ENC[k].listo?.()??1))||''
async function pedir(k){seguir();foco=null;const r=await di(NOM[k],ENC[k].pide,['Vamos','Ahora no puedo']);if(r){await di(NOM[k],'Está bien. Esperó años. Puede esperar unos días.');E.encD=E.dia;sigue();return}E.enc=k;E.encP=0;E.encV=1;sigue();bien();aviso(ENC[k].si,7000);escribe(NOM[k]+' me pidió algo que no le había pedido a nadie.');guardar()}
const metaEnc=()=>E.enc&&E.encV&&puedeEnc()&&sirve(E.enc)?ENC[E.enc].meta():null
async function cumplir(k,cinta_,t,s,l){E.encs|=1<<ORD.indexOf(k);E.enc='';E.encP=0;E.encD=E.dia;E[claveL(k)]=2;crece(k,4);foco=null;await cinta(cinta_,()=>{if(k==='vera')E.hora=.3});armarBarca();revestir();sentar();escribe(s);guardar();cierre(t,s,l)}

// ---------- Lo que se arma en cada lugar
const barquita=()=>mk(b=>{b.liso=1;const h=hull(1.7,.72,.34);b.casco=[1.7,.72,.34];b.tapar(h.tapa);h.tablas.forEach((l,i)=>l.forEach(g=>b.add(g,i%2?WL:'#c9824a',0,0,0)));b.add(h.rim,'#e4572e',0,0,0).add(h.deck,'#d99a5b',0,0,0).add(CY(1,1,7),WD,.1,.85,0,.03,1.35,.03);b.add(telaG(),'#fdf0d5',-.28,1.02,0,.7,.78,1);b.add(SP(8),'#59405a',-.3,1.03,.03,.17,.1,.012).add(SP(7),'#59405a',-.13,1.11,.03,.075,.07,.012);for(let i=0;i<4;i++)b.add(CY(1,1,5),'#59405a',-.4+i*.07,.92,.03,.013,.12,.01);b.add(CY(1,1,5),'#59405a',-.49,1.1,.03,.013,.13,.01,0,0,.7)})
const costillas=()=>[1,2,3].map(n=>mk(b=>{b.liso=1;const h=hull(1.7,.72,.34);for(const s of[-.5,.5])b.box(WD,s,-.02,0,.1,.16,.7);if(n>1)h.tablas.slice(0,3).forEach((l,i)=>l.forEach(g=>b.add(g,i%2?WL:'#c9824a',0,.12,0)));if(n>2){h.tablas.slice(3).forEach((l,i)=>l.forEach(g=>b.add(g,i%2?WL:'#c9824a',0,.12,0)));b.add(h.rim,'#e4572e',0,.12,0).add(h.deck,'#d99a5b',0,.12,0)}else b.add(CY(1,1,7),WD,0,.16,0,.05,1.5,.05,0,0,PI/2)}))
const boyaS=()=>mk(b=>{b.liso=1;b.add(SP(12),'#e4572e',0,.12,0,.42,.3,.42).add(CY(1,1,14),'#fdf0d5',0,.16,0,.43,.09,.43).add(CY(.4,1,8),WD,0,.75,0,.05,1,.05).add(SP(8),'#ffc857',0,1.28,0,.11)})
const farolito=()=>mk(b=>{b.liso=1;b.add(CY(1,.8,12),WL,0,.03,0,.24,.07,.24).add(CY(.85,1,10),'#8fd8ff',0,.26,0,.15,.34,.15,0,0,0,1).add(CY(.2,1,10),'#3f7fa8',0,.48,0,.17,.09,.17)})
const QUIQUE={c:'#6fb3a8',pc:'#8a5a3a',k:2,s:.5,hc:'#2b2230'},AMPARO={c:'#a34c6c',pc:'#59405a',k:3,s:.76,hc:'#4b2a22',lg:1,h:'band'},ANSELMO={c:'#f0e4cf',pc:'#6b4a35',k:0,s:.78,hc:'#dfe7f2',b:'#dfe7f2',h:'chef',m:1,torch:1},COCINERA={c:'#e8e0d0',pc:'#c9563c',h:'chef',k:1,s:.76,lg:1}
const seis=()=>mk(b=>ship(b,5.2,{w:1.9,h:1,cabin:0,masts:[.05],mh:4.3,sail:'#f0dbab',stripe:'#a34c6c',flag:'#ffc857',c:['#33485e','#7a5238','#fdf0d5','#d99a5b']}))
const cocinas=()=>{const o=mk(b=>ship(b,6.4,{w:2.3,h:1.2,cabin:0,masts:[.02],mh:4.8,sail:'#fdf0d5',stripe:'#e8a13a',flag:'#e8a13a',c:['#59402f','#a0623a','#ffc857','#d99a5b']}));[[1.5,.35],[.6,-.35],[-1,.3],[-1.9,-.2]].forEach(([x,z],i)=>{const m=muneco({...COCINERA,k:i,c:['#e8e0d0','#ffd9a0','#cfe0d8','#e8e0d0'][i]},o);m.position.set(x,.87,z);m.rotation.y=.2-i*.1;m.pose=['saluda','martilla','saluda','martilla'][i]});return o}
const npc=(k,o)=>arma_('n_'+k,()=>muneco(o)),pone=(g,x,z,a,dt,pose='')=>{g.visible=true;g.position.set(x,SUELO,z);g.rotation.y=a;andar(g,0,dt,pose)}
const cercaDe=([x,z],r=34)=>hypot(x-mira.x,z-mira.z)<r&&!E.dentro
// El primer punto con agua honda saliendo de una orilla
const aguaCerca=([x,z],h=1.8)=>{for(let r=1;r<16;r+=.5)for(let a=0;a<6.28;a+=.4){const u=x+cos(a)*r,v=z+sin(a)*r;if(agua(u,v)>h)return[u,v]}return[x,z]}
let aguaQ=null,aguaB=null,anselmo={x:PAN[0],z:PAN[1],i:0,r:null,ve:0,a:0},barcoA=null

// ---------- Acciones
const hablarQ=async()=>{foco=npc('quique',QUIQUE).position;await charla([['Quique','¿Nilo? Dijiste que volvías con un barco. Eso fue hace mucho.'],['Nilo','Ese es de todos. El tuyo lo armamos ahora.']]);E.encP=1;sigue();aviso('Tres maderas y tres buenos martillazos.')}
const armarQ=()=>{if(!E.nm)return aviso('Te falta madera. En la Cala hay troncos.');tino(38-E.encP*4,ok=>{suena(ok?'martillo':'fallo');for(let i=0;i<8;i++)chispa(CALITA[0]+Math.random()-.5,SUELO+.4,CALITA[1]+Math.random()-.5,Math.random()*2-1,2,Math.random()*2-1,.5,.1,'#d9a066',8,1);if(!ok)return aviso('Se torció la tabla. Prueba otra vez.');E.nm--;E.encP++;hud();if(E.encP<4)return aviso(['','','Ya tiene costillas.','¡Ya parece barca! Falta la vela.'][E.encP]);cumplir('nilo','encNilo','La barca de Quique','Nilo cumplió. Dijo que volvería con un barco, y dejó uno más del que trajo.',[['timon','Nilo confía para siempre'],['bandera','Su dibujo, en tu barco']])})}
const esperar=()=>{telon('','',()=>{E.hora=.742})}
async function barcoDeLasSeis(){barcoA={t:0};foco=null;const n=npc('amparo',AMPARO);await charla([['Berta','Las seis menos cuarto. Nunca había llegado antes a nada.'],['Berta','¿Y si no viene?'],['Tú','Entonces venimos mañana. Y pasado.']]);n.visible=true;const p=[MUELLE_B[0]+.9,MUELLE_B[1]+.5];pone(n,...p,atan2(E.x-p[0],E.z-p[1]),.01);foco=n.position;await charla([['Amparo','Mamá. …Llegaste temprano.'],['Berta','Once años ensayando. ¿Ya comiste?']]);sigue();barcoA=null;cumplir('berta','encBerta','El barco de las seis','Berta llegó a tiempo. Su hija se quedó en Punta Faro, a una vela de distancia.',[['olla','Berta confía para siempre'],['comida','Amparo te guarda un plato al día']])}
const dejarPan=()=>{if(E.nc<2)return aviso('Necesitas dos de comida.');E.nc-=2;suena('tapa');hud();cumplir('vera','encVera','La deuda de dos panes','Vera pagó dos panes con muchos años de retraso. Esa noche vació la bolsa que siempre tenía lista.',[['comida','Vera confía para siempre'],['bolsa','Su bolsa ya no está hecha']])}
const saludo_=i=>()=>{const [x,z]=BOYAS_S[i];suena('canon');tiembla=.25;lanzar(E.bx,E.bz,x,z,.9,()=>{if(E.enc!=='simon')return;E.encP|=1<<i;salpica(x,z,30,1.8);suena('campana',x,z);guardar();const c=contar(E.encP,3);if(c<3)return globo(quienM('simon')||barca.getObjectByName('tim'),['','Una. Y no me tembló.','Dos. El cangrejo llora. Es la pólvora.'][c],'Simón',3800);cumplir('simon','encSimon','Tres salvas a nadie','Simón disparó tres veces, y las tres eligió él. Desde un barco le contestaron con ollas.',[['canones','Simón confía para siempre'],['favor','Su pañuelo, en el cañón']])},0)}
const soltarF=i=>()=>{E.encP|=1<<i;const c=contar(E.encP,4);salpica(...FAROLITOS[i],8,.6);suena('canto',null,null,1,c);guardar();if(c<4){globo(quienM('bruna')||barca.getObjectByName('tim'),['','Uno. Mi hermana.','Dos. Quien me enseñó a remar.','Tres. Los dos más chicos iban juntos. Falta uno.'][c],'Bruna',4200);return}cumplir('bruna','encBruna','Cuatro faroles','Bruna cantó completa la canción de las cuatro voces. Las que faltaban las pusimos nosotros.',[['farol','Bruna confía para siempre'],['timon','Su canción, en cubierta']])}
const platoA=()=>{E.encA=E.dia;E.comida=min(100,E.comida+45);E.agua=min(100,E.agua+30);suena('comer');bien();globo(npc('amparo',AMPARO),uno_(['Come. Y dile a mi mamá que le falta sal.','Receta de mi mamá. No le digas que la cambié.','Siéntate. En esta mesa nadie llega tarde.']),'Amparo',4000);hud();guardar()}
const SALUDO_=BOYAS_S.map((_,i)=>saludo_(i)),SOLTAR_=FAROLITOS.map((_,i)=>soltarF(i))
for(const f of[hablarQ,armarQ,dejarPan,esperar,platoA,...SOLTAR_])f.va=1
function buscarVinculos(add,c){if(E.pie){
    if(cumplido('berta')&&E.encA!==E.dia)add(MUELLE_B[0]+.9,MUELLE_B[1]+.5,2,'Plato de Amparo',platoA)
    if(!E.enc||!sirve(E.enc)||!puedeEnc())return
    if(E.enc==='nilo')add(...CALITA,2.6,E.encP?'Armar · 1 madera':'Hablar',E.encP?armarQ:hablarQ)
    if(E.enc==='berta'&&E.hora>.3&&E.hora<.735)add(...MUELLE_B,3,'Esperar el barco',esperar)
    if(E.enc==='vera'&&noche(E.hora)>.35)add(...PAN,1.5,'Dejar dos panes',dejarPan);return}
  if(!E.enc||!sirve(E.enc)||!puedeEnc())return
  if(E.enc==='simon')BOYAS_S.forEach(([x,z],i)=>{if(E.encP>>i&1||tiros.some(q=>q.t<q.d))return;const dx=x-E.bx,dz=z-E.bz,d=hypot(dx,dz);if(d>3&&d<12&&abs(sin(atan2(-dz,dx)-E.bh))>.93)c.push({d:1,x,z,t:'¡Fuego!',fn:SALUDO_[i]})})
  if(E.enc==='bruna'&&noche(E.hora)>.35)FAROLITOS.forEach(([x,z],i)=>{if(!(E.encP>>i&1))add(x,z,4,'Soltar un farol',SOLTAR_[i])})}

// ---------- Cuadro a cuadro
let tPar=20,tAv=0,copo={t:0,esp:0}
function pasoVinculos(dt){if(E.cap<3)return
  // Lo cumplido no se pierde: su confianza ya no baja
  for(const k of ORD)if(cumplido(k)&&E[claveL(k)]===1)E[claveL(k)]=2
  if(trato_(parAhora())!==tratoV){if(tratoV===-1){const l=parAhora().split('+').map(k=>NOM[k]);dirLuego(l.join(' y ')+' hicieron las paces.')}sentar()}
  if(E.enc&&E.perdidos[E.enc])E.enc=''
  if((tAv-=dt)<0){tAv=8;const k=quierePedir();if(k&&!(E.encA2>>ORD.indexOf(k)&1)){E.encA2|=1<<ORD.indexOf(k);dirLuego(NOM[k]+' quiere pedirte algo. Está en «Tu Manada», en la bolsa.')}}
  // En cubierta: quienes reman adelante se ayudan o se pinchan
  if(marCalmo()&&!ev&&!platicaM&&vel>1&&(tPar-=dt)<0){tPar=55+Math.random()*30;const p=PARES[parAhora()],s=trato_(parAhora());if(p){decirMar(p[1+(s===.5||s===1&&Math.random()<.5?1:0)]);if(s>0)for(const o of remeros.slice(0,2))o.mirar={o:remeros[o===remeros[0]?1:0],t:9}}}
  avisaCopo(dt)
  if(E.enc==='berta'&&E.pie&&!barcoA&&puedeEnc()&&sirve('berta')&&hypot(E.x-MUELLE_B[0],E.z-MUELLE_B[1])<7){if(E.hora>.738&&E.hora<.765)barcoDeLasSeis();else if(E.hora>=.765&&E.hora<.8&&E.encP!==E.dia){E.encP=E.dia;aviso('Las seis y diez. El barco ya se fue. Mañana llegan antes.',6000)}}
  if(E.enc==='vera'&&noche(E.hora)>.35&&cercaDe(PAN,30))rondaPan(dt)}
// Don Anselmo da su vuelta con una antorcha. Si te ve, hay que alejarse y volver a intentar
function rondaPan(dt){const q=anselmo;if(!q.r){const l=[[226,61.5],[222.5,61],[227.5,58]].find(p=>pisable(...p))||PAN;q.r=[PAN,...sendero(...PAN,...l).slice(1)];q.i=0;q.d=1;q.esp=0}
  const g=npc('anselmo',ANSELMO),d=hypot(E.x-q.x,E.z-q.z),fr=abs(wrap(atan2(E.x-q.x,E.z-q.z)-q.a,PI*2));g.visible=true
  if(q.enojo>0){q.enojo-=dt;if(d>11)q.enojo=0;q.a+=wrap(atan2(E.x-q.x,E.z-q.z)-q.a,PI*2)*min(1,dt*6)}
  else{if(E.pie&&!E.dentro&&d<(agachado?3.4:6)&&(fr<.85||d<1.3)&&seVe(q.x,q.z,E.x,E.z))q.ve+=dt;else q.ve=max(0,q.ve-dt);if(q.ve>.8){q.ve=0;q.enojo=9;suena('alerta');globo(g,'¿Quién anda ahí? ¡Fuera de mi puerta!','Don Anselmo',3500);aviso('Te vio. Aléjate y vuelve cuando dé la espalda.',4500)}}
  let v=0;if(!(q.enojo>0)){if(q.esp>0)q.esp-=dt;else{const [x,z]=q.r[q.i],a=x-q.x,b=z-q.z,l=hypot(a,b),m=1.25*dt;v=1.25;if(l<=m){q.x=x;q.z=z;if(q.i+q.d<0||q.i+q.d>=q.r.length){q.d*=-1;q.esp=3.2}else q.i+=q.d}else{q.x+=a/l*m;q.z+=b/l*m;q.w=atan2(a,b)}}q.a+=wrap((q.w||0)-q.a,PI*2)*min(1,dt*6)}
  g.position.set(q.x,SUELO,q.z);g.rotation.y=q.a;andar(g,v,dt,q.enojo>0?'señala':'antorcha')}
function verVinculos(dt){const on=E.enc&&sirve(E.enc)&&puedeEnc(),visto_=(k,v)=>{if(armado[k])for(const o of [armado[k]].flat())o.visible=v}
  {const v=(on&&E.enc==='nilo'||cumplido('nilo'))&&cercaDe(CALITA),h=cumplido('nilo');visto_('costillas',false);if(v&&!cine){aguaQ||=aguaCerca(CALITA,2.4);const g=npc('quique',QUIQUE);if(h){const o=arma_('barquita',barquita),a=reloj*.12;flota(o,aguaQ[0]+sin(a)*.5,aguaQ[1]+cos(a)*.4,a*.6,1.4);o.visible=true;g.visible=true;g.asiento=1;g.position.set(o.position.x-cos(o.rotation.y)*.35,o.position.y+.2,o.position.z+sin(o.rotation.y)*.35);g.rotation.y=o.rotation.y+PI/2;andar(g,0,dt,floor(reloj/7)%2?'saluda':'')}else{pone(g,CALITA[0]+1.3,CALITA[1]+.5,-1.9,dt,modo==='habla'&&hablante==='Quique'?'habla':E.encP?'martilla':'otea');if(E.encP){const o=arma_('costillas',costillas)[min(2,E.encP-1)];o.visible=true;o.position.set(CALITA[0],SUELO,CALITA[1]);o.rotation.y=.5}}}else if(!cine){visto_('n_quique',false);visto_('barquita',false)}}
  if(!cine){if(cumplido('berta')&&cercaDe(MUELLE_B)){const g=npc('amparo',AMPARO);pone(g,MUELLE_B[0]+.9,MUELLE_B[1]+.5,PI*.1,dt,E.encA===E.dia?'':'remueve')}else if(!barcoA)visto_('n_amparo',false)
    if(!(on&&E.enc==='vera'&&noche(E.hora)>.35&&cercaDe(PAN,30))){visto_('n_anselmo',false);anselmo.r=null;anselmo.x=PAN[0];anselmo.z=PAN[1];anselmo.ve=anselmo.enojo=0}}
  if(!cine)visto_('cocinas',false),visto_('seis',false);if(on&&E.enc==='simon'&&cercaDe(BOYAS_S[1],50)&&!cine)arma_('boyasS',()=>BOYAS_S.map(boyaS)).forEach((o,i)=>{const [x,z]=BOYAS_S[i];o.visible=!(E.encP>>i&1);flota(o,x,z,i,1.8)});else visto_('boyasS',false)
  const br=on&&E.enc==='bruna'||cumplido('bruna')&&noche(E.hora)>.35;if(br&&cercaDe(FAROLITOS[1],46)&&!cine)arma_('farolitos',()=>FAROLITOS.map(farolito)).forEach((o,i)=>{const [x,z]=FAROLITOS[i];o.visible=cumplido('bruna')||!!(E.encP>>i&1);flota(o,x+sin(reloj*.2+i)*.6,z+cos(reloj*.17+i)*.6,i+reloj*.1,1.2)});else if(!cine)visto_('farolitos',false)}
{const t=tapaPaso;tapaPaso=(x,z)=>t?.(x,z)||(E.enc==='nilo'&&E.encP>0&&hypot(x-CALITA[0],z-CALITA[1])<.75&&hypot(E.x-CALITA[0],E.z-CALITA[1])>.74)}

// ---------- Copo: su único trabajo es oler el peligro antes que nadie
function amenaza(){const p=pos(),l=[];if(E.cazador&&!E.pie&&!caza.modo&&!caza.frio&&!bat.on)l.push([caza.x,caza.z,30]);if(ev?.k==='patrulla'||ev?.k==='abordaje')l.push([ev.x,ev.z,30]);if(campa?.pat)l.push([campa.pat.x,campa.pat.z,30]);if(E.pie&&!E.dentro)for(const r of RONDAS)if(r.o.visible&&r.m<2)l.push([r.x,r.z,11]);return l.map(([x,z,r])=>[x,z,r,hypot(x-p.x,z-p.z)]).filter(q=>q[3]<q[2]).sort((a,b)=>a[3]-b[3])[0]}
function avisaCopo(dt){if(!E.lobo||!lobezno)return;copo.t-=dt;copo.esp-=dt;const q=amenaza();if(q&&copo.t>0)copo.a=atan2(-(q[1]-lobezno.position.z),q[0]-lobezno.position.x)
  if(!q||copo.esp>0)return;copo.esp=E.pie?16:32;copo.t=3.4;copo.a=atan2(-(q[1]-lobezno.position.z),q[0]-lobezno.position.x);suena('grunido',lobezno.position.x,lobezno.position.z);globo(lobezno,'¡Grrr!','Copo',2600);if(!E.pie&&$('toast').hidden)aviso('Copo gruñe hacia el '+haciaDonde(q[0],q[1])+'.',3500)}

// ---------- Lo que cada encargo deja en el barco
function recuerdosBarco(b,L,w,y){if(!E.encs||!E.nivel)return;const li=b.liso;b.liso=1
  if(cumplido('nilo')){b.add(CY(1,1,6),WD,-L*.4,y+.62,w*.2,.02,.85,.02).add(telaG(),'#fdf0d5',-L*.4-.17,y+.86,w*.2,.34,.28,1).add(SP(7),'#59405a',-L*.4-.18,y+.87,w*.2+.02,.08,.045,.01).add(SP(6),'#59405a',-L*.4-.1,y+.9,w*.2+.02,.035,.035,.01)}
  if(cumplido('vera')){b.add(CY(1,.8,12),'#b98a4e',L*.1,y+.09,-w*.3,.17,.14,.17);for(const s of[-1,1])b.add(SP(10),'#d99a5b',L*.1+s*.05,y+.2,-w*.3+s*.03,.12,.07,.075,0,s*.5,0)}
  if(cumplido('simon')&&E.nivel>1)b.add(CY(1,1,10),'#e4572e',-L*.16,.68,w*.5,.115,.07,.115,PI/2).add(telaG(),'#e4572e',-L*.16,.56,w*.56,.12,.22,1)
  if(cumplido('bruna'))b.add(CY(1,1,6),WD,-L*.44,y+.75,-w*.18,.02,1,.02).add(CY(.85,1,10),'#8fd8ff',-L*.44,y+1.1,-w*.18+.14,.075,.18,.075,0,0,0,1).add(CY(.2,1,10),'#3f7fa8',-L*.44,y+1.22,-w*.18+.14,.09,.05,.09).add(CY(1,1,5),WD,-L*.44,y+1.24,-w*.18+.07,.012,.16,.012,PI/2)
  if(cumplido('berta'))b.add(CY(1,.9,12),'#c76b52',L*.02,y+.08,w*.33,.12,.12,.12).add(CY(1,1,12),'#f0dbab',L*.02,y+.15,w*.33,.1,.02,.1);b.liso=li}
