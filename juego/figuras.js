'use strict'
// Personajes modelados como plastilina: cada prenda es una sola piel continua, no bolas y cilindros pegados.
// Cada capa funde varias formas (campo de distancias) y de ahí sale su malla. Se calcula una vez por forma y se reutiliza.
const eli=(a,b,c,r,s,t)=>(x,y,z)=>{x-=a;y-=b;z-=c;const u=x/r,v=y/s,w=z/t,k=Math.sqrt(u*u+v*v+w*w),m=Math.sqrt(u*u/r/r+v*v/s/s+w*w/t/t);return m<1e-6?-min(r,s,t):k*(k-1)/m}
const cap3=(a,b,c,d,e,f,r,s=r)=>{const X=d-a,Y=e-b,Z=f-c,L=X*X+Y*Y+Z*Z||1e-9;return(x,y,z)=>{const t=clamp(((x-a)*X+(y-b)*Y+(z-c)*Z)/L,0,1),u=x-a-X*t,v=y-b-Y*t,w=z-c-Z*t;return Math.sqrt(u*u+v*v+w*w)-r-(s-r)*t}}
const funde=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},quita=(a,b,k)=>-funde(-a,b,k),corta=(a,b,k=.03)=>-funde(-a,-b,k)
// f: el campo; p: [hueso, forma] para repartir el peso de cada punto; caja: dónde buscar; res: tamaño del grano
function esculpe({p,k=.05,tras,peso,tinte,caja:[x0,y0,z0,x1,y1,z1]},res){
  const campo=(x,y,z)=>{let d=p[0][1](x,y,z);for(let i=1;i<p.length;i++)d=funde(d,p[i][1](x,y,z),p[i][2]||k);return tras?tras(d,x,y,z):d}
  const nx=Math.ceil((x1-x0)/res)+2,ny=Math.ceil((y1-y0)/res)+2,nz=Math.ceil((z1-z0)/res)+2,g=new Float32Array(nx*ny*nz),id=new Int32Array(nx*ny*nz).fill(-1),P=[],N=[],I=[],W=[],J=[],K=[];x0-=res/2;y0-=res/2;z0-=res/2
  for(let l=0,i=0;l<nz;l++)for(let m=0;m<ny;m++)for(let n=0;n<nx;n++)g[i++]=campo(x0+n*res,y0+m*res,z0+l*res)
  const dx=1,dy=nx,dz=nx*ny,ES=[0,dx,dy,dx+dy,dz,dz+dx,dz+dy,dz+dx+dy],AR=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],e=res*.3
  for(let l=0;l<nz-1;l++)for(let m=0;m<ny-1;m++)for(let n=0;n<nx-1;n++){const i=n+m*dy+l*dz;let q=0;for(let c=0;c<8;c++)if(g[i+ES[c]]<0)q|=1<<c;if(!q||q===255)continue
    let a=0,b=0,c=0,u=0;for(const [s,t] of AR){const A=g[i+ES[s]],B=g[i+ES[t]];if(A<0===B<0)continue;const h=A/(A-B);a+=(s&1)+((t&1)-(s&1))*h;b+=(s>>1&1)+((t>>1&1)-(s>>1&1))*h;c+=(s>>2)+((t>>2)-(s>>2))*h;u++}
    let x=x0+(n+a/u)*res,y=y0+(m+b/u)*res,z=z0+(l+c/u)*res,gx,gy,gz
    for(let v=0;v<2;v++){const d=campo(x,y,z);gx=campo(x+e,y,z)-campo(x-e,y,z);gy=campo(x,y+e,z)-campo(x,y-e,z);gz=campo(x,y,z+e)-campo(x,y,z-e);const o=Math.sqrt(gx*gx+gy*gy+gz*gz)||1;gx/=o;gy/=o;gz/=o;if(!v){const s=clamp(d*2*e/o,-res*.6,res*.6);x-=gx*s;y-=gy*s;z-=gz*s}}
    id[i]=P.length/3;P.push(x,y,z);N.push(gx,gy,gz);K.push(tinte?tinte(x,y,z,gx,gy,gz):1)
    const w={};if(peso){for(const [h,v] of peso(x,y,z))w[h]=(w[h]||0)+v}else for(const [h,f] of p)w[h]=(w[h]||0)+Math.exp(-max(0,f(x,y,z)+.01)/.028)
    const o=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4),s=o.reduce((a,b)=>a+b[1],0)||1;for(let v=0;v<4;v++){J.push(o[v]?+o[v][0]:0);W.push(o[v]?o[v][1]/s:0)}}
  const cara=(a,b,c,d,s)=>{a=id[a];b=id[b];c=id[c];d=id[d];if(a<0||b<0||c<0||d<0)return;s?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)}
  for(let l=1;l<nz-1;l++)for(let m=1;m<ny-1;m++)for(let n=1;n<nx-1;n++){const i=n+m*dy+l*dz,s=g[i]<0;if(s!==g[i+dx]<0)cara(i-dy-dz,i-dz,i,i-dy,s);if(s!==g[i+dy]<0)cara(i-dx-dz,i-dx,i,i-dz,s);if(s!==g[i+dz]<0)cara(i-dx-dy,i-dy,i,i-dx,s)}
  return{P,N,I,W,J,K}}
// Quita los puntos que no se notan: junta vecinos donde la superficie casi no cambia, hasta dejar esa parte de los triángulos.
// Cada punto que queda es uno de los que había, así conserva su hueso, su normal y su sombra
function aligera(m,parte){const P=m.P,n=m.K.length,Q=new Float64Array(n*10),meta=m.I.length/3*parte;let I=Int32Array.from(m.I)
  const nor=(a,b,c)=>{const x=P[b*3]-P[a*3],y=P[b*3+1]-P[a*3+1],z=P[b*3+2]-P[a*3+2],u=P[c*3]-P[a*3],v=P[c*3+1]-P[a*3+1],w=P[c*3+2]-P[a*3+2];return[y*w-z*v,z*u-x*w,x*v-y*u]}
  for(let i=0;i<I.length;i+=3){const N=nor(I[i],I[i+1],I[i+2]),l=hypot(...N)||1,[a,b,c]=N.map(v=>v/l),d=-(a*P[I[i]*3]+b*P[I[i]*3+1]+c*P[I[i]*3+2]),q=[a*a,a*b,a*c,a*d,b*b,b*c,b*d,c*c,c*d,d*d];for(let e=0;e<3;e++)for(let j=0;j<10;j++)Q[I[i+e]*10+j]+=q[j]*l}
  const costo=(a,b)=>{const q=j=>Q[a*10+j]+Q[b*10+j],x=P[b*3],y=P[b*3+1],z=P[b*3+2];return x*x*q(0)+2*x*y*q(1)+2*x*z*q(2)+2*x*q(3)+y*y*q(4)+2*y*z*q(5)+2*y*q(6)+z*z*q(7)+2*z*q(8)+q(9)}
  for(let paso=0;paso<14&&I.length/3>meta;paso++){const T3=Array.from({length:n},()=>[]),E3=[],a1=new Uint8Array(n),va3=new Int32Array(n).map((_,i)=>i);for(let i=0;i<I.length;i++)T3[I[i]].push(i/3|0)
    for(let i=0;i<I.length;i+=3)for(let e=0;e<3;e++){const a=I[i+e],b=I[i+(e+1)%3];if(a<b){const u=costo(a,b),v=costo(b,a);E3.push(u<v?[u,a,b]:[v,b,a])}}
    E3.sort((a,b)=>a[0]-b[0]);let quedan=I.length/3
    for(const [,a,b] of E3){if(quedan<=meta)break;if(a1[a]||a1[b])continue;const vec=new Set,com=new Set;for(const t of T3[a])for(let e=0;e<3;e++)vec.add(I[t*3+e]);for(const t of T3[b])for(let e=0;e<3;e++)if(vec.has(I[t*3+e]))com.add(I[t*3+e]);if(com.size!==4)continue
      if(T3[a].some(t=>{const v=[I[t*3],I[t*3+1],I[t*3+2]];if(v.includes(b))return 0;const A=nor(...v),B=nor(...v.map(i=>i===a?b:i));return A[0]*B[0]+A[1]*B[1]+A[2]*B[2]<.35*hypot(...A)*hypot(...B)}))continue
      va3[a]=b;for(let j=0;j<10;j++)Q[b*10+j]+=Q[a*10+j];for(const v of vec)a1[v]=1;for(const t of T3[b])for(let e=0;e<3;e++)a1[I[t*3+e]]=1;quedan-=2}
    const J=[];for(let i=0;i<I.length;i+=3){const a=va3[I[i]],b=va3[I[i+1]],c=va3[I[i+2]];if(a!==b&&b!==c&&a!==c)J.push(a,b,c)}if(J.length===I.length)break;I=Int32Array.from(J)}
  const id=new Int32Array(n).fill(-1),o={P:[],N:[],I:[],W:[],J:[],K:[]};for(const i of I){if(id[i]<0){id[i]=o.K.length;o.K.push(m.K[i]);for(let e=0;e<3;e++){o.P.push(P[i*3+e]);o.N.push(m.N[i*3+e])}for(let e=0;e<4;e++){o.W.push(m.W[i*4+e]);o.J.push(m.J[i*4+e])}}o.I.push(id[i])}return o}
// El otro brazo o la otra pierna: el mismo, en espejo
const otroLado=m=>({P:m.P.map((v,i)=>i%3?v:-v),N:m.N.map((v,i)=>i%3?v:-v),I:m.I.map((v,i)=>m.I[i%3===1?i+1:i%3===2?i-1:i]),W:m.W,J:m.J.map(j=>j>2&&j<11?(j%2?j+1:j-1):j),K:m.K})

// ---------- Las capas. Medidas en unidades de personaje (mide 1,77); los huesos están en piezas.js
const ang=(x,z)=>atan2(x,z),onda3=(x,y,z)=>sin(x*17+y*9)*sin(y*15-z*11)*sin(z*13+x*7)
const talle=(x,y,z)=>{let d=eli(0,1.08,-.005,.215,.22,.15)(x,y,z);d=funde(d,eli(0,.84,0,.178,.2,.135)(x,y,z),.09);return funde(d,cap3(-.17,1.195,-.01,.17,1.195,-.01,.082)(x,y,z),.07)}
// La falda del abrigo: se abre hacia abajo, con ondas, y sigue un poco a las piernas
const falda=(x,y,z)=>{const t=clamp((.86-y)/.38,0,1),a=ang(x,z),r=.176+.135*t+sin(a*7+1)*.027*t*t+sin(a*4)*.013*t,d=(Math.sqrt(x*x+z*z*1.45)-r)*.86;return max(corta(d,.485+sin(a*5)*.012-y,.035),y-.86)}
const CAPAS={
  cara:()=>({k:.045,caja:[-.27,1.2,-.27,.27,1.79,.28],p:[[2,eli(0,1.565,-.015,.193,.2,.2)],[2,eli(0,1.445,.03,.146,.13,.15),.07],[2,eli(0,1.372,.098,.052,.04,.046)],[2,eli(.09,1.452,.115,.062,.055,.052)],[2,eli(-.09,1.452,.115,.062,.055,.052)],[2,cap3(0,1.545,.178,0,1.482,.214,.013,.029),.03],[2,cap3(-.095,1.605,.157,.095,1.605,.157,.02),.04],[2,eli(.194,1.505,-.005,.022,.05,.036),.025],[2,eli(-.194,1.505,-.005,.022,.05,.036),.025],[1,cap3(0,1.18,-.02,0,1.3,-.012,.09,.078)],[2,cap3(0,1.3,-.012,0,1.4,0,.078,.08)]],
    tras:(d,x,y,z)=>{const e=abs(x)-.08,f=y-1.542,g=z-.185;return d+.014*Math.exp(-(e*e+f*f*1.3+g*g)/.0016)},
    tinte:(x,y,z)=>{const m=(a,b,c,r)=>Math.exp(-((abs(x)-a)**2+(y-b)**2+(z-c)**2)/r);return 1-.2*m(.08,1.545,.17,.0016)-.25*suave((1.36-y)/.07)}}),
  pelo:()=>({k:.05,caja:[-.27,1.36,-.29,.27,1.84,.27],p:[[2,eli(0,1.598,-.04,.215,.195,.21)],[2,eli(0,1.5,-.12,.172,.14,.12)],...[[-.19,1.6,.09,.02],[-.13,1.665,.165,.028],[-.05,1.685,.188,.032],[.04,1.68,.19,.034],[.125,1.655,.165,.03],[.19,1.59,.09,.02]].map(([x,y,z,r],i)=>[2,cap3(x*.35-.03,1.765,-.02,x,y,z,.05,r),.03]),[2,cap3(-.06,1.77,-.04,.05,1.81,.02,.05,.02)]],
    tras:(d,x,y,z)=>{const a=ang(x,z+.04);return quita(d,eli(0,1.47,.21,.172,.17,.17)(x,y,z),.03)+sin(a*15+y*16+sin(y*21)*.8)*.0055}}),
  melena:()=>({k:.06,caja:[-.27,1.04,-.32,.27,1.66,.16],p:[[2,eli(0,1.5,-.12,.205,.17,.13)],[2,cap3(-.15,1.5,-.07,-.155,1.24,-.06,.07,.045)],[2,cap3(.15,1.5,-.07,.155,1.24,-.06,.07,.045)],[2,cap3(0,1.45,-.17,.01,1.14,-.21,.12,.06)]],
    tras:(d,x,y,z)=>d+sin(ang(x,z)*17+y*14+sin(y*18))*.007,peso:(x,y)=>{const t=suave((1.36-y)/.3)*.75;return[[2,1-t],[1,t]]}}),
  barba:()=>({k:.04,caja:[-.2,1.16,-.06,.2,1.53,.27],p:[[2,eli(0,1.4,.085,.142,.085,.112)],[2,cap3(0,1.37,.13,.012,1.24,.155,.085,.022)],[2,cap3(-.135,1.5,.06,-.1,1.4,.1,.024,.05)],[2,cap3(.135,1.5,.06,.1,1.4,.1,.024,.05)],[2,cap3(-.075,1.436,.17,-.008,1.458,.206,.016,.024),.02],[2,cap3(.075,1.436,.17,.008,1.458,.206,.016,.024),.02]],
    tras:(d,x,y,z)=>quita(d,eli(0,1.418,.22,.045,.018,.05)(x,y,z),.015)+sin(ang(x,z-.02)*19+y*24)*.0055}),
  // Cejas, en el color del pelo
  cejas:()=>({k:.01,caja:[-.15,1.58,.1,.15,1.66,.24],p:[[2,cap3(-.128,1.606,.154,-.085,1.63,.18,.007,.011)],[2,cap3(-.085,1.63,.18,-.042,1.63,.193,.011,.009)],[2,cap3(.128,1.606,.154,.085,1.63,.18,.007,.011)],[2,cap3(.085,1.63,.18,.042,1.63,.193,.011,.009)]]}),
  capucha:g=>{const y=v=>1.51+(v-1.51)*g,z=v=>v-.3*(g-1);return{k:.07,caja:[-.38*g,1.08,-.5*g,.38*g,y(1.95),.34],p:[[2,eli(0,y(1.575),z(-.015),.296*g,.298*g,.276*g)],[2,cap3(0,y(1.72),z(-.14),.02,y(1.71),z(-.33),.14*g,.05)],[2,cap3(.02,y(1.71),z(-.33),.05,y(1.62),z(-.42),.05,.022)],[2,eli(0,1.34,0,.225,.12,.2)],[1,eli(0,1.215,-.01,.3,.085,.225)]],
    tras:(d,x,Y,Z)=>quita(quita(d,eli(0,y(1.52),z(.06),.236*g,.24*g,.2)(x,Y,Z),.02),eli(0,y(1.51),.28,.215,.235+.02*(g-1),.24)(x,Y,Z),.03)+sin(ang(x,Z)*8+Y*17)*.0055+onda3(x,Y,Z)*.008,
    tinte:(x,Y,Z)=>1-.66*suave((.025-min(eli(0,y(1.52),z(.06),.236*g,.24*g,.2)(x,Y,Z),eli(0,y(1.51),.28,.215,.235+.02*(g-1),.24)(x,Y,Z)))/.03)*suave((.235-Z)/.07)}},
  abrigo:()=>({k:.05,caja:[-.4,.43,-.36,.4,1.3,.36],p:[[1,talle],[0,falda]],tras:(d,x,y,z)=>quita(d,cap3(0,.74,.27,0,.4,.3,.012,.085)(x,y,z),.03)+onda3(x,y,z)*.007+sin(y*46+x*13)*.0035*suave((1-y)/.15)*suave((y-.72)/.1),
    peso:(x,y)=>{const t=suave((y-.62)/.22),q=suave((.72-y)/.24)*.6;return[[1,t],[0,(1-t)*(1-q)],[x<0?7:8,(1-t)*q]]},tinte:(x,y,z)=>1-.3*suave((.56-y)/.1)*(abs(x)<.09&&z>.05?1:.4)}),
  // Solapas, cierre y cuello
  cuello:()=>({k:.03,caja:[-.2,.76,-.2,.2,1.35,.22],p:[[1,(x,y,z)=>{const r=Math.sqrt(x*x+(z+.01)**2*1.1)-.112,v=y-1.272+z*.32;return Math.sqrt(r*r+v*v*.5)-.03}],[1,cap3(-.085,1.25,.1,-.018,1.03,.148,.032,.014)],[1,cap3(.085,1.25,.1,.018,1.03,.148,.032,.014)],[1,cap3(0,1.04,.141,0,.8,.128,.012)]]}),
  // Pañuelo al cuello: tapa la unión con la ropa y le da a cada quien su color
  chalina:()=>({k:.035,caja:[-.24,.96,-.22,.24,1.4,.26],p:[[1,(x,y,z)=>{const r=Math.sqrt(x*x+(z+.005)**2*1.05)-.122,v=y-1.292+z*.36;return Math.sqrt(r*r+v*v*.42)-.037}],[1,(x,y,z)=>{const t=clamp((1.27-y)/.17,0,1),w=.105*(1-t)+.012;return max(Math.sqrt((z-.122-t*.035)**2)-.016,(abs(x)-w)*.85,1.09-y,y-1.27)}],[1,eli(.018,1.225,.158,.03,.026,.022)]],tras:(d,x,y,z)=>d+sin(ang(x,z)*7+y*60)*.0035}),
  cinto:()=>({caja:[-.25,.69,-.24,.25,.83,.24],p:[[0,(x,y,z)=>{const r=(Math.sqrt(x*x+z*z*1.45)-.208)*.86,v=y-.762-x*.05;return Math.sqrt(max(0,abs(r)-.012)**2+max(0,abs(v)-.026)**2)-.012}]]}),
  delantal:()=>({caja:[-.22,.5,0,.22,1.16,.38],p:[[1,(x,y,z)=>corta(corta(funde(talle(x,y,z),falda(x,y,z),.05)-.02,abs(x)-.13-.035*suave((.85-y)/.1)),max(.53-y,y-1.13,.05-z))]],peso:(x,y)=>{const t=suave((y-.62)/.22);return[[1,t],[0,1-t]]}}),
  peto:()=>({k:.02,caja:[-.29,.8,-.24,.29,1.3,.24],p:[[1,(x,y,z)=>corta(corta(talle(x,y,z)-.024,.85+abs(x)*.12-y),y-1.2-abs(x)*.12)],[1,cap3(0,1.15,.15,0,.92,.158,.012)]]}),
  manga:()=>({k:.045,caja:[.12,.7,-.13,.48,1.32,.15],p:[[1,eli(.17,1.2,-.01,.075,.075,.08)],[4,cap3(.235,1.19,-.005,.342,.955,0,.086,.066)],[6,cap3(.345,.95,0,.374,.785,.02,.066,.064)]],tras:(d,x,y,z)=>d+sin(y*52+z*15+x*9)*.0042*Math.exp(-(((y-.96)/.12)**2))+onda3(x,y,z)*.005}),
  puno:()=>({k:.02,caja:[.25,.66,-.12,.51,.84,.15],p:[[6,cap3(.369,.8,.018,.377,.722,.024,.076,.092)]],tras:(d,x,y)=>corta(corta(d,.7-y),y-.815)}),
  mano:()=>({k:.03,caja:[.29,.5,-.05,.47,.75,.15],p:[[6,cap3(.377,.735,.024,.38,.67,.03,.036,.042)],[6,eli(.383,.65,.034,.037,.052,.05)],[6,cap3(.388,.63,.05,.378,.572,.074,.027,.021)],[6,cap3(.386,.625,.018,.376,.568,.04,.027,.02)],[6,cap3(.36,.665,.066,.343,.612,.092,.021,.016),.02]]}),
  pierna:()=>({k:.05,caja:[-.02,.15,-.15,.25,.75,.15],p:[[0,eli(.07,.64,0,.1,.09,.12)],[8,cap3(.1,.58,0,.117,.34,.005,.1,.074)],[10,cap3(.117,.33,.005,.118,.27,-.005,.07,.045)]],tras:(d,x,y,z)=>d+sin(y*50+z*12)*.004*Math.exp(-(((y-.34)/.09)**2))}),
  bota:()=>({k:.045,caja:[0,-.02,-.13,.25,.4,.24],p:[[10,cap3(.118,.335,-.005,.118,.1,-.008,.084,.064)],[10,cap3(.118,.066,-.03,.128,.058,.135,.066,.056)],[10,(x,y,z)=>{const r=Math.sqrt((x-.118)**2+(z+.005)**2)-.09,v=y-.34;return Math.sqrt(r*r+v*v*.4)-.022},.02]],tras:(d,x,y)=>quita(d,y-.004,.012),tinte:(x,y)=>y<.028?.45:1}),
  // Sombreros
  cofia:()=>({k:.05,caja:[-.3,1.6,-.3,.3,2.04,.3],p:[[2,(x,y,z)=>max(Math.sqrt(x*x+(z+.02)**2)-.205,abs(y-1.695)-.055)],...[0,1,2,3,4,5,6].map(i=>[2,eli(sin(i*.9)*.12,1.86+rnd(i+3)*.035,cos(i*.9)*.12-.02,.13,.1,.13)]),[2,eli(.02,1.92,-.02,.13,.08,.13)]],tras:(d,x,y,z)=>d+sin(ang(x,z)*13)*.006*suave((y-1.7)/.08)*suave((1.9-y)/.1)}),
  tricornio:()=>({k:.03,caja:[-.42,1.56,-.42,.42,1.98,.42],p:[[2,(x,y,z)=>{const r=Math.sqrt(x*x+z*z),a=ang(x,z),t=clamp(r/.36,0,1),u=(.5-.5*cos(a*3))*t*t*t;return max(abs(y-1.632-u*.17)*.8-.021,(r-.37-.045*cos(a*3))*.8)}],[2,eli(0,1.69,0,.205,.17,.205),.05]]}),
  galon:()=>({caja:[-.45,1.56,-.45,.45,1.96,.45],p:[[2,(x,y,z)=>{const r=Math.sqrt(x*x+z*z),a=ang(x,z),u=.5-.5*cos(a*3),v=y-1.637-u*.17;return(Math.hypot(r-.37-.045*cos(a*3),v)-.026)*.75}]]}),
  pluma:()=>({k:.03,caja:[-.4,1.66,-.32,0,2.12,.1],p:[[2,cap3(-.19,1.74,-.02,-.25,1.94,-.08,.03,.055)],[2,cap3(-.25,1.94,-.08,-.31,2.02,-.18,.055,.018)]],tras:(d,x,y,z)=>d+sin(y*60+z*40)*.004}),
  casco3:()=>({k:.03,caja:[-.38,1.5,-.42,.38,1.98,.42],p:[[2,eli(0,1.62,-.005,.222,.225,.235)],[2,(x,y,z)=>{const r=Math.sqrt(x*x*1.15+z*z*.86);return max(abs(y-1.6-z*z*.9+x*x*.35)*.8-.02,r-.325)}],[2,(x,y,z)=>max(abs(x)-.022,Math.sqrt((y-1.62)**2+(z*.92)**2)-.265)]],tras:(d,x,y,z)=>quita(d,(x,y,z)&&eli(0,1.42,.2,.2,.16,.24)(x,y,z),.02)}),
  penacho:()=>({k:.05,caja:[-.12,1.78,-.4,.12,2.16,.12],p:[[2,cap3(0,1.86,.02,0,2.03,-.06,.03,.06)],[2,cap3(0,2.03,-.06,0,1.98,-.24,.06,.045)],[2,cap3(0,1.98,-.24,0,1.86,-.32,.045,.015)]],tras:(d,x,y,z)=>d+sin(y*50-z*50)*.006}),
  panuelo:()=>({k:.03,caja:[-.32,1.38,-.42,.32,1.84,.28],p:[[2,(x,y,z)=>max(eli(0,1.585,-.018,.213,.212,.218)(x,y,z),1.6+z*.16+abs(x)*.06-y)],[2,eli(.1,1.585,-.215,.045,.036,.034)],[2,cap3(.11,1.58,-.225,.17,1.44,-.27,.024,.034)],[2,cap3(.1,1.58,-.225,.07,1.42,-.28,.022,.03)]],tras:(d,x,y,z)=>d+sin(ang(x,z)*3+y*42)*.0045}),
  nuca:()=>({k:.05,caja:[-.25,1.36,-.28,.25,1.64,.1],p:[[2,eli(0,1.5,-.1,.178,.13,.135)],[2,eli(-.17,1.52,.0,.04,.075,.05)],[2,eli(.17,1.52,.0,.04,.075,.05)]],tras:(d,x,y,z)=>quita(d,eli(0,1.47,.21,.165,.2,.2)(x,y,z),.02)+sin(ang(x,z)*17+y*16)*.005}),
  gorroPiel:()=>({k:.06,caja:[-.34,1.18,-.36,.34,1.9,.24],p:[[2,eli(0,1.57,-.045,.25,.265,.25)],[1,eli(0,1.27,-.02,.23,.09,.19)]],tras:(d,x,y,z)=>quita(d,eli(0,1.488,.225,.16,.185,.2)(x,y,z),.03)+sin(x*41+y*23)*sin(y*37+z*31)*sin(z*43-x*19)*.011}),
  ribete:()=>({caja:[-.29,1.2,-.02,.29,1.8,.27],p:[[2,(x,y,z)=>{const t=Math.sqrt((x/.178)**2+((y-1.497)/.215)**2),a=atan2(y-1.497,x);return Math.hypot((t-1)*.19,z-.125+.05*abs(cos(a)))-.045+sin(a*23)*.007+sin(a*13+z*50)*.006}]]})
}
// Las figuras vienen ya calculadas en formas.js (node herramientas/hornear.js). Si falta alguna, se esculpe aquí mismo
// Al guardarlas, las normales pierden su medida justa, y esa medida es la que dice qué mueve el viento: se devuelven a 1
const unas=n=>{for(let i=0;i<n.length;i+=3){const l=hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}return n},sinHornear={},deTexto=(t,C)=>new C(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer),horneada=(k,f)=>{const o=typeof FORMAS==='object'&&FORMAS[k];if(!o)return sinHornear[k]=f();const e=(t,d,C)=>Array.from(deTexto(t,C),v=>v/d);return{P:e(o[0],12000,Int16Array),N:unas(e(o[1],127,Int8Array)),I:Array.from(deTexto(o[2],Uint16Array)),W:e(o[3],255,Uint8Array),J:Array.from(deTexto(o[4],Uint8Array)),K:e(o[5],255,Uint8Array)}}
const LADOS={manga:1,puno:1,mano:1,pierna:1,bota:1},hechas={}
// fino: para las escenas de cerca. En el juego se ve pequeño y alcanza con menos puntos
const GRANO={cara:.03,capucha:.036,pelo:.034,barba:.03,cejas:.016,mano:.03,cuello:.03,cinto:.034,tricornio:.036,galon:.036,ribete:.034,casco3:.034,penacho:.04,pluma:.04}
// La capa es una sola hoja de tela: nace en el cuello, pasa por encima de los hombros y cae suelta por detrás, con pliegues que se abren abajo
function manto(fino){const A=fino?40:24,B=fino?22:14,o={P:[],N:[],I:[],W:[],J:[],K:[]},V=(i,j)=>{const v=j/B,u=i/A*2-1,h=suave(v/.24),c=clamp((v-.2)/.8,0,1),a=u*(1.62-.4*c),pl=cos(a*8.5+sin(a*2)*.7+c*.6),q=c**.8,R=.135+.165*h+.1*q+pl*.036*q+sin(a*3+1)*.012*q,y=1.275-.06*h-.05*h*h-.735*c+cos(a*5)*.012*c
    return[sin(a)*R*(1.08-.02*c),y,-cos(a)*R*(.82+.2*c)-.035*h,pl,c]},id=(i,j)=>j*(A+1)+i
  for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const p=V(i,j),a=V(i-.5,j),b=V(i+.5,j),c=V(i,j-.4),d=V(i,j+.4),U=[0,1,2].map(e=>b[e]-a[e]),D=[0,1,2].map(e=>c[e]-d[e]),n=[U[1]*D[2]-U[2]*D[1],U[2]*D[0]-U[0]*D[2],U[0]*D[1]-U[1]*D[0]],l=(n[0]*p[0]+n[1]*.12+n[2]*p[2]<0?-1:1)*(hypot(...n)||1)
    o.P.push(p[0],p[1],p[2]);o.N.push(...n.map(v=>v/l));o.K.push(1-.2*(.5-.5*p[3])*p[4]);const y=p[1],s=suave((1.17-y)/.16),r=suave((1-y)/.32),t=suave((.74-y)/.26);o.J.push(1,11,14,15);o.W.push(1-s,s*(1-r),s*r*(1-t),s*r*t)
    if(i<A&&j<B)o.I.push(id(i,j),id(i,j+1),id(i+1,j),id(i+1,j),id(i,j+1),id(i+1,j+1))}
  return o}
function capa3(n,fino,arg){const k=n+(fino?'+':'')+(arg||'');return hechas[k]||=n==='capa'?[manto(fino)]:(()=>{const m=horneada(k,()=>aligera(esculpe(CAPAS[n](arg||1),(GRANO[n]||.042)*(fino?.62:1)),fino?.5:n==='cara'?.4:n==='bota'||n==='cinto'||n==='capucha'?.4:.24));return LADOS[n]?[m,otroLado(m)]:[m]})()}

// De qué está hecha cada capa (2 piel, 3 tela, 4 cuero, 5 pelo, 6 metal) y qué prenda es, para saber dónde van sus costuras
const HECHO={cara:2,mano:2,cejas:5,pelo:5,melena:5,barba:5,nuca:5,bota:4,cinto:4,galon:6,casco3:6,peto:6,ribete:5,gorroPiel:5,penacho:5,pluma:5},PRENDA={abrigo:1,manga:2,capucha:3,capa:4,delantal:5}
function person(b,x,y,z,r,o={}){const k=o.s||.62,sk=SK[o.k||0],c=o.c||'#e4572e',enc=o.h==='hood',ca=enc?tono2(c,.8):c,c2=tono2(c,enc?.56:.68),pn=o.pn||'#39405e',pelo=o.h==='band'||o.h==='piel'||o.h==='chef'?'#3a2620':o.hc||WK;const old=[b.x,b.y,b.z,b.r,b.s],co=cos(b.r),si=sin(b.r),H=n=>{b.h=n;return b};b.at(b.x+(x*co+z*si)*b.s,b.y+y*b.s,b.z+(-x*si+z*co)*b.s,b.r+r,b.s*k)
  const pon=(n,col,a)=>{for(const m of capa3(n,o.fino,a))b.piel(m,col,HECHO[n]||3,PRENDA[n]||6)}
  pon('cara',sk);pon('cejas',tono2(pelo,.8));pon('abrigo',ca);pon('cuello',c2);if(o.pc)pon('chalina',o.pc);pon('cinto',WK);pon('manga',enc?tono2(c,.9):c);pon('puno',o.mg||c2);pon('mano',sk);pon('pierna',pn);pon('bota','#4a2f24')
  // Ojos y boca: huesos aparte para parpadear y hablar
  const e=k<.56?1.2:1,F=n=>SP(o.fino?n:max(4,n*.55|0));H(13);for(const s of[-1,1])b.add(F(12),'#f6efe6',s*.08,1.541,.171,.036*e,.04*e,.02,0,s*.22).add(F(10),'#33201a',s*.077,1.54,.184,.023*e,.03*e,.0125,0,s*.16).add(F(5),'#ffffff',s*.077+.009,1.552,.196,.007*e).add(F(8),'#2b1a18',s*.081,1.541+.034*e,.175,.037*e,.0065,.016,0,s*.22,-s*.05)
  H(12).add(F(10),'#6b1f26',0,1.416,o.b?.193:.177,.043,.026,.016)
  H(1);if(o.in)b.add(F(10),'#8a5a1c',-.085,.95,.17,.036,.036,.014).add(F(10),o.in,-.085,.95,.178,.026,.026,.014);for(const u of[1.0,.92,.84])b.add(F(6),'#d9a441',.03,u,.152-(1-u)*.1,.0125,.0125,.008);H(0).add(F(8),'#e0b050',.0,.762,.196,.036,.03,.012).add(F(8),WK,.0,.762,.205,.02,.015,.008)
  if(o.m)pon('delantal','#f7efe0');if(o.b)pon('barba',o.b)
  if(o.lg)pon('melena',pelo)
  if(o.h==='tri'){pon('nuca',pelo);pon('tricornio',D);pon('galon','#d9a441');pon('pluma','#fdf0d5')}
  else if(o.h==='hood'){pon('capucha',c,o.gr);pon('capa',c)}
  else if(o.h==='guard'){pon('nuca',pelo);pon('casco3','#9fb0ce');pon('penacho','#d5482c');pon('peto','#8fa1c2');if(!o.suelta)H(6).add(CY(1,1,8),'#8a4b2f',.375,1.07,.06,.022,2.15,.022).add(SP(8),'#dfe7f2',.375,2.27,.06,.055,.19,.016).add(CY(.8,1,8),'#b9863a',.375,2.1,.06,.032,.07,.032)}
  else if(o.h==='band'){pon('nuca',pelo);pon('panuelo',o.hc||'#ffc857')}
  else if(o.h==='chef'){pon('nuca',pelo);pon('cofia','#ffffff')}
  else if(o.h==='piel'){pon('gorroPiel',o.hc||'#dfe7f2');pon('ribete','#ffffff')}
  else pon('pelo',pelo)
  b.h=0;b.at(...old)}
// Una llama: gota con la punta torcida
const LLAMA=()=>pr('llama',()=>{const g=new T.SphereGeometry(1,10,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=(p.getY(i)+1)/2,k=(1-y)**.55*Math.sqrt(y)*1.75;const a=atan2(p.getZ(i),p.getX(i));p.setXYZ(i,cos(a)*k*(1+.12*sin(a*3))+.25*y*y*sin(y*4),y-.5,sin(a)*k)}g.computeVertexNormals();return g})
// La misma llama, con su color: casi blanca abajo, amarilla al medio y naranja en la punta
const fuegoG=()=>pr('fuego',()=>{const g=LLAMA().clone(),p=g.attributes.position,c=[],a=new T.Color('#fff6c4'),b=new T.Color('#ffb52e'),d=new T.Color('#ff6a1c'),q=new T.Color();for(let i=0;i<p.count;i++){const y=p.getY(i)+.5;q.copy(y<.4?a:b).lerp(y<.4?b:d,suave(y<.4?y/.4:(y-.4)/.5));c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g})
// La lanza y la antorcha van empuñadas: cuelgan de la mano (un solo molde para todos), y empunar() las mantiene derechas haga lo que haga el brazo
const moldes=[],enPuno=(g,l,f)=>{if(!moldes[l]){const m=moldes[l]=new T.Group(),b=new Build();b.liso=1;f(b,m);b.done(m)}const o=moldes[l].clone(),s=medida(g);o.fuego=o.getObjectByName('fuego');o.scale.setScalar(s);o.position.copy(B2[l]).multiplyScalar(s);g.h[5+l].add(o);return o}
const lanzaDe=g=>enPuno(g,1,b=>{b.add(CY(1,1,8),'#8a4b2f',0,.12,0,.027,2.2,.027).add(CY(.75,1,8),'#c9973f',0,1.2,0,.042,.1,.042).add(CY(0,1,4),'#e6edfa',0,1.44,0,.085,.42,.03).add(CY(1,0,4),'#c3cfe6',0,1.2,0,.085,.08,.03).add(CY(1,1,8),'#59405a',0,-.96,0,.034,.1,.034);for(const q of[-1,1])b.add(SP(6),'#d5482c',q*.035,1.07,.01,.035,.12,.02,0,0,q*.25)})
const teaDe=g=>enPuno(g,0,(b,o)=>{b.add(CY(.8,1,8),WK,0,.1,0,.03,.6,.03).add(CY(1.15,.8,8),'#2b1c18',0,.42,0,.055,.14,.055);const l=new Build(),f=new T.Group();f.name='fuego';l.add(fuegoG(),'#ffffff',0,.19,0,.13,.5,.13,0,0,0,1).add(fuegoG(),'#ffffff',.045,.12,.03,.08,.3,.08,0,1,-.2,1);l.done(f);f.position.y=.47;o.add(f)})
function muneco(o,p=scene){const b=new Build();person(b,0,0,0,0,{...o,suelta:1});const g=b.done(p,HUESOS,o.s||.62);if(o.h==='guard')g.lanza=lanzaDe(g);if(o.torch)g.tea=teaDe(g);g.v=0;g.f=rnd(MATS.length+g.id)*6;g.id0=g.id%17;g.userData.vivo=1;return g}

// ---------- Animales y piedra tallada, esculpidos igual que la ropa
const par=(f)=>[-1,1].flatMap(f),TALLAS={
  lobito:[.032,.25,{k:.07,caja:[-.7,-.02,-.22,.68,.84,.22],p:[[0,cap3(-.2,.4,0,.2,.42,0,.142,.158)],[0,eli(.2,.36,0,.12,.17,.13)],[1,cap3(.26,.48,0,.38,.55,0,.12,.115)],[1,eli(.41,.565,0,.135,.128,.128)],[1,cap3(.47,.53,0,.585,.505,0,.07,.045),.05],
    ...par(s=>[[1,cap3(.37,.64,s*.075,.35,.775,s*.092,.046,.01),.035],[s>0?4:5,eli(-.2,.34,s*.075,.115,.13,.07)],...[[.2,0],[-.22,2]].map(([x,i])=>[2+i+(s<0?1:0),cap3(x,.3,s*.1,x,.06,s*.1,.062,.042),.05]),...[[.2,0],[-.22,2]].map(([x,i])=>[2+i+(s<0?1:0),eli(x+.025,.035,s*.1,.066,.038,.05),.03])]),
    [6,cap3(-.32,.44,0,-.48,.53,0,.05,.078),.05],[6,cap3(-.48,.53,0,-.6,.61,0,.072,.014),.05]],tras:(d,x,y,z)=>d+sin(x*42+sin(y*30)*1.4)*sin(z*31+y*22)*.0045,tinte:(x,y,z,a,b)=>1-.2*suave((b-.2)*1.4)*(y>.42?1:0)-.22*(y<.05?1:0)}],
  ave:[.028,.14,{k:.05,caja:[-.52,-.15,-.9,.44,.19,.9],p:[[0,eli(0,0,0,.29,.115,.115)],[0,eli(.27,.075,0,.1,.088,.083),.09],[0,eli(-.34,.012,0,.17,.024,.1),.07],...par(s=>{const i=s>0?1:3;return[[i,eli(.03,.055,s*.2,.13,.034,.2),.05],[i+1,eli(-.01,.055,s*.5,.1,.024,.22),.05],[i+1,eli(-.07,.052,s*.72,.055,.018,.16),.03]]})],
    tras:(d,x,y,z)=>d+(abs(z)>.25&&x<-.03?sin(z*46)*.006:0),tinte:(x,y,z)=>1-.72*suave((abs(z)-.62)/.1)-.14*suave((-.05-x)/.2)}],
  lobo:[.075,.45,{k:.16,caja:[-.75,-.02,-.85,.75,2.45,1.2],p:[[0,eli(0,.72,-.08,.48,.72,.5)],[0,eli(0,1.12,.2,.4,.48,.36)],[0,cap3(0,1.35,.14,0,1.68,.28,.34,.29)],[0,eli(0,1.76,.34,.35,.31,.36)],[0,cap3(0,1.66,.6,0,1.6,.98,.19,.12),.1],
    ...par(s=>[[0,eli(s*.36,.36,-.08,.25,.38,.44)],[0,cap3(s*.21,.95,.38,s*.21,.1,.5,.16,.125),.08],[0,eli(s*.21,.08,.6,.16,.1,.21),.06],[0,eli(s*.4,.07,.32,.15,.09,.22),.06],[0,cap3(s*.2,1.96,.24,s*.26,2.34,.2,.14,.02),.07]]),[0,cap3(0,.18,-.5,.42,.13,-.62,.14,.16),.1],[0,cap3(.42,.13,-.62,.62,.12,-.3,.15,.05),.1]],
    tras:(d,x,y,z)=>quita(quita(d+onda3(x*.22,y*.22,z*.22)*.035,eli(0,1.53,.98,.2,.025,.3)(x,y,z),.03),eli(0,1.72,1.12,.09,.05,.07)(x,y,z),.03),tinte:(x,y,z)=>1-.35*Math.exp(-((abs(x)-.17)**2+(y-1.8)**2+(z-.64)**2)/.012)}],
  delfin:[.05,.5,{k:.09,caja:[-1.4,-.45,-.6,1.15,.6,.6],p:[[0,eli(.05,0,0,.72,.24,.21)],[0,eli(.5,.04,0,.26,.2,.18)],[0,cap3(.66,-.03,0,.98,-.06,0,.085,.04),.06],[0,cap3(-.02,.17,0,-.24,.46,0,.075,.012),.07],[1,cap3(-.5,0,0,-.98,.02,0,.155,.065)],
    ...par(s=>[[0,cap3(.3,-.12,s*.14,.06,-.27,s*.42,.065,.014),.05],[2,cap3(-.96,.02,s*.02,-1.24,.03,s*.32,.06,.014),.05]])],tinte:(x,y,z)=>1-.42*suave((y+.06)/.14)}],
  concha:[.12,.55,{k:.12,caja:[-1.7,-.1,-1.4,1.7,1.2,1.4],p:[[0,eli(0,.2,0,1.5,.82,1.2)],[0,eli(0,.17,0,1.64,.13,1.34)]],tras:(d,x,y,z)=>d+.05*Math.exp(-(placa(x,z)**2)/.006)*(y>.3?1:0),tinte:(x,y,z)=>1-.45*Math.exp(-(placa(x,z)**2)/.01)*(y>.3?1:0)-.2*suave((.3-y)/.1)}],
  tortuga:[.095,.45,{k:.14,caja:[-2,-.25,-2.5,2.3,.8,2.5],p:[[0,cap3(1.1,.18,0,1.7,.34,0,.24,.26)],[1,eli(1.78,.37,0,.4,.31,.32)],[0,cap3(-1.3,.08,0,-1.75,.02,0,.16,.03)],...par(s=>[[s<0?2:3,(x,y,z)=>eli(0,0,0,.36,.09,.85)((x-.75)*.86+(s*z-1.3)*.5,y-.05,(s*z-1.3)*.86-(x-.75)*.5)],[s<0?4:5,(x,y,z)=>eli(0,0,0,.27,.08,.5)((x+1)*.8-(-(s*z-1.05))*-.6,y-.04,(s*z-1.05)*.8-(x+1)*.6)]])],tinte:(x,y,z)=>.88+.12*sin(x*9)*sin(z*9)}]}
// Distancia al borde entre dos placas del caparazón
const PLACAS=[[0,0],[.85,0],[-.85,0],...[.45,-.45,1.2,-1.2].flatMap(x=>[[x,.75],[x,-.75]])],placa=(x,z)=>{let a=9,b=9;for(const [u,v] of PLACAS){const d=hypot(x-u,z-v);if(d<a){b=a;a=d}else if(d<b)b=d}return b-a}
function pieza(n){const [g,q,f]=TALLAS[n];return(hechas[n]||=[horneada(n,()=>aligera(esculpe(f,g),q))])[0]}
