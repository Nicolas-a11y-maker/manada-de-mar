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
// La luz da un poco la vuelta a las formas: el paso de luz a sombra es blando, no un corte
{const k='lights_phong_pars_fragment',a='float dotNL = saturate( dot( geometry.normal, directLight.direction ) );',s=T.ShaderChunk[k];if(s.includes(a))T.ShaderChunk[k]=s.replace(a,'float dotNL = saturate( dot( geometry.normal, directLight.direction )*.78+.22 );')}
// La sombra del sol se lee en 16 puntos para que el borde sea suave. Si las cuatro esquinas y el centro dicen lo mismo, no hay borde y sobran los otros 11
{const k='shadowmap_pars_fragment',c='uv -= f * texelSize;',s=T.ShaderChunk[k];if(s.split(c).length===2)T.ShaderChunk[k]=s.replace(c,c+`
float e4=texture2DCompare(shadowMap,uv+vec2(-dx,-dy),shadowCoord.z)+texture2DCompare(shadowMap,uv+vec2(2.*dx,-dy),shadowCoord.z)+texture2DCompare(shadowMap,uv+vec2(-dx,2.*dy),shadowCoord.z)+texture2DCompare(shadowMap,uv+2.*texelSize,shadowCoord.z)+texture2DCompare(shadowMap,uv,shadowCoord.z);
if(e4<.5)return 0.;if(e4>4.5)return 1.;`)}
const SUELO_='.55';const luzU={uT:{value:0},uNu:{value:0},uCi:{value:new T.Color()},uRef:{value:0},uRl:{value:.016},uFi:{value:0},uAz:{value:CUBO},uHaz:{value:new T.Color()},uRim:{value:new T.Color()},uV:{value:new T.Vector3(.62,-.78,.5)},uPj:{value:new T.Vector3(0,0,0)}},MATS=[]
function vivo(o){const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:14,specular:'#15151c',...o});m.defines={NIVEL:2};if(o?.skinning&&CUBO)m.defines.FIGURA=1;MATS.push(m);m.onBeforeCompile=s=>{Object.assign(s.uniforms,luzU)
  // El viento, por cuánto mide la normal: 1.01 se mece desde el pie (troncos), 1.04 además tiembla (hojas, pasto), más de 1.06 es tela colgada, y más suelta cuanto más larga; desde 1.1 es bandera, y lo que pasa de ahí es cuán lejos está del palo
  s.vertexShader='uniform float uT,uFi;uniform vec3 uV,uPj;varying vec3 vL,vM;\n#ifdef FIGURA\nattribute vec4 tela;attribute float prenda;varying vec4 vT;varying float vE;\n#endif\nfloat position_onda(vec2 p){return sin(uT*6.+p.x*5.+p.y*5.)+sin(uT*3.7+p.x*2.3)*.5;}\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;vL=position;
float vi=length(normal);
if(vi>1.005){vec3 vm=(modelMatrix*vec4(position,1.)).xyz,vd=vec3(0.);
 if(vi>1.09){float fd=(vi-1.1)*10.,ca=mix(1.2,.08,smoothstep(.1,.65,uV.z)),fa=fd*8.-uT*6.5+vm.x+vm.z,am=.12*min(1.,fd*2.2)*(.5+.5*uV.z);vec2 fp=vec2(-uV.y,uV.x); // bandera: nace en el palo y se tiende hacia donde sopla
  vd=vec3(uV.x*cos(ca)*fd+fp.x*sin(fa)*am,.05*sin(fa*.6)*fd-sin(ca)*fd,uV.y*cos(ca)*fd+fp.y*sin(fa)*am);vNormal=normalize(normalMatrix*(vec3(fp.x-uV.x*cos(fa)*am*8.,.1,fp.y-uV.y*cos(fa)*am*8.)*mat3(modelMatrix)));}
 else if(vi>1.06)vd.xz=uV.xy*.085*clamp((vi-1.06)*50.,0.,1.)*position_onda(vm.xz)*(.55+.9*uV.z);
 else{float vh=clamp(vm.y-${SUELO_},0.,2.6),vq=vh*vh;vd.xz=uV.xy*vq*.013*uV.z*(1.+.6*sin(uT*1.25+dot(vm.xz,vec2(.13,.17))))+vec2(-uV.y,uV.x)*vq*.004*sin(uT*.9+vm.x*.2);
  if(vi>1.013){float vp_=(vi-1.013)*37.;vd.xz+=vp_*vec2(sin(uT*1.7+vm.x*.9+vm.z*.6)+sin(uT*3.1+vm.x*2.7)*.4,cos(uT*1.4+vm.z*1.1))*.035*(.6+.8*uV.z)+vp_*uV.xy*.09*max(0.,uV.z-.35)*(1.+.4*sin(uT*2.3+vm.x*.5));if(vi>1.041)vd.y+=(vp_-1.)*(.05+.13*uV.z)*sin(uT*2.1+vm.x*1.3+vm.z*1.7);
   vec2 vp=vm.xz-uPj.xy;float vl=length(vp);vd.xz+=vp/max(vl,.05)*smoothstep(1.,.3,vl)*smoothstep(0.,.4,vh)*step(vh,1.5)*.15*uPj.z;}} // al pasar, el pasto se abre
 transformed+=vd*mat3(modelMatrix);}
#ifdef FIGURA
vT=tela;vE=prenda;
// Ropa y pelo: lo que cuelga se mueve un poco, y lo de arriba queda en su sitio
{float vy=tela.y,vk=tela.w<2.5?0.:prenda<1.5||prenda>4.5&&prenda<5.5?smoothstep(.84,.5,vy)*.028:prenda>3.5&&prenda<4.5?smoothstep(1.12,.48,vy)*.06:tela.w>4.5&&tela.w<5.5?smoothstep(1.42,1.15,vy)*.013:tela.w<3.5&&tela.w>2.5&&prenda>5.5?smoothstep(1.2,1.06,vy)*step(.08,tela.z)*.014:prenda>2.5&&prenda<3.5?smoothstep(.04,-.12,tela.z)*smoothstep(1.66,1.3,vy)*.014:0.;
 if(vk>0.){float su=prenda<1.5||prenda>4.5&&prenda<5.5?1.-uFi:1.;vec2 vm=modelMatrix[3].xz;float vo=sin(uT*3.3-vy*7.+tela.x*5.+vm.x*3.+vm.y)*.6+sin(uT*5.3-vy*11.+tela.z*8.+vm.y*2.)*.4;transformed+=su*vk*(normal*(.5+.5*vo)+vec3(uV.x,0.,uV.y)*mat3(modelMatrix)*uV.z*(.7+.5*vo));
  // El hueso de la capa sabe para dónde tiran el viento, la carrera, el giro y la caída: el faldón, el pelo y la capucha tiran igual
  float at=smoothstep(.12,-.1,tela.z);if(prenda<3.5||prenda>4.5){vec3 ba=normalize(mat3(bindMatrixInverse)*(mat3(getBoneMatrix(14.))*vec3(0.,-1.,0.)));transformed+=vec3(ba.x,max(0.,ba.y+1.)*.5,ba.z)*su*min(vk*4.,.1)*(.3+.7*at);}
#if NIVEL>1
  // Al agacharse o sentarse, el muslo sube y la tela se arruga
  if(prenda<1.5){vec3 mu=normalize(mat3(getBoneMatrix(7.))*vec3(0.,1.,0.)),mv=normalize(mat3(getBoneMatrix(8.))*vec3(0.,1.,0.)),mc=normalize(mat3(getBoneMatrix(0.))*vec3(0.,1.,0.));float ag=smoothstep(.12,.45,1.-.5*(dot(mu,mc)+dot(mv,mc)));vE+=.3*ag;transformed+=normal*ag*.011*sin(vy*58.+tela.x*17.+tela.z*9.);}
#endif
 }}
#endif`).replace('#include <project_vertex>','vM=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
  s.fragmentShader='uniform float uT,uNu,uRef,uRl;uniform vec3 uCi,uHaz,uRim;varying vec3 vL,vM;\n#ifdef FIGURA\nvarying vec4 vT;varying float vE;\n#endif\n'+RUIDO+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
#ifndef FIGURA
  // Un color con el azul pasado de 3 es rama de pino que guarda nieve: se asienta en lo que mira arriba, con borde irregular
  float ho=0.,ni=0.,ny=dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz)*(gl_FrontFacing?1.:-1.);if(diffuseColor.b>3.){diffuseColor.b-=4.;ni=smoothstep(.4,.7,ny+(ruido(vM*vec3(2.6,2.,2.6))*.6+ruido(vM.zxy*6.5)*.4-.5)*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.975,1.),ni);}
#endif
#if NIVEL>0
  float rl=0.;if(uRef<.5){ // en el reflejo del agua la veta no se distingue
  // Manchas anchas y blandas, giradas para que no se note ninguna cuadrícula
  vec3 gv=vec3(vL.x*.8+vL.z*.6+vL.y*.31,vL.y*.93-vL.x*.24,vL.z*.8-vL.x*.6+vL.y*.2);float ve=ruido(gv*1.15)*.65+ruido(gv.zxy*2.9)*.35;
#if NIVEL>1
  diffuseColor.rgb*=1.-uNu*.2*smoothstep(.5,.72,ruido(vec3(vM.x*.07+uT*.05,3.,vM.z*.07)));
#endif
#ifdef FIGURA
  rl=0.;diffuseColor.rgb*=.95+.1*ve;}
#else
#if NIVEL>1
  rl=ruido(gv*vec3(5.,8.,5.));
#endif
${BASE.hojas}
  rl*=(1.-ni)*(1.-ho);}
#endif
#endif
#if defined(FIGURA)&&NIVEL>1
${BASE.tela}
#endif`).replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
#if defined(FIGURA)&&NIVEL>1
  specularStrength=brillo;
#endif`).replace('#include <normal_fragment_maps>',CUBO?`
#if NIVEL>1
  // Relieve suave: la misma veta levanta un poco la superficie, para que nada parezca plástico liso
  {vec3 X=dFdx(vViewPosition),Y=dFdy(vViewPosition),R1=cross(Y,normal),R2=cross(normal,X);float dt=dot(X,R1);vec3 G=sign(dt)*(dFdx(rl)*R1+dFdy(rl)*R2)*uRl;normal=normalize(abs(dt)*normal-G);}
#endif`:'').replace('#include <envmap_fragment>',`
  // De noche nada iluminado brilla más que la luz que lo ilumina: lo muy claro se dobla con suavidad y guarda su color, sin quemarse de blanco
  {float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)),te=.5+.34*(1.-exp((.5-mx)/.34));if(mx>.5)outgoingLight*=mix(te/mx,1.,uNu);}
#if NIVEL>0
  float bo=1.-clamp(normal.z,0.,1.);outgoingLight+=uCi*diffuseColor.rgb*bo*bo*bo*.55;
#ifndef FIGURA
  // La nieve guarda luz azul en la sombra y las hojas dejan pasar algo de sol
  outgoingLight+=uCi*(ni*vec3(.05,.085,.15)*(1.-smoothstep(.35,.95,outgoingLight.g))+ho*uNu*diffuseColor.rgb*vec3(.05,.06,.03));
#if NIVEL>1
  if(ni>.5&&uRef<.5){vec3 ce=floor(vM*7.),fr=fract(vM*7.)-.5;float az=fract(sin(dot(ce,vec3(12.9,78.2,37.7)))*43758.5);outgoingLight+=step(.93,az)*smoothstep(.16,.02,length(fr))*pow(.5+.5*sin(uT*1.3+az*90.+vViewPosition.x*3.),6.)*.55*(.25+.75*uNu);}
#endif
#else
  // Tela: un vello claro en el contorno, como terciopelo
  if(vT.w>2.5&&vT.w<3.5)outgoingLight+=diffuseColor.rgb*(uCi*.35+.08*uNu)*bo*bo*(1.-.4*bo);
  outgoingLight+=uRim*(min(diffuseColor.rgb,vec3(.42))+.06)*smoothstep(.45,1.,bo)*smoothstep(-.35,.6,normal.y+normal.x*.45); // al hablar, una luz de contra separa la figura del fondo
#endif
#endif
  if(!isOrthographic&&uHaz.r>0.)outgoingLight=mix(outgoingLight,uHaz,smoothstep(16.,120.,length(vViewPosition))*.72); // el aire azulea lo lejano`)};return m}
const solid=vivo(),solidH=vivo({skinning:true}),glow=new T.MeshBasicMaterial({vertexColors:true}),glowH=new T.MeshBasicMaterial({vertexColors:true,skinning:true}),vidrio=new T.MeshBasicMaterial({vertexColors:true})
// Tela o rama que cuelga: f dice, de 0 a 1, qué tan suelta va cada punta
const suelta=(g,f)=>{const n=g.toNonIndexed(),p=n.attributes.position;n.vuela=Array.from({length:p.count},(_,i)=>1.0605+.0195*clamp(f(p.getX(i),p.getY(i),p.getZ(i)),0,1));n.toNonIndexed=()=>n;return n}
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
const tapaM=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide,stencilWrite:true,stencilRef:2,stencilZPass:T.ReplaceStencilOp}),SIN_CASCO={stencilWrite:true,stencilRef:2,stencilFunc:T.NotEqualStencilFunc}
class Build{
  constructor(base=0){this.q=[0,1,2].map(()=>[[],[],[],[]]);this.o=new T.Object3D();this.x=this.y=this.z=this.r=0;this.s=1;this.h=0;this.base=base;this.liso=0}
  at(x=0,y=0,z=0,r=0,s=1){Object.assign(this,{x,y,z,r,s});return this}
  en(x,z){const c=cos(this.r)*this.s,s=sin(this.r)*this.s;return[this.x+x*c+z*s,this.z-x*s+z*c]} // un punto suyo, en el mundo
  add(g,col,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,lit=0){
    if(lit===1&&g.cy?.[0]===0)g=LLAMA()
    if(g===BX()&&lit!==2){const m=min(sx,sy,sz),M=max(sx,sy,sz);if(m>.26&&M>.5&&M<5)g=cajaC(sx,sy,sz);else if(m>.07&&M>.3)g=cajaB(sx,sy,sz)}else if(g.cy&&g.cy[0]&&!lit&&min(sx,sz)>.1&&sy>.08)g=cilB(g,min(sx,sz),sy)
    const o=this.o;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();const m=o.matrix.clone();o.position.set(this.x,this.y,this.z);o.rotation.set(0,this.r,0);o.scale.setScalar(this.s);o.updateMatrix();m.premultiply(o.matrix)
    const nm=new T.Matrix3().getNormalMatrix(m),vue=g===cache.bandera?g.vuela.map(k=>1.1+.1*k*sx*this.s):g.vuela,vto=g.hoja?1.04:this.mece?1.012:1,v=new T.Vector3,a=g.attributes.position,n=g.attributes.normal,gc=g.attributes.color,c=new T.Color(col),q=this.q[+lit]
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);if(this.base===SUELO)tuerce(v,SUELO);q[0].push(v.x,v.y,v.z);const y=v.y;v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();{const w=vue?vue[i]:vto;q[1].push(v.x*w,v.y*w,v.z*w)}
      // Sombra de contacto: oscurece lo que está cerca del suelo y lo que mira hacia abajo
      const k=lit||this.liso?1:(.64+.36*suave((y-this.base)/1.15))*(v.y<-.4?.72:1);if(gc)q[2].push(gc.getX(i)*c.r*k,gc.getY(i)*c.g*k,gc.getZ(i)*c.b*k);else q[2].push(c.r*k,c.g*k,c.b*k);q[3].push(this.h)
      // Lo que apoya en el suelo no se ve por debajo: fuera
      if(i%3===2&&this.base===SUELO&&v.y<-.9&&abs(y-SUELO)<.08&&[2,5,8].every(e=>abs(q[0][q[0].length-e]-SUELO)<.08)){q[0].length-=9;q[1].length-=9;q[2].length-=9;q[3].length-=3}}return this}
  box(c,x,y,z,w,h,d,ry=0,rz=0,lit){return this.add(BX(),c,x,y+h/2,z,w,h,d,0,ry,rz,lit)}
  lit(c,x,y,z,w,h=w,d=w){const g=max(w,h,d)<2.2*min(w,h,d);if(g&&h<.46&&w<.41){const li=this.liso;this.liso=1;for(let i=0;i<4;i++)this.add(CY(1,1,5),'#3a3038',x+cos(i*PI/2+.78)*w*.5,y,z+sin(i*PI/2+.78)*w*.5,.016,h*1.15,.016);this.add(CY(1,1,10),'#3a3038',x,y-h*.58,z,w*.58,.03,w*.58).add(CY(.3,1,10),'#3a3038',x,y+h*.66,z,w*.62,h*.24,w*.62);this.liso=li}return g?this.add(SP(12),c,x,y,z,w*.42,h*.52,w*.42,0,0,0,1):this.add(BX(),c,x,y,z,w,h,d,0,0,0,1)}
  // Boca de un casco: por ahí nunca se dibuja el mar, aunque la ola sea alta
  tapar(g){const p=g.attributes.position,l=this.tapas||=[];for(let i=0;i<p.count;i++){const [x,z]=this.en(p.getX(i),p.getZ(i));l.push(x,p.getY(i)*this.s+this.y,z)}return this}
  // Un lugar grande se parte en cuadros: la tarjeta gráfica solo dibuja los que se ven
  trozos(p){const G=new T.Group(),K=12;this.q.forEach((q,i)=>{const m=new Map();for(let t=0;t<q[3].length;t+=3){const a=t*3,k=floor((q[0][a]+q[0][a+3]+q[0][a+6])/3/K)*999+floor((q[0][a+2]+q[0][a+5]+q[0][a+8])/3/K);let s=m.get(k);if(!s)m.set(k,s=[[],[],[],[]]);for(let j=0;j<3;j++)for(let e=a;e<a+9;e++)s[j].push(q[j][e]);s[3].push(0,0,0)}
    for(const s of m.values()){const b=new Build();b.trozo=1;b.q[i]=s;const g=b.done();for(const o of [...g.children]){o.updateMatrix();o.matrixAutoUpdate=false;G.add(o)}}});this.taparEn(G);p?.add(G);return G}
  taparEn(G){if(!this.tapas)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.tapas,3));const o=new T.Mesh(g,tapaM);o.renderOrder=.4;G.add(o)}
  // Piel esculpida (figuras.js): va en la misma malla, con el peso de sus huesos
  piel(m,col,ti=1,pr=0){(this.pieles||=[]).push([m,col,[this.x,this.y,this.z,this.r,this.s],ti,pr]);return this}
  sumarPieles(q,ix,w,I,te,en){const [P,N,C]=q,c=new T.Color();for(const [m,col,[x,y,z,r,s],ti,pr] of this.pieles){const n0=P.length/3,co=cos(r),si=sin(r);c.set(col);for(let i=0;i<m.K.length;i++){const a=m.P[i*3]*s,e=m.P[i*3+1]*s+y,d=m.P[i*3+2]*s,u=m.N[i*3],v=m.N[i*3+2],k=(.64+.36*suave((e-this.base)/1.15))*(m.N[i*3+1]<-.4?.8:1)*m.K[i];P.push(a*co+d*si+x,e,-a*si+d*co+z);N.push(u*co+v*si,m.N[i*3+1],-u*si+v*co);C.push(c.r*k,c.g*k,c.b*k);if(te){te.push(m.P[i*3],m.P[i*3+1],m.P[i*3+2],ti);en.push(pr)}}
    for(const i of m.I)I.push(i+n0);if(ix){for(const j of m.J)ix.push(j);for(const j of m.W)w.push(j)}}}
  done(p,H,k=1){if(!H&&!this.pieles&&!this.trozo&&this.q[0][3].length>4e4)return this.trozos(p);const G=new T.Group();let sk=null;if(H){const hs=H.map(()=>new T.Bone());H.forEach(([pa,x,y,z],i)=>{const q=pa<0?[0,0,0,0]:H[pa];hs[i].position.set((x-q[1])*k,(y-q[2])*k,(z-q[3])*k);hs[i].y0=hs[i].position.y;if(pa>=0)hs[pa].add(hs[i])});G.add(hs[0]);G.updateMatrixWorld(true);sk=new T.Skeleton(hs);G.h=hs}
    this.q.forEach((q,i)=>{const pi=!i&&this.pieles;if(!q[0].length&&!pi)return;const g=new T.BufferGeometry(),I=compartir(q),n=q[3].length,ix=[],w=[],te=H&&[],en=[];if(H)for(let j=0;j<n;j++){ix.push(q[3][j],0,0,0);w.push(1,0,0,0);te.push(0,0,0,1);en.push(0)}if(pi){const l=[...I.array];this.sumarPieles(q,H&&ix,w,l,te,en);g.setIndex(l)}else g.setIndex(I);['position','normal','color'].forEach((n,j)=>g.setAttribute(n,new T.Float32BufferAttribute(q[j],3)));let o
      if(H){if(pi){g.setAttribute('tela',new T.Float32BufferAttribute(te,4));g.setAttribute('prenda',new T.Float32BufferAttribute(en,1))}g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ix,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));o=new T.SkinnedMesh(g,i?glowH:solidH);o.bind(sk,new T.Matrix4());g.computeBoundingSphere();g.boundingSphere.radius*=1.7}else o=new T.Mesh(g,[solid,glow,vidrio][i])
      o.castShadow=o.receiveShadow=!i;if(!i)o.layers.enable(H?2:1);/* capas 1 y 2: lo que se refleja en el agua */G.add(o)});G.casco=this.casco;this.taparEn(G);p?.add(G);return G}
}
// ---------- Personas. Huesos: [padre,x,y,z]. 0 cadera 1 torso 2 cabeza 3-4 brazos 5-6 antebrazos 7-8 muslos 9-10 piernas 11 capa 12 boca 13 ojos 14 media capa 15 punta de la capa
const HUESOS=[[-1,0,.6,0],[0,0,.64,0],[1,0,1.3,0],[1,-.29,1.2,0],[1,.29,1.2,0],[3,-.36,.92,0],[4,.36,.92,0],[0,-.13,.6,0],[0,.13,.6,0],[7,-.13,.32,0],[8,.13,.32,0],[1,0,1.24,-.14],[2,0,1.416,.17],[2,0,1.541,.17],[11,0,.9,-.3],[14,0,.66,-.36]]
const WD='#8a4b2f',WL='#c07a45',WK='#4b2a22',D='#1c2238',CR='#fdf0d5',SK=['#c98463','#f3c39a','#7d4b35','#e0a77c']
const tono2=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString()
// Gestos con los brazos: [hombro izq. adelante, afuera, codo; hombro der. adelante, afuera, codo; ladea la cabeza, gira el torso]. Al hablar y al esperar
const GESTOS=[[-.5,-.34,-1.05,-.5,.34,-1.05,0,0],[-.1,-.12,-.55,-.88,.24,-1.2,.05,.1],[-.12,-.12,-.6,-.62,-.3,-1.75,.07,-.05],[-.3,-.5,-1.5,-.3,.5,-1.5,-.12,0],[-.74,-.04,-1.45,-.6,.3,-1,0,-.12],[-.1,-.12,-.55,-1.2,.4,-.5,0,.16]],REPOSOS=[[0,-.09,-.32,0,.09,-.32,0,0],[.02,-.1,-.4,-.05,.1,-.3,.06,.12],[-.34,.1,-1.15,-.34,-.1,-1.15,0,0],[0,-.09,-.32,-2.15,.4,-1.75,.13,0],[-.45,-.1,-1.5,0,.1,-.35,-.07,-.12],[0,-.09,-.32,0,.09,-.32,-.05,-.14]]
// Cada quien cambia de gesto a su ritmo, unas veces con una mano y otras con la otra, y pasa de uno a otro sin saltos
function gesto(g,t,dt,habla){const n=floor(t/(habla?1.35+g.id0%5*.17:4.2+g.id0%4*.6)),l=habla?GESTOS:REPOSOS,e=l[floor(rnd(n*3+g.id0*7)*l.length)],m=rnd(n+g.id0*5)>.5?[e[3],-e[4],e[5],e[0],-e[1],e[2],-e[6],-e[7]]:e,a=g.ge||=[...REPOSOS[0]],k=min(1,dt*(habla?6.5:3));m.forEach((v,i)=>a[i]+=(v-a[i])*k);return a}
// Movimiento suelto: rebote, giro con peso y cada quien a su ritmo
// shortcut: solo en la isla de prueba y navegando, hasta que guste; para llevarlo a todo, que devuelva true
const suelto=()=>luzU.uFi.value>0
// Mueve a una persona. v: velocidad en unidades por segundo. pose: qué hace con los brazos
const LENTAS=new Set(['agacha','remo','timon','salta','madera','coco']),SIN_PIES=new Set(['madera','coco','tira','remo','sienta','rodilla','nada','flote','salta'])
let callan=false // quien habla ya terminó su frase: la boca se queda quieta
function andar(g,v,dt,pose){const h=g.h,t=luzU.uT.value+g.id0*1.7,o=g.v+=(min(1,v/3.4)-g.v)*min(1,dt*10);g.f+=dt*(v?(3+v*3.1)*(suelto()?.94+g.id0%7*.02:1):0);const s=sin(g.f),c=cos(g.f),q=o*.85;const R=(i,x=0,y=0,z=0)=>h[i].rotation.set(x,y,z)
  R(7,-s*q-.04);R(8,s*q-.04);R(9,o*(.2+1.05*max(0,c)));R(10,o*(.2+1.05*max(0,-c)));h[0].position.y=h[0].y0+abs(c)*.055*o;R(0,.03*o,s*.1*o,0)
  R(1,.17*o+sin(t*1.9)*.012,-s*.2*o,0);{const b=sin(t*1.9)*(1-o);h[1].scale.set(1+b*.014,1+b*.022,1+b*.05)} // el pecho se llena y se vacía
  R(2,-.1*o+sin(t*.7)*.05*(1-o),s*.1*o+sin(t*.43)*.32*(1-o));R(3,s*q*.95,0,-.07-.05*o);R(4,-s*q*.95,0,.07+.05*o);R(5,-.3-.5*o-.5*o*max(0,-s));R(6,-.3-.5*o-.5*o*max(0,s));h[0].position.x=0
  // De pie nadie es una estatua: cambia el peso de una pierna a la otra, da un pasito al lado y mueve las manos
  if(o<.6&&(!pose||pose==='habla'||pose==='saluda')){const k=1-o/.6,habla=pose==='habla',a=gesto(g,t,dt,habla),e=(rnd(floor(t/(habla?2.3:3.7)+g.id0*.37))-.5)*.3,d=e-(g.la||0);g.la=(g.la||0)+clamp(d,-dt*.42,dt*.42);const p=min(1,abs(d)*14)*k,y=sin(t*10),w=sin(t*.8+g.id0)*.05*k,b=habla&&!callan?1:.12;h[0].position.x=(g.la+w*.5)*h[0].y0/.6*k
    R(0,0,s*.1*o,w);R(7,-s*q-.04-.3*p*max(0,y),0,-w);R(8,s*q-.04-.3*p*max(0,-y),0,-w);R(9,o*(.2+1.05*max(0,c))+.65*p*max(0,y));R(10,o*(.2+1.05*max(0,-c))+.65*p*max(0,-y));R(1,.17*o+(habla?.05+sin(t*2.3)*.03:sin(t*1.9)*.03)*k,-s*.2*o+(a[7]+sin(t*.9)*.05)*k,-w*1.3)
    R(2,-.1*o+sin(t*.7)*.05+sin(t*4.7)*.06*b,s*.1*o-a[7]*.7*k+sin(t*.43)*(habla?.1:.32)*k,(a[6]+w)*k);for(const l of[0,1]){const q0=(l?-1:1)*s*q*.95,i=l*3,mu=a[i+2]<-.7?b:.12;R(3+l,q0*(1-k)+(a[i]+sin(t*4.1+l*1.3)*.15*mu)*k,0,(l?.07:-.07)*(1-k)+(a[i+1]+(l?1:-1)*sin(t*2.7+l)*.1*mu)*k);R(5+l,(-.3-.5*o)*(1-k)+(a[i+2]+sin(t*5.3+l*2)*.22*mu)*k)}}

  if(pose==='remo'){const r=g.fase||0,k=g.rema||0,u=sin(r)*k;R(1,.1+u*.24);R(2,-.06-u*.14,sin(t*.43)*.2*(1-k));for(const l of[0,1]){R(7+l,-1.42,l?.12:-.12);R(9+l,.95+u*.12)}} // sentado: el cuerpo va y viene con el remo
  if(pose==='timon'){R(3,-1.0+sin(t)*.06,0,.1);R(4,-1.0-sin(t)*.06,0,-.1);R(5,-.4);R(6,-.4)}
  if(pose==='saluda'){R(4,-.2,0,2.55+sin(t*8)*.3);R(6,0,0,sin(t*8)*.35)}
  if(pose==='pesca'){R(1,-.04+sin(t*.9)*.025*aire.f,sin(t*.6)*.04,sin(t*.8)*.03*aire.f);R(3,-1.15,0,.35);R(4,-1.25+sin(t*2)*.05,0,-.1);R(5,-.5);R(6,-.35)}
  // Pescar: aquí solo el cuerpo, firme; las manos las pone pescando() en la caña
  if(pose==='lanza'&&pez){const p=pez.t/LANCE,at=entra_(p,0,.42),ad=entra_(p,.46,.62),fi=entra_(p,.7,1);R(1,-.13*at+.3*ad-.2*fi,-.3*at+.42*ad-.12*fi);R(2,.02,.2*at-.28*ad+.08*fi);R(7,-.12*ad*(1-fi));R(8,.1*at*(1-fi))}
  if(pose==='tira'){const k=entra_(capt.t,0,.2)*(1-entra_(capt.t,.4,.8));R(1,-.05-.24*k,.1*k);R(2,.06);R(7,-.3*k);R(9,.42*k);R(8,-.2*k);R(10,.34*k);g.hunde=.035*k*h[0].y0}
  if(pose==='muestra'){R(1,-.05,.14);R(2,.04,.3,.05)}
  // Coger algo del suelo: con la madera bajan las rodillas; con el coco, la espalda (faenas.js)
  if(pose==='madera'||pose==='coco'){const b=g.dobla||0,c=g.carga||0,M=pose==='madera';R(1,M?.52*b-.13*c:.9*b);R(2,M?-.2*b:-.42*b);for(const l of[7,8]){R(l,M?-.98*b:-.45*b,0,(l===7?-.1:.1)*b);R(l+2,M?1.62*b:.8*b)}if(!M)R(3,.35*b,0,-.07-.2*b);g.hunde=h[0].y0*(M?.34:.08)*b*b}
  // Agacharse, saltar y nadar
  if(pose==='agacha'){R(0,0,s*.08*o);R(7,-.98-s*o*.38);R(8,-.98+s*o*.38);R(9,1.62+.3*o*max(0,c));R(10,1.62+.3*o*max(0,-c));R(1,.62+sin(t*1.9)*.02,-s*.12*o);R(2,-.5+sin(t*.7)*.04,sin(t*.8)*.45*(1-o));R(3,-.75+s*.35*o,0,-.2);R(4,-.75-s*.35*o,0,.2);R(5,-.75);R(6,-.75)}
  if(pose==='salta'){R(1,-.06);R(2,-.12);R(3,-1.2,0,-.85);R(4,-1.2,0,.85);R(5,-.5);R(6,-.5);R(7,-.95);R(9,1.25);R(8,.18);R(10,.95)}
  if(pose==='nada'){const a=t*5.2;R(0,1.36,0,sin(a)*.16);R(1,.05,-sin(a)*.22);R(2,-1.0,sin(a)*.2);R(3,-a,0,-.16);R(4,-a-PI,0,.16);R(5,-.35-.45*max(0,sin(a)));R(6,-.35-.45*max(0,-sin(a)));for(const l of[0,1]){R(7+l,sin(t*11+l*PI)*.3-.05);R(9+l,.22+.2*sin(t*11+l*PI+1))}}
  if(pose==='flote'){const a=t*2.6;R(0,.12);R(1,.04,sin(t*.9)*.1);R(2,-.12,sin(t*.7)*.4);for(const l of[0,1]){const e=l?1:-1;R(3+l,-.95+cos(a)*.18,0,e*(.62+sin(a)*.38));R(5+l,-.5);R(7+l,-.35+sin(a*1.6+l*PI)*.45,0,e*.1);R(9+l,.75+cos(a*1.6+l*PI)*.4)}}
  // Los guardias: firmes con la lanza, recostados en ella, con frío en los pies, o corriendo con la lanza por delante
  if(pose==='cierra'){R(1,.12);R(4,-1.35+sin(t*3)*.06,0,-.05);R(6,-.25)}
  const vela_=pose==='guardia'||pose==='antorcha'
  if(vela_){const k=1-o,m=sin(t*.8);h[0].position.x+=m*.025*k;R(1,.03+.12*o+sin(t*1.9)*.02,sin(t*.42)*.24*k-s*.14*o,-m*.04*k);R(2,-.04,sin(t*.42+.5)*.6*k+sin(t*1.1)*.42*o);R(8,s*q-.02,0,.09*k);R(7,-s*q-.02,0,-.09*k)}
  if(pose==='descansa'){const m=sin(t*.6);h[0].position.x=.07;R(0,0,.12,-.07);R(1,.13+sin(t*1.7)*.03,-.16,-.1);R(2,.05+m*.1,m*.5,.08);R(8,.02,0,.1);R(7,-.34,0,.2);R(9,.42);R(3,-.35,0,-.3);R(5,-1.35)}
  if(pose==='frio'){const p=sin(t*6.5);R(7,-.55*max(0,p));R(9,1.0*max(0,p));R(8,-.55*max(0,-p));R(10,1.0*max(0,-p));h[0].position.x=p*.03;R(1,.12,sin(t*3.2)*.06,-p*.05);R(2,.1,sin(t*.9)*.3);R(3,-.95+sin(t*9)*.05,0,.25);R(5,-1.5)}
  if(pose==='persigue'){R(1,.3,-s*.16*o);R(2,-.22);R(3,s*q*1.1,0,-.16);R(5,-1.1)}
  if(g.lanza&&(vela_||pose==='descansa'||pose==='frio'||pose==='señala'&&g.zurdo))R(4,-.5-s*.1*o,0,pose==='descansa'?-.12:.13),R(6,-1.0);if(pose==='persigue')R(4,-.3-s*.12*o,0,.12),R(6,-1.15)
  if(pose==='rodilla'){R(1,.16);R(3,-1.25+sin(t*1.7)*.06,.25,.1);R(4,-1.25-sin(t*2.1)*.06,-.25,-.1);R(5,-.3);R(6,-.3);R(7,.05);R(9,1.45);R(8,-.05);R(10,1.5);R(2,.12+sin(t*4.7)*.03,sin(t*.8)*.08)}
  // Lo que hace la gente mientras vive: recoger, mirar lejos, atender, martillar, barrer…
  if(pose==='recoge'){const k=suave(.5-.75*cos(t*1.25)),u=sin(t*5)*.1*k;R(1,.1+.95*k,.1*k);R(2,-.35*k+.1,sin(t*.8)*.1);R(3,-.35-.25*k,0,.06);R(5,-.6);R(4,-.95-.35*k+u,0,-.12);R(6,-1.25*(1-k)-.12);R(7,-.75*k);R(9,1.15*k);R(8,-.3*k);R(10,.75*k);g.hunde=.13*k}else if(!['madera','coco','tira'].includes(pose))g.hunde=0
  if(pose==='señala'){const z=g.zurdo;R(1,.08,z?.1:-.1);R(2,-.05,.08);R(z?3:4,-1.52+sin(t*7)*.04,0,z?.03:-.03);R(z?5:6,-.06);if(!z){R(3,-1.0,0,-.15);R(5,-1.0)}}
  if(pose==='otea'){if(g.lanza){R(4,-.5,0,.13);R(6,-1.0)}const w=sin(t*.7)*.42;R(1,-.02,w);R(2,-.08,w*.6);for(const l of g.lanza?[0]:[1]){R(3+l,-2.05,l?-.3:.3,l?.12:-.12);R(5+l,-1.75)}if(!g.lanza){R(3,-.1,0,-.16);R(5,-.9)}}
  if(pose==='estira'){const k=suave(.75+.6*sin(t*1.6));R(1,-.2*k,0,sin(t*1.6)*.1);R(2,-.3*k);R(3,-2.95*k,0,.12);R(4,-2.95*k,0,-.12);R(5,-.5+.3*k);R(6,-.5+.3*k)}
  if(pose==='atiende'){const w=sin(t*.9);R(1,.14+sin(t*2.2)*.04,w*.32);R(2,.16,w*.3);R(3,-1.02+sin(t*2.6)*.22,.15);R(5,-.6-sin(t*2.6)*.25);R(4,-1.02-sin(t*2.3)*.22,-.15);R(6,-.6+sin(t*2.3)*.25)}
  if(pose==='martilla'){const k=max(0,sin(t*5.2))**.6;R(1,.24-.16*k);R(2,.16);R(3,-.75,.3);R(5,-.75);R(4,-.95-1.15*k);R(6,-.4-.9*k)}
  if(pose==='barre'){const w=sin(t*2.6);R(1,.2,w*.36);R(2,.15,-w*.2);R(3,-.95,.35);R(4,-.7+w*.12,-.3);R(5,-.75);R(6,-.45)}
  if(pose==='remueve'){R(1,.18,sin(t*2)*.1);R(2,.2);R(4,-1.05+cos(t*2.8)*.16,sin(t*2.8)*.32);R(6,-.35);R(3,-.4,0,-.25);R(5,-1.3)}
  if(pose==='come'||pose==='bebe'){const k=suave(.5+.8*sin(t*(pose==='come'?2.4:1.5)));R(2,pose==='bebe'?-.34*k:.06+sin(t*11)*.05*k,0);R(4,-.75-.62*k,-.35*k,-.12);R(6,-.85-1.12*k);R(3,-.42,0,.06);R(5,-.75)}
  if(pose==='susto'){R(1,-.3+sin(t*8)*.14,sin(t*5)*.12,sin(t*6.3)*.24);R(2,-.22,sin(t*7)*.3);R(3,-1.75+sin(t*12)*.5,0,-.62);R(4,-1.75+cos(t*11)*.5,0,.62);R(5,-.55);R(6,-.55)}
  // Con la antorcha encendida, el brazo izquierdo es solo para ella
  if(g.tea?.visible&&pose!=='susto'){R(3,-.78+s*.07*o+sin(t*1.3)*.03,0,-.2);R(5,-1.12)}
  // Sentado: en un banco (asiento) o en el suelo
  if(g.asiento){h[0].position.x=0;const u=pose==='susto'?.5+sin(t*10)*.25:0;R(0);for(const l of[0,1]){R(7+l,-1.46-u*.5,l?.1:-.1);R(9+l,1.36-u*1.4+sin(t*.8+l*2)*.04)}if(!pose){R(3,-.45,0,.07);R(4,-.45,0,-.07);R(5,-.8);R(6,-.8);R(1,.07+sin(t*1.9)*.03,sin(t*.31)*.12)}}
  if(pose==='sienta'){R(0);h[0].position.x=0;R(1,.2+sin(t*1.9)*.035);R(2,-.02+sin(t*.5)*.07,sin(t*.37)*.42);R(3,-.86,0,.14);R(4,-.86,0,-.14);R(5,-.42);R(6,-.42);R(7,-2.0,0,-.12);R(8,-1.9+sin(t*.9)*.04,0,.12);R(9,1.5);R(10,1.36)}
  // La capa es tela: cuelga derecha aunque el cuerpo se incline, el viento de correr la levanta, y al girar se queda atrás. Sentado, la punta descansa en el suelo
  {const n=min(1,dt*7),gi=dt?clamp(wrap(g.rotation.y-(g.gy??g.rotation.y),PI*2)/dt,-6,6):0;g.gy=g.rotation.y;const wf=E.dentro?.05:aire.f,th=g.rotation.y+(g.parent&&g.parent!==scene?g.parent.rotation.y:0),vz=wf*cos(th+PI/2-aire.a),vx=wf*cos(th-aire.a),py=g.position.y,vy=dt&&abs(py-(g.py??py))<.6?clamp((py-(g.py??py))/dt,-4,4):0;g.py=py // vz: de frente; vx: de lado; vy: al caer, la capa sube, y al saltar se pega
    const a=max(.05,.07-h[1].rotation.x+max(0,vz)*.3-max(0,vy)*.06)+.3*o+max(0,-vy)*.27+sin(t*2.3)*.02+sin(t*5.1)*.05*wf;g.c1=(g.c1??a)+(a-(g.c1??a))*n;const b=pose==='remo'||pose==='sienta'||g.asiento?.5:pose==='agacha'?.5:pose==='rodilla'?.35:.26*o+max(0,-vy)*.16+max(0,vz)*.16+(g.c1-a)*.9+sin(t*2.9+g.f)*(.035+.1*o);g.c2=(g.c2??b)+(b-(g.c2??b))*min(1,dt*9);g.c3=(g.c3||0)+(gi*.07-(g.c3||0))*n
   g.c4=(g.c4||0)+(vx*.2-(g.c4||0))*n;R(11,g.c1,0,g.c4+g.c3*.5+sin(t*1.4)*.03);R(14,g.c2*.6,0,g.c4*.8+g.c3*.7+sin(t*2.1+1)*(.02+.03*o));g.c5=(g.c5||0)+(g.c2-(g.c5||0))*min(1,dt*5);R(15,g.c5*.6+sin(t*4.1+g.f*.5)*(.03+.09*(o+.6*wf)),0,g.c4*.5+g.c3*.6+sin(t*3.3)*(.02+.05*o))} // la punta llega tarde: así ondea
  g.baja=(g.baja||0)+((pose==='sienta'?h[0].y0*.77:g.asiento?max(0,h[0].y0-.23):pose==='rodilla'?.21:pose==='agacha'?h[0].y0*.34:pose==='remo'?.27:0)-(g.baja||0))*min(1,dt*(pose==='sienta'?4:7));h[0].position.y-=g.hunde;h[0].position.y-=g.baja
  // Al caer y al frenar las rodillas ceden un poco y el cuerpo vuelve a su altura; al girar, la cabeza va primero
  if(dt&&suelto()&&!g.asiento&&!SIN_PIES.has(pose)){const fr=o-min(1,v/3.4)>.35;g.rv=(g.rv||0)-(g.pose==='salta'?3.2:0)-(fr&&!g.fr?1.6:0);g.fr=fr;g.rv+=(-(g.rb||0)*220-g.rv*18)*dt;g.rb=(g.rb||0)+g.rv*dt
    const b=clamp(g.rb,-.14,.012),k=b<0?Math.acos(max(.5,1+b/h[0].y0)):0;h[0].position.y+=b;for(const l of[7,8]){h[l].rotation.x-=k;h[l+2].rotation.x+=2*k}h[1].rotation.x-=b*.7;h[1].rotation.z-=g.c3*.16*o;h[2].rotation.y+=g.c3*.6}else g.rb=g.rv=0
  // La boca se abre al hablar; los ojos parpadean cada tanto
  h[12].scale.y=g.dice||pose==='habla'&&!callan?.25+.75*abs(sin(t*9.7)*cos(t*5.9+1)):.2;h[13].scale.y=(t*.9+g.id0)%3.6<.12?.12:1
  // De una pose a otra se pasa en un cuarto de segundo, no de golpe
  if(pose!==g.pose){if(g.pose!==undefined){g.de=h.map(q=>q.ultimo?.clone()||q.quaternion.clone());g.mez=0;g.antes=g.pose}g.pose=pose}
  if(g.de){g.mez+=dt*(pose==='sienta'?2:suelto()&&(LENTAS.has(pose)||LENTAS.has(g.antes))?2.8:4);if(g.mez<1)h.forEach((q,i)=>q.quaternion.copy(g.de[i].clone().slerp(q.quaternion,suave(g.mez))));else g.de=null}
  for(const q of h)(q.ultimo||=new T.Quaternion).copy(q.quaternion)
  if(g.lanza||g.tea)empunar(g,o,dt,pose)
  {const n=floor(g.f/PI);if(n!==g.pi_){if(v>.3&&g.pi_!==undefined&&pose!=='salta'&&pose!=='nada')pisada(g,n%2?1:-1,g.scale.x*1.75);g.pi_=n}}
}
// La lanza parada en el suelo, o apuntando; la antorcha siempre con el fuego hacia arriba
const eQ=new T.Euler(0,0,0,'YXZ'),eK=new T.Quaternion()
function empunar(g,o,dt,pose){const n=dt?min(1,dt*9):1,meta=pose==='señala'&&!g.zurdo?1.3:pose==='persigue'?1.02:pose==='descansa'?-.13:.03+.1*o;g.lp=(g.lp??meta)+(meta-(g.lp??meta))*n;g.getWorldQuaternion(mQ);eQ.setFromQuaternion(mQ);const giro=eQ.y
  for(const l of[0,1]){const q=l?g.lanza:g.tea,H=g.h[5+l];if(!q?.visible)continue;H.updateWorldMatrix(true,false);H.getWorldQuaternion(mQ).invert();q.quaternion.copy(mQ).multiply(eK.setFromEuler(eQ.set(l?g.lp:.1+.22*o,giro,l&&pose==='persigue'?-.12:0)));const s=q.scale.x;q.position.copy(B2[l]).multiplyScalar(s)
    // El pie de la lanza nunca atraviesa el piso: la mano corre por el palo
    if(l){mP.copy(q.position).applyMatrix4(H.matrixWorld);const k=cos(g.lp),sube=g.position.y+.02+.05*o*(1+abs(sin(g.f)))-(mP.y-s*1.01*k);if(k>.8)q.position.addScaledVector(mP.set(0,1,0).applyQuaternion(q.quaternion),clamp(sube/k,-.35,.6))}
    else if(q.fuego){const u=t0_()*9+g.id0*4;q.fuego.scale.set(1+sin(u*1.7)*.1,1+sin(u)*.12+sin(u*2.3)*.09,1+cos(u*1.3)*.1);q.fuego.rotation.set(sin(u*.7)*.12-.25*o,0,sin(u*.9)*.14)}}}
const t0_=()=>luzU.uT.value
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
// La tortuga. Huesos: cuerpo, cabeza, aletas de adelante y de atrás. Nada como las de verdad: las de adelante baten juntas y luego se deja llevar
const H_TOR=[[-1,0,.2,0],[0,1.1,.2,0],[0,.95,.1,-.72],[0,.95,.1,.72],[0,-.82,.06,-.66],[0,-.82,.06,.66]]
function nadar(g,v,dt){const o=g.v=(g.v||0)+(min(1,v/4)-(g.v||0))*min(1,dt*2.5),t=luzU.uT.value;g.f=(g.f||0)+dt*(1.5+o*2.7);const s=sin(g.f),a=s>0?s**.7:-((-s)**1.4)*.7,k=.42+o*.4;[1,-1].forEach((l,i)=>{g.h[2+i].rotation.set(l*a*k,-l*(cos(g.f)*.3-.12)*(.4+o),0);g.h[4+i].rotation.set(l*sin(g.f*.5+i*PI)*.24,l*sin(g.f*.5+i*PI)*.32,0)});g.h[1].rotation.set(0,sin(t*.6)*.32*(1-o*.6),.1*sin(t*.9)+.05*cos(g.f)*o);g.h[0].position.y=g.h[0].y0+(cos(g.f)*.07*o+sin(t*.8)*.03);g.h[0].rotation.set(sin(t*.5)*.03,0,-cos(g.f-.6)*.055*o)}
// Lobezno blanco. Huesos: cuerpo, cabeza, 4 patas, cola
const H_LOBO=[[-1,0,.34,0],[0,.27,.44,0],[0,.2,.3,.1],[0,.2,.3,-.1],[0,-.22,.3,.1],[0,-.22,.3,-.1],[0,-.32,.42,0]]
function lobito(){const b=new Build(),c='#eef3fb';b.piel(pieza('lobito'),c);b.h=1;b.add(SP(8),D,.632,.523,0,.026,.022,.026);for(const s of[-1,1])b.add(SP(8),D,.507,.592,s*.068,.02,.024,.014);b.h=0;const o=b.done(scene,H_LOBO);o.f=0;o.v=0;return o}
function trotar(g,v,dt){const o=g.v+=(min(1,v/3)-g.v)*min(1,dt*8),t=luzU.uT.value;g.f+=dt*(v?6+v*3:0);const s=sin(g.f);[1,-1,-1,1].forEach((k,i)=>g.h[2+i].rotation.z=k*s*.75*o);g.h[0].position.y=g.h[0].y0+abs(cos(g.f))*.05*o;g.h[6].rotation.y=sin(t*(o>.2?11:7))*.5;g.h[1].rotation.z=sin(t*.9)*.1;g.h[1].rotation.y=sin(t*.5)*.4*(1-o);{const n=floor(g.f/PI*2);if(n!==g.pi_){g.pi_=n;if(v)huellita(g,n%2?1:-1)}}}
// ---------- Barcos
const mallaT=t=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t,3));g.computeVertexNormals();return g}
function hull(L,Wd,H){ // casco: tres tablones de costado, borda y cubierta
  const pts=[],N=22;for(let i=0;i<=N;i++){const u=i/N;pts.push([-L/2+L*u,Wd/2*(u<.5?.82+.18*u*2:cos((u-.5)*PI))])}
  const loop=[...pts,...pts.slice(0,-1).reverse().map(([x,z])=>[x,-z])],sheer=x=>.22*H*(2*x/L)**2+(x>0?.25*H*(2*x/L)**3:0),ring=(s,y,sh)=>loop.map(([x,z])=>[x*s+(s<1?-L*.03:0),y+sheer(x)*(sh||0),z*s])
  const band=(a,b)=>{const t=[];a.forEach((p,i)=>{const j=(i+1)%a.length;t.push(...p,...a[j],...b[i],...a[j],...b[j],...b[i])});return suaviza(mallaT(t))}
  // El costado son tablas montadas una sobre otra, con la panza curva
  const F=[[-.55,.7,0],[-.24,.84,0],[.04,.915,0],[.28,.955,.1],[.5,.98,.45],[.72,.995,.75],[.93,1.005,1]],tabla=i=>{const [y0,s0,h0]=F[i],[y1,s1,h1]=F[i+1];return[band(ring(s0+.022,H*y0,h0),ring(s1+.002,H*(y1+.015),h1)),...(i?[band(ring(s0-.01,H*(y0+.01),h0),ring(s0+.022,H*y0,h0))]:[])]},cap=r=>{const t=[];r.forEach((p,i)=>t.push(-L*.1,r[4][1],0,...p,...r[(i+1)%r.length]));return mallaT(t)}
  const v=ring(.9,H,1),d=ring(.9,H*.72)
  return{tablas:[0,1,2,3,4,5].map(tabla),rim:band(ring(1.035,H*.91,1),ring(1.055,H*1.0,1)),rim2:band(ring(1.055,H*1.0,1),ring(1.02,H*1.05,1)),rim3:band(ring(1.02,H*1.05,1),ring(.9,H*1.04,1)),inn:band(v,d),deck:cap(d),tapa:cap(ring(1.03,H*1.03,1)),y:H*.72}}
const sail=(w,h,bulge)=>{const g=new T.PlaneGeometry(w,h,10,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h,x=p.getX(i)/w;p.setXYZ(i,bulge*cos(y*PI)*(1-1.6*x*x),p.getY(i)+(y<-.4?.06*h*(1-4*x*x):0),p.getX(i)*(1-.05*cos(y*PI)))}g.computeVertexNormals();return g.toNonIndexed()}
// Una bandera al viento
// Ropa tendida entre dos postes
const telaG=()=>pr('bandera2',()=>{const g=new T.PlaneGeometry(1,1,6,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i);p.setXYZ(i,p.getX(i)*(1-.1*v),p.getY(i),sin(p.getX(i)*9+v*2)*.06*(.4+v))}g.computeVertexNormals();return suelta(g,(x,y)=>.5-y)})
function tendedero(b,x,z,l,r=0){const y=SUELO,li=b.liso;b.liso=1;const c=cos(r),s=sin(r),en=u=>[x+c*u,z-s*u];for(const e of[-1,1]){const [a,d]=en(e*l/2);b.add(CY(.8,1,7),WD,a,y+.85,d,.05,1.7,.05,0,0,e*.04)}for(let i=0;i<6;i++){const u=(i-2.5)/6*l,[a,d]=en(u),k=(i-2.5)/3;b.add(CY(1,1,5),'#d9c39a',a,y+1.45+k*k*.17,d,.012,l/5.7,.012,0,r,PI/2+k*.11)}for(let i=0;i<4;i++){const [a,d]=en((i-1.5)*l/4.6),h=.42+rnd(x+i)*.24;const g=telaG();b.add(g,['#fdf0d5','#d8674a','#6fb3c9','#ffc857','#e8e0d0'][(i+abs(round(x)))%5],a,y+1.43-h/2,d,l/5.6,h,1,0,r)}b.liso=li}
const bandera=()=>pr('bandera',()=>{const g=new T.PlaneGeometry(1,1,10,3).toNonIndexed(),p=g.attributes.position;g.vuela=[];for(let i=0;i<p.count;i++){const k=.5-p.getX(i);g.vuela.push(k);p.setXYZ(i,0,p.getY(i)*(1-.22*k),0)}g.toNonIndexed=()=>g;return g})
const ARR=new T.Vector3(0,1,0),cabo=(b,x,y,z,u,v,w,r=.018,c='#3a2a24')=>{const d=new T.Vector3(u-x,v-y,w-z),l=d.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(ARR,d.normalize()));return b.add(CY(1,1,4),c,(x+u)/2,(y+v)/2,(z+w)/2,r,l,r,e.x,e.y,e.z)}
function ship(b,L,o={}){const Wd=o.w||L*.36,H=o.h||L*.17,q=hull(L,Wd,H),c=o.c||[WK,WD,WL,'#d99a5b'];q.tablas.forEach((l,i)=>l.forEach((g,e)=>b.add(g,e?c[0]:i<3?tono2(c[0],[.86,1,.92][i]):tono2(c[1],[1,.88,1.12][i-3]),0,0,0)));b.add(q.rim3,c[2],0,0,0).add(q.rim,c[2],0,0,0).add(q.rim2,c[2],0,0,0).add(q.inn,c[1],0,0,0).add(q.deck,c[3],0,0,0);b.casco=[L,Wd,H];if(b.y>-.2)b.tapar(q.tapa)
  const y=q.y,masts=o.masts||[0],mh=o.mh||L*.72,sc=o.sail||CR
  for(let i=-3;i<=3;i++)b.box(tono2(c[3],i%2?.8:.9),-L*.07,y+.004,i*Wd*.105,L*(.72-abs(i)*.05),.012,.025)
  if(o.cabin!==0){const cl=L*.2,ch=H*.95,X=-L*.37;b.box(c[1],X,y,0,cl,ch,Wd*.72).box(c[2],X,y+ch,0,cl*1.12,.1,Wd*.82).box(c[0],X,y+ch+.1,0,cl*.95,.05,Wd*.66);for(const s of[-1,1]){b.lit('#ffd27a',X,y+ch*.55,s*Wd*.362,cl*.35,ch*.35,.04).box(c[2],X,y+ch*.32,s*Wd*.365,cl*.45,.05,.06);for(const k of[-1,1])b.box(c[2],X+k*cl*.46,y,s*Wd*.36,.08,ch,.08)}b.lit('#ffd27a',X+cl/2,y+ch*.5,0,.04,ch*.5,Wd*.16)}
  for(const m of masts){const k=m===0||masts.length===1?1:.82,h=mh*k,w=Wd*1.25*k,S=sail(w*.95,h*.52,L*.07);b.add(CY(.7,1,9),WK,m*L,y+h/2,0,L*.014,h,L*.014);b.add(CY(1,1,7),WK,m*L,y+h*.88,0,.06,w,.06,PI/2);b.add(CY(1,1,7),WK,m*L,y+h*.35,0,.06,w,.06,PI/2);if(o.velas){const f=o.stripe?[-.3,0,.3]:[];o.velas.push([[S,...f.map(s=>sail(w*.13,h*.52,L*.07*(1-1.6*s*s)))],[sc,...f.map(()=>o.stripe)],m*L+.05,y+h*.6,[0,...f.map(s=>s*w)],h*.52])}else{const F=s=>(x,y,z)=>.8*cos(y/h/.52*PI)*(1-1.6*(z/w+s)**2);b.add(suelta(S,F(0)),sc,m*L+.05,y+h*.6,0);if(o.stripe)for(const s of[-.3,0,.3])for(const d of[.1,0])b.add(suelta(sail(w*.13,h*.52,L*.07*(1-1.6*s*s)),F(s)),o.stripe,m*L+d,y+h*.6,s*w)}
    for(const s of[-1,1]){cabo(b,m*L,y+h*.9,0,m*L-L*.09,H,s*Wd*.47);cabo(b,m*L,y+h*.9,0,m*L+L*.07,H,s*Wd*.47)}
    if(o.nest!==0&&m===masts[0])b.add(CY(1,.75,10),WD,m*L,y+h*.95,0,L*.045,L*.05,L*.045).add(CY(1,1,10),WL,m*L,y+h*.95+L*.025,0,L*.049,.04,L*.049);b.add(bandera(),o.flag||'#e4572e',m*L,y+h*1.02+.18,0,.74,.4,.8)}
  if(masts.length)cabo(b,L*.6,H*1.55,0,masts[0]*L,y+mh*.85,0);b.add(CY(.6,1,7),WK,L*.53,H*1.4,0,.05,L*.24,.05,0,0,-1.27);if(o.guns)for(let i=0;i<o.guns;i++)for(const s of[-1,1])b.add(CY(.8,1,9),o.gc||'#2b2f42',-L*.26+i*L*.1,H*.62,s*Wd*.47,.1,.5,.1,PI/2*s).box(c[0],-L*.26+i*L*.1,H*.42,s*Wd*.475,.28,.28,.05);return y}
// Duelas con panza, una junto a otra, y aros de hierro
const duelas=()=>pr('duelas',()=>{const N=14,F=[0,.25,.75,1.25,1.75,2],R=y=>.64+.135*(1-(y-1)**2),t=[],c=[];for(let i=0;i<N;i++)for(let j=0;j<5;j++){const V=(u,y)=>{const a=(i+u)/N*PI*2,r=R(y)*(u===.5?1.02:.985);return[cos(a)*r,y,sin(a)*r]},q=.86+rnd(i*7)*.28;for(const u of[0,.5]){const A=V(u,F[j]),B=V(u+.5,F[j]),C=V(u+.5,F[j+1]),D_=V(u,F[j+1]);t.push(...A,...D_,...C,...A,...C,...B);for(const s of u?[1,1,.7,1,.7,.7]:[.7,.7,1,.7,1,1])c.push(q*s,q*s,q*s)}}const g=suaviza(mallaT(t));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g})
const barrel=(b,x,y,z,s=.3)=>{b.add(duelas(),WL,x,y,z,s);for(const [k,r] of[[.3,.742],[.72,.785],[1.28,.785],[1.7,.742]])b.add(CY(1,1,14),'#4a4f63',x,y+s*k,z,s*r,s*.1,s*r);return b.add(CY(1,1,14),WD,x,y+s*1.93,z,s*.62,.02,s*.62)}
const crate=(b,x,y,z,s=.5,r=0)=>{b.box(WL,x,y,z,s*.94,s*.96,s*.94,r);const co=cos(r),si=sin(r);for(const k of[0,.84])b.box(WD,x,y+s*k,z,s*1.02,s*.15,s*1.02,r);for(const u of[-1,1])for(const v of[-1,1])b.box(WD,x+(u*co+v*si)*s*.45,y,z+(-u*si+v*co)*s*.45,s*.13,s*.98,s*.13,r);return b}
// ---------- Casas. Cada ventana se apunta en VENTANAS ([x,y,z,hacia dónde mira,ancho,alto]) para que su luz caiga en la calle y en el agua
const VENTANAS=[]
const PUERTAS=[]
function ventana(b,x,y,z,w,h,lado,suelo,pos='#2f7f86'){const X=lado.endsWith('x'),e_=lado[0]==='-'?-1:1,f=(c,u,v,a,e,g)=>X?b.box(c,x+g*e_,y+v,z+u,.06,e,a):b.box(c,x+u,y+v,z+g*e_,a,e,.06);X?b.add(BX(),'#ffd27a',x,y+h/2,z,.05,h,w,0,0,0,2):b.add(BX(),'#ffd27a',x,y+h/2,z,w,h,.05,0,0,0,2)
  f(WK,0,-.05,w+.12,.06,.03);f(WK,0,h,w+.12,.05,.02);f(WK,0,0,.035,h,.02);f(WK,0,h*.5,w,.03,.02);if(pos)for(const s of[-1,1])f(tono2(pos,.9+s*.1),s*(w*.5+.08),-.02,.12,h+.05,.03);{const [a,e]=b.en(x,z);VENTANAS.push([a,y+h/2,e,b.r+(X?PI/2:0)+(e_<0?PI:0),w,y-suelo])}}
// La puerta queda apuntada: por ella se entra (casas.js). [x,y,z,hacia dónde mira,cuál es,qué hay dentro]
function puerta(b,x,y,z,w,H,c,arco,tipo,id){b.box(WD,x,y,z,w+.12,H+.05,.06);if(arco)b.add(CY(1,1,16),WD,x,y+H,z,(w+.12)/2,.06,(w+.12)*.42,PI/2).add(CY(1,1,16),c,x,y+H-.01,z+.02,w/2,.05,w*.34,PI/2);else b.box(WD,x,y+H,z+.02,w+.24,.1,.12);for(const s of[-1,1])b.box(tono2(c,1+s*.09),x+s*w*.25,y,z+.02,w*.485,H,.05);for(const v of[.2,.72])b.box('#3a3038',x,y+H*v,z+.045,w*.9,.035,.02);b.add(SP(6),'#ffc857',x+w*.12,y+H*.48,z+.07,.03).box('#8b8fa6',x,y-.02,z+.15,w+.16,.09,.28);const [a,e]=b.en(x,z);PUERTAS.push([a,y,e,b.r,id,tipo,w*b.s,H*b.s,c])}
// Flores en la ventana
function jardinera(b,x,y,z,w,k){b.box(WD,x,y-.13,z+.1,w+.1,.1,.14);for(let i=0;i<4;i++){const u=x+(i-1.5)*w/3.6;b.add(mataG(i%2,1),'#5fae66',u,y-.03,z+.11,.085,.1,.07).add(SP(5),['#e4576e','#ffc857','#ffffff','#e88d67'][(i+k)%4],u,y+.06,z+.13,.035)}}
// Techo de tejas: filas que se montan una sobre otra, cada teja con su tono, con la caída un poco hundida
function techo(b,x,y,z,w,c,s){const t=[],cs=[],A=w*.6,B=w*.57,H=w*.74,L=w*.13,F=6,C=new T.Color(c),px=w*.04*(rnd(s)-.5)
  const P=(u,k,o)=>{const hx=A*(1-k)+L*k+o,hz=B*(1-k)+.015*k+o,p=((u%1)+1)%1*4,l=floor(p),v=(p-l)*2-1,[X,Z]=[[v,1],[1,-v],[-v,-1],[-1,v]][l],e=1-.17*(hypot(X,Z)-1)/.414;return[X*hx*e+px*k,H*(k*.62+k*k*.38)+o*.3,Z*hz*e]}
  for(let f=0;f<F;f++){const k0=f/F,k1=min(1,(f+1.12)/F),M=max(4,round(4.6*(1-k0*.72)*w/.34/4)*4);for(let i=0;i<M;i++){const u0=(i+(f%2?.5:0))/M,q=.84+rnd(s+f*31+i*7)*.3,j=rnd(i*3+f+s)*.018
    for(let e=0;e<2;e++){const a=u0+e/2/M,d=u0+(e+1)/2/M,h=v=>v?.034:.004,p0=P(a,k0-.02-(e?.018:0),.03+h(e)+j),p1=P(d,k0-.02-(e?0:.018),.03+h(1-e)+j),p2=P(d,k1,h(1-e)*.6),p3=P(a,k1,h(e)*.6);t.push(...p0,...p1,...p2,...p0,...p2,...p3);for(const v of[1,1,.62,1,.62,.62])cs.push(C.r*q*v,C.g*q*v,C.b*q*v)}}}
  const g=mallaT(t);g.setAttribute('color',new T.Float32BufferAttribute(cs,3));const li=b.liso;b.liso=1;b.add(g,'#fff',x,y,z);b.liso=li;b.box(tono2(WD,.8),x,y-.03,z,A*1.94,.07,B*1.94);b.add(SP(8),tono2(c,.72),x+px,y+H+.01,z,L*1.25,.05,.06)}
const CHIMENEAS=[]
// Paredes de barro: esquinas redondas, el pie más ancho y la cara con un poco de panza. Nada de cajas
function barro(w,h,d,k=0,pie=.07){const N=36,t=[],R=h<.35?[[0,1],[.75,1],[1,.97],[1,0]]:[[0,1+pie],[.1,1+pie*.3],[.35,.985],[.72,.99],[.88,1],[1,1.015],[1,0]],V=([y,s],i)=>{const a=(i%N)/N*PI*2,c=cos(a),n=sin(a),f=v=>Math.sign(v)*abs(v)**(2/7),q=s*(1+sin(a*2+k+y*2.3)*.012*(y<1?1:0));return[f(c)*w/2*q,y*h,f(n)*d/2*q]};for(let j=0;j<R.length-1;j++)for(let i=0;i<N;i++){const A=V(R[j],i),B=V(R[j],i+1),C=V(R[j+1],i),E=V(R[j+1],i+1);t.push(...A,...C,...B,...B,...C,...E)}const g=suaviza(mallaT(t));if(h>=.35)rincones(g,(x,y,z)=>{const u=2*abs(x)/w,v=2*abs(z)/d;return min(1,.8*suave((y/h-.72)/.28)+.55*suave(1-y/(h*.35))+.6*suave((min(u,v)-.72)/.24))});g.toNonIndexed=()=>g;return g}
// Techo a dos aguas: la cumbrera va del frente al fondo, y por delante se ve el triángulo de la pared
function techoDos(b,x,y,z,w,d,c,pared_,s,alto=.6){const A=w*.6,B=d/2+.17,H=w*alto,F=6,M=max(4,round(d*2.4)),C=new T.Color(c),t=[],cs=[],P=(l,k,v,o)=>[l*(A*(1-k)+o*.5),H*k-.05*sin(k*PI)+o,v]
  for(const l of[-1,1])for(let f=0;f<F;f++)for(let i=-(f%2);i<M;i++){const k0=f/F-.03,k1=min(1,(f+1.12)/F),q=.84+rnd(s+f*31+i*7+l+9)*.3,j=rnd(i*3+f+s)*.016,o_=(f%2?.5:0)/M;for(let e=0;e<2;e++){const u=v=>clamp(-B+(v+o_)*2*B,-B,B),a=u((i+e/2)/M),n=u((i+(e+1)/2)/M),h=v=>v?.036:.004,p0=P(l,k0,a,.03+h(e)+j),p1=P(l,k0,n,.03+h(1-e)+j),p2=P(l,k1,n,h(1-e)*.6),p3=P(l,k1,a,h(e)*.6);l>0?t.push(...p0,...p2,...p1,...p0,...p3,...p2):t.push(...p0,...p1,...p2,...p0,...p2,...p3);for(const v of l>0?[1,.62,1,1,.62,.62]:[1,1,.62,1,.62,.62])cs.push(C.r*q*v,C.g*q*v,C.b*q*v)}}
  const g=mallaT(t);g.setAttribute('color',new T.Float32BufferAttribute(cs,3));const li=b.liso;b.liso=1;b.add(g,'#fff',x,y,z);b.add(CY(1,1,8),tono2(c,.72),x,y+H+.01,z,.06,B*2,.06,PI/2);b.liso=li
  for(const l of[-1,1]){b.add(mallaT(l>0?[-w/2,0,0,w/2,0,0,0,H*.86,0]:[w/2,0,0,-w/2,0,0,0,H*.86,0]),pared_,x,y-.02,z+l*d/2);const L=hypot(A,H);for(const e of[-1,1])b.box(WD,x+e*A/2,y+H/2-.09,z+l*(B-.03),L,.09,.06,0,-e*atan2(H,A))}return H}
const PINTADAS=['#5a3326','#2f5d62','#7a3b2e','#3d4f78','#4c6b3f']
// Cada casa sale distinta: una o dos plantas, techo de cuatro o de dos aguas, vigas a la vista, balcón, toldo, flores, porche. La puerta y las ventanas de un mismo piso nunca se pisan
function house(b,x,y,z,w,h,c,r=0,rf='#b5432e',k=x*3+z*7,tipo){if(r){const q=[b.x,b.y,b.z,b.r,b.s];b.at(x,0,z,r);house(b,0,y,0,w,h,c,0,rf,k,tipo);return b.at(...q)}
  const R=i=>rnd(k*1.31+i*5.7);h+=h>=1.9?.42:.12;const d=w*.9,o=tono2(c,.82),dos=h>2.1,f=z+d/2,m=R(1)>.5?1:-1,px=x+m*w*.23,vx=x-m*w*.22,h1=dos?h*.52:h,H=min(h1*.78,1.14),pw=min(w*.27,.68),post=['#2f7f86','#7a4b9a','#3f6f4a','#a34c4c',''][floor(R(12)*5)];tipo||=R(10)<.12?'taller':R(10)<.23?'tienda':R(10)<.31?'taberna':'casa'
  b.add(barro(w+.16,.2,d+.16,k),'#8b8fa6',x,y-.02,z).add(barro(w,h,d,k),c,x,y,z);for(const u of[-1,1])for(const v of[-1,1])b.add(CY(.82,1,7),WD,x+u*w*.462,y+h/2,z+v*d*.462,.075,h,.075);b.add(barro(w+.09,.13,d+.09,k),WD,x,y+h-.1,z);if(dos)b.add(barro(w+.08,.11,d+.08,k),WD,x,y+h1,z)
  if(dos&&R(2)>.4){for(const u of[0,m*.0+.001]){if(!u)b.box(WD,x,y+h1,f+.012,.09,h-h1,.05)}for(const e of[-1,1]){b.box(WD,x+w/2+.012,y+h1,z+e*d*.2,.05,h-h1,.09);b.add(BX(),WD,x+e*w*.42,y+(h1+h)/2,f+.012,.07,(h-h1)*.98,.04,0,0,e*.22)}}
  let gh=0;if(R(3)>.45){gh=techoDos(b,x,y+h-.03,z,w,d,rf,R(4)>.5?o:c,k);const q=w*.105,Y=y+h+gh*.3;b.add(CY(1,1,14),WK,x,Y,f+.01,q*1.28,.05,q*1.28,PI/2).add(CY(1,1,14),'#ffd27a',x,Y,f+.025,q,.05,q,PI/2,0,0,2).box(WK,x,Y-q,f+.04,.03,q*2,.04).box(WK,x,Y-.015,f+.04,q*2,.03,.04)}else techo(b,x,y+h-.05,z,w,rf,k)
  if(R(5)>.4){const cx=x-m*w*.27,cz=z-d*.2;{const [a,e]=b.en(cx,cz);CHIMENEAS.push([a,y+h+w*.68,e])};b.box('#8b8fa6',cx,y+h+w*.06,cz,.26,w*.56,.26).box('#6b6f8a',cx,y+h+w*.6,cz,.34,.08,.34)}
  const [ide,ido]=b.en(x,z);puerta(b,px,y,f+.01,pw,H,PINTADAS[floor(R(6)*5)],R(7)>.45,tipo,round(ide)+'_'+round(ido))
  // Planta baja: una ventana ancha del otro lado de la puerta
  const vh=min(h1*.4,.54),vy=y+h1*.36,vw=w*(tipo==='tienda'?.3:.25);ventana(b,vx,vy,f+.01,vw,vh,'z',y,tipo==='tienda'?'':post)
  if(tipo==='tienda'||R(8)>.74){for(let i=0;i<4;i++)b.add(toldo(),i%2?CR:rf,vx+(i-1.5)*vw*.36,vy+vh+.16,f+.3,vw*.36,.62,.6)}else if(R(8)>.3)jardinera(b,vx,vy,f,vw,floor(k))
  if(dos){const uh=min((h-h1)*.5,.46),uy=y+h1+(h-h1)*.26;for(const u of[px,vx])ventana(b,u,uy,f+.01,w*.18,uh,'z',y,post)
    if(R(9)>.62){b.box(WL,x,y+h1+.02,f+.2,w*.92,.07,.42);for(let i=0;i<=6;i++)b.box(WD,x+(i/6-.5)*w*.88,y+h1+.09,f+.38,.045,.3,.045);b.box(WD,x,y+h1+.38,f+.38,w*.94,.05,.07);for(const e of[-1,1])b.box(WD,x+e*w*.4,y+h1-.24,f+.12,.07,.3,.07,0,0)}else if(R(9)>.3)for(const u of[px,vx])jardinera(b,u,uy,f,w*.18,floor(k+u))
    ventana(b,x+w/2+.01,uy,z+d*.02,w*.2,uh,'x',y,post)}
  else if(R(9)>.6){b.add(BX(),rf,px,y+H+.2,f+.27,pw+.42,.06,.66,.38);for(const e of[-1,1])b.add(CY(1,1,7),WD,px+e*(pw/2+.15),y+(H+.08)/2,f+.52,.035,H+.08,.035)}
  // Los costados y el fondo también son casa
  const n2=w>2.45;for(const e of['x','-x']){const X=x+(e==='x'?1:-1)*(w/2+.01);if(n2&&R(11)>.4){for(const v of[-.24,.24])ventana(b,X,vy,z+v*d,d*.17,vh*.9,e,y,'')}else ventana(b,X,vy,z,d*.24,vh,e,y,post)}ventana(b,x,vy,z-d/2-.01,w*.22,vh,'-z',y,'')
  if(R(13)>.7)b.add(mataG(0),'#4f9a5a',x-m*w*.45,y+h*.28,f+.03,.24,h*.42,.1).add(mataG(1),'#6fb868',x-m*w*.47,y+h*.5,f+.02,.16,.3,.08)
  // Letrero de los negocios
  if(tipo!=='casa'){const X=px+m*(pw/2+.05)-(m>0?0:0),Y=y+H+.2;b.box(WD,X,Y+.3,f+.24,.05,.05,.5).add(CY(1,1,16),WL,X,Y+.08,f+.34,.19,.05,.19,0,0,PI/2).add(CY(1,1,16),{taberna:'#e0a02e',tienda:'#57a868',taller:'#8b90a8'}[tipo],X+.02,Y+.08,f+.34,.13,.05,.13,0,0,PI/2)}}
// Iglesia de piedra: nave a dos aguas, torre con campana, puerta grande y vitral
function iglesia(b,x,y,z,r,s=1,id='iglesia'){const q=[b.x,b.y,b.z,b.r,b.s];b.at(x,0,z,r,1);const P='#d9cfc0',W=3.1*s,L=4.9*s,h=2.15*s,f=L/2;b.add(barro(W+.24,.26,L+.24,3),'#7f8298',0,y-.02,0).add(barro(W,h,L,3),P,0,y,0).add(barro(W+.1,.13,L+.1,3),'#a39a94',0,y+h-.12,0);const gh=techoDos(b,0,y+h-.03,0,W,L,'#5b6a8c',P,7,.72)
  // Vitral redondo de colores
  const Y=y+h+gh*.2;b.add(CY(1,1,22),'#6b6f8a',0,Y,f+.02,.5*s,.08,.5*s,PI/2);for(let i=0;i<8;i++)b.add(SP(8),['#ffc857','#e4576e','#58b9d6','#7fbf62'][i%4],cos(i*PI/4)*.28*s,Y+sin(i*PI/4)*.28*s,f+.05,.12*s,.12*s,.03,0,0,0,2);b.add(SP(8),'#fff3b8',0,Y,f+.06,.13*s,.13*s,.03,0,0,0,2);{const [a,e]=b.en(0,f);VENTANAS.push([a,Y,e,b.r,.9,1])}
  puerta(b,0,y,f+.03,.92*s,1.28*s,'#5a3326',1,'iglesia',id);for(const e of[-1,1]){b.box('#a39a94',e*.68*s,y,f+.05,.16,1.5*s,.2);for(let i=0;i<3;i++){const Z=(i-1)*L*.29;b.box('#bdb3a6',e*(W/2+.08),y,Z+L*.145,.24,h*.8,.26);if(e>0||i<2){const X=e*(W/2+.01);ventana(b,X,y+.62*s,Z,.36*s,.85*s,e>0?'x':'-x',y,'');b.add(CY(1,1,12),['#ffc857','#e4576e','#58b9d6'][i],X,y+1.47*s,Z,.18*s,.05,.18*s,0,0,PI/2,2)}}}
  // La torre
  const tx=-W/2-.52*s,tz=f-.75*s,t=1.25*s,H=4.5*s;b.add(barro(t+.2,.3,t+.2,5),'#7f8298',tx,y-.02,tz).add(barro(t,H,t,5),'#cfc5b6',tx,y,tz);for(const v of[.42,.7,1])b.add(barro(t+.12,.1,t+.12,5),'#a39a94',tx,y+H*v-.1,tz);for(const [u,v] of[[0,1],[1,0]]){b.box('#2b2433',tx+u*(t/2),y+H*.76,tz+v*(t/2),u?.06:.5*s,.7*s,v?.06:.5*s);b.add(CY(.45,1,12),'#e0a02e',tx+u*(t/2+.03),y+H*.84,tz+v*(t/2+.03),.15*s,.3*s,.15*s)}ventana(b,tx,y+H*.48,tz+t/2+.01,.24*s,.5*s,'z',y,'')
  techo(b,tx,y+H-.03,tz,t*1.02,'#5b6a8c',9);b.box('#e0b050',tx,y+H+t*.7,tz,.05,.62*s,.05).box('#e0b050',tx,y+H+t*.7+.38*s,tz,.3*s,.05,.05);b.at(...q)}
// Lo que se agarra a un tronco: junto a él se mueve con el tronco, y más suelto cuanto más lejos. punta: 1.04 rama, 1.056 hoja larga
const prende=(g,r0,r1,punta)=>{const p=g.attributes.position;g.vuela=Array.from({length:p.count},(_,i)=>1.012+(punta-1.012)*suave((hypot(p.getX(i),p.getZ(i))-r0)/(r1-r0)));g.toNonIndexed=()=>g;return g}
// Una hoja de palma: sube, se arquea y cae. Nervio grueso y tiras anchas de punta redonda, dobladas en V
const hojaG=n=>pr('h'+n,()=>{const t=[],E=k=>[k*1.2,.62*k-1.22*k*k*(.86+n*.07),.05*sin(k*3+n)],N=11;for(let i=0;i<N;i++){const k=.1+i/N*.86,a=E(k),b=E(min(1,k+.1)),l=.4*sin(PI*min(.96,k*.8+.17))**.6*(1-rnd(i+n)*.14);for(const s of[-1,1]){const V=(u,w)=>[a[0]+(b[0]-a[0])*w+u*(.16*l+.12*k),a[1]+(b[1]-a[1])*w+.05*sin(u*PI)-l*(.5*u*u+.08*u),a[2]+(b[2]-a[2])*w+s*l*u],A=V(0,0),B=V(0,1.15),C=V(.6,-.04),D_=V(.6,.98),F=V(.94,.2),G=V(.97,.72);t.push(...A,...B,...D_,...A,...D_,...C,...C,...D_,...G,...C,...G,...F)}}
  for(let i=0;i<6;i++){const a=E(i/6),b=E((i+1)/6),w=.034*(1-i/7),v=.034*(1-(i+1)/7),q=(p,s,h)=>[p[0],p[1]+h,p[2]+s];t.push(...q(a,-w,0),...q(b,-v,0),...q(b,0,.022),...q(a,-w,0),...q(b,0,.022),...q(a,0,.022),...q(a,0,.022),...q(b,0,.022),...q(b,v,0),...q(a,0,.022),...q(b,v,0),...q(a,w,0))}
  const g=mallaT(t),q=g.attributes.normal;for(let i=0;i<q.count;i++){const s=q.getY(i)<0?-1:1;q.setXYZ(i,q.getX(i)*s,q.getY(i)*s+.5,q.getZ(i)*s)}return prende(g,.08,1.15,1.056)})
// Un matorral: muchas hojas apuntando hacia afuera
const mataG=(n,chica)=>pr('mt'+n+(chica?'c':''),()=>{const t=[],N=chica?20:36;for(let i=0;i<N;i++){const a=i*2.4+n,b=.02+(i/N)*1.35,d=[cos(a)*cos(b),sin(b),sin(a)*cos(b)],l=.78+rnd(i+n)*.3,w=.19+rnd(i*3)*.06;recorte(t,d.map(v=>v*l*.4),d.map((v,j)=>v*l*.6-(j===1?.08:0)),[-sin(a)*w,0,cos(a)*w],[-d[0]*.02,.07,-d[2]*.02],!chica)}
  const g=rincones(mallaT(t),(x,y,z)=>.95*suave((.86-hypot(x,y,z))/.5)),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++)q.setXYZ(i,p.getX(i)+q.getX(i)*.3,p.getY(i)+.35,p.getZ(i)+q.getZ(i)*.3);g.hoja=1;g.toNonIndexed=()=>g;return g})
// El tronco se curva poco y la copa nace justo en su punta: vista desde arriba, la hoja queda sobre su palo
function palm(b,x,y,z,s=1){b.mece=1;const a=rnd(x*3+z)*6.3,T_=k=>[x+cos(a)*(.2*k*k-.05*sin(k*PI))*s,y+2.2*k*s,z+sin(a)*(.2*k*k-.05*sin(k*PI))*s];for(let i=0;i<9;i++){const p=T_((i+.5)/9),r=.145-i*.0065+(i?0:.03);b.add(CY(.82,1,9),i%2?'#a86a45':'#8f5636',p[0],p[1],p[2],r*s,.275*s,r*s,sin(a)*.13*i/9,0,-cos(a)*.13*i/9)}
  const [X,Y,Z]=T_(1);b.add(SP(8),'#7d8a45',X,Y+.02*s,Z,.12*s,.13*s,.12*s)
  for(let i=0;i<12;i++){const alta=i%3===0;b.add(hojaG(i%4),['#4fa36b','#3b8a5c','#62b574','#7cbf62'][i%4],X,Y+(alta?.07:.02)*s,Z,s*(alta?.86:1)*(1+rnd(i+x)*.14),s,s,0,-i*PI*2/12+rnd(i*3+z)*.24,(alta?.3:0)+rnd(i+z)*.14-.05)}
  for(let i=0;i<3;i++)b.add(SP(7),'#7a4a2a',X+cos(i*2.1)*.13*s,Y-.12*s,Z+sin(i*2.1)*.13*s,.085*s);b.mece=0}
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
