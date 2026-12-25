'use strict'
// Una noche en tierra con la Manada. Con fuego descansan y hablan contigo, pero se ve desde el mar. A oscuras nadie los ve, y pasan frío.
let campa=null,muA=[],hog=null,tCam=0
const FOGATA={
 nilo:[['¿Y si tengo miedo, igual soy de la Manada?',['El miedo no se paga a la entrada','Yo también tengo miedo'],['Bien. Porque traje bastante.','¿Tú? …Entonces ya somos dos. Con dos se nota menos.']],
  ['No sé qué día nací. El gobernador nunca lo anotó.',['Elige uno','Hoy. Naciste hoy'],['Entonces el día que cayó la primera red llena. Ese fue bueno.','¿Hoy? ¿Y hay pastel? …El pescado cuenta como pastel.']]],
 berta:[['Llevo treinta años cocinando para otros. Nadie me ha servido un plato.',['Hoy sirvo yo','Enséñame a hacerlo'],['Está crudo. Está salado. Está… No me mires, es el humo.','Primero, no lo quemes. Segundo, no lo quemes. Ya casi sabes todo.']],
  ['Si un día la encuentro, a mi hija, ¿qué le digo?',['Que llegaste diez minutos tarde','Nada. Dale sopa'],['Diez minutos y once años. …Sí. Empezar por la verdad.','Eso. La sopa nunca me ha hecho quedar mal.']]],
 vera:[['Tengo una bolsa lista, por si hay que salir corriendo. Siempre la tuve.',['Guárdala. Por si acaso','¿Cabemos nosotros?'],['No me pides que la tire. Gracias por eso.','Hoy le saqué los zapatos. Para hacer sitio.']],
  ['No duermo con los dos ojos desde los nueve años.',['Duerme. Yo vigilo','Vigilamos por turnos'],['Si me robas algo, lo voy a saber. …Buenas noches.','Turnos. Qué palabra tan rara. Me gusta.']]],
 simon:[['El cangrejo quiere saber si vas a quedarte.',['Dile que sí','¿Y tú qué le dijiste?'],['Dice que ya lo sabía. Es muy presumido.','Que preguntara él. Yo ya sé la respuesta.']],
  ['Se me van las caras. La de mi hermano se me fue en marzo.',['Yo te las recuerdo','¿Las nuestras también?'],['Empieza por la de Nilo. Tiene orejas de vela.','No. Las de ustedes las miro todas las noches, por si acaso.']]],
 bruna:[['Mi gente canta junto al fuego. Yo no canto desde entonces.',['Canta. Aquí nadie se ríe','Enséñame una'],['…Es una canción de remar. Son cuatro voces. Hoy fue una. Está bien.','Repite. No. Peor. Otra vez. …Eso. Así la cantaba mi hermana.']],
  ['En el norte, quien enciende el fuego responde por los demás.',['Entonces respondo yo','Respondemos todos'],['Lo sé. Por eso me senté a tu lado.','Así no se apaga nunca. Buena ley.']]]}
const FRIOS={nilo:['No siento los pies. ¿Siguen ahí?','¿Y si hacemos un fuego chiquitito?'],berta:['Me castañetean hasta las muelas que no tengo.','Júntense. Más. Así.'],vera:['A oscuras se duerme con miedo, pero se duerme.','Shh. Bajito.'],simon:['El cangrejo se metió en mi bota. Lista la bestia.'],bruna:['Esto no es frío. …Es un poco frío.']},
 CALIDOS={nilo:['¿Quién ronca? ¿Yo? Imposible.'],berta:['Arrímense, que hay sitio.'],vera:['Hacía mucho que no me quitaba las botas.'],simon:['El fuego cuenta mejores historias que yo.'],bruna:['Buen fuego.']}
const SIN_CAMPA=[7,12,13,14,19,22,23,25,26,30,36,38],deNoche=()=>E.hora>.7||E.hora<.24
const fuera=k=>!!campa||van.some(q=>q.k===k)
// Un claro donde quepan el fuego y todos alrededor
function claro(n){const c=[];for(let r=1.1;r<4.4;r+=.55)for(let i=0;i<10;i++){const a=i*.628+r,x=E.x+cos(a)*r,z=E.z+sin(a)*r;if(!holgado(x,z)||!libre(E.x,E.z,x,z)||FUEGOS.some(f=>hypot(f[0]-x,f[1]-z)<2.4)||orilla(x,z)>-1.1||hypot(E.bx-x,E.bz-z)<LARGO()*.6+1.6)continue
    const s=[];for(let j=0;j<8;j++){const b=j*PI/4+.4,u=x+cos(b)*1.3,w=z+sin(b)*1.3;if(pisable(u,w)&&hypot(u-E.x,w-E.z)>.75)s.push([u,w])}if(s.length>=n)c.push({x,z,s,p:abs(r-1.9)*.5-s.length*1.4})}return c.sort((a,b)=>a.p-b.p)[0]}
function buscarCampa(add,c){if(E.dentro||bat.on)return
  if(campa){const q=campa;if(q.pat&&q.fuego)c.push({d:-9,x:q.x,z:q.z,t:'Apagar el fuego',fn:()=>prenderCampa(0)});else add(q.x,q.z,1.9,'Campamento',menuCampa)
    if(q.fuego&&!q.pat)for(const m of q.g)if(m.k!=='yo'&&!q.ya[m.k]&&!m.r)add(m.g.position.x,m.g.position.z,1.9,'Hablar',m.fn||=()=>hablarFuego(m));return}
  if(E.cap>1&&manada().length>1&&!SIN_CAMPA.includes(E.cap)&&!E.busca&&deNoche()&&!peligro()&&!nada&&E.x>-200&&!enPuerto(E.x,E.z)&&hypot(E.x-E.bx,E.z-E.bz)<18&&hypot(E.x-216,E.z-58)>26)c.push({d:9,x:E.x,z:E.z,t:'Acampar',fn:acampar})}
async function acampar(){const n=manada().length-1,q=claro(n);if(!q)return aviso('Aquí no cabemos todos. Busca un claro.');if(!E.noches)aviso('Con fuego descansan y hablan contigo, pero se ve desde el mar. A oscuras nadie los ve, y pasan frío.',8000)
  const o=[...(E.nm?['Con fuego · 1 madera']:[]),'A oscuras','Todavía no'],r=o[await di('Tú',E.nm?'¿Cómo pasamos la noche?':'Sin madera no hay fuego. ¿Dormimos a oscuras?',o)];sigue();if(r==='Todavía no'||modo!=='juego')return
  // La Manada baja del barco y cada quien busca su sitio alrededor
  const ini=playa()||desde||[E.x,E.z];campa={...q,fuego:0,t:0,ya:{},paso:0,n:0,g:manada().filter(k=>k!==E.jefe).map((k,i)=>{const m=muA.find(m=>m.k===k)||{k,g:muneco(k==='yo'?{...ROPA}:GENTE[k])};if(!muA.includes(m))muA.push(m);const s=q.s[floor(i*q.s.length/n)];m.g.visible=true;m.g.position.set(ini[0]+rnd(i)*.8-.4,SUELO,ini[1]+rnd(i+5)*.8-.4);m.s=s;m.t=i*.45;m.r=[...sendero(m.g.position.x,m.g.position.z,...s),s];m.i=1;return m})}
  if(!hog){hog=mk(b=>{const f=FAROLES.length,g=FUEGOS.length;fogon(b,0,0);b.q[1]=[[],[],[],[]];FAROLES.length=f;FUEGOS.length=g});hog.llama=[[0,0,.13,.6],[.1,.05,.09,.4],[-.09,-.07,.08,.34]].map(([x,z,w,h],i)=>{const o=new Build().add(fuegoG(),'#ffffff',0,h/2,0,w,h,w,0,i*2,(i-1)*.12,1).done(hog);o.position.set(x,SUELO+.16,z);return o});const r=new T.Mesh(luzG_,luzM_.clone());r.material.color.set('#ff9a4a');r.position.y=SUELO+.09;hog.add(r);hog.ras=r}hog.position.set(q.x,0,q.z);hog.rotation.y=E.dia;E.noches++;suena('tronco');if(r!=='A oscuras')prenderCampa(1);guardar()}
function prenderCampa(on){const q=campa;if(!q||q.fuego===on)return;if(on){if(!q.leña){if(!E.nm)return aviso('No te queda madera.');E.nm--;q.leña=1;practica('bruna')}}q.fuego=on;suena(on?'prende':'tapa');q.luz||=[q.x,1.1,q.z,2.6,2.6];q.fu||=[q.x,q.z];hud()}
async function menuCampa(){const q=campa,o=['Dormir hasta el alba',...(q.fuego&&E.berta===2?['Cocinar']:[]),q.fuego?'Apagar el fuego':'Encender el fuego','Levantar el campamento','Seguir aquí'],r=o[await di('Tú',q.fuego?'Se está bien aquí.':'Hace frío. Pero nadie nos ve.',o)];sigue();if(campa!==q||modo!=='juego')return
  if(r[0]==='D')dormirCampa();else if(r[0]==='C')verCocina();else if(r[0]==='A')prenderCampa(0);else if(r[0]==='E')prenderCampa(1);else if(r[0]==='L')levantar()}
async function hablarFuego(m){const q=campa,n=E.fogata[m.k]||0,c=FOGATA[m.k][n],N=NOM[m.k];q.ya[m.k]=1;foco=m.g.position
  if(!c){await di(N,uno_(CALIDOS[m.k]));return sigue()}
  const r=await di(N,c[0],c[1]);await di(N,c[2][r]);sigue();E.fogata[m.k]=n+1;E['lealtad'+N.normalize('NFD').replace(/[\u0300-\u036f]/g,'')]=2;q.n++;bien();aviso(N+' confía más en ti.');guardar()}
// Cada noche se sabe de antemano si pasará una patrulla: cargar la partida no cambia la suerte
const habraPatrulla=()=>E.cap<27&&E.cap>2&&noche(E.hora)>.35&&rnd(E.dia*7.31+E.cap)<.55
function llega(){const q=campa;for(let i=0;i<26;i++){const a=i*2.4+E.dia,x=q.x+cos(a)*19,z=q.z+sin(a)*19;if(agua(x,z)>3&&caja(x,z)>16){const o=arma_('patrulla',()=>{const o=lancha(),c=new T.Mesh(luzG_,luzM_);c.scale.setScalar(9.5);scene.add(c);return[o,c]});q.pat={x,z,a:atan2(-(q.z-z),q.x-x),t:0,ve:0,o};for(const c of o)c.visible=true;break}}
  q.paso=1;if(!q.pat)return;suena('alerta');const m=uno_(q.g);globo(m.g,'¡Luces en el agua!',NOM[m.k],3200);if(q.fuego)aviso('Una patrulla. Apaga el fuego antes de que lo vean.',5000)}
function pasoCampa(dt){const q=campa;if(!q){if(!E.noches&&E.cap>2&&E.pie&&!E.dentro&&!tCam&&E.hora>.7&&!SIN_CAMPA.includes(E.cap)&&manada().length>1&&buscar()?.t==='Acampar'){tCam=1;aviso('Cae la noche. En tierra puedes acampar con la Manada.',6000)}return}
  if(!E.pie||hypot(E.x-q.x,E.z-q.z)>20||bat.on)return levantar();q.t+=dt
  if(q.fuego){q.tf=(q.tf||0)+dt;if(!q.paso&&q.tf>17&&habraPatrulla())llega()}
  if((q.ch=(q.ch??6)-dt)<0&&!q.pat){q.ch=9+rnd(q.t)*6;const m=uno_(q.g.filter(m=>!m.r));if(m&&(q.fuego?CALIDOS:FRIOS)[m.k])globo(m.g,uno_((q.fuego?CALIDOS:FRIOS)[m.k]),NOM[m.k])}
  const p=q.pat;if(!p)return;p.t+=dt;if(q.fuego)p.ve+=dt;const v=q.fuego||p.ve>6,k=p.a+1.1;guiar(p,v?q.x:p.x+cos(k)*9,v?q.z:p.z-sin(k)*9,v?2.2:2.5,1,dt)
  if(p.ve>9)return descubiertos();if(p.t>13&&!q.fuego||hypot(p.x-q.x,p.z-q.z)>30){for(const o of p.o)o.visible=false;q.pat=null;bien();aviso('Pasaron de largo. Ya puedes volver a encenderlo.',5000)}}
function descubiertos(){const m=ceil_(E.oro*.3),c=min(2,E.nc),w=min(2,E.nm);guardaCampa();if(cubre())return;E.oro-=m;E.nc-=c;E.nm-=w
  telon('Vieron el fuego','Corren al barco con lo puesto. La patrulla se queda con '+([m&&m+' monedas',c&&c+' de comida',w&&w+' de madera'].filter(Boolean).join(', ')||'una olla vieja')+'.',null,3400)}
function dormirCampa(){const q=campa,f=q.fuego;if(!deNoche())return aviso('Todavía es de día.')
  if(f&&!q.paso&&habraPatrulla())return telon('','Un remo en el agua. Alguien despierta a los demás.',()=>{q.t=0;llega()},2200)
  if(q.pat)return aviso('Ahora no. Hay una patrulla ahí fuera.')
  telon('',f?'El fuego baja despacio. Nadie hace guardia, y aun así nadie se va.':'Duermen espalda con espalda. Nadie los vio. Nadie durmió bien.',()=>{if(E.hora>.5)E.dia++;E.hora=.3;E.comida=max(20,E.comida-10);E.agua=max(20,E.agua-12);E.vida=min(100,E.vida+(f?50:15));E.calor=f?100:45;E.durmio=f?2:1;if(f){E.brio=200+q.n*50;tCh=4}guardaCampa()},2600).then(()=>aviso(f?'La Manada amanece con ganas: rema más rápido y gasta menos.':'La Manada amanece con frío y sueño.',5500))}
// Se apaga todo y, sin telón de por medio, cada uno vuelve andando a bordo
function guardaCampa(){const q=campa;if(!q)return;if(q.pat)for(const o of q.pat.o)o.visible=false;for(const m of q.g)m.g.visible=false;campa=null;luzCampa(q,0);if(hog)hog.visible=false}
function levantar(){const q=campa,sit=q.g.map(m=>[m,m.g.position.x,m.g.position.z]);guardaCampa();suena('tapa');if(!E.pie||hypot(E.x-q.x,E.z-q.z)>20)return
  for(const [m,x,z] of sit){m.g.visible=true;m.g.casa=[x,z];const r=sendero(x,z,E.bx,E.bz);let L=0;for(let i=1;i<r.length;i++)L+=hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);van.push({k:m.k,g:m.g,r,i:1,t:0,v:clamp(L/6,2.3,3.8),bx:E.bx,bz:E.bz,fin:()=>m.g.visible=false})}}
function luzCampa(q,on){if(!q.luz||on===FAROLES.includes(q.luz))return;if(on){FAROLES.push(q.luz);FUEGOS.push(q.fu)}else{FAROLES.splice(FAROLES.indexOf(q.luz),1);const i=FUEGOS.indexOf(q.fu);if(i>=0)FUEGOS.splice(i,1)}alArmar?.()}
function verCampa(dt){const q=campa;if(!q){if(hog)hog.visible=false;return}hog.visible=true;for(const o of hog.llama){o.visible=!!q.fuego;const k=o.position.x*30;o.scale.set(1+sin(reloj*9+k)*.09,1+sin(reloj*7.3+k)*.16+sin(reloj*12.1+k)*.07,1);o.rotation.z=sin(reloj*5.2+k)*.09}{const r=hog.ras,f=1+sin(reloj*8.1)*.03+sin(reloj*13.7)*.02;r.visible=!!q.fuego;r.scale.setScalar(6.4*f);r.material.opacity=.36*noche(E.hora)*f}luzCampa(q,!!q.fuego)
  for(const m of q.g){const g=m.g,p=g.position;if(m.t>0&&dt){m.t-=dt;andar(g,0,dt,'');continue}if(m.r){const t=m.r[m.i];if(!t)m.r=null;else{if(dt&&llegar(g,t[0],t[1],2.6,dt))m.i++;andar(g,2.6,dt,'');continue}}
    const h=modo==='habla'&&hablante===NOM[m.k],w=h?atan2(E.x-p.x,E.z-p.z):atan2(q.x-p.x,q.z-p.z);g.rotation.y+=wrap(w-g.rotation.y,PI*2)*min(1,dt*4);andar(g,0,dt,h?'habla':q.pat?'susto':q.fuego?'sienta':'frio')}
  const a=q.pat;if(a){flota(a.o[0],a.x,a.z,a.a);a.o[1].position.set(a.x+cos(a.a)*3,.42,a.z-sin(a.a)*3)}}
{const t=tapaPaso;tapaPaso=(x,z)=>t?.(x,z)||!!campa&&hypot(x-campa.x,z-campa.z)<.58&&hypot(E.x-campa.x,E.z-campa.z)>.57}
