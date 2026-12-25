'use strict'
// Lo que se encuentra por explorar (reliquias), la sal de la cala y la carga que vale mucho y se paga caro.
const RELIQ=[[64.4,17.6,'Diario de la Loba, primera hoja','«Hoy le cosí una capucha. Le queda enorme. Dice que así caben los dos: quien es, y quien va a ser».'],
  [113.2,78,'Moneda antigua','De un lado, un pez. Del otro no hay ninguna cara: en ese tiempo nadie mandaba.'],
  [199.6,168.4,'Brújula de Alma','No señala el norte. Señala lo que alguien enterró. Ahora tu mapa marca las reliquias que faltan.'],
  [279.7,131.3,'Medio mapa de corrientes','La mitad de un camino que no está en ninguna carta. Le falta la otra.'],
  [179.2,103.1,'Moneda antigua','Tiene un diente marcado. Alguien no se fiaba.'],
  [184.4,-180.3,'Diario de la Loba, última hoja','«Si vuelvo por mi lobezno, llegan ellos. Si no vuelvo, vive. Que me odie, pero que respire».'],
  [56,293.4,'Medio mapa de corrientes','El borde está quemado. Encaja, o casi, con una mitad vieja.'],
  [325.4,209.5,'Moneda antigua','Estaba debajo de la silla número treinta. Nadie la había movido nunca.']]
const RUTA_S=1<<3|1<<6,DIARIOS=1<<0|1<<5,MONEDAS=[1,4,7],tieneR=m=>(E.reliq&m)===m
const reliqG=RELIQ.map(([x,z],i)=>{const o=mk(b=>{b.liso=1;b.add(SP(12),z<-60?'#dfeaf5':z>270&&x<120?'#6f544c':'#d9b878',0,.02,0,.62,.17,.5);for(const s of[-1,1])b.add(CY(1,1,7),'#a0623a',0,.2,0,.045,.72,.045,PI/2+s*.12,s*.78,0);b.add(SP(8),'#c9a03a',.36,.1,.3,.11,.06,.09)});o.position.set(x,SUELO,z);o.visible=false;return o})
const hayR=i=>E.cap>=9&&!(E.reliq>>i&1)
function excavar(i){tino(40,ok=>{const [x,z,n,t]=RELIQ[i];suena(ok?'cofre':'tronco');for(let k=0;k<8;k++)chispa(x+Math.random()-.5,SUELO+.2,z+Math.random()-.5,Math.random()*2-1,2,Math.random()*2-1,.5,.12,'#d9b878',8,1);if(!ok)return aviso('Diste con una raíz. Prueba otra vez.')
  E.reliq|=1<<i;practica('tu',2);bien();const c=contar(E.reliq,8);let g='Reliquias: '+c+' de 8.';if(tieneR(RUTA_S)&&RUTA_S>>i&1)g='Las dos mitades encajan: ruta secreta. Cada vez que zarpes, una corriente te empuja un rato.';else if(tieneR(DIARIOS)&&DIARIOS>>i&1){E.favor++;g='Tienes el diario completo. Fermín lo leyó y no quiso cobrar: 1 favor para el taller.'}else if(MONEDAS.includes(i))g+=' A Cosme le brillan los ojos con estas.';guardar();papelito('nota',n,[t,g])})}
const CAVAR=RELIQ.map((_,i)=>Object.assign(()=>excavar(i),{va:1})),misReliq=()=>RELIQ.filter((_,i)=>E.reliq>>i&1).map(([,,n,t])=>[n,t])
const SALINA=[47.7,83.3],salG=mk(b=>{b.liso=1;b.add(CY(0,1,14),'#f4f7fa',0,.2,0,.55,.42,.55).add(CY(0,1,12),'#e3eaf0',.55,.12,.25,.32,.26,.32).add(CY(1,1,6),'#8a4b2f',-.35,.42,.1,.03,1,.03,.25,0,.4)});salG.position.set(SALINA[0],SUELO,SALINA[1])
function juntarSal(){E.sal+=2;E.salD=E.dia;suena('hojas');bien();aviso('+2 de sal. Con ella la comida se conserva sin fuego.');hud();guardar()}
function buscarTesoros(add){RELIQ.forEach(([x,z],i)=>{if(hayR(i)&&abs(x-E.x)<3)add(x,z,1.9,'Excavar',CAVAR[i])});if(E.cap>=3&&E.salD!==E.dia)add(...SALINA,1.9,'Juntar sal',juntarSal)}
function verTesoros(dt){RELIQ.forEach(([x,z],i)=>{const v=reliqG[i].visible=hayR(i)&&hypot(x-mira.x,z-mira.z)<30;if(v&&dt&&Math.random()<dt*1.6)chispa(x+Math.random()-.5,SUELO+.3,z+Math.random()-.5,0,.8,0,.9,.1,'#ffe9a8',0,1)});salG.visible=E.cap>=2&&E.salD!==E.dia&&hypot(SALINA[0]-mira.x,SALINA[1]-mira.z)<40}
function salar(){const n=min(4,E.nc-E.ahu);if(n<1||!E.sal)return;E.sal--;E.ahu+=n;practica('berta');suena('hojas');hud();guardar()}
// Cosme colecciona cosas feas, y paga por ellas
async function venderMoneda(){const i=MONEDAS.find(i=>E.reliq>>i&1&&!(E.vendida>>i&1));if(i===undefined)return;if(!await di('Cosme','¿Eso es una moneda sin cara? Es horrible. Te doy 20.',['Trato hecho','Me la quedo'])){E.vendida|=1<<i;E.oro+=20;suena('monedas');if(MONEDAS.every(i=>E.vendida>>i&1)){E.favor++;await di('Cosme','Con esta tengo las tres. Le diré a Fermín que te debe una. A mí me debe siete.')}hud();guardar()}}

// ---------- Contrabando: el fardo de siempre, o la carga fina, que todos buscan
function elegirFardo(){guardar();modo='pausa';parar();$('hud').hidden=true;vuelve=seguir;const d=document.createElement('div');d.className='dos';for(const [t,s,k] of[['El fardo','Paga 18 monedas. Si una patrulla lo encuentra, se lo queda.',1],['La carga fina','Paga 45 monedas. La buscan en cada barco: te van a revisar.',2]]){const q=document.createElement('div');q.append(boton(t,()=>tomarFardo(k),'go'),parrafo(s));d.append(q)}hoja('fardo','«No preguntes qué es»',parrafo('Se esconde en el arcón de una casa, en otra isla. Alguien pasará.'),d,boton('Dejarlo',seguir))}
async function inspeccion(){const n=parte('bodega'),q=ev;vel=avance=0;const o=[...(n?[['Esconderla en el doble fondo',1]]:[]),['Tirarla al mar',2],...(E.oro>=15?[['«Se me cayeron 15 monedas»',3]]:[]),['Abrir la bodega',4]],r=o[await di('Guardia','¡Alto! Revisión. ¿Qué llevan ahí abajo?',o.map(q=>q[0]))][1];sigue()
  if(r===4||r===1&&rnd(E.dia*7.3+E.oro+E.nc)>.35+n*.2){if(r===1)aviso('Golpearon la tabla y sonó hueco.');return embargo(1)}
  if(r===2){E.fardo=0;salpica(E.bx-2,E.bz+2,18,1.2);suena('salpica');aviso('La carga se hunde. No encuentran nada, salvo caras inocentes.')}else if(r===3){E.oro-=15;suena('monedas');aviso('El guardia recoge las monedas y pierde la vista un momento.')}else{practica('tu');aviso('Tocan, miran, no encuentran. El doble fondo aguanta.')}
  if(ev===q)finSuceso();caza.frio=max(caza.frio,30);hud();guardar()}
