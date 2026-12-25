// El mapa grande (1.15): lo nuevo se puede recorrer, lo lejano desaparece y queda congelado, y el mapa viejo no se pierde. node herramientas/prueba-levante.js
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),fs=require('fs')
// 0. Todos los archivos comparten nombres: una función repetida pisa a la otra sin avisar (sonidos.js va en su propia caja)
{const J=path.resolve(__dirname,'../juego'),n={},rep=[];for(const f of fs.readdirSync(J).filter(f=>f.endsWith('.js')&&!['three.min.js','sonidos.js'].includes(f)))for(const m of fs.readFileSync(J+'/'+f,'utf8').matchAll(/^(?:async )?function\*? ([\w$]+)/gm))n[m[1]]?rep.push(m[1]+': '+n[m[1]]+' y '+f):n[m[1]]=f;assert.deepEqual(rep,[])}
;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});const U='file://'+path.resolve(__dirname,'../juego/index.html');await p.goto(U)
// 1. En cada isla nueva se llega a pie desde la playa a toda la gente, puertas, carteles y cosas (el cofre de la Herradura es nadando)
const a=await p.evaluate(()=>{const mal=[];for(const I of ISLAS.filter(I=>I.fija)){const zo=ZONAS.find(q=>q.x===I.c[0][0]&&q.z===I.c[0][1]);while(!zo.ya)armarZona(zo)
  const C=.2,x0=min(...I.c.map(c=>c[0]-c[2]))-6,z0=min(...I.c.map(c=>c[1]-c[2]))-6,n=ceil_((max(...I.c.map(c=>c[0]+c[2]))+6-x0)/C),m=ceil_((max(...I.c.map(c=>c[1]+c[2]))+10-z0)/C),v=new Uint8Array(n*m),s=[];function ceil_(q){return Math.ceil(q)}
  // Sale de un punto de playa por cada círculo, y todos deben tocarse (salvo donde solo se nada)
  const [cx,cz,cr]=I.c[0];for(let g=0;g<64&&!s.length;g++){const x=cx+cos(g*.1)*(cr-.9),y=cz+sin(g*.1)*(cr-.9);if(pisable(x,y))s.push([floor((x-x0)/C),floor((y-z0)/C)])}
  while(s.length){const [i,j]=s.pop();if(i<0||j<0||i>=n||j>=m||v[j*n+i]||!pisable(x0+(i+.5)*C,z0+(j+.5)*C))continue;v[j*n+i]=1;s.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}
  const llega=(x,z,r)=>{for(let j=-r;j<=r;j+=C)for(let i=-r;i<=r;i+=C)if(i*i+j*j<=r*r&&v[floor((z+j-z0)/C)*n+floor((x+i-x0)/C)])return true},cae=(x,z)=>I.c.some(c=>hypot(c[0]-x,c[1]-z)<c[2])
  for(const q of PUEBLO)if(cae(q.x,q.z)&&!llega(q.x,q.z,.3))mal.push([I.n,q.n_||'vecino',q.x,q.z]);for(const q of PUEBLO)for(const [x,z] of q.ruta||[])if(cae(x,z)&&!llega(x,z,.3))mal.push([I.n,'ruta',x,z])
  for(const [t,x,z] of I.cosas)if(!(I.id==='herradura'&&t==='cofre')&&!llega(x,z,1.5))mal.push([I.n,t,x,z]);for(const [x,,z,g,id] of zo.l[4])if(!llega(x+sin(g)*.5,z+cos(g)*.5,.7))mal.push([I.n,'puerta '+id,x,z])
  for(const k of LIBRES){const [x,z,g]=PUERTOS_F[k][1];if(cae(x,z)&&!llega(x+sin(g)*.8,z+cos(g)*.8,.6))mal.push([I.n,'cartel',x,z])}for(const [x,z,u,w] of I.pasos||[])if(!llega((x+u)/2,(z+w)/2,.4))mal.push([I.n,'puente',x,z])
  for(let i=1;i<I.c.length;i++)if(!(I.id==='herradura'&&i===6)&&!llega(I.c[i][0],I.c[i][1],I.c[i][2]))mal.push([I.n,'círculo suelto',i])}
  return mal});console.log('no se llega a:',a);assert.equal(a.length,0)
// 2. De puerto en puerto: lo que queda atrás se suelta de verdad, y al volver está como lo dejaste
const r=await p.evaluate(()=>{const o={};for(const z of ZONAS)if(z.g)quitarZona(z);E={...nuevo(),cap:28,nivel:2,nilo:2,berta:2,intro:1,tuto:1,hitos:50,pie:1,x:470,z:46,bx:478,bz:62,hora:.45,encs:31};entrarAlJuego();modo='juego';let t=1e6;const D_=dibujar;dibujar=()=>{};const anda=(n=30)=>{for(let i=0;i<n;i++){cuadro(t+=40);modo='juego'}},va_=(x,z,bx,bz)=>{Object.assign(E,{x,z,bx,bz});mira.set(x,.8,z);anda(60)}
  const foto=()=>({zonas:ZONAS.filter(z=>z.g).length,cosas:COSAS.filter(q=>q.o.parent).length,gente:PUEBLO.filter(q=>q.g).length,puertas:PUERTAS.length});va_(470,46,478,62);const coral=ZONAS.find(z=>z.x===470&&z.z===40),nac=PUEBLO.find(q=>q.n_==='Nácar');o.coral=foto();o.vive=!!coral.g&&!!nac.g;nac.g.position.x+=.4;const px=nac.g.position.x,k=COSAS.findIndex(q=>q.isla==='coral'&&q.t==='madera');E.tomadas[k]=E.dia+E.hora
  va_(150,442,160,466);o.pasarelas=foto();o.seFue=!coral.g&&!nac.g&&!COSAS[k].o.parent;o.guarda=nac.donde?.[0]
  va_(470,46,478,62);o.vuelve=!!coral.g&&!!nac.g&&COSAS[k].o.parent===scene&&!COSAS[k].o.visible;o.cerca=abs(o.guarda-px)<3;for(let i=0;i<6;i++){va_(150,442,160,466);va_(470,46,478,62)}dibujar=D_;dibujar();o.geo=ren.info.memory.geometries;for(let i=0;i<4;i++){va_(150,442,160,466);dibujar();va_(470,46,478,62);dibujar()}o.geo2=ren.info.memory.geometries;o.total=[ZONAS.length,COSAS.length,PUEBLO.length];return o})
console.log(r);assert(r.vive&&r.seFue&&r.vuelve&&r.cerca);assert(r.coral.zonas<r.total[0]*.4&&r.coral.cosas<r.total[1]*.4&&r.pasarelas.gente<r.total[2]*.5);assert(r.geo2-r.geo<40,'memoria que no se suelta: '+(r.geo2-r.geo))
// 3. El mapa descubierto de la 1.14 cabe en la hoja nueva, en el mismo lugar
await p.evaluate(()=>{const v=Array(45*63).fill('0');v[33*45+29]='1';localStorage.setItem('manada-1',JSON.stringify({...nuevo(),cap:20,nivel:1,pie:0,bx:222,bz:75,vis:v.join('')}));Storage.prototype.setItem=()=>{}});await p.reload()
const m=await p.evaluate(()=>({largo:E.vis.length===MA.w*MA.h,n:[...E.vis].filter(c=>c==='1').length,ahi:visto(-70+295,-270+335)}));console.log(m);assert(m.largo&&m.n===1&&m.ahi)
assert.deepEqual(err,[]);console.log('Todo bien');await b.close()})().catch(e=>{console.error('FALLO',e.message);process.exit(1)})
