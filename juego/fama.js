'use strict'
// Fama por puerto (capucha, barco y tripulación), abordajes, un naufragio y una cueva, lo que cada final recuerda, y las cuentas de cómo se juega.

// ---------- Cada puerto se fija en tres cosas, y cada una se gana y se quita distinto
const PUERTOS_F={t:['Bahía Tortuga',[223.3,61.2,.1]],p:['El Puerto',[5.2,-1.8,.4]],r:['El Refugio',[331.5,220.5,-.2]]}
const famaDe=(p,c)=>clamp(E.fam[p+c]|0,0,100),nivelF=(p,c)=>{const v=famaDe(p,c);return v>=60?2:v>=25?1:0}
// Donde te quieren, que te reconozcan es bueno
const amigoF=p=>p==='r'||p==='p'&&E.cap>=27
const puertoF=(d=1e9)=>{const q=pos(),l=Object.entries(PUERTOS_F).map(([k,[,[x,z]]])=>[hypot(x-(E.dentro?E.sale[0]:q.x),z-(E.dentro?E.sale[1]:q.z)),k]).sort((a,b)=>a[0]-b[0])[0];return l[0]<d?l[1]:''}
const QUE_F={c:'tu capucha',b:'tu barco',m:'tu Manada'}
// La capucha solo se comenta donde la vieron. Del barco y de la gente se habla en todas partes
function sumaF(c,n){if(E.cap<9&&c!=='c')return;const aqui=puertoF(60);for(const p in PUERTOS_F){const k=p===aqui?n:c==='c'?0:n/2;if(!k)continue;const a=nivelF(p,c);E.fam[p+c]=clamp(famaDe(p,c)+round(k),0,100);if(nivelF(p,c)>1&&a<2&&(p!=='p'||E.cap>=27)&&(p!=='r'||E.cap>=13))dirLuego('En '+PUERTOS_F[p][0]+' ya hay un cartel de '+QUE_F[c]+'.')}}
const malaF=(p,c)=>p&&!amigoF(p)?nivelF(p,c):0
const EFECTO={mal:{c:['Nadie te reconoce.','Los guardias te reconocen un poco antes.','Te reconocen antes, y Remedios te paga menos.'],b:['Es un barco más.','El Cazador lo ve desde un poco más lejos.','El Cazador lo ve de más lejos, y Cosme cobra por amarrarlo.']},bien:{c:['Nadie sabe quién eres.','Te saludan por la calle.','Remedios y el puerto te pagan mejor.'],b:['Es un barco más.','Los niños lo señalan desde el muelle.','Lo cuidan: una vez al día te lo reparan gratis.']},m:['Nadie conoce a los tuyos.','Preguntan por cada quien por su nombre.','Una vez al día les dejan algo junto al tablón.']}
const NIVEL_F=['Nadie habla','Se comenta','Hay cartel']
const vistaF=()=>1+malaF(puertoF(60),'c')*.14,precioF=()=>malaF('t','c')>1?-1:Object.keys(PUERTOS_F).some(p=>amigoF(p)&&nivelF(p,'c')>1)?1:0
function verFama(dicho){const p=puertoF(),am=amigoF(p);if(modo==='juego'){guardar();modo='pausa';parar();$('hud').hidden=true}vuelve=seguir;const d=document.createElement('div');d.className='gente'
  for(const [c,i,n] of[['c','capucha','La capucha'],['b','barco','El barco'],['m','manada','La Manada']]){const v=nivelF(p,c),f=document.createElement('div'),t=document.createElement('div'),h=parrafo(n+' · '+NIVEL_F[v]);h.className='firma';t.append(h,parrafo((c==='m'?EFECTO.m:EFECTO[am?'bien':'mal'][c])[v]));f.append(t)
    if(c!=='m'&&!am&&v){const ya=E.fam['a'+p]===E.dia,b=boton(ya?'Mañana otro':'Arrancar',()=>{E.fam['a'+p]=E.dia;E.fam[p+c]=max(0,famaDe(p,c)-35);suena('pagina');guardar();verFama('Uno menos. Mañana pondrán otro, pero hoy no.')},'go');b.disabled=ya;f.append(b)}
    else if(v>1&&c!=='c'){const k=(c==='m'?'g':'h')+p,ya=E.fam[k]===E.dia,b=boton(ya?'Ya, por hoy':c==='m'?'Recoger':'Repararlo',()=>{E.fam[k]=E.dia;if(c==='m'){E.nc+=2;E.na++;suena('cofre')}else{E.casco=min(100,E.casco+35);suena('martillo')}bien();hud();guardar();verFama(c==='m'?'+2 comida y +1 agua. La nota dice: «Para los suyos».':'Entre cuatro vecinos, en un rato. No quisieron cobrar.')},'go');b.disabled=ya;f.append(b)}
    d.append(f)}
  hoja('fama','Lo que dicen en '+PUERTOS_F[p][0],parrafo(typeof dicho==='string'?dicho:am?'Aquí, que te conozcan es buena noticia.':'Cambiar de bandera despista al que busca tu barco. Un soborno, al que busca tu capucha.'),d,boton('Cerrar',seguir))}
// Otra bandera despista: el cartel ya no se parece a tu barco. Una vez al día
function otraBandera(){if(E.fam.tr===E.dia)return;E.fam.tr=E.dia;let a=0;for(const p in PUERTOS_F)if(!amigoF(p)){a=max(a,famaDe(p,'b'));E.fam[p+'b']=max(0,famaDe(p,'b')-45)}if(a>24)dirLuego('Con otra bandera, el cartel ya no se parece a tu barco.')}
const DICHOS_F={cm:['Shh. Esa capucha está en el tablón. Yo no vi nada.','Bájate un poco la capucha, oye. Por si acaso.'],bm:['Ese barco tuyo sale en un cartel. Con peor letra que mástil.','¿Ya pensaste en cambiar la bandera?'],cb:['¡La capucha roja! Pasa, pasa, que hay pan.','Mi hija se cosió una capucha igual. Le queda enorme.'],bb:['Desde la ventana se ve tu barco. Da gusto.','¿Es tuyo el de la bandera? Lo cuidamos anoche.'],m:['¿Cómo está Berta? ¿Y el muchacho?','Dile a los tuyos que aquí siempre hay sitio.']}
// Lo que comenta la gente según lo que más se conozca aquí
function dichosF(){const p=puertoF(60);if(!p||E.cap<9||Math.random()<.4)return null;const [v,c]=['c','b','m'].map(c=>[nivelF(p,c),c]).sort((a,b)=>b[0]-a[0])[0];return v?DICHOS_F[c==='m'?'m':c+(amigoF(p)?'b':'m')]:null}
// El tablón y sus tres papeles: aparecen según de qué se habla
const tablones=Object.fromEntries(Object.entries(PUERTOS_F).map(([p,[,[x,z,a]]])=>{const g=mk(b=>{b.liso=1;for(const s of[-1,1])b.add(CY(.9,1,8),WD,s*.92,.95,0,.06,1.9,.06);b.box(WL,0,.72,0,1.86,.92,.07);for(let i=0;i<2;i++)b.box(tono2(WL,.88),0,1.01+i*.31,.036,1.82,.018,.006);for(const s of[-1,1])b.add(CY(1,1,10),'#a34c4c',0,1.86,s*.12,.09,2.15,.09,0,0,PI/2);b.add(CY(1,1,10),'#8f3b3b',0,1.93,0,.09,2.15,.09,0,0,PI/2)});g.position.set(x,SUELO,z);g.rotation.y=a;g.visible=false
  g.papel=['c','b','m'].map((c,i)=>{const o=new Build(),X=-.6+i*.6,papel_=['#f6e3b8','#f3dcae','#f9ebc8'][i],y=1.18,Z=.055;o.liso=1;o.box(papel_,X,y-.31,Z,.47,.62,.012,(i-1)*.05).add(SP(6),'#c4411b',X,y+.27,Z+.02,.025,.025,.02);const q=(g,c,x,Y,w,h)=>o.add(g,c,X+x,y+Y,Z+.014,w,h,.016)
    if(c==='c')q(SP(12),'#c4411b',0,.03,.15,.17),q(SP(10),'#3a2030',0,0,.09,.11),q(SP(12),'#c4411b',0,-.15,.17,.07);else if(c==='b')q(SP(12),'#6b4a35',0,-.13,.17,.055),q(CY(1,1,6),'#6b4a35',0,.02,.012,.3),q(SP(10),'#c4411b',.06,.05,.075,.11),q(SP(10),'#e8a13a',-.055,.03,.05,.08);else for(const [x,Y,r,k] of[[-.11,-.05,.075,'#8e5a3b'],[.11,-.05,.075,'#e0b08a'],[0,.08,.08,'#c98f64']])q(SP(10),k,x,Y,r,r*1.1),q(SP(10),['#4b2a22','#a0412d','#2b2230'][round(r*1e3+x*9)%3],x,Y+r*.7,r,r*.55);for(const s of[-1,1])q(CY(1,1,5),'#8a4b2f',s*.055,-.255,.045,.018);const m=o.done(g);return[c,m]});return[p,g]}))
{const t=tapaPaso;tapaPaso=(x,z)=>{if(t?.(x,z))return true;for(const p in tablones){const [bx,bz,a]=PUERTOS_F[p][1],s=sin(a),c=cos(a),en=(x,z)=>abs((x-bx)*c-(z-bz)*s)<1.12&&abs((x-bx)*s+(z-bz)*c)<.36;if(tablones[p].visible&&en(x,z)&&!en(E.x,E.z))return true}return hueco_(x,z)}}
const hayTablon=p=>p==='t'?E.cap>=9:p==='p'?E.cap>=27:E.cap>=13&&![19,22].includes(E.cap)
function pasoFama(){if(E.famD!==E.dia){E.famD=E.dia;for(const p in PUERTOS_F){E.fam[p+'c']=max(0,famaDe(p,'c')-6);if(!amigoF(p))E.fam[p+'b']=max(0,famaDe(p,'b')-4)}}}
// Cosme cobra una vez al día por amarrar un barco con cartel
function cuotaF(){if(puertoF(45)!=='t'||malaF('t','b')<2||E.fam.q===E.dia||!E.oro)return;E.fam.q=E.dia;const n=min(6,E.oro);E.oro-=n;suena('monedas');hud();dirLuego('Cosme vio el cartel de tu barco. Cobra '+n+' monedas por amarrarlo.')}

// ---------- Dos huecos, y solo dos: la bodega que se inunda y la cueva donde duermen
const BODEGA=[282,131.6],CUEVA=[192,163],LIBRE_H=1.25
const bocas=[mk(b=>{b.liso=1;b.add(SP(14),'#6b4a35',0,.05,0,1,.42,.85).add(SP(12),'#8a5f42',-.5,.12,-.35,.6,.4,.5);for(let i=0;i<5;i++)b.add(CY(.7,1,7),i%2?'#7a5238':'#59402f',-.9+i*.45,.42,-.55,.07,.9-abs(i-2)*.14,.07,-.25,0,(i-2)*.14);b.add(CY(1,1,14),'#17101d',0,.4,.18,.52,.1,.42).add(CY(1,1,14),'#a0623a',0,.36,.18,.62,.1,.52);for(const s of[-.16,.16])b.add(CY(1,1,6),WL,s,.72,.12,.03,.75,.03,-.2);b.add(CY(1,1,6),WL,0,.74,.12,.022,.32,.022,0,0,PI/2).add(CY(1,1,6),WL,0,.95,.08,.022,.32,.022,0,0,PI/2)}),
  mk(b=>{b.liso=1;for(const [x,y,z,r,h,c] of[[-1.15,.2,-.1,.75,1.05,'#8b8398'],[1.1,.15,-.15,.8,.95,'#7e768c'],[0,1.1,-.35,1.25,.72,'#968ea3'],[-.5,.4,-1,1.1,1.1,'#7e768c'],[.6,.4,-1,1.1,1,'#8b8398'],[1.7,0,.3,.4,.35,'#968ea3'],[-1.75,0,.35,.35,.3,'#7e768c']])b.add(SP(14),c,x,y,z,r,h,r*.8);b.add(SP(16),'#17101d',0,.38,-.02,.62,.82,.42);b.add(SP(10),'#57a868',-.9,1.08,0,.4,.16,.3).add(SP(10),'#4a9a5e',.8,1.5,-.2,.5,.16,.35)})]
bocas.forEach((g,i)=>{g.position.set([BODEGA,CUEVA][i][0],SUELO,[BODEGA,CUEVA][i][1]);g.rotation.y=i?.35:.2;g.visible=false})
const hueco_=(x,z)=>[BODEGA,CUEVA].some(([a,b],i)=>bocas[i].visible&&hypot(x-a,z-b-(i?-.45:-.1))<LIBRE_H*(i?1.2:.85)&&hypot(E.x-a,E.z-b-(i?-.45:-.1))>LIBRE_H*(i?1.2:.85)-.02),abiertoH=i=>E.cap>=(i?10:12)&&!enEscena()
const TESORO_H={bodega:[['Una caja de galletas','+4 comida',()=>E.nc+=4],['Clavos y tablas','+3 madera',()=>E.nm+=3],['La bolsa del contador','+20 monedas',()=>E.oro+=20],['Lona encerada','',()=>darRara(0)||(E.oro+=25,aviso('Otra lona. Fermín te da 25 monedas por ella.'))]],cueva:[['La bolsa de la partida','+25 monedas',()=>E.oro+=25],['Un barrilito seco','',()=>darRara(4)||(E.oro+=20,aviso('Más pólvora. Vale 20 monedas.'))],['Las rutas de la guardia','Durante 5 minutos, los guardias tardan el doble en verte.',()=>E.soborno=300]]}
const queda=(t,i)=>!(E.huecos>>(i+(t==='cueva'?4:0))&1)
function armarHueco(id){const cu=id==='cueva',W=cu?8.4:9,D=cu?7.4:5.6,g=new T.Group(),b=new Build(SUELO),y=SUELO,choca=[],cosas=[],gente_=[],luz=[],R=azarDe(id);soltarSala();scene.add(g);sala={id,tipo:id,g,W,D,choca,cosas,luz,gente:gente_,fuegos:[],R,agua:0,ruido:0,t:0};const s=sala;b.at(SALA.x,0,SALA.z);b.liso=1;SALIDA_[0]=SALA.x;SALIDA_[1]=SALA.z+D/2-.45
  const roca=(x,z,r,h,c)=>b.add(SP(12),c||['#6d657c','#7b7389','#5f586e'][floor(R(x*3+z)*3)],x,y+h*.2,z,r,h,r*.85),haz=(x,z,r,t,fn)=>cosas.push([x,z,r,t,fn])
  if(cu){b.add(CY(1,1,28),'#8a7f86',0,y-.12,0,W/2+.6,.24,D/2+.6).add(CY(1,1,28),'#4a4152',0,y-.42,0,W/2+.9,.4,D/2+.9);for(let i=0;i<26;i++){const a=i/26*PI*2;if(abs(wrap(a-PI/2,PI*2))<.32)continue;const f=sin(a)>.25;roca(cos(a)*(W/2+.35),sin(a)*(D/2+.35),.62+R(i)*.35,f?.55+R(i+9)*.3:1.7+R(i+9)*1.3)}
    for(const [x,z,h] of[[-2.6,-1.2,.8],[2.9,.9,.6],[1.2,1.5,.45]]){b.add(CY(0,1,10),'#9a90a6',x,y+h/2,z,.26,h,.26).add(CY(0,1,9),'#867d93',x+.28,y+h*.28,z+.1,.17,h*.56,.17);choca.push([x+.08,z,.3,.24])}
    b.add(CY(1,1,24),'#58b9d6',-2.4,y+.012,1.3,.95,.02,.6);b.add(CY(1,1,14),WL,.1,y+.34,-.7,.5,.06,.5).add(CY(.8,1,10),WD,.1,y+.16,-.7,.2,.32,.2);for(const [x,z] of[[-.1,-.8],[.2,-.6]])b.box('#fdf0d5',x,y+.37,z,.07,.07,.07,x*4);b.add(CY(1,1,7),CR,.32,y+.42,-.85,.035,.12,.035).add(LLAMA(),'#ffc04a',.32,y+.53,-.85,.04,.11,.04,0,0,0,1);choca.push([.1,-.7,.45,.45]);luz.push([.32,1.1,-.6,1.1,6],[-2.4,.5,1.3,.35,3.4]);for(const [x,z,a] of[[-.95,-.75,PI/2],[1.1,-.95,-PI/2]]){const m=muneco({c:x<0?'#7a4b9a':'#3f6f4a',k:x<0?1:3,s:.76,h:x<0?'band':undefined,b:x<0?'#4b2a22':undefined,hc:'#4b2a22'},g);m.position.set(SALA.x+x,SUELO,SALA.z+z);m.rotation.y=a;m.asiento=1;gente_.push({g:m,a,pose:'descansa',dice:[''],n:0,n_:'Contrabandista'});choca.push([x,z,.28,.28])}
    sala.duerme=1}
  else{for(let i=0;i<14;i++)b.box(['#5d4436','#6a4d3c','#553d31'][i%3],-W/2+.33+i*W/14,y-.1,0,W/14-.03,.1,D);b.box('#2d2230',0,y-.6,0,W+.4,.48,D+.3);for(let i=0;i<7;i++){const x=-W/2+.4+i*W/6.6;b.add(CY(.85,1,9),'#4a352b',x,y+1.15,-D/2+.05,.11,2.5,.13,.16);b.add(CY(.8,1,8),'#4a352b',x,y+2.35,-D/2+.65,.08,1.1,.09,1.1)}for(let i=0;i<6;i++)b.add(CY(1,1,10),['#6a4d3c','#5d4436'][i%2],0,y+.22+i*.4,-D/2-.12+i*.035,.215,W,.12,0,0,PI/2);for(let i=0;i<5;i++)b.add(CY(1,1,10),['#6a4d3c','#5d4436'][i%2],-W/2-.1,y+.22+i*.4,0,.215,D,.12,PI/2,0,0)
    b.add(SP(12),'#bfe3f2',1.7,y+1.5,-D/2+.1,.42,.5,.05,0,0,.3,2);for(const [x,z,r] of[[-3.6,-1.9,.42],[-2.6,-2.1,.36],[3.7,1.2,.4]]){barrel(b,x,y,z,r);choca.push([x,z,r,r])}for(const [x,z,w] of[[-.9,-.6,1.5],[2.2,-.4,1.2]]){b.add(CY(.9,1,10),'#5d4436',x,y+.16,z,.16,w,.16,PI/2,0,.5);choca.push([x,z,w*.42,.3])}for(let i=0;i<9;i++)b.add(SP(8),['#4a9a5e','#3f8a70'][i%2],(R(i)-.5)*W*.9,y+.02,(R(i+20)-.5)*D*.8,.2,.03,.14,0,i);luz.push([1.7,1.5,-1.4,1,7],[-2.8,1.2,.4,.5,5])
    const w=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshLambertMaterial({color:'#4fb3cc',transparent:true,opacity:.62,depthWrite:false}));w.rotation.x=-PI/2;w.scale.set(W/2+.1,D/2+.1,1);w.position.set(SALA.x,y+.02,SALA.z);g.add(w);sala.mar=w}
  const l=TESORO_H[id],P=cu?[[2.6,-1.9],[-2.9,-2],[-3.2,.2]]:[[-3.2,.9],[.4,1],[3.6,-1.5],[-.6,-2]];l.forEach(([n,t,f],i)=>{const [x,z]=P[i],hay_=queda(id,i);if(cu&&i===2)b.box('#f9ebc8',x,y+.32,z,.4,.02,.3,.3).add(CY(.9,1,10),'#7b7389',x,y+.15,z,.34,.3,.3);else{b.add(SP(12),'#8a5f42',x,y+.17,z,.36,.2,.26).add(CY(1,1,12),'#a0623a',x,y+.2,z,.21,.66,.21,0,0,PI/2).add(SP(8),'#ffc857',x,y+.24,z+.21,.05,.07,.03)}choca.push([x,z,.34,.24]);if(hay_)haz(x,z,1.15,cu&&i===2?'Tomar el mapa':'Abrir',()=>{const fin=()=>{E.huecos|=1<<(i+(cu?4:0));cosas.splice(cosas.findIndex(c=>c[0]===x&&c[1]===z),1);suena('cofre');practica('vera');f();hud();guardar();if(t)aviso(n+'. '+t)};if(!cu&&i===3)tino(34,ok=>{if(sala!==s)return;if(!ok){suena('fallo');s.agua+=.07;return aviso('Está hinchado. ¡Otra vez, que sube el agua!')}fin()});else{if(cu&&!agachado)s.ruido+=.3;fin()}})})
  const m=b.done();g.add(m);salaPisa=(x,z)=>{x-=SALA.x;z-=SALA.z;const en=cu?hypot(x/(W/2-.35),z/(D/2-.3))<1||abs(x)<.6&&z>0&&z<D/2:abs(x)<W/2-.28&&z>-D/2+.35&&z<D/2-.15;return en&&!choca.some(([a,c,h,k])=>abs(x-a)<h+.17&&abs(z-c)<k+.17)}}
async function entrarHueco(i){const id=i?'cueva':'bodega',[x,z]=i?CUEVA:BODEGA;if(modo!=='juego')return;suena(i?'tapa':'crujido');await telon('','',()=>{const p=[[0,1.7],[.6,1.8],[-.6,1.8],[1.4,1.4],[-1.4,1.4],[0,2.3]].map(([a,b])=>[x+a,z+b]).find(p=>pisable(...p))||[E.x,E.z];E.sale=p;E.dentro=id;armarHueco(id);[E.x,E.z]=[SALIDA_[0],SALIDA_[1]-.35];cara=PI;colocar()});if(sala)aviso(i?'Dos contrabandistas duermen. Ve agachado y no los despiertes.':'La marea está entrando. Toma lo que puedas y sal antes de que te cubra.',6000)}
function pasoHueco(dt){const s=sala;if(!s||modo!=='juego'&&modo!=='pesca'||!TESORO_H[s.tipo])return
  if(s.mar){s.agua+=dt/38;s.mar.position.y=SUELO+.02+s.agua*.95+sin(reloj*1.6)*.015;if(s.agua>.55&&!s.aviso){s.aviso=1;aviso('¡El agua te llega a la cintura!',3000)}if(s.agua>=1){if(modo==='pesca'){pez=null;$('fish').hidden=true;modo='juego'}E.vida=max(15,E.vida-14);hud();salirCasa().then(()=>aviso('El agua te sacó de un empujón. Cuando baje, puedes volver.',5000))}return}
  if(s.duerme){const p=min(...s.gente.map(q=>hypot(q.g.position.x-E.x,q.g.position.z-E.z)));s.ruido=vpie>2.2&&!agachado&&p<4.5?s.ruido+dt*(1.4-p*.22):max(0,s.ruido-dt*.12);if((s.t-=dt)<0){s.t=3.4;globo(s.gente[floor(reloj)%2].g,s.ruido>.5?'¿Mm? ¿Quién…?':'Zzz…','Contrabandista',2200)}
    if(s.ruido>=1){s.duerme=0;for(const q of s.gente){q.pose='señala';q.a=atan2(E.x-q.g.position.x,E.z-q.g.position.z)}globo(s.gente[0].g,'¡Ladrones! ¡Nos roban lo robado!','Contrabandista',3000);suena('alerta');const n=min(10,E.oro);E.oro-=n;sumaF('c',12);hud();setTimeout(()=>{if(sala===s)salirCasa().then(()=>aviso('Te echaron a empujones'+(n?', con '+n+' monedas menos':'')+'.',4500))},1300)}}}
const lentoH=()=>sala?.mar?1-min(.45,sala.agua*.55):1

// ---------- El abordaje: vienen por tu carga. Huir, pagar, cortar los ganchos o plantarles cara
SUCESOS.abordaje={listo:()=>E.cap>=12&&E.nivel>0&&E.casco>35&&caza.frio<30,pon(){const p=mirarMar(E.lobo?24:15,E.lobo?28:18,1.2);if(!p)return;const o=arma_('ganchos',()=>{const o=mk(b=>{const y=ship(b,4.6,{w:1.7,h:.85,cabin:0,masts:[.05],mh:4,sail:'#6d5a86',stripe:'#2b2230',flag:'#2b2230',c:['#2f2530','#5a4252','#c9a03a','#a87a5a']});b.y0=y});[['#7a4b9a','band',.9,.3],['#3f6f4a','tri',-.2,-.3],['#a34c4c','band',-1.3,.1]].forEach(([c,h,x,z],i)=>{const m=muneco({c,h,s:.66,k:i,hc:'#4b2a22'},o);m.position.set(x,.62,z);m.rotation.y=PI/2;m.pose=['señala','otea','timon'][i]});return[o]});ev={k:'abordaje',x:p[0],z:p[1],a:atan2(-(E.bz-p[1]),E.bx-p[0]),t:46,o};suena('cuerno',p[0],p[1],1);aviso('Un barco sin bandera viene hacia ti, desde el '+haciaDonde(...p)+'. Puedes huir.',6000)},
  paso(dt){const d=hypot(ev.x-E.bx,ev.z-E.bz);guiar(ev,E.bx,E.bz,ev.t>8?[2.7,3.9,4.7][E.nivel]:2,1.15,dt);const m=LARGO()*.42+1.7;if(d<m){const k=(m-d)/(d||1);ev.x-=(E.bx-ev.x)*k;ev.z-=(E.bz-ev.z)*k}
    if(d<m+1.1&&!ev.ya){ev.ya=1;abordar();return}if(d>36||ev.t<=0){ev.t=0;practica('simon');bien();aviso('Los dejaste atrás. No tenían tanta prisa.')}},
  ve(dt){const [o]=ev.o;flota(o,ev.x,ev.z,ev.a);for(const m of o.children)if(m.pose)andar(m,0,dt,m.pose)}}
async function abordar(){const q=ev;vel=avance=0;parar();foco={x:q.x,y:1,z:q.z};suena('losa');const l=otros().filter(k=>NOM[k]),fieles=l.filter(fia).length,t=trato_(parAhora()),pago=min(E.oro,12),o=[['Cortar los ganchos',1],...(l.length?[['Que la Manada los reciba',2]]:[]),pago>=5?['Darles '+pago+' monedas',3]:['Darles comida',4]]
  const r=o[await di('Una voz','¡Suelten la carga y nadie se moja!',o.map(x=>x[0]))][1];sigue();const fin=()=>{if(ev===q)finSuceso();caza.frio=max(caza.frio,20);hud();guardar()}
  const pierde=t=>{const c=min(2,E.nc),m=ceil_(E.oro*.2);if(!cubre()){E.nc-=c;E.oro-=m;E.casco=max(20,E.casco-10);aviso(t+' Se llevan '+([m&&m+' monedas',c&&c+' de comida'].filter(Boolean).join(' y ')||'una cuchara')+'.',5500)}tiembla=.4;suena('impacto');fin()}
  if(r===3){E.oro-=pago;suena('monedas');aviso('Cuentan las monedas dos veces y se van.');return fin()}
  if(r===4){const c=min(3,E.nc);E.nc-=c;aviso(c?'Se llevan '+c+' de comida. Uno da las gracias.':'Ven tu despensa vacía y te dejan un pescado. +1 comida');if(!c)E.nc++;return fin()}
  if(r===1)return tino(34,ok=>{if(!ok){suena('fallo');return pierde('El gancho aguantó.')}suena('tabla');practica('tu');E.nm+=1;sumaF('b',12);bien();aviso('¡Cortado! Se van a la deriva y te quedas con el gancho. +1 madera');fin()})
  // Gana quien confía: más de la mitad de los tuyos, y que los de adelante no choquen
  if(fieles*2>=l.length&&t>=0){practica('simon');for(const o of remeros)o.mirar={o:barca.getObjectByName('tim'),t:6};E.oro+=18;darRara(3);sumaF('b',20);sumaF('m',10);bien();aviso('Nadie dio un paso atrás. Dejaron 18 monedas y se fueron remando.',5500);fin()}
  else{const k=l.find(k=>!fia(k)&&!E.mal[k])||l[0];enferma('enojo',k);pierde(t<0?'Los de adelante discutieron en el peor momento.':NOM[k]+' dudó.')}}

// ---------- Lo que hiciste, contado en cada final: [Salcedo salvada, Salcedo hundida, el Refugio bien, el Refugio mal, la Manada unida, la Manada sin contarse]
const HUELLA={
  celda:['La almiranta me trajo la comida ella misma. Nunca dijo por qué.','',
    'En el Refugio dejaron una silla vacía. Nadie la mueve, ni para barrer.','En el Refugio dejaron de decir mi nombre. Así duele menos.',
    'Cada uno de los míos vino a verme una vez. Se turnaron, como con los remos.','De los míos supe por cartas. Cortas, y sin preguntas.'],
  collar:['Salcedo renunció el día que me dieron la casaca. Dejó la suya doblada en mi silla.','Pregunté por la almiranta. Me contestaron que el mar decide. Era mi frase.',
    'El Refugio lo vaciaron antes de que yo llegara. Alguien les avisó. Ojalá haya sido yo.','Yo mismo dibujé el mapa del Refugio. Sin errores.',
    'Berta me reconoció por los pasos. No gritó. Eso fue lo peor.','Ninguno me preguntó por qué. Tampoco yo les había preguntado nunca.'],
  trono:['Salcedo me ofreció su espada, para cuando hiciera falta. No dijo contra quién.','A veces, desde el balcón, se ve una mano en el agua. Es una boya. Siempre es una boya.',
    'El Refugio pagó el primer impuesto con conchas. Las guardo en un cajón.','Del Refugio no llegó nadie a la fiesta. Mandaron una olla vacía.',
    'La Manada dejó sus platos limpios sobre la mesa, y el mío servido.','La Manada se fue sin despedirse. Tardé tres días en darme cuenta.'],
  entera:['Salcedo volvió un domingo, sin uniforme. Pidió un remo, y le dieron el más pesado.','',
    'El Refugio dejó de esconderse. Ahora sale en los mapas, con un lobo dibujado.','Al Refugio volvieron casi todos. Los que no, tienen su nombre en la puerta.',
    'Los que esperaban a los míos también se quedaron a cenar. Hubo que hacer más sopa.','Hay cosas que nunca les pregunté. Todavía hay tiempo.'],
  aullido:['Salcedo salió a buscar La Loba tres inviernos seguidos. Nadie se lo pidió.','',
    'En el Refugio, el lobo de piedra amanece con flores. Nadie sabe quién las lleva.','En el Refugio quedan pocas luces. Las suficientes para encontrarlo.',
    'Nadie duerme solo en las noches de tormenta. Fue idea de Vera.','Cada quien lo lloró por su lado. No supimos hacerlo de otra forma.'],
  separados:['Salcedo recogió a los que no cabían. Llenó tres barcos, y no pidió permiso.','',
    'Unos cuantos llegaron al Refugio. Dicen que todavía ponen platos de más.','El Refugio se quedó sin gente. Solo el lobo sigue mirando el mar.',
    'Una vez al año llega una concha por correo. Sin carta. No hace falta.','Nunca supe adónde fue cada quien. Nunca les había preguntado adónde querían ir.'],
  farol:['Quien enciende el farol los martes es Salcedo. Dice que es por la guardia.','',
    'En el Refugio encienden otro al mismo tiempo. Desde el mar parecen dos ojos.','En el Refugio falta gente, y sobran sillas. Las dejamos puestas.',
    'Los que quedamos sabemos qué le dolía a cada quien. Eso también es una casa.','Ahora preguntamos más. Lo aprendimos tarde.']}
// En la isla-refugio pesa a quién dejaste atrás; antes del volcán, si alguna vez escuchaste a los tuyos
const refugioBien=()=>E.cap<16?!!E.encs||Object.values(leal()).every(v=>v>1):E.fin!==1&&!E.dejados&&E.pio!==2,unida=()=>contar(E.encs,5)>2||!ausentes().length&&Object.values(leal()).every(v=>v>1)&&contar(E.encs,5)>0
function ecos(id){const h=HUELLA[id],s=id==='celda'||E.salcedo===1?h[0]:E.salcedo===2?h[1]:'',f=['trono','collar'].includes(id)?.72:.4
  return[{d:7,en:[325,219],hora:refugioBien()?f:.88,o:[34,13,2.4,18,10,1.8],m:[1.6],dicen:[h[refugioBien()?2:3]]},{d:7,en:'barco',hora:.74,o:[-60,8,1.3,-95,11,2],m:[.8],dicen:[...(s?[s]:[]),h[unida()?4:5]]}]}

// ---------- Cuentas de cómo se juega: ratos vacíos en el mar, capturas y caídas. Se quedan en el teléfono
const KEYR='manada-ritmo',RITMO={c:{},mayor:[0,0,0,0],n:0};let tVacio=0,tGr=0
try{const d=JSON.parse(localStorage.getItem(KEYR));if(d&&typeof d==='object'){for(const [k,v] of Object.entries(obj(d.c)))if(+k>=0&&+k<51&&Array.isArray(v)&&v.length===4&&v.every(Number.isFinite))RITMO.c[+k]=v;if(Array.isArray(d.mayor)&&d.mayor.length===4&&d.mayor.every(Number.isFinite))RITMO.mayor=d.mayor;if(Number.isFinite(d.n))RITMO.n=d.n}}catch{}
const casilla=()=>RITMO.c[E.cap]||=[0,0,0,0],anotaR=()=>{try{localStorage.setItem(KEYR,JSON.stringify(RITMO))}catch{}}
// 1: te atraparon · 2: caíste o se hundió el barco
function cuenta(i){casilla()[i]++;anotaR()}
function pasoRitmo(dt){const c=casilla();c[0]+=dt;const solo_=!E.pie&&E.cap>1&&vel>1&&!ev&&!bat.on&&caza.modo!==1&&!platicaM&&orilla(E.bx,E.bz)>7;if(solo_){tVacio+=dt;c[3]+=dt;
    // Nadie cruza más de un minuto sin que pase algo
    if(tVacio>55&&tEv>0)tEv=0}
  else if(tVacio){if(tVacio>45){RITMO.n++;if(tVacio>RITMO.mayor[0])RITMO.mayor=[round(tVacio),round(E.bx),round(E.bz),E.cap]}tVacio=0}
  if((tGr+=dt)>20){tGr=0;anotaR()}}
const actoDe=c=>c<9?1:c<13?2:c<16?3:c<21?4:c<25?5:c<31?6:c<36?7:8
function resumenR(){const a=Array.from({length:9},()=>[0,0,0,0]);for(const [c,v] of Object.entries(RITMO.c))v.forEach((n,i)=>a[actoDe(+c)][i]+=n);const peor=i=>a.map((v,k)=>[v[i],k]).sort((x,y)=>y[0]-x[0])[0],t=a.reduce((s,v)=>s+v[0],0);return{a,min:round(t/60),vacio:round(a.reduce((s,v)=>s+v[3],0)/max(1,t)*100),pillado:peor(1),caido:peor(2)}}
function verRitmo(v){vuelve=v;const r=resumenR(),veces=n=>n+(n===1?' vez':' veces'),d=document.createElement('div');d.className='gente';for(const [t,s] of[['Tiempo jugado',r.min+' minutos'],['Mar vacío',r.vacio+' % del tiempo'+(RITMO.mayor[0]?'. El rato más largo sin que pasara nada: '+RITMO.mayor[0]+' segundos, en el acto '+actoDe(RITMO.mayor[3])+'.':'.')],['Donde más te atrapan',r.pillado[0]?'Acto '+r.pillado[1]+': '+veces(r.pillado[0]):'Todavía nadie'],['Donde más caes',r.caido[0]?'Acto '+r.caido[1]+': '+veces(r.caido[0]):'Todavía en ninguna parte']]){const f=document.createElement('div'),t_=document.createElement('div'),h=parrafo(t);h.className='firma';t_.append(h,parrafo(s));f.append(t_);d.append(f)}
  hoja('ritmo','Cómo va tu aventura',parrafo('Esto se queda en tu teléfono. No se manda a ninguna parte.'),d,boton('Volver',v,'go'))}

function buscarFama(add){if(E.dentro)return;for(const p in tablones)if(tablones[p].visible){const [x,z,a]=PUERTOS_F[p][1];if(abs(x-E.x)<4)add(x+sin(a)*.6,z+cos(a)*.6,1.5,'Mirar los carteles',FN_F)}bocas.forEach((g,i)=>{if(g.visible)add([BODEGA,CUEVA][i][0],[BODEGA,CUEVA][i][1]+.5,2.1,i?'Entrar a la cueva':'Bajar a la bodega',FN_H[i])})}
const FN_F=()=>verFama(),FN_H=[()=>entrarHueco(0),()=>entrarHueco(1)]
function verFamaMundo(){for(const p in tablones){const g=tablones[p],[x,z]=PUERTOS_F[p][1];g.visible=hayTablon(p)&&!E.dentro&&hypot(x-mira.x,z-mira.z)<34;if(g.visible)for(const [c,m] of g.papel)m.visible=nivelF(p,c)>0}bocas.forEach((g,i)=>{const [x,z]=[BODEGA,CUEVA][i];g.visible=abiertoH(i)&&!E.dentro&&hypot(x-mira.x,z-mira.z)<34})}
