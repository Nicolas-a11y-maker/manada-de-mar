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
const luzU={uT:{value:0},uNu:{value:0},uCi:{value:new T.Color()},uRef:{value:0},uAz:{value:CUBO}},MATS=[]
function vivo(o){const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:14,specular:'#15151c',...o});m.defines={NIVEL:2};MATS.push(m);m.onBeforeCompile=s=>{Object.assign(s.uniforms,luzU)
  s.vertexShader='varying vec3 vL,vM;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vL=position;').replace('#include <project_vertex>','vM=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
  s.fragmentShader='uniform float uT,uNu,uRef;uniform vec3 uCi;varying vec3 vL,vM;\n'+RUIDO+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
#if NIVEL>0
  if(uRef<.5){ // en el reflejo del agua la veta no se distingue
  float ve=ruido(vL*vec3(3.1,7.,3.1));
#if NIVEL>1
  ve=ve*.6+ruido(vL*vec3(11.,19.,11.))*.4;diffuseColor.rgb*=1.-uNu*.2*smoothstep(.5,.72,ruido(vec3(vM.x*.07+uT*.05,3.,vM.z*.07)));
#endif
  diffuseColor.rgb*=.87+.26*ve;}
#endif`).replace('#include <envmap_fragment>',`
#if NIVEL>0
  float bo=1.-clamp(normal.z,0.,1.);outgoingLight+=uCi*diffuseColor.rgb*bo*bo*bo*.55;
#endif`)};return m}
const solid=vivo(),solidH=vivo({skinning:true}),glow=new T.MeshBasicMaterial({vertexColors:true}),glowH=new T.MeshBasicMaterial({vertexColors:true,skinning:true}),vidrio=new T.MeshBasicMaterial({vertexColors:true})
const cache={},pr=(k,f)=>cache[k]||(cache[k]=f().toNonIndexed())
const BX=()=>pr('b',()=>new T.BoxGeometry(1,1,1)),CY=(a=1,b=1,n=10)=>pr(`c${a}_${b}_${n}`,()=>new T.CylinderGeometry(a,b,1,n)),SP=(n=12)=>pr('s'+n,()=>new T.SphereGeometry(1,n,max(6,n*.6|0))),IC=(d=0)=>pr('i'+d,()=>new T.IcosahedronGeometry(1,d))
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
  add(g,col,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,lit=0){
    const o=this.o;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();const m=o.matrix.clone();o.position.set(this.x,this.y,this.z);o.rotation.set(0,this.r,0);o.scale.setScalar(this.s);o.updateMatrix();m.premultiply(o.matrix)
    const nm=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3,a=g.attributes.position,n=g.attributes.normal,gc=g.attributes.color,c=new T.Color(col),q=this.q[+lit]
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);q[0].push(v.x,v.y,v.z);const y=v.y;v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();q[1].push(v.x,v.y,v.z)
      // Sombra de contacto: oscurece lo que está cerca del suelo y lo que mira hacia abajo
      const k=lit||this.liso?1:(.64+.36*suave((y-this.base)/1.15))*(v.y<-.4?.72:1);if(gc)q[2].push(gc.getX(i)*c.r*k,gc.getY(i)*c.g*k,gc.getZ(i)*c.b*k);else q[2].push(c.r*k,c.g*k,c.b*k);q[3].push(this.h)}return this}
  box(c,x,y,z,w,h,d,ry=0,rz=0,lit){return this.add(BX(),c,x,y+h/2,z,w,h,d,0,ry,rz,lit)}
  lit(c,x,y,z,w,h=w,d=w){return this.add(BX(),c,x,y,z,w,h,d,0,0,0,1)}
  done(p,H,k=1){const G=new T.Group();let sk=null;if(H){const hs=H.map(()=>new T.Bone());H.forEach(([pa,x,y,z],i)=>{const q=pa<0?[0,0,0,0]:H[pa];hs[i].position.set((x-q[1])*k,(y-q[2])*k,(z-q[3])*k);hs[i].y0=hs[i].position.y;if(pa>=0)hs[pa].add(hs[i])});G.add(hs[0]);G.updateMatrixWorld(true);sk=new T.Skeleton(hs);G.h=hs}
    this.q.forEach((q,i)=>{if(!q[0].length)return;const g=new T.BufferGeometry();g.setIndex(compartir(q));['position','normal','color'].forEach((n,j)=>g.setAttribute(n,new T.Float32BufferAttribute(q[j],3)));let o
      if(H){const n=q[3].length,ix=new Uint16Array(n*4),w=new Float32Array(n*4);for(let j=0;j<n;j++){ix[j*4]=q[3][j];w[j*4]=1}g.setAttribute('skinIndex',new T.BufferAttribute(ix,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4));o=new T.SkinnedMesh(g,i?glowH:solidH);o.bind(sk,new T.Matrix4());o.frustumCulled=false}else o=new T.Mesh(g,[solid,glow,vidrio][i])
      o.castShadow=o.receiveShadow=!i;G.add(o)});p?.add(G);return G}
}
// ---------- Personas. Huesos: [padre,x,y,z]. 0 cadera 1 torso 2 cabeza 3-4 brazos 5-6 antebrazos 7-8 muslos 9-10 piernas 11 capa 12 boca 13 ojos
const HUESOS=[[-1,0,.6,0],[0,0,.64,0],[1,0,1.3,0],[1,-.29,1.2,0],[1,.29,1.2,0],[3,-.36,.92,0],[4,.36,.92,0],[0,-.13,.6,0],[0,.13,.6,0],[7,-.13,.32,0],[8,.13,.32,0],[1,0,1.24,-.14],[2,0,1.405,.2],[2,0,1.545,.2]]
const WD='#8a4b2f',WL='#c07a45',WK='#4b2a22',D='#1c2238',CR='#fdf0d5',SK=['#c98463','#f3c39a','#7d4b35','#e0a77c']
const tono2=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString()
// gr: cuánto más grande que la cabeza le queda la capucha
function capucha(b,c,c2,g=1){const y=v=>1.51+(v-1.51)*g,z=v=>v-.34*(g-1);b.add(SP(12),c,0,y(1.54),z(-.055),.29*g,.31*g,.275*g).add(CY(.05,1,9),c,0,y(1.86),z(-.13),.2*g,.34*g,.2*g,-.55).add(CY(1,1,12),c2,0,y(1.33),z(-.01),.235*g,.09,.215*g)}
function person(b,x,y,z,r,o={}){const k=o.s||.62,sk=SK[o.k||0],c=o.c||'#e4572e',c2=tono2(c,.72),pn=o.pn||'#39405e';const old=[b.x,b.y,b.z,b.r,b.s],co=cos(b.r),si=sin(b.r),H=n=>{b.h=n;return b};b.at(b.x+(x*co+z*si)*b.s,b.y+y*b.s,b.z+(-x*si+z*co)*b.s,b.r+r,b.s*k)
  ;[-1,1].forEach((s,i)=>{H(7+i).add(CY(1,.86,8),pn,s*.13,.45,0,.12,.34,.125);H(9+i).add(CY(1,.9,8),'#3a241d',s*.13,.2,0,.112,.27,.118).add(SP(8),'#3a241d',s*.13,.065,.055,.105,.068,.175).add(CY(1,1,8),'#5b3a2c',s*.13,.31,0,.128,.05,.134)
    H(3+i).add(SP(8),c,s*.3,1.17,0,.115).add(CY(1,.86,8),c,s*.335,1.03,0,.088,.32,.092,0,0,s*.2);H(5+i).add(CY(1,.8,8),o.mg||c2,s*.37,.8,.02,.078,.24,.08,0,0,s*.06).add(SP(8),sk,s*.375,.65,.03,.075,.085,.075)})
  H(0).add(CY(1,1.18,12),c2,0,.6,0,.255,.2,.215)
  H(1).add(CY(.86,1,12),c,0,.94,0,.27,.56,.225).add(SP(10),c,0,1.19,0,.235,.11,.19).add(CY(1,1,12),WK,0,.69,0,.275,.075,.235).box('#ffc857',0,.655,.235,.1,.07,.03).add(CY(1,1,8),sk,0,1.27,0,.085,.12,.085)
  if(o.m)b.add(CY(.8,1,10),'#f7efe0',0,.82,.06,.23,.62,.2)
  H(2).add(SP(14),sk,0,1.51,0,.235,.25,.235).add(SP(6),sk,0,1.48,.235,.042).add(SP(6),sk,-.23,1.5,0,.045,.06,.045).add(SP(6),sk,.23,1.5,0,.045,.06,.045);H(12).add(SP(6),'#6b1f26',0,1.405,o.b?.257:.207,.056,.04,.018);H(13);for(const s of[-1,1])b.add(SP(6),D,s*.085,1.545,.212,.031,.042,.025).add(SP(4),'#ffffff',s*.085+.011,1.56,.235,.0085);H(2)
  if(o.b)b.add(SP(8),o.b,0,1.38,.12,.17,.17,.14)
  if(o.h==='tri')b.add(CY(1,1,3),D,0,1.7,0,.5,.1,.44).add(CY(1,1,3),'#ffc857',0,1.665,0,.51,.03,.45).add(CY(.8,1,9),D,0,1.82,0,.25,.24,.25).add(SP(6),'#fdf0d5',-.2,1.93,-.05,.06,.2,.1,0,0,.5).box('#ffc857',0,1.78,.23,.1,.1,.04)
  else if(o.h==='hood'){capucha(b,c,c2,o.gr);H(11).add(CY(.45,1,10),c,0,.9,-.17,.33,.78,.2).add(CY(1,1.05,10),c2,0,.52,-.17,.335,.05,.205)}
  else if(o.h==='guard'){b.add(SP(10),'#8fa1c2',0,1.6,0,.265,.24,.265).add(CY(1,1,12),'#a9b8d4',0,1.585,0,.36,.035,.36).add(CY(.2,1,6),'#e4572e',0,1.9,0,.05,.2,.12);H(1).add(CY(.88,1,12),'#8fa1c2',0,1,.012,.282,.36,.238);H(6).box('#8a4b2f',.375,.0,.06,.045,2.15,.045).add(CY(0,1,4),'#dfe7f2',.375,2.28,.06,.09,.3,.04)}
  else if(o.h==='band')b.add(SP(12),o.hc||'#ffc857',0,1.59,-.02,.25,.2,.25).add(SP(6),o.hc||'#ffc857',.19,1.56,-.2,.07).add(CY(.3,1,5),o.hc||'#ffc857',.24,1.45,-.24,.05,.2,.03,0,0,.3)
  else if(o.h==='chef')b.add(CY(1,1,12),'#ffffff',0,1.72,0,.215,.12,.215).add(SP(10),'#ffffff',0,1.85,0,.26,.16,.26)
  else if(o.h==='piel')b.add(SP(12),o.hc||'#dfe7f2',0,1.56,-.05,.3,.3,.27).add(CY(1,1,12),'#ffffff',0,1.33,0,.27,.1,.25)
  else b.add(SP(12),o.hc||WK,0,1.6,-.05,.25,.22,.235).add(SP(8),o.hc||WK,0,1.5,-.13,.2,.2,.15)
  if(o.torch){H(5).box(WK,-.375,.55,.08,.05,.55,.05).add(IC(),'#ffb347',-.375,1.2,.08,.11,.19,.11,0,0,0,1)}
  b.h=0;b.at(...old)}
function muneco(o,p=scene){const b=new Build();person(b,0,0,0,0,o);const g=b.done(p,HUESOS,o.s||.62);g.v=0;g.f=rnd(MATS.length+g.id)*6;g.id0=g.id%17;return g}
// Mueve a una persona. v: velocidad en unidades por segundo. pose: qué hace con los brazos
let callan=false // quien habla ya terminó su frase: la boca se queda quieta
function andar(g,v,dt,pose){const h=g.h,t=luzU.uT.value+g.id0*1.7,o=g.v+=(min(1,v/3.4)-g.v)*min(1,dt*10);g.f+=dt*(v?3+v*3.1:0);const s=sin(g.f),c=cos(g.f),q=o*.85;const R=(i,x,y=0,z=0)=>h[i].rotation.set(x,y,z)
  R(7,-s*q-.04);R(8,s*q-.04);R(9,o*(.2+1.05*max(0,c)));R(10,o*(.2+1.05*max(0,-c)));h[0].position.y=h[0].y0+abs(c)*.055*o;R(0,.03*o,s*.1*o,0)
  R(1,.17*o+sin(t*1.9)*.012,-s*.2*o,0);h[1].scale.y=1+sin(t*1.9)*.012*(1-o);R(2,-.1*o+sin(t*.7)*.05*(1-o),s*.1*o+sin(t*.43)*.32*(1-o));R(3,s*q*.95+sin(t*1.9)*.03,0,-.05);R(4,-s*q*.95-sin(t*1.9)*.03,0,.05);R(5,-.25-.65*o);R(6,-.25-.65*o);R(11,.08+.5*o+sin(t*2.3+g.f*2)*.05,0,sin(t*1.4)*.04)
  if(pose==='remo'){const r=g.fase||0,k=g.rema||0,u=sin(r)*k,w=cos(r)*k;R(1,.2+u*.28);R(3,-1.05+u*.3);R(4,-1.05+u*.3);R(5,-.55-w*.4);R(6,-.55-w*.4)}
  if(pose==='timon'){R(3,-1.0+sin(t)*.06,0,.1);R(4,-1.0-sin(t)*.06,0,-.1);R(5,-.4);R(6,-.4)}
  if(pose==='habla'){R(4,-.75+sin(t*4.1)*.28,0,.2+sin(t*2.7)*.2);R(6,-1.15+sin(t*5.3)*.35);R(2,sin(t*4.7)*.07,sin(t*1.3)*.12)}
  if(pose==='saluda'){R(4,-.2,0,2.55+sin(t*8)*.3);R(6,0,0,sin(t*8)*.35)}
  if(pose==='pesca'){R(1,-.08);R(3,-1.15,0,.35);R(4,-1.25+sin(t*2)*.05,0,-.1);R(5,-.5);R(6,-.35)}
  if(pose==='tira'){R(1,-.4);R(3,-2.1,0,.3);R(4,-2.3,0,-.1);R(5,-.5);R(6,-.4)}
  if(pose==='antorcha'){R(3,-1.0+s*.1*o,0,-.15);R(5,-1.0);R(4,-.15);R(6,-.2)}
  if(pose==='rodilla'){R(1,.16);R(3,-1.25+sin(t*1.7)*.06,.25,.1);R(4,-1.25-sin(t*2.1)*.06,-.25,-.1);R(5,-.3);R(6,-.3);R(7,.05);R(9,1.45);R(8,-.05);R(10,1.5);R(2,.12+sin(t*4.7)*.03,sin(t*.8)*.08)}
  g.baja=(g.baja||0)+((pose==='rodilla'?.27:0)-(g.baja||0))*min(1,dt*7);h[0].position.y-=g.baja
  // La boca se abre al hablar; los ojos parpadean cada tanto
  h[12].scale.y=g.dice||pose==='habla'&&!callan?.25+.75*abs(sin(t*9.7)*cos(t*5.9+1)):.2;h[13].scale.y=(t*.9+g.id0)%3.6<.12?.12:1
  // De una pose a otra se pasa en un cuarto de segundo, no de golpe
  if(pose!==g.pose){if(g.pose!==undefined){g.de=h.map(q=>q.ultimo?.clone()||q.quaternion.clone());g.mez=0}g.pose=pose}
  if(g.de){g.mez+=dt*4;if(g.mez<1)h.forEach((q,i)=>q.quaternion.copy(g.de[i].clone().slerp(q.quaternion,suave(g.mez))));else g.de=null}
  for(const q of h)(q.ultimo||=new T.Quaternion).copy(q.quaternion)
}
// ---------- Animales
const H_AVE=[[-1,0,0,0],[0,.03,.05,.09],[1,.03,.05,.42],[0,.03,.05,-.09],[3,.03,.05,-.42]]
function ave(){const b=new Build();b.liso=1;b.add(SP(12),'#ffffff',0,0,0,.29,.125,.125).add(SP(10),'#ffffff',.27,.075,0,.1,.09,.085).add(CY(0,1,6),'#ff9d3c',.41,.06,0,.034,.14,.028,0,0,-PI/2).add(SP(8),'#c3cedf',-.32,.01,0,.17,.025,.1);for(const s of[-1,1])b.add(SP(5),D,.32,.1,s*.06,.018)
  ;[1,-1].forEach((s,i)=>{b.h=1+i*2;b.add(SP(10),'#eef3fa',.02,.055,s*.25,.14,.028,.2);b.h=2+i*2;b.add(SP(10),'#d5deeb',-.02,.055,s*.56,.105,.022,.2).add(SP(8),'#38425e',-.05,.055,s*.74,.055,.018,.11)});const g=b.done(scene,H_AVE);g.f=rnd(g.id)*9;return g}
function volar(g,dt){const t=luzU.uT.value,bate=suave(sin(t*.55+g.f)*1.6+.4);g.w=(g.w||0)+dt*(6+5*bate);const a=sin(g.w)*.62*bate+.16,b=sin(g.w-.9)*.55*bate-.14;g.h[1].rotation.x=-a;g.h[2].rotation.x=-b;g.h[3].rotation.x=a;g.h[4].rotation.x=b;g.h[0].position.y=-sin(g.w)*.04*bate}
const PECES=[['#ff8f3f','#ffe1a8','#e4572e'],['#3fa7d6','#d7f2ff','#1f5f9a'],['#ffc857','#fff4cf','#e08a2a'],['#e4576e','#ffd6d6','#a32638']],H_PEZ=[[-1,0,0,0],[0,-.1,0,0],[1,-.32,0,0]]
function pescado(b,c){const [a,p,f]=c;b.add(SP(12),a,.1,.01,0,.3,.17,.1).add(SP(10),p,.1,-.05,0,.265,.12,.092).add(SP(6),'#ffffff',.29,.045,.066,.036).add(SP(6),'#ffffff',.29,.045,-.066,.036).add(SP(6),D,.302,.047,.088,.021).add(SP(6),D,.302,.047,-.088,.021);b.add(SP(8),f,.05,.16,0,.15,.08,.014,0,0,-.25);for(const s of[-1,1])b.add(SP(6),f,.12,-.06,s*.11,.09,.014,.055,s*.5,s*.6,-.3);for(let i=0;i<3;i++)b.add(SP(8),f,.12-i*.1,.03,0,.018,.12-i*.012,.1-i*.01)
  b.h=1;b.add(SP(10),a,-.2,0,0,.17,.1,.062).add(SP(8),p,-.19,-.03,0,.14,.07,.058);b.h=2;b.add(SP(8),f,-.44,.08,0,.15,.045,.014,0,0,-.62).add(SP(8),f,-.44,-.08,0,.15,.045,.014,0,0,.62);b.h=0}
function pez3(c,p=scene){const b=new Build();b.liso=1;pescado(b,c);return b.done(p,H_PEZ)}
const colear=(g,t,k=1)=>{g.h[0].rotation.y=sin(t)*.13*k;g.h[1].rotation.y=sin(t-1)*.42*k;g.h[2].rotation.y=sin(t-1.9)*.65*k}
// Lobezno blanco. Huesos: cuerpo, cabeza, 4 patas, cola
const H_LOBO=[[-1,0,.34,0],[0,.27,.44,0],[0,.2,.3,.1],[0,.2,.3,-.1],[0,-.22,.3,.1],[0,-.22,.3,-.1],[0,-.32,.42,0]]
function lobito(){const b=new Build(),c='#eef3fb',g='#b9c6dc';b.add(SP(12),c,0,.38,0,.33,.17,.155).add(SP(10),g,-.02,.45,0,.28,.11,.12).add(SP(10),c,.22,.42,0,.16,.17,.15);b.h=1;b.add(SP(12),c,.4,.55,0,.15,.14,.14).add(SP(8),c,.54,.51,0,.1,.06,.065).add(SP(5),D,.635,.525,0,.028);for(const s of[-1,1])b.add(CY(0,1,5),g,.36,.71,s*.08,.05,.14,.04).add(SP(5),D,.505,.585,s*.07,.022)
  ;[[.2,.1],[.2,-.1],[-.22,.1],[-.22,-.1]].forEach(([x,z],i)=>{b.h=2+i;b.add(CY(1,.75,7),c,x,.17,z,.055,.32,.055).add(SP(6),g,x+.02,.03,z,.06,.035,.05)});b.h=6;b.add(SP(8),c,-.44,.46,0,.17,.075,.075,0,0,-.4).add(SP(6),g,-.56,.51,0,.08,.05,.05);b.h=0;const o=b.done(scene,H_LOBO);o.f=0;o.v=0;return o}
function trotar(g,v,dt){const o=g.v+=(min(1,v/3)-g.v)*min(1,dt*8),t=luzU.uT.value;g.f+=dt*(v?6+v*3:0);const s=sin(g.f);[1,-1,-1,1].forEach((k,i)=>g.h[2+i].rotation.z=k*s*.75*o);g.h[0].position.y=g.h[0].y0+abs(cos(g.f))*.05*o;g.h[6].rotation.y=sin(t*(o>.2?11:7))*.5;g.h[1].rotation.z=sin(t*.9)*.1;g.h[1].rotation.y=sin(t*.5)*.4*(1-o)}
// ---------- Barcos
const mallaT=t=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t,3));g.computeVertexNormals();return g}
function hull(L,Wd,H){ // casco: tres tablones de costado, borda y cubierta
  const pts=[],N=14;for(let i=0;i<=N;i++){const u=i/N;pts.push([-L/2+L*u,Wd/2*(u<.5?.82+.18*u*2:cos((u-.5)*PI))])}
  const loop=[...pts,...pts.slice(0,-1).reverse().map(([x,z])=>[x,-z])],sheer=x=>.22*H*(2*x/L)**2+(x>0?.25*H*(2*x/L)**3:0),ring=(s,y,sh)=>loop.map(([x,z])=>[x*s+(s<1?-L*.03:0),y+sheer(x)*(sh||0),z*s])
  const band=(a,b)=>{const t=[];a.forEach((p,i)=>{const j=(i+1)%a.length;t.push(...p,...a[j],...b[i],...a[j],...b[j],...b[i])});return mallaT(t)},cap=r=>{const t=[];r.forEach((p,i)=>t.push(-L*.1,r[4][1],0,...p,...r[(i+1)%r.length]));return mallaT(t)}
  const v=ring(.9,H,1),d=ring(.9,H*.72)
  return{low:band(ring(.72,-H*.55),ring(.93,H*.28)),up:band(ring(.95,H*.26,.1),ring(.985,H*.62,.6)),up2:band(ring(1,H*.6,.6),ring(1.01,H*.93,1)),rim:band(ring(1.04,H*.92,1),ring(1.04,H*1.03,1)),rim2:band(ring(1.04,H*1.03,1),ring(.9,H*1.03,1)),inn:band(v,d),deck:cap(d),y:H*.72}}
const sail=(w,h,bulge)=>{const g=new T.PlaneGeometry(w,h,6,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h,x=p.getX(i)/w;p.setXYZ(i,bulge*cos(y*PI)*(1-1.6*x*x),p.getY(i)+(y<-.4?.06*h*(1-4*x*x):0),p.getX(i))}const f=g.toNonIndexed();f.computeVertexNormals();return f}
const ARR=new T.Vector3(0,1,0),cabo=(b,x,y,z,u,v,w,r=.018,c='#3a2a24')=>{const d=new T.Vector3(u-x,v-y,w-z),l=d.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(ARR,d.normalize()));return b.add(CY(1,1,4),c,(x+u)/2,(y+v)/2,(z+w)/2,r,l,r,e.x,e.y,e.z)}
function ship(b,L,o={}){const Wd=o.w||L*.36,H=o.h||L*.17,q=hull(L,Wd,H),c=o.c||[WK,WD,WL,'#d99a5b'];b.add(q.low,c[0],0,0,0).add(q.up,c[1],0,0,0).add(q.up2,tono2(c[1],1.18),0,0,0).add(q.rim,c[2],0,0,0).add(q.rim2,c[2],0,0,0).add(q.inn,c[1],0,0,0).add(q.deck,c[3],0,0,0)
  const y=q.y,masts=o.masts||[0],mh=o.mh||L*.72,sc=o.sail||CR
  for(let i=-3;i<=3;i++)b.box(tono2(c[3],i%2?.8:.9),-L*.07,y+.004,i*Wd*.105,L*(.72-abs(i)*.05),.012,.025)
  if(o.cabin!==0){const cl=L*.2,ch=H*.95,X=-L*.37;b.box(c[1],X,y,0,cl,ch,Wd*.72).box(c[2],X,y+ch,0,cl*1.12,.1,Wd*.82).box(c[0],X,y+ch+.1,0,cl*.95,.05,Wd*.66);for(const s of[-1,1]){b.lit('#ffd27a',X,y+ch*.55,s*Wd*.362,cl*.35,ch*.35,.04).box(c[2],X,y+ch*.32,s*Wd*.365,cl*.45,.05,.06);for(const k of[-1,1])b.box(c[2],X+k*cl*.46,y,s*Wd*.36,.08,ch,.08)}b.lit('#ffd27a',X+cl/2,y+ch*.5,0,.04,ch*.5,Wd*.16)}
  for(const m of masts){const k=m===0||masts.length===1?1:.82,h=mh*k,w=Wd*1.25*k,S=sail(w*.95,h*.52,L*.07);b.add(CY(.7,1,9),WK,m*L,y+h/2,0,L*.014,h,L*.014);b.add(CY(1,1,7),WK,m*L,y+h*.88,0,.06,w,.06,PI/2);b.add(CY(1,1,7),WK,m*L,y+h*.35,0,.06,w,.06,PI/2);b.add(S,sc,m*L+.05,y+h*.6,0);if(o.stripe)for(const s of[-.3,0,.3])b.add(sail(w*.13,h*.52,L*.07*(1-1.6*s*s)),o.stripe,m*L+.07,y+h*.6,s*w)
    for(const s of[-1,1]){cabo(b,m*L,y+h*.9,0,m*L-L*.09,H,s*Wd*.47);cabo(b,m*L,y+h*.9,0,m*L+L*.07,H,s*Wd*.47)}
    if(o.nest!==0&&m===masts[0])b.add(CY(1,.75,10),WD,m*L,y+h*.95,0,L*.045,L*.05,L*.045).add(CY(1,1,10),WL,m*L,y+h*.95+L*.025,0,L*.049,.04,L*.049);b.box(o.flag||'#e4572e',m*L-.2,y+h*1.02,0,.4,.36,.035).box(o.flag||'#e4572e',m*L-.52,y+h*1.02+.05,0,.28,.26,.03,.2)}
  if(masts.length)cabo(b,L*.6,H*1.55,0,masts[0]*L,y+mh*.85,0);b.add(CY(.6,1,7),WK,L*.53,H*1.4,0,.05,L*.24,.05,0,0,-1.27);if(o.guns)for(let i=0;i<o.guns;i++)for(const s of[-1,1])b.add(CY(.8,1,9),'#2b2f42',-L*.26+i*L*.1,H*.62,s*Wd*.47,.1,.5,.1,PI/2*s).box(c[0],-L*.26+i*L*.1,H*.42,s*Wd*.475,.28,.28,.05);return y}
const barrel=(b,x,y,z,s=.3)=>{b.add(CY(1,.86,12),WL,x,y+s*1.5,z,s*.76,s,s*.76).add(CY(.86,1,12),WL,x,y+s*.5,z,s*.76,s,s*.76);for(const k of[.35,1,1.65])b.add(CY(1,1,12),'#4a4f63',x,y+s*k,z,s*(k===1?.78:.73),s*.13,s*(k===1?.78:.73));return b.add(CY(1,1,12),WD,x,y+s*2.01,z,s*.58,.02,s*.58)}
const crate=(b,x,y,z,s=.5,r=0)=>{b.box(WL,x,y,z,s*.94,s*.96,s*.94,r);const co=cos(r),si=sin(r);for(const k of[0,.84])b.box(WD,x,y+s*k,z,s*1.02,s*.15,s*1.02,r);for(const u of[-1,1])for(const v of[-1,1])b.box(WD,x+(u*co+v*si)*s*.45,y,z+(-u*si+v*co)*s*.45,s*.13,s*.98,s*.13,r);return b}
// ---------- Casas. Cada ventana se apunta en VENTANAS para que su luz caiga en la calle y en el agua
const VENTANAS=[]
function ventana(b,x,y,z,w,h,lado,suelo){const X=lado==='x',f=(c,u,v,a,e,g)=>X?b.box(c,x+g,y+v,z+u,.06,e,a):b.box(c,x+u,y+v,z+g,a,e,.06);X?b.add(BX(),'#ffd27a',x,y+h/2,z,.05,h,w,0,0,0,2):b.add(BX(),'#ffd27a',x,y+h/2,z,w,h,.05,0,0,0,2)
  f(WK,0,-.05,w+.12,.06,.03);f(WK,0,h,w+.12,.05,.02);f(WK,0,0,.035,h,.02);f(WK,0,h*.5,w,.03,.02);for(const s of[-1,1])f(tono2('#2f7f86',.9+s*.1),s*(w*.5+.09),-.02,.13,h+.05,.03);VENTANAS.push([x,y+h/2,z,X,w,y-suelo])}
function house(b,x,y,z,w,h,c,r=0,rf='#b5432e'){const d=w*.9,o=tono2(c,.82),k=x*3+z*7;b.box('#8b8fa6',x,y-.02,z,w+.12,.2,d+.12).box(c,x,y,z,w,h,d);for(const u of[-1,1])for(const v of[-1,1])b.box(WD,x+u*w*.485,y,z+v*d*.485,.11,h,.11);b.box(WD,x,y+h-.1,z,w+.06,.13,d+.06);if(h>1.5)b.box(o,x,y+h*.5,z,w+.05,.09,d+.05)
  for(let i=0;i<4;i++)b.add(CY(1-.24*(i+1)-(i===3?.04:.0)+.03,1-.24*i+.05,4),i%2?tono2(rf,.88):rf,x,y+h+w*(.08+i*.16),z,w*.84,w*.165,w*.8,0,PI/4);b.add(SP(6),tono2(rf,.7),x,y+h+w*.68,z,.07)
  if(rnd(k)>.45){b.box('#8b8fa6',x-w*.26,y+h+w*.12,z-d*.2,.24,w*.5,.24).box('#6b6f8a',x-w*.26,y+h+w*.6,z-d*.2,.31,.08,.31)}
  const H=min(h*.62,1);b.box(WD,x+w*.12,y,z+d/2,w*.3,H+.07,.05).box(WK,x+w*.12,y,z+d/2+.02,w*.23,H,.05).add(SP(5),'#ffc857',x+w*.2,y+H*.5,z+d/2+.06,.03).box('#8b8fa6',x+w*.12,y-.02,z+d/2+.14,w*.34,.1,.26)
  ventana(b,x-w*.25,y+h*.48,z+d/2+.01,w*.2,w*.22,'z',y);if(h>1.4)ventana(b,x+w*.3,y+h*.68,z+d/2+.01,w*.18,w*.2,'z',y);ventana(b,x+w/2+.01,y+h*.5,z,w*.22,w*.24,'x',y)}
function palm(b,x,y,z,s=1){for(let i=0;i<8;i++)b.add(CY(.78,1,8),i%2?'#a86a45':'#8f5636',x+i*i*.0137*s,y+(i*.265+.13)*s,z,(.135-i*.006)*s,.29*s,(.135-i*.006)*s,0,0,-i*.03);const X=x+.7*s,Y=y+2.2*s
  for(let i=0;i<9;i++){const a=i*PI*2/9,c=['#4fa36b','#3b8a5c','#62b574'][i%3];let u=.12,v=.02;for(let j=0;j<4;j++){const q=.2-j*.35;b.add(SP(8),c,X+cos(a)*(u+.17)*s,Y+(v+q*.14)*s,z+sin(a)*(u+.17)*s,.24*s,.022*s,(.135-j*.024)*s,0,-a,q);u+=.3;v+=q*.3}}
  for(let i=0;i<3;i++)b.add(SP(7),'#7a4a2a',X+cos(i*2.1)*.1*s,Y-.1*s,z+sin(i*2.1)*.1*s,.085*s)}
const rocaG=n=>pr('r'+n,()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,q=new T.Vector3;for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const k=.8+.34*rnd(round(q.x*9)+round(q.y*9)*7+round(q.z*9)*31+n*5);p.setXYZ(i,q.x*k,q.y*k,q.z*k)}const f=g.index?g.toNonIndexed():g;f.computeVertexNormals();f.toNonIndexed=()=>f;return f})
const rock=(b,x,y,z,s,c='#7b7f95')=>b.add(rocaG(floor(abs(x*3+z*5))%5),c,x,y,z,s*1.06,s*.86,s*.96,0,x,0)
// Una isla: playa en pendiente con la arena mojada en la orilla, y un manto de hierba de borde irregular
function manto(r,anillos,s,ola){const N=44,t=[],c=[];const P=([k,y,f],i)=>{const a=(i%N)/N*PI*2,w=1+ola*(sin(a*3+s)*.5+sin(a*5+s*2)*.3+sin(a*9+s*3)*.2);return[cos(a)*(r+k)*(k>-r?w:0),y,sin(a)*(r+k)*(k>-r?w:0),f]};for(let j=0;j<anillos.length-1;j++)for(let i=0;i<N;i++){const A=P(anillos[j],i),B=P(anillos[j],i+1),C=P(anillos[j+1],i),E=P(anillos[j+1],i+1);for(const v of[A,C,B,B,C,E]){t.push(v[0],v[1],v[2]);c.push(v[3],v[3],v[3])}}
  const g=mallaT(t);g.setAttribute('color',new T.Float32BufferAttribute(c,3));const p=g.attributes.position,n=g.attributes.normal,m={};for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(2)+p.getY(i).toFixed(2)+p.getZ(i).toFixed(2),v=m[k]||(m[k]=[0,0,0]);v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i)}for(let i=0;i<p.count;i++){const v=m[p.getX(i).toFixed(2)+p.getY(i).toFixed(2)+p.getZ(i).toFixed(2)],l=hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return g}
function land(b,x,z,r,h,sand='#f0cf8e',top){b.liso=1;b.add(manto(r,[[1.1,-1.7,.6],[.35,-.25,.66],[.02,.14,.74],[-.3,h-.08,.95],[-.75,h,1],[-r,h,1]],x,.012),sand,x,0,z);if(top)b.add(manto(r*.82,[[.08,h-.1,.72],[.02,h-.02,.86],[-.22,h+.02,1],[-r*.4,h+.025,1.06],[-r*.82,h+.03,1]],z,.05),top,x,0,z);b.liso=0}
