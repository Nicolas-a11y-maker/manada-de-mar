'use strict'
// Cuidar a la Manada: cada quien puede pasarla mal por su cuenta, la comida fresca se pasa y, cuando no alcanza, tú repartes.
// Nada de barras por persona: un estado corto, un bono que se pierde y una manera clara de atenderlo.
const MALES={hambre:{es:'tiene hambre',c:'Darle de comer · 1 comida',puede:()=>E.nc>0,no:'No te queda comida.',cura(){E.nc--}},
  fiebre:{es:'tiene fiebre',get c(){return via('berta',2)?'Dar un remedio':'Cuidar · 2 agua'},puede:()=>E.na>1||via('berta',2),no:'Hacen falta 2 de agua.',cura(){if(!via('berta',2))E.na-=2}},
  cansancio:{es:'no puede con el sueño',no:'Duerman con fuego o en una casa.'},
  enojo:{es:'no olvida cómo repartiste',c:'Darle tu parte · 1 comida',puede:()=>E.nc>0,no:'No te queda comida. También ayuda hablar junto al fuego.',cura(){E.nc--}}}
// Lo que se pierde mientras alguien está mal; además, el barco va un poco más lento
const AYUDA_={nilo:['Avisa de las patrullas','No avisa de las patrullas'],berta:['Con Berta, la comida llena más','La comida llena menos'],vera:['Consigue mejores precios','Los precios son peores'],simon:['Los cañones cargan más rápido','Los cañones cargan más lento'],bruna:['Con Bruna se repara mejor','Reparas menos con cada madera'],yo:['Rema con ganas','Rema sin ganas']}
const DICE_MAL={hambre:['Me gruñe la panza. ¿Queda algo?','Remo mejor si como algo.'],fiebre:['Tengo frío… y calor. Las dos.','Se me mueve el piso. Más que de costumbre.'],cansancio:['Se me cierran los ojos.','Si me duermo, sigan sin mí.'],enojo:['Yo también tenía hambre ese día.','Reparte tú. Total.']},
 GRACIAS_={hambre:'Ahora sí. Gracias.',fiebre:'Tienes manos frías. Qué bueno.',enojo:'…Está bien. Quedamos en paz.'}
const malos=()=>Object.keys(E.mal).filter(k=>MALES[E.mal[k]]&&abordo(k)&&E.jefe!==k),enForma=k=>abordo(k)&&!(E.jefe!==k&&MALES[E.mal[k]]),
  otros=()=>manada().filter(k=>k!==E.jefe),claveL=k=>'lealtad'+NOM[k].normalize('NFD').replace(/[\u0300-\u036f]/g,'')
// Como mucho dos a la vez: esto es para cuidarlos, no para llevar cuentas
function enferma(tipo,k){if(malos().length>1||E.cap<4)return false;const l=otros().filter(q=>!E.mal[q]&&!(tipo==='fiebre'&&q==='bruna'));k=k||l[floor(rnd(E.dia*3.7+l.length)*l.length)];if(!k||E.mal[k])return false;E.mal[k]=tipo;dirLuego(NOM[k]+' '+MALES[tipo].es+'. Mira «Tu Manada» en la bolsa.');hud();return true}
function decirMal(){const o=remeros.find(o=>o.visible&&MALES[E.mal[o.quien]]);if(o)globo(o,uno_(DICE_MAL[E.mal[o.quien]]),NOM[o.quien]);return!!o}
function cuidar(k){const m=E.mal[k],q=MALES[m];if(!q?.cura||!q.puede())return;q.cura();delete E.mal[k];practica(k);const bebe=q===MALES.fiebre;suena(bebe?'beber':'comer');bien();const o=remeros.find(o=>o.quien===k&&o.visible);if(o)globo(o,GRACIAS_[m],NOM[k],3500);hud();guardar();verManada(NOM[k]+': «'+GRACIAS_[m]+'»')}
function verManada(dicho){vuelve=seguir;const pide=quierePedir(),filas_=parAhora();const d=document.createElement('div');d.className='gente';for(const k of ['tu',...otros()]){const m=E.mal[k],q=MALES[m],lv=nivelDe(k),ca=CAMINOS[k],v=E.via[k],f=document.createElement('div'),t=document.createElement('div'),n=parrafo(nomL(k)+(q?' '+q.es:v?' · '+ca[v-1][0]:''));if(ca){const o=document.createElement('i');o.className='nivel';o.textContent='●'.repeat(lv)+'○'.repeat(3-lv);o.setAttribute('role','img');o.setAttribute('aria-label','Nivel '+lv+' de 3');n.append(' ',o)}n.className='firma';t.append(n,parrafo((q?AYUDA_[k][1]+'.':v?ca[v-1][1]:COMO[k]||AYUDA_[k][0]+'.')+(q&&(!q.cura||!q.puede())?' '+q.no:'')));f.append(t);if(q?.cura){const b=boton(q.c,()=>cuidar(k),'go');b.disabled=!q.puede();f.append(b)}else if(k===pide)f.append(boton('Quiere pedirte algo',()=>pedir(k),'go'));else if(k===E.enc)f.append(boton(E.encV?'Dejarlo para luego':'Seguir su encargo',()=>{E.encV=E.encV?0:1;suena('marca');guardar();verManada()},E.encV?'':'go'));else if(ca&&lv>2&&!v)f.append(boton('Escoger camino',()=>verCamino(k),'go'));d.append(f)}
  hoja('gente','Tu Manada',parrafo(typeof dicho==='string'?dicho:malos().length?'Cada quien rema por todos. Hoy alguien te necesita.':'Todos están bien. Se nota en los remos.'),d,...(filas_?[boton('Quién rema adelante',()=>verPares())]:[]),boton('Volver',verBolsa))}
// Avisos que esperan su turno: nunca tapan al que ya se está leyendo
const porDecir=[];function dirLuego(t){if(!porDecir.includes(t))porDecir.push(t)}

// Cada amanecer: quién durmió, quién no, y qué comida se pasó
function amanecer(){const l=otros();if(E.durmio===2){for(const k of l)if(E.mal[k]==='cansancio'||E.mal[k]==='fiebre')delete E.mal[k];E.desv=0}
  else if(E.durmio===1){E.desv=0;if(rnd(E.dia*5.3)<.6)enferma('fiebre')}
  else if(++E.desv>1+(parte('fanales')>1?1:0)&&l.length){E.desv=0;if(enferma('cansancio'))dirLuego('Dos noches sin dormir. Acampen con fuego o duerman en una casa.')}
  E.durmio=0;const f=E.nc-E.ahu,n=floor(f/(3+parte('bodega')+(via('berta',1)?4:0)));if(n){if(!E.pasada){E.pasada=1;dirLuego('La comida fresca se empieza a pasar. Cómela, o ahúmala en un fuego con Berta.')}else{E.nc-=n;E.cebo+=n;dirLuego(`Se ${n>1?'pasaron':'pasó'} ${n} de comida. Sirve de carnada: con ella pican dos.`)}}hud();guardar()}

// Cuando no alcanza para todos, alguien pregunta quién come. Lo que decidas, lo recuerdan
let tHam=0,tRec=0,repartiendo=0
const RECUERDO={1:['Ese día no comiste. Lo vi.','Guardé un pedazo. Para cuando te toque a ti.'],2:['Poquito, pero igual para todos. Así sabe mejor.'],3:['Unos comieron más que otros. No digo nada.']}
async function repartir(){repartiendo=1;const l=otros().filter(k=>!E.mal[k]),b=abordo('berta')&&E.jefe!=='berta'?'berta':l[0],x=l.filter(k=>k!==b),y=x[floor(rnd(E.dia+E.nc)*x.length)]||l[0];foco=null
  const r=await di(NOM[b],E.nc>1?'Queda poca comida, y somos '+manada().length+'. ¿Quién come?':'Queda una ración, y somos '+manada().length+'. ¿Quién come?',['Coman ustedes. Yo espero','Partes iguales','Quien más rema. '+NOM[y]+' espera']);sigue();repartiendo=0;E.nc--;E.racion=r+1;tRec=45;suena('comer')
  if(r===0){E.comida=min(100,E.comida+44);E.vida=max(20,E.vida-15);const k=l.sort((p,q)=>(E[claveL(p)]||1)-(E[claveL(q)]||1))[0];E[claveL(k)]=2;for(const q of otros())if(E.mal[q]==='hambre')delete E.mal[q];bien();aviso('Te quedas sin comer: pierdes vida. '+NOM[k]+' confía más en ti.',6000)}
  else if(r===1){E.comida=min(100,E.comida+28);aviso('Un bocado para cada quien. Nadie se llena, nadie se queja.',5500)}
  else{E.comida=min(100,E.comida+50);E[claveL(y)]=1;enferma('enojo',y);aviso('Reman con fuerza. '+NOM[y]+' mira el plato vacío.',5500)}hud();guardar()}
function pasoCuidados(dt){if(E.cap<4)return;const hoy=floor(E.dia+E.hora-.25);if(!E.alba||hoy<E.alba||hoy>E.alba+3)E.alba=hoy;else if(hoy>E.alba){E.alba=hoy;amanecer()}
  if(porDecir.length&&$('toast').hidden&&!peligro())aviso(porDecir.shift(),6000)
  if(E.comida>80)for(const k in E.mal)if(E.mal[k]==='hambre')delete E.mal[k]
  tHam=E.comida<=0?tHam+dt:0;if(tHam>22){tHam=-40;enferma('hambre')}
  if(E.calor<25&&E.calor>0&&rnd(E.dia*9.1)<.7&&!Object.values(E.mal).includes('fiebre')&&E.desf!==E.dia){E.desf=E.dia;enferma('fiebre')}
  if(E.comida>55&&E.racion>0)E.racion=-E.racion
  if(tRec>0&&!E.pie&&(tRec-=dt)<=0){const o=uno_(remeros.filter(o=>o.visible&&NOM[o.quien]));if(o)globo(o,uno_(RECUERDO[abs(E.racion)]||RECUERDO[2]),NOM[o.quien],4000)}
  if(!repartiendo&&E.racion<=0&&E.comida<20&&E.nc>0&&E.nc<manada().length&&otros().length>1&&!peligro()&&!bat.on&&!ev&&!campa&&!E.dentro&&!E.busca&&!SIN_CAMPA.includes(E.cap)&&(E.pie||agua(E.bx,E.bz)>2)&&!nada&&otros().filter(k=>!E.mal[k]).length>1)repartir()}

// Pepito vende chistes porque el nombre es lo único que le dejaron: también está en el Libro de los Borrados
async function irTienda(){if(E.cap>=33&&!E.pepe){E.pepe=1;foco=gente.pepito.position
    const r=await di('Pepito Pérez','Dicen que juntas las hojas del Libro. Si lees un José Pérez Mar… no lo leas bajito.',['¿Quién era?','Lo leeré fuerte'])
    await charla(r?[['Pepito Pérez','…Gracias. Era yo. Me borraron todo menos el apodo.'],['Pepito Pérez','Bueno. ¿Compras o me vas a hacer llorar gratis?']]:[['Pepito Pérez','Yo. Me borraron una casa, una firma y dos hermanas. El apodo no les cupo en la goma.'],['Pepito Pérez','Por eso lo grito todo el día. Para que alguien lo tenga guardado.']]);sigue();guardar();if(modo!=='juego')return}
  verTienda()}
