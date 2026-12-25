'use strict'
// La bolsa (inventario) y la pantalla de juego fija, que cada quien acomoda a su gusto
const DIBUJO={
  manada:'<circle cx="15" cy="15" r="7" fill="#f0b98a"/><circle cx="34" cy="16" r="6.500" fill="#a5673f"/><path d="M3 41c0-12 5-17 12-17s12 5 12 17z" fill="#e4572e"/><path d="M25 41c0-11 3-16 9-16s11 5 11 16z" fill="#2f8f8a"/><path d="M7 14c0-12 16-12 16 0-4-4-12-4-16 0z" fill="#e4572e"/>',
  comida:'<path d="M5 25c6-10 19-13 29-4l8-7c1 7 1 14 0 21l-8-7C24 37 11 35 5 25z" fill="#ff9d4a"/><path d="M5 25c7 4 19 6 29 2-10 10-23 8-29-2z" fill="#ffe1a8"/><path d="M20 17c4-5 9-5 12-2l-3 4z" fill="#e4572e"/><circle cx="13" cy="23" r="2.4" fill="#14213d"/>',
  agua:'<path d="M20 4h8v6h-8z" fill="#c07a45"/><path d="M18 10h12l2 6c5 3 7 8 7 13 0 9-6 15-15 15S9 38 9 29c0-5 2-10 7-13z" fill="#8a4b2f"/><path d="M12 28c4-3 8 3 12 0s8-3 12 0c1 8-4 13-12 13s-13-5-12-13z" fill="#58b9d6"/><path d="M15 21c-2 2-3 4-3 6" stroke="#fdf0d5" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>',
  madera:'<path d="M8 29l24-9 6 8-24 10z" fill="#a0623a"/><path d="M12 16l23-8 5 8-23 9z" fill="#c07a45"/><ellipse cx="11" cy="33.500" rx="5" ry="5.600" fill="#e8c48a"/><ellipse cx="11" cy="33.500" rx="2" ry="2.400" fill="#a0623a"/><ellipse cx="14.500" cy="20.500" rx="5" ry="5.600" fill="#f0d29c"/><ellipse cx="14.500" cy="20.500" rx="2" ry="2.400" fill="#c07a45"/>',
  oro:'<ellipse cx="20" cy="35" rx="13" ry="6" fill="#c98a24"/><ellipse cx="20" cy="31" rx="13" ry="6" fill="#ffc857"/><circle cx="31" cy="18" r="12" fill="#c98a24"/><circle cx="30" cy="17" r="12" fill="#ffc857"/><circle cx="30" cy="17" r="8" fill="none" stroke="#c98a24" stroke-width="2"/><path d="M30 12v10" stroke="#c98a24" stroke-width="3" stroke-linecap="round"/>',
  capucha:'<path d="M25 4c10 5 15 16 14 38H9C8 26 13 12 25 4z" fill="#e4572e"/><path d="M24 17c7 0 10 6 10 12s-4 10-10 10-10-4-10-10 3-12 10-12z" fill="#7a2415"/><path d="M25 4c-3 3-4 7-3 11" stroke="#ff8a5c" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
  mapa:'<path d="M6 11l12-4 12 4 12-4v30l-12 4-12-4-12 4z" fill="#eed6a4"/><path d="M18 7v30M30 11v30" stroke="#c9a566" stroke-width="1.500"/><path d="M11 32c4-8 9 0 13-7s6-3 9-8" stroke="#8a4b2f" stroke-width="2" stroke-dasharray="3 3" fill="none"/><path d="M32 13l6 6m0-6l-6 6" stroke="#c4411b" stroke-width="3" stroke-linecap="round"/>',
  barco:'<path d="M23 5h2.500v30H23z" fill="#8a4b2f"/><path d="M21 8C11 13 8 21 8 29h13zM28 10c7 5 10 11 11 19H28z" fill="#fdf0d5"/><path d="M12 22c3-1 6-1 9 0v4c-4-1-7-1-10 0z" fill="#e4572e"/><path d="M4 32h40c-2 7-6 11-12 11H16C10 43 6 39 4 32z" fill="#a0623a"/>',
  quilla:'<path d="M8 10h32l-8 14c-2 9-5 15-8 20-3-5-6-11-8-20z" fill="#8f9ab8"/><path d="M24 10h16l-8 14c-2 9-5 15-8 20z" fill="#59627c"/><circle cx="16" cy="15" r="1.800" fill="#27395c"/><circle cx="32" cy="15" r="1.800" fill="#dfe7f2"/>',
  hojas:'<path d="M9 8l22-3 4 32-22 3z" fill="#d9b878"/><path d="M14 9h23v32H14z" fill="#f9ebc8"/><path d="M18 16h15M18 22h15M18 28h11" stroke="#8a4b2f" stroke-width="2" stroke-linecap="round"/>',
  libro:'<path d="M7 9c6-2 12-1 17 3 5-4 11-5 17-3v29c-6-2-12-1-17 3-5-4-11-5-17-3z" fill="#7a2f3b"/><path d="M10 11c5-1 10 0 14 4v22c-4-3-9-4-14-3zM38 11c-5-1-10 0-14 4v22c4-3 9-4 14-3z" fill="#f9ebc8"/><path d="M14 18l6 2M14 24l6 2M34 18l-6 2M34 24l-6 2" stroke="#8a4b2f" stroke-width="1.800" stroke-linecap="round"/>',
  bolsa:'<path d="M17 13c0-10 14-10 14 0" stroke="#8a4b2f" stroke-width="3.500" fill="none"/><path d="M11 14h26c5 8 7 15 6 22-1 5-4 7-8 7H13c-4 0-7-2-8-7-1-7 1-14 6-22z" fill="#c07a45"/><path d="M9 17h30c-1 9-7 13-15 13S10 26 9 17z" fill="#a0623a"/><rect x="20" y="26" width="8" height="8" rx="2" fill="#ffc857"/>'}
const icono=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${DIBUJO[k]}</svg>`
for(const [id,k] of [['eat','comida'],['drink','agua'],['bolsa','bolsa'],['mapaB','mapa']])$(id).insertAdjacentHTML('afterbegin',icono(k))

// ---------- Bolsa: [dibujo, nombre, cuántos, qué es, acción, se puede, por qué no]
const junto=()=>E.pie&&hypot(E.x-E.bx,E.z-E.bz)<3.6
function guardado(){const l=[['comida','Comida',E.nc,(E.nc?(E.nc-E.ahu)+' fresca y '+E.ahu+' ahumada. ':'')+'La fresca se pasa; la ahumada dura siempre.'+(E.cebo?' Carnada: '+E.cebo+'.':''),'Comer',()=>comer(),E.nc&&E.comida<100,E.nc?'No tienes hambre.':'No te queda. Pesca o busca fruta en las islas.'],
  ['agua','Agua',E.na,'Cocos y agua de las fuentes. Quita la sed.','Beber',()=>beber(),E.na&&E.agua<100,E.na?'No tienes sed.':'No te queda. Busca cocos o una fuente.'],
  ['madera','Madera',E.nm,'Sirve para reparar, construir y encender fuego.','Reparar el barco',()=>reparar(),E.nm&&E.casco<100&&junto(),!E.nm?'No te queda. Busca troncos en las islas.':E.casco>=100?'Tu barco está entero.':'Para reparar, baja a tierra y ponte junto a tu barco.']]
  if(E.nivel>1){const q=proxima();if(q)l.push([q.d,'Lo que sigue',yaDa(q)?'✓':'',`${q.n}, nivel ${q.v+1}: ${min(q.p[1],E.nm)} de ${q.p[1]} maderas y ${min(q.p[0],E.oro)} de ${q.p[0]} monedas.`+(q.rara?' Falta: '+RARAS[q.i][0].toLowerCase()+'. '+RARAS[q.i][1]:yaDa(q)?' Ya alcanza: llévalo con Fermín.':''),'Otra mejora',()=>{const l=PARTES.map((_,i)=>i).filter(i=>parte(PARTES[i][0])<3);E.pin=1+l[(l.indexOf(q.i)+1)%l.length];suena('marca');guardar()},1])}
  if(manada().length>1)l.push(['manada','Tu Manada',malos().length||'',malos().length?malos().map(k=>NOM[k]+' '+MALES[E.mal[k]].es).join('. ')+'.':'Todos están bien.','Ver',verManada,1])
  if(E.cap>=9)l.push(['oro','Monedas',E.oro,'Se gastan en Bahía Tortuga. Los cofres traen más.'])
  l.push(['capucha','La capucha roja','',E.jefe==='yo'?'Es tuya. Quien la lleva, manda.':'La lleva '+NOM[E.jefe]+'. Quien la lleva, manda.'])
  const m=E.mapa+E.p2+E.p3+E.p4;if(m)l.push(['mapa','Mapa del Lobo',m+'/4',m<4?'Está roto. Te faltan '+(4-m)+(m<3?' pedazos.':' pedazo.'):'Está completo. Marca el camino al Refugio.'])
  if(E.nivel)l.push(['barco',E.nivel>1?'Goleta':'Barca con vela','',E.nivel>1?'Grande, rápida y con cañones. La hizo Fermín.':'Va más rápido, sobre todo con el viento a favor.'])
  if(E.quilla)l.push(['quilla','Quilla de hierro','','Rompe el hielo del norte.'])
  if(E.hojas&&!E.libro)l.push(['hojas','Hojas del libro',contar(E.hojas,4)+'/4','Son del Libro de los Borrados. Llévaselas a Nerea.','Leer',()=>hojear('Hojas del libro',misHojas()),1])
  if(E.pistas&&!E.caso)l.push(['hojas','Pistas',contar(E.pistas,4)+'/4','Alguien avisó dónde estaba el niño. Junta lo que dicen y lo que se ve.','Leer',()=>hojear('Pistas',PISTAS.map((t,i)=>['Pista '+(i+1),t]).filter((_,i)=>E.pistas>>i&1)),1])
  const nn=contar(E.notas,NOTAS.length);if(nn)l.push(['hojas','Notas',nn+'/'+NOTAS.length,'Papeles que encontraste en las casas.','Leer',()=>hojear('Notas',misNotas()),1])
  if(E.sopaT>0)l.push(['olla',RECETAS[E.sopa][0],mmss(E.sopaT),RECETAS[E.sopa][4]+'.'])
  if(E.cap>=3&&(E.sal||E.esp))l.push(['sal','Sal y especias',E.sal,'Sal: '+E.sal+'. Especias: '+E.esp+'. Una de sal conserva 4 de comida, sin fuego.','Salar comida',salar,E.sal&&E.nc>E.ahu,E.sal?'No tienes comida fresca.':'La sal se junta en la Cala de la Sal.'])
  if(E.reliq)l.push(['reliquia','Reliquias',contar(E.reliq,8)+'/8','Lo que otros enterraron. Brillan un poco en la arena.','Ver',()=>hojear('Reliquias',misReliq()),1])
  if(E.raras&&E.nivel>1||E.favor)l.push(['favor','Para Fermín',E.favor||'',(E.favor?'Te debe '+E.favor+(E.favor>1?' favores':' favor')+'. ':'')+RARAS.filter((_,i)=>E.raras>>i&1).map(q=>q[0]).join(', ')+(E.raras?'.':'')])
  if(E.fardo)l.push(['soborno',E.fardo>1?'Carga fina':'Fardo de contrabando','','Escóndelo en el arcón de una casa, en otra isla. Que no te lo encuentre una patrulla.'])
  if(E.corriente>0)l.push(['corriente','Corriente a favor',mmss(E.corriente),'Tu barco va más rápido.'])
  if(E.soborno>0)l.push(['farol','Guardias pagados',mmss(E.soborno),'Tardan el doble en reconocerte.'])
  if(E.seguro)l.push(['seguro','Seguro de Pepito','','La próxima caída o embargo no te cuesta nada.'])
  if(E.campanaN)l.push(['campana','Campana de niebla','','Contesta a las campanas del sur. Eso dice Pepito.'])
  if(E.cuerdas)l.push(['cuerda','Cuerdas gruesas','','Para el día que el mar se ponga de pie.'])
  if(E.libro)l.push(['libro','Libro de los Borrados','',E.libro===1?'Los nombres ya se leyeron en voz alta.':'Nerea lo escribe otra vez, con calma.'])
  return l}
let elegida='Comida'
function abrirBolsa(){if(modo!=='juego'||ocupado||E.cap<2)return;guardar();modo='pausa';parar();$('hud').hidden=true;verBolsa()}
function verBolsa(){vuelve=seguir;const l=guardado(),q=l.find(o=>o[1]===elegida)||l[0],g=document.createElement('div');g.className='ranuras'
  for(let i=0;i<max(12,Math.ceil(l.length/4)*4);i++){const o=l[i];if(!o){g.append(Object.assign(document.createElement('div'),{className:'ranura'}));continue}
    const b=boton('',()=>{elegida=o[1];verBolsa()},'ranura');b.innerHTML=icono(o[0])+(o[2]===''?'':'<b>'+o[2]+'</b>');b.setAttribute('aria-label',o[1]+(o[2]===''?'':': '+o[2]));b.setAttribute('aria-pressed',o===q);g.append(b)}
  const d=document.createElement('div');d.className='ficha';const n=parrafo(q[1]);n.className='firma';d.append(n,parrafo(q[3]+(q[4]&&!q[6]?' '+q[7]:'')))
  const u=[];if(q[4]){const b=boton(q[4],()=>{q[5]();if(pagina==='bolsa')verBolsa()},'go');b.disabled=!q[6];u.push(b)}
  const c=document.createElement('div');c.className='dos bolsa';if(q[0]==='comida'&&E.rincon&2&&!E.pie&&enForma('berta'))u.push(boton('Cocinar',verCocina));d.append(...u,boton('Cerrar',seguir));c.append(g,d);hoja('bolsa','Bolsa',c);g.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
alTocar('bolsa',abrirBolsa)
addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='i'||e.repeat||e.ctrlKey||e.metaKey)return;if(modo==='juego')abrirBolsa();else if(pagina==='bolsa')seguir()})

// ---------- Acomodar la pantalla. Se guarda aparte para vertical y acostado: [x, y del centro, de 0 a 1, y tamaño]
const PIEZAS=['goal','bars','pause','bolsa','eat','drink','zoom','mapaB','stick','act','vela','salto','agacha'],LUGAR={v:{},h:{}}
try{const d=JSON.parse(localStorage.getItem('manada-hud'));for(const o of['v','h'])for(const k of PIEZAS){const q=d?.[o]?.[k];if(Array.isArray(q)&&q.length===3&&q.every(Number.isFinite))LUGAR[o][k]=[clamp(q[0],.03,.97),clamp(q[1],.03,.97),clamp(q[2],.7,1.6)]}}catch{}
const lado=()=>innerWidth>innerHeight?'h':'v'
function acomodar(){for(const k of PIEZAS){const q=LUGAR[lado()][k],e=$(k);e.classList.toggle('mio',!!q);e.style.transform=q?`translate(${q[0]*innerWidth}px,${q[1]*innerHeight}px) translate(-50%,-50%) scale(${q[2]})`:''}}
let sel=null,arr=null
function marcar(k){sel=k;PIEZAS.forEach(q=>$(q).classList.toggle('sel',q===k));$('mas').disabled=$('menos').disabled=!k}
// Coloca una pieza sin que ninguna parte salga de la pantalla
function poner(k,x,y,s){const e=$(k);s=min(s,innerWidth/e.offsetWidth,innerHeight/e.offsetHeight);const w=min(.5,e.offsetWidth*s/2/innerWidth),h=min(.5,e.offsetHeight*s/2/innerHeight);LUGAR[lado()][k]=[clamp(x,w,1-w),clamp(y,h,1-h),s];acomodar()}
const donde_=k=>{const r=$(k).getBoundingClientRect();return[(r.left+r.width/2)/innerWidth,(r.top+r.height/2)/innerHeight,LUGAR[lado()][k]?.[2]||1]}
function editarHud(){cerrar();$('hud').hidden=false;cuerpo.add('editar');$('editor').hidden=false;$('toast').hidden=true;hud();accionTexto('Acción');marcar(null)}
function dejarHud(){cuerpo.remove('editar');$('editor').hidden=true;arr=null;marcar(null);acc=null;accionTexto('');try{localStorage.setItem('manada-hud',JSON.stringify(LUGAR))}catch{}seguir()}
const talla_=d=>{if(!sel)return;const [x,y,s]=donde_(sel);poner(sel,x,y,clamp(round((s+d)*10)/10,.7,1.6))}
$('mas').onclick=()=>talla_(.1);$('menos').onclick=()=>talla_(-.1);$('listo').onclick=dejarHud;$('igual').onclick=()=>{LUGAR[lado()]={};acomodar();marcar(null)}
const editando=()=>!$('editor').hidden
$('hud').addEventListener('pointerdown',e=>{if(!editando()||e.target.closest('#editor'))return;e.preventDefault();e.stopPropagation();const k=PIEZAS.find(k=>$(k).contains(e.target));marcar(k||null);if(!k||arr)return;const [x,y,s]=donde_(k);arr={id:e.pointerId,k,s,x:x-e.clientX/innerWidth,y:y-e.clientY/innerHeight};try{$('hud').setPointerCapture(e.pointerId)}catch{}},true)
$('hud').addEventListener('pointermove',e=>{if(arr&&e.pointerId===arr.id)poner(arr.k,arr.x+e.clientX/innerWidth,arr.y+e.clientY/innerHeight,arr.s)})
for(const t of['pointerup','pointercancel'])$('hud').addEventListener(t,e=>{if(arr&&e.pointerId===arr.id)arr=null})
$('hud').addEventListener('click',e=>{if(editando()&&!e.target.closest('#editor')){e.preventDefault();e.stopPropagation()}},true)
addEventListener('resize',()=>{arr=null;acomodar();if(editando())marcar(null)});acomodar()
