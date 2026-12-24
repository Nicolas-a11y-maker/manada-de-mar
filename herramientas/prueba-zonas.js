// El mundo se arma y se suelta por partes, y las partidas viejas se mudan con sus islas. node herramientas/prueba-zonas.js
const {chromium}=require('playwright'),path=require('path'),assert=require('assert')
;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});const U='file://'+path.resolve(__dirname,'../juego/index.html');await p.goto(U)
const r=await p.evaluate(()=>{const o={},vivas=()=>ZONAS.filter(z=>z.g).length;E={...nuevo(),cap:9,nivel:2,nilo:2,intro:1,pie:0,bx:24,bz:10};entrarAlJuego();modo='juego';mira.set(24,0,10);colocar(0);o.max=0;let peor=0,falta=0
  // De la bahía al Refugio y vuelta: nunca se ve una isla sin armar, ni quedan todas armadas
  for(const [a,b] of[[[24,10],[325,217]],[[325,217],[24,10]]])for(let i=0;i<=1500;i++){const k=i/1500,x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k;E.bx=x;E.bz=z;mira.set(x,0,z);const t=performance.now();pasoZonas(mira,pos());peor=max(peor,performance.now()-t);o.max=max(o.max,vivas());for(const q of ZONAS)if(hypot(q.x-x,q.z-z)-q.r<34&&!q.ya)falta++}
  o.peor=peor|0;o.falta=falta;o.total=ZONAS.length;o.luces=FAROLES.every(f=>f.slice(0,3).every(Number.isFinite))&&FAROLES.length>20&&FAROLES.length<90;return o})
console.log(r);assert(r.falta===0&&r.max<r.total*.75&&r.luces);assert(r.peor<150,'tirón al armar: '+r.peor)
// Una partida de la versión 1.4, anclada junto a Bahía Tortuga
await p.evaluate(()=>{const d={...nuevo(),cap:9,nivel:1,pie:1,x:157,z:44,bx:158,bz:57};delete d.mapa2;localStorage.setItem('manada-1',JSON.stringify(d));Storage.prototype.setItem=()=>{}});await p.reload()
const m=await p.evaluate(()=>({x:E.x,z:E.z,bx:E.bx,bz:E.bz,mapa2:E.mapa2,o:orilla(E.x,E.z),a:agua(E.bx,E.bz)}));console.log(m);assert(m.x===221&&m.z===62&&m.mapa2===1&&m.o<0);assert.deepEqual(err,[]);console.log('Todo bien');await b.close()})().catch(e=>{console.error('FALLO',e.message);process.exit(1)})
