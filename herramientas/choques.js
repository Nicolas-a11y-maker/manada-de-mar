// Mira la forma real de cada casa, caja, palmera y roca, y guarda en juego/choques.js por dónde no se puede pasar.
// Correr cada vez que cambie algo quieto del mundo: node herramientas/choques.js ; con «revisa» no escribe: comprueba que esté al día y que no haya espacio invisible
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),J=path.join(__dirname,'../juego'),revisa=process.argv[2]==='revisa'
;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>{console.error(e.stack||e.message||e);process.exitCode=1})
await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto('file://'+J+'/index.html')
const r=await p.evaluate(()=>{for(const z of ZONAS)while(!z.ya)armarZona(z);const C=.1,mov=new Set([barca,caza.o,yo,capitan,lobezno,...Object.values(gente),...HIELOS.map(h=>h.o),...COSAS.filter(c=>c.t==='madera'||c.t==='fruta').map(c=>c.o)])
  const zonas=[[-68,-42,20,46],...ISLAS.map(I=>[min(...I.c.map(c=>c[0]-c[2]))-1,min(...I.c.map(c=>c[1]-c[2]))-1,max(...I.c.map(c=>c[0]+c[2]))+1,max(...I.c.map(c=>c[1]+c[2]))+1])].map(([x,z,u,v])=>{x=Math.round(x);z=Math.round(z);return{x,z,n:Math.ceil((u-x)/C),m:Math.ceil((v-z)/C)}});for(const q of zonas){q.b=new Uint8Array(q.n*q.m);q.y=new Float32Array(q.n*q.m)}
  const pon=(x,z,y)=>{for(const q of zonas){const i=floor((x-q.x)/C),j=floor((z-q.z)/C);if(i>=0&&j>=0&&i<q.n&&j<q.m){const k=j*q.n+i;q.b[k]=1;q.y[k]=max(q.y[k],y)}}}
  scene.updateMatrixWorld(true);const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),n=new T.Vector3()
  const ver=o=>{if(mov.has(o)||!o.visible||o.userData.vivo||o.userData.mk&&!o.position.x&&!o.position.z)return // lo que se mueve y todavía espera en el origen no estorba
   ;if(o.isMesh&&!o.isSkinnedMesh&&[solid,glow,vidrio].includes(o.material)&&o.geometry.attributes.normal){const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,I=g.index,k=I?I.count:P.count,v=i=>I?I.getX(i):i
      for(let t=0;t<k;t+=3){const a=v(t),b=v(t+1),c=v(t+2),l=n.fromBufferAttribute(N,a).length();if(l>1.02)continue // telas, banderas, matas y hojas: se atraviesan
        const y0=SUELO+.3,y1=SUELO+1.12;A.fromBufferAttribute(P,a).applyMatrix4(o.matrixWorld);B.fromBufferAttribute(P,b).applyMatrix4(o.matrixWorld);D.fromBufferAttribute(P,c).applyMatrix4(o.matrixWorld)
        if(max(A.y,B.y,D.y)<y0||min(A.y,B.y,D.y)>y1)continue;const L=max(A.distanceTo(B),B.distanceTo(D),D.distanceTo(A)),s=max(1,Math.ceil(L/.06));for(let i=0;i<=s;i++)for(let j=0;j<=s-i;j++){const u=i/s,w=j/s,e=1-u-w,y=A.y*e+B.y*u+D.y*w;if(y>=y0&&y<=y1)pon(A.x*e+B.x*u+D.x*w,A.z*e+B.z*u+D.z*w,y)}}}
    for(const h of o.children)ver(h)};for(const o of scene.children)ver(o)
  // Una flor o una hoja alta de pasto no detiene a nadie: las motas sueltas y bajitas se borran
  for(const {n,m,b,y} of zonas){const v=new Uint8Array(n*m);for(let k=0;k<n*m;k++)if(b[k]&&!v[k]){const p=[k];v[k]=1;let t=0;for(let q=0;q<p.length;q++){const e=p[q],i=e%n,j=e/n|0;t=max(t,y[e]);for(let a=-1;a<2;a++)for(let d=-1;d<2;d++){const w=(j+d)*n+i+a;if(i+a>=0&&i+a<n&&j+d>=0&&j+d<m&&b[w]&&!v[w]){v[w]=1;p.push(w)}}}if(p.length<9&&t<SUELO+.8)for(const e of p)b[e]=0}}
  // Lo hueco por dentro también es sólido: se llena desde afuera, y lo que queda sin tocar es interior
  return zonas.map(({x,z,n,m,b})=>{const lib=new Uint8Array(n*m),junto=(i,j,r,v)=>{for(let a=max(0,i-r);a<=min(n-1,i+r);a++)for(let e=max(0,j-r);e<=min(m-1,j+r);e++)if(v[e*n+a])return true;return false},pila=[];for(let i=0;i<n;i++)pila.push([i,0],[i,m-1]);for(let j=0;j<m;j++)pila.push([0,j],[n-1,j])
    while(pila.length){const [i,j]=pila.pop();if(i<0||j<0||i>=n||j>=m||lib[j*n+i]||junto(i,j,1,b))continue;lib[j*n+i]=1;pila.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}
    let s='',u=0,k=0;for(let j=0;j<m;j++)for(let i=0;i<n;i++){if(b[j*n+i]||!junto(i,j,2,lib))u|=1<<k;if(++k===8){s+=String.fromCharCode(u);u=k=0}}return[x,z,n,m,btoa(s+String.fromCharCode(u))]})})
if(process.exitCode){await b.close();return}
const F=J+'/choques.js',t='// Lo escribe herramientas/choques.js. No editar a mano\nconst CHOQUES='+JSON.stringify(r)+'\n'
if(!revisa){fs.writeFileSync(F,t);console.log(r.length+' zonas, '+(t.length/1024|0)+' KB')}
else{if(fs.readFileSync(F,'utf8')!==t){console.log('FALLO: el mundo cambió. Corre: node herramientas/choques.js');process.exitCode=1}
  // Se recorre todo lo que se puede pisar: al chocar con algo, ¿cuánto falta para tocarlo de verdad?
  const o=await p.evaluate(r=>{const C=.1,mal=[],L=[],P=.1;for(const [X,Z,n,m,s] of r){const d=atob(s),hay=(x,z)=>{const i=floor((x-X)/C),j=floor((z-Z)/C);if(i<0||j<0||i>=n||j>=m)return 0;const k=j*n+i;return d.charCodeAt(k>>3)>>(k&7)&1},cerca=(x,z)=>{let q=9;for(let a=-14;a<=14;a++)for(let b=-14;b<=14;b++)if(hay(x+a*C,z+b*C))q=min(q,hypot((floor((x+a*C-X)/C)+.5)*C+X-x,(floor((z+b*C-Z)/C)+.5)*C+Z-z));return q}
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){const x=X+(i+.5)*P,z=Z+(j+.5)*P;if(!pisable(x,z))continue;if([[P,0],[-P,0],[0,P],[0,-P]].every(([a,b])=>pisable(x+a,z+b)||agua(x+a,z+b)>-.6||LAVA.some(q=>hypot(q[0]-x,q[1]-z)<1)))continue;const q=cerca(x,z);L.push(q);if(q>.5||q<.1)mal.push([x,z,q])}}
    const g={};for(const [x,z,q] of mal){const k=(q<.1?'atraviesa ':'espacio invisible ')+round(x/2)*2+','+round(z/2)*2;(g[k]||=[]).push(q)}return{bordes:L.length,medio:L.reduce((a,b)=>a+b,0)/L.length,peor:max(...L.map(q=>q>8?1.5:q)),mal:mal.length,donde:Object.entries(g).sort((a,b)=>b[1].length-a[1].length).slice(0,25).map(([k,l])=>k+' ×'+l.length)}},r)
  console.log(JSON.stringify(o,null,1));if(o.mal>o.bordes*.01){console.log('FALLO');process.exitCode=1}else if(!process.exitCode)console.log('Todo bien')}
await b.close()})()
