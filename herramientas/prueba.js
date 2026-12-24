// Juega el acto 1 entero sin ayuda y comprueba que se puede terminar. Uso: node herramientas/prueba.js [carpeta para capturas]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert'),dir=process.argv[2]
;(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:390,height:800},reducedMotion:'reduce',hasTouch:true})
  const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text()))
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0}) // la prueba lleva el reloj
  await p.goto('file://'+path.resolve(__dirname,'../juego/index.html'))
  const foto=async n=>{if(!dir)return;await p.evaluate(()=>{for(let i=0;i<50;i++){reloj+=.05;colocar();camara(.05)}ant=performance.now()-16;nf=0;const s=simular;cuadro(performance.now())});await p.screenshot({path:`${dir}/${n}.png`})}
  await p.evaluate(()=>{window.dir=(x,z)=>{const p=pos(),a=x-p.x,b=z-p.z,l=Math.hypot(a,b)||1;jx=(a-b)/l*.7071;jy=(a+b)/l*.7071;return l}
    window.paso_=(n=1)=>{for(let i=0;i<n;i++){reloj+=.05;mar.uT.value=reloj;if(modo==='juego')simular(.05)}}
    window.hablar=async(op=0)=>{for(let i=0;i<400&&modo!=='juego';i++){const o=$('opts').children;if(modo==='habla'&&o.length)(o[op]||o[0]).click();await new Promise(r=>setTimeout(r,12))}if(modo!=='juego')throw Error('diálogo atascado: '+$('say').textContent)}
    // Camino por casillas de .5, a pie o en barco
    window.camino=(x,z,pie,cerca)=>{const S=pie?.5:1,ok=(i,j)=>pie?pisable(i*S,j*S):agua(i*S,j*S)>1.15&&(E.cap<2||caja(i*S,j*S)>14),p=pos(),k=(i,j)=>i+','+j,s=[Math.round(p.x/S),Math.round(p.z/S)],q=[s],prev={[k(...s)]:null};while(q.length){const c=q.shift();if(Math.hypot(c[0]*S-x,c[1]*S-z)<cerca){const r=[];for(let v=c;v;v=prev[k(...v)])r.unshift(v.map(a=>a*S));return r}for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=[c[0]+a,c[1]+b];if(k(...n) in prev||Math.abs(n[0])>300||Math.abs(n[1])>300||!ok(...n)||(a&&b&&(!ok(c[0]+a,c[1])||!ok(c[0],c[1]+b))))continue;prev[k(...n)]=c;q.push(n)}}return null}
    window.ir=async(x,z,cerca)=>{const c0=E.cap;for(let v=0;v<14;v++){const r=camino(x,z,E.pie,cerca);if(!r)throw Error(`sin camino a ${x},${z} desde ${JSON.stringify(pos())} pie ${E.pie}`);let i=0,n=0;while(i<r.length&&modo==='juego'&&n++<4000){if(E.cap>=2){if(E.agua<50&&E.na)beber();if(E.comida<50&&E.nc)comer()}const t=r[Math.min(i+(E.pie?0:1),r.length-1)];if(dir(...t)<(E.pie?.25:1.3))i++;paso_()}jx=jy=0;if(i>=r.length)return true;await hablar();if(E.cap!==c0)return false}throw Error('no llega a '+x+','+z)}
    window.hacer=async t=>{acc=buscar();if(!acc||!acc.t.startsWith(t))throw Error(`esperaba "${t}", hay "${acc&&acc.t}" en ${JSON.stringify(pos())} cap ${E.cap} madera ${E.nm}`);accion();if(modo!=='juego')await hablar()}
    window.isla=async(x,z)=>{if(E.pie){await ir(E.bx,E.bz,2.6);accionSubir()}const I=ISLAS.find(i=>i.c.some(([a,b,r])=>Math.hypot(a-x,b-z)<r)),c=I.c.map(c=>[Math.hypot(c[0]-x,c[1]-z),c]).sort((a,b)=>a[0]-b[0])[0][1];await ir(c[0],c[1],c[2]+1.9);await hacer('Desembarcar')}
    window.accionSubir=()=>{const a=pos();if(Math.hypot(a.x-E.bx,a.z-E.bz)>3.3)throw Error('barco lejos');subir()}
    window.coger=async i=>{const q=COSAS[i];await ir(q.x,q.z,1.5);tomar(i)}
  })
  // 1. Las islas: todo lo que se coge y toda la gente es alcanzable desde la orilla
  const malas=await p.evaluate(()=>{const r=[];const t=[...COSAS.map(q=>[q.t+' '+q.isla,q.x,q.z,1.6]),['nilo',52.2,17.4,1.9],['berta',41.9,58.7,1.9],['tomas',84.8,53.4,1.9],['faro',83.4,51.9,1.9]];const g={...E};for(const I of ISLAS){E.pie=0;E.cap=2;const [x,z,R]=I.c[0];E.bx=x;E.bz=z+R+1.4;const pl=playa();if(!pl){r.push('sin playa '+I.id);continue}E.pie=1;[E.x,E.z]=pl;for(const [n,a,b,d] of t)if(I.c.some(([u,v,w])=>Math.hypot(u-a,v-b)<w)&&!camino(a,b,1,d))r.push(n+' '+a+','+b)}Object.assign(E,g);return r});assert.deepEqual(malas,[],'no alcanzable')
  await foto('0-menu');await p.click('#play');await p.waitForTimeout(100);await foto('1-dialogo')
  // 2. El puerto se puede cruzar sin ser visto: busca un camino en espacio y tiempo contra las rondas reales
  const sig=await p.evaluate(async()=>{await hablar();const P=.45,dt=P/3.7,X=E.x,Z=E.z;const base=RONDAS.map(r=>({i:r.i,d:r.d,x:r.x,z:r.z,a:r.a,w:r.w,esp:r.esp})),fr=[];E.x=999;for(let t=0;t<900;t++){vigilar(dt);fr.push(RONDAS.map(r=>[r.x,r.z,r.a]))}E.x=X;E.z=Z;RONDAS.forEach((r,i)=>Object.assign(r,base[i]));alerta=0
    const libre={},ok=(i,j)=>libre[i+','+j]??=pisable(X+i*P,Z+j*P),mal=(i,j,t)=>fr[t].some(([a,b,c])=>{const dx=X+i*P-a,dz=Z+j*P-b,d=Math.hypot(dx,dz);return d<ALC+.4&&(d<1.3||Math.abs(wrap(Math.atan2(dx,dz)-c,PI*2))<ANG+.1)&&seVe(a,b,X+i*P,Z+j*P)})
    let q=[[0,0,null]];for(let t=0;t<899&&q.length;t++){const m=new Set,n=[];for(const c of q)for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const i=c[0]+a,j=c[1]+b,k=i+','+j;if(m.has(k)||!ok(i,j)||mal(i,j,t))continue;m.add(k);const v=[i,j,c];if(Math.hypot(X+i*P-E.bx,Z+j*P-E.bz)<2.6){const r=[];for(let u=v;u[2];u=u[2])r.unshift(u);for(const u of r){const tx=X+u[0]*P,tz=Z+u[1]*P;if(Math.hypot(tx-E.x,tz-E.z)>.05)dir(tx,tz);else jx=jy=0;mover(dt);E.x=tx;E.z=tz;vigilar(dt);if(modo!=='juego')return 'atrapado en '+tx+','+tz}jx=jy=0;return +(r.length*dt).toFixed(1)}n.push(v)}q=n}return 'sin salida'})
  console.log('puerto, segundos mínimos:',sig);assert(typeof sig==='number')
  await foto('2-puerto');
  // 3. El resto del acto, a los mandos
  const r=await p.evaluate(async()=>{const L=[];const t=n=>L.push(n+' | cap '+E.cap+' vida '+E.vida.toFixed(0)+' comida '+E.comida.toFixed(0)+' agua '+E.agua.toFixed(0)+' barco '+E.casco.toFixed(0)+' s '+reloj.toFixed(0));acc=buscar();accion();window.L=L;t('barco');return L});await foto('3-bahia')
  const run=async(f)=>{try{await p.evaluate(f)}catch(e){console.log((await p.evaluate(()=>L)).join('\n'));await foto('x-error');throw e}}
  await run(async()=>{let n=0;while(E.cap===1&&n++<12){const r=[...camino(17,24,0,2),...[[17,28],[17,33]]];let i=0;while(i<r.length&&E.cap===1&&modo==='juego'){if(dir(...r[i])<1.4)i++;paso_()}await hablar()}L.push('bahía intentos '+n+' cap '+E.cap)});await foto('4-amanecer')
  await run(async()=>{await isla(52.2,17.4);await ir(52.2,17.4,1.7);await hacer('Hablar');L.push('nilo '+E.nilo)});await foto('5-palmera')
  await run(async()=>{for(const i of COSAS.keys())if(COSAS[i].isla==='palmera')await coger(i);L.push('islas nc '+E.nc+' nm '+E.nm);await isla(41.9,58.7);await ir(41.9,58.7,1.7);await hacer('Hablar');L.push('berta '+E.berta+' s '+reloj.toFixed(0)+' vida '+E.vida.toFixed(0))});await foto('6-cala')
  await run(async()=>{for(const i of COSAS.keys())if(COSAS[i].isla==='sal')await coger(i);if(E.berta<2){await ir(41.9,58.7,1.7);await hacer('Hablar')}L.push('berta '+E.berta+' nm '+E.nm);await ir(E.bx,E.bz,2);await hacer('Poner vela');L.push('nivel '+E.nivel+' cap '+E.cap);subir()});
  await run(async()=>{await ir(74,64,2.5);await hacer0('Pescar');function hacer0(){acc=buscar();accion()};pez.t=1;pez.m=pez.a+1;const n=E.nc;tirar();if(E.nc!==n+1)throw Error('pesca')}) ;await foto('7-vela')
  await run(async()=>{await isla(84.8,53.4);await ir(84.8,53.4,1.7);await hacer('Hablar');for(const i of COSAS.keys())if(COSAS[i].isla==='faro'&&E.nm<5)await coger(i);await ir(83.4,51.9,1.5);L.push('faro nm '+E.nm+' cap '+E.cap);await hacer('Encender');L.push('cap '+E.cap)});await foto('8-faro')
  await run(async()=>{const s=reloj;await ir(E.bx,E.bz,2);subir();for(let i=0;i<80;i++)paso_();L.push('caza a '+Math.hypot(caza.x-E.bx,caza.z-E.bz).toFixed(1))});await foto('9-huida')
  await run(async()=>{await ir(NIEBLA.x,NIEBLA.z,3);for(let i=0;i<400&&E.cap<8;i++)paso_(4);await hablar();L.push('FIN cap '+E.cap+' día '+E.dia+' minutos '+(reloj/60).toFixed(1)+' barco '+E.casco.toFixed(0)+' vida '+E.vida.toFixed(0))});await foto('10-fin')
  console.log((await p.evaluate(()=>L)).join('\n'));assert.equal(await p.evaluate(()=>E.cap),8)
  // 4. Guardar y volver; una partida estropeada no rompe el juego
  await p.reload();assert.equal(await p.evaluate(()=>E.cap),8);await p.evaluate(()=>{window.onpagehide=null;const g=localStorage.setItem.bind(localStorage);g('manada-1','{"cap":"x"}');Storage.prototype.setItem=()=>{}});await p.reload();assert.equal(await p.evaluate(()=>E.cap),0)
  assert.deepEqual(err,[]);console.log('Todo bien');await b.close()
})().catch(e=>{console.error('FALLO',e.message);process.exit(1)})
