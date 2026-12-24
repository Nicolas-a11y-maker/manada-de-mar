'use strict'
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,App=window.ManadaAndroid
// ---------- Estado. cap: 0 puerto, 1 bahía, 2 amanecer, 3 comida para Berta, 4 vela, 5 ir al faro, 6 encenderlo, 7 huida, 8 fin del acto
const KEY='manada-1',CLAVES=['cap','x','z','bx','bz','bh','pie','vida','comida','agua','casco','nc','na','nm','nivel','hora','dia','nilo','berta','tomas','cazador','pescados','mapa']
const nuevo=()=>({cap:0,x:INICIO[0],z:INICIO[1],bx:17.6,bz:6.3,bh:0,pie:1,vida:100,comida:80,agua:75,casco:100,nc:0,na:0,nm:0,nivel:0,hora:.05,dia:1,nilo:0,berta:0,tomas:0,cazador:0,pescados:0,mapa:0,oro:0,p2:0,p3:0,p4:0,vera:0,simon:0,cosme:0,fiebre:0,toque:0,redes:0,tortuga:0,rescate:0,fin:0,finales:0,tomadas:{},jefe:'yo',perdidos:{},busca:null,diario:[],hitos:0,calor:100,bruna:0,fuegos:0,quilla:0,lobo:0,vecinos:0,aliados:0,libre:0,juicio:0,boyas:0,hojas:0,libro:0,avisos:0,marea:0,olas:0,capucha:0,carpa:0,herido:0,salcedo:0,pio:0,oferta:0,avante:0,lealtadBruna:0,mapa2:1})
let E=nuevo(),hay=false
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&CLAVES.every(k=>Number.isFinite(d[k]))){E={...nuevo(),...d};const n=nuevo();for(const k in n)if(typeof n[k]==='number'&&!Number.isFinite(E[k]))E[k]=n[k];E.tomadas=obj(d.tomadas);E.perdidos=obj(d.perdidos);E.diario=Array.isArray(d.diario)?d.diario.filter(q=>typeof q?.t==='string'):[];const b=d.busca;E.busca=b&&typeof b.k==='string'&&[b.t,b.x,b.z,b.paso].every(Number.isFinite)?b:null;
  // Partidas de antes de que las islas se separaran: todo se muda con su isla
  if(!d.mapa2){[E.x,E.z]=aleja(d.x,d.z);[E.bx,E.bz]=aleja(d.bx,d.bz);if(E.busca)[E.busca.x,E.busca.z]=aleja(b.x,b.z);if(!E.cap){[E.x,E.z]=INICIO}}hay=true}}catch{}
const guardar=()=>{if(modo!=='menu')try{localStorage.setItem(KEY,JSON.stringify(E))}catch{}}

// ---------- Personajes y barcos
const mk=f=>{const b=new Build();f(b);return b.done(scene)},sombraM=new T.MeshBasicMaterial({color:'#e4572e',skinning:true,depthFunc:T.GreaterDepth,depthWrite:false})
const ROPA={h:'hood',c:'#e4572e',s:.72},NILO={c:'#ffc857',k:1,s:.55,hc:'#a0412d'},BERTA={h:'chef',c:'#e8e0d0',k:3,s:.8,m:1,lg:1},TOMAS={h:'band',c:'#7a4b9a',k:0,s:.76,hc:'#fdf0d5',b:'#f3f3f3'}
const VERA={c:'#2f7f86',k:2,s:.68,hc:'#1c2238',h:'band',lg:1},SIMON={c:'#8a6a4b',k:1,s:.76,hc:'#dfe7f2',b:'#dfe7f2'},BRUNA={c:'#4c6a9c',k:1,s:.84,h:'piel',hc:'#c9d6ea'}
// La Manada. Quien lleva la capucha roja es quien manda; los demás van a bordo
const GENTE={yo:ROPA,nilo:NILO,berta:BERTA,vera:VERA,simon:SIMON,bruna:BRUNA},NOM={yo:'Lobezno',nilo:'Nilo',berta:'Berta',vera:'Vera',simon:'Simón',bruna:'Bruna'}
if(!GENTE[E.jefe])E.jefe='yo';if(E.busca&&!GENTE[E.busca.k])E.busca=null
const abordo=k=>(k==='yo'||E[k]===2)&&!E.perdidos[k]&&E.busca?.k!==k,manada=()=>Object.keys(GENTE).filter(abordo),encapuchar=k=>k==='yo'?ROPA:{...GENTE[k],h:'hood',c:'#e4572e'}
let yo=null,yoDe='',remeros=[]
function vestir(){if(yoDe===E.jefe)return;yoDe=E.jefe;if(yo){scene.remove(yo);yo.traverse(q=>q.geometry?.dispose())}yo=muneco(encapuchar(E.jefe));const m=yo.children.find(c=>c.isSkinnedMesh),o=new T.SkinnedMesh(m.geometry,sombraM);o.bind(m.skeleton,new T.Matrix4());yo.children.forEach(c=>c.renderOrder=2);o.renderOrder=1;yo.add(o)}
const gente={nilo:muneco(NILO),berta:muneco(BERTA),tomas:muneco(TOMAS)}
gente.nilo.position.set(66,SUELO,20.4);gente.berta.position.set(50.9,SUELO,79.7);gente.tomas.position.set(113.8,SUELO,74.4)
const barca=new T.Group();scene.add(barca);let tim=null,lampB=null
const LARGO=()=>[3.1,4.6,6.2][E.nivel],ANCHO=()=>[.72,.95,1.12][E.nivel]
const SITIOS=[[[.22,.22],[.02,-.2],[.24,-.35],[-.12,.3],[.1,.3]],[[.22,.24],[.02,-.42],[.24,-.35],[-.2,.4],[.1,.45]],[[.24,.3],[.04,-.55],[.27,-.3],[-.2,.55],[.06,.6]]]
// Dos remos con su puño y su horquilla, a la medida de quien se sienta en x,y
function remosEn(p,x,y,e){const l=[];for(const s of[-1,1]){const r=mk(b=>{b.add(CY(1,1.25,8),WL,0,0,s*.62,.024,1.94,.024,s*PI/2).add(CY(1,1,8),WK,0,0,s*-.3,.031,.17,.031,PI/2);b.add(barro(.2,.5,.045,0,0),'#d99a5b',0,-.02,s*1.34,1,1,1,s*PI/2).add(CY(1,1,8),'#3a3038',0,0,0,.036,.07,.036,PI/2)});r.position.set(x+.17*e,y+.4*e,s*.5);p.add(r);l.push([r,s]);p.add(mk(b=>b.add(CY(1,1,6),'#3a3038',x+.17*e,y+.32*e,s*.5,.02,.2,.02)))}return l}
const girarRemo=(r,s,f,k)=>r.rotation.set(s*(.13+(HONDO_REMO-.13+cos(f)*.2)*k),-s*sin(f)*.34*k,0)
function armarBarca(){vestir()
  while(barca.children.length){const o=barca.children[0];o.traverse(q=>q.geometry?.dispose());barca.remove(o)}
  const L=LARGO(),g=mk(b=>{const w=[1.25,1.8,2.2][E.nivel],y=ship(b,L,E.nivel>1?{w,h:1.05,cabin:0,masts:[.14,-.14],mh:5,stripe:'#e4572e',guns:3,...(E.quilla&&{c:['#59627c',WD,WL,'#d99a5b']})}:E.nivel?{w,h:.75,cabin:0,masts:[.02],mh:3.6,stripe:'#e4572e',nest:0}:{w,h:.5,cabin:0,masts:[]})
    if(E.quilla)b.add(CY(0,1,4),'#8f9ab8',L*.47,.35,0,.34,1.5,.2,0,0,-1.1);b.box(WK,L*.38,y,0,.08,1.15,.08).lit('#ffd27a',L*.38,y+1.25,0,.24,.32,.24)
    if(!E.nivel)b.box(WL,-L*.2,y+.1,0,.24,.06,w*.8);if(E.nivel){barrel(b,-L*.12,y,w*.3,.2);crate(b,-L*.2,y,-w*.28,.32,.3)}lampB=[L*.38,y+1.4];tim=[-L*(E.nivel?.36:.2),y]})
  barca.add(g);remeros=[];const m=muneco({...encapuchar(E.jefe),s:(GENTE[E.jefe].s)*.86},barca);m.name='tim';m.position.set(tim[0],tim[1],0);m.rotation.y=PI/2
  if(!E.nivel)m.remos=remosEn(barca,tim[0],tim[1],GENTE[E.jefe].s*.86/.62)
  else{const e=GENTE[E.jefe].s*.86/.62;m.rueda=mk(b=>rueda(b,0,0,0,.24*e));m.rueda.position.set(tim[0]+.3*e,tim[1]+.5*e,0);barca.add(m.rueda);barca.add(mk(b=>b.box(WD,tim[0]+.36*e,tim[1],0,.1,.52*e,.12)))}
  manada().filter(k=>k!==E.jefe).forEach((k,i)=>{const [u,v]=SITIOS[E.nivel][i%5],o=muneco({...(k==='yo'?{c:'#b98a5a',s:.72,hc:'#4b2a22'}:GENTE[k]),s:GENTE[k].s*.84},barca);o.position.set(L*u,tim[1],v*(E.nivel?1.1:1));o.rotation.y=PI/2+(rnd(i)-.5)*1.6;o.quien=k;remeros.push(o)})
}
const lobezno=lobito();lobezno.visible=false
const guardia=()=>muneco({h:'guard',c:'#3d5a98',s:.8,torch:1})
// Rondas del pueblo, por las calles
const RONDAS=[[[-38,-8],[-43,1],[-41,11]],[[-37,-7.2],[-30,-2],[-25,.6]],[[-24.6,4.4],[-19.4,4.4],[-19.2,-.2],[-24.2,-.6]],[[-15.5,3.4],[-9,2.6],[-11,11]],[[-21,-7],[-15,-14],[-6,-17]],[[-7,2.6],[-1,2.8],[5,3]],[[-3,19],[4,14],[8,7]],[[8,-8],[8,0],[11.6,3.8]],[[-12,21],[-21,18],[-25,10]]].map((p,i)=>({p,i:0,d:1,x:p[0][0],z:p[0][1],a:0,o:guardia(),esp:0,v:1.35+i*.08}))
// Guardias del patio de Cosme. Al segundo lo distrae Vera
for(const [i,p] of [[[211,53],[217,53],[217.4,57]],[[215,61],[215,53]]].entries()){const q=p;RONDAS.push({p,i:0,d:1,x:q[0][0],z:q[0][1],a:0,o:guardia(),esp:0,v:1.3,tor:i+1})}
const enPatio=(x,z)=>x>209&&x<219.4&&z>51.2&&z<59
const ALC=5.2,ANG=.5,RAY=16,conoG=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array((RAY+2)*3),3));const ix=[];for(let i=1;i<=RAY;i++)ix.push(0,i+1,i);g.setIndex(ix);return g}
for(const r of RONDAS){r.c=new T.Mesh(conoG(),new T.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide}));r.c.frustumCulled=false;scene.add(r.c)}
const lancha=()=>mk(b=>{const y=ship(b,3.6,{w:1.4,h:.6,cabin:0,masts:[],c:['#1c2238','#3d5a98','#8fa1c2','#c9a06a']});person(b,-.9,y,0,PI/2,{h:'guard',c:'#3d5a98',s:.62});b.box(WK,1.3,y,0,.08,1.5,.08).lit('#ffe08a',1.3,y+1.6,0,.36,.42,.36)})
const LANCHAS=[[[21,-6],[30,2],[24,10]],[[36,14],[27,20],[33,5]]].map((p,i)=>({p,i:0,x:p[0][0],z:p[0][1],a:0,o:lancha(),R:3.8}))
for(const l of LANCHAS){l.c=new T.Mesh(new T.CircleGeometry(l.R,30),new T.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.24,depthWrite:false}));l.c.rotation.x=-PI/2;scene.add(l.c)}
const caza={x:153.1,z:26.8,a:PI,o:mk(b=>{ship(b,9,{w:3.1,h:1.8,masts:[0,.3,-.2],mh:6.6,sail:'#2a2433',stripe:'#a32638',flag:'#a32638',c:['#17131f','#2c2433','#a32638','#594a55'],guns:4});b.lit('#ff6b3d',4.2,2.9,0,.4,.45,.4)}),i:0,modo:0,perd:0,frio:0}
const PADRE={h:'tri',c:'#a32638',s:.8},capitan=muneco(PADRE,caza.o);capitan.position.set(1.7,1.3,.6);capitan.rotation.y=PI/2
const RUTA2=[[168.8,81.8],[190.2,123.1],[235,138.3],[261.5,103.4],[236,42],[189.1,30]],RUTA=[[142.1,84.2],[98.8,115.4],[62.3,55.8],[99.1,17.8],[153.1,26.8]]
const cajas=Array.from({length:12},(_,i)=>({o:mk(b=>i%3?barrel(b,0,-.2,0,.42):crate(b,0,-.25,0,.8,.3)),x:0,z:0,t:i%3,on:false,n:i}))
const gaviotas=Array.from({length:9},ave)
// Peces: bajo el agua se ven sus sombras nadando; de vez en cuando uno salta de verdad
const sombraP=new T.MeshBasicMaterial({color:'#0d3450',transparent:true,opacity:.4,depthWrite:false,skinning:true})
const peces=PESCA.map(([x,z],i)=>({x,z,q:3,esp:0,c:i%4,sal:rnd(i)*3,s:Array.from({length:6},(_,k)=>{const g=pez3(PECES[i%4]);g.children.forEach(c=>{if(c.isMesh){c.material=sombraP;c.castShadow=c.receiveShadow=false}});g.scale.set(1.25,.05,1.25);g.a=k;return g}),o:pez3(PECES[i%4])})),capt={t:9,c:0,x:0,z:0,ok:0,o:PECES.map(c=>{const g=pez3(c);g.visible=false;g.scale.setScalar(1.7);return g})}
// Caña, hilo y boya
const cana=mk(b=>b.add(CY(.4,1,6),WL,0,.75,0,.028,1.7,.028)),hiloG=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(39),3)),hilo=new T.Line(hiloG,new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.85})),boya=mk(b=>{b.liso=1;b.add(SP(10),'#e4572e',0,.07,0,.13).add(SP(10),'#ffffff',0,-.01,0,.128,.1,.128).add(CY(1,1,5),WK,0,.22,0,.018,.16,.018)});hilo.frustumCulled=false;scene.add(hilo);hilo.visible=boya.visible=cana.visible=false
const espG=new T.PlaneGeometry(1.5,1.5);espG.rotateX(-PI/2);const estela=Array.from({length:34},()=>{const o=new T.Mesh(espG,new T.MeshBasicMaterial({color:'#ffffff',map:suaveT,transparent:true,depthWrite:false}));o.visible=false;scene.add(o);return{o,t:9}});let ie=0
const aroG=new T.RingGeometry(.55,.72,24);aroG.rotateX(-PI/2);const aro=new T.Mesh(aroG,new T.MeshBasicMaterial({color:'#ffc857',transparent:true,opacity:.9,depthWrite:false,depthTest:false}));aro.renderOrder=3;scene.add(aro)
const NL=170,llP=new Float32Array(NL*6),llG=new T.BufferGeometry();llG.setAttribute('position',new T.BufferAttribute(llP,3));const lluvia=new T.LineSegments(llG,new T.LineBasicMaterial({color:'#cfe2ee',transparent:true,opacity:.5}));lluvia.frustumCulled=false;scene.add(lluvia)

// ---------- Ajustes
const AJ={musica:7,efectos:8,giro:0,calidad:2,auto:1,dif:1,zoom:1};try{const d=JSON.parse(localStorage.getItem('manada-ajustes'));if(d?.ligero===1&&!('calidad' in d))AJ.calidad=AJ.auto=0;for(const k in AJ)if(Number.isInteger(d?.[k])&&d[k]>=0&&d[k]<=10)AJ[k]=d[k];AJ.calidad=min(3,AJ.calidad);AJ.dif=min(2,AJ.dif);AJ.zoom=min(2,AJ.zoom)}catch{}
// Tranquila, normal o difícil: hambre, frío, golpes y guardias
const dif=()=>[.6,1,1.35][AJ.dif]

// ---------- Mensajes y diálogos
let modo='menu',tt=0,foco=null
const espera=ms=>new Promise(r=>setTimeout(r,calm?min(ms,300):ms))
function aviso(s,ms=5000){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,ms)}
// Si alguien ya no está, o es quien manda, sus frases las dice otro de la Manada
function voz(q){if(q==='Tú')return E.jefe==='yo'?'Tú':'Tú · '+NOM[E.jefe];const k=Object.keys(NOM).find(k=>NOM[k]===q);if(!k||k==='yo'||E[k]!==2||abordo(k)&&E.jefe!==k)return q;const o=manada().filter(j=>j!==E.jefe);return o.length?NOM[o.find(j=>j!=='yo')||o[0]]:null}
// Cuando manda otro, el Lobo ya no es «tu padre»
const LOBOS=[['de tu padre','del Lobo'],['a tu padre','al Lobo'],['Tu padre','El Lobo'],['tu padre','el Lobo'],['Mi padre','El Lobo'],['a mi madre','a Alma'],['Mi madre','Alma'],['mi madre','Alma'],['Tu madre','Alma'],['tu madre','Alma'],[', lobezno',''],['mi padre','el padre de quien llevaba esta capucha']],adapta=t=>E.jefe==='yo'?t:LOBOS.reduce((s,[a,b])=>s.replaceAll(a,b),t)
let hablante=null
// «Saltar» está siempre en el mismo sitio: en las escenas, en los textos y en las conversaciones, que se saltan hasta la próxima decisión
let saltando=false,sinPrisa=null
function verSaltar(){const b=$('salta'),v=!!(cine?.fin||sinPrisa||modo==='habla'&&seSalta);if(b.hidden===v)b.hidden=!v;b.classList.toggle('tinta',modo==='habla')}
function saltar(){if(cine?.fin)cine.fin(false);else if(sinPrisa)sinPrisa();else if(modo==='habla'&&seSalta){saltando=true;seSalta()}}
let seSalta=null
function di(quien,texto,ops=['Seguir']){const vz=voz(quien);if(!vz&&ops.length<2)return Promise.resolve(0);if(ops.length>1)saltando=false;else if(saltando)return Promise.resolve(0);quien=adapta(vz||'Tú');texto=adapta(texto);hablante=quien;callan=false;return new Promise(ok=>{modo='habla';parar();$('toast').hidden=true;$('box').hidden=false;$('hud').hidden=true;$('who').textContent=quien;$('opts').textContent='';let n=0,t0=performance.now()-(calm?1e6:0);seSalta=ops.length<2?()=>{clearInterval(iv);callan=true;ok(0)}:null;const p=$('say'),ya=document.createTextNode(''),falta=document.createElement('span');falta.textContent=texto;p.replaceChildren(ya,falta);$('opts').className=ops.length<2?'uno':''
  const iv=setInterval(()=>{const m=min(texto.length,floor((performance.now()-t0)/23));for(;n<m;n++)Son.hablar(quien,texto,n);ya.data=texto.slice(0,n);falta.textContent=texto.slice(n);if(n===texto.length){clearInterval(iv);callan=true;ops.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.style.setProperty('--i',i);b.onclick=()=>{suena('opcion');ok(i)};$('opts').append(b);if(!i)b.focus({preventScroll:true})})}},20);p.onclick=()=>t0=-1e6})}
async function charla(lineas){for(const l of lineas)await di(...l)}
function sigue(){saltando=false;seSalta=null;soltar();hablante=null;$('box').hidden=true;$('hud').hidden=false;foco=null;modo='juego';hud();guardar()}
// Sin título, el cambio de lugar es solo un parpadeo: la historia no se corta con letreros
async function telon(t,s,fn,ms=t?2600:250){modo='telon';saltando=false;parar();$('toast').hidden=true;$('ft').textContent=t;$('fp').textContent=s;if(t)suena('telon');$('fade').classList.add('on');$('hud').hidden=true;$('box').hidden=true;await espera(800);soltar();fn?.();colocar();if(s)Son.narrar(s);mira.set(pos().x,.8,pos().z);await new Promise(ok=>{const q=setTimeout(ok,max(ms,s&&ms>1600?min(6e3,Son.dura(s)*1000):0));if(t)sinPrisa=()=>{clearTimeout(q);ok()}});sinPrisa=null;if(t)Son.callar();$('fade').classList.remove('on');$('hud').hidden=false;modo='juego';hud();guardar()}

// ---------- Controles
const teclas={},MAPA={w:'u',arrowup:'u',s:'d',arrowdown:'d',a:'l',arrowleft:'l',d:'r',arrowright:'r'};let jx=0,jy=0,jp=null,vel=0,acc=null
function parar(){for(const k in teclas)teclas[k]=0;jx=jy=0;jp=null;$('stick').firstChild.style.transform=''}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey)return;if(modo==='habla'){$('opts').children[+k-1]?.click();return}if(modo==='pesca'&&(k===' '||k==='e'||k==='enter')&&!e.repeat){e.preventDefault();tirar();return}if(modo!=='juego')return
  if(MAPA[k]){teclas[MAPA[k]]=1;e.preventDefault()}else if((k==='e'||k===' '||k==='enter')&&!e.repeat&&e.target===document.body){e.preventDefault();accion()}else if(k==='1')comer();else if(k==='2')beber();else if(k==='z')ponerZoom((AJ.zoom+1)%3);else if(k==='escape')pausa()})
addEventListener('keyup',e=>{const k=MAPA[e.key.toLowerCase()];if(k)teclas[k]=0});addEventListener('blur',parar)
// La palanca está siempre en el mismo sitio. Su tamaño lo elige cada quien, así que el alcance se mide en pantalla
const pal=$('stick');pal.onpointerdown=e=>{if(modo!=='juego'||jp)return;try{pal.setPointerCapture(e.pointerId)}catch{}const r=pal.getBoundingClientRect();jp={id:e.pointerId,x:r.left+r.width/2,y:r.top+r.height/2,r:r.width*.4,k:r.width/pal.offsetWidth};pal.onpointermove(e)}
pal.onpointermove=e=>{if(!jp||e.pointerId!==jp.id)return;let x=(e.clientX-jp.x)/jp.r,y=(e.clientY-jp.y)/jp.r;const l=max(1,hypot(x,y));jx=x/l;jy=y/l;const q=jp.r/jp.k;pal.firstChild.style.transform=`translate(${jx*q}px,${jy*q}px)`}
pal.onpointerup=pal.onpointercancel=e=>{if(jp&&e.pointerId===jp.id){jp=null;jx=jy=0;pal.firstChild.style.transform=''}}
function rumbo(){const x=(teclas.r?1:0)-(teclas.l?1:0)+jx,y=(teclas.d?1:0)-(teclas.u?1:0)+jy,l=hypot(x,y);if(l<.16)return[0,0,0];return[(x+y)/l*.7071,(y-x)/l*.7071,min(1,l)]}
// El botón de acción no aparece ni desaparece: cuando no hay nada que hacer, se apaga
function accionTexto(t){const b=$('act');if(b.t===t)return;b.t=t;b.textContent=t;b.disabled=!t;b.setAttribute('aria-label',t||'Nada que hacer aquí')}
$('act').onclick=()=>modo==='pesca'?tirar():accion();$('eat').onclick=()=>comer();$('drink').onclick=()=>beber()

// ---------- Sobrevivir
const pos=()=>E.pie?{x:E.x,z:E.z}:{x:E.bx,z:E.bz},peligro=()=>modo!=='menu'&&(caza.modo===1||alerta>.05||[7,12,14,19,22,25,26,38].includes(E.cap))
function comer(){if(!E.nc)return aviso('No te queda comida. Pesca o busca fruta en las islas.');E.nc--;E.comida=min(100,E.comida+(abordo('berta')?48:32));suena('comer');hud();guardar()}
const don=k=>E.jefe===k // lo que cada uno hace mejor cuando manda
function beber(){if(!E.na)return aviso('No te queda agua. Busca cocos o una fuente.');E.na--;E.agua=min(100,E.agua+36);suena('beber');hud();guardar()}
function necesidades(dt){if(E.cap<2)return;const n=(1+(manada().length-1)*.12)*(don('berta')?.6:1)*dif();E.agua=max(0,E.agua-dt*100/340*n);E.comida=max(0,E.comida-dt*100/450*n);if(!E.agua||!E.comida)E.vida-=dt*(!E.agua&&!E.comida?2.6:1.4);else if(E.agua>45&&E.comida>45)E.vida=min(100,E.vida+dt*.9)
  E.hora+=dt/330;if(E.hora>=1){E.hora-=1;E.dia++}if(E.vida<=0||E.casco<=0)perder()}
function perder(){if(E.cap>=9)return caer();const hambre=E.vida<=0;telon(hambre?'Te venció el mar':'Tu barco se hunde',hambre?'Despiertas en una playa. Alguien te arrastró hasta aquí, o fue la marea.':'Te aferras a una tabla. La marea te devuelve, con lo poco que flotaba.',()=>{E.vida=70;E.casco=70;E.comida=max(45,E.comida);E.agua=max(45,E.agua);E.nc=floor(E.nc/2);E.na=floor(E.na/2);const f=E.cap===7;[E.bx,E.bz]=f?[120,83.5]:E.cap<=3?[64,26.2]:[49,88];E.bh=PI/2;E.pie=0;vel=0;caza.modo=0;caza.frio=8;[caza.x,caza.z]=f?[89,51]:RUTA[E.cap<=3?0:4]})}

// ---------- Acciones: siempre la más cercana
function buscar(){
  const c=[],p=pos(),add=(x,z,r,t,fn)=>{const d=hypot(x-p.x,z-p.z);if(d<r)c.push({d:fn===encender?d-4:t==='Hablar'||fn.va?d-1.5:d,x,z,t,fn})}
  if(E.pie){
    add(E.bx,E.bz,cercaBarco(),'Subir al barco',subir)
    if(E.nilo!==2&&E.cap>=2)add(66,20.4,2,'Hablar',hNilo);if(E.berta!==2&&E.cap>=2)add(50.9,79.7,2,'Hablar',hBerta);if(E.cap>=2)add(113.8,74.4,2,'Hablar',hTomas);if(E.cap===6)add(112.4,72.9,2,'Encender · 5 maderas',encender)
    for(const [i,q] of COSAS.entries())if(!vacia(i))add(q.x,q.z,1.7,{coco:'Recoger cocos',madera:'Recoger madera',fruta:'Recoger fruta',fuente:'Llenar agua',cofre:'Abrir cofre'}[q.t],()=>tomar(i))
    if(E.cap>=2&&!E.nivel&&E.berta===2)add(E.bx,E.bz,4.2,'Poner vela · 6 maderas',vela);if(E.casco<95&&E.nm&&E.cap>=2)add(E.bx,E.bz,3.6,'Reparar · 1 madera',reparar)
  }else{
    const d=orilla(E.bx,E.bz);if(E.cap>=2&&d<[2.7,3.4,4.5][E.nivel]&&caja(E.bx,E.bz)>10&&playa())c.push({d:2.5,x:E.bx,z:E.bz,t:'Desembarcar',fn:bajar})
    if(E.cap>=2)peces.forEach(q=>{if(q.q)add(q.x,q.z,2.8,'Pescar',()=>pescar(q))})
  }
  buscarActos(add,c);if(bat.on)return c.find(q=>q.fuego)||null
  // Mejorar gana a subir solo si ya tienes la madera.
  c.sort((a,b)=>a.d-b.d);const v=c.find(q=>q.fn===vela);if(v&&E.nm>=6&&c[0].fn===subir)return v;const r=c.find(q=>q.fn===reparar);if(r&&E.casco<60&&c[0].fn===subir)return r;return c.find(q=>q.fn!==vela||E.nm>=6)||null
}
function accion(){if(acc&&modo==='juego')acc.fn()}
const vacia=i=>{const t=E.tomadas[i];return t!==undefined&&(COSAS[i].t==='cofre'||(E.dia+E.hora)-t<.5)}
function tomar(i){const q=COSAS[i];E.tomadas[i]=E.dia+E.hora;if(q.t==='coco'){E.na+=2;aviso('+2 de agua: cocos')}if(q.t==='madera'){E.nm+=2;aviso('+2 de madera')}if(q.t==='fruta'){E.nc+=2;aviso('+2 de comida: fruta')}if(q.t==='fuente'){E.na+=5;E.agua=100;aviso('Bebes hasta hartarte y llenas 5 de agua')}if(q.t==='cofre'){E.na+=2;E.nc+=2;E.nm+=3;const m=don('vera')?25:15;if(E.cap>=9)E.oro+=m;aviso('Un cofre: +2 comida, +2 agua, +3 madera'+(E.cap>=9?', +'+m+' monedas':''))}suena({coco:'coco',madera:'tronco',fruta:'hojas',fuente:'chorro',cofre:'cofre'}[q.t]);hud();guardar()}
// Se baja donde haya sitio para caminar, no en un hueco entre rocas
const holgado=(x,z)=>pisable(x,z)&&[[.35,0],[-.35,0],[0,.35],[0,-.35]].filter(([a,b])=>pisable(x+a,z+b)).length>2
function playa(){const [gx,gz]=gradiente(orilla,E.bx,E.bz),d=orilla(E.bx,E.bz);for(const f of[holgado,pisable])for(let k=.8;k<3.2;k+=.3){const x=E.bx-gx*(d+k),z=E.bz-gz*(d+k);if(f(x,z))return[x,z]}return null}
// Desde donde se baja siempre se puede volver a subir, por ancha que sea la orilla
let desde=null
function cercaBarco(){const p=E.cap>1&&playa(),q=p=>{const d=p?hypot(p[0]-E.bx,p[1]-E.bz):0;return d<7?d+.5:0};return max(E.cap?[3.3,3.5,4][E.nivel]:3,q(p),q(desde))}
function bajar(){const p=playa();if(!p)return;amarrar(1);[E.x,E.z]=desde=p;E.pie=1;vel=0;suena('bajar');const I=ISLAS.find(i=>i.c.some(([x,z,r])=>hypot(E.x-x,E.z-z)<r));if(I&&I.n!=='Islote')aviso(I.n);guardar()}
// En tierra, el barco se arrima de costado a la orilla, poco a poco
let muelleA=null,topeM=0,cercaM=9
function amarrar(n){if(n){topeM=0;cercaM=9;const [gx,gz]=gradiente(orilla,E.bx,E.bz),a=atan2(-gx,-gz);muelleA=abs(wrap(a-E.bh,PI*2))<PI/2?a:a+PI;return}}
function atracado(dt){if(muelleA===null)return;const falta=wrap(muelleA-E.bh,PI*2);if(abs(falta)>.04)E.bh+=clamp(falta,-1.4*dt,1.4*dt);const d=orilla(E.bx,E.bz)-ANCHO()-.35;if(d>.05){const [gx,gz]=gradiente(orilla,E.bx,E.bz),k=min(d,dt*1.3);E.bx-=gx*k;E.bz-=gz*k}if(chocarYo()&&abs(falta)<.06)muelleA=null
  // Cuando ya no se arrima más, queda amarrado: si siguiera intentándolo contra la orilla, temblaría
  const f=abs(falta)+max(0,d);if(f<cercaM-.02){cercaM=f;topeM=0}else if((topeM+=dt)>.25)muelleA=null}
function chocarYo(antes){const b={x:E.bx,z:E.bz,a:E.bh},h=chocar(b,LARGO(),ANCHO(),antes);E.bx=b.x;E.bz=b.z;E.bh=b.a;return h}
function subir(){E.pie=0;vel=0;muelleA=null;suena('subir');if(E.cap===0){E.cap=1;alerta=0;aviso('Sal de la bahía. No entres en la luz de las lanchas.',6000)}guardar()}
function reparar(){E.nm--;E.casco=min(100,E.casco+20);suena('martillo');hud();guardar()}
function vela(){if(E.nm<6)return;E.nm-=6;E.nivel=1;armarBarca();bien();cinta('vela',()=>{if(E.cap===4)E.cap=5})}

// ---------- Pesca
let pez=null
function pescar(q){tino(30-min(8,E.pescados),ok=>{Object.assign(capt,{t:0,c:q.c,x:q.x,z:q.z,ok});salpica(q.x,q.z,ok?22:9,ok?1.25:.8);if(ok){E.nc++;E.pescados++;q.q--;if(!q.q)q.esp=80;q.susto=reloj;bien();aviso(q.q?'¡Lo tienes! +1 comida':'¡Lo tienes! +1 comida. El banco se aleja')}else{suena('fallo');aviso('Se escapó. Prueba otra vez')}});pez.q=q;onda(q.x,q.z,.8);suena('lanzar')}
function tino(w,fin){$('toast').hidden=true;modo='pesca';parar();vel=0;pez={fin,t:0,a:12+Math.random()*(76-w),w,v:.55+Math.random()*.25};$('fz').style.left=pez.a+'%';$('fz').style.width=w+'%';$('fish').hidden=false;accionTexto('Tirar')}
function tirar(){if(!pez||pez.t<.25)return;const m=pez.m,ok=m>=pez.a&&m<=pez.a+pez.w,fin=pez.fin;pez=null;$('fish').hidden=true;modo='juego';fin(ok);hud();guardar()}

// ---------- Historia
const YO='Tú'
async function hNilo(){foco=gente.nilo.position
  await charla([['Niño','¡No te acerques! Tengo un cuchillo. Bueno, es una concha. Pero corta.'],[YO,'Tranquilo. Yo también huyo.'],['Niño','Ya lo sé. Tu cara está en todos los carteles. Soy Nilo. Servía la mesa del gobernador.']])
  await charla([['Nilo','Aquella noche estaba debajo de la mesa. Vi unas botas entrar. No eran las tuyas.'],['Nilo','No le vi la cara. Solo la mano. Llevaba un anillo de plata con un lobo.']])
  const r=await di('Nilo','¿Me llevas? No como mucho. Bueno, sí. Pero remo.',['Sube. Aquí nadie se queda atrás','Si trabajas, comes']);await di('Nilo',r?'Trato hecho. Pero la primera noche elijo yo dónde dormir.':'Nadie me había dicho eso nunca. No se lo cuentes a nadie, pero casi lloro.')
  await alBarco('nilo',[['Nilo','Hay una cala con agua dulce al sur. Allí vive Berta. Cocinaba para la armada, hasta que dejó de aguantarla.']]);E.nilo=2;E.lealtadNilo=r?1:2;E.cap=max(E.cap,3);armarBarca();E.cazador=1;sigue();aviso('Nilo se une a tu manada');bien();setTimeout(()=>{if(modo==='juego')aviso('Velas negras en el horizonte. Si te ven, huye entre las rocas: su barco no cabe.',8000)},9000)}
async function hBerta(){foco=gente.berta.position
  if(!E.berta){await charla([['Berta','Si vienes a robar, la olla quema. Si vienes a comer, también.'],[YO,'Busco agua. Y gente en quien confiar.'],['Berta','Agua hay en la fuente, toma la que quieras. Confianza no regalo.']]);await di('Berta','Tráeme 3 de comida. Quien no sabe alimentarse no sabe cuidar de nadie.',['Hecho']);E.berta=1;E.cap=max(E.cap,3)}
  if(E.nc<3){await di('Berta','Te faltan '+(3-E.nc)+' de comida. Pesca donde veas saltar peces, o busca fruta.');sigue();return}
  const r=await di('Berta','Vaya. Ya tienes los 3. ¿Los conseguiste tú?',['Sí. Y los compartimos ahora','Son tuyos. Era el trato']);E.nc-=3;E.comida=100;await di('Berta',r?'Cumples. Con eso me vale. Los que comparten mucho suelen querer algo.':'Compartir la última comida es de tontos o de familia. Vamos a ver cuál eres.')
  await charla([['Berta','Conocí a tu padre, ¿sabes? Tenía tu misma forma de meterse en líos.'],[YO,'Mi padre murió en el mar.'],['Berta','Eso dicen. Pregúntale a Tomás, el del faro. Pero con esa barca no llegas. Necesita una vela.']])
  await alBarco('berta');E.berta=2;E.lealtadBerta=r?1:2;E.cap=max(E.cap,E.nivel?5:4);armarBarca();sigue();aviso('Berta se une: ahora la comida alimenta más');bien()}
async function hTomas(){if(E.cap===36&&!(E.avisos&4))return avisar(2);if(pideAyuda('tomas'))return hAliado('tomas');foco=gente.tomas.position
  if(E.cap<5){await di('Tomás','El faro está cerrado. Vuelve cuando tengas una tripulación y un barco que lo parezca.');sigue();return}
  if(E.cap>=7){await di('Tomás',E.cap===7?'¿Qué haces aquí todavía? ¡A la niebla, corre!':'El mapa está incompleto. Tu padre siempre lo hacía todo a trozos.');sigue();return}
  if(!E.tomas){await charla([['Tomás','Esa cara… Pensé que eras un fantasma. Eres igual que él.'],[YO,'¿Conocías a mi padre?'],['Tomás','Fuimos la misma tripulación. Nos llamaban la Manada. Todos llevábamos esto.'],['Tomás','Un anillo de plata. Con un lobo.'],['Nilo','Ese es. ¡Ese es el anillo que vi!']]);const r=await di('Tomás','Entonces fue uno de los nuestros. Solo quedamos dos con anillo. Yo no he salido de aquí en diez años.',['¿Quién es el otro?','¿Mi padre está vivo?']);await di('Tomás',r?'Me pidió que no te lo dijera nunca. Así que no te lo voy a decir. Pero mírame la cara.':'El otro es tu padre.');E.tomas=1}
  E.cap=6;await di('Tomás','Partió su mapa en cuatro. El primer pedazo está en lo alto del faro, pero sin luz no se sube. Trae 5 de madera y enciéndelo. Te aviso: lo verá todo el mundo. También ellos.');sigue();aviso('Reúne 5 maderas y enciende el faro')}
async function encender(){if(E.nm<5)return aviso('Te faltan '+(5-E.nm)+' maderas');E.nm-=5;await cinta('faro',()=>{E.hora=.88;E.cap=7;E.mapa=1});[caza.x,caza.z]=[85,49];caza.modo=1;caza.perd=0;caza.frio=5;foco=faroG.position;bien();await charla([[YO,'Un trozo de pergamino. La letra es suya. «Si lees esto, ya te están buscando. Perdóname».'],['Nilo','¡Velas negras! ¡Vienen hacia la luz!'],['Berta','Al barco. Hay niebla al sureste, ahí no nos verán. ¡Corre!']]);sigue()}
async function finActo(){E.cap=8;caza.modo=0;[caza.x,caza.z]=[98.8,115.4];caza.frio=40;await cinta('bruma');foco=null
  await charla([['Nilo','Ya no los oigo.'],['Berta','Respira. Hoy comemos todos.'],[YO,'Mi padre está vivo. Y mató al gobernador.'],['Berta','O alguien quiere que lo creas. Quedan tres pedazos de mapa.'],['Nilo','Entonces quedan tres islas. ¿Cómo nos llamamos? Toda tripulación tiene un nombre.'],[YO,'Manada.']]);await actoDos()}

// ---------- Guardias y persecución
let alerta=0
function vigilar(dt){
  let visto=0;const en=E.cap===0||E.cap===25;for(const [i,r] of RONDAS.entries()){const on=r.tor?E.cap>=9&&hypot(pos().x-216,pos().z-58)<40&&!(r.tor===2&&E.vera===2):E.cap<2||E.cap===25&&!(E.pio===1&&i%2);r.o.visible=r.c.visible=on;if(!on)continue
    if(r.esp>0){r.esp-=dt}else{const [tx,tz]=r.p[r.i],d=hypot(tx-r.x,tz-r.z),m=r.v*dt;if(d<=m){r.x=tx;r.z=tz;if(r.i+r.d<0||r.i+r.d>=r.p.length){r.d*=-1;r.esp=1.1}r.i+=r.d}else{r.x+=(tx-r.x)/d*m;r.z+=(tz-r.z)/d*m;r.w=atan2(tx-r.x,tz-r.z)}}
    r.a+=wrap((r.w??0)-r.a,PI*2)*min(1,dt*4);r.o.position.set(r.x,SUELO,r.z);r.o.rotation.y=r.a;if(min(hypot(r.x-mira.x,r.z-mira.z),hypot(r.x-pos().x,r.z-pos().z))>45){r.o.visible=r.c.visible=false;continue}if(dt)andar(r.o,r.esp>0?0:r.v,dt,'antorcha')
    const p=r.c.geometry.attributes.position;p.setXYZ(0,r.x,SUELO+.07,r.z);for(let i=0;i<=RAY;i++){const a=r.a-ANG+i/RAY*ANG*2;let l=0;while(l<ALC&&!pared(r.x+sin(a)*l,r.z+cos(a)*l))l+=.25;p.setXYZ(i+1,r.x+sin(a)*l,SUELO+.07,r.z+cos(a)*l)}p.needsUpdate=true
    if(E.pie&&(r.tor?!E.p2&&enPatio(E.x,E.z):en)){const dx=E.x-r.x,dz=E.z-r.z,d=hypot(dx,dz);if(d<ALC&&(d<.9||abs(wrap(atan2(dx,dz)-r.a,PI*2))<ANG)&&seVe(r.x,r.z,E.x,E.z)){visto=max(visto,d<2?3:1.5)}}
    r.c.material.color.set(alerta>.3?'#ff7a4d':'#ffe08a')}
  for(const l of LANCHAS){l.o.visible=l.c.visible=E.cap<2||E.cap===25;if(!l.o.visible)continue;const [tx,tz]=l.p[l.i],d=hypot(tx-l.x,tz-l.z);if(d<.4)l.i=(l.i+1)%l.p.length;else{l.x+=(tx-l.x)/d*1.7*dt;l.z+=(tz-l.z)/d*1.7*dt;l.a+=wrap(atan2(-(tz-l.z),tx-l.x)-l.a,PI*2)*min(1,dt*2)}flota(l.o,l.x,l.z,l.a);l.c.position.set(l.x,.42,l.z);if((E.cap===1||E.cap===25)&&!E.pie&&hypot(E.bx-l.x,E.bz-l.z)<l.R)visto=2}
  alerta=visto&&modo==='juego'?min(1,alerta+visto*(don('nilo')?.5:1)*dif()*dt):max(0,alerta-dt*.6);$('eye').hidden=alerta<.04||modo!=='juego';$('eye').lastChild.firstChild.style.transform=`scaleX(${alerta})`;if(visto&&modo==='juego'&&floor(reloj*2.2)!==floor((reloj-dt)*2.2))suena('alerta')
  if(alerta>=1&&modo==='juego'){alerta=0;suena('atrapado');if(E.cap===25)atraparPuerto();else if(E.cap>=9)telon('Te atraparon','Los guardias de Cosme te sacan a empujones. Se cobran la molestia de tu bolsa.',()=>{E.oro=floor(E.oro*.7);E.x=217;E.z=65},1500);else telon('Te atraparon',E.cap?'Las lanchas te rodean. Esta vez logras saltar por la borda.':'Te encierran en una celda. La cerradura es más vieja que tú.',()=>{if(E.cap===0){[E.x,E.z]=INICIO}else{E.bx=17.6;E.bz=6.3;E.bh=0;vel=0}},1500)}
}
function cazar(dt){
  if(!E.cazador||modo!=='juego')return;caza.frio=max(0,caza.frio-dt);const p=pos(),d=hypot(p.x-caza.x,p.z-caza.z),dn=hypot(E.bx-NIEBLA.x,E.bz-NIEBLA.z),oculto=E.pie||dn<NIEBLA.r||hypot(E.bx-222,E.bz-62)<24||orilla(E.bx,E.bz)<1.2,ve=noche(E.hora)>.5?10:15
  if(caza.modo===0){if(!oculto&&d<ve&&!caza.frio){caza.modo=1;caza.perd=0;aviso('¡El Cazador te vio! Huye entre las rocas o baja a tierra.');suena('cuerno',caza.x,caza.z,1.6)}}
  else{caza.perd=oculto||d>24?caza.perd+dt:max(0,caza.perd-dt);if(caza.perd>(E.cap===7?1e9:5)){caza.modo=0;caza.frio=14;aviso('Lo perdiste. Por ahora.');bien()}}
  let tx,tz;if(caza.modo&&!(E.pie&&d<9)){tx=p.x;tz=p.z}else{const R=E.cap>=9?RUTA2:RUTA;[tx,tz]=R[caza.i%R.length];if(hypot(tx-caza.x,tz-caza.z)<4)caza.i=(caza.i+1)%R.length}
  guiar(caza,tx,tz,(caza.modo?[3.75,5.1,5.8][E.nivel]:2.6)*(caza.frio>10&&!caza.modo?.7:1),1.1,dt)
  if(!E.pie&&d<3.4&&caza.golpe!==1){caza.golpe=1;setTimeout(()=>caza.golpe=0,3500);E.casco-=28*dif();const a=atan2(E.bz-caza.z,E.bx-caza.x);empuje=[cos(a)*9,sin(a)*9];tiembla=.7;suena('choque');aviso('¡Te embiste! Repara el barco con madera cuando estés a salvo.');salpica((E.bx+caza.x)/2,(E.bz+caza.z)/2,26,1.6);hud()}
  if(E.cap===7&&!E.pie&&dn<NIEBLA.r*.6)finActo()
}
const sign=v=>v<0?-1:1
// Lleva un barco grande hacia un punto: rodea islas y no entra entre rocas.
function guiar(b,tx,tz,vm,giro,dt){let ux=tx-b.x,uz=tz-b.z,l=hypot(ux,uz)||1;ux/=l;uz/=l;const o=agua(b.x+cos(b.a)*2,b.z-sin(b.a)*2);if(o<6){const [gx,gz]=gradiente(agua,b.x,b.z),k=(6-o)/6*2.2,s=sign(gx*uz-gz*ux);ux+=gx*k-gz*s*k*.8;uz+=gz*k+gx*s*k*.8}
  const antes={x:b.x,z:b.z,a:b.a};b.a+=wrap(atan2(-uz,ux)-b.a,PI*2)*min(1,dt*giro);b.x+=cos(b.a)*vm*dt;b.z-=sin(b.a)*vm*dt;chocar(b,b.L||9,b.w||1.75,antes)}

// ---------- Movimiento
let remando=0,ciar=0,vpie=0,empuje=[0,0],tiembla=0,reloj=0,paso=0,cara=0
const flota=(o,x,z,a,k=1)=>{o.position.set(x,ola(x,z),z);o.rotation.set((ola(x,z+1)-ola(x,z-1))*.3*k,a,(ola(x+1.5,z)-ola(x-1.5,z))*.28*k)}
const limZ=()=>[E.cap<16?LIM.z0:-252,E.cap<9?152:E.cap<20?LIM.z1:LIM.z2]
// Al chocar se resbala por el borde de lo que haya, con la misma mano mientras dure. Devuelve cuánto avanzó
let mano_=1
const gentio=(x,z)=>[...Object.values(gente),...VECINOS.map(v=>v.g)].some(g=>{if(!g.visible)return false;const p=g.position,d=hypot(p.x-x,p.z-z);return d<.44&&d<hypot(p.x-E.x,p.z-E.z)})
function caminar(dx,dz,v){if(!pisable(E.x,E.z))desatascar()
  for(const a of[0,.45,.9,1.3])for(const s of a?[mano_,-mano_]:[1]){const c=cos(a),n=sin(a)*s,l=v*(a?c:1),x=E.x+(dx*c-dz*n)*l,z=E.z+(dz*c+dx*n)*l;if(!pisable(x,z)||gentio(x,z))continue;if(a)mano_=s;E.x=x;E.z=z;return l}return 0}
// Una partida guardada, o una escena, pueden dejar a alguien dentro de una pared: sale al hueco más cercano
function desatascar(){for(let r=.1;r<4;r+=.1)for(let a=0;a<6.28;a+=.4)if(pisable(E.x+cos(a)*r,E.z+sin(a)*r)){E.x+=cos(a)*r;E.z+=sin(a)*r;return}}
function mover(dt){
  const [dx,dz,m]=rumbo();remando=!E.pie&&m>0
  if(E.pie){const v=3.7*m*dt;if(m){cara+=wrap(atan2(dx,dz)-cara,PI*2)*min(1,dt*14);paso+=dt*m}else paso=0;const l=m?caminar(dx,dz,v):0;vpie+=((dt?l/dt:0)-vpie)*min(1,dt*18);if(!m)vpie=0;atracado(dt);return}
  const antes={x:E.bx,z:E.bz,a:E.bh}
  // Tocando tierra, si se le pide salir hacia atrás, recula sin girar: así nunca queda encajado
  const t=m?wrap(atan2(-dz,dx)-E.bh,PI*2):0,[gx,gz]=gradiente(agua,E.bx,E.bz),recula=m&&ciar>0&&cos(t)<-.2&&dx*gx+dz*gz>.3;ciar-=dt*(recula?.5:1)
  if(recula)vel+=(-2*m-vel)*min(1,dt*4);else if(m){E.bh+=clamp(t*min(1,dt*9),-2.3*dt,2.3*dt);const w=E.nivel?1+.18*cos(E.bh-.9):1,mx=[4,5.5,6.4][E.nivel]*w*m*max(.25,cos(t));vel+=(mx-vel)*min(1,dt*1.5)}else vel*=1-min(1,dt*.7)
  E.bx+=(cos(E.bh)*vel+empuje[0])*dt;E.bz+=(-sin(E.bh)*vel+empuje[1])*dt;empuje=empuje.map(q=>q*(1-min(1,dt*3)));if(E.quilla&&E.cap>=18)romperHielo();const golpeT=chocarYo(antes);if(golpeT)ciar=.8
  if(golpeT>.004){if(vel>3){E.casco-=vel*.6;suena('roca',null,null,.35+vel*.08);salpica(E.bx+cos(E.bh)*LARGO()*.45,E.bz-sin(E.bh)*LARGO()*.45,10,1);hud()}vel*=max(.3,1-dt*9)}let nx=E.bx,nz=E.bz
  if(E.cap>=2&&E.cap<25&&caja(nx,nz)<14){const [gx,gz]=gradiente(caja,nx,nz);const f=min(14-caja(nx,nz),9*dt);nx+=gx*f;nz+=gz*f;if($('toast').hidden)aviso('El puerto está lleno de guardias. Mejor no volver.')}
  const [Z0,Z1]=limZ(),X1=E.cap<9?178:LIM.x1;if(nx<LIM.x0||nx>X1||nz<Z0||nz>Z1){nx=clamp(nx,LIM.x0,X1);nz=clamp(nz,Z0,Z1);if($('toast').hidden)aviso('Más allá empieza otro mar. Todavía no.')}
  E.bx=nx;E.bz=nz;if(vel>1&&floor(reloj*9)!==floor((reloj-dt)*9)){surco(nx,nz,E.bh);if(vel>2){const p=LARGO()*.45,y=ola(nx,nz)+.1;for(const s of[-1,1])for(let n=0;n<=E.nivel;n++){const q=.9+Math.random();chispa(nx+cos(E.bh)*p,y,nz-sin(E.bh)*p,-sin(E.bh)*s*q+cos(E.bh)*vel*.4,1+Math.random()*vel*.4,-cos(E.bh)*s*q-sin(E.bh)*vel*.4,.5,.15+Math.random()*.15,n%2?'#ffffff':'#dff6fa',8,.9)}}}
  for(const c of cajas)if(c.on&&hypot(c.x-nx,c.z-nz)<1.6){c.on=false;if(c.t===0){E.nm++;aviso('+1 madera')}else if(c.t===1){E.na++;aviso('+1 agua')}else{E.nc++;aviso('+1 comida')}suena('tronco');salpica(c.x,c.z,8,.7);hud()}
}
function surco(x,z,h){const e=estela[ie++%estela.length],s=ie%2?1:-1,L=[1.3,1.9,2.6][E.nivel];e.t=0;e.o.position.set(x-cos(h)*L+sin(h)*s*.4,0,z+sin(h)*L+cos(h)*s*.4)}
function transitar(){if(modo!=='juego')return;if(E.cap===1&&hypot(E.bx-15,E.bz)>31){alerta=0;E.cap=2;cinta('amanecer',()=>{E.hora=.3;E.bx=max(E.bx,34);E.bz=clamp(E.bz,-6,24);E.agua=min(E.agua,58);E.comida=min(E.comida,62)})}}

// ---------- Objetivo
function meta(){
  const s=(c,x,z)=>[c,x,z];let m
  if(E.cap===0)m=s('Llega al muelle sin que te vean',E.bx,E.bz);else if(E.cap===1)m=s('Sal de la bahía',31.1,36.6);else if(E.cap===2)m=s(E.pie?'Mira quién hay en la isla':'Rema hasta la isla',66,20.4)
  else if(E.cap===3){if(!E.nilo)m=s('Habla con el niño de Cayo Palmera',66,20.4);else if(E.berta===1&&E.nc<3){const p=peces.filter(q=>q.q).sort((a,b)=>hypot(a.x-pos().x,a.z-pos().z)-hypot(b.x-pos().x,b.z-pos().z))[0];m=s('Consigue comida: '+E.nc+' de 3',p?.x??41.9,p?.z??58.7)}else m=s(E.berta?'Lleva la comida a Berta':'Busca a Berta en la cala',50.9,79.7)}
  else if(E.cap===4){if(E.nm<6){m=s('Reúne madera: '+E.nm+' de 6',...cerca('madera'))}else m=s('Pon la vela, junto a tu barco en tierra',E.bx,E.bz)}
  else if(E.cap===5)m=s('Navega a Punta Faro',113.8,74.4);else if(E.cap===6)m=E.nm<5?s('Madera para el faro: '+E.nm+' de 5',...cerca('madera')):s('Enciende el faro',112.4,72.9);else if(E.cap===7)m=E.pie?s('¡Al barco!',E.bx,E.bz):s('¡Piérdelos en la niebla!',NIEBLA.x,NIEBLA.z);else m=metaActos(s)
  return m
}
function cerca(t){const p=pos();let b=[pos().x,pos().z],d=1e9;COSAS.forEach((q,i)=>{if((q.t===t||(q.t==='cofre'))&&!vacia(i)){const e=hypot(q.x-p.x,q.z-p.z);if(e<d){d=e;b=[q.x,q.z]}}});return b}
function hud(){pasarDiario();const b=(i,v)=>{const e=$(i);e.lastChild.firstChild.style.transform=`scaleX(${clamp(v/100,0,1)})`;e.classList.toggle('low',v<25)};b('bv',E.vida);b('bc',E.comida);b('ba',E.agua);b('bb',E.casco);b('bf',E.calor);const frio=E.cap>=16&&(pos().z<ZN||E.calor<99);$('bf').hidden=!(frio||document.body.classList.contains('editar'));$('nc').textContent=E.nc;$('na').textContent=E.na;for(const k of['bars','eat','drink','bolsa'])$(k).hidden=E.cap<2&&!document.body.classList.contains('editar')}

// ---------- Quien se une a la Manada camina hasta el barco, contigo detrás, y salta a bordo. Lo que diga al llegar va en «dicen»
let paseo=null
// Camino por tierra en casillas de .4, estirado para que no haga escalones
function sendero(x,z,u,v){const p=[x,z];for(let r=.1;r<2&&!pisable(x,z);r+=.1)for(let a=0;a<6.28;a+=.4)if(pisable(p[0]+cos(a)*r,p[1]+sin(a)*r)){x=p[0]+cos(a)*r;z=p[1]+sin(a)*r;break}
  const S=.4,ok=(i,j)=>pisable(x+i*S,z+j*S),k=(i,j)=>i+','+j,q=[[0,0]],de={'0,0':null};let m=[1e9];for(let n=0;n<q.length&&n<9000;n++){const [i,j]=q[n],d=hypot(x+i*S-u,z+j*S-v);if(d<m[0])m=[d,i,j];if(d<1.3)break;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])if(!(k(i+a,j+b)in de)&&ok(i+a,j+b)&&(!a||!b||ok(i+a,j)&&ok(i,j+b))){de[k(i+a,j+b)]=[i,j];q.push([i+a,j+b])}}
  const r=[];for(let c=m.slice(1);c;c=de[k(...c)])r.unshift([x+c[0]*S,z+c[1]*S]);const libre=(a,b)=>{const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.15);for(let i=1;i<n;i++)if(!pisable(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true},f=[r[0]];for(let i=0;i<r.length-1;){let j=r.length-1;while(j>i+1&&!libre(r[i],r[j]))j--;f.push(r[j]);i=j}return x===p[0]&&z===p[1]?f:[p,...f]}
async function alBarco(k,dicen=[]){const g=gente[k],p=g.position,de=p.clone();foco=null;hablante=null;$('box').hidden=$('hud').hidden=true;soltar();parar();saltando=false;modo='paseo';const r=sendero(p.x,p.z,E.bx,E.bz)
  let L=0;for(let i=1;i<r.length;i++)L+=hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);g.sigue=1
  await new Promise(ok=>{const fin=()=>{const [x,z]=r.at(-1);p.set(x,SUELO,z);if(hypot(E.x-x,E.z-z)>2.4&&r.length>1){const [u,v]=r.at(-2),l=hypot(u-x,v-z)||1,q=min(1.2,l);[E.x,E.z]=[x+(u-x)/l*q,z+(v-z)/l*q]}cara=atan2(x-E.x,z-E.z);g.rotation.y=cara+PI;ok()};paseo={g,r,i:1,j:0,v:clamp(L/5,2.5,3.9),t:0,fin};sinPrisa=()=>paseo?.fin()});paseo=null;sinPrisa=null
  if(dicen.length){foco=p;await charla(dicen);foco=null;hablante=null;$('box').hidden=true;soltar();saltando=false}
  modo='paseo';suena('subir');await new Promise(ok=>{paseo={g,salto:0,x:p.x,z:p.z,fin:ok};sinPrisa=ok});paseo=null;sinPrisa=null;g.sigue=0;p.copy(de)}
function pasear(dt){const q=paseo,{g}=q,p=g.position,va_=(o,x,z,m)=>{const a=x-o.x,b=z-o.z,l=hypot(a,b);if(l<=m||!l){o.x=x;o.z=z;return true}o.x+=a/l*m;o.z+=b/l*m;return false}
  if(q.salto!==undefined){q.salto+=dt/.75;const k=min(1,q.salto),s=suave(k);p.set(q.x+(E.bx-q.x)*s,SUELO+(ola(E.bx,E.bz)+.35-SUELO)*k+sin(k*PI)*.95,q.z+(E.bz-q.z)*s);g.rotation.y=atan2(E.bx-q.x,E.bz-q.z);andar(g,3*(1-k),dt,'');vpie=0;return k<1||q.fin()}
  q.t+=dt;const t=q.r[q.i];if(t){if(hypot(t[0]-p.x,t[1]-p.z)>.05)g.rotation.y+=wrap(atan2(t[0]-p.x,t[1]-p.z)-g.rotation.y,PI*2)*min(1,dt*9);if(va_(p,...t,q.v*dt))q.i++}andar(g,t?q.v:0,dt,'')
  // Tú vas detrás, pisando por donde pasó
  const d=hypot(p.x-E.x,p.z-E.z),h=q.r[q.j],v=d>1.5&&q.t>.5?min(4.4,(d-1.1)*3):0;if(v&&h){cara+=wrap(atan2(h[0]-E.x,h[1]-E.z)-cara,PI*2)*min(1,dt*9);const o={x:E.x,z:E.z};if(va_(o,...h,v*dt)&&q.j<q.i-1)q.j++;[E.x,E.z]=[o.x,o.z]}vpie+=(v-vpie)*min(1,dt*10)
  if(!t&&q.t>.6||q.t>14)q.fin()}

// ---------- Cuadro a cuadro
const mira=new T.Vector3(),va=new T.Vector3(),c1=new T.Color();let zoom=8,panel=0,gris=E.cap===7?1:0
function colocar(dt=0){pasoZonas(mira,pos())
  vestir();yo.visible=!!E.pie;yo.position.set(E.x,SUELO-(muelle(E.x,E.z)&&!enPuerto(E.x,E.z)?.05:0),E.z);yo.rotation.y=cara;if(dt&&E.pie)andar(yo,modo==='juego'||paseo?vpie:0,dt,modo==='habla'&&hablante?.startsWith('Tú')?'habla':'')
  asentar(dt);flota(barca,casco.x,casco.z,casco.a);const t=barca.getObjectByName('tim');if(t){t.visible=!E.pie;const pe=modo==='pesca'&&pez?.q;cana.visible=hilo.visible=boya.visible=!!pe||capt.t<.25;if(dt)andar(t,0,dt,cana.visible?(capt.t<.25?'tira':'pesca'):modo==='habla'&&hablante?.startsWith('Tú')?'habla':E.nivel?'timon':'remo');if(cana.visible){const q=pe||capt,a=atan2(-(q.z-E.bz),q.x-E.bx)-E.bh;t.rotation.y=PI/2+a;lanzarHilo(t,q)}else t.rotation.y=PI/2
    if(t.remos&&dt)remar(t,dt);if(!E.pie)agarrar(t,dt)}
  if(dt)for(const o of remeros)andar(o,0,dt,modo==='habla'&&hablante===NOM[o.quien]?'habla':vel>5.2&&o.id0%5===0?'saluda':'')
  gente.nilo.visible=E.nilo!==2;gente.berta.visible=E.berta!==2
}
// Lo que se ve sigue a la física con suavidad: apretado contra una roca, el timón y la orilla pelean muchas veces por segundo y el barco temblaría
const casco={x:0,z:0,a:0}
function asentar(dt){const k=!dt||hypot(E.bx-casco.x,E.bz-casco.z)>3?1:min(1,dt*(ciar>0||E.pie?10:30));casco.x+=(E.bx-casco.x)*k;casco.z+=(E.bz-casco.z)*k;casco.a+=wrap(E.bh-casco.a,PI*2)*k}
// Los remos avanzan paso a paso (nunca «hora × velocidad»: al cambiar de velocidad, saltarían). Quietos, descansan fuera del agua
function remar(t,dt){const on=remando&&!E.pie&&(modo==='juego'||modo==='cine');t.rema=(t.rema||0)+((on?1:0)-(t.rema||0))*min(1,dt*(on?7:4));t.fase=((t.fase||0)+dt*t.rema*(2.6+min(4,abs(vel))*.5)*(vel<-.2?-1:1))%(PI*2);const f=t.fase,k=t.rema
  t.remos.forEach((q,i)=>{const [r,s]=q;girarRemo(r,s,f,k);if(E.pie||dt>.2)return
    r.updateWorldMatrix(true,false);const p=pt.set(0,-.07,s*1.7).applyMatrix4(r.matrixWorld),y=ola(p.x,p.z),d=p.y<y+.02;if(d===!!q[2]||k<.25)return q[2]=d&&q[2];q[2]=d
    // La pala entra: salpica y suena. La pala sale: gotea
    for(let n=0;n<(d?16:5);n++){const e=d?.5+Math.random()*1.1:.3;chispa(p.x+Math.random()*.4-.2,y+.05,p.z+Math.random()*.4-.2,-cos(E.bh)*e+Math.random()*1.6-.8,d?1.6+Math.random()*2.2:.5+Math.random()*.7,sin(E.bh)*e+Math.random()*1.6-.8,.45+Math.random()*.3,.15+Math.random()*(d?.2:.08),n%3?'#dff6fa':'#ffffff',8.5,.95)}
    onda(p.x,p.z,d?.8:.45);if(!i)suena(d?'remo':'remoSale',null,null,d?.5+vel*.12:.6+vel*.1)})}
const HONDO_REMO=.3
// Las manos van donde están los remos o la rueda del timón, no al revés
function agarrar(t,dt){if(t.pose!=='remo'&&t.pose!=='timon')return;(t.parent||barca).updateMatrixWorld(true);const q=t.pose==='timon'
  if(q&&t.rueda){const w=wrap(E.bh-(t.bh0??E.bh),PI*2);t.bh0=E.bh;if(dt>0)t.gira=(t.gira||0)+(clamp(w/dt*.5,-.55,.55)+sin(reloj*.7)*.07-(t.gira||0))*min(1,dt*5);t.rueda.rotation.x=t.gira||0;t.rueda.updateMatrixWorld()}
  for(const l of[0,1]){if(q){if(!t.rueda)return;const e=medida(t)/.62,a=l?-.95:.95;mano(t,l,t.rueda.localToWorld(pt.set(-.02,cos(a)*.24*e,sin(a)*.24*e)))}else{const [r,s]=t.remos[l?0:1];mano(t,l,r.localToWorld(pt.set(0,0,s*-.3)))}}}
const pt=new T.Vector3(),pb=new T.Vector3()
function lanzarHilo(t,q){ // la caña en la mano, el hilo curvo y la boya que se hunde cuando pican
  t.updateWorldMatrix(true,true);t.h[6].getWorldPosition(pt);const dx=q.x-pt.x,dz=q.z-pt.z,l=hypot(dx,dz)||1,al=capt.t<.25?1.15:.62;cana.position.copy(pt);cana.quaternion.setFromUnitVectors(ARR,pb.set(dx/l,al*1.6,dz/l).normalize());pt.addScaledVector(pb,1.6)
  const pica=pez&&abs(pez.m-pez.a-pez.w/2)<pez.w/2,by=ola(q.x,q.z)+.05-(pica?.13:0)+sin(reloj*3)*.03;boya.position.set(q.x,by,q.z);if(pica&&!q.pico)onda(q.x,q.z,.55);q.pico=pica;const p=hiloG.attributes.position;for(let i=0;i<13;i++){const k=i/12;p.setXYZ(i,pt.x+(q.x-pt.x)*k,pt.y+(by+.2-pt.y)*k-sin(k*PI)*(pica?.08:.45),pt.z+(q.z-pt.z)*k)}p.needsUpdate=true}
function cielo(){
  let i=0;while(i<HORAS.length-2&&HORAS[i+1][0]<=E.hora)i++;const a=HORAS[i],b=HORAS[i+1],k=(E.hora-a[0])/(b[0]-a[0]||1),l=(c,n)=>c.copy(a[n]).lerp(b[n],k)
  const g=c1.set('#22404f'),fr=suave((ZN+14-mira.z)/22)*(E.cap>=16?1:0),br=E.cap>=20&&mira.x<155?suave((mira.z-245)/22):0;horaV=E.hora;friV=fr;braV=br;l(mar.uH.value,1).lerp(g,gris*.7);l(mar.uO.value,2).lerp(g,gris*.4);const n=max(noche(E.hora),gris*.6);if(fr){mar.uH.value.lerp(c2.set(n>.5?'#1d3a66':'#3f7fa8'),fr*.7);mar.uO.value.lerp(c2.set(n>.5?'#4f86ad':'#a9dbe8'),fr*.7)}if(br){mar.uH.value.lerp(c2.set('#3b2740'),br*.5);mar.uO.value.lerp(c2.set('#b0583f'),br*.5)}
  l(hemi.color,3);l(hemi.groundColor,4);if(br)hemi.groundColor.lerp(c2.set('#a0452a'),br*.5);hemi.intensity=a[5]+(b[5]-a[5])*k;l(sol.color,6);sol.intensity=(a[7]+(b[7]-a[7])*k)*(1-gris*.45);scene.background.copy(mar.uH.value);luzU.uCi.value.copy(hemi.color);luzU.uNu.value=(1-n)*(1-gris)
  // El sol cruza el cielo: sombras largas al amanecer y al atardecer
  {const d=clamp((E.hora-.28)/.5,0,1),n1=noche(E.hora);sx=(-20+26*d)*(1-n1)-14*n1;sy=(18+16*sin(d*PI))*(1-n1)+34*n1;sz=(24-4*d)*(1-n1)+20*n1}
  charcoM.uniforms.uN.value=n;charcos.visible=halos.visible=n>.02;haloM.opacity=n*.3;vidrio.color.setRGB(.5+.5*n,.66+.12*n,.86-.42*n)
  const p=pos(),pd=(x,z)=>hypot(x-mira.x,z-mira.z);if(nf%8===0||modo==='telon'||modo==='menu'||modo==='cine'){cercaL=FAROLES.filter(f=>f[3]!==0).map(f=>[pd(f[0],f[2]),f]).sort((a,b)=>a[0]-b[0]).slice(0,7);if(cal>1)cercaV=VENTANAS.map(v=>[pd(v[0],v[2]),v]).sort((a,b)=>a[0]-b[0]).slice(0,4);const R=REFLEJOS.filter(f=>agua(f[0],f[2])<1).map(f=>[pd(f[0],f[2]),f]).sort((a,b)=>a[0]-b[0]);for(let i=1;i<NLZ;i++){const f=R[i-1];mar.uLz.value[i].set(...(f&&f[0]<34?[f[1][0],f[1][1],f[1][2],n*f[1][3]]:[0,-9,0,0]))}}
  luces.forEach(q=>q.intensity=0);mar.uLz.value[0].w=0;if(n>.05){const ch=cos(E.bh),sh=sin(E.bh);if(lampB){luces[0].position.set(E.bx+ch*lampB[0],1.9,E.bz-sh*lampB[0]);mar.uLz.value[0].set(E.bx+ch*lampB[0],lampB[1]+.1,E.bz-sh*lampB[0],E.cap?n:n*.3)}luces[0].intensity=E.cap?n*.75:n*.3
    if(E.cap<2||E.cap===25){const r=[...RONDAS].filter(r=>r.o.visible).sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z))[0];if(r){luces[1].position.set(r.x,2.2,r.z);luces[1].intensity=n*.55}}
    let j=2;for(const [d,f] of cercaL){if(j>5&&cercaV.length)break;if(j>7)break;const k=suave((19-d)/6);luces[j].position.set(f[0],f[1]+.8,f[2]);luces[j].intensity=n*.78*k*min(1.6,f[3]??1)*(1+sin(reloj*9+f[0])*.05);luces[j++].distance=f[3]>1.5?17:10.5}
    if(cal>1)for(const [d,v] of cercaV){if(j>7)break;luces[j].distance=6;luces[j].position.set(v[0]+sin(v[3])*1.1,SUELO+1.2,v[2]+cos(v[3])*1.1);luces[j++].intensity=n*.3*suave((19-d)/6)}}
}
let horaV=E.hora,friV=0,braV=0,sx=-14,sy=34,sz=20,cercaL=[],cercaV=[];const c2=new T.Color()
function ambiente(dt){
  const p=pos();gris+=((E.cap===7||E.cap===12?1:E.cap===14?.8:E.cap===13?.25:E.cap===19?.75:E.cap===22?.55:E.cap===38?.75:friV*.22)-gris)*min(1,dt*.6);mar.uA.value=.1+gris*.14;lluvia.visible=gris>.15&&friV<.1&&braV<.1;if(lluvia.visible){for(let i=0;i<NL;i++){const y=13-((rnd(i)*13+reloj*13)%13),x=mira.x+rnd(i+300)*34-17,z=mira.z+rnd(i+600)*34-17;llP.set([x,y,z,x+.1,y+.6,z+.1],i*6)}for(let k=0;k<3;k++)if(Math.random()<gris)onda(mira.x+Math.random()*30-15,mira.z+Math.random()*30-15,.25);llG.attributes.position.needsUpdate=true;lluvia.material.opacity=gris*.5}
  for(const e of estela){e.t+=dt;e.o.visible=e.t<2.2;if(e.o.visible){e.o.position.y=ola(e.o.position.x,e.o.position.z)+.07;e.o.scale.setScalar(.35+e.t*.55);e.o.material.opacity=.5*(1-e.t/2.2)}}
  // Cajas a la deriva: aparecen cerca, siempre en mar abierto
  if(E.cap>=2)for(const c of cajas){if(!c.on||hypot(c.x-p.x,c.z-p.z)>42){if(Math.random()<dt*.35||!c.x){const a=Math.random()*PI*2,r=17+Math.random()*20,x=p.x+cos(a)*r,z=p.z+sin(a)*r;if(agua(x,z)>1.5&&x>LIM.x0&&x<LIM.x1&&z>limZ()[0]&&z<limZ()[1]&&caja(x,z)>15){c.x=x;c.z=z;c.on=true}}}c.o.visible=c.on;if(c.on)flota(c.o,c.x,c.z,c.n+reloj*.1,2)}else cajas.forEach(c=>c.o.visible=false)
  peces.forEach((q,i)=>{if(!q.q&&(q.esp-=dt)<=0)q.q=3;const cerca=hypot(q.x-mira.x,q.z-mira.z)<26&&E.cap>=2,ve=q.q>0&&cerca,pi=modo==='pesca'&&pez?.q===q,su=max(0,1-(reloj-(q.susto??-9))/1.6)
    q.s.forEach((g,k)=>{g.visible=ve;if(!ve)return;const t=reloj*(.42+k*.035)+k*1.35+i*2,R=pi?.75:1.55,f=u=>[q.x+sin(u)*(R+k*.16)+sin(u*.37+k)*.4+su*cos(k*1.05)*3,q.z+sin(u*2+k*.5)*(R*.42)+cos(u*.6+k)*(R*.4)+su*sin(k*1.05)*3],[x,z]=f(t),[x2,z2]=f(t+.05);g.position.set(x,ola(x,z)+.055,z);g.rotation.y+=wrap(atan2(-(z2-z),x2-x)-g.rotation.y,PI*2)*min(1,dt*9);colear(g,(g.w=(g.w||0)+dt*(7+su*12))+k*2)})
    q.o.visible=false;if(!ve||pi)return;q.sal+=dt;const T0=3.4+i%3,d=1.05;if(q.sal>T0){const k=(q.sal-T0)/d,a=i*2.1+floor(reloj/9);if(!q.sp&&k<.2){q.sp=1;salpica(q.x-cos(a)*1.1,q.z+sin(a)*1.1,9,.7)}if(k>=1){q.sal=0;q.sp=0;salpica(q.x+cos(a)*1.1,q.z-sin(a)*1.1,12,.85)}else{q.o.visible=true;q.o.position.set(q.x+cos(a)*(k*2.2-1.1),sin(k*PI)*1.35-.05,q.z-sin(a)*(k*2.2-1.1));q.o.rotation.set(0,a,cos(k*PI)*1.05,'YZX');q.o.scale.setScalar(1.25);colear(q.o,reloj*22,.9)}}})
  // El pez que atrapas: sale del agua, vuela hasta la cubierta, colea y va al barril
  capt.t+=dt;capt.o.forEach((g,i)=>{g.visible=i===capt.c&&capt.ok&&capt.t<2.3;if(!g.visible)return;const k=clamp(capt.t/.95,0,1),s=capt.t-.95,y=(tim?.[1]??.6)+.2;if(k<1){const x=capt.x+(E.bx-capt.x)*k,z=capt.z+(E.bz-capt.z)*k;g.position.set(x,sin(k*PI)*2.7+y*k,z);g.rotation.set(0,atan2(-(E.bz-capt.z),E.bx-capt.x),cos(k*PI)*1.1+sin(k*20)*.12,'YZX');g.scale.setScalar(1.75);if(Math.random()<dt*50)chispa(x,g.position.y,z,0,.3,0,.6,.1,'#dff6fa',8)}
    else{if(!capt.ca){capt.ca=1;suena('coletazo')}g.position.set(E.bx,y+abs(sin(s*11))*.32*max(0,1-s)+ola(E.bx,E.bz),E.bz);g.rotation.set(PI/2*.8,g.rotation.y+dt*sin(s*14)*3,0,'YXZ');g.scale.setScalar(1.75*(1-suave((s-.85)/.45)))}colear(g,capt.t*(k<1?26:32),k<1?1.1:1.5*max(.2,1-s*.7))});if(capt.t<.1)capt.ca=0
  gaviotas.forEach((g,i)=>{const I=i<5?(mira.z<ZN?ISLAS[17]:ISLAS[i%3]).c[0]:PESCA[(i*3+floor(E.dia))%PESCA.length],c=i>6?[mira.x,mira.z]:I,a=reloj*(.3+i%3*.05)+i*1.7,r=4.5+i%4*1.3+sin(reloj*.23+i)*1.4;g.visible=noche(E.hora)<.5&&E.cap>=2&&hypot(c[0]-mira.x,c[1]-mira.z)<34;if(!g.visible)return;g.position.set(c[0]+cos(a)*r,5.2+i%3*.8+sin(reloj*.6+i)*.7,c[1]+sin(a)*r);g.rotation.set(.32,-a-PI/2,sin(reloj*.6+i+1.5)*.16,'YZX');volar(g,dt)})
  moverChispas(dt);for(const q of ondas){q.t+=dt;const v=q.t<1.3;q.o.visible=v;if(v){q.o.position.y=ola(q.o.position.x,q.o.position.z)+.07;q.o.scale.setScalar(q.f*(.15+q.t*1.25));q.o.material.opacity=.6*(1-q.t/1.3)}}
  climas(dt);if(lobezno){const v=E.lobo>0&&!(modo==='menu');lobezno.visible=v;if(v)seguirLobo(dt)}
  COSAS.forEach((q,i)=>{const v=vacia(i);q.fr.visible=!v;if(q.t==='madera')q.o.visible=!v;if(q.t==='cofre')q.o.children[0].material=v?apagado:solid})
  faroG.visible=E.cap>=7;faroG.rotation.y=reloj*.6;hazM.opacity=.1+.2*noche(E.hora)+gris*.12;caza.o.visible=E.cazador>0||E.cap===13||E.cap===14&&E.fin!==1||E.cap>14&&E.fin===2;andar(capitan,0,dt,modo==='habla'&&/Cazador|padre/.test(hablante||'')?'habla':'timon');ambienteActos(dt);vida(dt);bruma.children.forEach((o,i)=>o.position.y=.9+rnd(i)+sin(reloj*.5+i)*.3);if(E.cazador)flota(caza.o,caza.x,caza.z,caza.a,.5)
  for(const [k,g] of Object.entries(gente)){const d=hypot(E.x-g.position.x,E.z-g.position.z);if(!g.visible||hypot(g.position.x-mira.x,g.position.z-mira.z)>30)continue;if(g.sigue)continue;if(E.pie&&d<7)g.rotation.y+=wrap(atan2(E.x-g.position.x,E.z-g.position.z)-g.rotation.y,PI*2)*min(1,dt*5);andar(g,0,dt,modo==='habla'&&foco===g.position&&!hablante?.startsWith('Tú')&&!Object.values(NOM).some(n=>n===hablante&&n!==NOM[k])?'habla':E.pie&&d<6&&d>2.6?'saluda':'')}
}
// Nieve en el norte, ceniza junto al volcán, humo y brasas de las fogatas
let tcl=0
function climas(dt){const n=friV>.05?friV*(E.cap===19?34:15):braV>.05?braV*13:0;tcl+=dt*n;while(tcl>1){tcl--;const x=mira.x+Math.random()*34-17,z=mira.z+Math.random()*34-17;if(friV>.05)chispa(x+3,9+Math.random()*4,z+3,-1.1-gris*3,-2.1-Math.random(),-.6-gris*2,4.2,.1+Math.random()*.1,'#ffffff',0,.95);else chispa(x,.5+Math.random()*8,z,.5,Math.random()*.8-.5,-.3,3.4,.07+Math.random()*.09,Math.random()<.45?'#ff8a35':'#3a3038',0,.85)}
  if(Math.random()<dt*9)for(const [x,z,f] of [...FUEGOS,...HOGUERAS.filter(h=>h[2][3])]){if(hypot(x-mira.x,z-mira.z)>18)continue;chispa(x+Math.random()*.3-.15,.95,z+Math.random()*.3-.15,Math.random()*.4-.1,1.3+Math.random(),Math.random()*.4-.3,1.1,.09,'#ffb347',0,1);if(Math.random()<.5)chispa(x,1.5,z,.25,.9,-.15,2.6,.35,'#8b8fa6',0,.28,2.2)}
  if(E.pie&&vpie>1.5&&floor(yo.f/PI)!==floor((yo.f-dt*14)/PI)&&!enPuerto(E.x,E.z))for(let i=0;i<2;i++)chispa(E.x,SUELO+.06,E.z,Math.random()-.5,.6,Math.random()-.5,.45,.13,E.z<ZN?'#ffffff':'#e8cf9b',1.5,.5,1)}
// El lobezno te sigue en tierra y viaja en la cubierta
function seguirLobo(dt){if(!E.pie){lobezno.position.set(E.bx+cos(E.bh)*LARGO()*.33+sin(E.bh)*.2,ola(E.bx,E.bz)+(tim?.[1]||.6),E.bz-sin(E.bh)*LARGO()*.33+cos(E.bh)*.2);lobezno.rotation.y=E.bh;lobezno.tierra=0;return trotar(lobezno,0,dt)}
  if(!lobezno.tierra){lobezno.tierra=1;lobezno.position.set(E.x-.7,SUELO,E.z)}const dx=E.x-lobezno.position.x,dz=E.z-lobezno.position.z,d=hypot(dx,dz);if(d>9)lobezno.position.set(E.x,SUELO,E.z);let v=0;if(d>1.15){v=min(4.4,(d-1)*3.4);lobezno.position.x+=dx/d*v*dt;lobezno.position.z+=dz/d*v*dt;lobezno.rotation.y+=wrap(atan2(-dz,dx)-lobezno.rotation.y,PI*2)*min(1,dt*9)}lobezno.position.y=SUELO;trotar(lobezno,v,dt)
}
const apagado=new T.MeshLambertMaterial({color:'#6a5040'})
let ant=0,lento=0,nf=0,tg=0,ratio=1
function talla(){ren.setPixelRatio(ratio);ren.setSize(innerWidth,innerHeight,false);armarAcabado()}
// Tres distancias: cerca, normal y lejos. Con el botón de la lupa, pellizcando la pantalla, con la rueda o con la tecla Z
const aLoLejos=z=>min(z*[.68,1,1.45][AJ.zoom],15.5),NZOOM=['Cerca','Normal','Lejos'],verZoom=()=>{$('zoom').dataset.z=AJ.zoom;$('zoom').setAttribute('aria-label','Distancia de la cámara: '+NZOOM[AJ.zoom])}
function ponerZoom(n){n=clamp(n,0,2);if(modo!=='juego'||n===AJ.zoom)return;AJ.zoom=n;grabar();verZoom();suena('marca')}
verZoom();$('zoom').onclick=()=>ponerZoom((AJ.zoom+1)%3);$('cv').addEventListener('wheel',e=>{if(abs(e.deltaY)>3&&!(reloj-rueda_<.25)){rueda_=reloj;ponerZoom(AJ.zoom+Math.sign(e.deltaY))}},{passive:true})
let rueda_=-1,pizca=0;const dedos=new Map(),abiertos=()=>{const [a,b]=[...dedos.values()];return hypot(a[0]-b[0],a[1]-b[1])}
$('cv').addEventListener('pointerdown',e=>{dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===2)pizca=abiertos()});addEventListener('pointermove',e=>{if(!dedos.has(e.pointerId))return;dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size!==2||!pizca)return;const k=abiertos()/pizca;if(k>1.3||k<.77){ponerZoom(AJ.zoom+(k>1?-1:1));pizca=abiertos()}})
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{dedos.delete(e.pointerId);pizca=0});addEventListener('blur',()=>dedos.clear())
function camara(dt){
  if(modo==='habla'||cine&&modo==='telon')return platica(dt);if(cine)soltar()
  const p=pos(),as=innerWidth/innerHeight,h=modo==='habla';if(foco&&h)va.set((foco.x+p.x)/2,min(3,foco.y+.7),(foco.z+p.z)/2);else if(paseo)va.set((p.x+paseo.g.position.x)/2,.8,(p.z+paseo.g.position.z)/2);else if(E.pie)va.set(p.x,.8,p.z);else va.set(p.x+cos(E.bh)*vel*.45,.8,p.z-sin(E.bh)*vel*.45)
  const q=1-Math.exp(-dt*4);mira.lerp(va,q);const z=(h?(foco?.zoom||(foco===faroG.position?8:4.6)):aLoLejos(paseo?5.4:E.pie?7:bat.on?13:E.cap===38?15:peligro()?11.5:9.5+E.nivel*.4))*(as<.8?1.25:innerHeight<500?.82:1);zoom+=(z-zoom)*(1-Math.exp(-dt*2.5));const pn=h?$('box').offsetHeight:0;panel+=(pn/innerHeight*zoom-panel)*q
  tiembla=max(0,tiembla-dt);apuntar(as)
}
function apuntar(as,lado=0){
  Object.assign(cam,{left:(-1-lado)*zoom*as,right:(1-lado)*zoom*as,top:zoom-panel,bottom:-zoom-panel});cam.updateProjectionMatrix();const s=calm?0:tiembla*.35;cam.position.set(mira.x+60+sin(reloj*70)*s,mira.y+50,mira.z+60+sin(reloj*83)*s);cam.lookAt(mira.x+sin(reloj*70)*s,mira.y,mira.z+sin(reloj*83)*s)
  sol.position.set(mira.x+sx,sy,mira.z+sz);sol.target.position.set(mira.x,0,mira.z);marO.position.set(round(mira.x/CEL)*CEL,-mareaV,round(mira.z/CEL)*CEL)
}
// Si el teléfono no llega a 60, baja un poco la resolución. Si bajarla no ayudó, el freno es otro (ahorro de batería, por ejemplo): la devuelve y no insiste en un minuto
let quieto=0,previa=null
function medir(raw){if(raw>1)return;if(++nf>0)lento+=raw
  // Muy por debajo de lo jugable no se espera: suelta resolución ya
  if(nf===10&&lento>.7&&ratio>MAXR()*.5+.01){ratio=max(MAXR()*.5,ratio*.75);lento=0;nf=-6;previa=null;return talla()}
  if(nf<90)return;const m=lento/nf,ant_=previa;lento=0;nf=-8;previa=null;if(quieto)quieto--
  if(ant_&&m>ant_.m*.94&&m>.0195){ratio=ant_.r;quieto=40;return talla()}
  if(m>.0195&&!quieto&&ratio>max(.9,MAXR()*.7)+.01){previa={m,r:ratio};ratio=max(.9,MAXR()*.7,ratio*.87);return talla()}
  if(m>.026&&AJ.auto&&AJ.calidad>0){AJ.calidad--;grabar();ponerCalidad(AJ.calidad)}}
function simular(dt){ // reglas del juego, sin dibujar
  mover(dt);vigilar(dt);if(modo!=='juego')return;necesidades(dt);if(modo!=='juego')return;transitar();if(modo==='juego')cazar(dt);if(modo==='juego')pasoActos(dt)
}
function cuadro(n){
  requestAnimationFrame(cuadro);if(n-ant<10)return // pantallas de 120 Hz: a 60 se ve igual y el teléfono no se calienta
  const raw=(n-ant)/1000,dt=min(.05,raw);ant=n;reloj+=dt;mar.uT.value=reloj
  if(modo==='juego'){simular(dt);acc=buscar();accionTexto(acc?acc.t:'')
    const [t,x,z]=meta(),p=pos();if($('gt').textContent!==t)$('gt').textContent=t;$('arrow').style.display=isNaN(x)?'none':'';const a=x-p.x,b=z-p.z;$('arrow').style.transform=`rotate(${atan2((a-b)*.707,-(a+b)*.707*.51)}rad)`;aro.visible=!!acc&&acc.fn!==bajar;if(acc)aro.position.set(acc.x,E.pie?SUELO+.1:.35,acc.z);aro.scale.setScalar(1+sin(reloj*5)*.1);if((tg+=dt)>.25){tg=0;hud()}if(floor(reloj/6)!==floor((reloj-dt)/6))guardar()}
  else{aro.visible=false;if(modo==='pesca'){pez.t+=dt;const u=(pez.t*pez.v)%2;pez.m=(u<1?u:2-u)*100;$('fm').style.left=pez.m+'%'}if(modo==='habla')vigilar(dt)}
  verSaltar();if(modo==='cine'){cuadroCine(min(.1,raw));medir(raw)}else{if(modo==='menu')escenaMenu(min(.15,raw));else{if(paseo)pasear(dt);colocar(dt);cielo();ambiente(dt);camara(dt)}Son.cuadro(dt);medir(raw)}
  dibujar()
}

