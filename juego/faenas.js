// Faenas: coger madera, coger un coco y pescar. El cuerpo sigue una pose y las manos van a donde está la cosa, no al revés
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const lenoO=mk(b=>{b.liso=1;for(const [y,z,c] of[[0,-.055,WL],[.015,.06,WD],[.1,0,WL]]){b.add(CY(1,1,9),c,0,y,z,.062,.78,.062,0,0,PI/2);for(const s of[-1,1])b.add(CY(1,1,9),'#e3b57c',s*.392,y,z,.05,.006,.05,0,0,PI/2)}}),cocoO=mk(b=>{b.liso=1;b.add(SP(12),'#7a4a2a',0,0,0,.115,.125,.115).add(SP(8),'#a87042',0,.075,0,.075,.055,.075);for(let i=0;i<3;i++)b.add(SP(6),'#3a2115',cos(i*2.1)*.035,.118,sin(i*2.1)*.035,.014)})
lenoO.visible=cocoO.visible=false
// Se dibujan después de quien los carga: si no, lo marcarían como tapado
for(const o of[lenoO,cocoO])o.traverse(q=>q.renderOrder=3)
// Lleva la mano a un punto del mundo. w: cuánto manda el punto sobre la pose (0 a 1), para entrar y salir sin saltos
function manoA(g,l,p,w=1){if(w<=0)return;const H=g.h[3+l].quaternion,C=g.h[5+l].quaternion,a=H.clone(),b=C.clone();mano(g,l,p);if(w<1){H.copy(a.slerp(H,w));C.copy(b.slerp(C,w));g.h[1].updateMatrixWorld(true)}}
const entra_=(t,a,b)=>suave((t-a)/(b-a))

// ---------- Madera y cocos. t<0: se acerca; luego baja, agarra, levanta y guarda
let coge=null
const FAENA={madera:{ag:.5,li:1.2,fin:1.65},coco:{ag:.68,li:1.05,fin:1.45}}
function faena(i,k,texto){guardarCosa();coge={i,k,texto,t:-1,w:0,on:0}}
function guardarCosa(){if(!coge)return;const c=coge;coge=null;lenoO.visible=cocoO.visible=false;yo.dobla=0;if(modo==='juego')aviso(c.texto)}
// Mientras coge algo, los pies obedecen a la faena; en cuanto lo tiene arriba, vuelves a mandar tú
function pasosCoger(dx,dz,m,dt){const c=coge,q=COSAS[c.i],ux=q.x-E.x,uz=q.z-E.z,d=hypot(ux,uz)||1
  if(c.t<0){c.w+=dt;if(d>(c.k==='coco'?.95:.62)&&c.w<.8)return[ux/d,uz/d,.75];c.t=0}
  if(c.t<FAENA[c.k].li){cara+=wrap(atan2(ux,uz)-cara,PI*2)*min(1,dt*9);return[0,0,0]}return[dx,dz,m]}
const poseCoger=()=>coge&&coge.t>=0&&coge.t<FAENA[coge.k].li?coge.k:''
const cgA=V3(),cgB=V3()
function verCoger(dt){const c=coge;if(!c)return;if(!E.pie||nada||alto||E.dentro)return guardarCosa();if(c.t<0)return;c.t+=dt;const f=FAENA[c.k],t=c.t,m=c.k==='madera',u=medida(yo),sube=clamp((t-f.ag-.06)/(f.li-f.ag-.06),0,1)
  // La madera pesa: arranca despacio. El coco no
  const arr=suave(m?sube**1.5:sube);yo.dobla=entra_(t,m?0:.22,f.ag-.04)*(1-arr);yo.carga=m?entra_(t,f.ag,f.li)*(1-entra_(t,f.li,f.fin)):0
  const o=m?lenoO:cocoO,g=entra_(t,f.li,f.fin),x0=m?0:.12,p=cgA
  if(m)p.set(0,.15+arr*.62+sin(t*31)*.006*(1-arr)*sube,.54-arr*.12)
  else{const k=min(1,t/.34),b=max(0,t-.34),mar_=c.mar??=orilla(E.x+sin(cara)*.35,E.z+cos(cara)*.35)<1.3;p.set(x0,k<1?3.6-3.46*k*k:.14+abs(sin(b*13))*.2*max(0,1-b*3.4),.56);if(k===1&&!c.cae){c.cae=1;cgB.copy(p).multiplyScalar(u);yo.localToWorld(cgB);if(mar_){salpica(cgB.x,cgB.z,8,.6);onda(cgB.x,cgB.z,.7)}else for(let i=0;i<6;i++)chispa(cgB.x,SUELO+.06,cgB.z,Math.random()*2-1,.7,Math.random()*2-1,.4,.11,'#e8cf9b',1.5,.5,1);suena('coco')}p.y+=(.8-p.y)*arr;p.z+=(.4-p.z)*arr}
  // Guardar: a un costado, a la bolsa, haciéndose chico
  p.x+=((m?.4:.3)-p.x)*g;p.y+=(.66-p.y)*g;p.z+=(.02-p.z)*g
  if(t>=f.ag&&!c.on){c.on=1;if(m)suena('tronco')}
  o.visible=m?!!c.on:true;yo.updateWorldMatrix(true,true);o.position.copy(yo.localToWorld(cgB.copy(p).multiplyScalar(u)));o.rotation.set(m?0:t*2*(1-arr),yo.rotation.y,0);o.scale.setScalar(max(.01,1-g*g))
  const w=entra_(t,m?.05:.25,f.ag-.05)*(1-g);for(const l of m?[0,1]:[1])manoA(yo,l,yo.localToWorld(cgB.set(p.x+(m?l?.27:-.27:0),p.y+(m?.02:.13),p.z).multiplyScalar(u)),w)
  if(!m&&g>.8&&!c.go){c.go=1;for(let i=0;i<4;i++)chispa(o.position.x,o.position.y+.05,o.position.z,Math.random()*.8-.4,.9,Math.random()*.8-.4,.35,.08,'#bfefff',6,.9)}
  if(t>=f.fin)guardarCosa()}

// ---------- Pescar, en tres tiempos: lanzar, esperar y tirar. Al final, el pez en la mano
const LANCE=.95,MUESTRA=2.1
function clipPesca(){if(modo==='pesca'&&pez?.q)return pez.t<LANCE?'lanza':'pesca';if(E.pie||modo!=='juego'||capt.t>=(capt.ok?MUESTRA:.8))return'';return capt.ok&&capt.t>1?'muestra':'tira'}
// Giro de la caña (0: al frente, 1.57: derecha arriba) y dónde va el puño, en el cuerpo de quien pesca
function gestoCana(clip){const v=reloj,af=aire.f;let a=.85+sin(v*1.25)*.045*af,x=.1,y=.84,z=.36,l=sin(v*.9)*.05*af
  if(clip==='lanza'){const p=pez.t/LANCE,at=entra_(p,0,.42),ad=entra_(p,.46,.62),fi=entra_(p,.7,1);a=.85+1.4*at-1.95*ad+.55*fi;x+=.1*at*(1-ad);y+=.34*at*(1-ad);z-=.24*at*(1-ad)}
  else if(clip==='tira'){const k=entra_(capt.t,0,.22),r=1-entra_(capt.t,.35,.8);a+=k*(.35+.45*r)+(capt.ok?sin(capt.t*46)*.03*r:0);y+=.12*k*r;z-=.12*k*r}
  else if(clip==='muestra'){const k=entra_(capt.t,1,1.35);a+=.35*(1-k)+.1*k;l+=.3*k;x+=.12*k;y-=.1*k}
  return[a,x,y,z,l]}
const pcA=V3(),pcB=V3(),pcC=V3(),pcQ=new T.Quaternion()
function pescando(t,clip,dt){const q=modo==='pesca'&&pez?.q||capt,u=medida(t),[a,x,y,z,l]=gestoCana(clip);t.wm=min(1,(t.wm||0)+dt*5)
  t.updateWorldMatrix(true,true);const L=(v,x,y,z)=>t.localToWorld(v.set(x,y,z).multiplyScalar(u));L(pt,x,y,z);pb.set(l,sin(a),cos(a)).normalize().applyQuaternion(t.getWorldQuaternion(pcQ))
  // La derecha lleva el puño; la izquierda, el talón de la caña, y al final suelta para tomar el pez
  const pe=clip==='muestra'?1:clip==='tira'&&capt.ok?entra_(capt.t,.55,.95):0;cana.position.copy(pt).addScaledVector(pb,-.12);cana.quaternion.setFromUnitVectors(ARR,pb);manoA(t,1,pcA.copy(pt),t.wm)
  capt.m||=V3();L(capt.m,-.36,1.14,.44);const ba=1-entra_(capt.t,1.6,MUESTRA);pcA.copy(pt).addScaledVector(pb,-.17).lerp(capt.m,pe);manoA(t,0,pcA,t.wm*(clip==='muestra'?.25+.75*ba:1));puntaMano(t,0,capt.m)
  // El hilo sale de la punta y acaba en la boya, o en la boca del pez
  pt.copy(pb).multiplyScalar(1.58).add(cana.position);const pica=clip==='pesca'&&abs(pez.m-pez.a-pez.w/2)<pez.w/2,by=ola(q.x,q.z)+.05-(pica?.13:0)+sin(reloj*3)*.03,fin=pcB.set(q.x,by,q.z);let comba=pica?.08:.45
  if(clip==='lanza'){const k=clamp((pez.t/LANCE-.56)/.4,0,1);pcC.set(pt.x,pt.y-.45,pt.z);fin.lerpVectors(pcC,pcB.clone(),k);fin.y+=sin(k*PI)*.9;comba=.12*k;if(k===1&&!q.caeB){q.caeB=1;salpica(q.x,q.z,7,.55);onda(q.x,q.z,.8)}}else q.caeB=0
  if(clip==='tira'||clip==='muestra'){comba=.04;if(capt.ok&&capt.boca)fin.copy(capt.boca);else{const k=entra_(capt.t,.05,.55);pcC.set(pt.x,pt.y-.45,pt.z);fin.lerp(pcC,k);fin.y+=sin(k*PI)*.7}}
  boya.visible=!(capt.ok&&(clip==='tira'||clip==='muestra'));boya.position.copy(fin);if(pica&&!q.pico)onda(q.x,q.z,.55);q.pico=pica
  hilo.visible=clip!=='muestra'||capt.t<1.6;const p=hiloG.attributes.position,yf=fin.y+(boya.visible?.2:0);for(let i=0;i<13;i++){const k=i/12;p.setXYZ(i,pt.x+(fin.x-pt.x)*k,pt.y+(yf-pt.y)*k-sin(k*PI)*comba,pt.z+(fin.z-pt.z)*k)}p.needsUpdate=true}
// El pez sale del agua, vuela a la mano, se queda colgando de la boca y va al barril
function verPez(){capt.o.forEach((g,i)=>{g.visible=i===capt.c&&!!capt.ok&&capt.t<MUESTRA&&!!capt.m;if(!g.visible)return;const t=capt.t,k=clamp((t-.12)/.86,0,1),h=capt.m,e=1.08,s=e*(1-entra_(t,1.75,MUESTRA)),yaw=atan2(-(E.bz-capt.z),E.bx-capt.x),b=capt.boca||=V3()
    b.set(capt.x+(h.x-capt.x)*k,ola(capt.x,capt.z)*(1-k)+h.y*k+sin(k*PI)*1.5,capt.z+(h.z-capt.z)*k);if(t>1.6)b.y-=entra_(t,1.6,MUESTRA)*.35
    g.rotation.set(0,yaw,k<1?PI/2*(.35+.65*k)+sin(t*22)*.1:PI/2+sin(t*9)*.1*max(0,1.7-t),'YZX');g.scale.setScalar(max(.01,s));g.position.copy(b).sub(cgB.set(.4*s,0,0).applyEuler(g.rotation));colear(g,t*(k<1?26:17),k<1?1.1:.8*max(.25,1.9-t))
    if(k<1&&Math.random()<.6)chispa(b.x,b.y-.3,b.z,0,.2,0,.6,.1,'#dff6fa',8);if(k===1&&!capt.ca){capt.ca=1;suena('coletazo')}});if(capt.t<.1)capt.ca=0}
