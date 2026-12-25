'use strict'
// Todo el sonido, hecho con código: ambiente, pasos, remos, voces, efectos y música.
// suena(nombre,x,z,fuerza): con x,z se oye más lejos y hacia el lado donde ocurre; sin ellos, de frente.
const Son=(()=>{
let filS=null,ac=null,vol,volM,volF,duck,eco,blanco_,grave,cuerda=[],desde=0
const az=Math.random,entre=(a,b)=>a+az()*(b-a),uno=l=>l[az()*l.length|0],hz=m=>440*2**((m-69)/12)
const volumen=()=>{if(ac){volM.gain.value=(AJ.musica/7)**1.6*.4;volF.gain.value=(AJ.efectos/8)**1.6}}

// ---------- Materia prima: ruido sin costura (el final se funde con el principio) y una cuerda pulsada
function ruidoSin(seg,paso){const r=ac.sampleRate,n=seg*r|0,x=r*.5|0,bf=ac.createBuffer(1,n,r),d=bf.getChannelData(0),t=new Float32Array(n+x);let v=0;for(let i=0;i<n+x;i++){const w=az()*2-1;v=paso?v*.985+w*.015:w;t[i]=paso?v*7:w*.6}for(let i=0;i<n;i++)d[i]=i<x?t[i]*Math.sqrt(i/x)+t[n+i]*Math.sqrt(1-i/x):t[i];return bf}
function pulsar(f,seg,br){const r=ac.sampleRate,n=seg*r|0,bf=ac.createBuffer(1,n,r),d=bf.getChannelData(0),P=round(r/f),l=new Float32Array(P);let u=0;for(let i=0;i<P;i++){u=u*(1-br)+(az()*2-1)*br;l[i]=u/Math.sqrt(br)}for(let i=0,j=0;i<n;i++){const k=(j+1)%P;d[i]=l[j]*min(1,(n-i)/r/.12)*.8;l[j]=(l[j]+l[k])*.4982;j=k}bf.f=r/P;return bf}
function armar(ctx){ac=ctx;tv=prox=hastaH=0;nivelD=1;ult={};desde=performance.now();const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=8;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.2;vol=ac.createGain();vol.gain.value=.72;tPul=0;vol.connect(lim);lim.connect(ac.destination);duck=ac.createGain();duck.connect(filS=filtro(18e3,'lowpass',.4));filS.connect(vol);[volM,volF]=[duck,vol].map(d=>{const g=ac.createGain();g.connect(d);return g});volumen()
  blanco_=ruidoSin(5.3);grave=ruidoSin(11.7,1);cuerda=[[82.4,.55],[164.8,.5],[329.6,.6]].map(([f,b])=>pulsar(f,2.1,b))
  // Un poco de eco de cueva, para campanas y música
  const r=ac.sampleRate,n=r*1.9|0,b=ac.createBuffer(2,n,r);for(let c=0;c<2;c++){const d=b.getChannelData(c);let v=0;for(let i=0;i<n;i++){v=v*.45+(az()*2-1)*.55;d[i]=v*(1-i/n)**3.2}}eco=ac.createConvolver();eco.buffer=b;const ge=ac.createGain();ge.gain.value=.5;eco.connect(ge);ge.connect(vol);capas()}

// ---------- Tres formas de hacer ruido: una nota, un soplo y una cuerda
function salida(g,o){let u=g;if(o.pan&&ac.createStereoPanner){u=ac.createStereoPanner();u.pan.value=clamp(o.pan,-1,1);g.connect(u)}u.connect(o.m?volM:volF);if(o.eco){const e=ac.createGain();e.gain.value=o.eco*(o.m?volM:volF).gain.value;u.connect(e);e.connect(eco)}}
function env(o,t){const g=ac.createGain(),a=o.a??.004,v=max(.0002,o.m?o.v:o.v*2.1/(1+o.v*1.3)),d=o.d;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);if(o.s)g.gain.setValueAtTime(v,t+max(a,d*o.s));g.gain.exponentialRampToValueAtTime(.0001,t+max(d,a+.02));return g}
function filtro(f,tipo,q=1){const k=ac.createBiquadFilter();k.type=tipo;k.frequency.value=f;k.Q.value=q;return k}
// o: f frecuencia, to final, d duración, v volumen, a ataque, s cuánto se sostiene, w forma, lp filtro, at retraso
function nota(o){const t=(o.t??ac.currentTime)+(o.at||0),s=ac.createOscillator(),g=env(o,t);s.type=o.w||'sine';s.frequency.setValueAtTime(o.f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+o.d*(o.k||1));if(o.de)s.detune.value=o.de;if(o.vib){const l=ac.createOscillator(),q=ac.createGain();l.frequency.value=5.2;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(o.vib,t+min(.4,o.d*.6));l.connect(q);q.connect(s.detune);l.start(t);l.stop(t+o.d+.1)}
  if(o.lp){const k=filtro(o.lp,'lowpass',.8);if(o.lp2)k.frequency.exponentialRampToValueAtTime(o.lp2,t+o.d);s.connect(k);k.connect(g)}else s.connect(g);salida(g,o);s.start(t);s.stop(t+o.d+.08)}
function soplo(o){const t=(o.t??ac.currentTime)+(o.at||0),s=ac.createBufferSource(),bf=o.b?grave:blanco_,k=filtro(o.f,o.w||'bandpass',o.q||.8),g=env(o.b?o:{...o,v:o.v*2.7},t);s.buffer=bf;s.loop=true;if(o.to)k.frequency.setValueAtTime(o.f,t),k.frequency.exponentialRampToValueAtTime(o.to,t+o.d);s.connect(k);k.connect(g);salida(g,o);s.start(t,az()*(bf.duration-.1));s.stop(t+o.d+.08)}
function toca(m,o){const f=hz(m),i=f<125?0:f<260?1:2,t=o.t??ac.currentTime,s=ac.createBufferSource(),g=ac.createGain();s.buffer=cuerda[i];s.playbackRate.value=f/cuerda[i].f;g.gain.setValueAtTime(o.v,t);if(o.d){g.gain.setValueAtTime(o.v,t+o.d*.6);g.gain.exponentialRampToValueAtTime(.0001,t+o.d)}const k=filtro(min(7500,f*(o.lp||6)),'lowpass',.5);s.connect(k);k.connect(g);salida(g,o);s.start(t);if(o.d)s.stop(t+o.d+.05)}

// ---------- Efectos. v: fuerza, p: lado. Todos cambian un poco cada vez
const golpe_=(v,p,f=150,d=.16,at=0)=>{nota({f:f*entre(.92,1.08),to:f*.45,d,v:v*.5,pan:p,at});soplo({f:f*6,d:d*.4,v:v*.3,pan:p,at,q:.7})}
const leña=(v,p,f=420,at=0)=>{for(const [k,a] of [[1,.5],[2.3,.22],[3.9,.1]])nota({f:f*k*entre(.95,1.05),d:.09/Math.sqrt(k),v:v*a,pan:p,at,w:'triangle'});soplo({f:1900,d:.03,v:v*.25,pan:p,at})}
const gotas=(v,p,n,at=0,d=.5)=>{for(let i=0;i<n;i++){const f=entre(500,1700);nota({f,to:f*entre(1.5,2.3),d:entre(.03,.08),v:v*entre(.04,.13),pan:p+entre(-.2,.2),at:at+az()*d})}}
const moneda=(v,at)=>{const f=entre(2500,3300);for(const k of[1,1.47,2.09])nota({f:f*k,d:.28/k,v:v*.09/k,at,eco:.2})}
const bronce=(v,p,f=330,d=4)=>{for(const [k,a,t] of [[.5,.32,1],[1,.5,.75],[1.19,.24,.6],[1.5,.17,.5],[2,.3,.42],[2.74,.14,.25],[4.1,.08,.14]])nota({f:f*k*entre(.998,1.002),d:d*t,v:v*a*.5,pan:p,eco:.5});soplo({f:2600,d:.05,v:v*.3,pan:p})}
const PASO={
  arena:(v,p)=>{soplo({f:entre(700,1100),to:380,d:entre(.1,.15),v:v*.3,a:.018,pan:p,q:.6});soplo({f:2900,d:.05,v:v*.07,at:.02,pan:p})},
  hierba:(v,p)=>{soplo({f:entre(2100,3300),d:entre(.07,.12),v:v*.17,a:.015,pan:p,q:.7});nota({f:entre(80,105),to:50,d:.07,v:v*.2,pan:p})},
  piedra:(v,p)=>{const f=entre(850,1350);nota({f,to:f*.6,d:.035,v:v*.15,w:'triangle',pan:p});soplo({f:f*2.1,d:.035,v:v*.22,pan:p,q:1.4});nota({f:entre(115,150),to:70,d:.06,v:v*.25,pan:p})},
  madera:(v,p)=>{const f=entre(150,215);nota({f,to:f*.7,d:.11,v:v*.4,pan:p,w:'triangle'});nota({f:f*2.7,d:.05,v:v*.12,pan:p});soplo({f:1300,d:.025,v:v*.12,pan:p})},
  nieve:(v,p)=>{for(let i=0;i<4;i++)soplo({f:entre(1500,3800),d:.045,v:v*entre(.08,.2),at:i*.025+az()*.012,pan:p,q:2.2})},
  ceniza:(v,p)=>{soplo({f:entre(420,640),d:.13,v:v*.32,a:.02,pan:p,q:.6});for(let i=0;i<2;i++)soplo({f:entre(3000,5000),d:.02,v:v*.1,at:.02+az()*.06,pan:p,q:2})}}
const S={
  // Navegar
  remo:(v,p)=>{soplo({f:480,to:1500,d:.24,v:v*.46,a:.03,pan:p,q:.7});nota({f:entre(170,230),to:90,d:.15,v:v*.16,pan:p});gotas(v,p,5,.32,.35);if(az()<.7)S.crujido(v*.4,p)},
  remoSale:(v,p)=>{soplo({f:1500,to:700,d:.35,v:v*.1,a:.12,pan:p})},
  crujido:(v,p)=>{const f=entre(65,150),n=5+az()*9|0;let t=0;for(let i=0;i<n;i++){t+=entre(.018,.05);nota({f:f*(1+i*.02)*entre(.96,1.04),d:.03,v:v*.13*sin((i+1)/(n+1)*PI),w:'sawtooth',lp:900,at:t,pan:p})}},
  vela:(v,p)=>{for(let i=0,t=0;i<3+az()*3;i++,t+=entre(.07,.15))soplo({b:1,f:entre(240,460),d:.12,v:v*entre(.3,.7),a:.02,at:t,pan:p,q:.6})},
  casco:(v,p)=>{soplo({f:entre(350,700),to:260,d:entre(.25,.5),v:v*.2,a:.07,pan:p,q:.6});gotas(v*.6,p,3,.1,.4)},
  choque:(v,p)=>{golpe_(v*1.3,p,95,.4);leña(v*.7,p,260,.03);S.crujido(v*1.6,p)},
  roca:(v,p)=>{golpe_(v*1.2,p,75,.4);for(let i=0;i<5;i++)soplo({f:entre(600,1800),d:.07,v:v*.25,at:.04+az()*.3,pan:p,q:1.5})},
  subir:()=>{PASO.madera(1.1,0);nota({f:150,to:85,d:.2,v:.3,at:.13});S.crujido(1,0);gotas(.8,0,4,.15,.4)},
  bajar:()=>{gotas(1,0,6,0,.25);PASO.arena(1.6,0);soplo({f:800,to:300,d:.3,v:.2,a:.03})},
  // Agua y peces
  salpica:(v,p)=>{soplo({f:900,to:entre(1900,2600),d:.12+v*.13,v:v*.26,pan:p,q:.6});soplo({f:2600,to:700,d:.25+v*.3,v:v*.12,at:.08,a:.03,pan:p});gotas(v,p,3+v*6|0,.1,.35+v*.2)},
  lanzar:()=>{soplo({f:700,to:2600,d:.2,v:.2,a:.09,q:1.6});nota({f:entre(560,680),to:260,d:.09,v:.16,at:.36});gotas(.8,0,3,.38,.15)},
  carrete:(v,p)=>{for(let i=0;i<9;i++)soplo({f:entre(3200,3900),d:.014,v:v*.13,at:i*.034,pan:p,q:5})},
  coletazo:(v,p)=>{for(let i=0;i<4;i++){soplo({f:entre(500,900),d:.05,v:v*.3,at:i*.13+az()*.03,pan:p});nota({f:130,to:80,d:.06,v:v*.2,at:i*.13,pan:p})}},
  fallo:()=>{nota({f:262,to:247,d:.18,v:.12,w:'triangle'});nota({f:208,to:185,d:.32,v:.13,w:'triangle',at:.15})},
  // Manos
  comer:()=>{for(let i=0;i<4;i++)for(let j=0;j<3;j++)soplo({f:entre(900,2400),d:.035,v:entre(.12,.24),at:i*.19+j*.022,q:1.8});nota({f:170,to:95,d:.12,v:.16,at:.86})},
  beber:()=>{for(let i=0;i<4;i++){const f=entre(260,330);nota({f,to:f*1.75,d:.1,v:.19,at:i*.2});nota({f:f*2,to:f*1.2,d:.05,v:.05,at:i*.2+.09})}soplo({f:1300,to:600,d:.35,v:.06,a:.1,at:.9})},
  martillo:()=>{for(let i=0;i<3;i++){leña(1,0,entre(480,560),i*.21);nota({f:entre(1500,1750),d:.12,v:.05,at:i*.21,w:'triangle'})}},
  tronco:(v,p)=>{for(let i=0;i<3;i++)leña(entre(.5,.9),p,entre(230,400),i*.09+az()*.03)},
  coco:()=>{for(const a of[0,.13]){nota({f:entre(560,640),to:430,d:.09,v:.28,w:'triangle',at:a});soplo({f:1200,d:.03,v:.12,at:a})}gotas(.7,0,3,.2,.2)},
  hojas:()=>{for(let i=0;i<5;i++)soplo({f:entre(2500,5200),d:.09,v:.12,a:.03,at:i*.07});nota({f:entre(420,520),to:300,d:.06,v:.12,at:.3})},
  chorro:()=>{soplo({f:850,to:1500,d:1.2,v:.17,a:.12,q:1});gotas(1.1,0,16,0,1.1);nota({f:300,to:620,d:1.1,v:.05,a:.2})},
  cofre:()=>{const n=12;for(let i=0;i<n;i++)nota({f:210+i*17+entre(-9,9),d:.035,v:.09,w:'sawtooth',lp:1500,at:i*.034});leña(.7,0,200,.44);for(let i=0;i<5;i++)moneda(.8,.5+i*.075)},
  monedas:()=>{for(let i=0;i<5;i++)moneda(1,i*.07+az()*.03)},
  llave:()=>{for(let i=0;i<4;i++)nota({f:entre(2100,3900),d:.16,v:.08,at:i*.06,w:'triangle',eco:.3});leña(.5,0,700,.3)},
  piedra:(v,p,k=0)=>{soplo({b:1,f:300,d:.7,v:.5,a:.06});const f=[196,247,294,392][k]||150;for(const [m,a] of [[1,.2],[2.01,.09],[3.02,.05]])nota({f:f*m,d:1.6,v:a,eco:.6})},
  losa:()=>{soplo({b:1,f:190,d:1.8,v:.9,a:.2});for(let i=0;i<9;i++)soplo({f:entre(400,1200),d:.09,v:.18,at:i*.17,q:2});golpe_(1.2,0,60,.6,1.6)},
  tela:()=>{for(let i=0;i<3;i++)soplo({f:entre(1200,2200),d:.17,v:.13,a:.06,at:i*.12,q:.6})},
  // Peligro
  canon:(v,p)=>{nota({f:125,to:30,d:.65,v:v*.8,pan:p});soplo({b:1,f:900,to:120,d:.9,v:v*1.3,pan:p,w:'lowpass',eco:.4});soplo({f:1700,d:.07,v:v*.5,pan:p})},
  impacto:(v,p)=>{nota({f:100,to:34,d:.42,v:v*.6,pan:p});for(let i=0;i<6;i++)leña(v*entre(.2,.55),p,entre(220,700),i*.045+az()*.03);soplo({b:1,f:700,to:150,d:.5,v:v*.8,pan:p})},
  cuerno:(v,p)=>{for(const [f,d] of [[98,0],[98,9],[147,-6],[196,4]])nota({f,to:f*.97,d:1.7,v:v*.13,a:.22,s:.6,w:'sawtooth',lp:300,lp2:900,de:d,pan:p,eco:.5})},
  alerta:()=>{nota({f:entre(470,500),d:.1,v:.13,w:'triangle'});nota({f:entre(700,740),d:.13,v:.13,w:'triangle',at:.09})},
  latido:()=>{nota({f:62,to:40,d:.13,v:.5});nota({f:56,to:36,d:.15,v:.36,at:.17})},
  atrapado:()=>{golpe_(1,0,110,.3);[330,277,220,165].forEach((f,i)=>nota({f,d:.3,v:.11,w:'triangle',at:.1+i*.13,eco:.3}));for(let i=0;i<6;i++)nota({f:entre(1800,2900),d:.09,v:.05,at:.5+i*.05})},
  rayo:(v,p)=>{soplo({f:3200,to:800,d:.14,v:v*.6,pan:p,w:'highpass'});soplo({b:1,f:480,to:70,d:2.6,v:v*1.5,at:.09,a:.05,pan:p,w:'lowpass',eco:.4});soplo({b:1,f:200,d:1.4,v:v*.7,at:.9,a:.4,pan:-p})},
  hielo:(v,p)=>{for(let i=0;i<8;i++){const f=entre(1700,5200);nota({f,to:f*.7,d:entre(.05,.2),v:v*.09,at:az()*.3,pan:p+entre(-.3,.3)})}soplo({f:3000,to:900,d:.35,v:v*.45,pan:p,q:.7});nota({f:210,to:58,d:.4,v:v*.4,pan:p})},
  lava:(v,p)=>{nota({f:78,to:32,d:.6,v:v*.6,pan:p});soplo({b:1,f:420,to:120,d:.9,v:v*1.1,pan:p,w:'lowpass'});soplo({f:4200,to:1800,d:.8,v:v*.12,at:.08,a:.05,pan:p})},
  temblor:()=>{soplo({b:1,f:95,d:2.2,v:1.5,a:.5,w:'lowpass'});nota({f:44,to:36,d:1.9,v:.35,a:.4})},
  remolino:(v,p)=>{soplo({f:300,to:780,d:.9,v:v*.35,a:.3,pan:p,q:1.5})},
  hundir:(v,p)=>{S.crujido(v*2,p);for(let i=0;i<14;i++){const f=entre(130,420);nota({f,to:f*1.9,d:.13,v:v*.14,at:.3+az()*1.6,pan:p})}soplo({b:1,f:500,to:130,d:2,v:v*.9,a:.3,pan:p})},
  granOla:(v,p)=>{soplo({b:1,f:160,to:900,d:3,v:v*1.6,a:2,pan:p,w:'lowpass'});soplo({f:1100,to:2600,d:2.2,v:v*.5,at:1.6,a:.7,pan:-p});nota({f:36,to:52,d:3,v:v*.5,a:1.6})},
  // Señales
  campana:(v,p)=>bronce(v,p),boya:(v,p)=>bronce(v,p,entre(505,515),2.6),
  logro:()=>{const b=uno([0,2,5]);[60,64,67,72].forEach((m,i)=>{toca(m+b,{v:.34,t:ac.currentTime+i*.085,eco:.4});nota({f:hz(m+b+12),d:.6,v:.045,at:i*.085,eco:.4})})},
  marca:()=>{[69,74].forEach((m,i)=>toca(m,{v:.26,t:ac.currentTime+i*.11,eco:.4}))},
  boton:()=>{leña(.55,0,entre(330,390));soplo({f:700,d:.05,v:.08})},
  opcion:()=>{leña(.32,0,entre(560,650))},
  pagina:()=>{soplo({f:2300,to:4300,d:.17,v:.13,a:.07,q:.6});soplo({f:3500,to:1500,d:.14,v:.1,at:.16,a:.02,q:.6})},
  pluma:v=>soplo({f:entre(3600,5200),d:entre(.04,.08),v:v*.045,a:.015,q:2.5}),
  telon:()=>{soplo({b:1,f:260,to:700,d:1.7,v:.4,a:.7});[45,52,57].forEach((m,i)=>toca(m,{v:.3,t:ac.currentTime+.25+i*.14,eco:.7}))},
  titulo:()=>[57,60,64,69].forEach((m,i)=>toca(m,{v:.4,t:ac.currentTime+i*.12,eco:.6})),
  tabla:()=>{leña(.7,0,260);S.salpica(.6,0)},
  tapa:v=>{soplo({b:1,f:300,to:2600,d:.95,v:v*.9,a:.6,q:.5});soplo({b:1,f:2600,to:260,d:1.1,v:v*.8,at:.8,a:.05,q:.5});soplo({f:3000,to:1200,d:1,v:v*.1,at:.7,a:.2})},
  prende:(v,p)=>{soplo({b:1,f:260,to:1400,d:.6,v:v*.8,a:.12,pan:p});for(let i=0;i<4;i++)S.chispa(v,p)},
  silbido:(v,p)=>{nota({f:1450,to:2050,d:.28,v:v*.12,a:.05,pan:p,eco:.5});nota({f:2050,to:1350,d:.42,v:v*.12,a:.04,at:.3,pan:p,eco:.5})},
  // Animales
  gaviota:(v,p)=>{const n=1+az()*4|0,b=entre(.9,1.12);for(let i=0;i<n;i++){const f=(1250-i*50)*b;nota({f,to:f*.68,d:entre(.2,.34),v:v*.06,a:.03,at:i*.33+az()*.04,pan:p,w:'sawtooth',lp:3100,eco:.25})}},
  pajaro:(v,p)=>{const f=entre(2300,3900),n=2+az()*4|0,k=uno([1.25,.8,1.5]);for(let i=0;i<n;i++)nota({f,to:f*k,d:.07,v:v*.035,at:i*entre(.1,.13),pan:p,eco:.3})},
  grillo:(v,p)=>{const f=entre(3900,4700);for(let i=0;i<3+az()*3;i++)for(let j=0;j<3;j++)nota({f,d:.022,v:v*.016,at:i*.21+j*.03,pan:p})},
  ballena:(v,p)=>{const f=entre(95,150);nota({f,to:f*entre(1.5,2.1),d:2.3,v:v*.1,a:.7,pan:p,eco:.9,vib:18});nota({f:f*1.9,to:f*.8,d:2.6,v:v*.09,a:.4,at:2.1,pan:p,eco:.9,vib:18})},
  grunido:(v,p)=>{for(let i=0;i<2;i++)nota({f:entre(95,120),to:entre(130,160),d:.42,v:v*.2,w:'sawtooth',lp:420,at:i*.5,pan:p,vib:26})},
  canto:(v,p,n=4)=>{[57,60,64,69].slice(0,n||4).forEach((m,i)=>{for(const [k,s,d] of[[0,0,1.1],[1.05,3,.9],[2,-2,1.7]])nota({f:hz(m+s),d,v:v*.075,a:.18,s:.8,w:'triangle',at:k,eco:.7,vib:6,pan:(i-1.5)*.2})})},
  cachorro:(v,p)=>{for(let i=0;i<1+az()*2;i++){const f=entre(560,700);nota({f,to:f*.6,d:.1,v:v*.17,w:'sawtooth',lp:1900,at:i*.2,pan:p})}},
  aullido:(v,p)=>{const f=entre(390,430);nota({f:f*.7,to:f*1.35,d:.6,v:v*.1,a:.2,s:.9,w:'triangle',pan:p,eco:.7});nota({f:f*1.35,to:f*.8,d:1.5,v:v*.1,a:.1,at:.52,s:.4,w:'triangle',pan:p,eco:.7,vib:25})},
  chispa:(v,p)=>{for(let i=0;i<1+az()*3;i++)soplo({f:entre(1200,5200),d:entre(.008,.03),v:v*entre(.1,.34),at:az()*.18,pan:p,q:2})},
  oleada:(v,p)=>{const d=entre(2.6,4.4);soplo({f:entre(380,520),to:entre(1000,1500),d:d*.5,v:v*.21,a:d*.4,pan:p,q:.5});soplo({f:entre(2200,3000),to:700,d:d*.75,v:v*.1,at:d*.36,a:.25,pan:p*.6,q:.4})}
}
const listo=()=>ac&&!(ac.state!=='running'&&performance.now()-desde>500)
const donde=(x,z,al=26)=>{const a=x-mira.x,b=z-mira.z;return[max(0,1-hypot(a,b)/al)**1.4,clamp((a-b)*.707/13,-.85,.85)]}
let ult={}
// El volumen general está a cuerda: si el juego deja de correr (sales de la app, se apaga la pantalla), se calla solo en un segundo, sin esperar ningún aviso del teléfono
let tPul=0
function latir(){const t=ac.currentTime,g=vol.gain;if(t<tPul)return;const mudo=tPul&&t>tPul+.7;g.cancelScheduledValues(t);g.setValueAtTime(mudo?.0001:.72,t);if(mudo)g.linearRampToValueAtTime(.72,t+.3);g.setValueAtTime(.72,t+1);g.linearRampToValueAtTime(.0001,t+1.35);tPul=t+.3}
function dormir(){if(!ac)return;const t=ac.currentTime;vol.gain.cancelScheduledValues(t);vol.gain.setValueAtTime(.0001,t);tPul=t-9;callarVoz();ac.suspend()}
function suena(n,x,z,k=1,...r){if(!listo())return;const t=ac.currentTime;if(t-(ult[n]??-9)<.035)return;ult[n]=t;let v=k,p=0;if(x!=null){const [c,q]=donde(x,z,n==='campana'||n==='boya'?60:n==='canon'||n==='rayo'?40:26);v*=c;p=q;if(v<.03)return}S[n](v,p,...r)}

// ---------- Voces: cada quien tiene la suya, y lo que se oye sigue las vocales de lo que dice
const VOC={a:[780,1250],e:[480,1900],i:[310,2350],o:[500,920],u:[340,780]},VOZ={'Nácar':[212,1.1],'Espiga':[114,.92],'Junco':[146,1],'Nilo':[262,1.22],'Niño':[262,1.22],'Lila':[300,1.3],'Tina':[325,1.32],'Lobezno':[182,1.1],'Tú':[176,1.08],'Berta':[172,1.02],'Tomás':[98,.9],'Vera':[214,1.12],'Simón':[88,.86],'Bruna':[148,.98],'Alma':[190,1.06],'Tu padre':[104,.92],'El Lobo':[104,.92],'El Cazador':[84,.85],'Cosme':[118,.88],'Remedios':[208,1.1],'Fermín':[126,.95],'Valdés':[112,.96],'El viejo Pío':[108,.94],'Bastián':[134,1],'Marga':[196,1.08],'Almiranta Salcedo':[166,1],'Nerea':[156,1.04],'Doña Inés':[204,1.09]};Object.assign(VOZ,{Copo:[240,1.3],Quique:[290,1.28],Amparo:[208,1.08],'Don Anselmo':[106,.93],'Una voz':[96,.88],Contrabandista:[110,.9],'Mujer de gris':VOZ.Nerea,'Mujer de pelo gris':VOZ.Alma,'Mujer con abrigo':VOZ.Bruna,'Hombre con barba':VOZ['Simón']})
let tv=0
const escrito=q=>/^(Años|En el|Carta|Hoja)/.test(q)
function hablar(quien,txt,i,k_=1){if(!listo())return;const t=ac.currentTime;if(t<tv)return;if(escrito(quien)){tv=t+entre(.05,.11);return S.pluma(1)}
  hastaH=ac.currentTime+.9
  const c=txt[i].normalize('NFD')[0].toLowerCase(),fo=VOC[c];if(!fo){if('stcpkzfj'.includes(c)&&az()<.4)soplo({f:c==='s'||c==='z'?5200:2300,d:.03,v:.035,q:1.4});return}
  const q=quien.split(' · ').pop(),h=[...q].reduce((a,l)=>a*31+l.charCodeAt()>>>0,7),[f0,k]=VOZ[quien.split(' · ')[0]==='Tú'&&quien!=='Tú'?q:quien]||[105+h%120,.92+h%7*.03]
  const fin=txt.slice(i).search(/[.?!…]/),sube=txt[i+fin]==='?'&&fin<9?1.22:txt[i+fin]==='!'?1.1:fin<6?.88:1,f=f0*sube*entre(.96,1.05),d=entre(.085,.12);tv=t+d*.86
  const o=ac.createOscillator(),g=env({v:.4*k_,d,a:.02,s:.55},t);o.type='sawtooth';o.frequency.setValueAtTime(f*1.03,t);o.frequency.linearRampToValueAtTime(f*.95,t+d);for(const [j,F] of fo.entries()){const b=filtro(F*k,'bandpass',j?9:6),e=ac.createGain();e.gain.value=j?.42:.8;o.connect(b);b.connect(e);e.connect(g)}const lp=filtro(260*k,'lowpass',.7),e=ac.createGain();e.gain.value=.16;o.connect(lp);lp.connect(e);e.connect(g);salida(g,{eco:.06});o.start(t);o.stop(t+d+.05)}

// ---------- Ambiente: capas que suben y bajan solas según dónde estás
const C={}
function capas(){const mk=(n,b,w,f,q,r=1)=>{const s=ac.createBufferSource(),k=filtro(f,w,q),g=ac.createGain();s.buffer=b?grave:blanco_;s.loop=true;s.playbackRate.value=r;g.gain.value=0;s.connect(k);k.connect(g);let u=g;if(ac.createStereoPanner){u=ac.createStereoPanner();g.connect(u)}u.connect(volF);s.start(0,az()*4);C[n]={k,g,u,f,z:az()*99}}
  mk('mar',1,'lowpass',420,.5);mk('mar2',1,'bandpass',760,.5,.83);mk('estela',0,'bandpass',900,.5,.9);mk('viento',0,'bandpass',430,2.2,.6);mk('viento2',0,'bandpass',900,5,.7);mk('lluvia',0,'highpass',2600,.4);mk('volcan',1,'lowpass',90,.8,.7);mk('fuego',1,'bandpass',300,.6,1.2);mk('gente',1,'bandpass',520,1.6,1.4)}
const pon=(n,v,f,p)=>{const c=C[n],t=ac.currentTime;c.g.gain.setTargetAtTime(v,t,.5);if(f)c.k.frequency.setTargetAtTime(f,t,.6);if(p!=null&&c.u.pan)c.u.pan.setTargetAtTime(p,t,.4)}
let ta=0,tOla=1,tFau=4,tCru=5,velA=0
function ambiental(dt){const u=reloj,on=modo==='menu',p=on?{x:ESCENA.x+5,z:ESCENA.z+9}:cine?.planos?{x:mira.x,z:mira.z}:pos(),mov=!on&&!E.pie?vel:0
  tOla-=dt;tFau-=dt;tCru-=dt
  const d=max(-9,orilla(p.x,p.z)),cerca_=clamp(1-abs(d+(E.pie?0:1))/11,0,1),nn=noche(on?.85:E.hora)
  if((ta-=dt)<0){ta=.22;const lento=(a,b)=>.5+.5*sin(u*a+sin(u*b)*2),gr=on?0:gris,fr=on?0:friV,dn=d<0?clamp(1+d/12,.25,1):1
    const es=cine?1.7:1;pon('mar',(.2+.13*lento(.21,.07))*dn*(1+gr*.7)*es,300+240*lento(.13,.05)+gr*260+(cine?260:0));pon('mar2',(.05+.08*lento(.33,.11))*dn*(1+gr)*es,(cine?900:620)+320*lento(.19,.09),sin(u*.07)*.5)
    pon('estela',mov>.6?min(.13,mov*.018):0,620+mov*130);const vi=(.006+.013*aire.f+gr*.09+fr*.055+min(.02,mov*.003));pon('viento',vi*(.5+lento(.37,.13)),330+280*lento(.23,.17)*(.5+aire.f)+gr*220,-cos(aire.a+PI/4)*.5);pon('viento2',(gr*.03+fr*.05)*lento(.51,.2),800+700*lento(.31,.12),-sin(u*.09)*.6)
    pon('lluvia',!on&&lluvia.visible?gr*.085:0);const vo=!on&&braV>.05?donde(47,298,75):[0,0];pon('volcan',vo[0]*(E.cap===22?1.6:.8),70+40*lento(.7,.3),vo[1])
    let fu=[0,0];if(!on)for(const f of [...FUEGOS,...HOGUERAS.filter(h=>h[2][3]),[50.6,78.4],[188.6,169],[328.4,221]]){const q=donde(f[0],f[1],11);if(q[0]>fu[0])fu=q}C.f=fu;pon('fuego',fu[0]*.13,280+80*az(),fu[1])
    let ge=0;if(!on)for(const [x,z,s] of [[221,61,E.cap>=9],[325,220,E.cap>=13],[6,2,E.cap>=27],[314,329,E.cap>=32]])if(s)ge=max(ge,donde(x,z,24)[0]);pon('gente',ge*.1*(1-nn*.6)*(.6+.4*lento(.9,.4)),440+240*lento(1.3,.7))}
  if(C.f?.[0]>.1&&az()<dt*7*C.f[0])S.chispa(C.f[0],C.f[1])
  if(tOla<0){tOla=entre(2.6,5.6);if(cerca_>.05){const [gx,gz]=gradiente(orilla,p.x,p.z),s=d>0?-1:1;S.oleada(cerca_*(on?.8:1),clamp((gx-gz)*.7*s*.8+entre(-.15,.15),-.8,.8))}}
  if(tCru<0){tCru=entre(3.5,9);if(!on&&!E.pie){if(az()<.6)S.crujido(.35+mov*.07,entre(-.4,.4));else S.casco(.6+mov*.06,entre(-.5,.5));if(E.nivel&&mov>3&&az()<.45)S.vela(.22,entre(-.3,.3))}}
  if(tFau<0){tFau=entre(2.2,8);if(!on){const la=entre(-.8,.8),v=entre(.35,1),tib=!friV&&braV<.3&&gris<.4;if(nn<.5&&d<13&&az()<.55&&gris<.6)S.gaviota(v,la);else if(tib&&nn<.5&&d<1)S.pajaro(v,la);else if(tib&&nn>.6&&d<2)S.grillo(v,la);else if(nn>.6&&d>9&&az()<.16)S.ballena(v,la);if(E.lobo&&az()<.1)S.cachorro(.5,la*.4)}}
}

// ---------- Lo que se oye al moverse: los pasos suenan cuando el pie toca el suelo; los remos, desde juego.js, cuando la pala toca el agua
let kP=0,kG=[],velP=0,tCar=0,tLat=0
function suelo(x,z){if(muelle(x,z)&&!enPuerto(x,z)||z>309.4&&z<311&&x>69&&x<77.4)return'madera';if(enPuerto(x,z))return'piedra';if(z<ZN)return'nieve';if(z>281&&x<81)return'ceniza';if(abs(x-216)<8.3&&abs(z-58)<8.3)return'piedra';return orilla(x,z)>-1.9?'arena':'hierba'}
function cuerpos(dt){
  const k=floor(yo.f/PI);if(k!==kP){kP=k;if(E.pie&&vpie>.7&&modo==='juego'&&!alto&&hondura(E.x,E.z)<.25)PASO[suelo(E.x,E.z)]((.55+vpie*.12)*(agachado?.45:1),k%2?.07:-.07)}
  RONDAS.forEach((r,i)=>{const m=floor(r.o.f/PI);if(m!==kG[i]){kG[i]=m;if(r.o.visible&&r.esp<=0&&modo==='juego'){const [v,p]=donde(r.x,r.z,13);if(v>.06)PASO.piedra(v*1.1,p)}}})
  if(!E.pie&&E.nivel&&modo==='juego'){if(vel>2.6&&!velP){velP=1;S.vela(.7,0)}else if(vel<1.4)velP=0}
  if(modo==='pesca'&&pez?.q&&(tCar-=dt)<0){tCar=entre(.7,1.5);S.carrete(entre(.5,1),0)}
  if(alerta>.25&&modo==='juego'&&(tLat-=dt)<0){tLat=1.05-alerta*.55;S.latido()}
}

// ---------- Música: cada lugar tiene su tema. La melodía se arma con frases que no se repiten seguidas, y a veces calla para oír el mar
// t: segundos por paso, n: pasos por compás, r: nota base, e: escala, p: acordes por compás, f: frases de dos compases (0 = raíz del acorde, z y x = por debajo, - sigue, . calla)
const MENOR=[0,2,3,5,7,8,10],DOR=[0,2,3,5,7,9,10],MAYOR=[0,2,4,5,7,9,11],LID=[0,2,4,6,7,9,11],FRI=[0,1,3,5,7,8,10],MIX=[0,2,4,5,7,9,10]
const TEMAS_={
  menu:{t:.235,n:6,r:57,e:DOR,p:[[0,3,6,0],[0,2,6,4],[5,6,0,0]],f:['0-23-4 3-20--','4-32-0 2-0z--','0-2-4- 7--54-','7-65-4 2-3-0-','4--2-3 0-----'],mel:'cuerda',col:1,arp:1,baj:1,calla:7},
  mar:{t:.19,n:6,r:50,e:DOR,p:[[0,6,0,4],[0,3,6,0],[2,6,0,4],[0,6,3,4]],f:['0-12-4 3-1-0-','4-42-0 1-2-4-','7-54-2 3-4---','0-0234 4-2-0-','2-4-7- 6-5-4-','4--3-1 0-z-0-','.-4-54 2-1-0-','0-2-4- 5-4-2-'],mel:'acordeon',arp:1,baj:1,per:1,calla:26},
  noche:{t:.29,n:6,r:45,e:MENOR,p:[[0,5,2,6],[0,3,5,4],[5,6,0,0]],f:['4--2-- 0-----','.-0-2- 4-----','7--6-4 5-----','2--1-0 z-----','......  0-2-4-','4----- 3-2-0-'],mel:'flauta',arp:2,col:1,calla:30},
  tierra:{t:.21,n:6,r:55,e:MAYOR,p:[[0,3,0,4],[0,5,3,4],[3,0,4,0]],f:['0-2-4- 5-4---','4-2-0- 1-2---','7-5-4- 2-4---','.-4-5- 4-2-0-','2-2-3- 4---2-','0-4-2- 0-----'],mel:'flauta',arp:1,baj:1,calla:24},
  norte:{t:.32,n:6,r:62,e:LID,p:[[0,1,0,4],[0,5,1,0],[2,1,0,0]],f:['4----- 2-----','7---6- 4-----','.-0-4- 8-----','9--7-- 4-----','......  2-4-7-'],mel:'campanilla',col:1,calla:22},
  fuego:{t:.2,n:8,r:45,e:FRI,p:[[0,0,1,0],[0,6,1,0],[3,1,0,0]],f:['0--1--0- z---0---','4-3-1-0- 1-------','.-0-3-4- 5-4-3-1-','7---5-4- 3---1-0-'],mel:'flauta',baj:1,per:2,calla:18},
  puerto:{t:.2,n:6,r:53,e:MIX,p:[[0,6,3,0],[0,3,4,0],[5,3,6,0]],f:['4-4-5- 4-2---','0-2-4- 7-6-4-','2-3-4- 2-0---','7-7-5- 4-5---','4-2-0- 1-0---','.-2-4- 5-7---'],mel:'acordeon',arp:1,baj:1,per:1,calla:20},
  sigilo:{t:.27,n:8,r:45,e:MENOR,p:[[0,0,5,4],[0,1,0,4],[3,3,4,0]],f:['0---.-2- .---1---','.-4---.- 3---....','......7- 6---4---','0-.-0-.- 3-.-2---','........ ....1-0-'],mel:'cuerda',baj:2,calla:9},
  peligro:{t:.145,n:8,r:50,e:MENOR,p:[[0,0,5,6],[0,3,5,4],[0,6,5,4]],f:['0-0-2-0- 4---3-2-','7-6-4-2- 3-2-0---','0-4-0-5- 4---2---','4-4-5-4- 7-------','.-7-6-7- 4---2-0-'],mel:'metal',baj:3,per:3,calla:0},
  batalla:{t:.135,n:8,r:52,e:MENOR,p:[[0,5,6,0],[0,3,6,4],[5,5,6,6],[0,2,5,4]],f:['0-0-4-0- 5-4-2-4-','7---6-5- 4-------','4-5-7-4- 9---7---','0-2-4-7- 6-4-5-4-','7-7-6-4- 2-3-4---','.-4-.-5- 7-6-4-2-'],mel:'metal',baj:3,per:4,calla:0},
  niebla:{t:.4,n:6,r:47,e:MENOR,p:[[0,0,5,5],[0,1,0,1],[3,3,0,0]],f:['4----- ......','......  7-----','.-0--- 1-----','8----- 7-----'],mel:'flauta',col:1,calla:16},
  // Para las escenas: nunca callan mientras alguien cuenta algo
  recuerdo:{t:.27,n:6,r:57,e:DOR,p:[[0,3,6,0],[0,5,3,4],[5,3,0,4]],f:['4--2-- 0-----','0-2-4- 3--2--','7--6-4 5-----','2-3-4- 1-----','4-5-7- 4-----','2--1-0 z-----'],mel:'cuerda',arp:1,col:1,baj:1,calla:0},
  triste:{t:.33,n:6,r:52,e:MENOR,p:[[0,5,2,6],[0,3,5,4],[5,2,3,4]],f:['4----- 3-2---','2--1-- 0-----','7----- 5-4---','4--3-- 2-1---','0--2-- 4-----'],mel:'flauta',arp:2,col:1,baj:1,calla:0},
  misterio:{t:.3,n:6,r:50,e:FRI,p:[[0,1,0,1],[0,5,1,0],[3,1,0,0]],f:['0--1-- 0-----','.-4--- 3-1---','7----- 5-4---','0-1-3- 1-----'],mel:'cuerda',arp:2,col:1,baj:2,calla:0},
  epico:{t:.17,n:8,r:50,e:DOR,p:[[0,5,6,0],[0,3,6,4],[5,6,0,0]],f:['0---4--- 7-------','4-4-5-7- 4---2---','7---8-7- 6---4---','2---4-5- 4-------','0-2-4-7- 9-------'],mel:'metal',baj:3,per:3,col:1,arp:1,calla:0},
  maravilla:{t:.24,n:6,r:60,e:LID,p:[[0,1,0,4],[0,4,1,0],[3,4,0,0]],f:['0-2-4- 7-----','4--5-- 7-6-4-','9----- 7-----','2-4-7- 6-----','7-6-4- 2-4---'],mel:'campanilla',arp:1,col:1,baj:1,calla:0},
  final:{t:.25,n:6,r:55,e:MAYOR,p:[[0,4,5,3],[0,3,4,0],[5,3,0,4]],f:['0-2-4- 7---5-','4-5-7- 9-7-5-','7-5-4- 2-4---','4-2-0- 1-2---','9-7-5- 4-----','0-0-2- 4-5-7-'],mel:'acordeon',col:1,arp:1,baj:1,calla:12}}
function cual(){if(modo==='menu')return'menu';if(cine?.tema)return cine.tema;const c=E.cap,p=pos();if(bat.on)return'batalla';if(modo==='pausa')return tema||'mar';if(c===19||c===22||c===38||c===12||c===7||caza.modo===1)return'peligro';if(alerta>.35)return'peligro';if(c===0||c===1||c===25)return'sigilo';if(c>=9&&!E.p2&&E.pie&&enPatio(E.x,E.z))return'sigilo';if(c===39)return'final'
  if(c>=31&&c<=34&&nieblaV>.3)return'niebla';if(p.z<ZN)return'norte';if(c>=20&&p.z>281&&p.x<87)return'fuego';if(hypot(p.x-218,p.z-60)<20||c>=27&&hypot(p.x,p.z)<30||c>=13&&hypot(p.x-325,p.z-219)<20)return'puerto';if(noche(E.hora)>.6)return'noche';return E.pie?'tierra':'mar'}
const MEL_={cuerda:(m,d,t,v)=>toca(m,{v:v*.5,t,eco:.4,m:1}),acordeon:(m,d,t,v)=>{for(const q of[-7,6])nota({f:hz(m),d:d+.06,v:v*.075,a:.045,s:.75,w:'sawtooth',lp:1500,de:q,t,m:1,eco:.25})},flauta:(m,d,t,v)=>{nota({f:hz(m),d:d+.1,v:v*.17,a:.06,s:.7,t,vib:13,m:1,eco:.6});nota({f:hz(m)*2,d,v:v*.025,a:.05,t,m:1});soplo({f:hz(m)*2,d:min(.16,d),v:v*.03,a:.03,q:3,t,m:1})},campanilla:(m,d,t,v)=>{for(const [k,a] of [[1,.15],[2.76,.045],[5.4,.018]])nota({f:hz(m)*k,d:2.4/k,v:v*a,t,m:1,eco:.8})},metal:(m,d,t,v)=>{for(const q of[-6,5])nota({f:hz(m),d:d+.05,v:v*.07,a:.03,s:.7,w:'sawtooth',lp:700,lp2:1900,de:q,t,m:1,eco:.3})}}
let tema='',prox=0,comp=0,pa=0,prog,frase='',ultF='',callar=0,capa=3,oct=0
const grado=(T,g)=>T.r+T.e[(g%7+7)%7]+12*floor(g/7),valor=c=>c==='z'?-1:c==='x'?-2:+c
function sigFrase(T){let f;do f=uno(T.f);while(f===ultF&&T.f.length>1);ultF=f;frase=f.replace(/ /g,'');oct=az()<.25?7:0}
function musica(){if(!listo()||AJ.musica===0)return;const now=ac.currentTime,c=cual();if(c!==tema&&(pa===0||c==='batalla'||c==='peligro'||c==='menu')){tema=c;pa=comp=0;callar=0;prog=uno(TEMAS_[c].p);capa=3;ultF='';prox=max(prox,now+.12)}
  // Se escribe casi un segundo por adelantado: si el teléfono se ocupa un momento (al girar la pantalla), la música no tropieza. Lo que ya pasó no se toca de golpe
  if(prox<now)prox=now+.05;while(prox<now+.9){const T=TEMAS_[tema];if(callar>0){callar-=.3;prox+=.3;if(cual()!==tema)callar=0;continue}
    const t=prox+entre(0,.008),n=T.n,a=prog[comp%prog.length],i=pa%n
    if(pa===0){if(comp%4===0){prog=uno(T.p);capa=cine?3:comp?uno(T.calla?[1,2,3,3]:[2,3,3]):T.calla?2:3}if(comp%2===0)sigFrase(T);if(comp>=8+4*floor(az()*3)&&comp%4===0&&T.calla&&!cine){callar=T.calla*entre(.7,1.4);comp=0;prox+=T.t;continue}
      if(T.col&&comp%2===0)for(const g of[0,2,4])nota({f:hz(grado(T,a+g)-(T.r>58?12:0)),d:T.t*n*2,v:.03,a:T.t*n*.6,s:.6,w:'sawtooth',lp:520,de:entre(-6,6),t,m:1,eco:.4,pan:(g-2)*.2})}
    // Bajo, arpegio, percusión y melodía entran y salen por tramos
    const B=grado(T,a)-(T.r>55?24:12);if(T.baj===1&&(i===0||i===n/2&&az()<.7))toca(B+(i&&az()<.5?7:0),{v:.5,t,d:T.t*n*.55,m:1});if(T.baj===2&&(i===0||i===3&&az()<.5))toca(B,{v:.42,t,d:.35,m:1,eco:.3});if(T.baj===3&&i%2===0)nota({f:hz(B+(i===6?12:0)),d:T.t*1.5,v:.15,w:'sawtooth',lp:420,t,m:1})
    if(T.arp&&capa>0&&(T.arp===1?i!==0||az()<.4:i%2===0)&&az()<.9){const g=[0,2,4,7,4,2,4,2][i]+(az()<.12?2:0);toca(grado(T,a+g),{v:entre(.13,.21),t,m:1,pan:-.3,eco:.3})}
    if(T.per&&capa>1){const pr=T.per;const bo=(v,f=110)=>{nota({f,to:f*.42,d:.22,v:v*.45,t,m:1});soplo({f:f*5,d:.04,v:v*.12,t,m:1})},ch=v=>soplo({f:6500,d:.045,v:v*.07,w:'highpass',t,m:1,pan:.35});if(pr===1){if(i===0)bo(.6);if(i===3)bo(.35,170);if(i%3!==0&&az()<.6)ch(.6)}if(pr===2){if([0,3,6].includes(i))bo(i?.6:1,i===3?150:95);if(az()<.55)ch(.7)}if(pr>2){if(i%4===0)bo(1,82);if(i===6||i===3&&az()<.5||pr===4&&i===2)bo(.6,130);if(i%2)ch(1);if(pr===4&&comp%4===3&&i>3)bo(.55,150+i*12)}}
    if(capa!==1){const k=(comp%2)*n+i,q=frase[k];if(q&&q!=='-'&&q!=='.'){let l=1;while(frase[k+l]==='-')l++;const g=a+valor(q)+oct;MEL_[T.mel](grado(T,g)+(T.r<50?12:0)+(T.r<54&&T.mel==='acordeon'?12:0),T.t*l*.92,t,entre(.8,1));if(l>2&&az()<.16&&T.calla)MEL_[T.mel](grado(T,g+1)+(T.r<50?12:0)+(T.r<54&&T.mel==='acordeon'?12:0),T.t*.4,t+T.t*(l-.5),.5)}}
    prox+=T.t;if(++pa>=n){pa=0;comp++}}}
// ---------- La voz que cuenta. voces.js trae cada frase ya grabada; si falta, queda el texto
let turnoV=0,fuenteV=null,hastaV=0
const grabada=x=>typeof VOCES==='undefined'?null:VOCES[x],dura=x=>grabada(x)?.[0]||x.length/14+.7
function callarVoz(){turnoV++;hastaV=0;try{fuenteV?.stop()}catch{}fuenteV=null}
function narrar(x){callarVoz();const v=grabada(x),n=turnoV;if(!v||!listo()||!AJ.efectos)return;hastaV=performance.now()+v[0]*1000
  ac.decodeAudioData(Uint8Array.from(atob(v[1]),c=>c.charCodeAt()).buffer,bf=>{if(n!==turnoV)return;const s=fuenteV=ac.createBufferSource(),g=ac.createGain();s.buffer=bf;g.gain.value=1.25;s.connect(g);salida(g,{eco:.07});s.start()},()=>{})}
// La música acompaña: siempre un poco por debajo de las voces, y sin subir y bajar de golpe. GANA empareja los temas entre sí
let nivelD=1,hastaH=0
const GANA={epico:1.25,peligro:1.35,norte:1.4,triste:.7,fuego:.7,niebla:.82,mar:1.3,tierra:1.3}
function apartar(){const q=(cine||modo==='habla'?GANA[tema]||1:1)*(performance.now()<hastaV||ac.currentTime<hastaH?.62:1);if(q!==nivelD)duck.gain.setTargetAtTime(nivelD=q,ac.currentTime,.45)}
function cuadro_(dt){musica();if(listo()){latir();apartar();ambiental(dt);if(modo!=='menu')cuerpos(dt)}}
function arrancar(){if(ac){if(ac.state!=='running'){desde=performance.now();ac.resume()}return}const A=window.AudioContext||window.webkitAudioContext;if(A)armar(new A)}
// Un paso de alguien que no eres tú
function pisa(x,z,k){if(!listo())return;const [v,p]=donde(x,z,16);if(v>.05)PASO[suelo(x,z)](v*k,p)}
return{sordo:s=>{if(ac&&filS)filS.frequency.setTargetAtTime(s?760:18e3,ac.currentTime,.25)},pisa,narrar,dura,callar:callarVoz,arrancar,armar,volumen,suena,hablar,cuadro:cuadro_,dormir,S,PASO,get tema(){return tema},forzar:(t)=>{if(!ac)return;tema=t;pa=comp=0;callar=0;prog=TEMAS_[t].p[0];capa=3;ultF='';prox=max(prox,ac.currentTime+.1)},TEMAS:TEMAS_,VOZ}
})()
const sonido=Son.arrancar,volumen=Son.volumen,suena=Son.suena,bien=()=>suena('logro')
let nieblaV=0
