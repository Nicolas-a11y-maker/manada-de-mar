'use strict'
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,App=window.ManadaAndroid
// ---------- Estado. cap: 0 puerto, 1 bahía, 2 amanecer, 3 comida para Berta, 4 vela, 5 ir al faro, 6 encenderlo, 7 huida, 8 fin del acto
const KEY='manada-1',CLAVES=['cap','x','z','bx','bz','bh','pie','vida','comida','agua','casco','nc','na','nm','nivel','hora','dia','nilo','berta','tomas','cazador','pescados','mapa']
const nuevo=()=>({cap:0,x:INICIO[0],z:INICIO[1],bx:17.6,bz:6.3,bh:0,pie:1,vida:100,comida:80,agua:75,casco:100,nc:0,na:0,nm:0,nivel:0,hora:.05,dia:1,nilo:0,berta:0,tomas:0,cazador:0,pescados:0,mapa:0,oro:0,p2:0,p3:0,p4:0,vera:0,simon:0,cosme:0,fiebre:0,toque:0,redes:0,tortuga:0,rescate:0,fin:0,finales:0,tomadas:{},jefe:'yo',perdidos:{},busca:null,diario:[],hitos:0,calor:100,bruna:0,fuegos:0,quilla:0,lobo:0,vecinos:0,aliados:0,libre:0,juicio:0,boyas:0,hojas:0,libro:0,avisos:0,marea:0,olas:0,capucha:0,carpa:0,herido:0,salcedo:0,pio:0,oferta:0,avante:0,lealtadBruna:0,mapa2:1,dentro:0,sale:null,casas:{},vis:'',notas:0,platicas:0,isla:0,dichoIsla:0,sucesos:0,restos:0,corriente:0,soborno:0,seguro:0,sopa:0,sopaT:0,fardo:0,fx:0,fz:0,luces:1,luz:0,trapos:1,trapo:0,rincon:0,campanaN:0,cuerdas:0,orden:0,lava:0,tuto:0,sopla:0,ahu:0,cebo:0,alba:0,durmio:0,desv:0,racion:0,pepe:0,mal:{},brio:0,preso:0,noches:0,fogata:{},partes:{},raras:0,favor:0,proa:0,proas:1,borda:0,bordas:1,bronce:0,xp:{},via:{},hoy:{},reliq:0,vendida:0,sal:0,salD:0,esp:0,prio:0,promesa:0,dejados:0,pistas:0,caso:0,culpa:0,verdad:0,insp:0,par:'',enc:'',encP:0,encV:0,encs:0,encD:0,encA:0,encA2:0,fam:{},famD:0,huecos:0,hilo:0,hiloP:0,hiloC:0,hiloD:0,hiloV:0,urr:0,pin:0})
let E=nuevo(),hay=false
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&CLAVES.every(k=>Number.isFinite(d[k]))){E={...nuevo(),...d};const n=nuevo();for(const k in n)if(typeof n[k]==='number'&&!Number.isFinite(E[k]))E[k]=n[k];E.tomadas=obj(d.tomadas);E.perdidos=obj(d.perdidos);E.casas=obj(d.casas);E.mal=obj(d.mal);E.fogata=obj(d.fogata);E.par=typeof d.par==='string'?d.par:'';E.enc=typeof d.enc==='string'?d.enc:'';for(const k of['partes','xp','via','hoy','fam'])E[k]=Object.fromEntries(Object.entries(obj(d[k])).filter(([,v])=>Number.isFinite(v)));E.vis=typeof d.vis==='string'&&/^[01]*$/.test(d.vis)?d.vis:'';if(d.dentro){const q=d.sale;[E.x,E.z]=Array.isArray(q)&&q.every(Number.isFinite)?q:INICIO;E.dentro=0}E.sale=null;E.diario=Array.isArray(d.diario)?d.diario.filter(q=>typeof q?.t==='string'):[];const b=d.busca;E.busca=b&&typeof b.k==='string'&&[b.t,b.x,b.z,b.paso].every(Number.isFinite)?b:null;
  // Partidas de antes de que las islas se separaran: todo se muda con su isla
  if(!d.mapa2){[E.x,E.z]=aleja(d.x,d.z);[E.bx,E.bz]=aleja(d.bx,d.bz);if(E.busca)[E.busca.x,E.busca.z]=aleja(b.x,b.z);if(!E.cap){[E.x,E.z]=INICIO}}hay=true}}catch{}
const guardar=()=>{if(modo!=='menu')try{localStorage.setItem(KEY,JSON.stringify(E))}catch{}}

// ---------- Personajes y barcos
const mk=f=>{const b=new Build();f(b);const g=b.done(scene);g.userData.mk=1;return g},sombraM=new T.MeshBasicMaterial({color:'#ffa56b',skinning:true,depthFunc:T.GreaterDepth,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc}),
 // Detrás de una casa solo se ve un contorno fino: primero se marca la figura y luego se pinta lo que asoma a su alrededor
 marcaM=new T.MeshBasicMaterial({colorWrite:false,skinning:true,depthFunc:T.GreaterDepth,depthWrite:false,stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp}),grosor={value:.05}
sombraM.onBeforeCompile=s=>{s.uniforms.gr=grosor;s.vertexShader='uniform float gr;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*gr;')}
const ROPA={h:'hood',c:'#e4572e',s:.72},NILO={c:'#ffc857',pc:'#3f7f96',k:1,s:.55,hc:'#a0412d'},BERTA={pc:'#c9563c',h:'chef',c:'#e8e0d0',k:3,s:.8,m:1,lg:1},TOMAS={h:'band',c:'#7a4b9a',k:0,s:.76,hc:'#fdf0d5',b:'#f3f3f3'}
const VERA={pc:'#e0a03c',c:'#2f7f86',k:2,s:.68,hc:'#1c2238',h:'band',lg:1},SIMON={pc:'#8e3b32',c:'#8a6a4b',k:1,s:.76,hc:'#dfe7f2',b:'#dfe7f2'},BRUNA={c:'#4c6a9c',k:1,s:.84,h:'piel',hc:'#c9d6ea'}
// La Manada. Quien lleva la capucha roja es quien manda; los demás van a bordo
const GENTE={yo:ROPA,nilo:NILO,berta:BERTA,vera:VERA,simon:SIMON,bruna:BRUNA},NOM={yo:'Lobezno',nilo:'Nilo',berta:'Berta',vera:'Vera',simon:'Simón',bruna:'Bruna'}
if(!GENTE[E.jefe])E.jefe='yo';if(E.busca&&!GENTE[E.busca.k])E.busca=null
const abordo=k=>(k==='yo'||E[k]===2)&&!E.perdidos[k]&&E.busca?.k!==k,manada=()=>Object.keys(GENTE).filter(abordo),encapuchar=k=>({...gala(k,'tu'),h:'hood',c:'#e4572e'})
let yo=null,yoDe='',remeros=[],lonas=[]
function vestir(){if(yoDe===E.jefe)return;yoDe=E.jefe;if(yo){scene.remove(yo);yo.traverse(q=>q.geometry?.dispose())}yo=muneco(encapuchar(E.jefe));const m=yo.children.find(c=>c.isSkinnedMesh);yo.children.forEach(c=>c.renderOrder=2);yo.sombra=[marcaM,sombraM].map((k,i)=>{const o=new T.SkinnedMesh(m.geometry,k);o.bind(m.skeleton,new T.Matrix4());o.renderOrder=1+i*.1;yo.add(o);return o})}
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
  const L=LARGO(),velas=[],g=mk(b=>{const w=[1.25,1.8,2.2][E.nivel],y=ship(b,L,E.nivel>1?{w,h:1.05,cabin:0,masts:[.14,-.14],mh:5,velas,flag:TRAPOS[E.trapo][1],stripe:'#e4572e',...opcionesBarco()}:E.nivel?{w,h:.75,cabin:0,masts:[.02],mh:3.6,velas,flag:TRAPOS[E.trapo][1],stripe:'#e4572e',nest:0}:{w,h:.5,cabin:0,masts:[]})
    if(E.quilla)b.add(CY(0,1,4),'#8f9ab8',L*.47,.35,0,.34,1.5,.2,0,0,-1.1);b.box(WK,L*.38,y,0,.08,1.15,.08).lit(LUCES[E.luz][1],L*.38,y+1.25,0,.24,.32,.24);adornarBarco(b,L,w,y);recuerdosBarco(b,L,w,y);if(E.nivel>1)equiparBarco(b,L,w,y,1.05)
    if(!E.nivel)b.box(WL,-L*.2,y+.1,0,.24,.06,w*.8);if(E.nivel){barrel(b,-L*.12,y,w*.3,.2);crate(b,-L*.2,y,-w*.28,.32,.3)}lampB=[L*.38,y+1.4];tim=[-L*(E.nivel?.36:.2),y];manada().slice(1).forEach((k,i)=>{const [u,v]=SITIOS[E.nivel][i%5];b.box(WL,L*u,y+.1,v*(E.nivel?1.1:1),.36,.05,.36).box(WD,L*u,y,v*(E.nivel?1.1:1),.26,.1,.26)})})
  barca.add(g);barca.casco=g.casco;lonas=velas.map(([g,c,x,y,z,h])=>{const b=new Build();for(let i=0;i<g.length;i++)for(const d of i?[.045,-.045]:[0])b.add(g[i],c[i],d,-h/2,z[i]);const o=b.done(barca);o.position.set(x,y+h/2,0);return o});remeros=[];const m=muneco({...encapuchar(E.jefe),s:(GENTE[E.jefe].s)*.86},barca);m.name='tim';m.position.set(tim[0],tim[1],0);m.rotation.y=PI/2
  if(!E.nivel)m.remos=remosEn(barca,tim[0],tim[1],GENTE[E.jefe].s*.86/.62)
  else{const e=GENTE[E.jefe].s*.86/.62;m.rueda=mk(b=>rueda(b,0,0,0,.24*e));m.rueda.position.set(tim[0]+.3*e,tim[1]+.5*e,0);barca.add(m.rueda);barca.add(mk(b=>b.box(WD,tim[0]+.36*e,tim[1],0,.1,.52*e,.12)))}
  filas().forEach((k,i)=>{const [u,v]=SITIOS[E.nivel][i%5],o=muneco({...(k==='yo'?{c:'#b98a5a',s:.72,hc:'#4b2a22'}:gala(k)),s:GENTE[k].s*.84},barca);o.position.set(L*u,tim[1],v*(E.nivel?1.1:1));o.rotation.y=v>0?PI*.72:PI*.28;o.asiento=1;o.sitio=[o.position.x,o.position.z,o.rotation.y];o.quien=k;remeros.push(o)});sentar()
}
const lobezno=lobito();lobezno.visible=false
const guardia=()=>muneco({h:'guard',c:'#3d5a98',s:.8})
// Rondas del pueblo, por las calles
const RONDAS=[[[-38,-8],[-43,1],[-41,11]],[[-37,-7.2],[-30,-2],[-25,.6]],[[-24.6,4.4],[-19.4,4.4],[-19.2,-.2],[-24.2,-.6]],[[-15.5,3.4],[-9,2.6],[-11,11]],[[-21,-7],[-15,-14],[-6,-17]],[[-7,2.6],[-1,2.8],[5,3]],[[-3,19],[4,14],[8,7]],[[8,-8],[8,0],[11.6,3.8]],[[-12,21],[-21,18],[-25,10]]].map((p,i)=>({p,i:0,d:1,x:p[0][0],z:p[0][1],a:0,o:guardia(),esp:0,v:1.35+i*.08}))
// Guardias del patio de Cosme. Al segundo lo distrae Vera
for(const [i,p] of [[[211,53],[217,53],[217.4,57]],[[210.8,57.7],[217.6,57.7]],[[219.6,62.2],[223.8,60.6]]].entries()){const q=p;RONDAS.push({p,i:0,d:1,x:q[0][0],z:q[0][1],a:0,o:guardia(),esp:0,v:1.3,tor:i+1})}
const enPatio=(x,z)=>x>209&&x<219.4&&z>51.2&&z<59
const ALC=5.2,ANG=.5
// La luz que llevan: un charco tibio que se deshace en los bordes
const luzG_=new T.PlaneGeometry(1,1);luzG_.rotateX(-PI/2);const luzM_=new T.MeshBasicMaterial({map:luzT,color:'#ffb84d',transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false})
const lancha=()=>mk(b=>{const y=ship(b,3.6,{w:1.4,h:.6,cabin:0,masts:[],c:['#1c2238','#3d5a98','#8fa1c2','#c9a06a']});person(b,-.9,y,0,PI/2,{h:'guard',c:'#3d5a98',s:.62});b.box(WK,1.3,y,0,.08,1.5,.08).lit('#ffe08a',1.3,y+1.6,0,.36,.42,.36)})
const LANCHAS=[[[21,-6],[30,2],[24,10]],[[36,14],[27,20],[33,5]]].map((p,i)=>({p,i:0,x:p[0][0],z:p[0][1],a:0,o:lancha(),R:3.8}))
for(const l of LANCHAS){l.c=new T.Mesh(luzG_,luzM_);l.c.scale.setScalar(l.R*2.5);scene.add(l.c)}
const caza={x:153.1,z:26.8,a:PI,o:mk(b=>{ship(b,9,{w:3.1,h:1.8,masts:[0,.3,-.2],mh:6.6,sail:'#2a2433',stripe:'#a32638',flag:'#a32638',c:['#17131f','#2c2433','#a32638','#594a55'],guns:4});b.lit('#ff6b3d',4.2,2.9,0,.4,.45,.4)}),i:0,modo:0,perd:0,frio:0,golpe:0}
const PADRE={h:'tri',c:'#a32638',s:.8},capitan=muneco(PADRE,caza.o);capitan.position.set(1.7,1.3,.6);capitan.rotation.y=PI/2
const RUTA2=[[168.8,81.8],[190.2,123.1],[235,138.3],[261.5,103.4],[236,42],[189.1,30]],RUTA=[[142.1,84.2],[98.8,115.4],[62.3,55.8],[99.1,17.8],[153.1,26.8]]
const cajas=Array.from({length:12},(_,i)=>({o:mk(b=>i%3?barrel(b,0,-.2,0,.42):crate(b,0,-.25,0,.8,.3)),x:0,z:0,t:i%3,on:false,n:i}))
const gaviotas=Array.from({length:9},ave)
// Peces: bajo el agua se ven sus sombras nadando; de vez en cuando uno salta de verdad
const sombraP=new T.MeshBasicMaterial({color:'#0d3450',transparent:true,opacity:.4,depthWrite:false,skinning:true})
const peces=PESCA.map(([x,z],i)=>({x,z,q:3,esp:0,c:i%4,sal:rnd(i)*3,s:Array.from({length:6},(_,k)=>{const g=pez3(PECES[i%4]);g.children.forEach(c=>{if(c.isMesh){c.material=sombraP;c.castShadow=c.receiveShadow=false}});g.scale.set(1.25,.05,1.25);g.a=k;return g}),o:pez3(PECES[i%4])})),capt={t:9,c:0,x:0,z:0,ok:0,o:PECES.map(c=>{const g=pez3(c);g.visible=false;g.scale.setScalar(1.7);return g})}
// Caña, hilo y boya
const cana=mk(b=>b.add(CY(.4,1,6),WL,0,.75,0,.028,1.7,.028)),hiloG=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(39),3)),hilo=new T.Line(hiloG,new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.85})),boya=mk(b=>{b.liso=1;b.add(SP(10),'#e4572e',0,.07,0,.13).add(SP(10),'#ffffff',0,-.01,0,.128,.1,.128).add(CY(1,1,5),WK,0,.22,0,.018,.16,.018)});hilo.frustumCulled=false;scene.add(hilo);hilo.visible=boya.visible=cana.visible=false
// La estela: una cinta que nace en la proa, se abre en V y se va deshaciendo. Recuerda por dónde pasó el barco
const estelaM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:luzU.uT,uNu:luzU.uNu,uAz:luzU.uAz},vertexShader:'attribute vec4 q;varying vec4 vQ;varying vec2 vW;void main(){vQ=q;vW=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  // q: lado (-1 a 1), metros desde la proa, fuerza, medio ancho
  fragmentShader:RUIDO+`uniform float uT,uNu;varying vec4 vQ;varying vec2 vW;void main(){float s=abs(vQ.x),l=vQ.y,m=s*vQ.w,r=ruido(vec3(vW.x*2.1,uT*.35,vW.y*2.1)),r2=ruido(vec3(vW.x*.9+4.,uT*.2,vW.y*.9));
   float gr=mix(.26,.72,smoothstep(0.,9.,l)),bo=1.-smoothstep(0.,1.,abs(m-(vQ.w-gr-.04))/gr),br=bo*(.62+.38*smoothstep(.2,.8,r))*smoothstep(-.1,.9,l)*mix(.95,.5,smoothstep(1.,12.,l));
   float pl=smoothstep(.25,.85,ruido(vec3(l*1.1-uT*.5,m*.9,3.)))*smoothstep(1.,.35,s)*.26*smoothstep(1.5,4.5,l);
   float ce=smoothstep(.95+l*.05,.0,m)*smoothstep(1.4,3.6,l)*smoothstep(.22,.82,r*.6+r2*.5);
   float a=clamp(br+ce*.9+pl,0.,1.)*vQ.z;if(a<.012)discard;gl_FragColor=vec4(vec3(.95,.99,1.)*(.5+.5*uNu),a*.88);}`})
const NC_=46,cintaM=()=>{const g=new T.BufferGeometry(),n=NC_*5,I=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('q',new T.BufferAttribute(new Float32Array(n*4),4));for(let i=0;i<NC_-1;i++)for(let k=0;k<4;k++){const a=i*5+k;I.push(a,a+1,a+5,a+1,a+6,a+5)}g.setIndex(I);estelaM.side=T.DoubleSide;const o=new T.Mesh(g,estelaM);o.frustumCulled=false;o.renderOrder=.6;o.visible=false;scene.add(o);return{o,p:[]}}
// x,z,a: dónde está el barco. L: de la proa al centro. w: medio ancho. v: qué tan rápido va
function arrastra(c,x,z,a,L,w,v,dt){const X=x+cos(a)*L,Z=z-sin(a)*L,p=c.p,u=p[0];if(u&&hypot(u.x-X,u.z-Z)>6)p.length=0;if(!p.length||hypot(p[0].x-X,p[0].z-Z)>.42){p.unshift({x:X,z:Z,a,f:min(1,v/3.2),t:0});if(p.length>NC_-1)p.pop()}for(const q of p)q.t+=dt;while(p.length&&p[p.length-1].t>7)p.pop()
  c.o.visible=p.length>2&&p.some(q=>q.f>.12);if(!c.o.visible)return;const P=c.o.geometry.attributes.position,Q=c.o.geometry.attributes.q;let l=0,ax=X,az=Z;const f0=min(1,v/3.2)
  for(let i=0;i<NC_;i++){const q=i?p[min(i-1,p.length-1)]:{x:X,z:Z,a,f:f0,t:0};l+=hypot(q.x-ax,q.z-az);ax=q.x;az=q.z;const h=w*suave(l/(L*1.1))+max(0,l-L*.6)*.27+.12,nx=sin(q.a),nz=cos(q.a),e=q.f*(1-suave((q.t-2.6)/4))*(1-suave((i-NC_*.6)/(NC_*.36)));for(let k=0;k<5;k++){const s=k/2-1,j=i*5+k,u=q.x+nx*s*h,o=q.z+nz*s*h;P.setXYZ(j,u,ola(u,o)+.075,o);Q.setXYZW(j,s,l,e,h)}}P.needsUpdate=Q.needsUpdate=true}
const estela=cintaM(),estelaC=cintaM(),estelasL=[cintaM(),cintaM()]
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
function verSaltar(){const b=$('salta'),v=!!(cine?.fin||sinPrisa||modo==='habla'&&seSalta);if(b.hidden===v)b.hidden=!v;b.classList.toggle('tinta',modo==='habla');$('marca').classList.toggle('lado',modo==='habla')}
function saltar(){if(cine?.fin)cine.fin(false);else if(sinPrisa)sinPrisa();else if(modo==='habla'&&seSalta){saltando=true;seSalta()}}
let seSalta=null
function di(quien,texto,ops=['Seguir']){const vz=voz(quien);if(!vz&&ops.length<2)return Promise.resolve(0);if(ops.length>1)saltando=false;else if(saltando)return Promise.resolve(0);quien=adapta(vz||'Tú');texto=adapta(texto);hablante=quien;callan=false;return new Promise(ok=>{modo='habla';parar();$('toast').hidden=true;$('box').hidden=false;$('hud').hidden=true;$('who').textContent=quien;$('opts').textContent='';let n=0,t0=performance.now()-(calm?1e6:0);seSalta=ops.length<2?()=>{clearInterval(iv);callan=true;ok(0)}:null;const p=$('say'),ya=document.createTextNode(''),falta=document.createElement('span');falta.textContent=texto;p.replaceChildren(ya,falta);$('opts').className=ops.length<2?'uno':''
  const iv=setInterval(()=>{const m=min(texto.length,floor((performance.now()-t0)/23));for(;n<m;n++)Son.hablar(quien,texto,n);ya.data=texto.slice(0,n);falta.textContent=texto.slice(n);if(n===texto.length){clearInterval(iv);callan=true;ops.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.style.setProperty('--i',i);b.onclick=()=>{suena('opcion');ok(i)};$('opts').append(b);if(!i)b.focus({preventScroll:true})})}},20);p.onclick=()=>t0=-1e6})}
async function charla(lineas){for(const l of lineas)await di(...l)}
function sigue(){saltando=false;seSalta=null;soltar();hablante=null;$('box').hidden=true;$('hud').hidden=false;foco=null;modo='juego';hud();guardar()}
// Sin título, el cambio de lugar es solo un parpadeo: la historia no se corta con letreros
async function telon(t,s,fn,ms=t?2600:250){modo='telon';avance=giroT=0;saltando=false;parar();$('toast').hidden=true;$('ft').textContent=t;$('fp').textContent=s;if(t)suena('telon');$('fade').classList.add('on');$('hud').hidden=true;$('box').hidden=true;await espera(800);soltar();salirYa();fn?.();colocar();if(s)Son.narrar(s);mira.set(pos().x,.8,pos().z);await new Promise(ok=>{const q=setTimeout(ok,max(ms,s&&ms>1600?min(6e3,Son.dura(s)*1000):0));if(t)sinPrisa=()=>{clearTimeout(q);ok()}});sinPrisa=null;if(t)Son.callar();$('fade').classList.remove('on');$('hud').hidden=false;modo='juego';hud();guardar()}

// ---------- Controles
const teclas={},MAPA={w:'u',arrowup:'u',s:'d',arrowdown:'d',a:'l',arrowleft:'l',d:'r',arrowright:'r'};let jx=0,jy=0,jp=null,vel=0,acc=null
const TACTIL=matchMedia('(pointer:coarse)').matches
function parar(){for(const k in teclas)teclas[k]=0;jx=jy=0;jp=null;$('stick').firstElementChild.style.transform=''}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey)return;if(modo==='habla'){$('opts').children[+k-1]?.click();return}if(modo==='pesca'&&(k===' '||k==='e'||k==='enter')&&!e.repeat){e.preventDefault();tirar();return}if(modo!=='juego')return
  if(MAPA[k]){teclas[MAPA[k]]=1;e.preventDefault()}else if((k==='e'||k===' '||k==='enter')&&!e.repeat&&e.target===document.body){e.preventDefault();accion()}else if(k==='1')comer();else if(k==='2')beber();else if(k==='v')izar();else if(k==='c')agacharse();else if(k==='x')brincar();else if(k==='z')ponerZoom((AJ.zoom+1)%3);else if(k==='escape')pausa()})
addEventListener('keyup',e=>{const k=MAPA[e.key.toLowerCase()];if(k)teclas[k]=0});addEventListener('blur',parar)
// La palanca está siempre en el mismo sitio. Su tamaño lo elige cada quien, así que el alcance se mide en pantalla
// En el barco, la misma pieza es la rueda del timón: se gira con el dedo, y al soltarla vuelve sola
const pal=$('stick');pal.onpointerdown=e=>{if(modo!=='juego'||jp)return;try{pal.setPointerCapture(e.pointerId)}catch{}const r=pal.getBoundingClientRect();jp={id:e.pointerId,x:r.left+r.width/2,y:r.top+r.height/2,r:r.width*.4,k:r.width/pal.offsetWidth,a:null};pal.onpointermove(e)}
// Lo que se muda es el mando, no el dedo: si bajas del barco sin soltarlo, el timón ya es palanca. Y si una conversación lo soltó, sigue donde iba
pal.onpointermove=e=>{if(!jp&&e.buttons)return pal.onpointerdown(e);if(!jp||e.pointerId!==jp.id)return;jp.e={pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY};let x=(e.clientX-jp.x)/jp.r,y=(e.clientY-jp.y)/jp.r;if(!E.pie){if(hypot(x,y)<.12)return;const a=atan2(y,x);if(jp.a!==null)giroT=clamp(giroT+wrap(a-jp.a,PI*2)/2.4,-1,1);jp.a=a;return}const l=max(1,hypot(x,y));jx=x/l;jy=y/l;const q=jp.r/jp.k;pal.firstElementChild.style.transform=`translate(${jx*q}px,${jy*q}px)`}
pal.onpointerup=pal.onpointercancel=e=>{if(jp&&e.pointerId===jp.id){jp=null;jx=jy=0;pal.firstElementChild.style.transform=''}}
// La vela: recogida, a media asta o toda. En la barca de remos, remar o parar
function izar(){if(modo!=='juego'||E.pie)return;avance=E.nivel?avance>=1?0:avance+.5:avance?0:1;suena(E.nivel?'vela':'remo',null,null,.8);mandos()}
// Los botones responden al apoyar el dedo. «click» no sirve: Android solo lo manda si no hay otro dedo en la pantalla, y aquí el otro pulgar casi siempre lleva la palanca
function alTocar(id,fn){const b=$(id);b.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});b.addEventListener('pointerdown',e=>{if(!e.button)fn()});b.onclick=e=>{if(!e.detail)fn()}} // sin detalle: teclado o lector de pantalla
alTocar('vela',izar);alTocar('salto',brincar);alTocar('agacha',agacharse)
let mandoDe='';function mandos(){const b=E.pie?'pie'+agachado+nada+(hundido>0):'mar'+E.nivel+avance;if(b===mandoDe)return;const muda=mandoDe.slice(0,3)!==b.slice(0,3);mandoDe=b;pal.classList.toggle('timon',!E.pie);if(muda&&jp){jx=jy=giroT=0;jp.a=null;pal.firstElementChild.style.transform='';if(jp.e)pal.onpointermove(jp.e)}const v=$('vela');v.hidden=!!E.pie;$('salto').hidden=$('agacha').hidden=!E.pie;const ag=$('agacha'),ba=nada?hundido>0:!!agachado;ag.setAttribute('aria-pressed',ba);ag.setAttribute('aria-label',nada?ba?'Salir a flote':'Meterse bajo el agua':ba?'Levantarse':'Agacharse');v.dataset.v=avance*2;const ag_=!!E.pie&&!!agachado;$('sigilo').classList.toggle('on',ag_);Son.sordo(ag_);v.dataset.n=E.nivel?1:0;v.setAttribute('aria-label',E.nivel?['Izar la vela','Izar toda la vela','Recoger la vela'][avance*2]:avance?'Dejar de remar':'Remar')}
function rumbo(){const x=(teclas.r?1:0)-(teclas.l?1:0)+jx,y=(teclas.d?1:0)-(teclas.u?1:0)+jy,l=hypot(x,y);if(l<.16)return[0,0,0];return[(x+y)/l*.7071,(y-x)/l*.7071,min(1,l)]}
// El botón de acción no aparece ni desaparece: cuando no hay nada que hacer, se apaga
function accionTexto(t){const b=$('act');if(b.t===t)return;b.t=t;b.textContent=t;b.setAttribute('aria-disabled',!t);b.setAttribute('aria-label',t||'Nada que hacer aquí')}
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){if(modo==='juego')abrirMapa();else if(pagina==='mapa')cerrarMapa()}})
// Un toque nunca se pierde: si llega justo antes de la acción, la espera; si llega justo después (el barco se mece y la orilla va y viene), todavía vale
let pide=-9,ultima=null,recien=-9
function atender(){acc=reloj-recien<.6?null:buscar();const de=E.pie+'|'+E.dentro;if(acc)ultima={q:acc,t:reloj,de};else if(ultima&&reloj-ultima.t<.4&&ultima.de===de&&reloj-recien>=.6)acc=ultima.q;accionTexto(acc?acc.t:'');if(acc&&reloj-pide<.5)accion()}
alTocar('act',()=>{if(modo==='pesca')return tirar();if(!acc)pide=reloj;accion()});alTocar('eat',comer);alTocar('drink',beber)

// ---------- Sobrevivir
const pos=()=>E.pie?{x:E.x,z:E.z}:{x:E.bx,z:E.bz},peligro=()=>modo!=='menu'&&(caza.modo===1||alerta>.05||[7,12,14,19,22,25,26,38].includes(E.cap))
function comer(){if(!E.nc)return aviso('No te queda comida. Pesca o busca fruta en las islas.');E.nc--;E.comida=min(100,E.comida+(enForma('berta')?48:32)+pericia('berta')*3);suena('comer');hud();guardar()}
// Las barras mandan antes de llegar a cero: con hambre o sed se rema sin ganas; con el casco roto el barco pesa y obedece tarde. En las persecuciones pesa menos, para que siempre haya salida
const ganas=()=>E.cap<2?1:max(peligro()?.88:.72,min(1,.72+min(E.comida,E.agua)*.008)),averia=()=>E.cap<2?0:clamp((60-E.casco)/60,0,1)*(peligro()?.4:1)*(via('bruna',2)?.4:1)
const don=k=>E.jefe===k // lo que cada uno hace mejor cuando manda
function beber(){if(!E.na)return aviso('No te queda agua. Busca cocos o una fuente.');E.na--;E.agua=min(100,E.agua+36);suena('beber');hud();guardar()}
// Avisa una vez al bajar de 30 y otra al llegar a cero
const antes_={agua:100,comida:100,casco:100};function pideAlgo(k){const v=E[k],a=antes_[k];antes_[k]=v;if(v<=0&&a>0)aviso(k==='agua'?'¡Se acabó el agua! Pierdes vida. Bebe, o busca cocos o una fuente.':'¡Se acabó la comida! Pierdes vida. Come, pesca o busca fruta.',6000);else if(v<30&&a>=30)aviso(k==='agua'?(E.na?'Con sed la Manada va más lento. Toca el agua para beber.':'Tienes sed y no llevas agua. Busca cocos o una fuente.'):E.nc?'Con hambre la Manada va más lento. Toca el pescado para comer.':'Tienes hambre y no llevas comida. Pesca o busca fruta.',5000)}
function necesidades(dt){if(E.cap<2)return;const n=(1+(manada().length-1)*.2)*(don('berta')?.6:1)*(plato_(1)?.5:1)*(E.rincon&2?.85:1)*(E.brio>0?.7:1)*dif();E.agua=max(0,E.agua-dt*100/290*n);E.comida=max(0,E.comida-dt*100/350*n);pideAlgo('agua');pideAlgo('comida');if(E.casco<60&&antes_.casco>=60)aviso(E.nm?'Entra agua: el barco va más lento. Bájate junto a él y repáralo desde la bolsa.':'Entra agua: el barco va más lento. Busca madera para repararlo.',5500);antes_.casco=E.casco;E.brio=max(0,E.brio-dt);if(!E.agua||!E.comida)E.vida-=dt*(!E.agua&&!E.comida?2.6:1.4);else if(E.agua>45&&E.comida>45)E.vida=min(100,E.vida+dt*(via('berta',2)?1.6:.9));if(via('bruna',2)&&!E.pie&&!peligro()&&E.casco<60)E.casco+=dt*.5
  E.hora+=dt/330;if(E.hora>=1){E.hora-=1;E.dia++}if(E.vida<=0||E.casco<=0)perder()}
function perder(){cuenta(2);if(E.cap>=9)return caer();const hambre=E.vida<=0;telon(hambre?'Te venció el mar':'Tu barco se hunde',hambre?'Despiertas en una playa. Alguien te arrastró hasta aquí, o fue la marea.':'Te aferras a una tabla. La marea te devuelve, con lo poco que flotaba.',()=>{E.vida=70;E.casco=70;E.comida=max(45,E.comida);E.agua=max(45,E.agua);E.nc=floor(E.nc/2);E.na=floor(E.na/2);const f=E.cap===7;[E.bx,E.bz]=f?[120,83.5]:E.cap<=3?[64,26.2]:[49,88];E.bh=PI/2;E.pie=0;vel=0;caza.modo=0;caza.frio=8;[caza.x,caza.z]=f?[89,51]:RUTA[E.cap<=3?0:4]})}

// ---------- Acciones: siempre la más cercana
let apunta=[NaN,NaN] // a quién apunta la misión: entre dos que están juntos, le hablas a esa persona
function buscar(){
  const c=[],p=pos(),add=(x,z,r,t,fn)=>{const d=hypot(x-p.x,z-p.z);if(d<r)c.push({d:t==='Hablar'&&hypot(x-apunta[0],z-apunta[1])<.6?d-3:fn===encender?d-4:t==='Saludar'||t==='Excavar'||t==='Juntar sal'?d+2:t==='Hablar'||fn.va?d-1.5:!E.dentro&&t.startsWith('Entrar')?d+3:d,x,z,t,fn})}
  if(E.dentro){buscarDentro(add);return c.sort((a,b)=>a.d-b.d)[0]||null}
  if(E.pie){buscarVida(add);buscarSigilo(c)
    buscarRescate(add);buscarCampa(add,c);buscarTesoros(add);buscarVinculos(add,c);buscarHilo(add);buscarFama(add);add(E.bx,E.bz,cercaBarco(),'Subir al barco',!E.cap&&(E.preso===1||E.preso===2)?dejarlo:subir)
    if(E.nilo!==2&&E.cap>=2)add(gente.nilo.position.x,gente.nilo.position.z,2.2,'Hablar',hNilo);if(E.berta!==2&&E.cap>=2)add(gente.berta.position.x,gente.berta.position.z,2.2,'Hablar',hBerta);if(E.cap>=2)add(gente.tomas.position.x,gente.tomas.position.z,2.2,'Hablar',hTomas);if(E.cap===6)add(112.4,72.9,2,'Encender',encender)
    for(const [i,q] of COSAS.entries())if(!vacia(i))add(q.x,q.z,1.7,{coco:'Recoger cocos',madera:'Recoger madera',fruta:'Recoger fruta',fuente:'Llenar agua',cofre:'Abrir cofre'}[q.t],()=>tomar(i))
    if(E.cap>=2&&!E.nivel&&E.berta===2)add(E.bx,E.bz,4.2,'Poner vela · 2 maderas',vela);if(E.casco<95&&E.nm&&E.cap>=2)add(E.bx,E.bz,3.6,'Reparar · 1 madera',reparar)
  }else{buscarTravesia(add,c);buscarVinculos(add,c)
    const d=orilla(E.bx,E.bz);if(E.cap>=2&&d<[2.7,3.4,4.5][E.nivel]&&caja(E.bx,E.bz)>10&&(arena=playa()))c.push({d:2.5,x:E.bx,z:E.bz,t:'Desembarcar',fn:bajar})
    if(E.cap>=2)peces.forEach(q=>{if(q.q)add(q.x,q.z,2.8,'Pescar',()=>pescar(q))})
  }
  buscarActos(add,c);if(bat.on)return c.find(q=>q.fuego)||null
  // Mejorar gana a subir solo si ya tienes la madera.
  c.sort((a,b)=>a.d-b.d);const v=c.find(q=>q.fn===vela);if(v&&E.nm>=2&&c[0].fn===subir)return v;const r=c.find(q=>q.fn===reparar);if(r&&E.casco<60&&c[0].fn===subir)return r;return c.find(q=>q.fn!==vela||E.nm>=2)||null
}
function accion(){if(!acc||modo!=='juego')return;pide=-9;ultima=null;const {fn}=acc,pie=E.pie;fn();if(E.pie!==pie)recien=reloj}
const vacia=i=>{const t=E.tomadas[i];return t!==undefined&&(COSAS[i].t==='cofre'||(E.dia+E.hora)-t<.5)}
// En mares conocidos (desde el acto 2) las islas dan menos: hay que administrarse
// CABE(): lo que cabe de comida y de agua recogiendo en tierra; pescar no tiene tope
// Los cofres de las islas nuevas dan más madera y menos monedas: con todos juntos no alcanza para mejorarlo todo
const ORO_C=f=>f?don('vera')?8:5:don('vera')?40:25
// Para qué sirve lo que se junta: siempre lo siguiente que te falta, con su cuenta
function proxima(){const l=PARTES.map(([k,d,n],i)=>{const v=parte(k);return{k,d,n,i,v,rara:v===2&&!(E.raras>>i&1),p:v<3?precio(v):null}}).filter(q=>q.p);return l.find(q=>q.i===E.pin-1)||l.sort((a,b)=>a.rara-b.rara||a.v-b.v||a.p[1]-b.p[1])[0]}
const yaDa=q=>!q.rara&&E.oro>=q.p[0]&&E.nm>=q.p[1]
function sirve_(t){if(t==='madera'||t==='cofre'){if(!E.nivel)return` · Vela: ${min(2,E.nm)} de 2`;if(E.cap<9)return' · Con ella reparas el barco';if(E.nivel<2)return` · Goleta: ${min(8,E.nm)} de 8 maderas`+(t==='cofre'?`, ${min(40,E.oro)} de 40 monedas`:'')
    const q=proxima();if(!q)return'';return yaDa(q)?` · ¡Ya alcanza para ${q.n.toLowerCase()}! Llévalo con Fermín`:` · ${q.n}: ${min(q.p[1],E.nm)} de ${q.p[1]} maderas`+(t==='cofre'||E.nm>=q.p[1]?`, ${min(q.p[0],E.oro)} de ${q.p[0]} monedas`:'')}
  if(!(E.rincon&2)&&E.berta!==2)return'';const l=RECETAS.map((r,k)=>({r,k})).filter(({r,k})=>r&&(k!==4||E.notas>>4&1)&&E.sal>=(r[5]||0)&&E.esp>=(r[6]||0)),f=q=>max(0,q.r[1]-E.nc)+max(0,q.r[2]-E.na)+max(0,q.r[3]-E.nm),q=l.sort((a,b)=>f(a)-f(b)||b.r[1]+b.r[2]-a.r[1]-a.r[2])[0];if(E.cap<4||!q)return'';return f(q)?` · ${q.r[0]}: te falta ${f(q)}`:` · Ya alcanza para ${q.r[0][0].toLowerCase()+q.r[0].slice(1)}`}
function tomar(i){const q=COSAS[i],n=E.cap>=9?1:2,f=E.cap>=9?3:5;if(q.t==='coco'&&E.na>=CABE()||q.t==='fruta'&&E.nc>=CABE())return aviso(`No te cabe más ${q.t==='coco'?'agua':'comida'}: llevas ${q.t==='coco'?E.na:E.nc}`);E.tomadas[i]=E.dia+E.hora;if(q.t==='coco'){E.na+=n;faena(i,'coco',`+${n} de agua: cocos`+sirve_('coco'))}if(q.t==='madera'){E.nm+=2;faena(i,'madera','+2 de madera'+sirve_('madera'))}if(q.t==='fruta'){E.nc+=n;aviso(`+${n} de comida: fruta`+sirve_('fruta'))}if(q.t==='fuente'){const l=max(0,min(f,CABE()-E.na));E.na+=l;E.agua=100;aviso(l?`Bebes hasta hartarte y llenas ${l} de agua`:'Bebes hasta hartarte. No te cabe más agua')}if(q.t==='cofre'){const f=ISLAS.find(I=>I.id===q.isla)?.fija,w=f?6:3;E.na+=2;E.nc+=2;E.nm+=w;const m=ORO_C(f)+(via('vera',2)?f?5:15:0);if(E.cap>=9)E.oro+=m;practica('vera');aviso('Un cofre: +2 comida, +2 agua, +'+w+' madera'+(E.cap>=9?', +'+m+' monedas':'')+sirve_('cofre'))}const s={fruta:'hojas',fuente:'chorro',cofre:'cofre'}[q.t];if(s)suena(s);hud();guardar()}
// Se baja donde haya sitio para caminar, no en un hueco entre rocas
const holgado=(x,z)=>pisable(x,z)&&[[.35,0],[-.35,0],[0,.35],[0,-.35]].filter(([a,b])=>pisable(x+a,z+b)).length>2
function playa(){const [gx,gz]=gradiente(orilla,E.bx,E.bz),d=orilla(E.bx,E.bz);for(const f of[holgado,pisable])for(let k=.8;k<3.2;k+=.3){const x=E.bx-gx*(d+k),z=E.bz-gz*(d+k);if(f(x,z))return[x,z]}return null}
// Desde donde se baja siempre se puede volver a subir, por ancha que sea la orilla
let desde=null
function cercaBarco(){const p=E.cap>1&&playa(),q=p=>{const d=p?hypot(p[0]-E.bx,p[1]-E.bz):0;return d<7?d+.5:0};return max(E.cap?[3.3,3.5,4][E.nivel]:3,q(p),nada?barcoD(E.x,E.z)<1.7?99:0:q(desde))}
let arena=null // el último sitio bueno para bajar
function bajar(){const p=playa()||arena;if(!p||hypot(p[0]-E.bx,p[1]-E.bz)>8)return;amarrar(1);[E.x,E.z]=desde=p;E.pie=1;vel=avance=giroT=0;suena('bajar');const I=ISLAS.find(i=>i.c.some(([x,z,r])=>hypot(E.x-x,E.z-z)<r));if(I){E.isla=ISLAS.indexOf(I)+1;if(I.n!=='Islote')aviso(I.n);cuotaF()}guardar()}
// En tierra, el barco se arrima de costado a la orilla, poco a poco
let muelleA=null,topeM=0,cercaM=9
function amarrar(n){if(n){topeM=0;cercaM=9;const [gx,gz]=gradiente(orilla,E.bx,E.bz),a=atan2(-gx,-gz);muelleA=abs(wrap(a-E.bh,PI*2))<PI/2?a:a+PI;return}}
function atracado(dt){if(muelleA===null)return;const falta=wrap(muelleA-E.bh,PI*2);if(abs(falta)>.04)E.bh+=clamp(falta,-1.4*dt,1.4*dt);const d=orilla(E.bx,E.bz)-ANCHO()-.35;if(d>.05){const [gx,gz]=gradiente(orilla,E.bx,E.bz),k=min(d,dt*1.3);E.bx-=gx*k;E.bz-=gz*k}if(chocarYo()&&abs(falta)<.06)muelleA=null
  // Cuando ya no se arrima más, queda amarrado: si siguiera intentándolo contra la orilla, temblaría
  const f=abs(falta)+max(0,d);if(f<cercaM-.02){cercaM=f;topeM=0}else if((topeM+=dt)>.25)muelleA=null}
function chocarYo(antes){const b={x:E.bx,z:E.bz,a:E.bh},h=chocar(b,LARGO(),ANCHO(),antes);E.bx=b.x;E.bz=b.z;E.bh=b.a;return h}
function subir(){E.pie=0;agachado=hundido=0;alto=null;nada=false;vel=avance=giroT=0;muelleA=null;suena('subir');if(E.bronce)suena('campana',null,null,.4);if(E.cap>=9&&tieneR(RUTA_S))E.corriente=max(E.corriente,25);if(E.cap===0){E.cap=1;alerta=0;aviso(TACTIL?'Toca los remos para avanzar y gira el timón. No entres en la luz de las lanchas.':'Sal de la bahía. No entres en la luz de las lanchas.',7000)}guardar()}
function reparar(){E.nm--;E.casco=min(100,E.casco+(malos().includes('bruna')?12:20)+pericia('bruna')*3+(via('bruna',1)?8:0));practica('bruna');suena('martillo');hud();guardar()}
function vela(){avance=0;if(E.nm<2)return;tino(34,ok=>{if(!ok){suena('fallo');return aviso('El viento te arranca la lona de las manos. ¡Otra vez!')}E.nm-=2;E.nivel=1;armarBarca();bien();cinta('vela',()=>{if(E.cap===4)E.cap=5})})}

// ---------- Pesca
let pez=null
function pescar(q){tino(30-min(8,E.pescados),ok=>{Object.assign(capt,{t:0,c:q.c,x:q.x,z:q.z,ok});salpica(q.x,q.z,ok?22:9,ok?1.25:.8);if(ok){const mas=E.cebo?1:0;E.cebo-=mas;E.nc+=1+mas;E.pescados++;q.q--;if(!q.q)q.esp=80;q.susto=reloj;q.sal=-2;q.sp=0;bien();aviso((mas?'¡Picaron dos con la carnada! +2 comida':'¡Lo tienes! +1 comida')+(q.q?'':'. El banco se aleja'))}else{suena('fallo');aviso('Se escapó. Prueba otra vez')}});pez.q=q;suena('lanzar')}
function tino(w,fin){$('toast').hidden=true;modo='pesca';parar();vel=0;pez={fin,t:0,a:12+Math.random()*(76-w),w,v:.55+Math.random()*.25};$('fz').style.left=pez.a+'%';$('fz').style.width=w+'%';$('fish').hidden=false;accionTexto('Tirar')}
function tirar(){if(!pez||pez.t<(pez.q?LANCE:.25))return;const m=pez.m,ok=m>=pez.a&&m<=pez.a+pez.w,fin=pez.fin;pez=null;$('fish').hidden=true;modo='juego';fin(ok);hud();guardar()}

// ---------- Historia
const YO='Tú'
async function hNilo(){foco=gente.nilo.position
  await charla([['Niño','¡No te acerques! Tengo un cuchillo. Bueno, es una concha. Pero corta.'],[YO,'Tranquilo. Yo también huyo.'],['Niño','Ya lo sé. Estás en todos los carteles. Soy Nilo. Servía la mesa del gobernador.']])
  await charla([['Nilo','Esa noche estaba bajo la mesa. Vi entrar unas botas. No eran las tuyas.'],['Nilo','Solo le vi la mano: un anillo de plata con un lobo.']])
  const r=await di('Nilo','¿Me llevas? No como mucho. Bueno, sí. Pero remo.',['Sube. Aquí nadie se queda atrás','Si trabajas, comes']);await di('Nilo',r?'Trato hecho. Pero la primera noche elijo yo dónde dormir.':'Nadie me había dicho eso nunca.')
  await alBarco('nilo',[['Nilo','Al sur hay una cala con agua dulce. Allí vive Berta, que cocinaba para la armada.']]);E.nilo=2;E.lealtadNilo=r?1:2;E.cap=max(E.cap,3);armarBarca();E.cazador=1;sigue();aviso('Nilo se une a tu manada');bien();setTimeout(()=>{if(modo==='juego')aviso('Velas negras en el horizonte. Si te ven, huye entre las rocas: su barco no cabe.',8000)},9000)}
async function hBerta(){foco=gente.berta.position
  if(!E.berta){await charla([['Berta','Si vienes a robar, la olla quema. Si vienes a comer, también.'],[YO,'Busco agua. Y gente en quien confiar.'],['Berta','Agua hay en la fuente. Confianza no regalo.']]);await di('Berta','Tráeme 3 de comida. A ver si sabes cuidar de alguien.',['Hecho']);E.berta=1;E.cap=max(E.cap,3)}
  if(E.nc<3){await di('Berta','Te faltan '+(3-E.nc)+' de comida. Pesca donde veas saltar peces, o busca fruta.');sigue();return}
  const r=await di('Berta','Vaya. Ya tienes los 3. ¿Los conseguiste tú?',['Sí. Y los compartimos ahora','Son tuyos. Era el trato']);E.nc-=3;E.comida=100;await di('Berta',r?'Cumples. Con eso me vale. Los que comparten mucho suelen querer algo.':'Compartir es de tontos o de familia. A ver cuál eres.')
  await charla([['Berta','Conocí a tu padre. Se metía en líos igual que tú.'],[YO,'Mi padre murió en el mar.'],['Berta','Eso dicen. Pregúntale a Tomás, el del faro. Pero esa barca necesita una vela.']])
  await alBarco('berta');E.berta=2;E.lealtadBerta=r?1:2;E.cap=max(E.cap,E.nivel?5:4);armarBarca();sigue();aviso('Berta se une: ahora la comida alimenta más');bien()}
async function hTomas(){if(E.cap===36&&!(E.avisos&4))return avisar(2);if(pideAyuda('tomas'))return hAliado('tomas');foco=gente.tomas.position
  if(E.cap<5){await di('Tomás','El faro está cerrado. Vuelve con tripulación y un barco que lo parezca.');sigue();return}
  if(E.cap>=7){await di('Tomás',E.cap===7?'¿Qué haces aquí todavía? ¡A la niebla, corre!':'El mapa está incompleto. Tu padre siempre lo hacía todo a trozos.');sigue();return}
  if(!E.tomas){await charla([['Tomás','Esa cara… Pensé que eras un fantasma. Eres igual que él.'],[YO,'¿Conocías a mi padre?'],['Tomás','Fuimos la misma tripulación: la Manada. Todos llevábamos esto.'],['Tomás','Un anillo de plata. Con un lobo.'],['Nilo','Ese es. ¡Ese es el anillo que vi!']]);const r=await di('Tomás','Entonces fue uno de los nuestros. Solo quedamos dos con anillo, y yo no he salido de aquí.',['¿Quién es el otro?','¿Mi padre está vivo?']);await di('Tomás',r?'Me pidió que no te lo dijera nunca. Así que no te lo voy a decir. Pero mírame la cara.':'El otro es tu padre.');E.tomas=1}
  E.cap=6;await di('Tomás','Partió su mapa en cuatro. Un pedazo está en lo alto del faro. La leña está seca; falta quien le saque chispa. Ojo: lo verán todos. También ellos.');sigue();aviso('Enciende el faro. Hacen falta tres buenas chispas.')}
let chispas_=0
function encender(){tino(30-chispas_*5,ok=>{suena(ok?'prende':'fallo');for(let i=0;i<10;i++)chispa(112.4+Math.random()*.6-.3,SUELO+1.2,72.9+Math.random()*.6-.3,Math.random()*3-1.5,2,Math.random()*3-1.5,.5,.1,'#ffb347',6,1);if(!ok)return aviso('El viento apaga la chispa. Prueba otra vez.');if(++chispas_<3)return aviso(['','Prendió la yesca. ¡Sopla, que no se muera!','Ya hay llama. ¡Una más y se ve en todo el mar!'][chispas_]);chispas_=0;faroArde()})}
async function faroArde(){await cinta('faro',()=>{E.hora=.88;E.cap=7;E.mapa=1});[caza.x,caza.z]=[85,49];caza.modo=1;caza.perd=0;caza.frio=5;foco=faroG.position;bien();await charla([[YO,'Un trozo de pergamino. La letra es suya. «Si lees esto, ya te están buscando. Perdóname».'],['Nilo','¡Velas negras! ¡Vienen hacia la luz!'],['Berta','Al barco. Hay niebla al sureste, ahí no nos verán. ¡Corre!']]);sigue()}
async function finActo(){E.cap=8;caza.modo=0;[caza.x,caza.z]=[98.8,115.4];caza.frio=40;await cinta('bruma');foco=null
  await charla([['Nilo','Ya no los oigo.'],['Berta','Respira. Hoy comemos todos.'],[YO,'Mi padre está vivo. Y mató al gobernador.'],['Berta','O alguien quiere que lo creas. Quedan tres pedazos de mapa.'],['Nilo','Entonces quedan tres islas. ¿Cómo nos llamamos? Toda tripulación tiene un nombre.'],[YO,'Manada.']]);await actoDos()}

// ---------- Guardias y persecución
let alerta=0,lan=0
// Cada guardia: 0 hace su ronda, 1 vio algo y se acerca a mirar, 2 te persigue, 3 vuelve a su puesto
const TORRES=r=>r.tor?!E.p2:E.cap===0||E.cap===25
function vigilar(dt){
  let peor=0,ven=false;const n=noche(E.hora),pn=pos()
  for(const [i,r] of RONDAS.entries()){const on=r.tor?E.cap>=9&&hypot(pn.x-216,pn.z-58)<40&&!(r.tor===2&&E.vera===2):E.cap<2||E.cap===25&&!(E.pio===1&&i%2);r.o.visible=on;if(!on||E.dentro){if(E.dentro)r.m=r.ve=0;apagar(r);if(!on)r.m=r.ve=0;continue}
    const quieto=modo!=='juego',al=ALC*(agachado?.55:1)*(plato_(3)?.75:1)*(penumbra(E.x,E.z)?.72:1);let v=0,ve=false;const dx=E.x-r.x,dz=E.z-r.z,d=hypot(dx,dz)
    if(!quieto&&E.pie&&!nada&&TORRES(r)&&(r.tor&&r.m<2?enPatio(E.x,E.z):true)){const frente=abs(wrap(atan2(dx,dz)-r.a,PI*2));ve=(d<al||r.m===2&&d<11)&&(d<(agachado?.7:.9)||frente<(r.m?1.1:ANG)&&!(r===RONDAS[0]&&!r.m&&wrap(atan2(dx,dz)-r.a,PI*2)>0))&&seVe(r.x,r.z,E.x,E.z)
      // De día se distingue a alguien desde lejos, aunque todavía no se sepa quién es
      if(!ve&&!r.m&&n<.4&&!agachado&&d<9&&frente<.6&&!(r.mira>0)&&seVe(r.x,r.z,E.x,E.z)){r.mira=6;globo(r.o,uno_(['¿Y ese quién es?','¿Conoces a ese?','Mira allá…']),'Guardia')}}
    if(r.mira>0)r.mira-=dt
    if(r.m<2){if(ve){r.ult=[E.x,E.z];if((r.fre=(r.fre||0)-dt)<0)r.ve=min(1,r.ve+dt*(d<2?2:.62)*(don('nilo')?.5:1)*(1-pericia('nilo')*.04)*(via('nilo',2)?.75:1)*(E.soborno>0?.5:1)*(tuto?.4:1)*vistaF()*dif());if(!r.m&&r.ve>.04){r.m=1;r.esp2=2.4;globo(r.o,uno_(['¿Quién está ahí?','¿Quién anda ahí?','¡Alto! ¿Quién eres?']),'Guardia');suena('alerta')}if(r.ve>=1)subeAlerta(r)}else r.ve=max(0,r.ve-dt*.4)}
    if(r.m===2){if(ve){r.ult=[E.x,E.z];r.pierde=0}else r.pierde=(r.pierde||0)+dt;if((r.tarda-=dt)<0&&!quieto){v=(E.pie&&d<1?2:3.95)*(don('nilo')?.92:1);guiarse(r,...(ve||r.pierde<1.2?[E.x,E.z]:r.ult),v,dt);if(d<.9&&E.pie){if(atrapar())return;continue}}
      if(!E.pie||nada||r.pierde>4.5||!TORRES(r)||r.tor&&hypot(E.x-213.5,E.z-55)>17){for(const q of RONDAS)if(q.m===2&&!!q.tor===!!r.tor){q.m=3;q.ve=0;q.ruta=null;q.pierde=0}rumor=min(rumor,3);globo(r.o,E.pie&&!nada?uno_(['¡Lo perdimos!','¿Por dónde se fue?','Se nos escapó otra vez.']):'¡Se escapa por el agua!','Guardia')}}
    else if(r.m===1){const [ux,uz]=r.ult,q=hypot(ux-r.x,uz-r.z);r.w=atan2(ux-r.x,uz-r.z);if(q>1.2&&!quieto&&(r.esp2-=dt)<1.7){v=r.terco?2.7:1.7;guiarse(r,ux,uz,v,dt)}if(!ve&&r.ve<=0&&(q<=1.3&&!r.terco||(r.esp2-=dt)<-4-(r.terco||0))){r.m=3;r.terco=0;r.ruta=null;globo(r.o,uno_(['Habrá sido un gato.','Nada. Estoy viendo cosas.','Juraría que había alguien.']),'Guardia')}}
    else if(r.m===3){const t=r.p[r.i];v=1.8;if(quieto)v=0;else if(guiarse(r,...t,v,dt))r.m=0}
    else if(r.esp>0)r.esp-=dt
    else{const [tx,tz]=r.p[r.i],l=hypot(tx-r.x,tz-r.z),m=r.v*dt;v=r.v;if(l<=m){r.x=tx;r.z=tz;if(r.i+r.d<0||r.i+r.d>=r.p.length){r.d*=-1;r.nd=(r.nd||0)+1;r.esp=2.6+rnd(r.nd*3.1+i)*2.6}r.i+=r.d}else{r.x+=(tx-r.x)/l*m;r.z+=(tz-r.z)/l*m;r.w=atan2(tx-r.x,tz-r.z)}}
    r.a+=wrap((r.w??0)-r.a,PI*2)*min(1,dt*(r.m?8:4));r.o.position.set(r.x,SUELO,r.z);r.o.rotation.y=r.a+(r.m||r.esp<=0?0:sin(reloj*1.4+i)*.5);if(min(hypot(r.x-mira.x,r.z-mira.z),hypot(r.x-pn.x,r.z-pn.z))>45){r.o.visible=false;apagar(r);continue}
    if(dt)andar(r.o,v,dt,r.m===1||r.m===2&&(r.tarda>0||ve&&d>2.2)||r.mira>4.4?'señala':r.m===2?'persigue':r.esp>0&&!r.m?['descansa','otea','frio','guardia'][((r.nd||0)+i)%4]:'guardia');lumbre(r,n,dt)
    peor=max(peor,r.m===2?1:r.ve);ven||=ve}
  let visto=0
  for(const l of LANCHAS){l.o.visible=l.c.visible=E.cap<2||E.cap===25;if(!l.o.visible)continue;const [tx,tz]=l.p[l.i],d=hypot(tx-l.x,tz-l.z);if(d<.4)l.i=(l.i+1)%l.p.length;else{l.x+=(tx-l.x)/d*1.7*dt;l.z+=(tz-l.z)/d*1.7*dt;l.a+=wrap(atan2(-(tz-l.z),tx-l.x)-l.a,PI*2)*min(1,dt*2)}flota(l.o,l.x,l.z,l.a);l.c.position.set(l.x,.42,l.z);if((E.cap===1||E.cap===25)&&!E.pie&&hypot(E.bx-l.x,E.bz-l.z)<l.R||nada&&!(hundido>0)&&hypot(E.x-l.x,E.z-l.z)<l.R*.8)visto=2}
  lan=visto&&modo==='juego'?min(1,lan+visto*(don('nilo')?.5:1)*dif()*dt):max(0,lan-dt*.6);if(lan>=1&&modo==='juego')return void atrapar()
  alerta=max(peor,lan);verAlerta(peor,dt);if((visto||ven)&&modo==='juego'&&floor(reloj*2.2)!==floor((reloj-dt)*2.2))suena('alerta')
  if(modo==='juego')cuchicheo(dt)
}
// Uno grita y los que están cerca se suman
function alarma(r){sumaF('c',10);let k=0;for(const q of RONDAS)if(q.o.visible&&!!q.tor===!!r.tor&&q.m!==2&&hypot(q.x-r.x,q.z-r.z)<13){q.m=2;q.ve=1;q.ult=[E.x,E.z];q.pierde=0;q.ruta=null;q.tarda=q===r?.45:.7+k++*.3;if(q!==r&&k<3)setTimeout(()=>{if(q.m===2&&modo==='juego')globo(q.o,uno_(['¡Por allí!','¡A la capucha roja!','¡Que no escape!','¡Yo lo rodeo!']),'Guardia 2')},500+k*500)}
  globo(r.o,uno_(['¡Atrápenlo!','¡Es la capucha roja! ¡Atrápenlo!','¡Alto ahí! ¡Atrápenlo!']),'Guardia');suena('alerta')}
function guiarse(r,x,z,v,dt){const q=r.ruta;let t=[x,z];if(!libre(r.x,r.z,x,z)){if(!q||reloj-q.t>.8||hypot(q.x-x,q.z-z)>3||!q.r[q.i])r.ruta={t:reloj,x,z,i:1,r:sendero(r.x,r.z,x,z,2600)};t=r.ruta.r[r.ruta.i]||t}else r.ruta=null
  const a=t[0]-r.x,b=t[1]-r.z,l=hypot(a,b),m=v*dt;if(l>.03)r.w=atan2(a,b);if(l<=m){r.x=t[0];r.z=t[1];if(r.ruta)r.ruta.i++;else return true}else{r.x+=a/l*m;r.z+=b/l*m}return false}
function atrapar(){if(modo!=='juego')return false;alerta=lan=rumor=agachado=0;alto=null;for(const r of RONDAS){if(r.m===2||r.m===1){r.m=3;r.ruta=null}r.ve=0}suena('atrapado');cuenta(1);sumaF('c',8);if(E.cap===25)atraparPuerto();else if(E.cap>=9)telon('Te atraparon','Los guardias de Cosme te sacan a empujones. Se cobran la molestia de tu bolsa.',()=>{if(!cubre()){E.oro=floor(E.oro*.7);E.fardo=0}E.x=217;E.z=65},1500);else telon('Te atraparon',E.cap?'Las lanchas te rodean. Esta vez logras saltar por la borda.':'Te encierran en una celda. La cerradura es más vieja que tú.',()=>{if(E.cap===0){[E.x,E.z]=INICIO}else{E.bx=17.6;E.bz=6.3;E.bh=0;vel=0}},1500);return true}
function cazar(dt){
  if(!E.cazador||modo!=='juego')return;caza.frio=max(0,caza.frio-dt);const p=pos(),d=hypot(p.x-caza.x,p.z-caza.z),dn=hypot(E.bx-NIEBLA.x,E.bz-NIEBLA.z),oculto=E.pie||dn<NIEBLA.r||hypot(E.bx-222,E.bz-62)<24||orilla(E.bx,E.bz)<1.2,ve=(noche(E.hora)>.5?10:15)*(E.rincon&1?.8:1)*(via('nilo',2)?.88:1)*(1+malaF(puertoF(),'b')*.08)
  if(caza.modo===0){if(!oculto&&d<ve&&!caza.frio){caza.modo=1;caza.perd=0;aviso('¡El Cazador te vio! Huye entre las rocas o baja a tierra.');suena('cuerno',caza.x,caza.z,1.6)}}
  else{caza.perd=oculto||d>24?caza.perd+dt:max(0,caza.perd-dt);if(caza.perd>(E.cap===7?1e9:via('simon',2)?3:5)){caza.modo=0;caza.frio=14;aviso('Lo perdiste. Por ahora.');bien()}}
  let tx,tz;if(caza.modo&&!(E.pie&&d<9)){tx=p.x;tz=p.z}else{const R=E.cap>=9?RUTA2:RUTA;[tx,tz]=R[caza.i%R.length];if(hypot(tx-caza.x,tz-caza.z)<4)caza.i=(caza.i+1)%R.length}
  // Después de embestir, rebota y recula un momento
  guiar(caza,tx,tz,caza.golpe>2.4?-1.4:(caza.modo?[3.75,5.1,5.8][E.nivel]:2.6)*(caza.frio>10&&!caza.modo?.7:1),1.1,dt);caza.golpe-=dt
  if(E.cap===7&&!E.pie&&dn<NIEBLA.r*.6)finActo()
}
const sign=v=>v<0?-1:1
// ---------- Casco contra casco: cada barco es una cápsula. Devuelve cuánto se meten y hacia dónde sale el primero
function encima(a,La,wa,b,Lb,wb){
  const seg=(q,h)=>[q.x+cos(q.a)*h,q.z-sin(q.a)*h,q.x-cos(q.a)*h,q.z+sin(q.a)*h],A=seg(a,La/2-wa),B=seg(b,Lb/2-wb);let m=99,nx=0,nz=0
  const cerca=(x,z,[u,v,s,t],k)=>{const du=s-u,dv=t-v,f=clamp(((x-u)*du+(z-v)*dv)/(du*du+dv*dv||1),0,1),i=(x-u-du*f)*k,j=(z-v-dv*f)*k,d=hypot(i,j);if(d<m){m=d;nx=i;nz=j}}
  cerca(A[0],A[1],B,1);cerca(A[2],A[3],B,1);cerca(B[0],B[1],A,-1);cerca(B[2],B[3],A,-1)
  // Atravesados del todo, la distancia ya no dice hacia dónde: se separan de centro a centro
  const lado=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]),a0=[A[0],A[1]],a1=[A[2],A[3]],b0=[B[0],B[1]],b1=[B[2],B[3]],cruz=lado(a0,a1,b0)*lado(a0,a1,b1)<0&&lado(b0,b1,a0)*lado(b0,b1,a1)<0
  if(cruz||m<.001){nx=a.x-b.x;nz=a.z-b.z;m=0;if(!nx&&!nz)nx=1}
  const l=hypot(nx,nz)||1;return[wa+wb-m,nx/l,nz/l]}
// Cuánto se mete un barril en un barco. Sin barco, en el tuyo
const toca_=(c,q)=>q?encima({x:c.x,z:c.z,a:0},.9,.45,q,q.L||5.6,q.w||1.05):hypot(c.x-E.bx,c.z-E.bz)>6?-9:encima({x:c.x,z:c.z,a:0},.9,.45,{x:E.bx,z:E.bz,a:E.bh},LARGO(),ANCHO())[0]
// Ningún barco atraviesa a otro: se empujan, y el que está anclado no se mueve
let tTope=0
function topar(dt){tTope-=dt
  const L=[caza.o.visible&&caza,...NAVES.filter(q=>q.o?.visible),...(bat.on?[...bat.e.filter(q=>q.hp>0),...bat.amigos]:ALIADAS.filter(q=>q.o.visible)),olvido.o.visible&&olvido,urrB.o?.visible&&urrB].filter(Boolean),largo=q=>q===caza?9:q.L||5.6,ancho=q=>q===caza?1.6:q.w||1.05,ancla=q=>q===caza&&!E.cazador&&!bat.on||q===urrB&&!urrB.ida
  const mueve=(q,x,z)=>{if(agua(q.x+x,q.z+z)>ancho(q)*.8){q.x+=x;q.z+=z}}
  for(const c of cajas)if(c.on)for(const q of tor.o.visible?[...L,tor]:L){if(hypot(c.x-q.x,c.z-q.z)>7)continue;const [p,nx,nz]=toca_(c,q===caza?{...q,L:9,w:1.6}:q);if(p>0){c.x+=nx*min(p,dt*6);c.z+=nz*min(p,dt*6)}}
  for(let n=0;n<3;n++)L.forEach((q,i)=>{for(const o of L.slice(i+1)){if(hypot(q.x-o.x,q.z-o.z)>10)continue;const [p,nx,nz]=encima(q,largo(q),ancho(q),o,largo(o),ancho(o));if(p<=0)continue;const k=min(p,dt*8)*(ancla(q)||ancla(o)?1:.5);if(!ancla(q))mueve(q,nx*k,nz*k);if(!ancla(o))mueve(o,-nx*k,-nz*k)}
    if(hypot(q.x-E.bx,q.z-E.bz)>10)return
    const mide=()=>encima({x:E.bx,z:E.bz,a:E.bh},LARGO(),ANCHO(),q,largo(q),ancho(q)),[p,nx,nz]=mide();if(p<=0)return
    const f=ancla(q)?1:E.pie?0:.6;E.bx+=nx*p*f;E.bz+=nz*p*f;mueve(q,-nx*p*(1-f),-nz*p*(1-f));if(E.pie)return
    chocarYo();const r=mide();if(r[0]>0&&!ancla(q))mueve(q,-r[1]*r[0],-r[2]*r[0]) // contra la orilla, el que cede es el otro
    const x=E.bx-nx*ANCHO(),z=E.bz-nz*ANCHO(),da=-(cos(E.bh)*nx-sin(E.bh)*nz) // da: qué tan de frente le doy
    if(q===caza&&E.cazador){if(caza.golpe<=0){caza.golpe=5;E.casco-=16*dif()*aguante();empuje=[nx*9,nz*9];vel*=.4;tiembla=.7;suena('choque');aviso('¡Te embiste! Repara el barco con madera cuando estés a salvo.');salpica(x,z,26,1.6);hud()}}
    else if(vel>2.5&&da>.4&&tTope<=0){tTope=1;E.casco-=vel*.6*aguante();empuje=[nx*2.5,nz*2.5];tiembla=.25;suena('roca',null,null,.35+vel*.08);salpica(x,z,12,1);hud()}
    if(da>0&&!n)vel*=1-da*min(1,dt*9)})}
// Lleva un barco grande hacia un punto: rodea islas y no entra entre rocas.
function guiar(b,tx,tz,vm,giro,dt){let ux=tx-b.x,uz=tz-b.z,l=hypot(ux,uz)||1;ux/=l;uz/=l;const o=agua(b.x+cos(b.a)*2,b.z-sin(b.a)*2);if(o<6){const [gx,gz]=gradiente(agua,b.x,b.z),k=(6-o)/6*2.2,s=sign(gx*uz-gz*ux);ux+=gx*k-gz*s*k*.8;uz+=gz*k+gx*s*k*.8}
  const antes={x:b.x,z:b.z,a:b.a};b.a+=wrap(atan2(-uz,ux)-b.a,PI*2)*min(1,dt*giro);b.x+=cos(b.a)*vm*dt;b.z-=sin(b.a)*vm*dt;chocar(b,b.L||9,b.w||1.75,antes)}

// ---------- Movimiento
let remando=0,avance=0,giroT=0,ciar=0,vpie=0,empuje=[0,0],tiembla=0,reloj=0,paso=0,cara=0
let heel=0,soplo=[0,0] // soplo: cuánto lo corre el viento, por segundo
// Un barco se apoya en el agua con todo su casco: de proa a popa y de banda a banda. Y si una ola le llega cerca de la borda, lo levanta (o.casco: largo, ancho y alto)
const flota=(o,x,z,a,k=1)=>{const [L,W,H]=o.casco||[2,2,0],c=cos(a),s=sin(a),y=(u,v)=>ola(x+c*u+s*v,z-s*u+c*v),l=L*.42,w=W*.4,f=H?1:min(1,k*.6),p=y(l,0),q=y(-l,0),r=y(0,w),t=y(0,-w),ca=(p-q)/2/l*f,la=(r-t)/2/w*f;let h=(p+q+r+t)/6+y(0,0)/3
  if(H){let m=0;for(const [u,v] of[[.47,0],[.3,.4],[.3,-.4],[0,.5],[0,-.5],[-.3,.45],[-.3,-.45],[-.48,.3],[-.48,-.3]])m=max(m,y(u*L,v*W)-h-u*L*ca-v*W*la);h+=max(0,m-H*.45)}
  o.position.set(x,h,z);o.rotation.set(-Math.atan(la),a,Math.atan(ca),'YXZ')}
const limZ=()=>[E.cap<16?LIM.z0:-252,E.cap<9?152:E.cap<20?LIM.z1:LIM.z2]
// Al chocar se resbala por el borde de lo que haya, con la misma mano mientras dure. Devuelve cuánto avanzó
let mano_=1
const gentio=(x,z)=>[...Object.values(gente),...VECINOS.map(v=>v.g),...PUEBLO.map(v=>v.g),...VISITAS.map(v=>v.g)].some(g=>{if(!g?.visible)return false;const p=g.position,d=hypot(p.x-x,p.z-z);return d<.44&&!g.sigue&&d<hypot(p.x-E.x,p.z-E.z)})
const apto=(x,z)=>pisable(x,z)||puedeNadar(x,z)&&nadable(x,z)
function caminar(dx,dz,v){if(!apto(E.x,E.z))desatascar()
  for(const a of[0,.45,.9,1.3])for(const s of a?[mano_,-mano_]:[1]){const c=cos(a),n=sin(a)*s,l=v*(a?c:1),x=E.x+(dx*c-dz*n)*l,z=E.z+(dz*c+dx*n)*l;if(!apto(x,z)||gentio(x,z))continue;if(a)mano_=s;E.x=x;E.z=z;return l}return 0}
// Una partida guardada, o una escena, pueden dejar a alguien dentro de una pared: sale al hueco más cercano
function desatascar(){for(let r=.1;r<10;r+=.1)for(let a=0;a<6.28;a+=.4)if(apto(E.x+cos(a)*r,E.z+sin(a)*r)){E.x+=cos(a)*r;E.z+=sin(a)*r;return}}
// ---------- A pie: nadar, agacharse y saltar
// alto: el salto en curso (con «a», cae en ese punto). borde: cuánto lleva empujando contra la orilla. hundido: segundos que le quedan bajo el agua
let nada=false,agachado=0,alto=null,borde=0,hundido=0,yoY=SUELO,tBra=0
const barcoD=(x,z)=>{const u=x-E.bx,v=z-E.bz,c=cos(E.bh),s=sin(E.bh),w=ANCHO(),k=clamp(u*c-v*s,w-LARGO()/2,LARGO()/2-w);return hypot(u-k*c,v+k*s)-w}
const cercaNado=(x,z)=>orilla(x,z)<8||hypot(E.bx-x,E.bz-z)<8
const puedeNadar=(x,z)=>!E.dentro&&E.cap!==21&&!bat.on&&cercaNado(x,z)&&(E.cap<2||E.cap>24||caja(x,z)>14)&&barcoD(x,z)>.28
function agacharse(){if(modo!=='juego'||!E.pie||alto)return;if(nada){hundido=hundido>0?0:4.5;salpica(E.x,E.z,8,.6)}else{agachado=agachado?0:1;suena('hojas',null,null,.35)}mandos()}
function brincar(){if(modo!=='juego'||!E.pie||alto)return;agachado=hundido=0;const [dx,dz,m]=rumbo();if(m&&lanzarse(dx,dz))return;alto={t:0,d:nada?.5:.56,h:nada?.3:.72};if(nada)salpica(E.x,E.z,6,.6);else suena('hojas',null,null,.5)}
// Del muelle al agua, o del agua al muelle: busca enfrente dónde caer, sin una pared de por medio
function lanzarse(dx,dz){const l=hypot(dx,dz)||1;for(let k=.35;k<1.8;k+=.12){const x=E.x+dx/l*k,z=E.z+dz/l*k;if(toca(x,z,.05))return false;if(nada||hondura(E.x,E.z)?pisable(x,z)&&holgado(x,z):!pisable(x,z)&&nadable(x,z)&&puedeNadar(x,z)){alto={t:0,d:.42+k*.12,h:.62,de:[E.x,E.z],a:[x,z]};agachado=hundido=borde=0;return true}}return false}
function aPie(dx,dz,m,dt){if(coge&&!alto)[dx,dz,m]=pasosCoger(dx,dz,m,dt)
  if(alto){alto.t+=dt;const k=min(1,alto.t/alto.d);if(alto.a){E.x=alto.de[0]+(alto.a[0]-alto.de[0])*k;E.z=alto.de[1]+(alto.a[1]-alto.de[1])*k;cara+=wrap(atan2(alto.a[0]-alto.de[0],alto.a[1]-alto.de[1])-cara,PI*2)*min(1,dt*14)}
    if(k===1){const w=hondura(E.x,E.z)>.4;if(w)salpica(E.x,E.z,alto.a?18:9,alto.a?1.1:.7);else{Son.pisa(E.x,E.z,1.5);for(let i=0;i<5;i++)chispa(E.x,SUELO+.06,E.z,Math.random()*2-1,.5,Math.random()*2-1,.4,.12,'#e8cf9b',1.5,.5,1)}alto=null}else if(alto.a){vpie=0;return}}
  if(!apto(E.x,E.z))desatascar() // el barco que se arrima, o la marea, apartan a quien nada
  const w=hondura(E.x,E.z);nada=w>=1;if(nada)agachado=0;else hundido=0;if(hundido>0&&(hundido-=dt)<=0){salpica(E.x,E.z,8,.7);mandos()}
  const v=(nada?hundido>0?2.6:2.3:agachado?1.9:3.7-1.5*w)*(plato_(4)?1.14:1)*(1+pericia('tu')*.015)*(via('tu',1)?1.1:1)*(.5+ganas()*.5)*lentoH()*m*(alto?1.12:1)*dt;if(m){cara+=wrap(atan2(dx,dz)-cara,PI*2)*min(1,dt*(nada?6:suelto()?10:14));paso+=dt*m}else paso=0
  const l=m?caminar(dx,dz,v):0;vpie+=((dt?l/dt:0)-vpie)*min(1,dt*18);if(!m)vpie=0
  if(m&&l<v*.5&&!alto){if((borde+=dt)>(nada?.12:.32))lanzarse(dx,dz);if(nada&&!cercaNado(E.x+dx*.5,E.z+dz*.5)&&$('toast').hidden)aviso('Muy lejos para nadar. Vuelve a la orilla o a tu barco.',3500)}else borde=0
  // Cada brazada mueve el agua; con el agua a las rodillas, chapotea
  if(w>.25&&!alto&&(tBra-=dt)<0){const q=vpie>.4;tBra=nada?q?.58:1.5:.34;if(q||nada){const x=E.x+sin(cara)*.4,z=E.z+cos(cara)*.4;onda(q?x:E.x,q?z:E.z,q?.55:.7);if(q&&!(hundido>0)){suena('remoSale',null,null,.55);for(let i=0;i<5;i++)chispa(x,ola(x,z)+.05,z,Math.random()*1.2-.6,.9+Math.random(),Math.random()*1.2-.6,.35,.1,'#dff6fa',8,.9)}}}}
function mover(dt){
  const [dx,dz,m]=rumbo();remando=!E.pie&&(m>0||!E.nivel&&avance>0);if(!jp)giroT*=1-min(1,dt*2.6)
  if(E.pie){atracado(dt);aPie(dx,dz,m,dt);return}
  const antes={x:E.bx,z:E.bz,a:E.bh}
  // Tocando tierra, si se le pide salir hacia atrás, recula sin girar: así nunca queda encajado
  const t=m?wrap(atan2(-dz,dx)-E.bh,PI*2):0,[gx,gz]=gradiente(agua,E.bx,E.bz),recula=m&&ciar>0&&cos(t)<-.2&&dx*gx+dz*gz>.3;ciar-=dt*(recula?.5:1)
  if(recula)vel+=(-2*m-vel)*min(1,dt*4);else if(m){E.bh+=clamp(t*min(1,dt*9),-2.3*vira()*dt,2.3*vira()*dt);const w=aFavor(),mx=[4,5.5,6.4][E.nivel]*impulso()*w*m*max(.25,cos(t));vel+=(mx-vel)*min(1,dt*1.5)}else{ // Con el timón: la vela empuja y la rueda gira el barco. Si toca tierra, se separa solo
    E.bh-=giroT*1.7*vira()*(1-averia()*.35)*min(1,.5+parte('timon')*.12+abs(vel)*.2)*dt;if(avance)vel+=((ciar>0?-1.5:[4,5.5,6.4][E.nivel]*impulso()*aFavor()*avance*(1-abs(giroT)*.25))-vel)*min(1,dt*(ciar>0?3.5:1.2));else vel*=1-min(1,dt*(.7+parte('ancla')*.4))}
  // La arena no rompe el barco: al arrimarse de proa a una playa frena solo. Las rocas y el muelle sí golpean
  {const px=cos(E.bh),pz=-sin(E.bh),k=LARGO()*.5,d=orilla(E.bx+px*k,E.bz+pz*k);if(vel>1.6&&d<2.4&&d<escollo(E.bx+px*k,E.bz+pz*k)&&orilla(E.bx+px*(k+.5),E.bz+pz*(k+.5))<d-.12)vel=max(1.6,min(vel,1.6+max(0,d)*1.7))}
  // Con la vela arriba y viento fuerte, el barco se va hacia donde sopla y la proa lo busca. Pegado a tierra, casi nada
  {const f=E.nivel&&(remando||avance>0)&&!(ciar>0)?max(0,aire.f-.55)*izada*suave((agua(E.bx,E.bz)-1.5)/3):0;soplo=[cos(aire.a)*f*1.2,-sin(aire.a)*f*1.2];E.bx+=soplo[0]*dt;E.bz+=soplo[1]*dt;E.bh+=sin(aire.a-E.bh)*f*.14*dt}
  E.bx+=(cos(E.bh)*vel+empuje[0])*dt;E.bz+=(-sin(E.bh)*vel+empuje[1])*dt;empuje=empuje.map(q=>q*(1-min(1,dt*(3+parte('ancla')))));if(E.quilla&&E.cap>=18)romperHielo();const golpeT=chocarYo(antes);if(golpeT)ciar=.8
  if(golpeT>.004){if(vel>3){E.casco-=vel*.6*aguante();suena('roca',null,null,.35+vel*.08);salpica(E.bx+cos(E.bh)*LARGO()*.45,E.bz-sin(E.bh)*LARGO()*.45,10,1);hud()}vel*=max(.3,1-dt*9)}let nx=E.bx,nz=E.bz
  if(E.cap>=2&&E.cap<25&&caja(nx,nz)<14){const [gx,gz]=gradiente(caja,nx,nz);const f=min(14-caja(nx,nz),9*dt);nx+=gx*f;nz+=gz*f;if($('toast').hidden)aviso('El puerto está lleno de guardias. Mejor no volver.')}
  const [Z0,Z1]=limZ(),X1=E.cap<9?178:LIM.x1;if(nx<LIM.x0||nx>X1||nz<Z0||nz>Z1){nx=clamp(nx,LIM.x0,X1);nz=clamp(nz,Z0,Z1);if($('toast').hidden)aviso('Más allá empieza otro mar. Todavía no.')}
  E.bx=nx;E.bz=nz;if(vel>1&&floor(reloj*9)!==floor((reloj-dt)*9)){if(vel>2){const p=LARGO()*.45,y=ola(nx,nz)+.1;for(const s of[-1,1])for(let n=0;n<=E.nivel;n++){const q=.9+Math.random();chispa(nx+cos(E.bh)*p,y,nz-sin(E.bh)*p,-sin(E.bh)*s*q+cos(E.bh)*vel*.4,1+Math.random()*vel*.4,-cos(E.bh)*s*q-sin(E.bh)*vel*.4,.5,.15+Math.random()*.15,n%2?'#ffffff':'#dff6fa',8,.9)}}}
  for(const c of cajas)if(c.on&&toca_(c)>-.12){c.on=false;if(c.t===0){E.nm++;aviso('+1 madera')}else if(c.t===1){E.na++;aviso('+1 agua')}else{E.nc++;aviso('+1 comida')}suena('tronco');salpica(c.x,c.z,8,.7);hud()}
}
function transitar(){if(modo!=='juego')return;if(E.cap===1&&hypot(E.bx-15,E.bz)>31){alerta=0;E.cap=2;cinta('amanecer',()=>{E.hora=.3;E.bx=max(E.bx,34);E.bz=clamp(E.bz,-6,24);E.agua=min(E.agua,58);E.comida=min(E.comida,62)})}}

// ---------- Objetivo
function meta(){if(E.dentro)return['Sal cuando quieras',...SALIDA_];const en_=metaEnc()||metaHilo();if(en_)return en_
  const s=(c,x,z)=>[c,x,z];let m
  if(E.cap===0)m=metaRescate()||s('Llega al muelle sin que te vean',E.bx,E.bz);else if(E.cap===1)m=s('Sal de la bahía',31.1,36.6);else if(E.cap===2)m=s(E.pie?'Mira quién hay en la isla':'Rema hasta la isla',gente.nilo.position.x,gente.nilo.position.z)
  else if(E.cap===3){if(!E.nilo)m=s('Habla con el niño de Cayo Palmera',gente.nilo.position.x,gente.nilo.position.z);else if(E.berta===1&&E.nc<3){const p=peces.filter(q=>q.q).sort((a,b)=>hypot(a.x-pos().x,a.z-pos().z)-hypot(b.x-pos().x,b.z-pos().z))[0];m=s('Consigue comida: '+E.nc+' de 3',p?.x??41.9,p?.z??58.7)}else m=s(E.berta?'Lleva la comida a Berta':'Busca a Berta en la cala',gente.berta.position.x,gente.berta.position.z)}
  else if(E.cap===4){if(E.nm<2){m=s('Busca madera para el mástil',...cerca('madera'))}else m=s('Pon la vela, junto a tu barco en tierra',E.bx,E.bz)}
  else if(E.cap===5)m=s('Navega a Punta Faro',gente.tomas.position.x,gente.tomas.position.z);else if(E.cap===6)m=s('Enciende el faro',112.4,72.9);else if(E.cap===7)m=E.pie?s('¡Al barco!',E.bx,E.bz):s('¡Piérdelos en la niebla!',NIEBLA.x,NIEBLA.z);else m=metaActos(s)
  return m
}
function cerca(t){const p=pos();let b=[pos().x,pos().z],d=1e9;COSAS.forEach((q,i)=>{if((q.t===t||(q.t==='cofre'))&&!vacia(i)){const e=hypot(q.x-p.x,q.z-p.z);if(e<d){d=e;b=[q.x,q.z]}}});return b}
function hud(){pasarDiario();barras()}
function barras(){E.ahu=min(E.ahu,E.nc);$('nb').textContent=malos().length||'';const b=(i,v)=>{const e=$(i);e.lastChild.firstChild.style.transform=`scaleX(${clamp(v/100,0,1)})`;e.classList.toggle('low',v<(i==='bv'?25:35));e.classList.toggle('bien',v>=60)};b('bv',E.vida);b('bc',E.comida);b('ba',E.agua);b('bb',E.casco);b('bf',E.calor);const frio=E.cap>=16&&(pos().z<ZN||E.calor<99);$('bf').hidden=!(frio||document.body.classList.contains('editar'));$('nc').textContent=E.nc;$('na').textContent=E.na;for(const k of['bars','eat','drink','bolsa'])$(k).hidden=E.cap<2&&!document.body.classList.contains('editar')}

// ---------- Quien se une a la Manada se va solo al barco, y salta a bordo, mientras tú sigues jugando
const libre=(x,z,u,v)=>{const n=Math.ceil(hypot(u-x,v-z)/.15);for(let i=1;i<=n;i++)if(!pisable(x+(u-x)*i/n,z+(v-z)*i/n))return false;return true}
// Camino por tierra en casillas de .4, estirado para que no haga escalones
function sendero(x,z,u,v,tope=9000){const p=[x,z];for(let r=.1;r<2&&!pisable(x,z);r+=.1)for(let a=0;a<6.28;a+=.4)if(pisable(p[0]+cos(a)*r,p[1]+sin(a)*r)){x=p[0]+cos(a)*r;z=p[1]+sin(a)*r;break}
  const S=.4,ok=(i,j)=>pisable(x+i*S,z+j*S),k=(i,j)=>i+','+j,q=[[0,0]],de={'0,0':null};let m=[1e9];for(let n=0;n<q.length&&n<tope;n++){const [i,j]=q[n],d=hypot(x+i*S-u,z+j*S-v);if(d<m[0])m=[d,i,j];if(d<1.3)break;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])if(!(k(i+a,j+b)in de)&&ok(i+a,j+b)&&(!a||!b||ok(i+a,j)&&ok(i,j+b))){de[k(i+a,j+b)]=[i,j];q.push([i+a,j+b])}}
  const r=[];for(let c=m.slice(1);c;c=de[k(...c)])r.unshift([x+c[0]*S,z+c[1]*S]);const f=[r[0]];for(let i=0;i<r.length-1;){let j=r.length-1;while(j>i+1&&!libre(...r[i],...r[j]))j--;f.push(r[j]);i=j}return x===p[0]&&z===p[1]?f:[p,...f]}
const van=[]
async function alBarco(k,dicen=[]){if(dicen.length)await charla(dicen);const g=gente[k],p=g.position,r=sendero(p.x,p.z,E.bx,E.bz);let L=0;for(let i=1;i<r.length;i++)L+=hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);g.sigue=1;van.push({k,g,r,i:1,t:0,v:clamp(L/9,2.3,3.6),bx:E.bx,bz:E.bz})}
function caminantes(dt){for(let n=van.length-1;n>=0;n--){const q=van[n],{g}=q,p=g.position,fin=()=>{van.splice(n,1);g.sigue=0;[p.x,p.z]=g.casa;p.y=SUELO;q.fin?.()}
  // Si zarpas antes de que llegue, ya va a bordo
  if(modo==='cine'||modo==='telon'||modo==='menu'||q.k!=='yo'&&E[q.k]!==2||hypot(E.bx-q.bx,E.bz-q.bz)>2.5||(q.t+=dt)>60){fin();continue}
  if(q.salto!==undefined){q.salto+=dt/.75;const k=min(1,q.salto),e=suave(k);p.set(q.x+(E.bx-q.x)*e,SUELO+(ola(E.bx,E.bz)+.35-SUELO)*k+sin(k*PI)*.95,q.z+(E.bz-q.z)*e);g.rotation.y=atan2(E.bx-q.x,E.bz-q.z);andar(g,3*(1-k),dt,'');if(k===1)fin();continue}
  const t=q.r[q.i];if(!t){q.salto=0;q.x=p.x;q.z=p.z;suena('subir',p.x,p.z);continue}
  if(llegar(g,t[0],t[1],q.v,dt))q.i++;andar(g,q.v,dt,'')}}
// Da un paso hacia un punto, girando el cuerpo; dice si ya llegó
function llegar(g,x,z,v,dt){const p=g.position,a=x-p.x,b=z-p.z,l=hypot(a,b),m=v*dt;if(l>.05)g.rotation.y+=wrap(atan2(a,b)-g.rotation.y,PI*2)*min(1,dt*8);if(l<=m||!l){p.x=x;p.z=z;return true}p.x+=a/l*m;p.z+=b/l*m;const n=floor(g.f/PI);if(n!==g.paso){g.paso=n;Son.pisa(p.x,p.z,.3+v*.1)}return false}
// Quien vive en un lugar vuelve siempre a él. Si la historia lo muda, se muda
const vive=(g,x,z)=>{if(!g.casa||g.casa[0]!==x||g.casa[1]!==z){g.casa=[x,z];g.position.set(x,SUELO,z);g.plan=null}}

// ---------- Cuadro a cuadro
const mira=new T.Vector3(),va=new T.Vector3(),c1=new T.Color();let zoom=8,panel=0,gris=E.cap===7?1:0
function colocar(dt=0){E.dentro?pasoZonas({x:E.sale[0],z:E.sale[1]}):pasoZonas(mira,pos())
  vestir();yo.visible=!!E.pie;if(E.pie){const w=hondura(E.x,E.z),o=ola(E.x,E.z),c=yo.h[0].y0,nd=w>=1,suelo_=SUELO-(muelle(E.x,E.z)&&!enPuerto(E.x,E.z)?.05:0),y=nd?o-c*(vpie>.4?1.04:1.72)-(hundido>0?.75:0):suelo_+(o-c*1.35-suelo_)*w;yoY=dt&&abs(y-yoY)<3?yoY+(y-yoY)*min(1,dt*11):y
   yo.position.set(E.x,yoY+(alto?sin(min(1,alto.t/alto.d)*PI)*alto.h:0),E.z);yo.rotation.y=cara;for(const o of yo.sombra)o.visible=!w;if(dt)andar(yo,modo==='juego'?vpie:0,dt,alto?'salta':nd?vpie>.4&&modo==='juego'?'nada':'flote':poseCoger()||(modo==='habla'&&hablante?.startsWith('Tú')?'habla':agachado?'agacha':ocio(dt)));verCoger(dt)}
  if(coge&&!E.pie)guardarCosa()
  asentar(dt);flota(barca,casco.x,casco.z,casco.a,1.8);{const q=averia();barca.position.y-=q*.2;barca.rotation.x+=q*.09};if(!E.pie){heel+=(giroT*min(abs(vel),5)*.028+(E.nivel?sin(E.bh-aire.a)*aire.f*izada*.09:0)-heel)*(dt?min(1,dt*2.4):1);barca.rotation.x+=heel;barca.rotation.z+=abs(vel)*.012+sin(reloj*2.1)*abs(vel)*.008}const t=barca.getObjectByName('tim');if(t){t.visible=!E.pie;const cl=clipPesca();cana.visible=hilo.visible=boya.visible=!!cl;t.clip=cl;if(dt)andar(t,0,dt,cl||(modo==='habla'&&hablante?.startsWith('Tú')?'habla':E.nivel?'timon':'remo'));const q=cl&&(pez?.q||capt),a=PI/2+(q?atan2(-(q.z-E.bz),q.x-E.bx)-E.bh:0);t.rotation.y+=wrap(a-t.rotation.y,PI*2)*(dt?min(1,dt*9):1);if(cl)pescando(t,cl,dt);else t.wm=0
    if(t.remos&&dt)remar(t,dt);if(!E.pie)agarrar(t,dt)}
  tripulacion(dt);velamen(dt)
  gente.nilo.visible=E.nilo!==2||!!gente.nilo.sigue;gente.berta.visible=E.berta!==2||!!gente.berta.sigue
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
function agarrar(t,dt){if(t.pose!=='remo'&&t.pose!=='timon'){t.aw=0;return}t.aw=min(1,(t.aw??1)+dt*3.5);(t.parent||barca).updateMatrixWorld(true);const q=t.pose==='timon'
  if(q&&t.rueda){const w=wrap(E.bh-(t.bh0??E.bh),PI*2);t.bh0=E.bh;if(dt>0)t.gira=(t.gira||0)+((abs(giroT)>.03?-giroT*.75:clamp(w/dt*.5,-.55,.55))+sin(reloj*.7)*.07-(t.gira||0))*min(1,dt*5);t.rueda.rotation.x=t.gira||0;t.rueda.updateMatrixWorld()}
  for(const l of[0,1]){if(q){if(!t.rueda)return;const e=medida(t)/.62,a=l?-.95:.95;manoA(t,l,t.rueda.localToWorld(pt.set(-.02,cos(a)*.24*e,sin(a)*.24*e)),t.aw)}else{const [r,s]=t.remos[l?0:1];manoA(t,l,r.localToWorld(pt.set(0,0,s*-.3)),t.aw)}}}
const pt=new T.Vector3(),pb=new T.Vector3()
function cielo(){
  let i=0;while(i<HORAS.length-2&&HORAS[i+1][0]<=E.hora)i++;const a=HORAS[i],b=HORAS[i+1],k=(E.hora-a[0])/(b[0]-a[0]||1),l=(c,n)=>c.copy(a[n]).lerp(b[n],k)
  const g=c1.set('#22404f'),fr=suave((ZN+14-mira.z)/22)*(E.cap>=16?1:0),br=E.cap>=20&&mira.x<155?suave((mira.z-245)/22):0;horaV=E.hora;friV=fr;braV=br;l(mar.uH.value,1).lerp(g,gris*.7);l(mar.uO.value,2).lerp(g,gris*.4);const n=max(noche(E.hora),gris*.6);if(fr){mar.uH.value.lerp(c2.set(n>.5?'#1d3a66':'#3f7fa8'),fr*.7);mar.uO.value.lerp(c2.set(n>.5?'#4f86ad':'#a9dbe8'),fr*.7)}if(br){mar.uH.value.lerp(c2.set('#3b2740'),br*.5);mar.uO.value.lerp(c2.set('#b0583f'),br*.5)}
  l(hemi.color,3);l(hemi.groundColor,4);if(br)hemi.groundColor.lerp(c2.set('#a0452a'),br*.5);hemi.intensity=a[5]+(b[5]-a[5])*k;l(sol.color,6);sol.intensity=(a[7]+(b[7]-a[7])*k)*(1-gris*.45);scene.background.copy(mar.uH.value);luzU.uCi.value.copy(hemi.color);luzU.uNu.value=(1-n)*(1-gris)
  // El sol cruza el cielo: sombras largas al amanecer y al atardecer
  {const d=clamp((E.hora-.28)/.5,0,1),n1=noche(E.hora);sx=(-20+26*d)*(1-n1)-14*n1;sy=(18+16*sin(d*PI))*(1-n1)+34*n1;sz=(24-4*d)*(1-n1)+20*n1}
  charcoM.uniforms.uN.value=n;charcos.visible=halos.visible=n>.02;haloM.opacity=n*.3;vidrio.color.setRGB(.5+.5*n,.66+.12*n,.86-.42*n)
  const p=pos(),pd=(x,z)=>hypot(x-mira.x,z-mira.z);if(nf%8===0||modo==='telon'||modo==='menu'||modo==='cine'){cercaL=FAROLES.filter(f=>f[3]!==0).map(f=>[pd(f[0],f[2]),f]).sort((a,b)=>a[0]-b[0]).slice(0,7);if(cal>1)cercaV=VENTANAS.map(v=>[pd(v[0],v[2]),v]).sort((a,b)=>a[0]-b[0]).slice(0,4);const R=REFLEJOS.filter(f=>agua(f[0],f[2])<1).map(f=>[pd(f[0],f[2]),f]).sort((a,b)=>a[0]-b[0]);for(let i=1;i<NLZ;i++){const f=R[i-1];mar.uLz.value[i].set(...(f&&f[0]<34?[f[1][0],f[1][1],f[1][2],n*f[1][3]]:[0,-9,0,0]))}}
  luces.forEach(q=>q.intensity=0);mar.uLz.value[0].w=0;if(n>.05){const ch=cos(E.bh),sh=sin(E.bh);if(lampB){luces[0].position.set(E.bx+ch*lampB[0],1.9,E.bz-sh*lampB[0]);mar.uLz.value[0].set(E.bx+ch*lampB[0],lampB[1]+.1,E.bz-sh*lampB[0],E.cap?n:n*.3)}luces[0].color.set(LUCES[E.luz][1]);luces[0].intensity=(E.cap?n*.75:n*.3)*(1+parte('fanales')*.16)*(aOscuras?0:1);luces[0].distance=9*(1+parte('fanales')*.22);if(aOscuras)mar.uLz.value[0].w=0
    {const r=[...RONDAS].filter(r=>r.o.visible).sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z))[0];if(r){luces[1].position.set(r.x+sin(r.a)*.5,2.1,r.z+cos(r.a)*.5);luces[1].distance=5.5;luces[1].intensity=n*.27*(1+sin(reloj*13)*.06+sin(reloj*7.3)*.05)}}
    let j=2;for(const [d,f] of cercaL){if(j>5&&cercaV.length)break;if(j>7)break;const k=suave((19-d)/6);luces[j].position.set(f[0],f[1]+.8,f[2]);luces[j].intensity=n*.62*k*min(f[4]||1.6,f[3]??1)*(1+sin(reloj*9+f[0])*.05);luces[j++].distance=f[3]>1.5?17:10.5}
    if(cal>1)for(const [d,v] of cercaV){if(j>7)break;luces[j].distance=6;luces[j].position.set(v[0]+sin(v[3])*1.1,SUELO+1.2,v[2]+cos(v[3])*1.1);luces[j++].intensity=n*.15*suave((19-d)/6)}}
  if(E.dentro)luzSala()
}
let horaV=E.hora,friV=0,braV=0,sx=-14,sy=34,sz=20,cercaL=[],cercaV=[];const c2=new T.Color()
function ambiente(dt){pasoAire(dt);pasoFisica(dt);
  verTravesia(dt);verTesoros(dt);verVinculos(dt);verHilo(dt);verFamaMundo();verSigilo();verRescate(dt);verCampa(dt);const p=pos();gris+=((E.cap===7||E.cap===12?1:E.cap===14?.8:E.cap===13?.25:E.cap===19?.75:E.cap===22?.55:E.cap===38?.75:ev?.k==='borrasca'?.85:friV*.22)-gris)*min(1,dt*.6);mar.uA.value=.1+gris*.14;lluvia.visible=gris>.15&&friV<.1&&braV<.1;if(lluvia.visible){for(let i=0;i<NL;i++){const y=13-((rnd(i)*13+reloj*13)%13),x=mira.x+rnd(i+300)*34-17,z=mira.z+rnd(i+600)*34-17;llP.set([x,y,z,x+.1,y+.6,z+.1],i*6)}for(let k=0;k<3;k++)if(Math.random()<gris)onda(mira.x+Math.random()*30-15,mira.z+Math.random()*30-15,.25);llG.attributes.position.needsUpdate=true;lluvia.material.opacity=gris*.5}
  arrastra(estela,barca.position.x,barca.position.z,barca.rotation.y,[1.3,2,2.9][E.nivel]||1.3,[.5,.72,1][E.nivel]||.5,E.pie&&!cine&&modo!=='menu'?0:abs(vel),dt);if(caza.o.visible)arrastra(estelaC,caza.x,caza.z,caza.a,4.2,1.35,caza.modo?4:2.4,dt);else estelaC.o.visible=false;LANCHAS.forEach((l,i)=>{if(l.o.visible)arrastra(estelasL[i],l.x,l.z,l.a,1.6,.55,1.7,dt);else estelasL[i].o.visible=false})
  // Cajas a la deriva: aparecen cerca, siempre en mar abierto
  if(E.cap>=2)for(const c of cajas){if(!c.on||hypot(c.x-p.x,c.z-p.z)>42){if(Math.random()<dt*.35||!c.x){const a=Math.random()*PI*2,r=17+Math.random()*20,x=p.x+cos(a)*r,z=p.z+sin(a)*r;if(agua(x,z)>1.5&&x>LIM.x0&&x<LIM.x1&&z>limZ()[0]&&z<limZ()[1]&&caja(x,z)>15&&cajas.every(q=>q===c||!q.on||hypot(q.x-x,q.z-z)>3)){c.x=x;c.z=z;c.on=true}}}c.o.visible=c.on;if(c.on)flota(c.o,c.x,c.z,c.n+reloj*.1,2)}else cajas.forEach(c=>c.o.visible=false)
  peces.forEach((q,i)=>{if(!q.q&&(q.esp-=dt)<=0)q.q=3;const cerca=hypot(q.x-mira.x,q.z-mira.z)<26&&E.cap>=2,ve=q.q>0&&cerca,pi=modo==='pesca'&&pez?.q===q,su=max(0,1-(reloj-(q.susto??-9))/1.6)
    q.s.forEach((g,k)=>{g.visible=ve;if(!ve)return;const t=reloj*(.42+k*.035)+k*1.35+i*2,R=pi?.75:1.55,f=u=>[q.x+sin(u)*(R+k*.16)+sin(u*.37+k)*.4+su*cos(k*1.05)*3,q.z+sin(u*2+k*.5)*(R*.42)+cos(u*.6+k)*(R*.4)+su*sin(k*1.05)*3],[x,z]=f(t),[x2,z2]=f(t+.05);g.position.set(x,ola(x,z)+.055,z);g.rotation.y+=wrap(atan2(-(z2-z),x2-x)-g.rotation.y,PI*2)*min(1,dt*9);colear(g,(g.w=(g.w||0)+dt*(7+su*12))+k*2)})
    q.o.visible=false;if(!ve||pi)return;q.sal+=dt;const T0=3.4+i%3,d=1.05;if(q.sal>T0){const k=(q.sal-T0)/d,a=i*2.1+floor(reloj/9);if(!q.sp&&k<.2){q.sp=1;salpica(q.x-cos(a)*1.1,q.z+sin(a)*1.1,9,.7)}if(k>=1){q.sal=0;q.sp=0;salpica(q.x+cos(a)*1.1,q.z-sin(a)*1.1,12,.85)}else{q.o.visible=true;q.o.position.set(q.x+cos(a)*(k*2.2-1.1),sin(k*PI)*1.35-.05,q.z-sin(a)*(k*2.2-1.1));q.o.rotation.set(0,a,cos(k*PI)*1.05,'YZX');q.o.scale.setScalar(1.25);colear(q.o,reloj*22,.9)}}})
  capt.t+=dt;verPez()
  aves(dt)
  moverChispas(dt);for(const q of ondas){q.t+=dt;const v=q.t<1.3;q.o.visible=v;if(v){q.o.position.y=ola(q.o.position.x,q.o.position.z)+.07;q.o.scale.setScalar(q.f*(.15+q.t*1.25));q.o.material.opacity=.6*(1-q.t/1.3)}}
  climas(dt);if(lobezno){const v=E.lobo>0&&!(modo==='menu');lobezno.visible=v;if(v)seguirLobo(dt)}
  COSAS.forEach((q,i)=>{const cerca_=abs(q.x-mira.x)<CERCA&&abs(q.z-mira.z)<CERCA;if(cerca_!==!!q.o.parent)cerca_?scene.add(q.o):scene.remove(q.o);if(!cerca_)return;const v=vacia(i)&&!(coge?.i===i&&(q.t==='coco'?coge.t<0:!coge.on));q.fr.visible=!v;if(q.t==='madera')q.o.visible=!v;if(q.t==='cofre')q.o.children[0].material=v?apagado:solid})
  faroG.visible=E.cap>=7&&!faroOscuro();faroG.rotation.y=reloj*.6;aspasO.rotation.z=reloj*.55;hazM.opacity=.1+.2*noche(E.hora)+gris*.12;caza.o.visible=E.cazador>0||E.cap===13||E.cap===14&&E.fin!==1||E.cap>14&&E.fin===2;andar(capitan,0,dt,modo==='habla'&&/Cazador|padre/.test(hablante||'')?'habla':'timon');ambienteActos(dt);vida(dt);levante(dt);bruma.children.forEach((o,i)=>o.position.y=.9+rnd(i)+sin(reloj*.5+i)*.3);if(E.cazador)flota(caza.o,caza.x,caza.z,caza.a,.5)
  caminantes(dt);vecindad(dt);callejeo(dt);naves(dt);gallinas(dt);vidaSala(dt);globos(dt)
}
// Las gaviotas vuelan de verdad: cada una tiene su lugar y su rumbo, y gira poco a poco hacia donde quiere ir. Solo cambia de sitio cuando nadie la ve
const fueraDeVista=p=>{pt.copy(p).project(cine?camC:cam);return abs(pt.x)>1.12||abs(pt.y)>1.15}
function aves(dt){const dia=noche(E.hora)<.5&&E.cap>=2&&!E.dentro;gaviotas.forEach((g,i)=>{
  // Hacia dónde quiere ir: una isla o un banco de peces cercanos, o tú. De noche se va
  if(!g.meta||(g.tm-=dt)<0){g.tm=9+rnd(i+reloj)*9;const l=[...(i<6?[...(mira.z<ZN?[]:[0,1,2,7,8].map(k=>ISLAS[k])),ISLAS[17]].map(I=>I.c[0]):PESCA)].filter(c=>hypot(c[0]-mira.x,c[1]-mira.z)<30);g.meta=l.length&&i%3?l[floor(rnd(i*7+floor(reloj))*l.length)]:null}
  const c=g.meta||[mira.x,mira.z],lejos=hypot(g.position.x-mira.x,g.position.z-mira.z);if(g.va===undefined||lejos>40&&fueraDeVista(g.position)||lejos>90){if(!dia){g.visible=false;return}
    let ok=false;for(let k=0;k<10&&!ok;k++){const a=rnd(i*3+k+reloj)*PI*2,r=24+k*2;g.position.set(mira.x+cos(a)*r,5.2+i%3*.8,mira.z+sin(a)*r);g.va=a+PI;ok=fueraDeVista(g.position)}if(!ok&&g.visible)return;g.visible=ok;g.lado=i%2?1:-1;g.gi=0;if(!ok){g.va=undefined;return}}
  if(!g.visible)return;const dx=c[0]-g.position.x,dz=c[1]-g.position.z,d=hypot(dx,dz)||1,R=4.5+i%4*1.4,quiere=dia?atan2(dz,dx)+g.lado*clamp(PI/2*R/d,0,2.1):atan2(-mira.z+g.position.z,g.position.x-mira.x),v=d>R*3?4.6:2.9
  const gi=clamp(wrap(quiere-g.va,PI*2)*1.6,-.95,.95);g.gi+=(gi-g.gi)*min(1,dt*2.2);g.va+=g.gi*dt;g.position.x+=cos(g.va)*v*dt;g.position.z+=sin(g.va)*v*dt;g.position.y+=(5.2+i%3*.8+sin(reloj*.45+i)*.9-g.position.y)*min(1,dt*.8);g.rotation.set(g.gi*.55,-g.va,sin(reloj*.45+i+1.5)*.12,'YZX');volar(g,dt)})}
// Nieve en el norte, ceniza junto al volcán, humo y brasas de las fogatas
let tcl=0
function climas(dt){const n=friV>.05?friV*(E.cap===19?34:15):braV>.05?braV*13:0;tcl+=dt*n;while(tcl>1){tcl--;const x=mira.x+Math.random()*34-17,z=mira.z+Math.random()*34-17;if(friV>.05){const v=1+aire.f*1.6+gris*2.6,c=cos(aire.a)*v,s=-sin(aire.a)*v;chispa(x-c*2.4,9+Math.random()*4,z-s*2.4,c,-2.1-Math.random(),s,4.2,.1+Math.random()*.1,'#ffffff',0,.95)}else chispa(x,.5+Math.random()*8,z,cos(aire.a)*aire.f,Math.random()*.8-.5,-sin(aire.a)*aire.f,3.4,.07+Math.random()*.09,Math.random()<.45?'#ff8a35':'#3a3038',0,.85)}
  if(Math.random()<dt*9)for(const [x,z,f] of [...FUEGOS,...HOGUERAS.filter(h=>h[2][3])]){if(hypot(x-mira.x,z-mira.z)>18)continue;chispa(x+Math.random()*.3-.15,.95,z+Math.random()*.3-.15,Math.random()*.4-.1,1.3+Math.random(),Math.random()*.4-.3,1.1,.09,'#ffb347',0,1);if(Math.random()<.5)chispa(x,1.5,z,cos(aire.a)*aire.f*.7,.9,-sin(aire.a)*aire.f*.7,2.6,.35,'#8b8fa6',0,.28,2.2)}
  if(E.pie&&vpie>1.5&&!alto&&!hondura(E.x,E.z)&&floor(yo.f/PI)!==floor((yo.f-dt*14)/PI)&&!enPuerto(E.x,E.z))for(let i=0;i<2;i++)chispa(E.x,SUELO+.06,E.z,Math.random()-.5,.6,Math.random()-.5,.45,.13,E.z<ZN?'#ffffff':'#e8cf9b',1.5,.5,1)}
// El lobezno te sigue en tierra y viaja en la cubierta
function seguirLobo(dt){if(!E.pie){barca.updateWorldMatrix(false,false);barca.localToWorld(lobezno.position.set(LARGO()*.33,tim?.[1]||.6,.2));lobezno.rotation.y=copo.t>0?copo.a:E.bh;lobezno.tierra=0;return trotar(lobezno,0,dt)}
  if(!lobezno.tierra){lobezno.tierra=1;lobezno.position.set(E.x-.7,SUELO,E.z)}const dx=E.x-lobezno.position.x,dz=E.z-lobezno.position.z,d=hypot(dx,dz);if(d>9)lobezno.position.set(E.x,SUELO,E.z);let v=0;if(d>1.15){v=min(4.4,(d-1)*3.4);lobezno.position.x+=dx/d*v*dt;lobezno.position.z+=dz/d*v*dt;lobezno.rotation.y+=wrap(atan2(-dz,dx)-lobezno.rotation.y,PI*2)*min(1,dt*9)}else if(copo.t>0)lobezno.rotation.y+=wrap(copo.a-lobezno.rotation.y,PI*2)*min(1,dt*9);lobezno.position.y=hondura(lobezno.position.x,lobezno.position.z)>.5?ola(lobezno.position.x,lobezno.position.z)-.2:SUELO;trotar(lobezno,v,dt)
}
const apagado=new T.MeshLambertMaterial({color:'#6a5040'})
let ant=0,lento=0,nf=0,tg=0,ratio=1
function talla(){ren.setPixelRatio(ratio);ren.setSize(innerWidth,innerHeight,false);armarAcabado()}
// Tres distancias: cerca, normal y lejos. Con el botón de la lupa, pellizcando la pantalla, con la rueda o con la tecla Z
const aLoLejos=z=>min(z*[.68,1,1.45][AJ.zoom],15.5),NZOOM=['Cerca','Normal','Lejos'],verZoom=()=>{$('zoom').dataset.z=AJ.zoom;$('zoom').setAttribute('aria-label','Distancia de la cámara: '+NZOOM[AJ.zoom])}
function ponerZoom(n){n=clamp(n,0,2);if(modo!=='juego'||n===AJ.zoom)return;AJ.zoom=n;grabar();verZoom()}
verZoom();alTocar('zoom',()=>ponerZoom((AJ.zoom+1)%3));$('cv').addEventListener('wheel',e=>{if(abs(e.deltaY)>3&&!(reloj-rueda_<.25)){rueda_=reloj;ponerZoom(AJ.zoom+Math.sign(e.deltaY))}},{passive:true})
let rueda_=-1,pizca=0;const dedos=new Map(),abiertos=()=>{const [a,b]=[...dedos.values()];return hypot(a[0]-b[0],a[1]-b[1])}
$('cv').addEventListener('pointerdown',e=>{dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===2)pizca=abiertos()});addEventListener('pointermove',e=>{if(!dedos.has(e.pointerId))return;dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size!==2||!pizca)return;const k=abiertos()/pizca;if(k>1.3||k<.77){ponerZoom(AJ.zoom+(k>1?-1:1));pizca=abiertos()}})
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{dedos.delete(e.pointerId);pizca=0});addEventListener('blur',()=>dedos.clear())
function camara(dt){
  if(modo==='habla'||cine&&modo==='telon')return platica(dt);if(cine)soltar()
  const p=pos(),as=innerWidth/innerHeight,h=modo==='habla';if(foco&&h)va.set((foco.x+p.x)/2,min(3,foco.y+.7),(foco.z+p.z)/2);else if(E.dentro)va.set(SALA.x+(p.x-SALA.x)*.45,1.9,SALA.z+(p.z-SALA.z)*.55-.2);else if(E.pie)va.set(p.x,.8,p.z);else va.set(p.x+cos(E.bh)*vel*.45,.8,p.z-sin(E.bh)*vel*.45)
  const q=1-Math.exp(-dt*4);mira.lerp(va,q);const z=(h?(foco?.zoom||(foco===faroG.position?8:4.6)):aLoLejos(E.dentro?4.6:campa?5:E.pie?7:bat.on?13:E.cap===38?15:peligro()?11.5:9.5+E.nivel*.4))*(as<.8?1.25:innerHeight<500?.82:1);zoom+=(z-zoom)*(1-Math.exp(-dt*2.5));const pn=h?$('box').offsetHeight:0;panel+=(pn/innerHeight*zoom-panel)*q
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
  mover(dt);vigilar(dt);if(modo!=='juego')return;pasoSigilo(dt);pasoRescate(dt);pasoCampa(dt);pasoCuidados(dt);pasoRefugio(dt);pasoHueco(dt);pasoFama();pasoVinculos(dt);pasoHilo(dt);pasoRitmo(dt);if(modo!=='juego')return;necesidades(dt);if(modo!=='juego'||E.dentro)return;transitar();if(modo==='juego')cazar(dt);if(modo==='juego')pasoActos(dt);if(modo==='juego')topar(dt);if(modo==='juego')pasoTravesia(dt)
}
// Si la tortuga que sigues se sale de cuadro, una seña discreta en un óvalo que no toca ningún botón
function marcarTortuga(){const e=$('rumbo');e.hidden=modo!=='juego'||E.tortuga!==1||E.cap>=14;if(e.hidden)return;pt.set(tor.x,.4,tor.z).project(cam);const W=innerWidth,H=innerHeight,x=pt.x*W/2,y=-pt.y*H/2,ve=abs(x)>W/2-24||abs(y)>H/2-24;e.dataset.ve=+ve;if(!ve)return
  const u=W*.32,v=H*.26,k=1/hypot(x/u,y/v);e.style.transform=`translate(${(W/2+x*k).toFixed(1)}px,${(H/2+y*k).toFixed(1)}px)`;$('rumboP').setAttribute('transform',`rotate(${(atan2(y,x)*180/PI).toFixed(1)})`)}
function cuadro(n){
  requestAnimationFrame(cuadro);if(n-ant<10)return // pantallas de 120 Hz: a 60 se ve igual y el teléfono no se calienta
  const raw=(n-ant)/1000,dt=min(.05,raw);ant=n;reloj+=dt;mar.uT.value=reloj
  if(modo==='juego'){simular(dt);atender()
    const [t,x,z]=meta(),p=pos();apunta=[x,z];if($('gt').textContent!==t)$('gt').textContent=t;$('arrow').style.display=isNaN(x)?'none':'';const a=x-p.x,b=z-p.z;$('arrow').style.transform=`rotate(${atan2((a-b)*.707,-(a+b)*.707*.51)}rad)`;aro.visible=!!acc&&acc.fn!==bajar;if(acc)aro.position.set(acc.x,E.pie?SUELO+.1:.35,acc.z);aro.scale.setScalar(1+sin(reloj*5)*.1);if((tg+=dt)>.25){tg=0;hud();explorar()}if(floor(reloj/6)!==floor((reloj-dt)/6))guardar()}
  else{aro.visible=false;if(modo==='pesca'){pez.t+=dt;const u=(max(0,pez.t-(pez.q?LANCE:0))*pez.v)%2;pez.m=(u<1?u:2-u)*100;$('fm').style.left=pez.m+'%'}if(modo==='habla')vigilar(dt);if(modo!=='menu'&&(tg+=dt)>.25){tg=0;barras()}}
  marcarTortuga()
  verSaltar();mandos();if(!E.pie)$('ruedaT').style.transform=`rotate(${(giroT*137).toFixed(1)}deg)`;if(modo==='cine'){cuadroCine(min(.1,raw));medir(raw)}else{if(modo==='menu')escenaMenu(min(.15,raw));else{colocar(dt);cielo();ambiente(dt);camara(dt)}Son.cuadro(dt);medir(raw)}
  dibujar()
}

