'use strict'
// Escenas de cine: la cámara baja a la altura de la gente y la historia se ve en vez de leerse.
// Una escena es una lista de planos. Cada plano: d (segundos), cam y ve (por dónde va la cámara y hacia dónde mira), abre (grados),
// hora, dicen ([segundo, quién, texto]; sin quién, narra), pasa(t,dt,c) mueve a los actores. negro: entra o sale desde negro
const curva=l=>l.length>1?new T.CatmullRomCurve3(l.map(p=>new T.Vector3(...p)),false,'centripetal'):{getPoint:(k,v)=>v.set(...l[0])}
// El borde del papel nunca es recto: se rompe distinto cada vez que se abre el juego
{const q=[],l=(n,f)=>{for(let i=0;i<n;i++)q.push(f(i/n,Math.random()))};l(22,(t,r)=>`${t*100}% ${r*5}px`);l(9,(t,r)=>`calc(100% - ${r*6}px) ${t*100}%`);l(22,(t,r)=>`${100-t*100}% calc(100% - ${r*6}px)`);l(9,(t,r)=>`${r*6}px ${100-t*100}%`);document.documentElement.style.setProperty('--roto',`polygon(${q})`)}
// Una frase nueva. La que estaba en el cielo se la lleva el viento, y las palabras salen al paso de la voz
function escribir(c,l){const p=$('sub').parentNode,g=c.a[l[3]]||gente[l[3]],nota=!!l[1];if(!calm&&$('sub').textContent&&!p.classList.contains('papel')){const v=p.cloneNode(true);v.classList.add('vuela');v.removeAttribute('aria-live');v.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));v.querySelectorAll('i').forEach(e=>e.style.animation='none');v.onanimationend=()=>v.remove();p.parentNode.append(v)}
  p.className=nota?'papel muda':'';p.style.transform='';$('quien').textContent=l[1];const w=l[2].split(' '),k=nota?0:min(.42,Son.dura(l[2])*.92/w.length);$('sub').replaceChildren(...w.flatMap((x,i)=>{const e=document.createElement('i');e.textContent=x;e.style.setProperty('--i',nota?i*.045:i*k);return i?[' ',e]:[e]}));c.nota=nota?{g,w:p.offsetWidth,h:p.offsetHeight}:null}
// Pone el papel cerca de la cabeza de quien habla, sin taparle la cara: arriba si cabe, si no al lado, y si no debajo de la barbilla
const cab=new T.Vector3()
function ponerNota(c,dt){const n=c.nota;if(!n)return;const W=innerWidth,A=innerHeight,p=$('sub').parentNode,o=n.g?.h?.[2],m=10,to=(W>A?8:52);let x=W/2,y=A*.4,r=W*.08,ve=false;if(o){o.getWorldPosition(cab);cab.y+=.2*(medida(n.g));const d=cab.distanceTo(ojoC);cab.project(camC);x=(cab.x+1)/2*W;y=(1-cab.y)/2*A;r=A*.3*medida(n.g)/(d*Math.tan(camC.fov*PI/360))/2*1.35;ve=cab.z<1&&x>0&&x<W&&y>0&&y<A}
  let X,Y,cx,cy,cr;if(!ve){X=(W-n.w)/2;Y=to}else if(y-r-n.h-16>=to){X=x-n.w*.45;Y=y-r-n.h-16;cr=0}else if(max(x-r,W-x-r)>n.w+26){const d=W-x>x;X=d?x+r+18:x-r-n.w-18;Y=y-n.h*.45;cr=d?90:-90}else{X=x-n.w/2;Y=y+r*1.5;cr=180}
  X=clamp(X,m,W-n.w-m);Y=clamp(Y,to,A-n.h-m);const f=n.x===undefined?1:min(1,dt*7);n.x=(n.x??X)+(X-(n.x??X))*f;n.y=(n.y??Y)+(Y-(n.y??Y))*f;p.style.transform=`translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px)`;p.classList.toggle('muda',!ve);if(ve)punta(p,x-n.x,y-n.y,n.w,n.h,cr)}
function punta(p,x,y,w,h,cr){const s=p.style;s.setProperty('--cx',(cr===90?-6:cr===-90?w+6:clamp(x,30,w-30)).toFixed(0)+'px');s.setProperty('--cy',(cr===0?h+3:cr===180?-3:clamp(y,26,h-26)).toFixed(0)+'px');s.setProperty('--cr',cr+'deg')}
// El cielo de las escenas: sol o luna, nubes que se mueven y se encienden por el lado de la luz, y montañas azules al fondo
const cielo3=new T.Mesh(new T.SphereGeometry(300,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,defines:{NUBES:4},uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},n:{value:0},g:{value:0},t:luzU.uT,uAz:luzU.uAz,s:mar.uSol,sc:{value:new T.Color()},nc:{value:new T.Color()},ns:{value:new T.Color()},mo:{value:new T.Color()},se:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 a,b,s,sc,nc,ns,mo;uniform float n,t,g,se;varying vec3 v;
${RUIDO}
float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float nube(vec2 p){vec3 q=vec3(p,t*.018+se);return ruido(q)*.52+ruido(q*vec3(2.1,2.1,1.)+7.)*.27+ruido(q*vec3(4.5,4.5,1.)+3.)*.14+(NUBES>3?ruido(q*vec3(9.3,9.3,1.)+1.)*.07:.035);}
void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(a,b,smoothstep(.0,.6,y));c=mix(c,mix(a,vec3(1.),.22*(1.-n)),exp(-y*14.)*.7);float so=max(0.,dot(d,s));
 c+=sc*(pow(so,5.)*.16+pow(so,40.)*.3)*(1.-g);
 vec3 q=d*90.,i=floor(q);float e=h(i);vec3 f=fract(q)-.5;c+=n*(1.-g)*step(.985,e)*smoothstep(.32,.0,length(f))*(.55+.45*sin(t*2.+e*900.))*smoothstep(.03,.25,d.y);
 float ds=n>.5?smoothstep(.99905,.99925,so)*(.82+.18*ruido(d*70.)):smoothstep(.9985,.9992,so);c=mix(c,n>.5?vec3(.97,.96,.88):mix(sc,vec3(1.),.65)*1.15,ds*(1.-g));
 // Nubes de algodón: arriba sueltas, y un banco gordo cerca del horizonte
 if(d.y>.004){vec2 p=d.xz/(d.y+.16)*1.15+vec2(t*.012,se*3.);float m=nube(p),k=smoothstep(.5-g*.2,.66-g*.12,m+.06*smoothstep(.35,.05,d.y));
  if(k>.001){float l=clamp((m-nube(p+s.xz/max(.15,length(s.xz))*.16))*5.+.62,0.,1.);vec3 w=mix(ns,nc,l)+sc*pow(so,10.)*.35*(1.-k*.5);c=mix(c,w,k*smoothstep(.004,.07,d.y)*(.94-.25*n));}}
 // Montañas e islas que nunca se alcanzan, en dos filas
 float z=atan(d.z,d.x)*3.;for(int r=0;r<2;r++){float R=float(r),hh=(ruido(vec3(z*(1.6+R*1.3)+se+R*9.,R*5.,1.))-.44)*(.17-R*.05)+(ruido(vec3(z*(7.+R*4.),R*3.,4.))-.5)*.022;c=mix(c,mix(mo,a,.62-R*.24+.25*exp(-y*30.)),smoothstep(0.,.0035,hh-d.y));}
 gl_FragColor=vec4(c,1.);}`}))
cielo3.renderOrder=.6;cielo3.visible=false;cielo3.frustumCulled=false;scene.add(cielo3)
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

const IN=INICIO,CASA_=(x,y,z)=>[CASA.x+x,SUELO+y,CASA.z+z]
const COMIENZO=[
 // El faro encendido, desde el agua
 {d:7.5,hora:.782,abre:42,faro:1,foco:22,negro:'entra',mira:[113,73],cam:[[133,1.1,87],[128.5,1.5,84]],ve:[[115,5.4,72],[113.5,5.2,71.6]],dicen:[[1.2,'','Hace diez años, en esta costa había un faro que nunca se apagaba.']]},
 // Del mar al muelle, entre las casas, hasta una ventana con luz
 {d:10,hora:.8,abre:46,faro:1,mira:null,cam:[[33,1.5,7.4],[23,1.4,5.4],[15.5,1.75,4.3],[9.5,1.8,3.7],[4.2,1.75,2.3],[2.1,1.65,3],[1,1.55,3.9],[-1.6,1.4,3.9],[-3.7,1.3,2.5]],ve:[[15,1.7,3.6],[9,1.7,2.6],[4,1.6,2],[-.5,1.5,3.6],[-3,1.45,3],[-4,1.35,1.2],[-4.4,1.25,.8],[-4.49,1.22,.6]],dicen:[[6.4,'','En esta casa vivíamos mi padre y yo.']],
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
 {d:5.4,hora:.05,abre:32,relleno:1,tema:'sigilo',mira:IN,cam:[[IN[0]+1.45,1.5,IN[1]+.95],[IN[0]+1.3,1.5,IN[1]+.85]],ve:[[IN[0],1.45,IN[1]]],dicen:[[.6,'Tú','La capucha roja es la mía. Y yo no he hecho nada.','heroe']],
  pasa(t,dt,c){pon3(c.a.heroe,...IN,.95);andar(c.a.heroe,0,dt,c.a.heroe.dice?'habla':'')}},
 // La cámara sube hasta la vista de siempre: ya estás jugando
 {d:3.4,hora:.05,sube:1,tema:'sigilo',mira:IN,cam:[[IN[0]+1.3,1.5,IN[1]+.85]],ve:[[IN[0],1.45,IN[1]]],abre:32,relleno:1,rondas:1,pasa(t,dt,c){pon3(c.a.heroe,...IN,.95);andar(c.a.heroe,0,dt,'')}}]

// ---------- El proyector
// Devuelve true si se vio entera y false si se saltó. Con «volver», al terminar regresa al menú
function pelicula(planos,volver){return new Promise(ok=>{
  const real=E,g=new T.Group(),a={};scene.add(g);for(const k in REPARTO){a[k]=muneco({...REPARTO[k],fino:1},g);a[k].visible=false}
  const casa=new Build(SUELO);casaDentro(casa);const cg=casa.done(g),go=new Build();for(const m of capa3('capucha',1,1.3))go.piel(m,ROPA.c);const gorro=new T.Group(),gm=go.done(gorro);gm.position.y=-1.4*.47;gm.scale.setScalar(.47);g.add(gorro);gorro.visible=false
  const luz=new T.Sprite(new T.SpriteMaterial({map:luzT,color:'#ffc36a',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));luz.position.set(112.4,SUELO+6.2,71.4);g.add(luz)
  E=nuevo();armarBarca();E=real;gris=0;Son.callar();$('menu').hidden=$('ver').hidden=$('hud').hidden=$('box').hidden=$('toast').hidden=true;cuerpo.remove('hundir');menu.ajustes=0;parar();modo='cine'
  cine={planos,i:-1,t:0,p:{d:0},a,g,cg,gorro,destello:luz,faro:0,barca:{x:17.6,z:6.3,a:0},foco:5,tema:'recuerdo',dice:null,
    fin(vista){if(!cine)return;scene.remove(g);g.traverse(o=>{o.geometry?.dispose();if(o.isSprite)o.material.dispose();o.skeleton?.dispose?.()});marO.visible=true;faroG.scale.setScalar(1);sol.castShadow=cal>0;E=real;recoger();gente.tomas.visible=bruma.visible=true
      if(volver)ola2(null,()=>{armarBarca();abrirMenu(4)});else{armarBarca();cara=.95;const p=pos();mira.set(p.x,.8,p.z);zoom=aLoLejos(7)*(innerWidth/innerHeight<.8?1.25:innerHeight<500?.82:1);panel=0;modo='telon';colocar();cielo();ambiente(0);vigilar(0);apuntar(innerWidth/innerHeight)}ok(vista)}}
  $('cine').hidden=false;otroPlano(cine);cuadroCine(0)})}
// Al terminar cualquier escena, la cámara de siempre recupera lo suyo
function recoger(){cine=null;moverLejanos(0,false);sombraM.visible=marcaM.visible=barca.visible=true;Son.callar();cielo3.visible=false;marO.scale.setScalar(1);vel=remando=0;lento=nf=0;camC.clearViewOffset();$('cine').hidden=true}
// Cada frase espera a que acabe la anterior, y el plano dura lo que dure la voz
function preparar(p){let f=0;p.dicen=(p.dicen||[]).map(l=>{const [s,q,x0,k]=typeof l==='string'?[.8,'',l]:l,x=cine?.vivo?adapta(x0):x0,t0=max(s,f),d=q?x.length/21+.5:Son.dura(x);f=t0+d+.45;return[t0,q,x,k,d]});p.d=max(p.d||0,f+(p.negro==='sale'?.7:.2));return p}
function otroPlano(c){const q=c.planos[++c.i];if(!q)return c.fin(true);const p=c.p=preparar({...q});if(p.cam)Object.assign(p,{cc:curva(p.cam),cv:curva(p.ve)});c.t=0;c.luz=null;c.barca=c.vivo?null:{x:17.6,z:6.3,a:0};c.faro=p.faro||0;if(p.tema&&p.tema!==c.tema||!c.i){c.tema=p.tema||c.tema;Son.forzar(c.tema)}for(const k in c.a){c.a[k].visible=false;c.a[k].dice=0;c.a[k].pose=undefined;c.a[k].de=null}if(c.gorro)c.gorro.visible=false;c.dice=null;$('sub').textContent=$('quien').textContent='';$('cine').className=p.sube?'abre':'';verSaltar()}
const ojoC=new T.Vector3(),veC=new T.Vector3(),ISO=new T.Vector3(60,50,60).normalize(),SOBRE=new T.Vector3(.1,1.9,-.35),dir0=new T.Vector3()
function cuadroCine(dt){
  const c=cine,p=c.p,real=E,as=innerWidth/innerHeight;c.t+=dt;const t=c.t;if(t>=p.d){otroPlano(c);return cine&&cuadroCine(0)}
  const k=t/p.d,s=calm?1:p.cam?.length>2?suave(k)*.55+k*.45:k;if(p.cc){p.cc.getPoint(s,ojoC);p.cv.getPoint(s,veC)}p.pasa?.(t,dt,c);if(p.sigue){const q=c.a[p.sigue].position;veC.set(q.x,veC.y,q.z)}
  // Lo que dicen: el texto sale completo, y la boca y la voz van a su paso
  const l=[...(p.dicen||[])].reverse().find(q=>t>=q[0]);if(l){const n=floor((t-l[0])*21);if(c.dice!==l){c.dice=l;escribir(c,l);c.n=-1;if(!l[1])Son.narrar(l[2])}
    const habla=n<l[2].length;if(l[1]&&habla&&n!==c.n)Son.hablar(l[3]==='criaC'?'Niño':l[1],l[2],n);c.n=n;const g=c.a[l[3]]||gente[l[3]];if(g)g.dice=habla?1:0}
  $('negro').style.opacity=max(p.negro==='entra'?1-t/.9:0,p.negro==='sale'?1-(p.d-t)/.8:0)
  // Durante el cuadro, el estado es el de la escena; tu partida no se toca
  const dn=p.dentro;if(c.vivo)enVivo(c,p,t,s,real);else{E={...nuevo(),hora:p.hora,bx:c.barca.x,bz:c.barca.z,bh:c.barca.a,pie:p.sube&&k>.5?1:0};if(E.pie){c.a.heroe.visible=false;cara=.95}}if(p.mira)mira.set(p.mira[0],.8,p.mira[1]);else if(dn)mira.set(CASA.x,.8,CASA.z);else mira.set(ojoC.x+(veC.x-ojoC.x)*.5,.8,ojoC.z+(veC.z-ojoC.z)*.5)
  colocar(dt);if(!c.vivo){barca.getObjectByName('tim').visible=!!c.barca.a;gente.tomas.visible=bruma.visible=false}if(p.rondas)vigilar(dt);else{for(const q of [...RONDAS,...LANCHAS])q.o.visible=false;for(const q of LANCHAS)q.c.visible=false;for(const q of RONDAS)apagar(q)}
  cielo();ambiente(dt);aro.visible=false;p.tras?.(t,dt,c);Son.cuadro(dt);const hr=E.hora;E=real
  // Cámara
  let abre=as<1?min(68,Math.atan(Math.tan(p.abre*PI/360)*.9/max(as,.42)*.72)*360/PI):p.abre*1.2
  if(p.sube){const Z=aLoLejos(7)*(as<.8?1.25:innerHeight<500?.82:1),u=calm?1:suave(k*1.12),f0=Math.tan(abre*PI/360),q=calm?1:suave((k-.12)/.8);dir0.copy(ojoC).sub(veC);const S=dir0.length()*f0;dir0.normalize();ojoC.copy(dir0).multiplyScalar((1-u)**2).addScaledVector(SOBRE,2*u*(1-u)).addScaledVector(ISO,u*u).normalize();veC.lerp(va.set(IN[0],.8,IN[1]),u);const f=f0*(.05/f0)**q;abre=Math.atan(f)*360/PI;ojoC.multiplyScalar(S*(Z/S)**(calm?1:suave((k-.1)/.86))/f).add(veC)}
  Object.assign(camC,{fov:abre,aspect:as});
  // De cerca y en vertical, la imagen baja un poco para que lo escrito arriba no tape la cara
  {const q=as<1&&c.dice&&!c.dice[1]&&!p.sube&&ojoC.distanceTo(veC)<7?.15:0;c.baja=p.t0===c.i?c.baja+(q-c.baja)*min(1,dt*2):q;p.t0=c.i;camC.setViewOffset(innerWidth,innerHeight,0,-innerHeight*c.baja,innerWidth,innerHeight)}camC.position.copy(ojoC);camC.lookAt(veC);camC.updateProjectionMatrix();camC.updateMatrixWorld();c.foco=p.foco||ojoC.distanceTo(veC);if(c.dice)ponerNota(c,dt)
  if(p.lej!==1&&!dn){p.lej=1;repartirLejanos();cielo3.material.uniforms.se.value=(c.i*7.3)%20}moverLejanos(dt,!dn&&!(nieblaV>.4))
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
    const b=p.sube?.8+.2*suave((k-.45)*2):.8;luces.forEach(q=>q.intensity*=b);charcoM.uniforms.uN.value*=b;if(p.relleno){luces[0].position.set(ojoC.x,min(ojoC.y,2)+.4,ojoC.z);luces[0].distance=6;luces[0].intensity=.5*(p.sube?1-suave(k*2):1)}
    if(c.luz){luces[1].position.set(c.luz.x+.3,2.2,c.luz.z+.6);luces[1].distance=9;luces[1].intensity=.45}}
}
// Barcos que pasan a lo lejos. Son sencillos porque siempre están en el horizonte
const LEJANOS=[0,1,2,3].map(k=>{const b=new Build(),c=['#fdf0d5','#d8674a','#e9d7a8','#c9d6ea'][k];b.liso=1;b.add(barro(5,1.1,1.5,k,.0),'#5a3626',0,0,0).add(barro(1.3,.8,1.3,k),'#7a4a30',-1.9,1,0);for(const [x,h] of k%2?[[0,4.6]]:[[-.9,4],[1,4.8]]){b.add(CY(1,1,6),WK,x,h*.5+.6,0,.07,h,.07).add(sail(2.6,h*.34,.45),c,x+.1,h*.42+.5,0).add(sail(2,h*.27,.36),c,x+.1,h*.78+.5,0).add(bandera(),'#e4572e',x,h+1.2,0,.8,.45,1)}const o=b.done(scene);o.visible=false;o.children.forEach(m=>m.castShadow=m.receiveShadow=false);return{o,x:0,z:0,a:0,on:0}})
// Al empezar un plano se reparten por el mar que se ve, lejos y sin tocar tierra
function repartirLejanos(){const v=atan2(veC.x-ojoC.x,veC.z-ojoC.z);LEJANOS.forEach((q,i)=>{q.on=0;for(let k=0;k<7&&!q.on;k++){const a=v+[.24,-.3,.52,-.06][i]+(k%2?1:-1)*k*.07,r=[64,82,52,96][i],x=ojoC.x+sin(a)*r,z=ojoC.z+cos(a)*r;if(agua(x,z)>5){q.on=1;q.x=x;q.z=z;q.a=a+(i%2?.5:PI-.6);q.o.scale.setScalar([1.25,1.4,1,1.5][i])}}})}
function moverLejanos(dt,ve){for(const q of LEJANOS){q.o.visible=ve&&!!q.on;if(!q.o.visible)continue;q.x+=cos(q.a)*dt*.7;q.z-=sin(q.a)*dt*.7;q.o.position.set(q.x,sin(reloj*.9+q.a*5)*.12-.15,q.z);q.o.rotation.set(sin(reloj*.8+q.a)*.05,q.a,sin(reloj*.65+q.a*3)*.035)}}
// El cielo que se ve de frente. b baja faroles y ventanas, que de cerca queman; r enciende una luz suave junto a la cámara para ver las caras
const DIA=[['#ffb27c','#5a6bb0'],['#c9e9f2','#3f8fd0'],['#9fb0ba','#5d7384']],NUB=[['#ffd9b0','#c77a86'],['#ffffff','#a9c6dc'],['#b9c4cc','#76868f'],['#6f86b8','#1f3160']],solV=new T.Vector3()
function pintarCielo(h){const n=noche(h),d=suave((min(h-.27,.72-h))/.08),U=cielo3.material.uniforms,mez=(o,i,l)=>o.set(l[0][i]).lerp(c3.set(l[1][i]),d).lerp(c3.set(l[2][i]),gris*.85);
  mez(U.a.value,0,DIA).lerp(c3.set('#4b78b8'),n);mez(U.b.value,1,DIA).lerp(c4.set('#0c1a3c'),n);mez(U.nc.value,0,NUB).lerp(c4.set(NUB[3][0]),n);mez(U.ns.value,1,NUB).lerp(c4.set(NUB[3][1]),n);U.n.value=n*(1-gris);U.g.value=gris*.9
  U.sc.value.set('#ff9a4a').lerp(c4.set('#fff0c4'),d).lerp(c4.set('#9db8ee'),n);U.mo.value.set('#8a5f86').lerp(c4.set('#5f93ad'),d).lerp(c4.set('#16264d'),n);cielo3.material.defines.NUBES!==(cal>1?4:3)&&(cielo3.material.defines.NUBES=cal>1?4:3,cielo3.material.needsUpdate=true)
  // El sol baja hasta donde la cámara lo alcanza a ver. Si queda apenas fuera del cuadro, se corre un poco: es cine
  const v=atan2(veC.x-ojoC.x,veC.z-ojoC.z);let az=atan2(sx,sz);const f=wrap(az-v,PI*2),w=as_()<1?.2:.42;if(abs(f)>w&&abs(f)<2)az=v+Math.sign(f)*w;const alt=n>.5?.42:.16+.3*d;solV.set(sin(az),alt,cos(az)).normalize();mar.uSol.value.copy(solV);mar.uSoc.value.copy(U.sc.value).multiplyScalar((1-gris)*(n>.5?.5:.8))
  luzU.uHaz.value.copy(U.a.value).lerp(c3.set('#ffffff'),.12*(1-n));mar.uCi2.value.copy(U.a.value).lerp(U.b.value,.25).multiplyScalar(.86);cielo3.position.copy(ojoC);scene.background.copy(U.a.value)}
const as_=()=>innerWidth/innerHeight
function luzCine(h,b,r){const n=noche(h);pintarCielo(h);cielo3.visible=true
  if(!b)return;marO.scale.set(3,1,3);marO.position.set(round(mira.x/CEL)*CEL,-mareaV,round(mira.z/CEL)*CEL);sol.position.set(mira.x+sx,sy,mira.z+sz);sol.target.position.set(mira.x,0,mira.z);luces.forEach(q=>q.intensity*=b);charcoM.uniforms.uN.value*=b
  luces[0].position.set(ojoC.x,min(ojoC.y,2.4)+1.1,ojoC.z);luces[0].distance=max(6,ojoC.distanceTo(veC)*1.9);luces[0].intensity=r*(.24+.52*n)}
$('salta').onclick=saltar;addEventListener('keydown',e=>{if(!$('salta').hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();saltar()}},true)
