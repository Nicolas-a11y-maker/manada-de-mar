'use strict'
// Lo que el viento y el peso le hacen al mundo: huellas, polvo que corre, barcos amarrados que se mecen y la maleza del suelo.
// La fuerza y el rumbo del viento salen de «aire» (travesia.js); la tela y las hojas se mueven en la tarjeta gráfica (piezas.js)

// ---------- Qué hay bajo los pies: arena, nieve, ceniza, hierba, o nada (piedra, madera, agua, adentro)
function terrenoEn(x,z){if(E.dentro||x<-200||orilla(x,z)>-.05||muelle(x,z)||abs(x-4)<9.4&&abs(z-1.75)<10.7||x<20&&calle(x,z)<.12||z>309.4&&z<311&&x>69&&x<77.4||abs(x-216)<8.3&&abs(z-58)<8.3||PUENTES.some(([a,b,c,d,w])=>abs(x-a)<12&&abs(z-b)<12&&tramo(x,z,[a,b],[c,d])<w+.15))return null
  const t=ISLAS.find(I=>I.c.some(c=>hypot(c[0]-x,c[1]-z)<c[2]+.6))?.t;return t==='hielo'?'nieve':t==='fuego'?'ceniza':orilla(x,z)>-1.7?'arena':'hierba'}

// ---------- Huellas: un solo dibujo para todas. Cada una nace, se queda un rato y el viento la va borrando
const NHU=260,HUE={arena:['#5e3a1e',.62,16],nieve:['#335684',.58,26],ceniza:['#120c10',.7,20],hierba:['#2a431f',.36,8]},hueG=new T.BufferGeometry(),hueP=new Float32Array(NHU*12),hueC=new Float32Array(NHU*16),hueT=new Float32Array(NHU*8).fill(-1)
{const u=new Float32Array(NHU*8),ix=[];for(let i=0;i<NHU;i++){u.set([-1,-1,1,-1,1,1,-1,1],i*8);ix.push(...[0,1,2,0,2,3].map(k=>i*4+k))}hueG.setIndex(ix);for(const [n,a,k] of[['position',hueP,3],['c',hueC,4],['n',hueT,2],['u',u,2]])hueG.setAttribute(n,new T.BufferAttribute(a,k))}
const hueM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{uT:luzU.uT,uNu:luzU.uNu},vertexShader:'attribute vec4 c;attribute vec2 n,u;uniform float uT;varying vec4 k;varying vec2 p;void main(){p=u*1.25;float e=(uT-n.x)/max(n.y,.01);k=vec4(c.rgb,n.x<0.||e<0.||e>1.?0.:c.a*(1.-e*e));gl_Position=k.a>0.?projectionMatrix*viewMatrix*vec4(position,1.):vec4(2.,2.,2.,1.);}',
  // Planta y talón hundidos, y el borde que se levanta
  fragmentShader:'uniform float uNu;varying vec4 k;varying vec2 p;void main(){float d=min(length((p-vec2(0.,.34))/vec2(.62,.6)),length((p-vec2(0.,-.6))/vec2(.5,.36))),h=smoothstep(1.02,.7,d),b=smoothstep(1.36,1.12,d)*smoothstep(.92,1.08,d)*uNu*.32;gl_FragColor=vec4(mix(k.rgb,vec3(1.),b/max(h+b,.001)),k.a*(h+b));}'})
const hueO=new T.Mesh(hueG,hueM);hueO.frustumCulled=false;scene.add(hueO);let iHu=0
function huella(x,y,z,a,s,t){const [c,f,d]=HUE[t],i=iHu++%NHU,q=new T.Color(c),u=sin(a),v=cos(a);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([l,m],k)=>{hueP.set([x+(v*l*.085+u*m*.15)*s,y,z+(-u*l*.085+v*m*.15)*s],i*12+k*3);hueC.set([q.r,q.g,q.b,f],i*16+k*4);hueT.set([luzU.uT.value,d/(.6+aire.f*.8)],i*8+k*2)});for(const n of['position','c','n'])hueG.attributes[n].needsUpdate=true}
// Un paso de alguien: el pie que toca, a su lado del cuerpo
function pisada(g,lado,s=1){const p=g.position;if(g.parent!==scene||!g.visible||hypot(p.x-mira.x,p.z-mira.z)>19)return;const t=terrenoEn(p.x,p.z),a=g.rotation.y;if(t)huella(p.x+cos(a)*lado*.09*s,SUELO+.012,p.z-sin(a)*lado*.09*s,a+lado*.12,s,t)}
// Las del lobezno, chicas (va de frente hacia su +x)
function huellita(g,l){const p=g.position;if(!g.visible||hypot(p.x-mira.x,p.z-mira.z)>19)return;const t=terrenoEn(p.x,p.z),a=g.rotation.y;if(t)huella(p.x+sin(a)*l*.07,SUELO+.012,p.z+cos(a)*l*.07,a+PI/2,.55,t)}

// ---------- El viento levanta un poco de lo que haya en el suelo y lo lleva hacia quien juega
const POLVO={arena:'#ecd3a0',nieve:'#ffffff',ceniza:'#6a5a5c'};let tPol=0
function polvo(dt){if(!dt||E.dentro||aire.f<.5||(tPol-=dt)>0)return;tPol=.13/aire.f;const p=pos(),c=cos(aire.a),s=-sin(aire.a),d=1.5+Math.random()*5.5,l=Math.random()*9-4.5,x=p.x-c*d-s*l,z=p.z-s*d+c*l,t=terrenoEn(x,z),v=1.8+aire.f*2.4;if(!t)return
  if(t==='hierba'){if(Math.random()<.3)chispa(x,SUELO+.3,z,c*v,.55,s*v,1.7,.09,Math.random()<.5?'#a9c96a':'#f3b0bd',.5,.9);return}
  chispa(x,SUELO+.1,z,c*v,.16,s*v,1.25,.2,POLVO[t],0,.2+aire.f*.12,2.4);for(let i=0;i<2;i++)chispa(x+Math.random()*.6,SUELO+.05,z+Math.random()*.6,c*v*1.2,.35+Math.random()*.4,s*v*1.2,.8,.055,POLVO[t],.9,.8)}

// ---------- Barcos amarrados: cada uno es una pieza suelta que sube y baja con las olas mientras su isla esté puesta
let FLOTAN=[]
function fondear(G,x,z,r,L,o){const b=new Build();ship(b,L,o);const g=b.done(G);g.position.set(x,.02,z);g.rotation.y=r;FLOTAN.push({g,x,z,r,G})}
function mecer(){FLOTAN=FLOTAN.filter(q=>q.G.parent);for(const {g,x,z,r,G} of FLOTAN){const X=x+G.position.x,Z=z+G.position.z;if(hypot(X-mira.x,Z-mira.z)>40)continue;flota(g,X,Z,r+sin(reloj*.35+x)*.05);g.position.x-=G.position.x;g.position.z-=G.position.z}}

// ---------- Escena de prueba del viento: Costa Ballena. Remolinos chiquitos, nieve que cae de los pinos y faldones firmes.
// shortcut: solo en esta isla, hasta que guste; para llevarlo a todas, enPrueba devuelve true y cubrir anota los pinos de todas
const PRUEBA='ballena';const REMO={arena:'#c79a5c',nieve:'#6c92c8',ceniza:'#8a7674'};let PINOS=[],remolino=null,tRem=2,tNev=0
const enPrueba=()=>{const p=pos();return!E.dentro&&ISLAS.find(I=>I.id===PRUEBA).c.some(c=>hypot(c[0]-p.x,c[1]-p.z)<c[2]+7)}
// El remolino: un embudo de vetas finas que giran, casi transparente
const remM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:luzU.uT,c:{value:new T.Color()},m:{value:0}},vertexShader:'uniform float uT;varying vec2 p;void main(){p=uv;vec3 q=position;q.xz+=vec2(sin(uT*2.6+uv.y*3.2),cos(uT*2.1+uv.y*2.7))*.1*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',
  fragmentShader:'uniform float uT,m;uniform vec3 c;varying vec2 p;void main(){float a=p.x*6.2832,h=p.y,v=max(sin(a+h*15.+uT*12.),sin(a+h*15.+uT*12.+2.6)*.92-.04);gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.9,1.,v)*.35),smoothstep(.45,.95,v)*smoothstep(0.,.08,h)*pow(1.-h,.6)*.85*m);}'}),remG=(()=>{const L=[];for(let i=0;i<=12;i++){const h=i/12;L.push(new T.Vector2(.09+h*h*.42+h*.12,h*1.9))}return new T.LatheGeometry(L,22)})(),remO=new T.Mesh(remG,remM);remO.visible=false;scene.add(remO)
function girar_(dt){const c=cos(aire.a),s=-sin(aire.a)
  if(!remolino){if(aire.f<.75||(tRem-=dt)>0)return;const p=pos(),a=Math.random()*PI*2,d=2.5+Math.random()*3,x=p.x+cos(a)*d-c*1.5,z=p.z+sin(a)*d-s*1.5,t=terrenoEn(x,z);if(!POLVO[t])return;remolino={x,z,t:0,d:3+Math.random()*2,k:Math.random()*6,s:0};return}
  const r=remolino,v=.5+aire.f*.7;r.t+=dt;r.x+=(c*v-s*sin(r.t*1.7)*.4)*dt;r.z+=(s*v+c*sin(r.t*1.7)*.4)*dt;const t=terrenoEn(r.x,r.z);if(r.t>r.d||!POLVO[t]||aire.f<.5){remolino=null;tRem=5+Math.random()*6;return}
  const m=min(1,r.t*1.5,(r.d-r.t)*1.2);remO.position.set(r.x,SUELO+.02,r.z);remO.scale.set(.6+m*.4,.3+m*.7,.6+m*.4);remM.uniforms.m.value=m;remM.uniforms.c.value.set(REMO[t]);for(r.s+=dt*26;r.s>1;r.s--){const h=Math.random()**1.5*1.5*m,q=.08+h*.24,a=r.k+=2.4,w=2.4;chispa(r.x+cos(a)*q,SUELO+.04+h,r.z+sin(a)*q,-sin(a)*w*q*2.4+c*v,.45,cos(a)*w*q*2.4+s*v,.45,.06+Math.random()*.05,r.s>.5&&t==='nieve'?'#ffffff':REMO[t],0,.85*m)}
  if(Math.random()<dt*9)chispa(r.x,SUELO+.1,r.z,c*v,.3,s*v,.7,.2,REMO[t],0,.3*m,1.2)}
// Una rama suelta su nieve: un puñado que cae y el viento se lleva un poco
function nevar([x,z,s]){const a=PI/4+(Math.random()-.5)*2.6,h=.6+Math.random()*1.3,r=(1-h*.3)*s,c=cos(aire.a),e=-sin(aire.a),X=x+cos(a)*r,Z=z+sin(a)*r,Y=SUELO+h*s;for(let i=0;i<9+aire.f*9;i++)chispa(X+Math.random()*.5-.25,Y-Math.random()*.1,Z+Math.random()*.5-.25,c*aire.f*(.5+Math.random()*.5),-.1,e*aire.f*(.5+Math.random()*.5),1.2,.09+Math.random()*.1,'#ffffff',1.5,.95);chispa(X,Y,Z,c*aire.f*.7,-.25,e*aire.f*.7,1.2,.4,'#ffffff',.5,.6,1.6)}
function pasoFisica(dt){polvo(dt);mecer();const si=enPrueba();luzU.uFi.value=si||!E.pie?1:0;if(!E.pie||E.dentro)remolino=null;else if(dt)girar_(dt);remO.visible=!!remolino;if(!si||!dt)return
  if(aire.f>.35&&(tNev-=dt)<0){tNev=(.25+Math.random()*.6)/aire.f;const l=PINOS.filter(q=>hypot(q[0]-mira.x,q[1]-mira.z)<13);if(l.length)nevar(uno_(l))}}


// ---------- Maleza: matas de hoja ancha, espigas y flores de campo. Se atraviesa caminando y el viento la peina
const petalo=()=>pr('petalo',()=>{const g=new T.SphereGeometry(1,5,3).toNonIndexed();g.hoja=1;g.toNonIndexed=()=>g;return g})
const florG=()=>pr('flor',()=>{const t=[];for(let i=0;i<5;i++){const a=i*PI*2/5,E=(r,o,h)=>[cos(a+o)*r,h,sin(a+o)*r],o=[0,0,0],l=E(.7,-.5,.12),m=E(1.05,0,.2),n=E(.7,.5,.12);t.push(...o,...m,...l,...o,...n,...m)}const g=mallaT(t),n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);g.hoja=1;g.toNonIndexed=()=>g;return g})
const VERDES={hielo:['#a9c7bd','#8fb3aa','#c5d9d2'],fuego:['#8a6a4a','#a8844f','#6b5548'],niebla:['#7f9a7c','#93a585','#6b8470']},FLORES={hielo:['#ffffff','#b9d4ff','#e4576e'],fuego:['#ff9d5c','#e4572e','#ffd27a'],niebla:['#dfe6f2','#c3b4e0','#ffffff']},CAMPO=[['#6fae5a','#8cc46f','#4a9560'],['#ffffff','#ffc857','#f08aa0','#b98ae0','#ff7f6e']]
function maleza(b,x,z,k,t,y=SUELO){const v=VERDES[t]||CAMPO[0],fl=FLORES[t]||CAMPO[1],q=k%4,li=b.liso;b.liso=1
  const tallo=(j,n,h,r,w,c)=>{const u=j*PI*2/n+k*1.7,e=r*(.5+rnd(k+j)*.5);b.add(brizna(),c,x+cos(u)*e*.6,y+h*.46,z+sin(u)*e*.6,w,h,w,sin(u)*.4,0,-cos(u)*.4);return[x+cos(u)*e*.6+cos(u)*h*.36,y+h*.9,z+sin(u)*e*.6+sin(u)*h*.36]}
  if(q===0)for(let j=0;j<7;j++)tallo(j,7,.2+rnd(j*3+k)*.13,.2,.085,v[j%3]) // hoja ancha y baja
  else if(q===1)for(let j=0;j<6;j++){const h=.4+rnd(j+k)*.26,p=tallo(j,6,h,.14,.035,v[(j+1)%3]);if(j%2)b.add(petalo(),'#d9b866',...p,.026,.085,.026,sin(j)*.3,0,-cos(j)*.3)} // espigas
  else{const c=fl[(k>>2)%fl.length];for(let j=0;j<5;j++){const h=.26+rnd(j*5+k)*.2,p=tallo(j,5,h,.17,.032,v[j%3]);b.add(florG(),c,...p,.092,.092,.092,0,j);b.add(petalo(),c==='#ffc857'?'#c76b32':'#ffc857',p[0],p[1]+.014,p[2],.024)}for(let j=0;j<4;j++)tallo(j+.5,4,.2,.18,.07,v[(j+k)%3])}
  b.liso=li}
// Un pino: pisos de ramas que cuelgan, desiguales, y con la nieve encima donde hace frío
// Un pino esculpido como las rocas: ramas blandas que caen y terminan redondas, hundidas unas en otras. La nieve la pone el material, por eso el azul va pasado en 4
const pinoM=n=>horneada('pino'+n,()=>{const p=[[0,cap3(0,.5,0,0,2.28,0,.24,.115)]];for(let i=0;i<6;i++){const L=[8,8,7,7,6,5][i],R=.8-i*.118,Y=.7+i*.27;for(let a=0;a<L;a++){const v=rnd(i*13+a*7+n*31),u=(a+(v-.5)*.45)/L*PI*2+i*1.1+n,r=R*(.84+.26*rnd(a*5+i*3+n)),h=Y+(v-.5)*.12;p.push([0,cap3(cos(u)*r*.3,h+.12,sin(u)*r*.3,cos(u)*r,h-.13-.05*v,sin(u)*r,.13,.142-i*.013),.09])}}
  return aligera(esculpe({k:.07,caja:[-1.12,.3,-1.12,1.12,2.5,1.12],p,tras:(d,x,y,z)=>d+sin(ang(x,z)*29+y*17)*.006*suave(hypot(x,z)*2.5)+onda3(x*.9,y*.9,z*.9)*.012,tinte:(x,y,z)=>min(1,.5+.5*suave(hypot(x,z)/(.95-.36*(y-.45))))},.074),.46)})
const pinoG=(n,nieve)=>pr('pino'+n+(nieve?'n':''),()=>{const m=pinoM(n),g=new T.BufferGeometry(),q=[],a=new T.Color('#46936f'),w=new T.Color('#ffffff'),c=new T.Color();for(let i=0;i<m.K.length;i++){c.copy(nieve?a:w).multiplyScalar(m.K[i]);q.push(c.r,c.g,c.b+(nieve?4:0))}
  g.setIndex(m.I);g.setAttribute('position',new T.Float32BufferAttribute(m.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(m.N,3));g.setAttribute('color',new T.Float32BufferAttribute(q,3));// Encima, ramitas recortadas: la silueta deja de ser lisa
  const h=g.toNonIndexed(),t=[],N=110,V=m.K.length;for(let i=0;i<N;i++){const e=floor((i+rnd(i+n))/N*V),[x,y,z]=m.P.slice(e*3,e*3+3),r=hypot(x,z);if(r<.12||y<.42)continue;const X=x/r,Z=z/r,l=.17+rnd(i*3)*.08;recorte(t,[x-X*.03,y,z-Z*.03],[X*l,-l*.62,Z*l],[-Z*.065,0,X*.065],[X*.02,.05,Z*.02])}
  const s=mallaT(t),k=s.attributes.position.count,U=(A,B)=>{const o=new Float32Array(A.length+B.length);o.set(A);o.set(B,A.length);return new T.BufferAttribute(o,3)},ns=[],cs=[];for(let i=0;i<k;i++){const x=s.attributes.position.getX(i),z=s.attributes.position.getZ(i),r=hypot(x,z)||1;ns.push(x/r*.75,.66,z/r*.75);c.copy(nieve?a:w).multiplyScalar(1.12);cs.push(c.r,c.g,c.b+(nieve?4:0))}
  const f=new T.BufferGeometry();f.setAttribute('position',U(h.attributes.position.array,s.attributes.position.array));f.setAttribute('normal',U(h.attributes.normal.array,ns));f.setAttribute('color',U(h.attributes.color.array,cs));return prende(f,.05,.9,1.04)})
function pino(b,x,z,s,k,nieve,y=SUELO){b.mece=1;b.add(CY(.6,1,9),'#6b4632',x,y+.4*s,z,.13*s,.85*s,.13*s);const li=b.liso;b.liso=nieve||li;b.add(pinoG(k%2,nieve),nieve?'#ffffff':['#4f9670','#438763','#5da578'][k%3],x,y,z,s*1.02,s*(1+rnd(k)*.14),s*1.02,0,k*1.7);b.liso=li;b.mece=0}
// Reparte la maleza de una isla sin tapar caminos, casas, cosas ni gente, y los pinos de las del norte
function* cubrir(I,b,G){yield* maleza_(I,b,G);if(I.t!=='hielo'){const [dx,dz]=I.d,no=I.fija?ocupa(I):[],D=circulos(I.v);yield* orillar(Object.assign((x,z,k,p)=>corro(b,x,z,k,I.t||'arena',p),{en:(x,z)=>[x+dx,z+dz]}),I.v,D,I.t,(x,z,m)=>{const X=x+dx,Z=z+dz;return I.cosas.every(q=>hypot(q[1]-X,q[2]-Z)>m+.5)&&PUEBLO.every(q=>hypot(q.x-X,q.z-Z)>m+.6)&&no.every(o=>hypot(o[0]-x,o[1]-z)>o[2]+m-.7)&&TRAMOS_L.every(q=>hypot(q[0]-X,q[1]-Z)>(m>1?4.5:1.2))&&!!terrenoEn(X,Z)&&(!I.calles||bordeC(I,x,z)>m)&&!LAVA.some(([a,e])=>hypot(a-X,e-Z)<1.8)});yield dejar(G,b,2e4)}}
function* maleza_(I,b,G){if(I.id===PRUEBA)PINOS=[];const D=circulos(I.v),[dx,dz]=I.d,R=I.v.reduce((a,c)=>a+c[2]*c[2],0),frio=I.t==='hielo',s0=I.v[0][0]*3+I.v[0][1],P=[],no=[...(I.fija?ocupa(I):[]),...CHARCAS.map(([x,z,r])=>[x,z,r+.6])],cosas=I.cosas.map(q=>[q[1]-dx,q[2]-dz]),libre=(x,z,m)=>cosas.every(q=>hypot(q[0]-x,q[1]-z)>m)&&PUEBLO.every(q=>hypot(q.x-dx-x,q.z-dz-z)>m)
  let n=min(110,round(R*(I.t==='fuego'?.2:.3))+5),p=frio?min(9,round(R*.09)):0;for(let k=0;k<900&&(n||p);k++){let q=rnd(k*3+s0)*R,c=I.v[0];for(const e of I.v)if((q-=e[2]*e[2])<0){c=e;break}const g=rnd(k*7+s0+1)*PI*2,l=Math.sqrt(rnd(k*5+s0+2))*c[2],x=c[0]+cos(g)*l,z=c[1]+sin(g)*l,d=D(x,z)
    if(p&&d>-3.2&&d<-1.5&&libre(x,z,1.9)&&P.every(o=>hypot(o[0]-x,o[1]-z)>2.6)&&!(PINAR_NO[I.id]||[]).some(o=>hypot(o[0]-x,o[1]-z)<o[2])){p--;P.push([x,z]);if(I.id===PRUEBA)PINOS.push([x+dx,z+dz,.95+rnd(k)*.55]);pino(b,x,z,.95+rnd(k)*.55,k,1)}
    else if(n&&d<-1.15&&libre(x,z,.7)&&no.every(o=>hypot(o[0]-x-dx,o[1]-z-dz)>o[2])&&!toca(x+dx,z+dz,.3)&&terrenoEn(x+dx,z+dz)&&(!I.calles||bordeC(I,x,z)>.25)&&!LAVA.some(([a,e])=>hypot(a-x-dx,e-z-dz)<1.1)){n--;maleza(b,x,z,k,I.t)}
    if(k%12===11)yield dejar(G,b,2e4)}}
// ---------- La playa: corros de palmera, uva de mar, rastrera con flor y hierba de duna, con claros de arena entre uno y otro
const VERDE_P={arena:['#6f9f52','#87b061','#5b8f55'],niebla:['#7f9a7c','#93a585','#6b8470'],fuego:['#a8844f','#8a6a4a','#b99a5e']}
// Rastrera: hojas recortadas, casi planas, sobre cuatro guías que se estiran por la arena
const rastraG=()=>pr('rastra',()=>{const t=[];for(let g=0;g<4;g++)for(let i=1;i<7;i++){const a=g*1.57+.4+sin(i*.8+g)*.28,r=i*.15,s=i%2?1:-1,u=a+s*1.05,l=.25-i*.013;recorte(t,[cos(a)*r,.025,sin(a)*r],[cos(u)*l,.05,sin(u)*l],[-sin(u)*l*.42,0,cos(u)*l*.42],[0,.045,0],0)}const g=rincones(mallaT(t),(x,y,z)=>.7*suave((.35-hypot(x,z))/.35)),n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);g.hoja=1;g.toNonIndexed=()=>g;return g})
function corro(b,x,z,k,t,palma){const v=VERDE_P[t]||VERDE_P.arena,q=t==='fuego'?3:k%4,li=b.liso,en=(i,r)=>{const a=i*2.4+k;return[x+cos(a)*r,z+sin(a)*r]};b.liso=1
  const duna=(X,Z,n,h)=>{for(let i=0;i<n;i++){const u=i*2.4+k,l=h*(.7+rnd(i+k)*.6),r=.06+rnd(i*3+k)*.2;b.add(brizna(),i%3?v[i%2]:'#d3c07a',X+cos(u)*r,SUELO+l*.45,Z+sin(u)*r,.075,l,.075,sin(u)*.45,0,-cos(u)*.45)}}
  if(palma)palm(b,x,SUELO-.04,z,.8+rnd(k)*.35)
  if(q===0||palma)for(let i=0;i<3;i++){const [X,Z]=en(i,.5+rnd(k+i)*.25),s=.46+rnd(k*3+i)*.3;b.add(mataG(i%3,i||palma),i===1&&t!=='niebla'?'#9a8a4e':v[i%3],X,SUELO-.03,Z,s,s*.62,s,0,i+k)} // uva de mar: ancha y baja
  else if(q===1){const s=1.15+rnd(k)*.45;b.add(rastraG(),v[2],x,SUELO+.02,z,s,s,s,0,k);if(t!=='niebla')for(let i=0;i<7;i++){const [X,Z]=en(i,.25+i*.13);b.add(florG(),i%2?'#d98bd0':'#f3b6dd',X,SUELO+.15,Z,.11,.11,.11,0,i)}}
  else if(q===2){duna(...en(0,.2),14,.7);duna(...en(1,.6),9,.5);b.add(hojaG(k%4),'#b08a4c',x-.5,SUELO+.1,z+.4,.62,.12,.62,0,k)} // y una hoja de palma seca, caída
  else{duna(...en(0,.15),12,t==='fuego'?.45:.75);duna(...en(2,.6),8,.45);if(t!=='fuego'){const s=.4+rnd(k)*.2;b.add(mataG(k%3,1),v[k%3],en(1,.55)[0],SUELO-.03,en(1,.55)[1],s,s*.7,s,0,k)}}
  b.liso=li}
// Recorre la orilla de una tierra (círculos cs) y siembra los corros donde deje libre(x,z,margen).
// Primero las palmeras, sin mirar los choques: su tronco sale en ese mapa y, si lo mirara, se quitarían a sí mismas. Después las matas, que se atraviesan y sí lo miran
const SIN_PALMA=[[-9.9,28.9],[458.5,39.8]] // ahí ya hay algo sólido
function* orillar(planta,cs,D,t,libre){const P=[],calido=t!=='fuego'&&t!=='niebla';for(let palma=calido?1:0;palma>=0;palma--){let k=0;for(const [a,c,r] of cs)for(let g=0,n=max(5,round(r*PI*2/1.3));g<n;g++){k++;if(palma&&k%4)continue;const u=(g+rnd(k)*.7)/n*PI*2,q=r-.62-rnd(k*3+a)*1.35,x=a+cos(u)*q,z=c+sin(u)*q,d=D(x,z)
  if(d>(palma?-1:-.5)||d<-2.6||rnd(k*7+c)<.15||P.some(p=>hypot(p[0]-x,p[1]-z)<(palma?5.5:1.6))||!libre(x,z,palma?1.5:.6)||(palma?SIN_PALMA.some(([X,Z])=>hypot(X-planta.en(x,z)[0],Z-planta.en(x,z)[1])<1.5):toca(...planta.en(x,z),.35)))continue
  P.push([x,z]);planta(x,z,!palma&&k%4===1&&d>-1.35?k+1:k,palma);if(k%5===4)yield}}}
// Donde no caben pinos: los iglús, el barco helado, la ballena y el paso de las hogueras
const PINAR_NO={boca:[[108.4,-76.4,2.8],[112.6,-72.8,2.4],[110.6,-70.4,2],[116,-73.4,2]],primera:[[97.4,-151,6.2]],ballena:[[251,-150,7.2]],h1:[[84,-97,1.8]],h2:[[142,-94,1.8]],h3:[[130,-124,1.8]]}
// Una bandera en lo alto de un techo
const enarbolar=(b,x,y,z,c)=>b.add(CY(.7,1,6),WK,x,y+.55,z,.035,1.1,.035).add(bandera(),c,x,y+.88,z,.74,.4,.8)
