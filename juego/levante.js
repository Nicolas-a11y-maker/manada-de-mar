'use strict'
// El mar de Levante y el del Sur: tres puertos libres e islas nuevas. Los datos están en ISLAS (mundo.js); aquí está cómo se arman y quién vive ahí.
// Todo va dentro de su zona: solo existe cuando andas cerca, y al alejarte se suelta

// Distancia al borde del camino más cercano (o de la plaza): negativo es estar en él
const bordeC=(I,x,z)=>{let d=I.plaza?hypot(x-I.plaza[0],z-I.plaza[1])-I.plaza[2]:99;for(const [w,...p] of I.calles||[])for(let i=1;i<p.length;i++)d=min(d,tramo(x,z,p[i-1],p[i])-w);return d}
// Puente o muelle: tablas a mano sobre pilotes, con cabo de poste a poste. Los postes quedan fuera de donde se pisa
function puenteDe(b,[x,z,u,v,w]){const L=hypot(u-x,v-z),n=round(L/.4),a=atan2(-(v-z),u-x),nx=-(v-z)/L,nz=(u-x)/L
  for(let i=0;i<=n;i++){const k=i/n;b.add(cajaB(.36,.12,2*w),i%3?WL:tono2(WL,.86),x+(u-x)*k,SUELO-.03+rnd(i+x)*.02,z+(v-z)*k,.36,.1,2*w+rnd(i+z)*.14,0,a+rnd(i*3+x)*.05-.025)}
  const m=max(2,round(L/1.9));for(const s of[-1,1]){let q=null;for(let i=0;i<=m;i++){const k=i/m,X=x+(u-x)*k+nx*s*(w+.1),Z=z+(v-z)*k+nz*s*(w+.1);b.add(CY(.85,1,7),WK,X,-.1,Z,.1,2.2,.1);if(q)cabo(b,q[0],.92,q[1],X,.92,Z,.022,'#d9c39a');q=[X,Z]}}}
// Un trigal: surcos apretados que el viento peina
function trigal(b,x,z,w,h,r){const c=cos(r),s=sin(r),li=b.liso;b.liso=1;for(let i=0;i*.27<w;i++)for(let j=0;j*.3<h;j++){const k=i*31+j,u=(i*.27-w/2)+rnd(k)*.16,v=(j*.3-h/2)+rnd(k+7)*.14,l=.5+rnd(k+3)*.2,X=x+u*c+v*s,Z=z-u*s+v*c;b.add(brizna(),['#e6b94f','#d9a441','#f0cf74'][k%3],X,SUELO+l*.45,Z,.05,l,.05,rnd(k+5)*.3-.15,k,rnd(k+9)*.3-.15);if(k%2)b.add(brizna(),'#c98f35',X+.02,SUELO+l*.98,Z,.075,.17,.075,0,k*2)}b.liso=li}
const giranM=[]
// Todo lo que tapa el paso o la vista de una isla: ahí no crece nada
const ocupa=I=>[...(I.casas||[]).map(q=>[q[0],q[1],q[2]*.85+.35]),...(I.puestos||[]).map(q=>[q[0],q[1],1.7]),...(I.luces||[]).map(q=>[...q,.7]),...(I.molinos||[]).map(q=>[...q,2.4]),...(I.trigo||[]).map(q=>[q[0],q[1],max(q[2],q[3])*.62]),...I.cosas.map(q=>[q[1],q[2],1.4]),...PUEBLO.filter(q=>hypot(q.x-I.c[0][0],q.z-I.c[0][1])<40).map(q=>[q.x,q.z,1.1]),...Object.values(PUERTOS_F).map(q=>[...q[1],1.6]),...(ESPECIAL[I.id]?.libre||[])]
function* sembrar(I,b,G){const D=circulos(I.c),oc=ocupa(I),R=I.c.reduce((a,c)=>a+c[2]*c[2],0),pal=[],[np,na,nm]=I.verde,s0=I.c[0][0]+I.c[0][1],yermo=I.t&&I.t!=='niebla'
  let p=0,a=0,m=0,f=I.flores||0;for(let k=0;k<1400&&(p<np||a<na||m<nm||f);k++){let q=rnd(k*3+s0)*R,c=I.c[0];for(const e of I.c){if((q-=e[2]*e[2])<0){c=e;break}}const g=rnd(k*7+s0+1)*PI*2,l=Math.sqrt(rnd(k*5+s0+2))*c[2],x=c[0]+cos(g)*l,z=c[1]+sin(g)*l,d=D(x,z),cl=bordeC(I,x,z);if(d>-1||cl<.3||oc.some(o=>hypot(o[0]-x,o[1]-z)<o[2]))continue
    const lejos_=q=>pal.every(o=>hypot(o[0]-x,o[1]-z)>q)
    if(p<np&&d>-3.6&&d<-1.2&&cl>.8&&lejos_(2.5)){p++;pal.push([x,z]);palm(b,x,SUELO-.04,z,1+rnd(k)*.42)}
    else if(a<na&&d<-2.6&&cl>1&&lejos_(2.3)){a++;pal.push([x,z]);arbol(b,x,z,1.2+rnd(k)*.7,k)}
    else if(f&&d<-1.6&&lejos_(.9)){f--;florida(b,x,z,.4+rnd(k)*.3,k)}
    else if(m<nm&&d<-1.5&&lejos_(.7)){m++;yermo||(k%4?hierba(b,x,z,k):k%3?b.add(mataG(k%3),['#3f8f58','#5fae66','#4a9560'][k%3],x,SUELO,z,.45+rnd(k)*.3,.42+rnd(k+1)*.3,.45):florida(b,x,z,.45+rnd(k)*.2,k))}
    if(k%12===11)yield dejar(G,b,2e4)}}
function* alzarIsla(I,b,G){giranM.length=I.molinos?0:giranM.length
  for(const [i,[x,z,w,h,r]] of (I.casas||[]).entries()){house(b,x,SUELO,z,w,h,I.tonos[i%I.tonos.length],r,I.tejas[i%I.tejas.length]);yield dejar(G,b,2e4)}
  if(I.casas){const [x,z,w,h]=I.casas[0];enarbolar(b,x,SUELO+h+w*.7,z,I.tejas[1]||I.tejas[0])}
  for(const q of I.pasos||[])puenteDe(b,q);for(const [x,z,c] of I.puestos||[])puesto(b,x,z,c);for(const [x,z] of I.luces||[])farol(b,x-.42,SUELO,z)
  for(const [x,z] of I.molinos||[]){molino(b,x,z);const o=new T.Group();for(const c of aspasO.children){const m=new T.Mesh(c.geometry,c.material);m.castShadow=true;o.add(m)}o.position.set(x+1.15,SUELO+3.75,z+1.15);o.rotation.order='YXZ';o.rotation.y=PI/4;G.add(o);giranM.push(o);yield dejar(G,b,2e4)}
  for(const q of I.trigo||[]){trigal(b,...q);yield dejar(G,b,2e4)}
  const e=ESPECIAL[I.id];if(e){e.pon(b,G);yield dejar(G,b,2e4)}
  if(I.verde)yield* sembrar(I,b,G)}
const HUESO_='#efe6d2',hueso_=(b,p,r)=>{for(let i=1;i<p.length;i++){cabo(b,...p[i-1],...p[i],r*(1-.5*i/p.length),i%2?HUESO_:'#e2d6bd');b.add(SP(7),HUESO_,...p[i],r*(1-.5*i/p.length)*1.12)}}
const pilar=(b,x,z,h,k)=>{for(let i=0;i*.5<h;i++)b.add(barro(.62-rnd(k+i)*.05,.5,.62,k+i),['#8f9a86','#9da58f','#84907c'][(i+k)%3],x+rnd(k+i*3)*.05,SUELO+i*.5-.03,z,1,1,1,0,rnd(k+i)*.3)}
const seco=(b,x,z,h)=>{b.add(CY(.45,1,7),'#4d4a50',x,SUELO+h/2,z,.2,h,.2,.06,0,.05);for(let k=0;k<5;k++)b.add(CY(.3,1,5),'#4d4a50',x+cos(k*1.3)*.5,SUELO+h*(.6+k*.09),z+sin(k*1.3)*.5,.06,1.2,.06,sin(k*1.3)*.9,0,-cos(k*1.3)*.9)}
const barquitas=(G,l)=>{for(const [x,z,r,vela_] of l)fondear(G,x,z,r,3.4,{w:1.3,cabin:0,masts:vela_?[.05]:[],mh:2.9,sail:vela_||0,nest:0})}
const CHARCAS=[[557.6,376.6,1.7],[563,378.4,1.25],[572.6,386.4,1.5]]
const ESPECIAL={
  coral:{libre:[[461.6,42.4,3.2],[470,42.6,2]],pon(b,G){fuente(b,470,42.6);iglesia(b,461.6,SUELO,42.4,.6,.72,'capilla');banca(b,473,43.4,-.5);tendedero(b,481.4,39.4,2.4,.4);tendedero(b,459.4,33.6,2.2,.7);barrel(b,476.8,SUELO,45.4,.32);carga(b,472.6,50.4,1);carga(b,488.6,53,0)
    // Coral y conchas, que aquí se usan de adorno
    for(let k=0;k<16;k++){const [x,z]=[[467.4,54.6],[473.8,54],[449.8,50.6],[493,47],[480.6,57],[462.4,56.8],[458.6,27.8],[482.8,33.4]][k%8],X=x+rnd(k)*.9,Z=z+rnd(k+4)*.9;for(let i=0;i<4;i++)b.add(CY(.45,1,6),['#f2788a','#ff9d7a','#e8577a'][k%3],X+cos(i*1.7+k)*.13,SUELO+.17,Z+sin(i*1.7+k)*.13,.05,.44+rnd(k+i)*.2,.05,sin(i*1.7+k)*.45,0,-cos(i*1.7+k)*.45)}
    barquitas(G,[[473.4,58.4,1.45,'#f2a7a0'],[496.4,55.6,.4,0]])}},
  molinos:{libre:[[521,206,2]],pon(b,G){fuente(b,521,206);carreta(b,518.2,200.4,.2);carreta(b,530.6,199,-.4);banca(b,524,204.4,-.6);tendedero(b,506.8,207.6,2.4,.3);huerto(b,509.4,203.6,2.8,2.2,.3)
    for(const [x,z,s] of[[516.6,196.8,1],[529.4,197.4,.85],[503.4,213.8,.8],[510.6,218.2,.9]])b.add(CY(1,1,14),'#d9b04c',x,SUELO+.42*s,z,.44*s,.8*s,.44*s,PI/2,0,.5).add(CY(1,1,12),'#c4963a',x,SUELO+.42*s,z,.3*s,.83*s,.3*s,PI/2,0,.5)
    barquitas(G,[[526.2,223.6,1.5,'#e8c48a']])}},
  pasarelas:{libre:[[150,441.4,1.2]],pon(b,G){fogon(b,150,441.4);
    // Redes al sol, entre palos
    for(const [x,z,r] of[[143.6,434.4,.5],[173,430.6,-.3],[159.6,462.4,.1],[133.4,456.6,.9]]){const c=cos(r),s=sin(r);for(const e of[-1,1])b.add(CY(.8,1,7),WD,x+c*e*1.1,SUELO+.8,z-s*e*1.1,.05,1.7,.05);for(let i=0;i<5;i++)cabo(b,x-c*1.1,SUELO+.45+i*.25,z+s*1.1,x+c*1.1,SUELO+.45+i*.25,z-s*1.1,.012,'#8fb0a0');for(let i=-4;i<5;i++)cabo(b,x+c*i*.25,SUELO+.4,z-s*i*.25,x+c*i*.25+.06,SUELO+1.5,z-s*i*.25,.012,'#8fb0a0')}
    for(const [x,z] of[[149.2,446],[172,436.6],[154.2,460.6]]){barrel(b,x,SUELO,z,.3);barrel(b,x+.55,SUELO,z+.2,.24)}
    barquitas(G,[[160.4,443.4,.7,0],[164.6,446.6,1.2,'#a8d0b8'],[135.6,440.8,.4,0],[180.6,443.4,1.9,0]])}},
  selva:{libre:[[420,296,5.6],[414.6,303.4,1.6],[420,306,2.4],[422,311,1.6]],pon(b,G){for(let i=0;i<8;i++){const a=i*PI/4+.2;pilar(b,420+cos(a)*4.2,296+sin(a)*4.2,[2.6,1.1,2.6,2.6,.7,1.7,2.6,2.6][i],i*7)}
    // El dintel que sigue en pie, y el que se cayó
    const V=i=>[420+cos(i*PI/4+.2)*4.2,296+sin(i*PI/4+.2)*4.2];for(const i of[2,6]){const [x,z]=V(i),[u,v]=V(i+1);b.add(barro(hypot(u-x,v-z)+.7,.42,.66,i),'#8f9a86',(x+u)/2,SUELO+2.94,(z+v)/2,1,1,1,0,atan2(-(v-z),u-x))}
    b.add(barro(2.6,.4,.6,3),'#84907c',423.4,SUELO-.06,300.4,1,1,1,0,.7);for(let k=0;k<26;k++){const a=k*2.4,q=Math.sqrt(rnd(k+3))*3.4;b.add(LOSA(k%5),['#8f9a86','#7f8a78','#a0a893'][k%3],420+cos(a)*q,SUELO,296+sin(a)*q,.6+rnd(k)*.5,.04,.55+rnd(k+3)*.3,0,k)}
    lobo(b,420,SUELO+.05,293.6,1.25,'#8f9a86','#ffe08a');for(let i=0;i<5;i++)b.add(barro(3-i*.12,.13,.62,i),'#9da58f',420,SUELO-.06,304.6-i*.7,1,1,1,0,rnd(i)*.06)}},
  ballena:{pon(b,G){const x=250,z=-150,w=SUELO;hueso_(b,Array.from({length:12},(_,i)=>[x-5.2+i*.95,w+.55+sin(i*.42)*.9,z+sin(i*.3)*.5]),.24)
    for(let i=1;i<8;i++)for(const s of[-1,1]){const X=x-5.2+i*.95,Y=w+.55+sin(i*.42)*.9,Z=z+sin(i*.3)*.5,r=1.5+sin(i*.42)*.75;hueso_(b,[0,.25,.5,.75,1].map(k=>[X+k*.25,max(w-.1,Y+sin(k*PI)*r*.5-k*k*Y*.7),Z+s*(.15+sin(k*PI*.62)*r)]),.13)}
    // La calavera, de cara al mar
    b.add(rocaG(1),HUESO_,x+6.6,w+.5,z-.2,1.5,.72,1.05,0,.2).add(SP(9),'#4a4f63',x+6.7,w+.75,z+.75,.2,.17,.1);hueso_(b,[[x+7.2,w+.35,z+.6],[x+8.6,w+.2,z+.35],[x+9.2,w+.12,z]],.2);hueso_(b,[[x+7.2,w+.35,z-1],[x+8.6,w+.2,z-.7],[x+9.2,w+.12,z]],.2)
    iglu(b,261,-145.6,1.2);fogon(b,258.4,-142.6)}},
  gemelas:{pon(b,G){b.add(LONA(),'#d9a066',288.6,SUELO,434.6,.9);fogon(b,286,438.8);seco(b,264.6,427.4,2.2);banca(b,271.6,433.4,.2)}},
  cuervo:{libre:[[60,419,3.6]],pon(b,G){for(const [x,z,h] of[[56,424.6,3],[65,422.4,2.6],[62.6,414.8,2.8],[49,426,2.4],[53.4,432,3.1]])seco(b,x,z,h)
    // La torre del vigía, partida a la mitad
    for(let k=0;k<11;k++)for(let i=0;i<12;i++){if(k>4+3.5*(1+sin(i*.9)))continue;const r=1.5-k*.03,a=(i+k%2*.5)*PI*2/12,q=k*12+i;if(k<4&&abs(wrap(a-.7,PI*2))<.32)continue;b.add(cajaB(.8,.36,.3),tono2('#8f979c',.78+rnd(q)*.3),60+sin(a)*r,SUELO+.17+k*.35,419+cos(a)*r,.8*r/1.5,.36,.3+rnd(q)*.05,0,a)}
    for(let k=0;k<9;k++)rock(b,57+rnd(k)*7,SUELO+.02,422+rnd(k+4)*2.6,.18+rnd(k+2)*.2,'#8f979c')}},
  tambor:{pon(b,G){for(const [x,z,r] of CHARCAS){b.add(CY(1,1,22),'#59c7c0',x,SUELO+.05,z,r,.08,r).add(CY(1,1,20),'#8fe6d8',x,SUELO+.07,z,r*.62,.08,r*.62);for(let k=0;k<13;k++){const a=k*PI*2/13;b.add(rocaG(k%5),['#5a4a4c','#7d6a58','#4a3f4a'][k%3],x+cos(a)*(r+.12),SUELO+.05,z+sin(a)*(r+.12),.3+rnd(k)*.14,.2+rnd(k+3)*.14,.28,0,k)}for(const u of[-.4,.4])CHIMENEAS.push([x+u*r,SUELO+.3,z])}
    choza(b,563.4,373.2,1);for(const [x,z,s] of[[565.6,384,.9],[568.6,392.6,1],[554.4,386,1]])rock(b,x,1,z,s,'#4a3f4a')
    // Columnas de piedra negra, matas que aguantan el calor y troncos quemados
    for(const [x,z] of[[554,379.6],[566.6,378.6],[576,389.6]])for(let k=0;k<9;k++){const a=k*2.4,q=.24*Math.sqrt(k),h=.5+rnd(k+x)*1.5*(1-k/11);b.add(CY(.94,1,7),['#4a3f4a','#5b4b52','#3f3640'][k%3],x+cos(a)*q*1.35,SUELO+h/2-.05,z+sin(a)*q*1.35,.25,h,.25,rnd(k)*.08-.04,k,rnd(k+3)*.08-.04)}
    for(const [x,z,h] of[[557,372.8,1.5],[553.2,383,1.2],[570.6,384.4,1.3],[567,386.8,1]]){b.add(CY(.5,1,6),'#2e2630',x,SUELO+h/2,z,.13,h,.13,0,0,.1).add(CY(.3,1,5),'#2e2630',x+.18,SUELO+h,z,.06,.6,.06,0,x,-.6)}
    for(const [x,z,s] of[[561,386.6,.5],[556,381.4,.42],[566.8,374.4,.46],[570,389.4,.44],[575.4,386,.4],[559.6,373.4,.4]])b.add(mataG(floor(x)%3),['#8a7a4a','#9a8450','#75683f'][floor(x)%3],x,SUELO,z,s,s*.8,s)}},
  // Cinco canteros de un solo color cada uno, y las abejas de la jardinera
  flores:{libre:[[340.8,99.6,1.5],[348.2,94,1.6],[351,98.4,1.2],[355.4,104,1.5],[346.2,101.4,1.3]],pon(b,G){const li=b.liso;b.liso=1;for(const [i,[x,z,r]] of[[341.2,99.4,1.7],[348.8,93.6,1.7],[351.2,98,1.2],[355,103.8,1.6],[345.8,101.2,1.3]].entries()){const c=[['#e4576e','#f07a8c'],['#ffc857','#ffdc8a'],['#b98ae0','#d2b0f0'],['#fdf0d5','#ffffff'],['#ff8f5a','#ffb07a']][i];for(let k=0;k<r*r*34;k++){const a=k*2.4,q=Math.sqrt(k/(r*r*34))*r,X=x+cos(a)*q+rnd(k)*.1,Z=z+sin(a)*q+rnd(k+5)*.1,h=.26+rnd(k+i)*.16;b.add(brizna(),['#5fae66','#4a9560'][k%2],X,SUELO+h*.45,Z,.04,h,.04,0,k);b.mece=1;b.add(SP(6),c[k%2],X,SUELO+h,Z,.085,.07,.085).add(SP(5),i===1?'#a8683c':'#ffe08a',X,SUELO+h+.05,Z,.034);b.mece=0}}b.liso=li
    for(const [x,z] of[[341.4,96],[340.2,95.2]])for(let k=0;k<4;k++)b.add(CY(1,1,14),k%2?'#d9a55a':'#e6b96e',x,SUELO+.16+k*.17,z,.3-k*.035-(k===3?.06:0),.17,.3-k*.035-(k===3?.06:0));banca(b,350,101.4,.5)}},
  banco:{pon(b,G){b.at(424.6,.34,458.8,.5,1);ship(b,5,{w:2,cabin:0,masts:[]});b.at();b.box(WK,426,.5,459.4,.17,3.6,.17,0,.6);crate(b,429,SUELO,458.8,.6,.3);barrel(b,434,SUELO,456,.32);fogon(b,431.6,458.6)}}}

// ---------- Quien vive ahí. Los tres puertos no le deben nada a la armada; cada uno paga mejor lo que le falta
// v: lo que pagan por comida, madera y agua. c: lo que venden, [qué, clave, cuántos, precio]
const COMERCIO={
  'Nácar':{v:[9,5,3],c:[['especias','esp',1,7]],t:['Aquí hay perlas de sobra y pan de menos. La comida te la pago bien.','¿Qué más?','Eso brilla.']},
  'Espiga':{v:[2,8,3],c:[['comida','nc',2,7]],t:['Harina, lo que quieras. Madera, ni un palo. ¿Traes?','¿Algo más?','Buen trato.']},
  'Junco':{v:[4,3,8],c:[['madera','nm',2,7]],t:['Vivimos sobre el agua y no se puede beber. Qué gracia, ¿no?','¿Y qué más?','Hecho.']}}
async function hComercio(n,p){foco=p;const m=COMERCIO[n];let t=m.t[0]
  for(;;){const o=[],[a,b,c]=m.v,vende=(k,q,v)=>{const j=min(3,E[k]);if(j)o.push([`Vender ${j} de ${q} (+${j*v})`,()=>{const j=min(3,E[k]);E[k]-=j;E.oro+=j*v;practica('vera')}])};vende('nc','comida',a);vende('nm','madera',b);vende('na','agua',c)
    for(const [q,k,j,v] of m.c)if(E.oro>=v&&(k!=='nc'||E.nc+j<=CABE()))o.push([`Comprar ${j} de ${q} (−${v})`,()=>{E.oro-=v;E[k]+=j}]);o.push(['Nada más'])
    const r=await di(n,t+' Tienes '+E.oro+' monedas.',o.map(q=>q[0]));if(!o[r][1])break;o[r][1]();suena('monedas');hud();guardar();t=m.t[1+floor(Math.random()*2)]}
  sigue()}
{const T_=()=>E.cap>=9,W=(c,s,k,m={})=>({c,s,k,...m}),tienda=(n,o,x,z)=>vecino(o,x,z,['atiende','recoge'],[''],T_,{n_:n,l:'Comerciar',fn(){hComercio(n,this.g.position)}})
 for(const [n,o,x,z] of[['Nácar',W('#f2a7a0',.76,2,{lg:1,hc:'#2b2230'}),466,48],['Espiga',W('#e0b050',.8,1,{h:'chef',b:'#8a5a34'}),517,211.3],['Junco',W('#57a868',.76,3,{h:'band',hc:'#d9a066'}),153.4,444.1]]){tienda(n,o,x,z);const q=PUEBLO[PUEBLO.length-1],f=q.fn;q.fn=()=>f.call(q)}
 const V=(o,x,z,t,f,m)=>vecino(o,x,z,t,f,T_,m)
 V(W('#7fc4bd',.72,0,{h:'band',hc:'#fdf0d5'}),479,43.6,['barre','otea'],['Bajo por coral antes del desayuno. Después hace hambre.','La armada vino una vez. Encalló dos veces. No volvió.'],{ruta:[[479,43.6],[471,47.4],[474.6,40.4]]})
 V(W('#e88d9d',.5,1,{lg:1,hc:'#a0412d'}),468.6,46.4,['recoge','estira'],['¡Encontré una concha con forma de oreja! ¿Me oyes?','Cuando sea grande voy a bucear hasta el otro lado.'],{ruta:[[468.6,46.4],[476,47],[464.8,40.6],[472.6,40]],v:2.6,n_:'Niña'})
 V(W('#7f8fb8',.74,3,{b:'#dfe7f2',hc:'#dfe7f2'}),484.6,47.6,['sienta','come'],['Mi casa era azul. El sol se la comió. Ahora es rosa.','Si el mar se pone verde, suelta el ancla.'])
 V(W('#c76b52',.76,2,{h:'band',hc:'#ffc857'}),457.6,53.4,['martilla','otea'],['Clavo, clavo, sal. Clavo, clavo, sal. Así es un muelle.','Los de Villa Molinos pagan la madera como si fuera queso.'])
 V(W('#d9a066',.78,1,{h:'chef',b:'#4b2a22'}),524.6,208.4,['recoge','otea'],['Tres molinos y ninguno gira para el mismo lado. Como mis hijos.','El trigo sabe cuándo viene lluvia. Yo le pregunto a él.'],{ruta:[[524.6,208.4],[518,206.4],[527,205.2],[522.6,214]]})
 V(W('#6fb3a8',.52,0,{hc:'#4b2a22'}),512.6,209.4,['estira','recoge'],['¡A que no cuentas las vueltas del molino! Yo voy en cuatro mil.','Me escondo en el trigo y nadie me encuentra. Bueno, estornudo.'],{ruta:[[512.6,209.4],[521,209.6],[506.4,214.8]],v:2.6,n_:'Niño'})
 V(W('#a45a63',.72,2,{lg:1,hc:'#dfe7f2'}),534.4,203.4,['barre','sienta'],['Aquí el viento trabaja más que nosotros. No le digas.','El pan de hoy está en la ventana. El de ayer, en el pato.'])
 V(W('#4a7f8c',.74,3,{h:'band',hc:'#e4572e'}),145.4,443.4,['martilla','otea'],['Un puente se rompe, dos se arreglan. No sé hacer cuentas, pero alcanza.','Camina por el centro. Las orillas tienen opinión propia.'],{ruta:[[145.4,443.4],[151,440.4],[148.6,438.6]]})
 V(W('#e0a02e',.5,1,{hc:'#2b2230'}),158.4,460.4,['recoge','estira'],['Pesqué un zapato. Y luego el otro. ¡Ya tengo zapatos!','Mi cama se mueve con la marea. Es la mejor cama.'],{n_:'Niño'})
 V(W('#8a55ad',.72,0,{lg:1,hc:'#dfe7f2'}),167.6,437.8,['sienta','come','otea'],['Siete islitas eran. Quedan cinco. El mar cobra renta.','De noche se oyen los peces debajo del piso. Arrullan.'])
 V(W('#e88d67',.72,2,{lg:1,hc:'#a0412d'}),347.6,96.4,['recoge','atiende','recoge'],['No las cuento. Si las cuentas, se ofenden.','Llévate el olor. Eso es gratis.'],{n_:'Jardinera'})
 V(W('#9a8a72',.76,3,{b:'#c9b79a',hc:'#c9b79a'}),432.8,459.6,['otea','come','sienta'],['Naufragué hace nueve años. Al principio gritaba. Ahora ya no quiero irme.','¿Barco? No, gracias. ¿Tienes queso?'],{n_:'Náufrago'})}
Object.assign(DE_ISLA,{
  'Puerto Coral':()=>[['nilo','¡Las casas son del color de los camarones!'],['berta','Y pagan el pescado como si fuera oro. Vuelve la red al agua.']],
  'Villa Molinos':()=>[['berta','Harina de verdad. Hoy hay pan. Pan, criatura.'],['nilo','Nunca te había visto llorar por una bolsa.']],
  'Las Pasarelas':()=>[['nilo','Conté cuarenta tablas flojas. Y pisé todas.'],['berta','Ellos viven sobre el agua porque nadie les cobra el agua.']],
  'Cala Herradura':()=>[['nilo','Una isla que te abraza. Qué rara.']],
  'Selva Vieja':()=>[['nilo','Ese lobo de piedra… ¿quién lo hizo?'],['berta','Alguien que ya había oído hablar de una Manada. Mucho antes que nosotros.']],
  'Costa Ballena':()=>[['nilo','¿Todo eso iba dentro de una ballena?'],['berta','Todo eso ERA la ballena.']],
  'Isla de las Flores':()=>[['berta','Huele a mi hermana. A la buena.']],
  'Las Gemelas':()=>[['nilo','Una isla y su reflejo. ¿Cuál es la de verdad?'],['berta','La que tenga leña.']],
  'Punta Cuervo':()=>[['nilo','No me gusta esa torre. Está mirando.'],['berta','Las torres no miran. Vámonos.']],
  'Isla Tambor':()=>[['berta','Metí los pies en el agua caliente. No me hablen en una hora.']],
  'Banco Largo':()=>[['nilo','Ese señor habla solo.'],['berta','Nueve años, Nilo. Tú hablas solo desde el martes.']]})
// Los molinos giran según el viento que haya
function levante(dt){for(const o of giranM)o.rotation.z+=dt*(.25+aire.f*.7)}
