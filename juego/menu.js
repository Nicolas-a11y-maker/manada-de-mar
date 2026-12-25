'use strict'
// Menú de entrada, pausa, ajustes y actualizaciones
const cuerpo=document.body.classList,menu={t:0,ajustes:0,a:.9,pasos:0}
{let n=0;$('titulo').innerHTML='Manada de mar'.split(' ').map(p=>'<span aria-hidden="true">'+[...p].map(l=>`<i style="--n:${n++}">${l}</i>`).join('')+'</span>').join(' ')}
function resumen(){$('tc').hidden=!hay;$('mt').textContent='Día '+E.dia+(E.cap>49?' · Mar libre':'')+(E.jefe==='yo'?'':' · Manda '+NOM[E.jefe])}
// La entrada: atardece, se enciende el faro, se ilumina el título y suben las tablas. Tocar la pantalla la adelanta.
const PASOS=[[.7,()=>cuerpo.add('nombre')],[2.7,()=>{cuerpo.add('luz');suena('prende');suena('titulo')}],[3.2,()=>{cuerpo.add('flota');oleaje(.5)}]]
function avanzar(){while(menu.pasos<PASOS.length&&menu.t>=PASOS[menu.pasos][0])PASOS[menu.pasos++][1]()}
function abrirMenu(t){modo='menu';menu.t=t;menu.pasos=0;menu.a=.35;cuerpo.remove('nombre','luz','hundir');resumen();$('menu').hidden=false;$('ver').hidden=false;$('hud').hidden=true;$('box').hidden=true
  mira.set(ESCENA.x+4,.8,ESCENA.z+8);zoom=t?12:4.6;panel=0;avanzar()}
// El menú usa las mismas piezas del juego: por un momento, el estado es el de la escena
function escenaMenu(dt){
  menu.t+=dt;menu.a-=dt*.07;avanzar();const {x,z}=ESCENA,t=menu.t,real=E,luz=suave((t-2.6)/.7),r=9.6,a=menu.a
  E={...real,cap:luz>0?8:6,pie:0,cazador:1,finales:0,tortuga:0,busca:null,bx:x+cos(a)*r+1,bz:z+sin(a)*r+1,bh:-a+PI/2,hora:.755+.14*suave((t-.6)/2.3)}
  const b=a*.7+2.6;caza.x=x+cos(b)*18;caza.z=z+sin(b)*18;caza.a=-b-PI/2
  const as=innerWidth/innerHeight,ap=as>1&&innerHeight<=560,cerca=t<1.5,aj=menu.ajustes
  try{faroG.position.set(x-.6,SUELO+6.2,z-.6);colocar(dt);cielo();ambiente(dt);capitan.visible=true;luces[1].position.set(x+1.4,5.5,z+1.8);luces[1].intensity=luz*.7;luces[1].distance=11;mar.uLz.value[NLZ-1].set(x-.6,SUELO+6.2,z-.6,luz)
  va.set(cerca?E.bx:x+(ap?1:1.6),aj?5:cerca?.8:2.2,cerca?E.bz:z+(ap?1:1.6))}finally{E=real} // pase lo que pase, el estado del menú no se cuela en la partida
  const k=1-Math.exp(-dt*(cerca?6:1.7)),zz=cerca?4.6:aj?7.5:ap?8.6:as<.8?16:11.5;mira.lerp(va,k);zoom+=(zz-zoom)*(1-Math.exp(-dt*1.5));panel+=((cerca||aj?0:ap?.12:as<.8?.05:.17)*zoom-panel)*k;menu.lado=(menu.lado||0)+((ap&&!cerca&&!aj?.26:0)-(menu.lado||0))*k;apuntar(as,menu.lado)
}
// ---------- Transición: la ola cubre todo, cambia la escena detrás y baja
const oleaje=(v=1)=>suena('tapa',null,null,v)
function salpicar(b){if(calm)return;const r=b.getBoundingClientRect();for(let i=0;i<16;i++){const g=document.createElement('span'),dx=(i/15-.5)*r.width*1.5;g.className='gota';g.style.left=r.left+r.width*(.1+.8*i/15)+'px';g.style.top=r.top+r.height*.6+'px';document.body.append(g);g.animate([{transform:'translate(0,0) scale(.4)'},{transform:`translate(${dx*.5}px,${-70-rnd(i)*80}px) scale(${.8+rnd(i+3)})`,offset:.45,easing:'cubic-bezier(.4,0,1,1)'},{transform:`translate(${dx}px,70px) scale(.3)`}],{duration:620+rnd(i+7)*260,easing:'cubic-bezier(0,.6,.6,1)'}).onfinish=()=>g.remove()}
  b.animate([{transform:'none'},{transform:'translateY(9px) scale(.95)'},{transform:'translateY(-7px) scale(1.04)'},{transform:'none'}],{duration:380,easing:'ease-out'})}
let ocupado=false
async function ola2(boton,cambio){if(ocupado)return;ocupado=true;sonido();parar();if(boton){salpicar(boton);suena('tabla');await espera(240)}oleaje();cuerpo.add('tapa');await espera(1230);cuerpo.remove('flota');cerrar();cambio();await espera(120);cuerpo.remove('tapa');await espera(650);ocupado=false}
function entrarAlJuego(){menu.ajustes=0;cuerpo.remove('hundir');$('menu').hidden=$('ver').hidden=true;faroG.position.set(112.4,SUELO+6.2,71.4);armarBarca();HIELOS.forEach(h=>{h.roto=E.cap>18?1:0;h.y=h.roto?-2.4:0});prenderHogueras();VECINOS.forEach(v=>v.puesto=0);cola.length=0;caza.puerto=E.cap>=26?1:0;caza.modo=0;caza.perd=0;caza.i=0;caza.frio=6;[caza.x,caza.z]=E.cap===7?[85,49]:E.cap>=9?[261.5,103.4]:[153.1,26.8];if(E.cap===7)caza.modo=1;modo='telon';hay=true;const p=pos();vigilar(0);mira.set(p.x,.8,p.z);zoom=E.pie?7:9.5;panel=0;}
async function jugar(boton,antes){let escena=null;await ola2(boton,()=>{antes?.();entrarAlJuego();if(E.cap===0&&!E.intro)escena=pelicula(COMIENZO)});const vista=await escena;if(modo!=='telon')return;$('hud').hidden=false;modo='juego';hud();guardar()
  // Lo que ya se dijo en la escena no se repite
  if(escena){E.intro=1;await charla([['Guardia','¡El gobernador ha muerto! ¡Cierren el puerto! ¡Busquen la capucha roja!'],[YO,'La capucha roja es la mía. Y yo no he hecho nada.'],[YO,'Hay una barca en el muelle. Si esquivo las antorchas, llego.']].slice(vista?2:0));sigue();aviso(matchMedia('(pointer:coarse)').matches?'Arrastra el dedo para moverte. No pises la luz de los guardias.':'Muévete con WASD. No pises la luz de los guardias.',7000)}else retomar()}
// La partida vieja se borra ya con la pantalla tapada, junto con su barco y su gente: a medias, una pisaba a la otra
function nuevaPartida(b){jugar(b,()=>{finBatalla();E=nuevo();muelleA=null;alerta=vel=gris=cara=0;tor.i=0;tor.salva=0})}

// ---------- El pergamino: pausa, ajustes y confirmaciones
let pagina=null,vuelve=null
const boton=(t,fn,c='')=>{const b=document.createElement('button');b.textContent=t;b.className=c;b.onclick=()=>{suena('boton');fn(b)};return b}
function hoja(p,titulo,...n){if(pagina!==p||p==='diario')suena('pagina');pagina=p;const h=document.createElement('h2');h.textContent=titulo;$('hoja').replaceChildren(h,...n);$('perg').setAttribute('aria-label',titulo);$('perg').classList.add('on');$('hoja').scrollTop=0;n.find(q=>q.tagName==='BUTTON')?.focus({preventScroll:true})}
function cerrar(){pagina=null;$('perg').classList.remove('on')}
const parrafo=t=>{const p=document.createElement('p');p.textContent=t;return p}
function pausa(){if(modo!=='juego'||ocupado)return;guardar();modo='pausa';parar();$('hud').hidden=true;hoja('pausa','Pausa',parrafo('Día '+E.dia+'. Tu partida se guarda sola.'),boton('Seguir',seguir,'go'),...(E.cap>1?[boton('Bolsa',verBolsa)]:[]),boton('Mapa',()=>abrirMapa(()=>{modo='juego';pausa()})),boton('Diario',()=>verDiario(()=>{modo='juego';pausa()})),boton('Ajustes',()=>verAjustes(()=>{modo='juego';pausa()})),boton('Menú principal',()=>ola2(null,()=>{finBatalla();caza.modo=0;alerta=0;abrirMenu(4)})))}
function seguir(){cerrar();$('hud').hidden=false;modo='juego';hud()}
const grabar=()=>{try{localStorage.setItem('manada-ajustes',JSON.stringify(AJ))}catch{}}
function deslizar(t,k){const l=document.createElement('label'),i=document.createElement('input');l.append(t,i);Object.assign(i,{type:'range',min:0,max:10,value:AJ[k]});i.oninput=()=>{AJ[k]=+i.value;volumen();grabar()};i.onchange=()=>suena('marca');return l}
function elegir(t,k,ops,fn){const f=document.createElement('fieldset'),l=document.createElement('legend');l.textContent=t;f.append(l);ops.forEach((o,i)=>{const b=boton(o,()=>{AJ[k]=i;[...f.querySelectorAll('button')].forEach((q,j)=>q.setAttribute('aria-pressed',i===j));grabar();fn()});b.setAttribute('aria-pressed',AJ[k]===i);f.append(b)});return f}
const girar=()=>App?.girar?.(AJ.giro),calidad=()=>{AJ.auto=0;grabar();probar(AJ.calidad>2);ponerCalidad(AJ.calidad)}
// Súper alto queda «a prueba» 15 segundos. Si el juego se cierra solo en ese rato, la próxima vez abre en Alto
let tPrueba=0;function probar(si){clearTimeout(tPrueba);try{if(!si)return localStorage.removeItem('manada-prueba');localStorage.setItem('manada-prueba','1');tPrueba=setTimeout(()=>probar(false),15e3)}catch{}}
addEventListener('pagehide',()=>{if(!ren.getContext().isContextLost())probar(false)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&!ren.getContext().isContextLost())probar(false)})
try{if(localStorage.getItem('manada-prueba')&&AJ.calidad>2){AJ.calidad=2;grabar()}probar(false)}catch{}
let textoBuscar='Buscar actualización'
function verAjustes(v){vuelve=v;const d=document.createElement('div');d.className='dos';d.append(deslizar('Música','musica'),deslizar('Efectos','efectos'));const n=[d],d2=d.cloneNode();n.push(d2)
  if(App?.girar)d2.append(elegir('Pantalla','giro',['Automática','Vertical','Horizontal'],girar));d2.append(elegir('Dificultad','dif',['Tranquila','Normal','Difícil'],()=>{}),elegir('Gráficos','calidad',NIVELES,calidad));if(App&&!App.girar)n.push(parrafo('Para jugar acostado, activa el giro automático de tu teléfono.'))
  if(App){const b=boton(textoBuscar,()=>{b.textContent=textoBuscar='Buscando…';App.buscar()});b.id='chk';d2.append(b)}n.push($('menu').hidden?boton('Acomodar botones',editarHud):boton('Ver la escena del comienzo',b=>ola2(b,()=>pelicula(COMIENZO,true))));if($('menu').hidden)n.push(boton('Cómo va tu aventura',()=>verRitmo(()=>verAjustes(v))));n.push(boton('Volver',()=>vuelve(),'go'));hoja('ajustes','Ajustes',...n)}
const alMenu=()=>{cerrar();menu.ajustes=0;cuerpo.remove('hundir');cuerpo.add('flota')}
async function hundir(b,fn){if(ocupado)return;ocupado=true;sonido();salpicar(b);suena('tabla');await espera(220);cuerpo.add('hundir');oleaje(.4);menu.ajustes=1;await espera(450);fn();ocupado=false}
$('play').onclick=e=>jugar(e.currentTarget);alTocar('pause',pausa);$('ajustes').onclick=e=>hundir(e.currentTarget,()=>verAjustes(alMenu))
$('fresh').onclick=e=>{const b=e.currentTarget;if(!hay)return nuevaPartida(b);hundir(b,()=>{vuelve=alMenu;hoja('nueva','Nueva partida',parrafo('Vas por el día '+E.dia+'. Si empiezas otra vez, esa historia se borra.'),boton('Conservar mi partida',alMenu,'go'),boton('Borrar y empezar',()=>nuevaPartida(null)))})}
$('cv').addEventListener('pointerdown',()=>{if(modo==='menu'&&menu.t<3.2){sonido();menu.t=3.2;avanzar()}});$('menu').addEventListener('pointerdown',()=>{if(modo==='menu'&&menu.t<3.2){sonido();menu.t=3.2;avanzar()}})
addEventListener('keydown',e=>{if(e.key==='Escape'&&pagina&&!ocupado&&!e.defaultPrevented){e.preventDefault();e.stopImmediatePropagation();atras()}},true)
function atras(){if(!pagina)return false;if(pagina==='pausa')seguir();else vuelve();return true}

// ---------- Actualizaciones. La app de Android llama aquí con {name,notas} si hay versión nueva, o null si no la hay.
const textoVer=s=>$('ver').textContent='Versión '+VERSION.name+(s?' · '+s:''),chk=t=>{textoBuscar=t;if($('chk'))$('chk').textContent=t};textoVer()
window.manadaUpdate=v=>{if(v){$('up').hidden=false;$('un').textContent='Hay una versión nueva: '+v.name;$('ub').textContent='Actualizar';$('ub').disabled=false;chk('Hay una nueva: '+v.name+'. Está en el menú principal')}else{chk('Tienes la última versión');textoBuscar='Buscar actualización'}}
window.manadaError=s=>{chk('Buscar actualización');$('ub').disabled=false;$('ub').textContent='Reintentar';textoVer(s);if(!$('up').hidden)$('un').textContent=s}
window.manadaAtras=()=>{if(ocupado)return true;if(cine?.fin){cine.fin(false);return true}if(editando()){dejarHud();return true}if(pagina)return atras();if(modo==='juego'){pausa();return true}if(modo!=='menu')return true;Son.dormir();return false}
$('ub').onclick=()=>{guardar();$('ub').disabled=true;$('ub').textContent='Descargando…';App.instalar()}
// Medir de nuevo cuesta: se hace una sola vez cuando la pantalla deja de moverse, y solo si de verdad cambió
let tMed=0;addEventListener('resize',()=>{clearTimeout(tMed);tMed=setTimeout(()=>{const k=innerWidth+'x'+innerHeight;if(medida_===k)return;medida_=k;parar();talla();dibujar()},90)});let medida_=innerWidth+'x'+innerHeight
// Al girar, algunos teléfonos avisan antes de tener la medida nueva: se vuelve a medir un momento después
addEventListener('orientationchange',()=>setTimeout(()=>dispatchEvent(new Event('resize')),350));addEventListener('pagehide',guardar)
document.addEventListener('visibilitychange',()=>{if(document.hidden){guardar();if(modo==='juego')pausa();Son.dormir()}else sonido()})
girar();armarBarca();ponerCalidad(AJ.calidad);abrirMenu(calm?4:0);if(App)sonido()
requestAnimationFrame(n=>{ant=n;cuadro(n);App?.listo();if(App)App.buscar()})
// La voz pesa: se carga cuando el menú ya se ve. Si falla, las escenas siguen con su texto
{const s=document.createElement('script');s.src='voces.js';document.body.append(s)}
