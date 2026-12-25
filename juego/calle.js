'use strict'
// La calle tiene ojos: vecinos que salen de sus casas, comentan al pasar, y si ven la capucha roja corren a avisar. Los avisos suben de 1 a 6

// ---------- Las seis alertas. De la 1 a la 5 son avisos; en la 6 van por ti
let rumor=0,tBaja=0,tSube=0
const AVISOS=['',['¿Una capucha roja? No puede ser.','Eh, tú. No te acerques.'],['¡Yo vi a ese! ¡El de la capucha roja!','Quítate esa capucha. Despacio.'],['¡Ojo todos! ¡Anda por aquí!','Ya van tres veces que te veo.'],['¡Avisen en la torre! ¡Está en la calle!','¡Cierren las esquinas!'],['¡Última vez! ¡Quédate ahí!','¡Una más y te llevamos!']]
// Quien avisa dice lo suyo; devuelve si ya es la sexta
function sube(){if(tSube>0)return false;tSube=.9;tBaja=0;rumor=min(6,rumor+1);suena('alerta');return true}
function subeAlerta(r){sumaF('c',5);if(!sube()){r.ve=.9;return}if(rumor>=6)return alarma(r);r.ve=0;r.fre=.7;globo(r.o,uno_(AVISOS[rumor]),'Guardia')}
function verAlerta(peor,dt){const e=$('eye'),fuga=RONDAS.some(r=>r.m===2),ojos=RONDAS.some(r=>r.o.visible);if(modo==='juego'){tSube-=dt
    // Si nadie te busca, la gente se olvida poco a poco. Lejos de los guardias, enseguida
    if(rumor&&!fuga&&(!ojos||!RONDAS.some(r=>r.m===1)&&!VISITAS.some(v=>v.vio))){if((tBaja+=dt)>(ojos?17:2.5)){tBaja=0;rumor--}}else if(ojos)tBaja=0}
  const oc=alerta<.04&&!rumor||modo!=='juego'||!ojos&&lan<.04;if(e.hidden!==oc)e.hidden=oc;if(oc)return;const t=lan>.04?'¡Te están viendo!':fuga?'¡Corre!':rumor?'Alerta '+rumor+' de 6':'¡Te están viendo!'
  if(e.firstChild.data!==t)e.firstChild.data=t;e.classList.toggle('seis',lan<=.04);const i=e.lastChild.firstChild,k=lan>.04?lan:fuga?1:min(1,(rumor+peor)/6);i.style.transform=`scaleX(${k})`;i.style.background=lan>.04||k>.8?'':k>.45?'#ff8a35':'#ffc857'}

// ---------- Vecinos que salen de casa
const VISITAS=[],ELENCO=[{c:'#6fb3a8',s:.72,k:1,lg:1,hc:'#4b2a22'},{c:'#d9a066',s:.77,k:2,h:'band',hc:'#2f7f86'},{c:'#a45a63',s:.7,k:0,m:1,lg:1,hc:'#dfe7f2'},{c:'#7f8fb8',s:.76,k:3,b:'#4b2a22',hc:'#4b2a22'},{c:'#e8a13a',s:.52,k:1,hc:'#a0412d'}].map((o,i)=>({o,g:null,i}))
const PASAN=['Buen día.','Voy por pan antes de que se acabe.','¿Oíste la campana anoche?','Bonita capucha. Da calor de verla.','Con permiso, que se me enfría la sopa.','Hoy huele a tormenta.','Dicen que vieron al de la capucha roja. ¡Ah! Eres tú.','Si ves a mi gato, dile que vuelva.','Cuidado con el escalón, siempre muerde.'],RUMOR=['Dicen que anda suelto uno de capucha roja.','Con tanto guardia no se puede ni dormir.','Yo no abro la puerta a nadie, oye.','¿Será verdad lo del gobernador?'],VEN=['¡Ay! ¡Yo vi al de la capucha roja!','¡Es la capucha roja! ¡Guardias!','¡Aquí! ¡Aquí está!','¡Mamá mía, el de la capucha!'],CUENTAN=['¡Por allá, señor! ¡Lo vi clarito!','¡La capucha roja! ¡Por esa calle!','¡Corra, que se le va!'],OIDO=['¿Dónde? ¡Muéstrame!','Quédate en tu casa. Yo voy.','Otra vez ese…']
// Las frases van por turno, para no repetir la misma seguida
const turno=l=>l[l.n=((l.n??floor(Math.random()*l.length))+1)%l.length]
const buscado=()=>E.cap===0||E.cap===25,nomC=v=>v.q.o.s<.6?'Niño':'Vecino '+v.q.i%4
let tVis=5,nVis=0
// La puerta que se abre es una hoja aparte, puesta delante de la pintada en la casa
function hojaDe(q){const [x,y,z,a,,,w,H,c]=q,g=new T.Group(),h=new T.Group(),e=w/.8,b=new Build(),l=new Build();g.position.set(x,y,z);g.rotation.y=a;b.liso=l.liso=1;b.box('#21141c',0,0,.09*e,w*.98,H,.05).box('#3b2430',0,0,.118*e,w*.98,.05,.01);for(const s of[-1,1])l.box(tono2(c,1+s*.09),w*(.5+s*.24),0,0,w*.47,H*.98,.05);for(const s of[-1,1])for(const v of[.2,.72])l.box('#3a3038',w*.5,H*v,s*.03,w*.9,.035,.012);for(const s of[-1,1])l.add(SP(6),'#ffc857',w*.86,H*.48,s*.05,.032)
  b.done(g);l.done(h);h.position.set(-w/2,0,.15*e);g.add(h);scene.add(g);return{q,g,h,k:0}}
function quitaHoja(v){if(!v.p)return;scene.remove(v.p.g);v.p.g.traverse(o=>o.geometry?.dispose());v.p=null}
const umbral=(q,l)=>[q[0]+sin(q[3])*l,q[2]+cos(q[3])*l]
// Una puerta que da a la calle y que nadie esté usando
const buena=q=>q[6]&&q[5]!=='iglesia'&&pisable(...umbral(q,.95))&&!VISITAS.some(v=>v.p?.q===q||v.casa===q)
function fin_(v){quitaHoja(v);v.g.visible=false;v.q.uso=0;VISITAS.splice(VISITAS.indexOf(v),1)}
function sale(p){const q=ELENCO.filter(q=>!q.uso)[0];if(!q)return;if(!q.g)q.g=muneco(q.o);q.uso=1;ELENCO.push(ELENCO.splice(ELENCO.indexOf(q),1)[0]);const g=q.g;[g.position.x,g.position.z]=umbral(p,.1);g.position.y=SUELO;g.rotation.y=p[3];g.visible=false;const v={q,g,p:hojaDe(p),casa:p,f:'abre',t:0,n:nVis++};suena('crujido',p[0],p[2],.8);VISITAS.push(v);return v}
// Camina hasta un punto; dice si llegó. Si te le atraviesas mucho rato, da la vuelta
function anda_(v,x,z,vel,dt){const g=v.g,p=g.position;if(!v.r||hypot(v.r.x-x,v.r.z-z)>1.6&&reloj-v.r.t>.8)v.r={x,z,t:reloj,i:1,l:libre(p.x,p.z,x,z)?[[p.x,p.z],[x,z]]:sendero(p.x,p.z,x,z,3500)}
  const t=v.r.l[v.r.i];if(!t){v.r=null;return true}if(gentioDe(g,t,dt)){v.tapa=(v.tapa||0)+dt;andar(g,0,dt,'');if(v.tapa>2.5){v.tapa=0;v.r=null;return true}return false}v.tapa=0;if(llegar(g,t[0],t[1],vel,dt))v.r.i++;andar(g,vel,dt,'');return false}
const mirame=(g,x,z,dt)=>{g.rotation.y+=wrap(atan2(x-g.position.x,z-g.position.z)-g.rotation.y,PI*2)*min(1,dt*7)}
function callejeo(dt){
  const on=(modo==='juego'||modo==='pesca')&&!cine&&!bat.on&&!E.dentro&&![7,12,14,19,21,22,26,38].includes(E.cap)
  if(!on){if(modo!=='habla'&&modo!=='pausa')while(VISITAS.length)fin_(VISITAS[0]);else for(const v of VISITAS)andar(v.g,0,dt,'');return}if(!dt)return
  if((tVis-=dt)<0){tVis=7+Math.random()*7;const p=pos();if(VISITAS.length<2&&PUERTAS.length&&(buscado()||E.cap<2||noche(E.hora)<.9)){const l=PUERTAS.filter(q=>{const d=hypot(q[0]-p.x,q[2]-p.z);return d>3.2&&d<14&&sin(q[3])+cos(q[3])>-.2&&buena(q)});if(l.length)sale(uno_(l))}else if(!VISITAS.length)tVis=2}
  for(const v of [...VISITAS]){const {g}=v,p=g.position,d=hypot(E.x-p.x,E.z-p.z);if(hypot(p.x-mira.x,p.z-mira.z)>32){fin_(v);continue}v.t+=dt;const paso_=f=>{v.f=f;v.t=0;v.r=null}
    if(v.p){const abre=v.f==='abre'||v.f==='sale'||v.f==='entra',q=v.p;q.k=clamp(q.k+(abre?dt*1.9:-dt*1.7),0,1);q.h.rotation.y=-suave(q.k)*1.95;if(q.k<=0&&!["abre","cierra","fin"].includes(v.f)&&!abre)quitaHoja(v)}
    // Sale: abre, da dos pasos, se vuelve y cierra
    if(v.f==='abre'){if(v.p.k>.55)paso_('sale')}
    else if(v.f==='sale'){g.visible=true;const [x,z]=umbral(v.casa,.95);if(llegar(g,x,z,1.05,dt))paso_('cierra');andar(g,1.05,dt,'')}
    else if(v.f==='cierra'){mirame(g,v.casa[0],v.casa[2],dt);andar(g,0,dt,v.p?.k>.02?'cierra':'');if(v.p&&v.p.k<=0&&v.t>.5){suena('tronco',p.x,p.z,.4);quitaHoja(v)}if(!v.p&&v.t>1){if(v.vuelve)fin_(v);else{paso_('pasea');v.va=null}}}
    // Pasea: pasa a tu lado y sigue a otra casa
    else if(v.f==='pasea'){if(!v.va){const c=E.pie&&d<17?[1.15,1.9].flatMap(r=>[0,1,2,3,4,5].map(i=>[E.x+sin(i*1.05+v.n)*r,E.z+cos(i*1.05+v.n)*r])).filter(q=>pisable(...q)).sort((a,b)=>hypot(a[0]-p.x,a[1]-p.z)-hypot(b[0]-p.x,b[1]-p.z))[0]:null,o=PUERTAS.filter(q=>buena(q)&&hypot(q[0]-p.x,q[2]-p.z)>4&&hypot(q[0]-p.x,q[2]-p.z)<17);v.va=[...(c&&!v.cerca?[c]:[]),null];v.cerca=1;v.casa=o.length?uno_(o):v.casa}
      const t=v.va[0]||umbral(v.casa,.95);if(anda_(v,...t,g.scale.x&&v.q.o.s<.6?2.1:1.3,dt)&&v.va.shift()===null){paso_('llega');continue}
      if(!v.dijo&&E.pie&&d<2.7&&!(buscado()&&!nada&&seVe(p.x,p.z,E.x,E.z)&&!agachado)){v.dijo=1;globo(g,turno(buscado()||E.cap===1?RUMOR:dichosF()||PASAN),nomC(v));if(!buscado())paso_('charla')}}
    else if(v.f==='charla'){mirame(g,E.x,E.z,dt);andar(g,0,dt,v.t<1?'saluda':v.t<2.8?'habla':'');if(v.t>3)paso_('pasea')}
    // Vio la capucha: se asusta, corre al guardia más cercano y le cuenta
    else if(v.f==='susto'){mirame(g,E.x,E.z,dt);andar(g,0,dt,v.t<.75?'susto':'señala');if(v.t>1.7){v.gua=RONDAS.filter(r=>r.o.visible&&!r.tor&&r.m!==2&&hypot(r.x-p.x,r.z-p.z)<24).sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z))[0];paso_(v.gua?'avisa':'huye')}}
    else if(v.f==='avisa'){const r=v.gua;if(r.m===2||!r.o.visible||v.t>14){paso_('huye');continue}if(hypot(r.x-p.x,r.z-p.z)<1.7){globo(g,turno(CUENTAN),nomC(v));r.oye=1;paso_('cuenta')}else anda_(v,r.x,r.z,3,dt)}
    else if(v.f==='cuenta'){const r=v.gua;mirame(g,r.x,r.z,dt);andar(g,0,dt,v.t<1.5?'señala':'habla');if(v.t>1.4&&r.oye){r.oye=0;if(r.m===0||r.m===3){r.m=1;r.ruta=null;r.esp2=2.2;r.ult=v.vio;globo(r.o,turno(OIDO),'Guardia')}}if(v.t>2.6)paso_('huye')}
    else if(v.f==='huye'){if(anda_(v,...umbral(v.casa,.95),2.5,dt)){v.vio=null;paso_('llega')}}
    // Llega a casa: abre, entra y cierra por dentro
    else if(v.f==='llega'){v.vuelve=1;mirame(g,v.casa[0],v.casa[2],dt);andar(g,0,dt,'cierra');if(v.t>.45){v.p=hojaDe(v.casa);suena('crujido',p.x,p.z,.8);paso_('entra')}}
    else if(v.f==='entra'){if(v.p.k>.55){const [x,z]=umbral(v.casa,-.05);if(llegar(g,x,z,1.05,dt)){g.visible=false;paso_('fin')}andar(g,1.05,dt,'')}else andar(g,0,dt,'cierra')}
    else if(v.f==='fin'&&v.p.k<=0){suena('tronco',v.casa[0],v.casa[2],.4);fin_(v);continue}
    if(buscado()&&!v.tuto&&E.pie&&!nada&&!v.vio&&g.visible&&(v.f==='pasea'||v.f==='cierra'&&!v.vuelve)&&rumor<6&&!RONDAS.some(r=>r.m===2)&&d<(agachado?2.6:6.5)&&(d<1.2||abs(wrap(atan2(E.x-p.x,E.z-p.z)-g.rotation.y,PI*2))<1.05)&&seVe(p.x,p.z,E.x,E.z)&&tSube<=0){v.vio=[E.x,E.z];globo(g,turno(VEN),nomC(v));sube();if(rumor>=6){const r=RONDAS.filter(r=>r.o.visible).sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z))[0];if(r)alarma(r)}paso_('susto')}}
}

// ---------- Aprender mirando: una señal sobre cada guardia, el mundo que se apaga al agacharte, y un vecino que mete la pata
const SENAS=[];let tuto=null,tTu=0
// 0 a 4: la pregunta se va llenando; 5: ya te vio
const senaT=i=>SENAS[i]||=lienzo(96,(g,n)=>{const c=i===5?'#ff5a36':i>2?'#ff9d3c':'#ffc857',t=i===5?'!':'?';g.font=`400 ${n*.86}px Pirata,serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=n*.12;g.strokeStyle='#14101ecc';g.strokeText(t,n/2,n*.54);g.fillStyle='#fdf0d5';g.fillText(t,n/2,n*.54);g.save();g.beginPath();g.rect(0,n*(1-(i===5?1:.16+i*.18)),n,n);g.clip();g.fillStyle=c;g.fillText(t,n/2,n*.54);g.restore()})
function senas(){for(const r of RONDAS){const on=r.o.visible&&(modo==='juego'||modo==='habla')&&(r.m===2||r.m===1||r.ve>.03),i=r.m===2?5:min(4,floor(r.ve*5));if(!on){if(r.s)r.s.visible=false;continue}if(!r.s){r.s=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false}));r.s.renderOrder=9;scene.add(r.s)}if(r.si!==i){r.si=i;r.s.material.map=senaT(i);r.s.material.needsUpdate=true;r.sk=1}r.sk=max(0,(r.sk||0)-.06);r.s.visible=true;r.s.scale.setScalar(.62+r.sk*.22);r.s.position.set(r.x,SUELO+2.02+sin(reloj*3)*.03,r.z)}}
// Faroles que apagas: cerca de ellos te ven menos. Un rato después alguien vuelve a encenderlos
const apagados=[],tapas=Array.from({length:12},()=>{const o=mk(b=>b.add(SP(8),'#2b2230',0,0,0,.2,.25,.2));o.visible=false;return o}),penumbra=(x,z)=>apagados.some(q=>hypot(q.x-x,q.z-z)<4.6)
const soplar=()=>{const f=FAROLES.filter(f=>f[3]!==0&&hypot(f[0]-E.x,f[2]-E.z)<2.2).sort((a,b)=>hypot(a[0]-E.x,a[2]-E.z)-hypot(b[0]-E.x,b[2]-E.z))[0];if(!f)return;if(apagados.length>3)prender_(0);f[3]=0;apagados.push({f,x:f[0],z:f[2],t:75});suena('tapa');alArmar();if(!E.sopla){E.sopla=1;aviso('A oscuras te ven de más cerca. En un rato lo vuelven a encender.')}}
const prender_=i=>{const [q]=apagados.splice(i,1);q.f.length=3;alArmar()}
function buscarSigilo(c){if(!buscado()||noche(E.hora)<.4)return;for(const f of FAROLES)if(f[3]!==0&&f[0]<14&&f[1]>1.9&&hypot(f[0]-E.x,f[2]-E.z)<1.5)c.push({d:2.4,x:f[0],z:f[2],t:'Apagar el farol',fn:soplar})}
function pasoSigilo(dt){for(let i=apagados.length;i--;)if((apagados[i].t-=dt)<0||!buscado())prender_(i);if(E.tuto||E.cap||E.dentro)return tuto=null
  if(!tuto){if(!E.pie||nada||rumor||hypot(E.x-INICIO[0],E.z-INICIO[1])>16||(tTu+=dt)<3.5||RONDAS.some(r=>r.m)||VISITAS.length>3)return;const q=PUERTAS.filter(q=>{const d=hypot(q[0]-E.x,q[2]-E.z);return d>2&&d<9&&buena(q)&&seVe(...umbral(q,.95),E.x,E.z)}).sort((a,b)=>hypot(a[0]-E.x,a[2]-E.z)-hypot(b[0]-E.x,b[2]-E.z))[0];if(q)tuto=sale(q)||null;if(tuto){tuto.tuto=1;tuto.n0=0}return}
  const v=tuto,g=v.g;if(!VISITAS.includes(v)){E.tuto=1;return}if(v.f==='pasea'){v.f='tuto';v.t=0;globo(g,'¡Ay! ¡La capucha roja!',nomC(v));suena('alerta');const r=RONDAS.filter(r=>r.o.visible&&!r.tor).sort((a,b)=>hypot(a.x-E.x,a.z-E.z)-hypot(b.x-E.x,b.z-E.z))[0];if(r){r.m=1;r.ve=max(r.ve,.12);r.ruta=null;r.esp2=2.6;r.ult=[g.position.x,g.position.z];setTimeout(()=>{if(modo==='juego')globo(r.o,'¿Quién gritó?','Guardia')},900)}}
  if(v.f!=='tuto')return;mirame(g,E.x,E.z,dt);andar(g,0,dt,v.t<1.4?'susto':'habla');if(!v.n0&&v.t>2.4){v.n0=1;globo(g,'Perdón, se me salió. ¡Agáchate, que ahí viene!',nomC(v),4200)}
  if(v.n0===1&&(agachado&&v.t>3.4||v.t>13)){v.n0=2;v.t=0;globo(g,agachado?'Eso. Agachado casi no te ven. Y si un farol te delata, apágalo.':'Bueno… yo te avisé. ¡Corre!',nomC(v),5200)}if(v.n0===2&&v.t>4.6){v.n0=3;v.t=0;if(!E.preso){E.preso=1;hud();globo(g,'Al farolero lo enjaularon por apagarte las luces. Está pasando la fuente.',nomC(v),5200)}}if(v.n0===3&&v.t>5){E.tuto=1;tuto=null;v.vio=null;v.f='huye';v.t=0;v.r=null;guardar()}}
function verSigilo(){senas();tapas.forEach((o,i)=>{const q=apagados[i];o.visible=!!q;if(q)o.position.set(q.x,q.f[1]+.32,q.z)});$('agacha').classList.toggle('late',!!tuto&&tuto.n0===1&&!agachado)}
