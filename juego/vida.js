'use strict'
// Vida pequeña: humo de chimeneas, cangrejos en la playa y mariposas. Todo pasa cerca de la cámara; lejos no se calcula
const CANGREJOS=Array.from({length:4},(_,i)=>{const o=mk(b=>{const c=['#d8492f','#e07038'][i%2];b.liso=1;b.add(SP(10),c,0,.11,0,.15,.085,.12);for(const s of[-1,1]){for(let k=0;k<3;k++)b.add(CY(.5,1,5),c,s*.17,.07,-.06+k*.07,.016,.17,.016,0,0,s*(1.05+k*.12));b.add(SP(8),c,s*.15,.12,.15,.055,.04,.065).add(CY(1,1,5),c,s*.05,.2,.08,.011,.07,.011).add(SP(6),'#1c1620',s*.05,.24,.08,.022)}});o.visible=false;o.children.forEach(m=>m.castShadow=false);return{o,x:999,z:999,a:0,v:0,t:0}})
const alaG=(()=>{const t=[];for(const [x0,z0,x1,z1,x2,z2] of [[0,.05,.16,.17,.17,.0],[0,-.0,.17,.0,.1,-.13],[0,.05,.17,0,0,0]])t.push(x0,0,z0,x1,0,z1,x2,0,z2);return mallaT(t)})()
const MARIPOSAS=Array.from({length:5},(_,i)=>{const g=new T.Group(),m=new T.MeshLambertMaterial({color:['#ffc857','#fff6e0','#f08aa0','#7fc7e8','#ff9a4a'][i],side:T.DoubleSide});for(const s of[1,-1]){const a=new T.Mesh(alaG,m);a.scale.x=s;g.add(a)}g.visible=false;scene.add(g);return{g,x:999,z:999,f:i*1.7}})
let vidaT=0
function vida(dt){
  if(boteV)boteV.visible=false;if(!dt)return;const dia=noche(E.hora)<.5&&gris<.4,calido=mira.z>ZN&&braV<.1&&nieblaV<.3
  if((vidaT+=dt)>.4){vidaT=0;for(const [x,y,z] of CHIMENEAS)if(rnd(x+z)>.35&&hypot(x-mira.x,z-mira.z)<16&&Math.random()<.42)chispa(x,y,z,cos(aire.a)*aire.f*.7,.6+Math.random()*.2,-sin(aire.a)*aire.f*.7,3.4,.3,gris>.4?'#8b8fa6':'#d3d7e4',-.02,.3,2.6)}
  // Cangrejos: caminan de lado, se paran, y salen corriendo si te acercas
  for(const q of CANGREJOS){if(hypot(q.x-mira.x,q.z-mira.z)>17){q.o.visible=false;if(!calido||Math.random()>dt*3)continue;const a=Math.random()*PI*2,r=3+Math.random()*10,x=mira.x+cos(a)*r,z=mira.z+sin(a)*r,d=orilla(x,z);if(d>-.55||d<-1.6||caja(x,z)<.5)continue;Object.assign(q,{x,z,a:Math.random()*6,t:0});q.o.visible=true}
    if(!q.o.visible)continue;const p=E.pie?hypot(q.x-E.x,q.z-E.z):9;if((q.t-=dt)<0){q.t=.5+Math.random()*2.2;q.v=Math.random()<.45?0:(Math.random()<.5?-1:1)*.55;q.a+=Math.random()-.5}if(p<1.7){q.v=1.9;q.a=atan2(-(q.z-E.z),q.x-E.x);q.t=.6}
    const x=q.x+cos(q.a)*q.v*dt,z=q.z-sin(q.a)*q.v*dt,d=orilla(x,z);if(d<-.4&&d>-2.1&&caja(x,z)>.4){q.x=x;q.z=z}else{q.a+=PI*.6;q.t=.4}
    const h=d>-1.25?PERFIL[5][1]-.33*suave((d+1.25)/1):PERFIL[5][1];q.o.position.set(q.x,h+(q.v?abs(sin(reloj*22))*.018:0),q.z);q.o.rotation.set(0,q.a,q.v?sin(reloj*24)*.07:0)}
  MARIPOSAS.forEach((q,i)=>{if(hypot(q.x-mira.x,q.z-mira.z)>13){q.g.visible=false;if(!calido||!dia||Math.random()>dt*2)return;const a=Math.random()*PI*2,r=2+Math.random()*8,x=mira.x+cos(a)*r,z=mira.z+sin(a)*r;if(orilla(x,z)>-1.6||caja(x,z)<.5)return;q.x=x;q.z=z}
    if(!dia){q.g.visible=false;q.x=999;return}q.g.visible=true;const t=reloj*.7+q.f,x=q.x+sin(t)*.9+sin(t*2.3)*.3,z=q.z+cos(t*.8)*.8,y=SUELO+.55+sin(t*1.9)*.25+sin(reloj*9+q.f)*.04;q.g.rotation.y=atan2(x-q.g.position.x,z-q.g.position.z);q.g.position.set(x,y,z);const w=sin(reloj*17+q.f*3)*1.05;q.g.children[0].rotation.z=w;q.g.children[1].rotation.z=-w})}
