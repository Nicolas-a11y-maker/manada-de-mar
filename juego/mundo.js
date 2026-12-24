'use strict'
// El mundo: qué hay, dónde está, y por dónde se puede pasar. Unidades: una persona mide ~1.2.
const SUELO=.55,LIM={x0:-24,x1:126,z0:-34,z1:112}
// ---------- Puerto: cada letra es una casilla de 2x2. H casa, B carga, L farol, T torre, . libre
const PUERTO=[
'HHHHHHHHHHHHH',
'H...B...H..LH',
'HHH...H.....H',
'H.L.B.H..B...',
'H...H...HH...',
'HHB.H.L..H.B.',
'H.....B......',
'H.HH....H.L..',
'..HH.B..H....',
'.L......B..T.',
'.............'],PX=13,PZ=11
const casilla=(x,z)=>PUERTO[floor((z+PZ)/2)]?.[floor((x+PX)/2)],cx=(i,j)=>[-PX+2*i+1,-PZ+2*j+1]
const muelle=(x,z)=>x>PX-.5&&x<19.4&&abs(z-4)<.95
const enPuerto=(x,z)=>abs(x)<PX&&abs(z)<PZ
// ---------- Islas: uniones de círculos [x,z,radio]. t: qué cosas tiene
const ISLAS=[
{id:'palmera',n:'Cayo Palmera',c:[[52,14,5.2],[56.5,16.5,3.6]],cosas:[['coco',49.6,12.4],['coco',52.6,10.6],['coco',57.8,17.6],['madera',55.6,14],['fruta',50,16.6],['madera',58,15]]},
{id:'sal',n:'Cala de la Sal',c:[[40,58,6.2],[34.6,61.4,4.4],[45,61.6,3.6]],cosas:[['fuente',36.4,56.6],['madera',34,63.6],['madera',45.8,63],['fruta',33,60],['fruta',42.4,54.4],['madera',44,57.4],['coco',46.4,60.6]]},
{id:'faro',n:'Punta Faro',c:[[84,52,6.4],[89,56.4,4.2]],cosas:[['madera',80.4,54.6],['madera',90.4,58.4],['fruta',86.4,48.4],['coco',91.2,55],['madera',88,53]]},
{id:'a',n:'Islote',c:[[67,34,2.8]],cosas:[['cofre',67,34],['coco',65.5,33.2]]},
{id:'b',n:'Islote',c:[[22,36,2.6]],cosas:[['madera',22.6,36.6],['fruta',21,35.2]]},
{id:'c',n:'Islote',c:[[63,72,2.8]],cosas:[['cofre',63,72],['madera',64.4,73]]},
{id:'d',n:'Islote',c:[[100,26,3]],cosas:[['cofre',100,26],['coco',98.6,25],['fruta',101.4,27.2]]}]
const TIERRA=ISLAS.flatMap(i=>i.c)
const ROCAS=[[72,49,1.1],[73.6,55,1.3],[70,58.6,1],[93,66,1.2],[97,63,1.4],[96,69.6,1.1],[101,70,1.3],[60,26,1],[30,48,1.1],[47,40,1.2],[76,40,1.2],[88,38,1.1],[104,46,1.4],[54,82,1.2],[80,72,1.3],[86,75,1.1]]
const NIEBLA={x:108,z:86,r:11},PESCA=[[45,28],[60,48],[30,70],[74,64],[78,24],[52,66],[36,26]]
// Distancia a tierra: negativo es dentro
const caja=(x,z)=>{const u=abs(x)-PX,v=abs(z)-PZ;return hypot(max(u,0),max(v,0))+min(0,max(u,v))}
function orilla(x,z){let d=caja(x,z);for(const [a,b,r] of TIERRA)d=min(d,hypot(x-a,z-b)-r);return d}
const gradiente=(f,x,z)=>{const e=.05,a=f(x+e,z)-f(x-e,z),b=f(x,z+e)-f(x,z-e),l=hypot(a,b)||1;return[a/l,b/l]}
const agua=(x,z)=>{let d=min(orilla(x,z),max(PX-x,x-19.4,abs(z-4)-.95));for(const [a,b,r] of ROCAS)d=min(d,hypot(x-a,z-b)-r*.8);return d}

// ---------- Escena y luz
const ren=new T.WebGLRenderer({canvas:$('cv'),antialias:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,500)
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;scene.background=new T.Color()
const hemi=new T.HemisphereLight(),sol=new T.DirectionalLight('#fff',1);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:110});sol.shadow.bias=-.001;sol.shadow.normalBias=.05;scene.add(hemi,sol,sol.target)
const luces=[0,1,2,3].map(()=>{const l=new T.PointLight('#ffb347',0,9,1.5);scene.add(l);return l}),FAROLES=[]
const HORAS=[ // hora, mar hondo, orilla, cielo, rebote, fuerza, sol, fuerza
[0,'#1f4680','#2f7fa0','#8ea6e8','#2a2f5c',.55,'#a9c1ff',.45],[.2,'#1f4680','#2f7fa0','#8ea6e8','#2a2f5c',.55,'#a9c1ff',.45],[.28,'#c9757a','#f0a58a','#ffd9c0','#8a5a7a',.68,'#ffc09a',.55],[.38,'#2799a5','#5fd0c0','#fff6e0','#b98a80',.7,'#fff0cf',.6],[.68,'#2799a5','#5fd0c0','#fff6e0','#b98a80',.7,'#fff0cf',.6],[.78,'#a8587a','#f2a07c','#ffcfae','#7a4a78',.65,'#ffab7a',.55],[.86,'#1f4680','#2f7fa0','#8ea6e8','#2a2f5c',.55,'#a9c1ff',.45],[1,'#1f4680','#2f7fa0','#8ea6e8','#2a2f5c',.55,'#a9c1ff',.45]].map(h=>h.map(v=>typeof v==='string'?new T.Color(v):v))
const noche=h=>h<.2||h>.86?1:h<.3?(.3-h)*10:h>.76?(h-.76)*10:0
// ---------- Mar: una malla que sigue a la cámara; las olas se calculan igual aquí y en la tarjeta gráfica
const mar={uT:{value:0},uA:{value:.1},uH:{value:new T.Color()},uO:{value:new T.Color()},uC:{value:TIERRA.map(c=>new T.Vector3(...c))}}
const ola=(x,z)=>mar.uA.value*(sin(x*.8+mar.uT.value*1.3)+sin(z*1.1-mar.uT.value)+sin((x+z)*.55+mar.uT.value*.8)*.8)
const CEL=1.25,NC=60,marM=new T.MeshPhongMaterial({flatShading:true,shininess:50,specular:'#16303a'})
marM.onBeforeCompile=s=>{Object.assign(s.uniforms,mar)
  s.vertexShader='uniform float uT,uA;varying vec2 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vec2 w=(modelMatrix*vec4(position,1.)).xz;vW=w;transformed.y+=uA*(sin(w.x*.8+uT*1.3)+sin(w.y*1.1-uT)+sin((w.x+w.y)*.55+uT*.8)*.8);')
  s.fragmentShader=`uniform float uT;uniform vec3 uH,uO,uC[${TIERRA.length}];varying vec2 vW;\n`+s.fragmentShader.replace('#include <color_fragment>',`
  vec2 q=abs(vW)-vec2(${PX.toFixed(1)},${PZ.toFixed(1)});float d=length(max(q,0.));for(int i=0;i<${TIERRA.length};i++)d=min(d,length(vW-uC[i].xy)-uC[i].z);
  vec3 c=mix(uO,uH,smoothstep(.3,5.5,d));float a=sin(vW.x*1.7+vW.y*1.3+uT)*.12;c=mix(vec3(1.),c,smoothstep(.0,.16,abs(d-.55-a-sin(uT*.9)*.18)));
  diffuseColor.rgb=c;`)}
{const g=new T.PlaneGeometry(CEL*NC,CEL*NC,NC,NC);g.rotateX(-PI/2);var marO=new T.Mesh(g,marM);marO.receiveShadow=true;marO.frustumCulled=false;scene.add(marO)}

// ---------- Construcción
const CASAS=['#d9a066','#c76b52','#e8c48a','#a45a63','#7f8fb8','#e88d67','#6fb3a8'],TEJAS=['#5c3a66','#8f3b3b','#b5432e'],solidos=[]
const farol=(b,x,y,z)=>{b.box(WK,x,y,z,.12,2.2,.12).box(WK,x+.22,y+2.1,z,.55,.09,.09).lit('#ffd27a',x+.42,y+1.86,z,.26,.34,.26);FAROLES.push([x+.42,y+1.7,z])}
{const b=new Build();b.box('#6b6f8a',0,-1.6,0,PX*2,1.6+SUELO,PZ*2).box('#7d819c',PX-.15,-1.6,0,.4,1.75+SUELO,PZ*2+.1).box('#7d819c',0,-1.6,PZ-.15,PX*2+.1,1.75+SUELO,.4)
 for(let i=0;i<60;i++)b.box(i%2?'#747893':'#62667f',rnd(i)*24-12,SUELO-.02,rnd(i+99)*20-10,.9+rnd(i+5)*.8,.04,.5+rnd(i+8)*.5)
 PUERTO.forEach((f,j)=>[...f].forEach((c,i)=>{const [x,z]=cx(i,j),k=i*7+j*13;if(c==='H')house(b,x,SUELO,z,1.95,j<1||i<1||i>11&&j<2?1.6+rnd(k)*1.8:1.05+rnd(k)*.5,CASAS[k%7],0,TEJAS[k%3]);if(c==='L')farol(b,x,SUELO,z)
  if(c==='B'){if(k%2){barrel(b,x-.4,SUELO,z-.3,.5);barrel(b,x+.45,SUELO,z+.25,.42);crate(b,x-.35,SUELO,z+.55,.7,.3)}else{crate(b,x-.2,SUELO,z,1.1,.2);crate(b,x+.6,SUELO,z+.5,.6,.5);crate(b,x-.2,SUELO+1.1,z,.7,.6)}}
  if(c==='T'){b.box('#8b90a8',x,SUELO,z,1.5,3.6,1.5).add(CY(1,1,8),D,x,SUELO+3.7,z,1.05,.2,1.05).add(CY(0,1,8),'#b5432e',x,SUELO+5.1,z,.9,.9,.9).lit('#ffe08a',x,SUELO+4.2,z,.9,.8,.9);FAROLES.push([x,SUELO+4.2,z])}}))
 for(let i=0;i<16;i++)b.box(i%2?WL:WD,PX+.2+i*.4,SUELO-.2,4,.37,.14,1.9);for(let i=0;i<4;i++)for(const s of[-.95,.95])b.add(CY(1,1,7),WK,PX+.8+i*1.75,-.2,4+s,.12,2,.12);farol(b,PX+.6,SUELO-.05,3.05);b.done(scene)}
const COSAS=[]
for(const I of ISLAS){const b=new Build();I.c.forEach(([x,z,r],i)=>{land(b,x,z,r,SUELO,'#f0cf8e','#8cc46f');if(r>3)for(let k=0;k<5;k++){const a=k*1.26+i,q=r*.9;b.add(IC(),k%2?'#e2bb76':'#f5d99c',x+cos(a)*q,SUELO-.1,z+sin(a)*q,.8,.25,.7)}})
  for(let k=0;k<I.c.length*7;k++){const [x,z,r]=I.c[k%I.c.length],a=k*2.4+I.c[0][0],q=r*(.2+rnd(k+x)*.5);b.add(CY(0,1,5),k%2?'#6fae5a':'#a5d67e',x+cos(a)*q,SUELO+.3,z+sin(a)*q,.13,.36,.13)}
  if(I.id==='palmera'){rock(b,53.8,.8,11,.9);b.at(50.6,0,18.2,.6,1);ship(b,4.4,{w:1.9,cabin:0,masts:[]});b.at();b.box(WK,51.4,.5,18,.16,3.4,.16,0,.5);solidos.push([50.6,17.7,1.6],[53.8,11,.9])}
  if(I.id==='sal'){house(b,39.4,SUELO,55.8,2.6,1.8,'#f6e3bd',0,'#c44f36');b.add(CY(1,1,12),'#8b90a8',36.4,SUELO+.12,56.6,.95,.5,.95).add(CY(1,1,12),'#58b9d6',36.4,SUELO+.33,56.6,.75,.12,.75);rock(b,35.6,1,55.8,.8);rock(b,36.8,1.1,55.4,.7);b.add(CY(1,.7,9),D,41.6,SUELO+.4,57.4,.5,.6,.5).lit('#ff9b3d',41.6,SUELO+.1,57.4,.6,.2,.6);FAROLES.push([41.6,1.4,57.4]);solidos.push([39.4,55.8,1.75],[36.4,56.6,.95],[41.6,57.4,.55])}
  if(I.id==='faro'){b.add(CY(.72,1,10),CR,83.4,SUELO+2.7,50.4,1.5,5.4,1.5);for(const k of[1.2,3.2])b.add(CY(.93,1,10),'#c44f36',83.4,SUELO+k,50.4,1.5-k*.076,.85,1.5-k*.076);b.add(CY(1,1,10),D,83.4,SUELO+5.5,50.4,1.45,.2,1.45).add(CY(0,1,10),'#c44f36',83.4,SUELO+7.3,50.4,1.25,1,1.25);for(let k=0;k<4;k++)b.box(WK,83.4+cos(k*PI/2+.78)*.85,SUELO+5.6,50.4+sin(k*PI/2+.78)*.85,.1,1.3,.1);b.box(WK,83.4,SUELO,51.88,.7,1.3,.1);house(b,87.2,SUELO,50.8,1.9,1.4,'#e8c48a',0,'#5c3a66');solidos.push([83.4,50.4,1.7],[87.2,50.8,1.3])}
  b.done(scene)
  for(const [t,x,z] of I.cosas){const g=new Build(),s=.95;if(t==='coco'){palm(g,0,0,0,1.15)}
    if(t==='madera')for(let k=0;k<3;k++)g.add(CY(1,1,7),k%2?WL:WD,0,.14+(k===2?.22:0),(k%2-.5)*.3*(k===2?0:1),.14,1.3,.14,0,k*.2,PI/2)
    if(t==='fruta'){g.add(SP(8),'#3f8f58',0,.4,0,.6,.5,.6).add(SP(8),'#57a868',.3,.55,.2,.4)}
    if(t==='cofre'){g.box(WD,0,0,0,1,.5,.65).add(CY(1,1,10),WL,0,.5,0,.33,1,.33,0,0,PI/2).box('#ffc857',0,.35,.33,.2,.25,.06)}
    const o=g.done(scene);o.position.set(x,SUELO+(t==='madera'?.02:.05),z)
    const f=new Build();if(t==='coco')for(const k of[0,1,2])f.add(SP(8),'#7a4a2a',.75+cos(k*2.1)*.25,2.3,sin(k*2.1)*.25,.17);if(t==='fruta')for(let k=0;k<6;k++)f.add(SP(6),'#e4572e',cos(k*1.05)*.5,.45+k%2*.25,sin(k*1.05)*.5,.13);const fr=f.done(o)
    COSAS.push({t,x,z,o,fr,isla:I.id});if(t==='coco')solidos.push([x,z,.35])}}
{const b=new Build();for(const [x,z,r] of ROCAS){rock(b,x,.15,z,r,'#7b7f95');rock(b,x+r*.6,.05,z+r*.5,r*.6,'#686c84');rock(b,x-r*.5,.05,z+r*.6,r*.5,'#8b90a8')}b.done(scene)}
// Luz del faro, apagada hasta que la enciendas
const faroG=new Build().lit('#ffe08a',0,0,0,1,1,1).done(scene);faroG.position.set(83.4,SUELO+6.2,50.4);const hazM=new T.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),hazG=new T.CylinderGeometry(.3,2.4,17,12,1,true);hazG.rotateZ(PI/2);hazG.translate(-8.5,0,0);const haz=new T.Mesh(hazG,hazM);faroG.add(haz)
// Banco de niebla
const nieblaM=new T.MeshBasicMaterial({color:'#dfe6f2',transparent:true,opacity:.2,depthWrite:false}),bruma=new T.Group();for(let i=0;i<26;i++){const o=new T.Mesh(new T.SphereGeometry(1,12,8),nieblaM),a=i*2.4,q=NIEBLA.r*Math.sqrt(rnd(i))*1.05;o.position.set(NIEBLA.x+cos(a)*q,.8+rnd(i+4),NIEBLA.z+sin(a)*q);o.scale.set(3+rnd(i)*2,1.3+rnd(i+3),2.6+rnd(i+6)*2);bruma.add(o)}scene.add(bruma)

// ---------- Por dónde se camina
function pisable(x,z){
  if(muelle(x,z))return true
  if(enPuerto(x,z))for(const a of[-.3,.3])for(const b of[-.3,.3]){const c=casilla(x+a,z+b);if(c&&c!=='.'&&c!=='L')return false}
  if(!enPuerto(x,z)&&orilla(x,z)>-.35)return false
  if(enPuerto(x,z)&&caja(x,z)>-.5&&!(x>0&&abs(z-4)<.95))return false
  for(const [a,b,r] of solidos)if(hypot(x-a,z-b)<r+.28)return false
  return true
}
const pared=(x,z)=>{const c=enPuerto(x,z)&&casilla(x,z);return c&&c!=='.'&&c!=='L'}
function seVe(x,z,u,v){const d=hypot(u-x,v-z),n=Math.ceil(d/.3);for(let i=1;i<n;i++)if(pared(x+(u-x)*i/n,z+(v-z)*i/n))return false;return true}
