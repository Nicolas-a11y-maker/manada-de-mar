// El viento y el peso (1.16): sopla de todos lados, empuja el barco y la ropa, se dejan huellas en todas las islas y el mar no entra en ningún casco. node herramientas/prueba-viento.js
const {chromium}=require('playwright'),path=require('path'),assert=require('assert')
;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto('file://'+path.resolve(__dirname,'../juego/index.html'))
const r=await p.evaluate(()=>{const o={},DT=.04;dibujar=()=>{};const nueva_=q=>{E={...nuevo(),cap:28,nivel:2,nilo:2,berta:2,vera:2,simon:2,bruna:2,intro:1,tuto:1,hitos:50,encs:31,hora:.45,comida:90,agua:90,...q};entrarAlJuego();modo='juego';ev=null;tEv=999;if(q.pie===0)armarBarca()}
  // 1. En tres días el viento pasa por los ocho rumbos, y nunca salta de golpe
  {const v=new Set();let ant_=null,salto=0;nueva_({pie:1,x:470,z:46,bx:490,bz:62});for(let d=1;d<4;d+=.002){E.dia=floor(d);E.hora=d%1;pasoAire(0);v.add(floor(((aire.a%(PI*2))+PI*2)%(PI*2)/(PI/4)));if(ant_!==null)salto=max(salto,abs(aire.a-ant_));ant_=aire.a}o.rumbos=v.size;o.salto=salto}
  // 2. Con la peor tormenta, la borda de cada barco queda por encima del agua, mire a donde mire
  {const pv=new T.Vector3(),u0=mar.uA.value;let peor=9;mar.uA.value=.24;const cascos=[[3.1,1.25,.5],[4.6,1.8,.75],[6.2,2.2,1.05],[3.6,1.4,.6],[9,3.1,1.8],[1.7,.72,.34]];for(const c of cascos){const g=new T.Object3D();g.casco=c;for(let i=0;i<400;i++){luzU.uT.value=i*.73;const x=300+rnd(i)*40,z=250+rnd(i+9)*40;flota(g,x,z,i*.37);g.updateMatrixWorld();for(const [u,v] of[[.46,0],[.3,.4],[.3,-.4],[0,.5],[0,-.5],[-.45,.4],[-.45,-.4]]){pv.set(u*c[0],c[2],v*c[1]).applyMatrix4(g.matrixWorld);peor=min(peor,(pv.y-ola(pv.x,pv.z))/c[2])}}}o.borda=peor;mar.uA.value=u0}
  // 3. Y por la boca del casco nunca se dibuja el mar
  {const tapa=g=>{let n=0;g.traverse(q=>{if(q.material===tapaM)n++});return n};nueva_({pie:0,x:330,z:300,bx:330,bz:300});o.tapas=[tapa(barca),tapa(caza.o)];o.mar=marM.stencilWrite&&marM.stencilRef===tapaM.stencilRef&&marM.stencilFunc===T.NotEqualStencilFunc}
  // 4. Con la vela arriba y mucho viento, el barco se va hacia donde sopla; sin viento, no
  {const pa=pasoAire;let a=0,f=0;pasoAire=dt=>{pa(dt);aire.a=a;aire.f=f};const corre=(a_,f_)=>{a=a_;f=f_;nueva_({pie:0,x:330,z:300,bx:330,bz:300});E.bh=0;vel=0;izada=1;for(let i=0;i<90;i++){avance=1;modo='juego';ev=null;tEv=999;for(const c of cajas)c.on=false;cuadro(ant+40||1e6)}return[E.bx,E.bz,E.bh]};const [x0,z0]=corre(0,.3),n=corre(PI/2,1.2),s=corre(-PI/2,1.2);o.deriva=[n[1]-z0,s[1]-z0];
    // 5. La capa se va al lado del viento, y al caer de un salto se levanta
    const capa=(a_,sa)=>{a=a_;f=sa?.2:1;nueva_({pie:1,x:470,z:46,bx:490,bz:62});cara=0;let m=0;for(let i=0;i<50;i++){if(sa&&i===20)brincar();modo='juego';cuadro(ant+40);if(i>19)m=max(m,yo.h[11].rotation.x)}return sa?m:yo.h[11].rotation.z};o.capa=[capa(0),capa(PI),capa(PI/2,1)-.1]
    // 6. Huellas en todas las islas: se camina un poco en cada una
    f=.3;o.sinHuella=[];for(const I of ISLAS){let ok=false;const [x,z,R]=I.c[0];for(let g=0;g<40&&!ok;g++){const X=x+cos(g*2.4)*R*(.3+g%5*.13),Z=z+sin(g*2.4)*R*(.3+g%5*.13);if(!pisable(X,Z)||!terrenoEn(X,Z))continue;E.pie=1;E.x=X;E.z=Z;cara=g;mira.set(X,.8,Z);colocar();const n=iHu;for(let i=0;i<10;i++){yo.position.set(X,SUELO,Z);andar(yo,3,DT*2)}ok=iHu>n}if(!ok)o.sinHuella.push(I.id)}
    o.vida=hueT[1]}
  return o});console.log(r)
assert.equal(r.rumbos,8);assert(r.salto<.06);assert(r.borda>.1,'el agua pasa la borda: '+r.borda);assert.deepEqual(r.tapas,[1,1]);assert(r.mar);assert(r.deriva[0]<-.8&&r.deriva[1]>.8,'deriva');assert(r.capa[0]>.05&&r.capa[1]<-.05&&r.capa[2]>.4,'capa');assert.deepEqual(r.sinHuella,[]);assert(r.vida>4&&r.vida<40)
assert.deepEqual(err,[]);console.log('Todo bien');await b.close()})().catch(e=>{console.error('FALLO',e.message);process.exit(1)})
