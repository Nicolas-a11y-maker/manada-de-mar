'use strict'
// Los cuatro niveles de gráficos, los reflejos del agua, las luces de las ventanas, las chispas y el acabado de la imagen
const NIVELES=['Bajo','Medio','Alto','Súper alto'],N2=ren.capabilities.isWebGL2
let cal=2,rt=null
const lienzo=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return new T.CanvasTexture(c)}
const suaveT=lienzo(64,(g,n)=>{const d=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);d.addColorStop(0,'#fff');d.addColorStop(.35,'#ffffff88');d.addColorStop(1,'#fff0');g.fillStyle=d;g.fillRect(0,0,n,n)})

// ---------- La luz que sale de cada ventana: cae en el suelo con la forma de sus cristales
const charcoM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{uN:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uN;varying vec2 u;void main(){float b=.03+u.y*.17,x=abs(u.x-.5)*2.;float a=smoothstep(1.,1.-b*2.6,x)*pow(1.-u.y,1.35)*smoothstep(0.,.06,u.y);a*=1.-.5*(1.-smoothstep(.0,.07+u.y*.12,abs(u.x-.5)))*(1.-u.y);a*=1.-.4*(1.-smoothstep(.0,.05,abs(u.y-.34)));gl_FragColor=vec4(vec3(1.,.62,.3)*a*uN*.26,1.);}'})
const charcos=new T.Mesh(new T.BufferGeometry(),charcoM);charcos.frustumCulled=false;charcoM.side=T.DoubleSide;scene.add(charcos)
// Halo de faroles y fogatas
const luzT=lienzo(128,(g,n)=>{const d=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);for(let i=0;i<=12;i++){const k=i/12;d.addColorStop(k,`rgba(255,255,255,${((1-k)**2.6).toFixed(3)})`)}g.fillStyle=d;g.fillRect(0,0,n,n)}),haloM=new T.PointsMaterial({map:luzT,color:'#ff9f45',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,size:60})
const halos=new T.Points(new T.BufferGeometry(),haloM);halos.frustumCulled=false;scene.add(halos)
// Luces que se ven en el agua: faroles y ventanas cerca de la costa. Todo se rehace cuando se arma o se suelta una parte del mundo
let REFLEJOS=[]
alArmar=()=>{const p=[],u=[],y=SUELO+.075;for(const [x,,z,r,w,h] of VENTANAS){const l=1.1+h*.85,a=w*.62,b=w*1.25,o=.06,c=cos(r),s=sin(r),q=[[-a,o],[a,o],[b,l],[-b,l]].map(([i,j])=>[x+i*c+j*s,z-i*s+j*c]),t=[[0,0],[1,0],[1,1],[0,1]];for(const i of[0,2,1,0,3,2]){p.push(q[i][0],y,q[i][1]);u.push(...t[i])}}
  const F=(g,n,l,k)=>g.setAttribute(n,new T.Float32BufferAttribute(l,k));charcos.geometry.dispose();const g=charcos.geometry=new T.BufferGeometry();F(g,'position',p,3);F(g,'uv',u,2);halos.geometry.dispose();F(halos.geometry=new T.BufferGeometry(),'position',FAROLES.filter(f=>f[3]!==0).flatMap(f=>f.slice(0,3)),3)
  REFLEJOS=[...FAROLES.map(([x,y,z])=>[x,y,z,1]),...VENTANAS.map(([x,y,z,r])=>[x+sin(r)*.1,y,z+cos(r)*.1,.6])].filter(([x,,z])=>agua(x,z)>-5)}
apuntarLuces()

// ---------- Chispas: gotas, humo, brasas, nieve. Un solo dibujo para todas
const NP=320,parts=Array.from({length:NP},()=>({t:9,d:1})),paG=new T.BufferGeometry(),paP=new Float32Array(NP*3),paC=new Float32Array(NP*4),paS=new Float32Array(NP);paG.setAttribute('position',new T.BufferAttribute(paP,3));paG.setAttribute('col',new T.BufferAttribute(paC,4));paG.setAttribute('tam',new T.BufferAttribute(paS,1))
const paM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:suaveT},k:{value:1}},vertexShader:'attribute vec4 col;attribute float tam;uniform float k;varying vec4 c;void main(){c=col;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=tam*k/gl_Position.w;}',fragmentShader:'uniform sampler2D m;varying vec4 c;void main(){float a=texture2D(m,gl_PointCoord).a;a=smoothstep(.12,.5,a);gl_FragColor=vec4(c.rgb,c.a*a);}'})
const chispas=new T.Points(paG,paM);chispas.frustumCulled=false;chispas.renderOrder=4;scene.add(chispas);let ip=0;const pc=new T.Color()
function chispa(x,y,z,vx,vy,vz,d,tam,c,g=9,a=1,crece=0){if(!cal&&ip%2){ip++;return}const q=parts[ip++%NP];pc.set(c);Object.assign(q,{x,y,z,vx,vy,vz,d,tam,g,a,crece,t:0,r:pc.r,v:pc.g,b:pc.b})}
function salpica(x,z,n=14,f=1,y=ola(x,z)){if(modo!=='menu')suena('salpica',x,z,n/18);for(let i=0;i<n;i++){const a=Math.random()*PI*2,v=(.5+Math.random()*1.3)*f;chispa(x+cos(a)*.15,y+.05,z+sin(a)*.15,cos(a)*v,(2+Math.random()*2.6)*f,sin(a)*v,.5+Math.random()*.4,(.09+Math.random()*.12)*(.7+f*.3),i%3?'#dff6fa':'#ffffff',9.5,.95)}onda(x,z,f)}
function moverChispas(dt){parts.forEach((q,i)=>{const v=q.t<q.d;if(v){q.t+=dt;q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const k=min(1,q.t/q.d);paP.set([q.x,q.y,q.z],i*3);paC.set([q.r,q.v,q.b,q.a*(1-k*k)],i*4);paS[i]=q.tam*(1+q.crece*k)}else paS[i]=0});for(const k of['position','col','tam'])paG.attributes[k].needsUpdate=true}
const ondG=new T.RingGeometry(.82,1,30);ondG.rotateX(-PI/2);const ondas=Array.from({length:12},()=>{const o=new T.Mesh(ondG,new T.MeshBasicMaterial({color:'#e9fbff',transparent:true,depthWrite:false,...SIN_CASCO}));o.visible=false;scene.add(o);return{o,t:9,f:1}});let io=0
const onda=(x,z,f=1)=>{const q=ondas[io++%12];q.t=0;q.f=f;q.o.position.set(x,0,z)}

// ---------- Acabado: sombra en los rincones, resplandor de las luces, color y efecto de miniatura
const pantalla=new T.Scene(),camP=new T.OrthographicCamera(-1,1,1,-1,0,1),triG=new T.BufferGeometry();triG.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const tri=new T.Mesh(triG);tri.frustumCulled=false;pantalla.add(tri)
const pasada=(u,f)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f})
const v2=()=>({value:new T.Vector2()}),tx0=()=>({value:null})
const brilloM=pasada({t:tx0(),p:v2(),k:{value:.7}},'uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec3 q=texture2D(t,u+o*p).rgb;float l=max(q.r,q.g);c+=q*smoothstep(k,k+.22,l);}gl_FragColor=vec4(c*.25,1.);}')
const borraM=pasada({t:tx0(),p:v2()},'uniform sampler2D t;uniform vec2 p;void main(){gl_FragColor=texture2D(t,u)*.227+(texture2D(t,u+p*1.385)+texture2D(t,u-p*1.385))*.316+(texture2D(t,u+p*3.231)+texture2D(t,u-p*3.231))*.0703;}')
const copiaM=pasada({t:tx0(),p:v2()},'uniform sampler2D t;uniform vec2 p;void main(){gl_FragColor=(texture2D(t,u+p*vec2(1,1))+texture2D(t,u+p*vec2(-1,1))+texture2D(t,u+p*vec2(1,-1))+texture2D(t,u-p))*.25;}')
// La sombra de los rincones es suave: se calcula a la mitad de tamaño y se amplía sin cruzar los bordes
// cn: lo más cerca que ve la cámara de cine; 0 con la cámara del juego
const cnU={value:0},HONDO='uniform highp sampler2D d;uniform vec2 p;uniform float cn;float z(vec2 q){float v=texture2D(d,q).r;return cn>0.?cn*500./(500.-v*(500.-cn)):v*500.;}'
const rinconM=pasada({cn:cnU,d:tx0(),p:v2(),r:{value:1}},HONDO+`uniform float r;
float par(float c,vec2 o){float a=z(u+p*.3+o),e=z(u+p*.3-o),k=c-(a+e)*.5;return clamp((k-.045)*2.5,0.,1.)*(1.-smoothstep(.12,.75,abs(a-e)*.5+k));}
void main(){vec2 c=u+p*.3;float q=z(c),o=0.;for(int i=0;i<PARES;i++){float a=float(i)*2.399,l=(.3+.7*fract(float(i)*.618))*r;o+=par(q,vec2(cos(a),sin(a))*l*p);}
gl_FragColor=vec4(vec3(min(.55,o/float(PARES)*1.9)),1.);}`);rinconM.defines={PARES:7}
const finalM=pasada({cn:cnU,fo:{value:5},t:tx0(),d:tx0(),b:tx0(),s:tx0(),o:tx0(),p:v2(),h:v2(),f:{value:.5},mi:{value:0},uI:{value:new T.Matrix4()},ojo:{value:new T.Vector3()},bc:{value:new T.Color()},br:{value:0},ti:luzU.uT},HONDO+`uniform sampler2D t,b,s,o;uniform vec2 h;uniform float f,mi,fo,br,ti;uniform mat4 uI;uniform vec3 ojo,bc;
float az(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float on(vec2 q){vec2 i=floor(q),k=fract(q);k=k*k*(3.-2.*k);return mix(mix(az(i),az(i+vec2(1,0)),k.x),mix(az(i+vec2(0,1)),az(i+1.),k.x),k.y);}
// Bruma del mar: pegada al suelo y en jirones que se mueven. En las escenas crece con la distancia y nunca tapa a quien habla
float bruma(float h){vec4 w=uI*vec4(u*2.-1.,h*2.-1.,1.);w/=w.w;vec3 e=w.xyz-ojo;
if(cn>0.){float l=length(e);return h>.9999?exp(-max(e.y/l,0.)*13.)*.75:(1.-exp(-max(l-fo*1.5,0.)*.03))*exp(-max(w.y-.5,0.)*.16)*.7;}
vec2 q=w.xz*.09+vec2(ti*.05,-ti*.03);return smoothstep(.38,.86,on(q)*.62+on(q*2.3+7.)*.38)*exp(-max(w.y-.45,0.)*1.1)*mix(.45,1.,smoothstep(.2,1.,u.y));}
void main(){vec3 c=texture2D(t,u).rgb;float q=z(u),so=0.,su=0.;vec2 g=u/h-.5,e=floor(g);g-=e;
for(int i=0;i<4;i++){vec2 k=vec2(i==1||i==3?1.:0.,i>1?1.:0.),v=(e+k+.5)*h;vec2 w=mix(1.-g,g,k);float n=(w.x*w.y+.001)/(.04+abs(z(v+p*.3)-q));so+=texture2D(o,v).r*n;su+=n;}
c*=1.-so/su;
if(mi>0.){float m=(cn>0.?smoothstep(.45,2.2,abs(q-fo)/min(q,fo)):smoothstep(.27,.55,abs(u.y-.5)))*mi;c=mix(c,texture2D(s,u).rgb,m);}
if(br>0.)c=mix(c,bc,bruma(texture2D(d,u).r)*br);
c+=texture2D(b,u).rgb*f;
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.07);c=mix(c,c*c*(3.-2.*c),.24);c*=mix(vec3(.965,.985,1.05),vec3(1.035,1.008,.965),smoothstep(.15,.8,l));
vec2 w=u-.5;c*=1.-dot(w,w)*.42;gl_FragColor=vec4(c,1.);}`)
const alvo=(w,h)=>new T.WebGLRenderTarget(max(1,w|0),max(1,h|0),{depthBuffer:false})
let nd=0 // cuadros dibujados
function armarAcabado(){nd=0;if(rt){for(const k in rt)rt[k].dispose();rt.a.depthTexture?.dispose();rt=null}if(cal<2||!N2)return;const v=ren.getDrawingBufferSize(new T.Vector2()),w=v.x,h=v.y,a=new T.WebGLMultisampleRenderTarget(w,h,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});a.samples=4;a.stencilBuffer=true;a.depthTexture=new T.DepthTexture(w,h,T.UnsignedInt248Type);a.depthTexture.format=T.DepthStencilFormat;a.depthTexture.minFilter=a.depthTexture.magFilter=T.NearestFilter
  rt={a,o:alvo(w/2,h/2),b1:alvo(w/4,h/4),b2:alvo(w/4,h/4)};if(cal>2){rt.s1=alvo(w/2,h/2);rt.s2=alvo(w/2,h/2);rt.r=new T.WebGLRenderTarget(w/3|0,h/3|0)}mar.uRe.value=rt.r?.texture||null}
function pinta(m,a){tri.material=m;ren.setRenderTarget(a);ren.render(pantalla,camP)}
const camR=new T.OrthographicCamera(-1,1,1,-1,.1,500),SESGO=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
// ---------- Cámara de cine: baja, con perspectiva. Solo la usan las escenas (escenas.js)
let cine=null
const camC=new T.PerspectiveCamera(40,1,.15,500),camCR=new T.PerspectiveCamera(40,1,.15,500),dirC=new T.Vector3(),corteP=new T.Plane(),cortE=new T.Vector4(),cortQ=new T.Vector4()
function reflejarCine(){camC.getWorldDirection(dirC);const p=camCR.position.set(camC.position.x,-camC.position.y,camC.position.z);camCR.lookAt(p.x+dirC.x,p.y-dirC.y,p.z+dirC.z);camCR.fov=camC.fov;camCR.view=camC.view?.enabled?{...camC.view,offsetY:-camC.view.offsetY}:null;camCR.aspect=camC.aspect;camCR.updateMatrixWorld();camCR.updateProjectionMatrix()
  mar.uRM.value.multiplyMatrices(SESGO,camCR.projectionMatrix).multiply(camCR.matrixWorldInverse)
  // Se corta justo en el agua (plano cercano inclinado, como en el Reflector de three.js)
  corteP.set(ARR,-.02).applyMatrix4(camCR.matrixWorldInverse);const {normal:n,constant:w}=corteP,e=camCR.projectionMatrix.elements;cortE.set(n.x,n.y,n.z,w);cortQ.set((Math.sign(n.x)+e[8])/e[0],(Math.sign(n.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cortE.multiplyScalar(2/cortE.dot(cortQ));e[2]=cortE.x;e[6]=cortE.y;e[10]=cortE.z+1;e[14]=cortE.w;camCR.projectionMatrixInverse.copy(camCR.projectionMatrix).invert();return camCR}
function reflejar(){ // el mundo visto desde debajo del agua, para el reflejo del nivel más alto
  let camE=camR;if(cine)camE=reflejarCine();else{camR.position.set(cam.position.x,-cam.position.y,cam.position.z);Object.assign(camR,{left:cam.left,right:cam.right,top:-cam.bottom,bottom:-cam.top});camR.lookAt(mira.x,-mira.y,mira.z);camR.updateMatrixWorld();camR.updateProjectionMatrix()
  // La profundidad de esta cámara es la altura sobre el agua (de 0,02 a 60): lo hundido queda fuera solo, sin preguntarlo en cada píxel
  const M=camR.matrixWorld.elements,pr=camR.projectionMatrix,q=pr.elements;[1,5,9,13].forEach((m,i)=>q[2+i*4]=M[m]/30);q[14]-=1+.02/30;camR.projectionMatrixInverse.copy(pr).invert()
  mar.uRM.value.multiplyMatrices(SESGO,camR.projectionMatrix).multiply(camR.matrixWorldInverse)}
  // Se dibuja a un tercio de tamaño, en dos vueltas: lo quieto con un material sencillo y sin sombras, y luego la gente. El agua lo mueve tanto que no se nota
  const b=scene.background,so=sol.castShadow;scene.background=null;ren.setClearColor(0,0);ren.setRenderTarget(rt.r);ren.clear();ren.autoClear=false;sol.castShadow=false;scene.overrideMaterial=refM;camE.layers.set(1);ren.render(scene,camE);scene.overrideMaterial=null;sol.castShadow=so;luzU.uRef.value=1;camE.layers.set(2);const au=scene.autoUpdate;scene.autoUpdate=false;ren.render(scene,camE);scene.autoUpdate=au;ren.autoClear=true;luzU.uRef.value=0;scene.background=b}
const refM=vivo();MATS.pop();refM.defines.NIVEL=0
const c5=new T.Color()
function dibujar(){
  nTotal++;cambiarUno()
  const ojo=cine?camC:cam,tan_=cine?Math.tan(camC.fov*PI/360):0,px=ren.getPixelRatio()*innerHeight/(2*(cine?tan_:zoom));paM.uniforms.k.value=px;luzU.uRim.value.setScalar(0);if(cine||foco&&modo==='habla'){const x=noche(horaV);luzU.uRim.value.set(x>.5?'#8fb0ff':'#ffd9a0').multiplyScalar((x>.5?.75:.85)*(1-gris*.4))}grosor.value=1.7/(innerHeight/(2*zoom))/medida(yo);haloM.size=cine?2.4/tan_:px*2.9;cnU.value=cine?camC.near:0
  // Las sombras se rehacen un cuadro sí y otro no; en Súper alto, el reflejo usa el cuadro libre. Cada uno guarda su propia cámara, así que no se nota
  const turno=cal>1?nd++%2:0,primero=nd<2;ren.shadowMap.needsUpdate=!turno
  if(!rt){ren.setRenderTarget(null);ren.render(scene,ojo);return}
  const {a,b1,b2,s1,s2}=rt,w=a.width,h=a.height;if(cal>2&&marO.visible&&(turno||primero)){const s=ren.shadowMap.needsUpdate;ren.shadowMap.needsUpdate=false;reflejar();ren.shadowMap.needsUpdate=s}ren.setRenderTarget(a);ren.render(scene,ojo);{const gl=ren.getContext();gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_STENCIL_ATTACHMENT])} // ya está copiado: que el teléfono no lo guarde
  const n=noche(horaV)
  brilloM.uniforms.t.value=a.texture;brilloM.uniforms.p.value.set(1/w,1/h);brilloM.uniforms.k.value=.93-n*.14;pinta(brilloM,b1);for(let i=1;i<3;i++){borraM.uniforms.t.value=b1.texture;borraM.uniforms.p.value.set(4*i/w,0);pinta(borraM,b2);borraM.uniforms.t.value=b2.texture;borraM.uniforms.p.value.set(0,4*i/h);pinta(borraM,b1)}
  if(s1&&(cine||modo!=='habla')){copiaM.uniforms.t.value=a.texture;copiaM.uniforms.p.value.set(1/w,1/h);pinta(copiaM,s1);borraM.uniforms.t.value=s1.texture;borraM.uniforms.p.value.set(1.6/w,0);pinta(borraM,s2);borraM.uniforms.t.value=s2.texture;borraM.uniforms.p.value.set(0,1.6/h);pinta(borraM,s1)}
  const R=rinconM.uniforms;R.d.value=a.depthTexture;R.p.value.set(1/w,1/h);R.r.value=cine?ren.getPixelRatio()*9:min(34,px*.32);pinta(rinconM,rt.o);const f=finalM.uniforms;f.o.value=rt.o.texture;f.h.value.set(1/rt.o.width,1/rt.o.height);f.t.value=a.texture;f.d.value=a.depthTexture;f.b.value=b1.texture;f.s.value=s1?.texture||b1.texture;f.p.value.set(1/w,1/h);f.f.value=.16+n*.24;{const x=noche(horaV),am=max(0,1-abs(horaV-.3)*14);f.br.value=E.dentro?0:cine?min(1,.55+x*.2+gris*.2):min(.62,.14+x*.3+am*.2+gris*.2);f.bc.value.copy(mar.uO.value).lerp(c5.set(x>.5?'#6f86b8':'#e9e6e0'),.5);ojo.updateMatrixWorld();f.uI.value.multiplyMatrices(ojo.projectionMatrix,ojo.matrixWorldInverse).invert();f.ojo.value.copy(ojo.position)}f.mi.value=s1&&(cine||modo!=='habla')?.8:0;if(cine)f.fo.value=cine.foco;pinta(finalM,null)
}
// ---------- Cambiar de nivel
// Los materiales se rehacen de a uno por cuadro: rehacerlos todos juntos dejaba el teléfono congelado
let porCambiar=[],nTotal=0
function cambiarUno(){const m=porCambiar.shift();if(!m)return;if(m===rinconM)m.defines.PARES=cal>2?14:7;else m.defines.NIVEL=cal;if(m===marM)m.flatShading=!cal;m.needsUpdate=true}
// Si el teléfono se queda sin memoria de video, se guarda y se vuelve a abrir solo. Si fue con el juego a la vista en Súper alto, vuelve en Alto
ren.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(AJ.calidad>2&&!document.hidden){AJ.calidad=2;grabar()}if(modo==='juego')guardar();setTimeout(()=>location.reload(),400)})
const MAXR=()=>min(devicePixelRatio||1,[1,1.5,1.75,2][cal])
function ponerCalidad(n){cal=N2?n:min(n,1);porCambiar=[marM,...MATS,rinconM];if(!nTotal)while(porCambiar.length)cambiarUno()
  luces.forEach((l,i)=>l.visible=!cal&&i>2?false:true);const s=[512,1024,2048,3072][cal];sol.castShadow=cal>0;if(sol.shadow.mapSize.x!==s){sol.shadow.mapSize.set(s,s);sol.shadow.map?.dispose();sol.shadow.map=null}
  ratio=MAXR();nf=lento=0;quieto=0;previa=null;talla()}
