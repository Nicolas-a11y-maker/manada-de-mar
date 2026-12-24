'use strict'
// Escenas de cine: la cámara baja a la altura de la gente y la historia se ve en vez de leerse.
// Una escena es una lista de planos. Cada plano: d (segundos), cam y ve (por dónde va la cámara y hacia dónde mira), abre (grados),
// hora, dicen ([segundo, quién, texto]; sin quién, narra), pasa(t,dt,c) mueve a los actores. negro: entra o sale desde negro
const curva=l=>l.length>1?new T.CatmullRomCurve3(l.map(p=>new T.Vector3(...p)),false,'centripetal'):{getPoint:(k,v)=>v.set(...l[0])}
const cielo3=new T.Mesh(new T.SphereGeometry(300,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},n:{value:0},t:luzU.uT},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 a,b;uniform float n,t;varying vec3 v;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
void main(){vec3 d=normalize(v);vec3 c=mix(a,b,smoothstep(-.02,.55,d.y));vec3 q=d*90.,i=floor(q);float e=h(i);vec3 f=fract(q)-.5;c+=n*step(.985,e)*smoothstep(.32,.0,length(f))*(.55+.45*sin(t*2.+e*900.))*smoothstep(.03,.25,d.y);gl_FragColor=vec4(c,1.);}`}))
cielo3.renderOrder=-1;cielo3.visible=false;cielo3.frustumCulled=false;scene.add(cielo3)
const c3=new T.Color(),c4=new T.Color()

// ---------- La casa por dentro. Está lejos de todo y solo existe mientras dura la escena
const CASA={x:-160,z:160}
function casaDentro(b){const {x,z}=CASA,y=SUELO;b.at(x,0,z)
  for(let i=0;i<13;i++)b.box(['#8a5a3c','#7c5036','#946443'][i%3],5.5,y-.1,-3+i*.5,20,.1,.48);b.box('#c9a27a',5.5,y,-2.6,20,3.6,.2).box('#b98f68',-3.4,y,0,.2,3.6,7)
  for(const u of[-3.2,-1.1,1.6,4,6.5])b.box(WD,u,y,-2.46,.16,3.6,.12);for(const w of[-2.3,.2,2.6])b.box(WD,-3.26,y,w,.12,3.6,.16);b.box(WD,5.5,y+1.95,-2.45,20,.14,.12)
  // Ventana con la noche afuera, cama, mesa con vela, baúl, red y fogón
  b.box(WD,.35,y+.78,-2.47,1.02,.98,.07).add(BX(),'#2c4d86',.35,y+1.27,-2.43,.86,.82,.03,0,0,0,1).box(WD,.35,y+.86,-2.4,.05,.82,.04).box(WD,.35,y+1.25,-2.4,.86,.05,.04).lit('#ffe9a8',.6,y+1.12,-2.405,.05,.05,.02)
  b.box(WD,2.7,y,-1.6,1.9,.34,1.1).box(CR,2.7,y+.34,-1.6,1.82,.14,1.02).box('#7f8fb8',2.98,y+.4,-1.6,1.28,.12,1.06).add(SP(8),'#ffffff',1.98,y+.54,-1.6,.22,.1,.36)
  b.box(WL,-1.35,y+.62,-1.75,1.1,.08,.75);for(const u of[-1.8,-.9])for(const w of[-2.02,-1.48])b.box(WD,u,y,w,.08,.62,.08);b.add(CY(1,1,8),CR,-1.55,y+.78,-1.75,.05,.18,.05).lit('#ffd27a',-1.55,y+.93,-1.75,.05,.12,.05);b.add(CY(1,.8,8),'#6fb3a8',-1.1,y+.76,-1.65,.09,.13,.09).box(CR,-1.2,y+.7,-1.95,.34,.03,.24,.3)
  b.box('#6b6f8a',-3,y,.3,.7,1.15,1.5).box('#8b8fa6',-2.95,y+1.15,.3,.85,.16,1.7).box('#7b7f95',-3.1,y+1.3,.3,.5,2.3,.9).box('#1c1418',-2.7,y+.05,.3,.14,.8,.95);for(let k=0;k<3;k++)b.add(CY(1,1,6),WD,-2.56,y+.1+(k===2?.12:0),.3+(k-1)*.12*(k<2?1:0),.06,.6,.06,PI/2,.2*k)
  b.add(CY(0,1,7),'#ff8a35',-2.56,y+.38,.3,.17,.5,.2,0,0,0,1).add(CY(0,1,6),'#ffd76a',-2.53,y+.33,.3,.09,.34,.11,0,0,0,1)
  b.box(WD,1.35,y,-2.2,.62,.4,.4).box(WL,1.35,y+.4,-2.2,.66,.08,.44).box('#ffc857',1.35,y+.3,-1.99,.1,.12,.03);barrel(b,-2.75,y,-1.95,.34);b.box('#a34c4c',.1,y,.35,2.7,.02,1.7).box('#d9a066',.1,y+.004,.35,2.4,.02,1.4);b.at()}

// ---------- Actores: se arman al empezar y se quitan al terminar
const REPARTO={padre:{c:'#a32638',s:.8,hc:'#4b2a22',mg:'#7d1d2c'},lejos:{...ROPA,s:.8},cria:{c:'#b98a5a',s:.47,hc:'#4b2a22'},criaC:{...ROPA,s:.47,gr:1.3},heroe:ROPA,g1:{h:'guard',c:'#3d5a98',s:.8,torch:1},g2:{h:'guard',c:'#3d5a98',s:.8,torch:1},v1:{c:'#6fb3a8',s:.7,k:3},v2:{c:'#d9a066',s:.72,k:2,h:'band',hc:'#7f8fb8'}}
// Pone a alguien en su sitio mirando hacia un ángulo (0 mira a +z)
const pon3=(g,x,z,a,y=SUELO)=>{g.visible=true;g.position.set(x,y,z);g.rotation.y=a}
// Camina en línea recta de A a B desde el segundo t0, a v por segundo; se queda en B
function camina(g,A,B,v,t,dt,pose='',t0=0){const l=hypot(B[0]-A[0],B[1]-A[1]),r=clamp((t-t0)*v/l,0,1),va_=r>0&&r<1;pon3(g,A[0]+(B[0]-A[0])*r,A[1]+(B[1]-A[1])*r,atan2(B[0]-A[0],B[1]-A[1]),SUELO-(muelle(g.position.x,g.position.z)&&g.position.x>PX+.2?.06:0));andar(g,va_?v:0,dt,pose)
  const n=floor(g.f/PI);if(va_&&n!==g.paso)Son.pisa(g.position.x,g.position.z,.4+v*.12);g.paso=n;return !va_}

const IN=[-9.8,-8],CASA_=(x,y,z)=>[CASA.x+x,SUELO+y,CASA.z+z]
const COMIENZO=[
 // El faro encendido, desde el agua
 {d:7.5,hora:.782,abre:42,faro:1,foco:22,negro:'entra',mira:[84,52],cam:[[104,1.1,66],[99.5,1.5,63]],ve:[[86,5.4,51],[84.5,5.2,50.6]],dicen:[[1.2,'','Hace diez años, en esta costa había un faro que nunca se apagaba.']]},
 // Del mar al muelle, entre las casas, hasta una ventana con luz
 {d:10,hora:.8,abre:46,faro:1,mira:null,cam:[[33,1.5,7.4],[23,1.4,5.4],[15.5,1.75,3.4],[9.5,1.8,2.4],[4.2,1.75,2.3],[2.1,1.65,3],[1,1.55,3.9],[-1.6,1.4,3.9],[-3.7,1.3,2.5]],ve:[[15,1.7,3.6],[9,1.7,2.6],[4,1.6,2],[-.5,1.5,3.6],[-3,1.45,3],[-4,1.35,1.2],[-4.4,1.25,.8],[-4.49,1.22,.6]],dicen:[[6.4,'','En esta casa vivíamos mi padre y yo.']],
  pasa(t,dt,c){camina(c.a.v1,[2.4,1.4],[9.5,1.5],1.1,t,dt);camina(c.a.v2,[-1.9,-3.6],[-1.8,1.1],1,t,dt,'',2);if(t>5&&!c.p.ladra){c.p.ladra=1;suena('prende')}}},
 // Adentro: la capucha
 {d:9.4,hora:.93,abre:36,dentro:1,cam:[CASA_(1.9,1.05,3.1),CASA_(1.25,.85,2.3)],ve:[CASA_(-.1,.72,.2),CASA_(-.06,.66,.25)],dicen:[[.7,'Tu padre','Ven, lobezno. Esto es tuyo.','padre'],[6.1,'Tú','¡Me queda enorme!','criaC']],
  pasa(t,dt,c){const {padre,cria,criaC}=c.a,g=c.gorro,puesta=t>4.7;pon3(padre,CASA.x-.46,CASA.z+.2,1.25);andar(padre,0,dt,'rodilla');
   const x=CASA.x+.16,q=puesta?criaC:cria;pon3(q,x,CASA.z+.3,-1.05);(puesta?cria:criaC).visible=false;andar(q,0,dt,'');if(puesta)q.h[2].rotation.z+=sin((t-4.7)*13)*.16*max(0,1-(t-4.7));q.h[2].rotation.x-=puesta?.12:.16
   // La capucha va de las manos del padre a la cabeza
   const k=suave((t-3)/1.6);g.visible=!puesta;g.position.set(CASA.x-.1+.26*k,SUELO+.52+sin(k*PI)*.34,CASA.z+.5-.2*k);g.rotation.set(0,-1.05*k+.6*(1-k),0);if(puesta&&!c.p.tela){c.p.tela=1;suena('tela')}}},
 {d:4.6,hora:.93,abre:30,dentro:1,cam:[CASA_(-.62,.92,1.28)],ve:[CASA_(.14,.62,.28),CASA_(.14,.66,.28)],dicen:[[.6,'Tú','¿Cuándo vuelves?','criaC']],
  pasa(t,dt,c){pon3(c.a.padre,CASA.x-.46,CASA.z+.2,1.25);c.a.padre.visible=false;c.gorro.visible=false;pon3(c.a.criaC,CASA.x+.16,CASA.z+.3,-.75);andar(c.a.criaC,0,dt,'');c.a.criaC.h[2].rotation.x-=.3}},
 {d:6,hora:.93,abre:30,dentro:1,negro:'sale',cam:[CASA_(.62,.86,1.7),CASA_(.52,.88,1.55)],ve:[CASA_(-.44,.92,.2)],dicen:[[.5,'Tu padre','Mientras el faro esté encendido, sabré volver.','padre']],
  pasa(t,dt,c){pon3(c.a.padre,CASA.x-.46,CASA.z+.2,.85);andar(c.a.padre,0,dt,'rodilla');c.a.criaC.visible=c.gorro.visible=false}},
 // El muelle: se va
 {d:6.2,tema:'triste',hora:.95,abre:38,faro:1,negro:'entra',mira:[17,4],cam:[[24.5,1.15,7.6],[23.4,1.3,7]],ve:[[16.4,1.15,4],[17.6,1.15,4]],dicen:[[1,'','Esa noche se fue al mar.']],
  pasa(t,dt,c){camina(c.a.lejos,[12.4,4],[18.2,4.1],1.25,t,dt);if(camina(c.a.criaC,[10.8,3.7],[16.2,3.75],1.2,t,dt))c.a.criaC.rotation.y=1.5}},
 {d:11.5,hora:.95,abre:34,faro:1,foco:9,mira:[21,6],negro:'sale',cam:[[16.1,1.5,3],[16.3,1.42,3.05]],ve:[[26,2.1,9.2],[26,2.2,9.4]],dicen:[[.8,'','Yo me quedé mirando la luz.'],[6.6,'','Y entonces, el faro se apagó.']],
  pasa(t,dt,c){const b=c.barca,v=1.35;vel=v;remando=1;b.a=-.6;b.x=21.4+cos(b.a)*v*t;b.z=6.3-sin(b.a)*v*t;pon3(c.a.criaC,18.7,4.25,atan2(b.x-18.7,b.z-4.25),SUELO-.06);andar(c.a.criaC,0,dt,t>.6&&t<4.4?'saluda':'')
   // Titila y se apaga
   c.faro=t<5?1:t<5.9?(sin(t*31)>.1?1:.25):0;if(t>5.9&&!c.p.off){c.p.off=1;suena('fallo')}}},
 // Diez años después: la misma calle
 {d:7.6,tema:'misterio',hora:.05,abre:40,negro:'entra',mira:[-4,2],cam:[[-1,.95,3.5],[-.9,1.25,3.2]],ve:[[-4,1.1,2]],sigue:'heroe',relleno:1,dicen:[[1,'','Diez años después, la capucha ya me queda bien.']],
  pasa(t,dt,c){if(camina(c.a.heroe,[-9.4,2.1],[-3.2,2.1],1.15,t,dt))c.a.heroe.rotation.y=1.2}},
 {d:6,hora:.05,abre:42,relleno:1,tema:'sigilo',mira:[-2,1],cam:[[-.9,1.15,4.4],[-1,1.2,3.9]],ve:[[-2.1,1.15,-1],[-2.1,1.25,.6]],dicen:[[.9,'Guardia','¡El gobernador ha muerto! ¡Busquen la capucha roja!','g1']],
  pasa(t,dt,c){if(!c.p.off){c.p.off=1;suena('campana');suena('alerta')}camina(c.a.g1,[-2.3,-5.4],[-2.1,.9],3.3,t,dt,'antorcha');camina(c.a.g2,[-1.5,-8.4],[-1.4,-1],3.1,t,dt,'antorcha');c.luz=c.a.g1.position}},
 {d:5.4,hora:.05,abre:32,relleno:1,tema:'sigilo',mira:IN,cam:[[-8.35,1.5,-7.05],[-8.5,1.5,-7.15]],ve:[[-9.8,1.45,-8]],dicen:[[.6,'Tú','La capucha roja es la mía. Y yo no he hecho nada.','heroe']],
  pasa(t,dt,c){pon3(c.a.heroe,...IN,.95);andar(c.a.heroe,0,dt,c.a.heroe.dice?'habla':'')}},
 // La cámara sube hasta la vista de siempre: ya estás jugando
 {d:3.4,hora:.05,sube:1,tema:'sigilo',mira:IN,cam:[[-8.5,1.5,-7.15]],ve:[[-9.8,1.45,-8]],abre:32,relleno:1,rondas:1,pasa(t,dt,c){pon3(c.a.heroe,...IN,.95);andar(c.a.heroe,0,dt,'')}}]

// ---------- El proyector
// Devuelve true si se vio entera y false si se saltó. Con «volver», al terminar regresa al menú
function pelicula(planos,volver){return new Promise(ok=>{
  const real=E,g=new T.Group(),a={};scene.add(g);for(const k in REPARTO){a[k]=muneco({...REPARTO[k],fino:1},g);a[k].visible=false}
  const casa=new Build(SUELO);casaDentro(casa);const cg=casa.done(g),go=new Build();for(const m of capa3('capucha',1,1.3))go.piel(m,ROPA.c);const gorro=new T.Group(),gm=go.done(gorro);gm.position.y=-1.4*.47;gm.scale.setScalar(.47);g.add(gorro);gorro.visible=false
  const luz=new T.Sprite(new T.SpriteMaterial({map:luzT,color:'#ffc36a',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));luz.position.set(83.4,SUELO+6.2,50.4);g.add(luz)
  E=nuevo();armarBarca();E=real;gris=0;Son.callar();$('menu').hidden=$('ver').hidden=$('hud').hidden=$('box').hidden=$('toast').hidden=true;cuerpo.remove('hundir');menu.ajustes=0;parar();modo='cine'
  cine={planos,i:-1,t:0,p:{d:0},a,g,cg,gorro,destello:luz,faro:0,barca:{x:17.6,z:6.3,a:0},foco:5,tema:'recuerdo',dice:null,
    fin(vista){if(!cine)return;scene.remove(g);g.traverse(o=>{o.geometry?.dispose();if(o.isSprite)o.material.dispose();o.skeleton?.dispose?.()});marO.visible=true;faroG.scale.setScalar(1);sol.castShadow=cal>0;E=real;recoger();gente.tomas.visible=bruma.visible=true
      if(volver)ola2(null,()=>{armarBarca();abrirMenu(4)});else{armarBarca();cara=.95;const p=pos();mira.set(p.x,.8,p.z);zoom=7*(innerWidth/innerHeight<.8?1.25:innerHeight<500?.82:1);panel=0;modo='telon';colocar();cielo();ambiente(0);vigilar(0);apuntar(innerWidth/innerHeight)}ok(vista)}}
  $('cine').hidden=false;otroPlano(cine);cuadroCine(0)})}
// Al terminar cualquier escena, la cámara de siempre recupera lo suyo
function recoger(){cine=null;sombraM.visible=barca.visible=true;Son.callar();cielo3.visible=false;marO.scale.setScalar(1);vel=remando=0;lento=nf=0;camC.clearViewOffset();$('cine').hidden=true}
// Cada frase espera a que acabe la anterior, y el plano dura lo que dure la voz
function preparar(p){let f=0;p.dicen=(p.dicen||[]).map(l=>{const [s,q,x0,k]=typeof l==='string'?[.8,'',l]:l,x=cine?.vivo?adapta(x0):x0,t0=max(s,f),d=q?x.length/21+.5:Son.dura(x);f=t0+d+.45;return[t0,q,x,k,d]});p.d=max(p.d||0,f+(p.negro==='sale'?.7:.2));return p}
function otroPlano(c){const q=c.planos[++c.i];if(!q)return c.fin(true);const p=c.p=preparar({...q});if(p.cam)Object.assign(p,{cc:curva(p.cam),cv:curva(p.ve)});c.t=0;c.luz=null;c.barca=c.vivo?null:{x:17.6,z:6.3,a:0};c.faro=p.faro||0;if(p.tema&&p.tema!==c.tema||!c.i){c.tema=p.tema||c.tema;Son.forzar(c.tema)}for(const k in c.a){c.a[k].visible=false;c.a[k].dice=0;c.a[k].pose=undefined;c.a[k].de=null}if(c.gorro)c.gorro.visible=false;c.dice=null;$('sub').textContent=$('quien').textContent='';$('cine').className=p.sube?'abre':''}
const ojoC=new T.Vector3(),veC=new T.Vector3(),ISO=new T.Vector3(60,50,60).normalize(),SOBRE=new T.Vector3(.1,1.9,-.35),dir0=new T.Vector3()
function cuadroCine(dt){
  const c=cine,p=c.p,real=E,as=innerWidth/innerHeight;c.t+=dt;const t=c.t;if(t>=p.d){otroPlano(c);return cine&&cuadroCine(0)}
  const k=t/p.d,s=calm?1:p.cam?.length>2?suave(k)*.55+k*.45:k;if(p.cc){p.cc.getPoint(s,ojoC);p.cv.getPoint(s,veC)}p.pasa?.(t,dt,c);if(p.sigue){const q=c.a[p.sigue].position;veC.set(q.x,veC.y,q.z)}
  // Lo que dicen: el texto sale completo, y la boca y la voz van a su paso
  const l=[...(p.dicen||[])].reverse().find(q=>t>=q[0]);if(l){const n=floor((t-l[0])*21);if(c.dice!==l){c.dice=l;$('quien').textContent=l[1];$('sub').textContent=l[2];$('sub').className=l[2].length>105?'largo':'';c.n=-1;if(!l[1])Son.narrar(l[2])}
    const habla=n<l[2].length;if(l[1]&&habla&&n!==c.n)Son.hablar(l[3]==='criaC'?'Niño':l[1],l[2],n);c.n=n;const g=c.a[l[3]]||gente[l[3]];if(g)g.dice=habla?1:0}
  $('negro').style.opacity=max(p.negro==='entra'?1-t/.9:0,p.negro==='sale'?1-(p.d-t)/.8:0)
  // Durante el cuadro, el estado es el de la escena; tu partida no se toca
  const dn=p.dentro;if(c.vivo)enVivo(c,p,t,s,real);else{E={...nuevo(),hora:p.hora,bx:c.barca.x,bz:c.barca.z,bh:c.barca.a,pie:p.sube&&k>.5?1:0};if(E.pie){c.a.heroe.visible=false;cara=.95}}if(p.mira)mira.set(p.mira[0],.8,p.mira[1]);else if(dn)mira.set(CASA.x,.8,CASA.z);else mira.set(ojoC.x+(veC.x-ojoC.x)*.5,.8,ojoC.z+(veC.z-ojoC.z)*.5)
  colocar(dt);if(!c.vivo){barca.getObjectByName('tim').visible=!!c.barca.a;gente.tomas.visible=bruma.visible=false}if(p.rondas)vigilar(dt);else for(const q of [...RONDAS,...LANCHAS])q.o.visible=q.c.visible=false
  cielo();ambiente(dt);p.tras?.(t,dt,c);Son.cuadro(dt);cercanas(mira.x,mira.z);const hr=E.hora;E=real
  // Cámara
  let abre=as<1?min(68,Math.atan(Math.tan(p.abre*PI/360)*.9/max(as,.42)*.72)*360/PI):p.abre*1.2
  if(p.sube){const Z=7*(as<.8?1.25:innerHeight<500?.82:1),u=calm?1:suave(k*1.12),f0=Math.tan(abre*PI/360),q=calm?1:suave((k-.12)/.8);dir0.copy(ojoC).sub(veC);const S=dir0.length()*f0;dir0.normalize();ojoC.copy(dir0).multiplyScalar((1-u)**2).addScaledVector(SOBRE,2*u*(1-u)).addScaledVector(ISO,u*u).normalize();veC.lerp(va.set(IN[0],.8,IN[1]),u);const f=f0*(.05/f0)**q;abre=Math.atan(f)*360/PI;ojoC.multiplyScalar(S*(Z/S)**(calm?1:suave((k-.1)/.86))/f).add(veC)}
  Object.assign(camC,{fov:abre,aspect:as});camC.position.copy(ojoC);camC.lookAt(veC);camC.updateProjectionMatrix();camC.updateMatrixWorld();c.foco=p.foco||ojoC.distanceTo(veC)
  c.destello.visible=c.faro>0;{const e=(8+sin(reloj*1.2)*.8)*c.faro*min(1,ojoC.distanceTo(c.destello.position)/22);c.destello.scale.setScalar(max(.01,e))}if(c.faro){faroG.visible=true;hazM.opacity=.34*c.faro}
  if(c.vivo)return luzCine(hr,.6,1)
  // Luz, cielo y mar de cine
  luzCine(p.hora);cielo3.visible=!dn;marO.visible=!dn;marO.scale.setScalar(p.sube&&k>.6?1:3);marO.scale.y=1
  marO.position.set(round(mira.x/CEL)*CEL,0,round(mira.z/CEL)*CEL);sol.position.set(mira.x+sx,sy,mira.z+sz);sol.target.position.set(mira.x,0,mira.z)
  faroG.visible=c.faro>0;faroG.scale.set(2.6,1,1);hazM.opacity=.34*c.faro;c.cg.visible=!!dn
  if(dn){sol.castShadow=false;sol.intensity=.1;hemi.intensity=.34;hemi.color.set('#ffd9b0');hemi.groundColor.set('#6a4a3a');luces.forEach(q=>q.intensity=0);const v=1+sin(reloj*9)*.05+sin(reloj*23)*.03;luces[0].position.set(CASA.x-2.1,SUELO+.8,CASA.z+.9);luces[0].distance=9;luces[0].intensity=1.25*v;luces[1].position.set(CASA.x+1.6,SUELO+1.9,CASA.z+2.1);luces[1].distance=8;luces[1].intensity=.75
    if(Math.random()<dt*14)chispa(CASA.x-2.5,SUELO+.5,CASA.z+.3+Math.random()*.3-.15,Math.random()*.2,.9+Math.random()*.6,Math.random()*.2-.1,.9,.03,'#ffb347',0,1);if(Math.random()<dt*3)suena('chispa',null,null,.5)}
  else{sol.castShadow=cal>0
    // Tan de cerca, faroles y ventanas queman el suelo: se bajan y vuelven a lo normal cuando la cámara sube. Una luz suave junto a la cámara alumbra la cara
    const b=p.sube?.5+.5*suave((k-.45)*2):.5;luces.forEach(q=>q.intensity*=b);charcoM.uniforms.uN.value*=b;if(p.relleno){luces[0].position.set(ojoC.x,min(ojoC.y,2)+.4,ojoC.z);luces[0].distance=6;luces[0].intensity=.5*(p.sube?1-suave(k*2):1)}
    if(c.luz){luces[1].position.set(c.luz.x+.3,2.2,c.luz.z+.6);luces[1].distance=9;luces[1].intensity=.45}}
}
// El cielo que se ve de frente. b baja faroles y ventanas, que de cerca queman; r enciende una luz suave junto a la cámara para ver las caras
const DIA=[['#ff9d6e','#3a4f8f'],['#bfe3ef','#4f93c9'],['#8fa3b0','#5d7384']]
function luzCine(h,b,r){const n=noche(h),d=suave((min(h-.27,.72-h))/.08),U=cielo3.material.uniforms;U.a.value.set(DIA[0][0]).lerp(c3.set(DIA[1][0]),d).lerp(c3.set(DIA[2][0]),gris*.8).lerp(c3.set('#4b78b8'),n);U.b.value.set(DIA[0][1]).lerp(c4.set(DIA[1][1]),d).lerp(c4.set(DIA[2][1]),gris*.8).lerp(c4.set('#0c1a3c'),n);U.n.value=n*(1-gris);mar.uCi2.value.copy(U.a.value).multiplyScalar(.82);cielo3.position.copy(ojoC);cielo3.visible=true;scene.background.copy(U.a.value)
  if(!b)return;marO.scale.set(3,1,3);marO.position.set(round(mira.x/CEL)*CEL,-mareaV,round(mira.z/CEL)*CEL);sol.position.set(mira.x+sx,sy,mira.z+sz);sol.target.position.set(mira.x,0,mira.z);luces.forEach(q=>q.intensity*=b);charcoM.uniforms.uN.value*=b
  luces[0].position.set(ojoC.x,min(ojoC.y,2.4)+1.1,ojoC.z);luces[0].distance=max(6,ojoC.distanceTo(veC)*1.9);luces[0].intensity=r*(.22+.36*n)}
const saltarCine=()=>cine?.fin?.(false)
$('salta').onclick=saltarCine;addEventListener('keydown',e=>{if(cine?.fin&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();saltarCine()}},true)
