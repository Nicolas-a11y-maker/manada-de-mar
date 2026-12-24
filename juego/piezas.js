'use strict'
// Piezas de la maqueta: personas, barcos, casas, palmeras. Todo se dibuja con formas simples, sin archivos externos.
const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,{sin,cos,floor,abs,max,min,hypot,atan2,round}=Math
const rnd=n=>{const v=sin(n*127.1+3.7)*43758.5;return v-floor(v)},clamp=(v,a,b)=>max(a,min(b,v)),wrap=(v,m)=>((v+m/2)%m+m)%m-m/2
const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),glow=new T.MeshBasicMaterial({vertexColors:true})
const cache={},pr=(k,f)=>cache[k]||(cache[k]=f().toNonIndexed())
const BX=()=>pr('b',()=>new T.BoxGeometry(1,1,1)),CY=(a=1,b=1,n=10)=>pr(`c${a}_${b}_${n}`,()=>new T.CylinderGeometry(a,b,1,n)),SP=(n=12)=>pr('s'+n,()=>new T.SphereGeometry(1,n,max(6,n*.6|0))),IC=()=>pr('i',()=>new T.IcosahedronGeometry(1,0))
// Junta piezas en una malla; lo que brilla (ventanas, faroles) va aparte, sin sombra propia.
class Build{
  constructor(){this.g=[[],[],[]];this.l=[[],[],[]];this.o=new T.Object3D();this.x=this.y=this.z=this.r=0;this.s=1}
  at(x=0,y=0,z=0,r=0,s=1){Object.assign(this,{x,y,z,r,s});return this}
  add(g,col,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,lit){
    const o=this.o;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();const m=o.matrix.clone();o.position.set(this.x,this.y,this.z);o.rotation.set(0,this.r,0);o.scale.setScalar(this.s);o.updateMatrix();m.premultiply(o.matrix)
    const nm=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3,a=g.attributes.position,n=g.attributes.normal,c=new T.Color(col),q=lit?this.l:this.g
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);q[0].push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();q[1].push(v.x,v.y,v.z);q[2].push(c.r,c.g,c.b)}return this}
  box(c,x,y,z,w,h,d,ry=0,rz=0,lit){return this.add(BX(),c,x,y+h/2,z,w,h,d,0,ry,rz,lit)}
  lit(c,x,y,z,w,h=w,d=w){return this.add(BX(),c,x,y,z,w,h,d,0,0,0,true)}
  done(p){const G=new T.Group();[[this.g,solid],[this.l,glow]].forEach(([q,m],i)=>{if(!q[0].length)return;const g=new T.BufferGeometry();['position','normal','color'].forEach((k,j)=>g.setAttribute(k,new T.Float32BufferAttribute(q[j],3)));const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=!i;G.add(o)});p.add(G);return G}
}
// ---------- Piezas del mundo
const WD='#8a4b2f',WL='#c07a45',WK='#4b2a22',D='#1c2238',CR='#fdf0d5',SK=['#c98463','#f3c39a','#7d4b35','#e0a77c']
function person(b,x,y,z,r,o={}){const k=o.s||.62,sk=SK[o.k||0];const old=[b.x,b.y,b.z,b.r,b.s],co=cos(b.r),si=sin(b.r);b.at(b.x+(x*co+z*si)*b.s,b.y+y*b.s,b.z+(-x*si+z*co)*b.s,b.r+r,b.s*k)
  b.box(D,-.15,0,0,.2,.5,.22).box(D,.15,0,0,.2,.5,.22).add(CY(.6,1,9),o.c||'#e4572e',0,.85,0,.44,.85,.4).box(WK,0,.72,0,.78,.12,.7).add(SP(),sk,0,1.55,0,.28)
  for(const s of[-1,1])b.add(CY(1,1,6),o.c||'#e4572e',s*.36,.98,.06,.1,.6,.1,o.up?PI*.95:-.35,0,s*.35)
  if(o.h==='tri')b.add(CY(1,1,3),D,0,1.8,0,.52,.13,.46).add(CY(.8,1,8),D,0,1.95,0,.27,.26,.27).add(BX(),'#ffc857',0,1.86,.24,.16,.08,.05)
  else if(o.h==='hood')b.add(CY(.1,1,8),o.c,0,1.72,-.04,.36,.75,.36).add(CY(.5,1,8),o.c,0,.95,-.12,.52,1.1,.4)
  else if(o.h==='guard')b.add(SP(8),'#8fa1c2',0,1.68,0,.31,.26,.31).add(CY(1,1,10),'#8fa1c2',0,1.66,0,.42,.05,.42).box('#8a4b2f',.5,.2,.2,.06,2.2,.06).add(CY(0,1,4),'#dfe7f2',.5,2.55,.2,.11,.35,.11)
  else if(o.h==='band')b.add(SP(8),o.hc||'#ffc857',0,1.64,-.02,.295,.22,.295)
  else if(o.h==='chef')b.add(CY(1.2,.9,8),'#ffffff',0,1.95,0,.24,.4,.24)
  else b.add(SP(8),o.hc||WK,0,1.64,-.05,.3,.25,.3)
  if(o.torch){b.box(WK,.5,1.1,.3,.07,.7,.07).add(IC(),'#ffb347',.5,1.95,.3,.17,.26,.17,0,0,0,true)}
  b.at(...old)}
function hull(L,Wd,H){ // casco: costado, borda y cubierta
  const pts=[];for(let i=0;i<=8;i++){const u=i/8;pts.push([-L/2+L*u,Wd/2*(u<.5?.82+.18*u*2:cos((u-.5)*PI))])}
  const loop=[...pts,...pts.slice(0,-1).reverse().map(([x,z])=>[x,-z])],sheer=x=>.22*H*(2*x/L)**2+(x>0?.25*H*(2*x/L)**3:0),ring=(s,y,sh)=>loop.map(([x,z])=>[x*s+(s<1?-L*.03:0),y+(sh?sheer(x):0),z*s]),mk=t=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t,3));g.computeVertexNormals();return g}
  const band=(a,b)=>{const t=[];a.forEach((p,i)=>{const j=(i+1)%a.length;t.push(...p,...a[j],...b[i],...a[j],...b[j],...b[i])});return mk(t)},cap=r=>{const t=[];r.forEach((p,i)=>t.push(-L*.1,r[4][1],0,...p,...r[(i+1)%r.length]));return mk(t)}
  const a=ring(.72,-H*.55),m=ring(.94,H*.35),u=ring(1,H,1),v=ring(.92,H,1),d=ring(.92,H*.72)
  return{low:band(a,m),up:band(m,u),rim:band(u,v),inn:band(v,d),deck:cap(d),y:H*.72}}
const sail=(w,h,bulge)=>{const g=new T.PlaneGeometry(w,h,1,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h;p.setXYZ(i,bulge*cos(y*PI),p.getY(i),p.getX(i))}const f=g.toNonIndexed();f.computeVertexNormals();return f}
function ship(b,L,o={}){const Wd=o.w||L*.36,H=o.h||L*.17,q=hull(L,Wd,H),c=o.c||[WK,WD,WL,'#d99a5b'];b.add(q.low,c[0],0,0,0).add(q.up,c[1],0,0,0).add(q.rim,c[2],0,0,0).add(q.inn,c[1],0,0,0).add(q.deck,c[3],0,0,0)
  const y=q.y,masts=o.masts||[0],mh=o.mh||L*.72,sc=o.sail||CR
  if(o.cabin!==0){const cl=L*.2,ch=H*.95;b.box(c[1],-L*.37,y,0,cl,ch,Wd*.72).box(c[2],-L*.37,y+ch,0,cl*1.1,.1,Wd*.8);for(const s of[-1,1])b.lit('#ffd27a',-L*.37,y+ch*.55,s*Wd*.362,cl*.35,ch*.35,.04);b.lit('#ffd27a',-L*.37+cl/2,y+ch*.5,0,.04,ch*.5,Wd*.16)}
  for(const m of masts){const k=m===0||masts.length===1?1:.82,h=mh*k,w=Wd*1.25*k;b.add(CY(.7,1,7),WK,m*L,y+h/2,0,L*.014,h,L*.014);b.box(WK,m*L,y+h*.86,0,.09,.09,w);b.box(WK,m*L,y+h*.34,0,.09,.09,w);b.add(sail(w*.95,h*.52,L*.07),sc,m*L+.05,y+h*.6,0);if(o.stripe)for(const s of[-.3,0,.3])b.add(sail(w*.13,h*.52,L*.07),o.stripe,m*L+.07,y+h*.6,s*w)
    if(o.nest!==0&&m===masts[0])b.add(CY(1,.75,8),WD,m*L,y+h*.95,0,L*.045,L*.05,L*.045);b.box(o.flag||'#e4572e',m*L-.35,y+h*1.02,0,.7,.36,.04)}
  b.box(WK,L*.52,H*1.35,0,L*.22,.09,.09,0,.3);if(o.guns)for(let i=0;i<o.guns;i++)for(const s of[-1,1])b.add(CY(1,1,8),D,-L*.26+i*L*.1,H*.6,s*Wd*.44,.1,.5,.1,PI/2);return y}
const barrel=(b,x,y,z,s=.3)=>b.add(CY(1,1,9),WL,x,y+s,z,s*.75,s*2,s*.75).add(CY(1,1,9),WK,x,y+s,z,s*.8,s*.3,s*.8),crate=(b,x,y,z,s=.5,r=0)=>b.box(WL,x,y,z,s,s,s,r).box(WD,x,y+s*.4,z,s*1.04,s*.18,s*1.04,r)
function house(b,x,y,z,w,h,c,r=0,rf='#b5432e'){const d=w*.9;b.box(c,x,y,z,w,h,d);b.add(CY(0,1,4),rf,x,y+h+w*.32,z,w*.82,w*.64,w*.78,0,PI/4);b.box(WK,x+w*.12,y,z+d/2,w*.24,h*.5,.06);for(const [i,j] of[[-.25,.6],[.3,.72]])b.lit('#ffd27a',x+w*i,y+h*j,z+d/2,w*.2,w*.22,.07);b.lit('#ffd27a',x+w/2,y+h*.62,z,.07,w*.24,w*.22)}
function palm(b,x,y,z,s=1){for(let i=0;i<5;i++)b.add(CY(.8,1,7),i%2?'#a86a45':'#8f5636',x+i*i*.035*s,y+(i*.42+.2)*s,z,.12*s,.46*s,.12*s);const X=x+.7*s,Y=y+2.2*s;for(let i=0;i<7;i++){const a=i*PI*2/7;b.add(BX(),i%2?'#4fa36b':'#3b8a5c',X+cos(a)*.55*s,Y-.02,z+sin(a)*.55*s,1.15*s,.06,.3*s,0,-a,-.3)}b.add(SP(6),WK,X,Y-.15,z+.12,.12*s)}
const rock=(b,x,y,z,s,c='#7b7f95')=>b.add(IC(),c,x,y,z,s,s*.8,s*.9,s,x,0),land=(b,x,z,r,h,sand='#f0cf8e',top)=>{b.add(CY(1,1.12,13),sand,x,h/2-.9,z,r,h+1.8,r);if(top)b.add(CY(1,1,11),top,x,h-.07,z,r*.8,.22,r*.8)}
