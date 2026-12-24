'use strict'
// Piezas de la maqueta: personas, animales, barcos, casas, palmeras. Todo se dibuja con formas simples, sin archivos externos.
const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,{sin,cos,floor,abs,max,min,hypot,atan2,round}=Math
const rnd=n=>{const v=sin(n*127.1+3.7)*43758.5;return v-floor(v)},clamp=(v,a,b)=>max(a,min(b,v)),wrap=(v,m)=>((v+m/2)%m+m)%m-m/2,suave=k=>{k=clamp(k,0,1);return k*k*(3-2*k)}
// ---------- Material: veta, sombra de nubes y borde de luz. NIVEL (0 a 3) decide cuánto se calcula
// El azar de las texturas. Con WebGL 2 sale de un cubo de números ya hecho: un vistazo a memoria en vez de 8 cuentas por píxel
const CUBO=!!document.createElement('canvas').getContext('webgl2')&&(()=>{const n=64,d=new Uint8Array(n*n*n),f=v=>v-floor(v);for(let i=0;i<d.length;i++){const x=f((i%n)*.3183+.1)*17,y=f((i/n%n|0)*.3183+.1)*17,z=f((i/n/n|0)*.3183+.1)*17;d[i]=f(x*y*z*(x+y+z))*256}
  const t=new T.DataTexture3D(d,n,n,n);t.format=T.RedFormat;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.needsUpdate=true;return t})()
const RUIDO=CUBO?`precision highp sampler3D;uniform sampler3D uAz;
float ruido(vec3 x){vec3 i=floor(x),f=x-i;return texture(uAz,(i+f*f*(3.-2.*f)+.5)/64.).r;}
`:`float az(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ruido(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(az(i),az(i+vec3(1,0,0)),f.x),mix(az(i+vec3(0,1,0)),az(i+vec3(1,1,0)),f.x),f.y),mix(mix(az(i+vec3(0,0,1)),az(i+vec3(1,0,1)),f.x),mix(az(i+vec3(0,1,1)),az(i+vec3(1,1,1)),f.x),f.y),f.z);}
`
// Las luces de farol ya valen 0 fuera de su alcance o apagadas: ahí no se calculan. La imagen es la misma
{const k='lights_fragment_begin',a='getPointDirectLightIrradiance( pointLight, geometry, directLight );',b='RE_Direct( directLight, geometry, material, reflectedLight );',s=T.ShaderChunk[k],i=s.indexOf(a),j=s.indexOf(b,i)+b.length
 T.ShaderChunk[k]=s.slice(0,i)+'if(pointLight.color.r>0.&&distance(pointLight.position,geometry.position)<pointLight.distance){'+s.slice(i,j)+'}'+s.slice(j)}
// La sombra del sol se lee en 16 puntos para que el borde sea suave. Si las cuatro esquinas y el centro dicen lo mismo, no hay borde y sobran los otros 11
{const k='shadowmap_pars_fragment',c='uv -= f * texelSize;',s=T.ShaderChunk[k];if(s.split(c).length===2)T.ShaderChunk[k]=s.replace(c,c+`
float e4=texture2DCompare(shadowMap,uv+vec2(-dx,-dy),shadowCoord.z)+texture2DCompare(shadowMap,uv+vec2(2.*dx,-dy),shadowCoord.z)+texture2DCompare(shadowMap,uv+vec2(-dx,2.*dy),shadowCoord.z)+texture2DCompare(shadowMap,uv+2.*texelSize,shadowCoord.z)+texture2DCompare(shadowMap,uv,shadowCoord.z);
if(e4<.5)return 0.;if(e4>4.5)return 1.;`)}
const luzU={uT:{value:0},uNu:{value:0},uCi:{value:new T.Color()},uRef:{value:0},uRl:{value:.035},uAz:{value:CUBO},uHaz:{value:new T.Color()}},MATS=[]
function vivo(o){const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:14,specular:'#15151c',...o});m.defines={NIVEL:2};MATS.push(m);m.onBeforeCompile=s=>{Object.assign(s.uniforms,luzU)
  s.vertexShader='uniform float uT;varying vec3 vL,vM;\nfloat position_onda(vec2 p){return sin(uT*6.+p.x*5.+p.y*5.)+sin(uT*3.7+p.x*2.3)*.5;}\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vL=position;float vi=length(normal);if(vi>1.02){vec2 vm=(modelMatrix*vec4(position,1.)).xz;float vf=vi>1.06?.085*position_onda(vm):.0;transformed.xz+=vi>1.06?vec2(.3,1.)*vf:vec2(sin(uT*1.7+vm.x*.9+vm.y*.6)+sin(uT*3.1+vm.x*2.7)*.4,cos(uT*1.4+vm.y*1.1))*.035;}').replace('#include <project_vertex>','vM=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
  s.fragmentShader='uniform float uT,uNu,uRef,uRl;uniform vec3 uCi,uHaz;varying vec3 vL,vM;\n'+RUIDO+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
#if NIVEL>0
  float rl=0.;if(uRef<.5){ // en el reflejo del agua la veta no se distingue
  float ve=ruido(vL*vec3(3.1,7.,3.1));
#if NIVEL>1
  ve=ve*.6+ruido(vL*vec3(11.,19.,11.))*.4;rl=ve;diffuseColor.rgb*=1.-uNu*.2*smoothstep(.5,.72,ruido(vec3(vM.x*.07+uT*.05,3.,vM.z*.07)));
#endif
  diffuseColor.rgb*=.87+.26*ve;}
#endif`).replace('#include <normal_fragment_maps>',CUBO?`
#if NIVEL>1
  // Relieve suave: la misma veta levanta un poco la superficie, para que nada parezca plástico liso
  {vec3 X=dFdx(vViewPosition),Y=dFdy(vViewPosition),R1=cross(Y,normal),R2=cross(normal,X);float dt=dot(X,R1);vec3 G=sign(dt)*(dFdx(rl)*R1+dFdy(rl)*R2)*uRl;normal=normalize(abs(dt)*normal-G);}
#endif`:'').replace('#include <envmap_fragment>',`
#if NIVEL>0
  float bo=1.-clamp(normal.z,0.,1.);outgoingLight+=uCi*diffuseColor.rgb*bo*bo*bo*.55;
#endif
  if(!isOrthographic&&uHaz.r>0.)outgoingLight=mix(outgoingLight,uHaz,smoothstep(16.,120.,length(vViewPosition))*.72); // el aire azulea lo lejano`)};return m}
const solid=vivo(),solidH=vivo({skinning:true}),glow=new T.MeshBasicMaterial({vertexColors:true}),glowH=new T.MeshBasicMaterial({vertexColors:true,skinning:true}),vidrio=new T.MeshBasicMaterial({vertexColors:true})
const cache={},pr=(k,f)=>cache[k]||(cache[k]=f().toNonIndexed())
const BX=()=>pr('b',()=>new T.BoxGeometry(1,1,1)),CY=(a=1,b=1,n=10)=>{const g=pr(`c${a}_${b}_${n}`,()=>a?new T.CylinderGeometry(a,b,1,n<5?6:n<12?n+3:n):torno([[b,-.5],[b*.64,-.06],[b*.3,.32],[b*.1,.46],[0,.5]],max(8,n)));g.cy=[a,b,n];return g},SP=(n=12)=>pr('s'+n,()=>new T.SphereGeometry(1,n<7?8:n+4,n<7?6:n*.7+1|0)),IC=()=>rocaG(2)
const torno=(p,n)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n)
// Un tronco o un barril con el canto redondeado
const cilB=(g,sx,sy)=>{const [a,b,n]=g.cy,r=min(.045,min(sx,sy)*.24),u=(r/sx).toFixed(2)*1,v=(r/sy).toFixed(2)*1;return pr(`cb${a}_${b}_${n}_${u}_${v}`,()=>sinArea(torno([[0,-.5],[b-u,-.5],[b-u,-.5],[b,-.5+v],[a,.5-v],[a-u,.5],[a-u,.5],[0,.5]],max(12,n))))}
const sinArea=g0=>{const g=g0.toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,P=[],N=[],A=new T.Vector3,B=new T.Vector3,C=new T.Vector3;for(let i=0;i<p.count;i+=3){A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1).sub(A);C.fromBufferAttribute(p,i+2).sub(A);if(B.cross(C).length()>1e-7)for(let j=i;j<i+3;j++){P.push(p.getX(j),p.getY(j),p.getZ(j));N.push(n.getX(j),n.getY(j),n.getZ(j))}}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.toNonIndexed=()=>o;return o}
// Una hoja de pasto: fina, y doblada por la punta
const brizna=()=>pr('br',()=>{const t=[],E=k=>[[.62*k*k,k-.5,-.8*(1-k)*(.5+k)],[.62*k*k,k-.5,.8*(1-k)*(.5+k)]];for(let i=0;i<3;i++){const [a,b]=E(i/3),[c,d]=E((i+1)/3);t.push(...a,...b,...d);if(i<2)t.push(...a,...d,...c)}const g=mallaT(t),n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,.2,.9,.2);g.hoja=1;g.toNonIndexed=()=>g;return g})
// Una caja con los bordes gastados: casi nada en la vida real tiene filo
const cajas3={};function cajaB(w,h,d){const m=min(w,h,d),r=min(.045,m*.3),K=w.toFixed(2)+'_'+h.toFixed(2)+'_'+d.toFixed(2);return cajas3[K]||=(()=>{const S=[w,h,d],P=[],N=[],q=[.5-r/w,.5-r/h,.5-r/d]
  const V=(s,e)=>s.map((v,i)=>v*(i===e?.5:q[i])),cara=(l,n)=>{const [a,b,c]=l.map(v=>v[0]),u=[0,1,2].map(i=>(b[i]-a[i])*S[i]),v=[0,1,2].map(i=>(c[i]-a[i])*S[i]),k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(k[0]*n[0]+k[1]*n[1]+k[2]*n[2]<0)l=[l[0],l[2],l[1]];for(const [p,e] of l){P.push(...p);const t=[0,0,0];t[e[0]]=e[1]*S[e[0]];N.push(...t)}}
  for(let e=0;e<3;e++)for(const s of[-1,1]){const a=(e+1)%3,b=(e+2)%3,p=(u,v)=>{const t=[0,0,0];t[e]=s;t[a]=u;t[b]=v;return[V(t,e),[e,s]]},n=[0,0,0];n[e]=s;cara([p(-1,-1),p(1,-1),p(1,1)],n);cara([p(-1,-1),p(1,1),p(-1,1)],n)
    for(const u of[-1,1]){const p2=(v,E)=>{const t=[0,0,0];t[e]=s;t[a]=u;t[b]=v;return[V(t,E),[E,E===e?s:u]]},n=[0,0,0];n[e]=s;n[a]=u;cara([p2(-1,e),p2(1,e),p2(1,a)],n);cara([p2(-1,e),p2(1,a),p2(-1,a)],n)}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const t=[x,y,z];cara([0,1,2].map(e=>[V(t,e),[e,t[e]]]),t)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g})()}
// Una pieza grande no es una tabla perfecta: cantos redondos de verdad y caras con un poco de panza
function cajaC(w,h,d){const K='C'+w.toFixed(2)+'_'+h.toFixed(2)+'_'+d.toFixed(2);return cajas3[K]||=(()=>{const S=[w,h,d],m=min(w,h,d),r=min(.1,m*.2),t=[],R=S.map(s=>{const o=[-s/2,-s/2+r],n=clamp(round((s-2*r)/.95),1,3);for(let i=1;i<=n;i++)o.push(-s/2+r+(s-2*r)*i/n);return[...o,s/2]})
  const P=p=>{const q=p.map((v,i)=>clamp(v,-S[i]/2+r,S[i]/2-r)),n=p.map((v,i)=>v-q[i]),l=hypot(...n)||1,k=r+(sin(p[0]*3.1+p[1]*2.3+w*7)+sin(p[2]*3.7-p[1]*2.9+d*5)+sin(p[0]*2.1-p[2]*2.6+h*3))*min(.011,m*.02)-.012;return q.map((v,i)=>(v+n[i]/l*k)/S[i])}
  for(let e=0;e<3;e++)for(const s of[-1,1]){const a=(e+1)%3,b=(e+2)%3,V=(i,j)=>{const p=[0,0,0];p[e]=s*S[e]/2;p[a]=R[a][i];p[b]=R[b][j];return P(p)};for(let i=0;i<R[a].length-1;i++)for(let j=0;j<R[b].length-1;j++){const A=V(i,j),B=V(i+1,j),C=V(i+1,j+1),E=V(i,j+1);s>0?t.push(...A,...B,...C,...A,...C,...E):t.push(...A,...C,...B,...A,...E,...C)}}
  // Las normales se calculan a tamaño real y se guardan para la caja de lado 1
  const real_=mallaT(t.map((v,i)=>v*S[i%3])),g=suaviza(real_),n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<p.count;i++){p.setXYZ(i,t[i*3],t[i*3+1],t[i*3+2]);n.setXYZ(i,n.getX(i)*w,n.getY(i)*h,n.getZ(i)*d)}return g})()}
// Lo que se construye en tierra queda un poco torcido, como hecho a mano. Abajo no se mueve: por donde se camina es igual
const tuerce=(v,y0)=>{const k=suave((v.y-y0-.1)/1.1),{x,y,z}=v;v.x+=k*(.05*sin(y*1.6+z*1.3+x*.5)+.028*sin(z*2.7+y*2.3));v.z+=k*(.05*sin(y*1.4+x*1.2-z*.6)+.028*sin(x*2.5-y*2.1));v.y+=k*.035*sin(x*1.9+z*1.6);return v}
// Las puntas repetidas se guardan una sola vez: misma forma, menos trabajo para la tarjeta gráfica
function compartir(q){const [P,N,C,H]=q,n=H.length,ix=new (n>65535?Uint32Array:Uint16Array)(n),m=(2<<Math.log2(n*2))-1,t=new Int32Array(m+1),f=new Float32Array(9),b=new Int32Array(f.buffer);let u=0
  for(let i=0;i<n;i++){const j=i*3;for(let e=0;e<3;e++){f[e]=P[j+e];f[e+3]=N[j+e];f[e+6]=C[j+e]}let h=H[i];for(let e=0;e<9;e++)h=Math.imul(h^b[e],16777619)^h>>>15;h&=m
    for(;;h=h+1&m){const v=t[h]-1,w=v*3;if(v<0){t[h]=++u;const w=(u-1)*3;for(let e=0;e<3;e++){P[w+e]=P[j+e];N[w+e]=N[j+e];C[w+e]=C[j+e]}H[u-1]=H[i];ix[i]=u-1;break}
      if(H[v]===H[i]&&abs(P[w]-P[j])+abs(P[w+1]-P[j+1])+abs(P[w+2]-P[j+2])+abs(N[w]-N[j])+abs(N[w+1]-N[j+1])+abs(N[w+2]-N[j+2])+abs(C[w]-C[j])+abs(C[w+1]-C[j+1])+abs(C[w+2]-C[j+2])<1e-5){ix[i]=v;break}}}
  for(const A of[P,N,C])A.length=u*3;H.length=u;return new T.BufferAttribute(ix,1)}
// Junta piezas en una malla. Lo que brilla y las ventanas van aparte. Con huesos, la malla se puede doblar.
class Build{
  constructor(base=0){this.q=[0,1,2].map(()=>[[],[],[],[]]);this.o=new T.Object3D();this.x=this.y=this.z=this.r=0;this.s=1;this.h=0;this.base=base;this.liso=0}
  at(x=0,y=0,z=0,r=0,s=1){Object.assign(this,{x,y,z,r,s});return this}
  en(x,z){const c=cos(this.r)*this.s,s=sin(this.r)*this.s;return[this.x+x*c+z*s,this.z-x*s+z*c]} // un punto suyo, en el mundo
  add(g,col,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,lit=0){
    if(lit===1&&g.cy?.[0]===0)g=LLAMA()
    if(g===BX()&&lit!==2){const m=min(sx,sy,sz),M=max(sx,sy,sz);if(m>.26&&M>.5&&M<5)g=cajaC(sx,sy,sz);else if(m>.07&&M>.3)g=cajaB(sx,sy,sz)}else if(g.cy&&g.cy[0]&&!lit&&min(sx,sz)>.1&&sy>.08)g=cilB(g,min(sx,sz),sy)
    const o=this.o;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();const m=o.matrix.clone();o.position.set(this.x,this.y,this.z);o.rotation.set(0,this.r,0);o.scale.setScalar(this.s);o.updateMatrix();m.premultiply(o.matrix)
    const nm=new T.Matrix3().getNormalMatrix(m),vto=g===cache.bandera?1.08:g.hoja?1.04:1,v=new T.Vector3,a=g.attributes.position,n=g.attributes.normal,gc=g.attributes.color,c=new T.Color(col),q=this.q[+lit]
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);if(this.base===SUELO)tuerce(v,SUELO);q[0].push(v.x,v.y,v.z);const y=v.y;v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();q[1].push(v.x*vto,v.y*vto,v.z*vto)
      // Sombra de contacto: oscurece lo que está cerca del suelo y lo que mira hacia abajo
      const k=lit||this.liso?1:(.64+.36*suave((y-this.base)/1.15))*(v.y<-.4?.72:1);if(gc)q[2].push(gc.getX(i)*c.r*k,gc.getY(i)*c.g*k,gc.getZ(i)*c.b*k);else q[2].push(c.r*k,c.g*k,c.b*k);q[3].push(this.h)
      // Lo que apoya en el suelo no se ve por debajo: fuera
      if(i%3===2&&this.base===SUELO&&v.y<-.9&&abs(y-SUELO)<.08&&[2,5,8].every(e=>abs(q[0][q[0].length-e]-SUELO)<.08)){q[0].length-=9;q[1].length-=9;q[2].length-=9;q[3].length-=3}}return this}
  box(c,x,y,z,w,h,d,ry=0,rz=0,lit){return this.add(BX(),c,x,y+h/2,z,w,h,d,0,ry,rz,lit)}
  lit(c,x,y,z,w,h=w,d=w){const g=max(w,h,d)<2.2*min(w,h,d);if(g&&h<.46&&w<.41){const li=this.liso;this.liso=1;for(let i=0;i<4;i++)this.add(CY(1,1,5),'#3a3038',x+cos(i*PI/2+.78)*w*.5,y,z+sin(i*PI/2+.78)*w*.5,.016,h*1.15,.016);this.add(CY(1,1,10),'#3a3038',x,y-h*.58,z,w*.58,.03,w*.58).add(CY(.3,1,10),'#3a3038',x,y+h*.66,z,w*.62,h*.24,w*.62);this.liso=li}return g?this.add(SP(12),c,x,y,z,w*.42,h*.52,w*.42,0,0,0,1):this.add(BX(),c,x,y,z,w,h,d,0,0,0,1)}
  // Un lugar grande se parte en cuadros: la tarjeta gráfica solo dibuja los que se ven
  trozos(p){const G=new T.Group(),K=12;this.q.forEach((q,i)=>{const m=new Map();for(let t=0;t<q[3].length;t+=3){const a=t*3,k=floor((q[0][a]+q[0][a+3]+q[0][a+6])/3/K)*999+floor((q[0][a+2]+q[0][a+5]+q[0][a+8])/3/K);let s=m.get(k);if(!s)m.set(k,s=[[],[],[],[]]);for(let j=0;j<3;j++)for(let e=a;e<a+9;e++)s[j].push(q[j][e]);s[3].push(0,0,0)}
    for(const s of m.values()){const b=new Build();b.trozo=1;b.q[i]=s;const g=b.done();for(const o of [...g.children]){o.updateMatrix();o.matrixAutoUpdate=false;G.add(o)}}});p?.add(G);return G}
  // Piel esculpida (figuras.js): va en la misma malla, con el peso de sus huesos
  piel(m,col){(this.pieles||=[]).push([m,col,[this.x,this.y,this.z,this.r,this.s]]);return this}
  sumarPieles(q,ix,w,I){const [P,N,C]=q,c=new T.Color();for(const [m,col,[x,y,z,r,s]] of this.pieles){const n0=P.length/3,co=cos(r),si=sin(r);c.set(col);for(let i=0;i<m.K.length;i++){const a=m.P[i*3]*s,e=m.P[i*3+1]*s+y,d=m.P[i*3+2]*s,u=m.N[i*3],v=m.N[i*3+2],k=(.64+.36*suave((e-this.base)/1.15))*(m.N[i*3+1]<-.4?.8:1)*m.K[i];P.push(a*co+d*si+x,e,-a*si+d*co+z);N.push(u*co+v*si,m.N[i*3+1],-u*si+v*co);C.push(c.r*k,c.g*k,c.b*k)}
    for(const i of m.I)I.push(i+n0);if(ix){for(const j of m.J)ix.push(j);for(const j of m.W)w.push(j)}}}
  done(p,H,k=1){if(!H&&!this.pieles&&!this.trozo&&this.q[0][3].length>4e4)return this.trozos(p);const G=new T.Group();let sk=null;if(H){const hs=H.map(()=>new T.Bone());H.forEach(([pa,x,y,z],i)=>{const q=pa<0?[0,0,0,0]:H[pa];hs[i].position.set((x-q[1])*k,(y-q[2])*k,(z-q[3])*k);hs[i].y0=hs[i].position.y;if(pa>=0)hs[pa].add(hs[i])});G.add(hs[0]);G.updateMatrixWorld(true);sk=new T.Skeleton(hs);G.h=hs}
    this.q.forEach((q,i)=>{const pi=!i&&this.pieles;if(!q[0].length&&!pi)return;const g=new T.BufferGeometry(),I=compartir(q),n=q[3].length,ix=[],w=[];if(H)for(let j=0;j<n;j++){ix.push(q[3][j],0,0,0);w.push(1,0,0,0)}if(pi){const l=[...I.array];this.sumarPieles(q,H&&ix,w,l);g.setIndex(l)}else g.setIndex(I);['position','normal','color'].forEach((n,j)=>g.setAttribute(n,new T.Float32BufferAttribute(q[j],3)));let o
      if(H){g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ix,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));o=new T.SkinnedMesh(g,i?glowH:solidH);o.bind(sk,new T.Matrix4());g.computeBoundingSphere();g.boundingSphere.radius*=1.7}else o=new T.Mesh(g,[solid,glow,vidrio][i])
      o.castShadow=o.receiveShadow=!i;if(!i)o.layers.enable(H?2:1);/* capas 1 y 2: lo que se refleja en el agua */G.add(o)});p?.add(G);return G}
}
// ---------- Personas. Huesos: [padre,x,y,z]. 0 cadera 1 torso 2 cabeza 3-4 brazos 5-6 antebrazos 7-8 muslos 9-10 piernas 11 capa 12 boca 13 ojos 14 punta de la capa
const HUESOS=[[-1,0,.6,0],[0,0,.64,0],[1,0,1.3,0],[1,-.29,1.2,0],[1,.29,1.2,0],[3,-.36,.92,0],[4,.36,.92,0],[0,-.13,.6,0],[0,.13,.6,0],[7,-.13,.32,0],[8,.13,.32,0],[1,0,1.24,-.14],[2,0,1.416,.17],[2,0,1.541,.17],[11,0,.84,-.24]]
const WD='#8a4b2f',WL='#c07a45',WK='#4b2a22',D='#1c2238',CR='#fdf0d5',SK=['#c98463','#f3c39a','#7d4b35','#e0a77c']
const tono2=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString()
// Gestos con los brazos: [hombro izq. adelante, afuera, codo; hombro der. adelante, afuera, codo; ladea la cabeza, gira el torso]. Al hablar y al esperar
const GESTOS=[[-.5,-.34,-1.05,-.5,.34,-1.05,0,0],[-.1,-.12,-.55,-.88,.24,-1.2,.05,.1],[-.12,-.12,-.6,-.62,-.3,-1.75,.07,-.05],[-.3,-.5,-1.5,-.3,.5,-1.5,-.12,0],[-.74,-.04,-1.45,-.6,.3,-1,0,-.12],[-.1,-.12,-.55,-1.2,.4,-.5,0,.16]],REPOSOS=[[0,-.09,-.32,0,.09,-.32,0,0],[.02,-.1,-.4,-.05,.1,-.3,.06,.12],[-.34,.1,-1.15,-.34,-.1,-1.15,0,0],[0,-.09,-.32,-2.15,.4,-1.75,.13,0],[-.45,-.1,-1.5,0,.1,-.35,-.07,-.12],[0,-.09,-.32,0,.09,-.32,-.05,-.14]]
// Cada quien cambia de gesto a su ritmo, unas veces con una mano y otras con la otra, y pasa de uno a otro sin saltos
function gesto(g,t,dt,habla){const n=floor(t/(habla?1.35+g.id0%5*.17:4.2+g.id0%4*.6)),l=habla?GESTOS:REPOSOS,e=l[floor(rnd(n*3+g.id0*7)*l.length)],m=rnd(n+g.id0*5)>.5?[e[3],-e[4],e[5],e[0],-e[1],e[2],-e[6],-e[7]]:e,a=g.ge||=[...REPOSOS[0]],k=min(1,dt*(habla?6.5:3));m.forEach((v,i)=>a[i]+=(v-a[i])*k);return a}
// Mueve a una persona. v: velocidad en unidades por segundo. pose: qué hace con los brazos
let callan=false // quien habla ya terminó su frase: la boca se queda quieta
function andar(g,v,dt,pose){const h=g.h,t=luzU.uT.value+g.id0*1.7,o=g.v+=(min(1,v/3.4)-g.v)*min(1,dt*10);g.f+=dt*(v?3+v*3.1:0);const s=sin(g.f),c=cos(g.f),q=o*.85;const R=(i,x,y=0,z=0)=>h[i].rotation.set(x,y,z)
  R(7,-s*q-.04);R(8,s*q-.04);R(9,o*(.2+1.05*max(0,c)));R(10,o*(.2+1.05*max(0,-c)));h[0].position.y=h[0].y0+abs(c)*.055*o;R(0,.03*o,s*.1*o,0)
  R(1,.17*o+sin(t*1.9)*.012,-s*.2*o,0);h[1].scale.y=1+sin(t*1.9)*.012*(1-o);R(2,-.1*o+sin(t*.7)*.05*(1-o),s*.1*o+sin(t*.43)*.32*(1-o));R(3,s*q*.95,0,-.07-.05*o);R(4,-s*q*.95,0,.07+.05*o);R(5,-.3-.5*o-.5*o*max(0,-s));R(6,-.3-.5*o-.5*o*max(0,s));h[0].position.x=0
  // De pie nadie es una estatua: cambia el peso de una pierna a la otra, da un pasito al lado y mueve las manos
  if(o<.6&&(!pose||pose==='habla'||pose==='saluda')){const k=1-o/.6,habla=pose==='habla',a=gesto(g,t,dt,habla),e=(rnd(floor(t/(habla?2.3:3.7)+g.id0*.37))-.5)*.3,d=e-(g.la||0);g.la=(g.la||0)+clamp(d,-dt*.42,dt*.42);const p=min(1,abs(d)*14)*k,y=sin(t*10),w=sin(t*.8+g.id0)*.05*k,b=habla&&!callan?1:.12;h[0].position.x=(g.la+w*.5)*h[0].y0/.6*k
    R(0,0,s*.1*o,w);R(7,-s*q-.04-.3*p*max(0,y),0,-w);R(8,s*q-.04-.3*p*max(0,-y),0,-w);R(9,o*(.2+1.05*max(0,c))+.65*p*max(0,y));R(10,o*(.2+1.05*max(0,-c))+.65*p*max(0,-y));R(1,.17*o+(habla?.05+sin(t*2.3)*.03:sin(t*1.9)*.012)*k,-s*.2*o+(a[7]+sin(t*.9)*.05)*k,-w*1.3)
    R(2,-.1*o+sin(t*.7)*.05+sin(t*4.7)*.06*b,s*.1*o-a[7]*.7*k+sin(t*.43)*(habla?.1:.32)*k,(a[6]+w)*k);for(const l of[0,1]){const q0=(l?-1:1)*s*q*.95,i=l*3,mu=a[i+2]<-.7?b:.12;R(3+l,q0*(1-k)+(a[i]+sin(t*4.1+l*1.3)*.15*mu)*k,0,(l?.07:-.07)*(1-k)+(a[i+1]+(l?1:-1)*sin(t*2.7+l)*.1*mu)*k);R(5+l,(-.3-.5*o)*(1-k)+(a[i+2]+sin(t*5.3+l*2)*.22*mu)*k)}}

  if(pose==='remo'){const r=g.fase||0,k=g.rema||0,u=sin(r)*k;R(1,.1+u*.24);R(2,-.06-u*.14,sin(t*.43)*.2*(1-k));for(const l of[0,1]){R(7+l,-1.42,l?.12:-.12);R(9+l,.95+u*.12)}} // sentado: el cuerpo va y viene con el remo
  if(pose==='timon'){R(3,-1.0+sin(t)*.06,0,.1);R(4,-1.0-sin(t)*.06,0,-.1);R(5,-.4);R(6,-.4)}
  if(pose==='saluda'){R(4,-.2,0,2.55+sin(t*8)*.3);R(6,0,0,sin(t*8)*.35)}
  if(pose==='pesca'){R(1,-.08);R(3,-1.15,0,.35);R(4,-1.25+sin(t*2)*.05,0,-.1);R(5,-.5);R(6,-.35)}
  if(pose==='tira'){R(1,-.4);R(3,-2.1,0,.3);R(4,-2.3,0,-.1);R(5,-.5);R(6,-.4)}
  if(pose==='antorcha'){R(3,-1.0+s*.1*o,0,-.15);R(5,-1.0);R(4,-.15);R(6,-.2)}
  if(pose==='rodilla'){R(1,.16);R(3,-1.25+sin(t*1.7)*.06,.25,.1);R(4,-1.25-sin(t*2.1)*.06,-.25,-.1);R(5,-.3);R(6,-.3);R(7,.05);R(9,1.45);R(8,-.05);R(10,1.5);R(2,.12+sin(t*4.7)*.03,sin(t*.8)*.08)}
  // La capa es tela: cuelga derecha aunque el cuerpo se incline, el viento de correr la levanta, y al girar se queda atrás. Sentado, la punta descansa en el suelo
  {const n=min(1,dt*7),gi=dt?clamp(wrap(g.rotation.y-(g.gy??g.rotation.y),PI*2)/dt,-6,6):0;g.gy=g.rotation.y;const a=max(.05,.07-h[1].rotation.x)+.3*o+sin(t*2.3)*.02;g.c1=(g.c1??a)+(a-(g.c1??a))*n;const b=pose==='remo'?.5:pose==='rodilla'?.35:.26*o+(g.c1-a)*.9+sin(t*2.9+g.f)*(.035+.1*o);g.c2=(g.c2??b)+(b-(g.c2??b))*min(1,dt*9);g.c3=(g.c3||0)+(gi*.07-(g.c3||0))*n
   R(11,g.c1,0,g.c3*.5+sin(t*1.4)*.03);R(14,g.c2,0,g.c3+sin(t*2.1+1)*(.03+.05*o))}
  g.baja=(g.baja||0)+((pose==='rodilla'?.21:pose==='remo'?.27:0)-(g.baja||0))*min(1,dt*7);h[0].position.y-=g.baja
  // La boca se abre al hablar; los ojos parpadean cada tanto
  h[12].scale.y=g.dice||pose==='habla'&&!callan?.25+.75*abs(sin(t*9.7)*cos(t*5.9+1)):.2;h[13].scale.y=(t*.9+g.id0)%3.6<.12?.12:1
  // De una pose a otra se pasa en un cuarto de segundo, no de golpe
  if(pose!==g.pose){if(g.pose!==undefined){g.de=h.map(q=>q.ultimo?.clone()||q.quaternion.clone());g.mez=0}g.pose=pose}
  if(g.de){g.mez+=dt*4;if(g.mez<1)h.forEach((q,i)=>q.quaternion.copy(g.de[i].clone().slerp(q.quaternion,suave(g.mez))));else g.de=null}
  for(const q of h)(q.ultimo||=new T.Quaternion).copy(q.quaternion)
}
// Lleva la mano (l: 0 o 1) a un punto del mundo: dobla hombro y codo como un brazo de verdad
const mP=new T.Vector3(),mD=new T.Vector3(),mE=new T.Vector3(),mQ=new T.Quaternion(),B2=[new T.Vector3(-.03,-.29,.02),new T.Vector3(.03,-.29,.02)],medida=g=>g.h[5].position.length()/.2886
function mano(g,l,punto){const h=g.h,H=h[3+l],C=h[5+l],a=C.position.length(),b=B2[l].length()*medida(g);h[1].worldToLocal(mP.copy(punto)).sub(H.position);const d=clamp(mP.length(),.12,a+b-.004);mD.copy(mP).normalize()
  // El codo cae hacia abajo y afuera
  const x=(a*a-b*b+d*d)/(2*d),y=Math.sqrt(max(0,a*a-x*x));mE.set(l?.55:-.55,-1,-.35);mE.addScaledVector(mD,-mE.dot(mD)).normalize().multiplyScalar(y).addScaledVector(mD,x);H.quaternion.setFromUnitVectors(mP.copy(C.position).normalize(),mQ2.copy(mE).normalize())
  mD.multiplyScalar(d).sub(mE).applyQuaternion(mQ.copy(H.quaternion).invert()).normalize();C.quaternion.setFromUnitVectors(mP.copy(B2[l]).normalize(),mD);h[1].updateMatrixWorld(true)}
const mQ2=new T.Vector3(),puntaMano=(g,l,v)=>g.h[5+l].localToWorld(v.copy(B2[l]).multiplyScalar(medida(g)))
// La rueda del timón, con su poste
function rueda(b,x,y,z,r=.34){b.liso=1;b.add(pr('aroT',()=>{const g=new T.TorusGeometry(1,.085,7,26);g.rotateY(PI/2);return g}),WL,x,y,z,r);for(let i=0;i<4;i++)b.add(CY(1,1,6),'#d99a5b',x,y,z,.018,r*2.5,.018,i*PI/4);b.add(SP(8),'#c9a03a',x,y,z,.055);b.liso=0}
// ---------- Animales
const H_AVE=[[-1,0,0,0],[0,.03,.05,.09],[1,.03,.05,.42],[0,.03,.05,-.09],[3,.03,.05,-.42]]
function ave(){const b=new Build();b.liso=1;b.piel(pieza('ave'),'#ffffff');b.add(CY(0,1,8),'#ff9d3c',.41,.06,0,.034,.14,.028,0,0,-PI/2);for(const s of[-1,1])b.add(SP(8),D,.32,.1,s*.06,.018);const g=b.done(scene,H_AVE);g.f=rnd(g.id)*9;return g}
function volar(g,dt){const t=luzU.uT.value,bate=suave(sin(t*.55+g.f)*1.6+.4);g.w=(g.w||0)+dt*(6+5*bate);const a=sin(g.w)*.62*bate+.16,b=sin(g.w-.9)*.55*bate-.14;g.h[1].rotation.x=-a;g.h[2].rotation.x=-b;g.h[3].rotation.x=a;g.h[4].rotation.x=b;g.h[0].position.y=-sin(g.w)*.04*bate}
const PECES=[['#ff8f3f','#ffe1a8','#e4572e'],['#3fa7d6','#d7f2ff','#1f5f9a'],['#ffc857','#fff4cf','#e08a2a'],['#e4576e','#ffd6d6','#a32638']],H_PEZ=[[-1,0,0,0],[0,-.1,0,0],[1,-.32,0,0]]
function pescado(b,c){const [a,p,f]=c;b.add(SP(12),a,.1,.01,0,.3,.17,.1).add(SP(10),p,.1,-.05,0,.265,.12,.092).add(SP(6),'#ffffff',.29,.045,.066,.036).add(SP(6),'#ffffff',.29,.045,-.066,.036).add(SP(6),D,.302,.047,.088,.021).add(SP(6),D,.302,.047,-.088,.021);b.add(SP(8),f,.05,.16,0,.15,.08,.014,0,0,-.25);for(const s of[-1,1])b.add(SP(6),f,.12,-.06,s*.11,.09,.014,.055,s*.5,s*.6,-.3);for(let i=0;i<3;i++)b.add(SP(8),f,.12-i*.1,.03,0,.018,.12-i*.012,.1-i*.01)
  b.h=1;b.add(SP(10),a,-.2,0,0,.17,.1,.062).add(SP(8),p,-.19,-.03,0,.14,.07,.058);b.h=2;b.add(SP(8),f,-.44,.08,0,.15,.045,.014,0,0,-.62).add(SP(8),f,-.44,-.08,0,.15,.045,.014,0,0,.62);b.h=0}
function pez3(c,p=scene){const b=new Build();b.liso=1;pescado(b,c);return b.done(p,H_PEZ)}
const colear=(g,t,k=1)=>{g.h[0].rotation.y=sin(t)*.13*k;g.h[1].rotation.y=sin(t-1)*.42*k;g.h[2].rotation.y=sin(t-1.9)*.65*k}
// Lobezno blanco. Huesos: cuerpo, cabeza, 4 patas, cola
const H_LOBO=[[-1,0,.34,0],[0,.27,.44,0],[0,.2,.3,.1],[0,.2,.3,-.1],[0,-.22,.3,.1],[0,-.22,.3,-.1],[0,-.32,.42,0]]
function lobito(){const b=new Build(),c='#eef3fb';b.piel(pieza('lobito'),c);b.h=1;b.add(SP(8),D,.632,.523,0,.026,.022,.026);for(const s of[-1,1])b.add(SP(8),D,.507,.592,s*.068,.02,.024,.014);b.h=0;const o=b.done(scene,H_LOBO);o.f=0;o.v=0;return o}
function trotar(g,v,dt){const o=g.v+=(min(1,v/3)-g.v)*min(1,dt*8),t=luzU.uT.value;g.f+=dt*(v?6+v*3:0);const s=sin(g.f);[1,-1,-1,1].forEach((k,i)=>g.h[2+i].rotation.z=k*s*.75*o);g.h[0].position.y=g.h[0].y0+abs(cos(g.f))*.05*o;g.h[6].rotation.y=sin(t*(o>.2?11:7))*.5;g.h[1].rotation.z=sin(t*.9)*.1;g.h[1].rotation.y=sin(t*.5)*.4*(1-o)}
// ---------- Barcos
const mallaT=t=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t,3));g.computeVertexNormals();return g}
function hull(L,Wd,H){ // casco: tres tablones de costado, borda y cubierta
  const pts=[],N=22;for(let i=0;i<=N;i++){const u=i/N;pts.push([-L/2+L*u,Wd/2*(u<.5?.82+.18*u*2:cos((u-.5)*PI))])}
  const loop=[...pts,...pts.slice(0,-1).reverse().map(([x,z])=>[x,-z])],sheer=x=>.22*H*(2*x/L)**2+(x>0?.25*H*(2*x/L)**3:0),ring=(s,y,sh)=>loop.map(([x,z])=>[x*s+(s<1?-L*.03:0),y+sheer(x)*(sh||0),z*s])
  const band=(a,b)=>{const t=[];a.forEach((p,i)=>{const j=(i+1)%a.length;t.push(...p,...a[j],...b[i],...a[j],...b[j],...b[i])});return suaviza(mallaT(t))}
  // El costado son tablas montadas una sobre otra, con la panza curva
  const F=[[-.55,.7,0],[-.24,.84,0],[.04,.915,0],[.28,.955,.1],[.5,.98,.45],[.72,.995,.75],[.93,1.005,1]],tabla=i=>{const [y0,s0,h0]=F[i],[y1,s1,h1]=F[i+1];return[band(ring(s0+.022,H*y0,h0),ring(s1+.002,H*(y1+.015),h1)),...(i?[band(ring(s0-.01,H*(y0+.01),h0),ring(s0+.022,H*y0,h0))]:[])]},cap=r=>{const t=[];r.forEach((p,i)=>t.push(-L*.1,r[4][1],0,...p,...r[(i+1)%r.length]));return mallaT(t)}
  const v=ring(.9,H,1),d=ring(.9,H*.72)
  return{tablas:[0,1,2,3,4,5].map(tabla),rim:band(ring(1.035,H*.91,1),ring(1.055,H*1.0,1)),rim2:band(ring(1.055,H*1.0,1),ring(1.02,H*1.05,1)),rim3:band(ring(1.02,H*1.05,1),ring(.9,H*1.04,1)),inn:band(v,d),deck:cap(d),y:H*.72}}
const sail=(w,h,bulge)=>{const g=new T.PlaneGeometry(w,h,10,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h,x=p.getX(i)/w;p.setXYZ(i,bulge*cos(y*PI)*(1-1.6*x*x),p.getY(i)+(y<-.4?.06*h*(1-4*x*x):0),p.getX(i)*(1-.05*cos(y*PI)))}g.computeVertexNormals();return g.toNonIndexed()}
// Una bandera al viento
// Ropa tendida entre dos postes
const telaG=()=>pr('bandera2',()=>{const g=new T.PlaneGeometry(1,1,6,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i);p.setXYZ(i,p.getX(i)*(1-.1*v),p.getY(i),sin(p.getX(i)*9+v*2)*.06*(.4+v))}g.computeVertexNormals();g.hoja=1;return g})
function tendedero(b,x,z,l,r=0){const y=SUELO,li=b.liso;b.liso=1;const c=cos(r),s=sin(r),en=u=>[x+c*u,z-s*u];for(const e of[-1,1]){const [a,d]=en(e*l/2);b.add(CY(.8,1,7),WD,a,y+.85,d,.05,1.7,.05,0,0,e*.04)}for(let i=0;i<6;i++){const u=(i-2.5)/6*l,[a,d]=en(u),k=(i-2.5)/3;b.add(CY(1,1,5),'#d9c39a',a,y+1.45+k*k*.17,d,.012,l/5.7,.012,0,r,PI/2+k*.11)}for(let i=0;i<4;i++){const [a,d]=en((i-1.5)*l/4.6),h=.42+rnd(x+i)*.24;const g=telaG();b.add(g,['#fdf0d5','#d8674a','#6fb3c9','#ffc857','#e8e0d0'][(i+abs(round(x)))%5],a,y+1.43-h/2,d,l/5.6,h,1,0,r)}b.liso=li}
const bandera=()=>pr('bandera',()=>{const g=new T.PlaneGeometry(1,1,10,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.5-p.getX(i);p.setXYZ(i,-k,p.getY(i)*(1-.22*k)+.12*sin(k*5.2)*k,.13*sin(k*7.5)*(.25+k))}g.computeVertexNormals();return g})
const ARR=new T.Vector3(0,1,0),cabo=(b,x,y,z,u,v,w,r=.018,c='#3a2a24')=>{const d=new T.Vector3(u-x,v-y,w-z),l=d.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(ARR,d.normalize()));return b.add(CY(1,1,4),c,(x+u)/2,(y+v)/2,(z+w)/2,r,l,r,e.x,e.y,e.z)}
function ship(b,L,o={}){const Wd=o.w||L*.36,H=o.h||L*.17,q=hull(L,Wd,H),c=o.c||[WK,WD,WL,'#d99a5b'];q.tablas.forEach((l,i)=>l.forEach((g,e)=>b.add(g,e?c[0]:i<3?tono2(c[0],[.86,1,.92][i]):tono2(c[1],[1,.88,1.12][i-3]),0,0,0)));b.add(q.rim3,c[2],0,0,0).add(q.rim,c[2],0,0,0).add(q.rim2,c[2],0,0,0).add(q.inn,c[1],0,0,0).add(q.deck,c[3],0,0,0)
  const y=q.y,masts=o.masts||[0],mh=o.mh||L*.72,sc=o.sail||CR
  for(let i=-3;i<=3;i++)b.box(tono2(c[3],i%2?.8:.9),-L*.07,y+.004,i*Wd*.105,L*(.72-abs(i)*.05),.012,.025)
  if(o.cabin!==0){const cl=L*.2,ch=H*.95,X=-L*.37;b.box(c[1],X,y,0,cl,ch,Wd*.72).box(c[2],X,y+ch,0,cl*1.12,.1,Wd*.82).box(c[0],X,y+ch+.1,0,cl*.95,.05,Wd*.66);for(const s of[-1,1]){b.lit('#ffd27a',X,y+ch*.55,s*Wd*.362,cl*.35,ch*.35,.04).box(c[2],X,y+ch*.32,s*Wd*.365,cl*.45,.05,.06);for(const k of[-1,1])b.box(c[2],X+k*cl*.46,y,s*Wd*.36,.08,ch,.08)}b.lit('#ffd27a',X+cl/2,y+ch*.5,0,.04,ch*.5,Wd*.16)}
  for(const m of masts){const k=m===0||masts.length===1?1:.82,h=mh*k,w=Wd*1.25*k,S=sail(w*.95,h*.52,L*.07);b.add(CY(.7,1,9),WK,m*L,y+h/2,0,L*.014,h,L*.014);b.add(CY(1,1,7),WK,m*L,y+h*.88,0,.06,w,.06,PI/2);b.add(CY(1,1,7),WK,m*L,y+h*.35,0,.06,w,.06,PI/2);b.add(S,sc,m*L+.05,y+h*.6,0);if(o.stripe)for(const s of[-.3,0,.3])b.add(sail(w*.13,h*.52,L*.07*(1-1.6*s*s)),o.stripe,m*L+.07,y+h*.6,s*w)
    for(const s of[-1,1]){cabo(b,m*L,y+h*.9,0,m*L-L*.09,H,s*Wd*.47);cabo(b,m*L,y+h*.9,0,m*L+L*.07,H,s*Wd*.47)}
    if(o.nest!==0&&m===masts[0])b.add(CY(1,.75,10),WD,m*L,y+h*.95,0,L*.045,L*.05,L*.045).add(CY(1,1,10),WL,m*L,y+h*.95+L*.025,0,L*.049,.04,L*.049);b.add(bandera(),o.flag||'#e4572e',m*L,y+h*1.02+.18,0,.74,.4,.8)}
  if(masts.length)cabo(b,L*.6,H*1.55,0,masts[0]*L,y+mh*.85,0);b.add(CY(.6,1,7),WK,L*.53,H*1.4,0,.05,L*.24,.05,0,0,-1.27);if(o.guns)for(let i=0;i<o.guns;i++)for(const s of[-1,1])b.add(CY(.8,1,9),'#2b2f42',-L*.26+i*L*.1,H*.62,s*Wd*.47,.1,.5,.1,PI/2*s).box(c[0],-L*.26+i*L*.1,H*.42,s*Wd*.475,.28,.28,.05);return y}
// Duelas con panza, una junto a otra, y aros de hierro
const duelas=()=>pr('duelas',()=>{const N=14,F=[0,.25,.75,1.25,1.75,2],R=y=>.64+.135*(1-(y-1)**2),t=[],c=[];for(let i=0;i<N;i++)for(let j=0;j<5;j++){const V=(u,y)=>{const a=(i+u)/N*PI*2,r=R(y)*(u===.5?1.02:.985);return[cos(a)*r,y,sin(a)*r]},q=.86+rnd(i*7)*.28;for(const u of[0,.5]){const A=V(u,F[j]),B=V(u+.5,F[j]),C=V(u+.5,F[j+1]),D_=V(u,F[j+1]);t.push(...A,...D_,...C,...A,...C,...B);for(const s of u?[1,1,.7,1,.7,.7]:[.7,.7,1,.7,1,1])c.push(q*s,q*s,q*s)}}const g=suaviza(mallaT(t));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g})
const barrel=(b,x,y,z,s=.3)=>{b.add(duelas(),WL,x,y,z,s);for(const [k,r] of[[.3,.742],[.72,.785],[1.28,.785],[1.7,.742]])b.add(CY(1,1,14),'#4a4f63',x,y+s*k,z,s*r,s*.1,s*r);return b.add(CY(1,1,14),WD,x,y+s*1.93,z,s*.62,.02,s*.62)}
const crate=(b,x,y,z,s=.5,r=0)=>{b.box(WL,x,y,z,s*.94,s*.96,s*.94,r);const co=cos(r),si=sin(r);for(const k of[0,.84])b.box(WD,x,y+s*k,z,s*1.02,s*.15,s*1.02,r);for(const u of[-1,1])for(const v of[-1,1])b.box(WD,x+(u*co+v*si)*s*.45,y,z+(-u*si+v*co)*s*.45,s*.13,s*.98,s*.13,r);return b}
// ---------- Casas. Cada ventana se apunta en VENTANAS ([x,y,z,hacia dónde mira,ancho,alto]) para que su luz caiga en la calle y en el agua
const VENTANAS=[]
function ventana(b,x,y,z,w,h,lado,suelo){const X=lado==='x',f=(c,u,v,a,e,g)=>X?b.box(c,x+g,y+v,z+u,.06,e,a):b.box(c,x+u,y+v,z+g,a,e,.06);X?b.add(BX(),'#ffd27a',x,y+h/2,z,.05,h,w,0,0,0,2):b.add(BX(),'#ffd27a',x,y+h/2,z,w,h,.05,0,0,0,2)
  f(WK,0,-.05,w+.12,.06,.03);f(WK,0,h,w+.12,.05,.02);f(WK,0,0,.035,h,.02);f(WK,0,h*.5,w,.03,.02);for(const s of[-1,1])f(tono2('#2f7f86',.9+s*.1),s*(w*.5+.09),-.02,.13,h+.05,.03);{const [a,e]=b.en(x,z);VENTANAS.push([a,y+h/2,e,b.r+(X?PI/2:0),w,y-suelo])}}
// Techo de tejas: filas que se montan una sobre otra, cada teja con su tono, con la caída un poco hundida
function techo(b,x,y,z,w,c,s){const t=[],cs=[],A=w*.6,B=w*.57,H=w*.74,L=w*.13,F=6,C=new T.Color(c),px=w*.04*(rnd(s)-.5)
  const P=(u,k,o)=>{const hx=A*(1-k)+L*k+o,hz=B*(1-k)+.015*k+o,p=((u%1)+1)%1*4,l=floor(p),v=(p-l)*2-1,[X,Z]=[[v,1],[1,-v],[-v,-1],[-1,v]][l],e=1-.17*(hypot(X,Z)-1)/.414;return[X*hx*e+px*k,H*(k*.62+k*k*.38)+o*.3,Z*hz*e]}
  for(let f=0;f<F;f++){const k0=f/F,k1=min(1,(f+1.12)/F),M=max(4,round(4.6*(1-k0*.72)*w/.34/4)*4);for(let i=0;i<M;i++){const u0=(i+(f%2?.5:0))/M,q=.84+rnd(s+f*31+i*7)*.3,j=rnd(i*3+f+s)*.018
    for(let e=0;e<2;e++){const a=u0+e/2/M,d=u0+(e+1)/2/M,h=v=>v?.034:.004,p0=P(a,k0-.02-(e?.018:0),.03+h(e)+j),p1=P(d,k0-.02-(e?0:.018),.03+h(1-e)+j),p2=P(d,k1,h(1-e)*.6),p3=P(a,k1,h(e)*.6);t.push(...p0,...p1,...p2,...p0,...p2,...p3);for(const v of[1,1,.62,1,.62,.62])cs.push(C.r*q*v,C.g*q*v,C.b*q*v)}}}
  const g=mallaT(t);g.setAttribute('color',new T.Float32BufferAttribute(cs,3));const li=b.liso;b.liso=1;b.add(g,'#fff',x,y,z);b.liso=li;b.box(tono2(WD,.8),x,y-.03,z,A*1.94,.07,B*1.94);b.add(SP(8),tono2(c,.72),x+px,y+H+.01,z,L*1.25,.05,.06)}
const CHIMENEAS=[]
// Paredes de barro: esquinas redondas, el pie más ancho y la cara con un poco de panza. Nada de cajas
function barro(w,h,d,k=0,pie=.07){const N=36,t=[],R=h<.35?[[0,1],[.75,1],[1,.97],[1,0]]:[[0,1+pie],[.1,1+pie*.3],[.35,.985],[.7,.99],[1,1.015],[1,0]],V=([y,s],i)=>{const a=(i%N)/N*PI*2,c=cos(a),n=sin(a),f=v=>Math.sign(v)*abs(v)**(2/7),q=s*(1+sin(a*2+k+y*2.3)*.012*(y<1?1:0));return[f(c)*w/2*q,y*h,f(n)*d/2*q]};for(let j=0;j<R.length-1;j++)for(let i=0;i<N;i++){const A=V(R[j],i),B=V(R[j],i+1),C=V(R[j+1],i),E=V(R[j+1],i+1);t.push(...A,...C,...B,...B,...C,...E)}const g=suaviza(mallaT(t));g.toNonIndexed=()=>g;return g}
function house(b,x,y,z,w,h,c,r=0,rf='#b5432e',k=x*3+z*7){if(r){const q=[b.x,b.y,b.z,b.r,b.s];b.at(x,0,z,r);house(b,0,y,0,w,h,c,0,rf,k);return b.at(...q)}const d=w*.9,o=tono2(c,.82);b.add(barro(w+.16,.2,d+.16,k),'#8b8fa6',x,y-.02,z).add(barro(w,h,d,k),c,x,y,z);for(const u of[-1,1])for(const v of[-1,1])b.add(CY(.82,1,7),WD,x+u*w*.462,y+h/2,z+v*d*.462,.075,h,.075);b.add(barro(w+.09,.13,d+.09,k),WD,x,y+h-.1,z);if(h>1.5)b.add(barro(w+.05,.09,d+.05,k),o,x,y+h*.5,z)
  techo(b,x,y+h-.05,z,w,rf,k)
  if(rnd(k)>.45){{const [a,e]=b.en(x-w*.26,z-d*.2);CHIMENEAS.push([a,y+h+w*.68,e])};b.box('#8b8fa6',x-w*.26,y+h+w*.12,z-d*.2,.24,w*.5,.24).box('#6b6f8a',x-w*.26,y+h+w*.6,z-d*.2,.31,.08,.31)}
  const H=min(h*.62,1);b.box(WD,x+w*.12,y,z+d/2,w*.3,H+.07,.05).add(CY(1,1,14),WD,x+w*.12,y+H,z+d/2,w*.15,.05,w*.13,PI/2).add(CY(1,1,14),WK,x+w*.12,y+H-.01,z+d/2+.02,w*.115,.05,w*.1,PI/2).box(WK,x+w*.12-w*.058,y,z+d/2+.02,w*.108,H,.05).box(tono2(WK,1.25),x+w*.12+w*.058,y,z+d/2+.02,w*.108,H,.05).add(SP(5),'#ffc857',x+w*.2,y+H*.5,z+d/2+.06,.03).box('#8b8fa6',x+w*.12,y-.02,z+d/2+.14,w*.34,.1,.26)
  ventana(b,x-w*.25,y+h*.48,z+d/2+.01,w*.2,w*.22,'z',y);if(h>1.4)ventana(b,x+w*.3,y+h*.68,z+d/2+.01,w*.18,w*.2,'z',y);ventana(b,x+w/2+.01,y+h*.5,z,w*.22,w*.24,'x',y)}
// Una hoja de palma: nervio curvo y tiras que cuelgan a los lados
const hojaG=n=>pr('h'+n,()=>{const t=[],E=k=>[k*1.24,.34*k-.98*k*k*(.85+n*.09),0],N=9;for(let i=0;i<N;i++){const k=.06+i/N*.92,a=E(k),b=E(min(1,k+.115)),l=.36*Math.sqrt(sin(PI*min(.97,k*.86+.13)))*(1-rnd(i+n)*.12);for(const s of[-1,1]){const p=[a[0]+.2*l+.1,a[1]-l*.42,s*l];t.push(...a,...b,...p,...b,b[0]+.16*l+.1,b[1]-l*.3,s*l*.72,...p)}}
  for(let i=0;i<5;i++){const a=E(i/5),b=E((i+1)/5),w=.022*(1-i/6);t.push(a[0],a[1]+.012,-w,b[0],b[1]+.012,-w,b[0],b[1]+.012,w,a[0],a[1]+.012,-w,b[0],b[1]+.012,w,a[0],a[1]+.012,w)}
  const g=mallaT(t),q=g.attributes.normal;for(let i=0;i<q.count;i++){const s=q.getY(i)<0?-1:1;q.setXYZ(i,q.getX(i)*s,q.getY(i)*s+.5,q.getZ(i)*s)}g.hoja=1;g.toNonIndexed=()=>g;return g})
// Un matorral: muchas hojas apuntando hacia afuera
const mataG=n=>pr('mt'+n,()=>{const t=[],V=(a,b)=>[cos(a)*cos(b),sin(b),sin(a)*cos(b)];for(let i=0;i<64;i++){const a=i*2.4+n,b=.02+(i/64)*1.35,d=V(a,b),l=.8+rnd(i+n)*.34,w=.13+rnd(i*3)*.06,u=[-sin(a)*w,0,cos(a)*w],m=d.map(v=>v*l*.62),p=[d[0]*l,d[1]*l-.1,d[2]*l];t.push(...m.map((v,j)=>v*.45),...m.map((v,j)=>v+u[j]),...p,...m.map((v,j)=>v*.45),...p,...m.map((v,j)=>v-u[j]))}
  const g=mallaT(t),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++)q.setXYZ(i,p.getX(i)+q.getX(i)*.3,p.getY(i)+.35,p.getZ(i)+q.getZ(i)*.3);g.hoja=1;g.toNonIndexed=()=>g;return g})
function palm(b,x,y,z,s=1){for(let i=0;i<8;i++)b.add(CY(.78,1,8),i%2?'#a86a45':'#8f5636',x+i*i*.0137*s,y+(i*.265+.13)*s,z,(.135-i*.006)*s,.29*s,(.135-i*.006)*s,0,0,-i*.03);const X=x+.7*s,Y=y+2.2*s
  for(let i=0;i<11;i++)b.add(hojaG(i%4),['#4fa36b','#3b8a5c','#62b574','#7cbf62'][i%4],X,Y,z,s*(1+rnd(i+x)*.18),s,s,0,-i*PI*2/11+rnd(i*3+z)*.3,rnd(i+z)*.16-.05+(i%2)*.16)
  for(let i=0;i<3;i++)b.add(SP(7),'#7a4a2a',X+cos(i*2.1)*.1*s,Y-.1*s,z+sin(i*2.1)*.1*s,.085*s)}
// Rocas talladas: varias masas fundidas, con cortes suaves
const rocaG=n=>pr('r'+n,()=>{const v=i=>rnd(i+n*17)*2-1,C=[0,1,2,3,4].map(i=>{const a=v(i)*3+i*1.26,b=v(i+9)*.8;return[cos(a)*cos(b),sin(b),sin(a)*cos(b),.72+rnd(i+n*5)*.16]}),m=horneada('roca'+n,()=>aligera(esculpe({k:.3,caja:[-1.15,-1.05,-1.15,1.15,1.1,1.15],p:[[0,eli(0,0,0,.92,.9,.92)],[0,eli(v(1)*.4,v(2)*.3-.1,v(3)*.4,.6,.55,.6)]],tras:(d,x,y,z)=>{for(const [a,b,c,e] of C)d=-funde(-d,e-(x*a+y*b+z*c),.12);return d+onda3(x*.35,y*.35,z*.35)*.09}},.22),.2))
  const g=new T.BufferGeometry();g.setIndex(m.I);g.setAttribute('position',new T.Float32BufferAttribute(m.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(m.N,3));return g})
const rock=(b,x,y,z,s,c='#7b7f95')=>b.add(rocaG(floor(abs(x*3+z*5))%5),c,x,y,z,s*1.06,s*.86,s*.96,0,x,0)
// Una isla: playa en pendiente con la arena mojada en la orilla, y un manto de hierba de borde irregular
function suaviza(g){const p=g.attributes.position,n=g.attributes.normal,m={};for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(2)+p.getY(i).toFixed(2)+p.getZ(i).toFixed(2),v=m[k]||(m[k]=[0,0,0]);v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i)}for(let i=0;i<p.count;i++){const v=m[p.getX(i).toFixed(2)+p.getY(i).toFixed(2)+p.getZ(i).toFixed(2)],l=hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return g}
// Todo el suelo de una isla es una sola piel: sube del agua, se moja, se seca y se cubre de pasto donde el mar no llega.
// D(x,z): distancia a la orilla (negativa adentro). piso(x,z): 0 a 1, cuánto hay de empedrado o tierra pisada
const azar2=(x,z)=>{const i=floor(x),j=floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>rnd(a*7.13+b*31.7);return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v}
const PERFIL=[[1.5,-1.9],[.7,-.5],[.2,-.06],[-.25,.22],[-.7,.47],[-1.25,.55]]
function* terreno(G,cs,D,K,{paso=.62,piso,cp='#747893',prado=1.5,monte,marco}={}){const [x0,x1,z0,z1]=marco||[min(...cs.map(c=>c[0]-c[2]))-1.7,max(...cs.map(c=>c[0]+c[2]))+1.7,min(...cs.map(c=>c[1]-c[2]))-1.7,max(...cs.map(c=>c[1]+c[2]))+1.7],nx=Math.ceil((x1-x0)/paso)+1,nz=Math.ceil((z1-z0)/paso)+1
  const C=['#a98a58',K[0],K[3],K[1],K[4]||tono2(K[1],.84),K[5]||tono2(K[1],1.12),cp].map(c=>new T.Color(c)),P=[],Q=[],V=[],c=new T.Color(),alto=d=>{let y=PERFIL[5][1];for(let i=0;i<5;i++){const [a,p]=PERFIL[i],[q,r]=PERFIL[i+1];if(d>=a)return p;if(d>q){y=p+(r-p)*suave((a-d)/(a-q));break}}return y}
  if(K[6])C[0].set(K[6])
  for(let j=0;j<nz;j++){if(j%5===4)yield;for(let i=0;i<nx;i++){const x=x0+(i+(rnd(i*3+j*7)-.5)*.5)*paso,z=z0+(j+(rnd(i*5+j*11)-.5)*.5)*paso,g=D(x,z),n=azar2(x*.45,z*.45)-.5,m=azar2(x*1.3+9,z*1.3)-.5,d=g+n*.75+m*.3,h=alto(d),k=piso?piso(x,z,m):0,y=d<-1.25?h-.035*(azar2(x*.8+3,z*.8)):h
    const q=monte?monte(x,z)*suave((-.2-d)/1.6):0;P.push(x,y+q*(1+m*.25),z);V.push(d)
    // Arena mojada, arena seca con vetas, pasto en dos tonos y suelo pisado
    c.copy(C[0]).lerp(C[1],suave((-.1-d)/.75)).lerp(C[2],suave((-.8-d)/.8)*azar2(x*.9,z*.9)*.8);const v=suave((-prado-d+n*2.6+m*1.2)/.55);if(v)c.lerp(va3.copy(C[3]).lerp(C[4],suave((azar2(x*.32+5,z*.32)-.42)*4)).lerp(C[5],suave((azar2(x*.7+20,z*.7)-.6)*4)),v);if(k)c.lerp(va3.copy(C[6]).multiplyScalar(.86+.3*azar2(x*.9+40,z*.9)),k);if(q>.4)c.lerp(va3.copy(C[4]).multiplyScalar(.82+.3*azar2(x*.25,z*.25)),.7*suave(q/2)).lerp(va3.set('#8b8494'),suave((q-6.5)/3)*.6*azar2(x*.5+7,z*.5));Q.push(c.r,c.g,c.b)}}
  const N=(i,j)=>{const a=j*nx+max(0,i-1),b=j*nx+min(nx-1,i+1),e=max(0,j-1)*nx+i,f=min(nz-1,j+1)*nx+i,X=-(P[b*3+1]-P[a*3+1])/(P[b*3]-P[a*3]||1),Z=-(P[f*3+1]-P[e*3+1])/(P[f*3+2]-P[e*3+2]||1),l=hypot(X,1,Z);return[X/l,1/l,Z/l]}
  // Se parte en cuadros para que solo se dibuje lo que se ve
  const L=22;for(let b=0;b<nz-1;b+=L)for(let a=0;a<nx-1;a+=L){const ix=[],p=[],q=[],nn=[],id=new Map(),v=(i,j)=>{const k=j*nx+i;let n=id.get(k);if(n===undefined){id.set(k,n=id.size);const o=k*3;p.push(P[o],P[o+1],P[o+2]);q.push(Q[o],Q[o+1],Q[o+2]);nn.push(...N(i,j))}return n}
    for(let j=b;j<min(nz-1,b+L);j++)for(let i=a;i<min(nx-1,a+L);i++){const k=j*nx+i;if(V[k]>1.3&&V[k+1]>1.3&&V[k+nx]>1.3&&V[k+nx+1]>1.3)continue;const A=v(i,j),B=v(i,j+1),E=v(i+1,j+1),F=v(i+1,j);ix.push(A,B,E,A,E,F)}
    if(!ix.length)continue;const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('color',new T.Float32BufferAttribute(q,3));const o=new T.Mesh(g,solid);o.receiveShadow=true;o.castShadow=!!monte&&p.some((y,i)=>i%3===1&&y>1.5);o.layers.enable(1);o.matrixAutoUpdate=false;o.matrixWorldNeedsUpdate=true;G.add(o);yield}}
const va3=new T.Color()
// Unión suave de círculos: donde dos se tocan no queda un pico
const circulos=cs=>(x,z)=>{let d=99;for(const [a,b,r] of cs){const e=hypot(x-a,z-b)-r,h=max(1.6-abs(d-e),0)/1.6;d=min(d,e)-h*h*.4}return d}
// Una mata de pasto con alguna flor, y conchas para la playa
function hierba(b,x,z,k,y=SUELO,c=['#6fae5a','#a5d67e','#7fbf62']){const li=b.liso;b.liso=1;for(let j=0;j<6;j++){const u=j*1.05+k,h=.26+rnd(j+k*3)*.2;b.add(brizna(),c[(j+k)%3],x+cos(u)*.1,y+h*.42,z+sin(u)*.1,.04,h,.04,sin(u)*.35,0,-cos(u)*.35)}if(k%4===0)b.add(SP(6),['#ffffff','#ffc857','#f08aa0'][k/4%3|0],x,y+.34,z,.055,.04,.055);b.liso=li}
