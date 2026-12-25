'use strict'
// La gente vive aunque no la mires: rutinas de cada quien, la tripulación a bordo, lo que hace tu personaje cuando está quieto, los guardias que hablan y sus antorchas
const uno_=l=>l[floor(Math.random()*l.length)]

// ---------- Antorchas: palo, llama que tiembla y su luz tibia en el suelo
const luzG=new T.PlaneGeometry(1,1);luzG.rotateX(-PI/2)
function manchaLuz(c,s){const o=new T.Mesh(luzG,new T.MeshBasicMaterial({map:luzT,color:c,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}));o.scale.setScalar(s);o.visible=false;scene.add(o);return o}
// Cuelga algo de un hueso, puesto donde estaría con el muñeco de pie
function cuelga(g,h,f){const b=new Build();b.liso=1;f(b);const o=b.done(g.h[h]),s=medida(g);o.scale.setScalar(s);o.position.set(-HUESOS[h][1]*s,-HUESOS[h][2]*s,-HUESOS[h][3]*s);return o}
function antorcha(o){const palo=o.tea=teaDe(o);palo.visible=false;return{palo,fuego:palo.fuego,suelo:manchaLuz('#ff9a3c',3.4)}}
const fP=new T.Vector3()
function lumbre(r,n,dt){const on=n>.22;r.palo.visible=r.suelo.visible=on;r.o.zurdo=!on;if(!on)return
  const t=reloj*9+r.v*40;r.suelo.position.set(r.x+sin(r.a)*.5,SUELO+.09,r.z+cos(r.a)*.5);r.suelo.material.opacity=n*(.2+sin(t)*.02);r.suelo.material.color.set(r.m===2?'#ff6a35':'#ff9a3c')
  if(Math.random()<dt*4){r.fuego.getWorldPosition(fP);chispa(fP.x,fP.y+.2,fP.z,Math.random()*.5-.25,.9+Math.random()*.6,Math.random()*.5-.25,.7,.07,'#ffb347',0,1)}}
function apagar(r){r.palo.visible=r.suelo.visible=false}
for(const r of RONDAS)Object.assign(r,antorcha(r.o),{m:0,ve:0})

// ---------- Globos de texto: lo que se dice de pasada, sin detener el juego
const GLO=Array.from({length:4},()=>{const e=document.createElement('div');e.className='globo';e.hidden=true;$('hud').prepend(e);return{e,t:0}}),gP=new T.Vector3()
function globo(g,x,quien,ms=0){if(GLO.some(q=>q.t>0&&q.g!==g&&q.e.textContent===x))return;const q=GLO.find(q=>q.g===g)||GLO.reduce((a,b)=>b.t<a.t?b:a);Object.assign(q,{g,x,quien,n:-1,t0:reloj,t:ms/1000||1.7+x.length*.055,w:0});q.e.textContent=x;q.e.classList.toggle('grita',x.startsWith('¡'))}
function globos(dt){const on=modo==='juego'&&!cine,p=pos(),ya=[];for(const q of GLO){if(q.t<=0){q.e.hidden=true;continue}q.t-=dt;if(!on||!q.g.visible||q.g.parent&&!q.g.parent.visible){q.e.hidden=true;continue}
  q.g.h[2].getWorldPosition(gP);const d=hypot(gP.x-p.x,gP.z-p.z),n=floor((reloj-q.t0)*17);if(n!==q.n&&n<min(q.x.length,34)){q.n=n;const k=suave((17-d)/14);if(k>.04)Son.hablar(q.quien,q.x,n,k*.7);q.g.dice=1}else if(n>=min(q.x.length,34))q.g.dice=0
  gP.y+=.55;gP.project(cam);const x=(gP.x*.5+.5)*innerWidth,y=(.5-gP.y*.5)*innerHeight;q.e.hidden=d>19||x<-40||x>innerWidth+40||y<0||y>innerHeight+30;if(q.e.hidden)continue
  // Si dos hablan pegados, el segundo globo sube encima del primero; si ya no cabe arriba, calla
  const nuevo_=!q.w;if(nuevo_){q.w=q.e.offsetWidth+6;q.a=q.e.offsetHeight+10}const X=clamp(x,95,innerWidth-95),Y=max(y,!$('eye').hidden&&innerWidth>innerHeight&&abs(x-innerWidth/2)<200?122:58);let v=Y;for(const o of ya.sort((a,b)=>b.y-a.y))if(abs(o.x-X)<(o.w+q.w)/2&&v>o.y-o.a&&v-q.a<o.y)v=o.y-o.a
  q.sube=nuevo_?Y-v:q.sube+(Y-v-q.sube)*min(1,dt*14);if(v-q.a<0){q.e.hidden=true;continue}ya.push({x:X,y:v,w:q.w,a:q.a});q.e.style.transform=`translate(${X.toFixed(1)}px,${(Y-q.sube).toFixed(1)}px) translate(-50%,-100%)`}}

// ---------- Los guardias se hablan entre ellos
const CHARLAS=[['¿Todo en orden por allá?','Todo en orden. Y con sueño.'],['¿Viste algo?','Una capucha roja, dicen. Yo solo veo gatos.'],['Me duelen los pies.','A mí me duele el sueldo.'],['¿Quién apagó ese farol?','El viento. Siempre es el viento.'],['Dicen que es un lobezno.','Pues que no muerda.'],['¿Trajiste pan?','Me lo comí en la otra esquina.'],['Atento a la calle grande.','Tú atiende la tuya.'],['La almiranta quiere resultados.','Y yo quiero sopa.']]
let tCu=3,resp=null
function cuchicheo(dt){if(resp&&(resp.t-=dt)<0){if(resp.r.m===0&&resp.r.o.visible)globo(resp.r.o,resp.x,'Guardia 2');resp=null}if((tCu-=dt)>0||resp)return;tCu=9+Math.random()*9;const p=pos(),l=RONDAS.filter(r=>r.o.visible&&!r.m&&hypot(r.x-p.x,r.z-p.z)<15);if(!l.length||RONDAS.some(r=>r.m))return
  const a=uno_(l),b=RONDAS.filter(r=>r!==a&&r.o.visible&&!r.m).sort((x,y)=>hypot(x.x-a.x,x.z-a.z)-hypot(y.x-a.x,y.z-a.z))[0];if(!b||hypot(b.x-a.x,b.z-a.z)>17)return globo(a.o,uno_(['Qué noche tan larga…','Uno más y me voy a dormir.','¿Eso fue un ruido?','La, la, la…']),'Guardia');const c=uno_(CHARLAS);globo(a.o,c[0],'Guardia');resp={r:b,x:c[1],t:2.4+c[0].length*.03}}

// ---------- Lo que llevan en la mano según lo que hacen
const COSAS_={come:b=>b.add(SP(10),'#d99a5b',.39,.63,.06,.085,.06,.11).add(SP(8),'#f3dcae',.39,.655,.1,.05,.04,.05),bebe:b=>b.add(CY(1,.85,10),WL,.39,.63,.06,.062,.14,.062).add(CY(1,1,10),'#4a4f63',.39,.66,.06,.066,.02,.066),martilla:b=>b.add(CY(1,1,6),WL,.39,.63,.16,.02,.36,.02,PI/2).box('#6b6f8a',.39,.57,.3,.08,.17,.09),barre:b=>b.add(CY(1,1,6),WL,.3,.5,.16,.018,1.2,.018,-.25).add(CY(.5,1,8),'#e0b050',.3,-.08,.32,.11,.24,.06,-.25),remueve:b=>b.add(CY(1,1,6),WL,.39,.5,.12,.016,.5,.016,-.2)}
function enMano(g,k){const l=g.cosas||={};if(COSAS_[k]&&!l[k])l[k]=cuelga(g,6,COSAS_[k]);for(const q in l)l[q].visible=q===k}

// ---------- Rutinas: cada quien tiene su casa y sus tareas. Va y viene, trabaja, se sienta; si te acercas, para y te mira
const OFICIO={nilo:['recoge','otea','sienta','recoge','estira'],berta:['remueve','recoge','remueve','otea'],tomas:['otea','barre','sienta','otea'],remedios:['atiende','recoge','atiende','barre'],fermin:['martilla','otea','martilla','recoge'],cosme:['atiende','otea','bebe','sienta'],vera:['otea','sienta','recoge'],pepito:['atiende','saluda','recoge','atiende'],simon:['sienta','martilla','come','otea'],padre:['otea','sienta'],bruna:['otea','martilla','recoge'],alma:['otea','recoge','sienta'],nerea:['otea','recoge','sienta'],ines:['remueve','otea','sienta','recoge'],valdes:['otea']}
// tareas: lo que hace. R: hasta dónde se aleja. ruta: lugares a los que va por la calle
function rutina(g,tareas,dt,{R=1.35,ruta,v=1.15}={}){const p=g.position,c=g.casa||=[p.x,p.z],d=E.pie?hypot(E.x-p.x,E.z-p.z):99
  if(d<(ruta?1.7:2.9)&&modo==='juego'){g.rotation.y+=wrap(atan2(E.x-p.x,E.z-p.z)-g.rotation.y,PI*2)*min(1,dt*5);enMano(g,'');if(!g.vio){g.vio=1;g.sal=1.5}g.sal-=dt;andar(g,0,dt,g.sal>0&&!g.asiento?'saluda':'');return}
  if(d>6)g.vio=0;let q=g.plan;if(!q||(q.t-=dt)<0&&!q.r){const n=g.np=(g.np??g.id)+1,k=tareas[n%tareas.length];let r=null
    if(ruta){const w=ruta[(g.pr=((g.pr||0)+1+(rnd(n)*2|0))%ruta.length)];r=sendero(p.x,p.z,...w,3500)}else for(let i=0;i<6&&!r;i++){const a=rnd(n*5+i)*PI*2,l=R*(.45+rnd(n+i*3)*.55),x=c[0]+cos(a)*l,z=c[1]+sin(a)*l;if(libre(p.x,p.z,x,z))r=[[p.x,p.z],[x,z]]}
    q=g.plan={k,r,i:1,t:4+rnd(n*3)*6+(k==='sienta'?6:0),a:rnd(n*7)*PI*2}}
  if(q.r&&modo==='juego'){const t=q.r[q.i];if(!t)q.r=null;else{if(gentioDe(g,t,dt))return andar(g,0,dt,'');if(llegar(g,t[0],t[1],v,dt))q.i++;enMano(g,'');andar(g,v,dt,'');return}}
  g.rotation.y+=wrap(q.a-g.rotation.y,PI*2)*min(1,dt*2.5);enMano(g,q.k);andar(g,0,dt,q.k);if(q.k==='martilla'&&dt&&d<13&&sin((luzU.uT.value+g.id0*1.7)*5.2)<-.93&&!(reloj-g.gol<.6)){g.gol=reloj;suena('tronco',p.x,p.z,.22)}}
// No camina a través de ti
const gentioDe=(g,t,dt)=>{const p=g.position,a=E.x-p.x,b=E.z-p.z;return E.pie&&hypot(a,b)<.75&&a*(t[0]-p.x)+b*(t[1]-p.z)>0}
function vecindad(dt){const ahora=cine||modo==='menu'||modo==='telon'
  for(const [k,g] of Object.entries(gente)){g.casa||=[g.position.x,g.position.z];if(g.sigue||!g.visible)continue;const p=g.position,d=hypot(E.x-p.x,E.z-p.z);if(hypot(p.x-mira.x,p.z-mira.z)>30)continue
    // En una escena o conversando contigo: quieto y atento
    if(ahora||modo==='habla'&&foco===p){enMano(g,'');if(ahora)g.plan=null;if(E.pie&&d<7)g.rotation.y+=wrap(atan2(E.x-p.x,E.z-p.z)-g.rotation.y,PI*2)*min(1,dt*5);andar(g,0,dt,modo==='habla'&&foco===p&&!hablante?.startsWith('Tú')&&!Object.values(NOM).some(n=>n===hablante&&n!==NOM[k])?'habla':E.pie&&d<6&&d>2.6?'saluda':'');continue}
    rutina(g,OFICIO[k]||['otea'],dt)}
  puebloVivo(dt)}

// ---------- Vecinos que no son de la historia. zona: cuándo están; ruta: por dónde pasean; o se quedan en su sitio con su tarea
const PUEBLO=[]
const vecino=(o,x,z,tareas,frases,cuando,mas={})=>PUEBLO.push({o,g:null,x,z,tareas,frases,cuando,n:0,...mas})
{const T_=()=>E.cap>=9,P=()=>E.cap>=27,W=(c,s,k,m={})=>({c,s,k,...m})
 vecino(W('#d9a066',.7,2,{lg:1,h:'band',hc:'#2f7f86'}),226,72,['atiende','recoge'],['Si pasas por Isla Brasa, no compres sandalias baratas. Se derriten.','El mar trae de todo. Ayer trajo una puerta.'],T_,{ruta:[[226,72],[230,64],[222,63.5],[227.4,69.6]]})
 vecino(W('#6fb3a8',.5,1,{hc:'#4b2a22'}),229,66,['recoge','estira'],['¡A que no me alcanzas!','Yo de grande voy a ser cangrejo.'],T_,{ruta:[[229,66],[222,64.5],[227.2,72],[225,70]],v:2.7,n_:'Niño'})
 vecino(W('#7f8fb8',.74,3,{b:'#dfe7f2',hc:'#dfe7f2'}),233.6,66.6,['sienta','bebe','come'],['En las cabezas de piedra manda el lobo al final. Siempre al final.','He naufragado siete veces. Una me gustó.'],T_)
 vecino(W('#c76b52',.76,0,{h:'band',hc:'#ffc857'}),220.4,67.4,['barre','otea','barre'],['Cosme cuenta sus monedas de noche. Se le oye desde la calle.','Las puertas de aquí casi nunca tienen llave.'],T_)
 vecino(W('#57a868',.68,2,{lg:1,hc:'#a0412d'}),223.2,48.4,['recoge','otea'],['Las matas de fruta crecen solas. Solo hay que meterse en ellas.','Dicen que hay una tortuga que guía a los perdidos.'],T_)
 for(const [i,[x,z]] of[[-9,2.6],[-22,6],[-30,-2],[-15,-14],[8,-8],[-12,21],[-38,-8],[4,14]].entries())vecino(W(['#e8a13a','#6fb3a8','#c76b52','#7f8fb8','#57a868','#d9a066','#e4576e','#2f7f86'][i],[.72,.5,.76,.7,.74,.68,.52,.78][i],i%4,{hc:['#4b2a22','#a0412d','#2b2230','#dfe7f2'][i%4],...(i%3===0&&{h:'band'}),...(i%2&&{lg:1})}),x,z,[['barre','otea'],['recoge','estira'],['atiende','recoge'],['sienta','otea'],['martilla','bebe'],['recoge','otea'],['estira','recoge'],['otea','come']][i],[['Desde que no hay guardias, duermo con la puerta abierta.','La campana de la iglesia suena sola a veces.'],['¡Eres la capucha roja! ¡Eres tú!','¿Puedo tocar el barco?'],['Hoy el pan salió cuadrado. Sabe igual.','Entra a las casas si quieres. Aquí nadie se esconde ya.'],['El molino volvió a girar. Buena señal.','Me siento aquí hasta que se me ocurra algo mejor.'],['Estoy arreglando el techo desde hace tres inviernos.','Un clavo por día. Sin prisa.'],['Estas flores no salían con la armada aquí.','Llévate fruta para el viaje.'],['¡Mira, sé saltar en un pie!','Mi gato se llama Almirante.'],['La calle grande da a todas partes, menos a mi casa.','Buen viento, amigo.']][i],P,i===3||i===4?{}:{ruta:[[x,z],...[[-1,2.8],[-22,6],[-16,3.4],[-9,2.6],[-30,-2],[-21,-7],[6,4.5]].filter((_,j)=>(j+i)%3)],...(i%5===1&&{v:2.5,n_:'Niño'})})}
let tVe=6
// Lejos, el vecino se suelta con su zona y queda congelado: al volver sigue donde estaba
function congelar(q){const p=q.g.position;q.donde=[p.x,p.z,q.g.rotation.y];scene.remove(q.g);q.g.traverse(o=>{o.geometry?.dispose();o.skeleton?.dispose()});q.g=null}
function puebloVivo(dt){let arma=1;for(const q of PUEBLO){if(q.g&&hypot(q.g.position.x-mira.x,q.g.position.z-mira.z)>LEJOS)congelar(q);if(!q.g){if(!arma||!q.cuando()||modo==='menu'||hypot(q.x-mira.x,q.z-mira.z)>34)continue;arma=0;q.g=muneco(q.o);const [x,z,a]=q.donde||[q.x,q.z,0];q.g.position.set(x,SUELO,z);q.g.rotation.y=a;q.g.casa=[q.x,q.z]}const {g}=q,p=g.position;if(modo==='habla'&&foco===p){g.visible=true;enMano(g,'');g.plan=null;g.rotation.y+=wrap(atan2(E.x-p.x,E.z-p.z)-g.rotation.y,PI*2)*min(1,dt*5);andar(g,0,dt,hablante===q.n_?'habla':'');continue}g.visible=q.cuando()&&!E.dentro&&!(cine||modo==='menu')&&hypot(p.x-mira.x,p.z-mira.z)<27&&noche(E.hora)<.75;if(g.visible)rutina(g,q.tareas,dt,q)}
  if(modo==='juego'&&(tVe-=dt)<0){tVe=11+Math.random()*12;const q=PUEBLO.filter(q=>q.g?.visible&&!GLO.some(g=>g.t>0)&&hypot(q.g.position.x-pos().x,q.g.position.z-pos().z)<9)[0];if(q)globo(q.g,uno_(['Buen día.','¿Y esa capucha?','Qué calor.','¡Pescado fresco!','Mmm, huele a pan.']),nomV(q))}}
const nomV=q=>q.n_||'Vecino '+(PUEBLO.indexOf(q)%4)
function saludar(q){globo(q.g,q.frases[q.n++%q.frases.length],nomV(q));q.g.sal=0;q.g.vio=1}
function buscarVida(add){for(const q of PUEBLO)if(q.g?.visible)add(q.g.position.x,q.g.position.z,q.l?2.7:1.7,q.l||'Saludar',q.fn||=()=>saludar(q));buscarPuertas(add)}

// ---------- Tu personaje, quieto: respira, mira a lo lejos, se estira y al rato se sienta
let tOc=0
function ocio(dt){if(modo!=='juego'||agachado||vpie>.05||alerta>0||caza.modo===1||RONDAS.some(r=>r.m===2)){tOc=0;return''}tOc+=dt;const t=tOc;return t<5?'':t<8.5?'otea':t<11?'':t<14?'estira':t<16.5?'':'sienta'}

// ---------- La tripulación a bordo: casi siempre sentada. Come, bebe, conversa, se levanta a mirar el barco, y con una ola grande se agarra de lo que puede
const DICEN={nilo:['¿Falta mucho?','Vi un pez del tamaño de un barril.','Si nos hundimos, yo nado y ustedes me siguen.','¡Otra gaviota! Van cuarenta.'],berta:['El que no come no rema.','Hoy hay sopa. Mañana también.','Ese nudo está mal hecho. Ya lo arreglo.'],vera:['Viento del este. Buena señal.','Cosme todavía me debe tres monedas.','Dormí con un ojo abierto. Como siempre.'],simon:['Al cangrejo no le gusta esta corriente.','En mis tiempos el mar era más grande.','Un cañón limpio es un cañón contento.'],bruna:['Esto no es frío. Frío es otra cosa.','El hielo cruje antes de abrirse. Escucha siempre.'],yo:['Papá decía que el mar no olvida.','Sigo siendo quien soñó con esto.']},SUSTOS=['¡Ay, me voy a caer!','¡Agárrense!','¡Uy, uy, uy!','¡Esa vino con ganas!']
// Lo que dicen cuando algo va mal, o muy bien
const QUEJAS={comida:{nilo:['Me ruge la panza. ¿La oyen?','Remo más si como algo.'],berta:['Sin comida no hay brazos.','Pesca algo, criatura, que esto no avanza.'],vera:['Con el estómago vacío, el remo pesa el doble.'],simon:['El cangrejo empieza a mirarme raro. Tengo hambre.'],bruna:['Hambre. Remo lento. Es así.']},
 agua:{nilo:['Tengo la lengua como lija.'],berta:['Agua, por favor. Ya no puedo ni regañar.'],vera:['Tanto mar y nada que beber.'],simon:['Se me secó hasta el cangrejo.'],bruna:['Sin agua nadie rema.']},
 casco:{nilo:['¡Tengo los pies mojados! ¿Es normal?'],berta:['Este barco cruje feo. Hay que repararlo.'],vera:['Vamos de lado. Busca madera.'],simon:['He visto coladores más secos.'],bruna:['Entra agua. Madera. Pronto.']},
 brio:{nilo:['¡Hoy remo hasta el fin del mundo!'],berta:['Con una noche así, da gusto.'],vera:['Hacía años que no dormía tan bien.'],simon:['Hasta el cangrejo amaneció cantando.'],bruna:['Buen fuego. Buena noche. Buen día.']}}
const queja=()=>min(E.comida,E.agua)<35?E.comida<E.agua?'comida':'agua':E.casco<60?'casco':E.brio>0&&Math.random()<.5?'brio':''
let tCh=14,tSu=0,rumboA=0,tCurva=0,prisa=0
function tripulacion(dt){if(!dt)return;// Se asustan de verdad por algo: una curva cerrada a buena velocidad, un rato largo a toda marcha, un golpe o una ola enorme
  const inc=abs(barca.rotation.x)+abs(barca.rotation.z),giro=abs(wrap(E.bh-rumboA,PI*2))/dt;rumboA=E.bh;tCurva=!E.pie&&abs(vel)>3&&giro>1.05?min(2,tCurva+dt):max(0,tCurva-dt*2);prisa=prisa<0?min(0,prisa+dt):!E.pie&&abs(vel)>[3.2,4.4,5.2][E.nivel]*min(1,aFavor())*ganas()?prisa+dt:max(0,prisa-dt*4);if(prisa>42)prisa=-1.6
  const sacude=!E.pie&&(tCurva>.8||prisa<0||inc>.5||tiembla>.22),y=tim?.[1]||.5;tSu-=dt;if(sacude&&tSu<0&&modo==='juego'&&remeros.length){tSu=10;const o=uno_(remeros.filter(o=>o.visible));if(o)globo(o,uno_(SUSTOS),NOM[o.quien])}
  const calma=!E.pie&&modo==='juego'&&!bat.on&&!sacude&&caza.modo!==1
  if(calma&&(tCh-=dt)<0){const k=Math.random()<.5&&decirMal()?'mal':queja();tCh=(k&&k!=='brio'?15:24)+Math.random()*(k?14:26);const o=uno_(remeros.filter(o=>o.visible&&DICEN[o.quien]));if(o&&k!=='mal'){globo(o,uno_(QUEJAS[k]?.[o.quien]||DICEN[o.quien]),NOM[o.quien]);for(const q of remeros)if(q!==o)q.mirar={o,t:3.5};if(o.est)o.est.hab=2.5}}
  for(const [i,o] of remeros.entries()){o.visible=!gente[o.quien]?.sigue&&!fuera(o.quien);if(!o.visible)continue;if(o.parent!==barca){andar(o,0,dt,modo==='habla'&&hablante===NOM[o.quien]?'habla':'');continue} // bajó a hablar: se queda de pie donde está
    const [sx_,sz_,sr]=o.sitio,q=o.est||={k:'',t:3+i*2.5,n:i};o.position.y=y;let pose='',v=0
    if(modo==='habla'&&hablante===NOM[o.quien])pose=o.asiento?'habla':'habla';else if(o.re=sacude?(o.re||0)+dt:0,o.re>i*.13){pose='susto';o.susto=.7}else if((o.susto-=dt)>0)pose='susto'
    else if(calma||modo==='juego'){if((q.t-=dt)<0){q.n++;const r=rnd(q.n*3.7+o.id0);q.k=q.k||!calma?'':r<.26?'come':r<.5?'bebe':r<.72&&E.nivel?'paseo':'';q.t=q.k==='paseo'?9:q.k?4.5+r*4:5+rnd(q.n)*8}pose=q.hab>0?'habla':q.k==='paseo'?'':q.k}else q.k=''
    if(q.hab>0)q.hab-=dt
    // De paseo: va hasta la borda, mira el agua o revisa los cabos, y vuelve a su sitio
    let tx=sx_,tz=sz_,ta=sr;if(q.k==='paseo'&&!sacude&&q.t>2.2){tx=sx_-LARGO()*.07;tz=Math.sign(sz_||1)*ANCHO()*.52;ta=sz_>0?0:PI}
    const a=tx-o.position.x,b=tz-o.position.z,l=hypot(a,b);if(l>.03){o.asiento=0;v=.8;const m=min(l,v*dt*1.1);o.position.x+=a/l*m;o.position.z+=b/l*m;ta=atan2(a,b)}else{o.position.x=tx;o.position.z=tz;o.asiento=tx===sx_&&tz===sz_?1:0;if(!o.asiento&&!pose)pose=i%2?'otea':'recoge'}
    if(o.mirar&&o.asiento){const w=o.mirar.o.position;if((o.mirar.t-=dt)<0)o.mirar=null;else if(!pose)ta=sr+clamp(wrap(atan2(w.x-o.position.x,w.z-o.position.z)-sr,PI*2),-.7,.7)}
    o.rotation.y+=wrap(ta-o.rotation.y,PI*2)*min(1,dt*6);enMano(o,pose);andar(o,v,dt,pose)}}
// La vela sube y baja por su palo, y se hincha con el viento
let izada=1
function velamen(dt){const q=modo==='juego'||modo==='pesca'||modo==='habla'||modo==='pausa'?E.pie?0:max(avance,remando?1:0):1;izada+=(q-izada)*(dt?min(1,dt*2.2):1);const k=izada;lonas.forEach((o,i)=>{const lle=modo==='cine'?1:suave((cos(aire.a-E.bh)+.7)/.9);o.lle=(o.lle??1)+(lle-(o.lle??1))*(dt?min(1,dt*1.5):1);const hin=.3+.7*o.lle+(1-o.lle)*sin(reloj*7+i)*.12;o.scale.set((.12+.88*k)*(1+sin(reloj*1.6+i)*.07*k)*(.72+.42*aire.f)*hin,.13+.87*k,1-.06*(1-k));o.rotation.x=sin(reloj*1.1+i)*.012;o.rotation.y=clamp(giroT*.22,-.2,.2)+(modo==='cine'?0:clamp(wrap(aire.a-E.bh,PI*2),-.5,.5)*o.lle*k)})}

// ---------- Otros barcos: mercantes que van de puerto en puerto y pescadores anclados. Nunca te estorban: si te acercas, se apartan
const NAVES=[]
{const nave=(x,z,L,w,h,mas,gentes)=>{const arma=()=>{const o=mk(b=>{const y=ship(b,L,{w,h,...mas});for(const [t,u,v,s] of mas.carga||[])(t?barrel:crate)(b,u,y,v,s,u)});for(const [c,u,v,a,pose,k] of gentes){const m=muneco(c,o);m.position.set(u,h*.72+(k||0),v);m.rotation.y=a;m.pose=pose;if(pose==='sienta')m.asiento=0}return o};const q={x,z,a:rnd(x)*6,L,w:w*.56,o:null,arma,i:0,cinta:mas.ruta?cintaM():null,...mas};NAVES.push(q);return q}
 const P=(c,h)=>({c,s:.66,...(h&&{h}),hc:'#4b2a22'})
 nave(190.2,123.1,6.2,2.2,1.2,{cabin:1,masts:[0,.3],mh:4.7,sail:'#f3dfb4',stripe:'#2f7f86',flag:'#ffc857',c:['#4a3040','#a0623a','#ffc857','#d99a5b'],ruta:[[166,80],[172,106],[176,110],[190.2,123.1],[208,130],[216,136],[235,138.3],[261.5,103.4],[252,90],[254,74],[236,42],[189.1,30],[164,68]],carga:[[0,-.65,-.45,.5],[0,-.7,.32,.42],[1,1,-.45,.24],[1,.68,-.54,.22],[0,2.5,0,.42]],desde:9},[[P('#2f7f86','tri'),-2.2,0,PI/2,'timon',1.29],[P('#c76b52'),1.35,.35,PI/2,'otea'],[P('#e8a13a','band'),.45,.35,-PI/2,'']])
 nave(98.8,115.4,5.6,2,1.1,{cabin:0,masts:[.05],mh:4.4,sail:'#e88d67',stripe:'#fdf0d5',flag:'#6fb3a8',c:['#33485e','#5f8fa8','#fdf0d5','#d99a5b'],ruta:[[99.1,17.8],[68,52],[64,58],[92,98],[98.8,115.4],[120,112],[144,104],[146,92],[142.1,84.2],[122,46]],carga:[[1,-.6,.45,.2],[0,1.7,-.2,.34]],desde:4},[[P('#57a868'),-1.7,0,PI/2,'timon'],[P('#e8a13a','band'),.9,.3,PI/2,'sienta']])
 for(const [i,[x,z]] of[[52,31],[121,49],[207,104],[69,190],[334,206]].entries())nave(x,z,3.3,1.25,.55,{cabin:0,masts:[],c:[['#5a3f34','#a0623a','#e4572e','#d99a5b'],['#33485e','#6fb3a8','#fdf0d5','#d99a5b']][i%2],desde:[2,4,9,20,14][i],fijo:[x,z]},[[P(['#7f8fb8','#c76b52','#e8a13a'][i%3],i%2?'band':'chef'),-.4,0,PI/2,'pesca']])}
function naves(dt){const libre_=modo!=='menu'&&!cine&&!bat.on&&![7,12,19,22,38].includes(E.cap)
  for(const q of NAVES){const d=hypot(q.x-mira.x,q.z-mira.z),cerca=d<46;if(!q.o){if(!cerca||!libre_||E.cap<q.desde)continue;q.o=q.arma()}q.o.visible=libre_&&E.cap>=q.desde&&cerca&&!E.dentro;if(!libre_||E.cap<q.desde||modo==='pausa'){if(q.cinta)q.cinta.o.visible=false;continue}
    if(dt){if(q.ruta){const [tx,tz]=q.ruta[q.i%q.ruta.length];if(hypot(tx-q.x,tz-q.z)<5)q.i++;if(cerca||hypot(tx-q.x,tz-q.z)>5){if(cerca)guiar(q,tx,tz,1.9,.7,dt);else{const l=hypot(tx-q.x,tz-q.z)||1;q.x+=(tx-q.x)/l*1.9*dt;q.z+=(tz-q.z)/l*1.9*dt;q.a=atan2(-(tz-q.z),tx-q.x)}}}
      const dx=q.x-E.bx,dz=q.z-E.bz,e=hypot(dx,dz)||1,m=q.L*.5+LARGO()*.55+.6;if(e<m){const k=min(m-e,dt*5),u=q.x+dx/e*k,v=q.z+dz/e*k;if(agua(u,v)>1){q.x=u;q.z=v}else{q.x+=dz/e*k;q.z-=dx/e*k}}else if(q.fijo&&hypot(q.x-q.fijo[0],q.z-q.fijo[1])>.3){q.x+=(q.fijo[0]-q.x)*dt*.2;q.z+=(q.fijo[1]-q.z)*dt*.2}}
    if(!q.o.visible){if(q.cinta)q.cinta.o.visible=false;continue}flota(q.o,q.x,q.z,q.a+(q.fijo?sin(reloj*.2+q.L)*.2:0),1.6);if(q.cinta)arrastra(q.cinta,q.x,q.z,q.a,q.L*.46,q.w*.85,1.9,dt)
    for(const m of q.o.children)if(m.userData.vivo){m.visible=true;andar(m,0,dt,hypot(q.x-pos().x,q.z-pos().z)<8&&m.pose!=='timon'?'saluda':m.pose)}
    if(modo==='juego'&&!q.dijo&&hypot(q.x-pos().x,q.z-pos().z)<8){q.dijo=1;const m=q.o.children.find(m=>m.userData.vivo);globo(m,uno_(q.ruta?['¡Ah del barco!','¡Buen viento, capucha!','¡Llevo naranjas y chismes!','¡Voy de puerto en puerto, vendiendo!','¡Cuidado con el Cazador!']:['Shh. Espantas los peces.','Hoy pican bien.','¿Ves los puntos oscuros? Ahí hay peces.']),'Vecino '+floor(q.L)%4)}else if(q.dijo&&hypot(q.x-pos().x,q.z-pos().z)>16)q.dijo=0}}

// ---------- Gallinas: picotean, pasean y salen corriendo si les pasas cerca
const GALLOS=[]
{const c=['#fdf0d5','#c76b3a','#5b4640'];for(const [i,[x,z]] of[[-28.4,30.6],[-24,29],[-29,33.4],[-33.4,29],[-29,8],[-31.6,12],[2.6,-8.4],[-26,24],[221.6,69.6],[223,68],[225,71.2],[319.4,220.4],[321,222],[65,305],[66.4,303.6]].entries()){const o=mk(b=>{const k=c[i%3];b.add(SP(10),k,0,.24,0,.13,.13,.19).add(SP(8),k,0,.42,.14,.075,.1,.075).add(CY(0,1,6),'#ffb03a',0,.42,.24,.03,.08,.03,PI/2).add(SP(6),'#e4372e',0,.53,.13,.018,.045,.05);for(const s of[-1,1])b.add(SP(6),tono2(k,.86),s*.11,.25,-.02,.035,.09,.13).add(CY(1,1,5),'#ffb03a',s*.05,.07,0,.012,.14,.012).add(SP(6),'#1c1418',s*.06,.44,.19,.013);for(let j=0;j<3;j++)b.add(SP(6),tono2(k,.8),(j-1)*.04,.36+(j===1)*.05,-.2,.03,.12,.05,-.6)});o.userData.vivo=1;o.visible=false;o.position.set(x,SUELO,z);GALLOS.push({o,x,z,a:rnd(i)*6,t:rnd(i)*3,v:0,f:rnd(i+3)*6})}}
function gallinas(dt){for(const q of GALLOS){const p=q.o.position;q.o.visible=!E.dentro&&modo!=='menu'&&hypot(p.x-mira.x,p.z-mira.z)<26;if(!q.o.visible||!dt)continue;const dx=p.x-E.x,dz=p.z-E.z,d=hypot(dx,dz)
    if(E.pie&&d<1.5&&!(q.v>2)){q.v=2.7;q.t=.7;q.a=atan2(dx,dz)+Math.random()-.5;if(Math.random()<.6)suena('pajaro',p.x,p.z,.5)}else if((q.t-=dt)<0){const lejos=hypot(p.x-q.x,p.z-q.z)>2.6;q.v=q.v?0:.55;q.t=q.v?.5+Math.random():1.4+Math.random()*3;if(q.v)q.a=lejos?atan2(q.x-p.x,q.z-p.z):q.a+Math.random()*2.4-1.2}
    if(q.v){const u=p.x+sin(q.a)*q.v*dt,w=p.z+cos(q.a)*q.v*dt;if(pisable(u,w)){p.x=u;p.z=w}else q.a+=2.2}q.f+=dt*(q.v?q.v*9:1);q.o.rotation.y+=wrap(q.a-q.o.rotation.y,PI*2)*min(1,dt*9);q.o.position.y=SUELO+(q.v>1?abs(sin(q.f))*.09:0);q.o.rotation.x=q.v?0:max(0,sin(q.f*2.6))*.55*(sin(q.f*.6)>0?1:0);q.o.rotation.z=q.v?sin(q.f)*.09:0}}
