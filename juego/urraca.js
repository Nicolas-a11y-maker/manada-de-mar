'use strict'
// La Urraca: la rival que siempre llega antes. Cinco tramos cortos repartidos en la campaña, casi todos en sitios donde ya estuviste.
// 0 el humo de Cayo Palmera · 1 el islote · 2 el faro apagado · 3 el barco que se hunde · 4 la plaza.
// E.hilo: cuántos van · E.hiloP: lo hecho dentro del tramo · E.urr: 1 comió contigo, 2 la perdonaste, 4 lo dirá ante todos, 8 la echaste, 16 guardaste la hoja, 32 la barca es suya, 64 la barca es del puerto

const URRACA={c:'#2b3a55',pc:'#1f2534',k:1,s:.76,hc:'#1d1a26',lg:1,h:'band'},ROJA={h:'hood',c:'#e4572e',pc:'#5b4640',k:2,s:.86},MADRE_U={c:'#a5673f',pc:'#59405a',k:3,s:.74,hc:'#4b2a22',lg:1},CRIO_U={c:'#8cc46f',pc:'#6b4a35',k:1,s:.48,hc:'#2b2230'}
const [HUMO_U,ISLOTE_U,...RASTROS_U]=TRAMOS_L.slice(0,5),HUNDE_U=TRAMOS_L[5],PLAZA_U=TRAMOS_L[6]
const TRAMOS=[
  {caps:[5,9,10,11,16,20,24,50],av:'Sale humo de Cayo Palmera. Ahí ya no vive nadie.',meta:()=>['Mira quién hizo fuego en Cayo Palmera',...HUMO_U]},
  {caps:[9,10,11,16,20,24,50],av:'Una vela de remiendos en un islote, antes de Bahía Tortuga. Es la misma.',meta:()=>['Alcanza a la barca de remiendos',...ISLOTE_U]},
  {caps:[16,20,24,50],av:'No se ve la luz de Punta Faro. Alguien la apagó.',meta:()=>{const p=pos(),l=RASTROS_U.filter((_,i)=>!(E.hiloP>>i&1)).sort((a,b)=>hypot(a[0]-p.x,a[1]-p.z)-hypot(b[0]-p.x,b[1]-p.z));return['Averigua quién apagó el faro: '+contar(E.hiloP,3)+' de 3',...(l[0]||RASTROS_U[0])]}},
  {caps:[20,24,50],av:'La barca de remiendos pide ayuda, en un islote cerca de Isla Brasa.',meta:()=>E.hiloP&&!E.nm?['Consigue madera para tapar la vía',...cerca('madera')]:[E.hiloP?'Tapa la vía de la barca: '+(E.hiloP-1)+' de 2':'Ayuda a la barca de remiendos',...HUNDE_U]},
  {caps:[37,50],av:'La barca de remiendos está en el puerto.',meta:()=>E.cap===37&&!E.pie?null:[E.urr&8?'Mira la barca vacía, en el puerto':'La Urraca te espera en la plaza',...PLAZA_U]}]
// Solo cuando la historia deja un respiro, y nunca dos el mismo día si no avanzaste
const tramoU=()=>{const t=TRAMOS[E.hilo];return t&&t.caps.includes(E.cap)&&!E.busca&&!bat.on&&!E.dentro&&(!E.hilo||E.cap>E.hiloC||E.dia>E.hiloD)?t:null}
const metaHilo=()=>E.hiloV&&!(E.enc&&E.encV)?tramoU()?.meta():null,amigaU=()=>E.hilo>3&&!(E.urr&8),faroOscuro=()=>E.hilo===2&&!!tramoU()
const yaTramo=()=>{E.hilo++;E.hiloP=0;E.hiloC=E.cap;E.hiloD=E.dia;E.hiloV=0;guardar()}
const mujerU=()=>{const g=npc('urraca',URRACA);g.zurdo=1;return g}

// ---------- Su barca, con la vela remendada. Está anclada donde toca, o yéndose
const urrB={o:null,x:0,z:0,a:0,L:3.6,w:.8,de:-1,ida:0}
const barcaU=()=>arma_('barcaU',()=>mk(b=>{const y=ship(b,3.6,{w:1.35,h:.6,cabin:0,masts:[.05],mh:3,sail:'#e8edf2',stripe:'#2b3a55',flag:'#3f7fb8',c:['#33485e','#8b6a50','#e8edf2','#c9a07a']});barrel(b,-.9,y,.15,.2)}))
const orillaU=[[HUMO_U,0],[ISLOTE_U,1],null,[HUNDE_U,3],[[18,15],4]]
function anclar(i){if(urrB.de===i)return;const q=orillaU[i],p=aguaCerca(q[0],1.5);if(hypot(p[0]-E.bx,p[1]-E.bz)<LARGO()*.6+2.6)return;urrB.de=i;const [gx,gz]=gradiente(orilla,...p);Object.assign(urrB,{x:p[0],z:p[1],a:atan2(-gx,-gz)})}
const zarpaU=()=>{urrB.ida=16;suena('subir')}

// ---------- Lo que pasa en cada tramo
async function mirarHumo(){foco={x:HUMO_U[0],y:.9,z:HUMO_U[1]};zarpaU();await charla([['Nilo','Yo apagué ese fuego. Con los dos pies.'],[YO,'Sigue tibio. Y hay rayas en la madera: una por cada noche.'],['Berta','Son las mismas noches que llevas huyendo.']]);E.nc=max(E.nc,min(CABE(),E.nc+2));escribe('Alguien cuenta mis días en un tronco. Dejó un pan, todavía tibio. No sé si es un regalo o un aviso.');yaTramo();sigue();bien();aviso('Dejó un pan: +2 comida. Una vela de remiendos se aleja.',6500)}
async function hIslote(){foco=mujerU().position;await charla([['La Urraca','Este cofre ya tiene dueña. Llegas tarde. Otra vez.'],[YO,'Tú hiciste las rayas.'],['La Urraca','Alguien tiene que llevar la cuenta. Tú solo corres.']])
  const o=E.nc?['Siéntate. Come con nosotros','Devuelve lo que te llevaste']:['Devuelve lo que te llevaste'],r=await di('La Urraca','Tienes una olla y yo no. ¿Cómo quedamos?',o)
  if(o[r][0]==='S'){E.nc--;E.urr|=1;await charla([['La Urraca','…Hace mucho que nadie me servía primero.'],['La Urraca','Toma. Se la compré a quien sigue tortugas. Y pregúntate cuánto vale tu capucha. Yo ya sé.']]);if(!darRara(2)){E.oro+=20;dirLuego('La Urraca te dejó 20 monedas.')}escribe('Comió callada. Al irse me dijo que ella sabe cuánto vale mi capucha.')}
  else{E.oro+=20;sumaF('b',20);caza.frio=0;await charla([['La Urraca','Toma. De todos modos pesaba.'],['La Urraca','Cuida tu popa. Hay quien paga por saber dónde duermes. Yo sé cuánto.']]);dirLuego('+20 monedas. Pero ahora se habla más de tu barco.');escribe('Me devolvió veinte monedas y una frase: hay quien paga por saber dónde duermo.')}
  suena('monedas');zarpaU();yaTramo();sigue();hud()}
const rastroU=i=>async()=>{E.hiloP|=1<<i;const n=contar(E.hiloP,3);suena(n===3?'pagina':'marca');if(n<3){guardar();return aviso(['','Un nudo azul en la piedra. Es igual al de Cayo Palmera.','Apagaron la mecha con cuidado. Quien fue, no quería romper nada.'][n],6000)}
  foco={x:RASTROS_U[i][0],y:.9,z:RASTROS_U[i][1]};await charla([['Hoja rota','«Recibí una barca por señalar a la capucha roja». Firma: una pluma.'],['Nilo','Te vendió. ¡Por una barca!'],['Berta','Y anoche pasaron tres barcos de la armada. Con la luz prendida, nos veían.'],[YO,'Me vendió una vez. Y anoche nos salvó.']])
  const r=await di('Nilo','¿Qué hacemos con la hoja?',['Quemarla','Guardarla']);if(r)E.urr|=16;else for(let k=0;k<9;k++)chispa(RASTROS_U[i][0],SUELO+.5,RASTROS_U[i][1],Math.random()-.5,1.6,Math.random()-.5,.9,.1,k%2?'#ff8a35':'#3a2a30',-1,1)
  caza.frio=max(caza.frio,90);escribe(r?'Guardé el recibo. Mi nombre costó una barca con la vela rota.':'Quemé el recibo. Hay cosas que, si las guardas, las sigues pagando.');yaTramo();sigue();bien();aviso('El faro vuelve a arder. Mientras estuvo apagado, el Cazador te perdió la pista.',7000)}
async function hHunde(){foco=mujerU().position;await charla([['La Urraca','¡No subas! Se está hundiendo.'],['La Urraca','Los saqué de Isla Brasa. Nadie más iba a venir. No cabe ni el miedo.'],[YO,'Entonces hay que tapar la vía. Dame el martillo.']]);E.hiloP=1;sigue();aviso(E.nm>1?'Dos maderas y dos buenos golpes.':'Hacen falta dos maderas. En el islote hay troncos.')}
const taparVia=()=>{if(!E.nm)return aviso('Te falta madera. En los islotes hay troncos.');tino(36-E.hiloP*4,ok=>{suena(ok?'martillo':'fallo');for(let i=0;i<8;i++)chispa(HUNDE_U[0]+Math.random()-.5,SUELO+.4,HUNDE_U[1]+Math.random()-.5,Math.random()*2-1,2,Math.random()*2-1,.5,.1,'#d9a066',8,1);if(!ok)return aviso('Se fue el golpe. Prueba otra vez.');E.nm--;E.hiloP++;hud();guardar();if(E.hiloP<3)return aviso('Ya entra menos agua. Una más.');confesar()})}
async function confesar(){foco=mujerU().position;await charla([['La Urraca','¿Por qué me ayudas? Encontraste la hoja.'],[YO,'Quiero oírlo de ti.']]);await cinta('urraca');foco=mujerU().position
  const r=await di('La Urraca','Sabía que no eras tú. Lo supe antes de levantar la mano. ¿Qué vas a hacer conmigo?',['Tuviste miedo. Yo también corrí','Dilo otra vez. Delante de todos','Vete. No quiero verte más']);E.urr|=[2,4,8][r]
  await charla([[['La Urraca','No fue miedo. Fue la barca. …Gracias por decirle miedo.']],[['La Urraca','Delante de todos. …Está bien. Pero que sea de día. De noche ya lo hice.']],[['La Urraca','Eso mismo dije yo de ti. Con la mano.'],['Nilo','Los niños van a preguntar por ella.']]][r]);zarpaU();escribe(['Le dije que tuvo miedo. No era cierto, y nadie lo corrigió.','Le pedí que lo repita ante el puerto. Va a doler más que cualquier cárcel.','Le dije que se fuera. La barca iba llena de gente que salvó ella, no yo.'][r]);yaTramo();sigue();cierre('La barca de remiendos',['La dejaste ir con las manos limpias.','Prometió hablar cuando todos escuchen.','Se fue sin mirar atrás. Ese rumbo lo escogiste tú.'][r],[['madera','La barca flota'],['manada','Dos personas a salvo']],'nota')}
async function hPlaza(){if(E.urr&8){foco={x:PLAZA_U[0],y:.9,z:PLAZA_U[1]};await charla([['Hoja rota','«La barca nunca fue mía. La capucha tampoco era tuya sola. Perdón por la mano».'],['Nilo','Vino hasta aquí. Y no se quedó.']]);const r=await di('Nilo','¿Qué hacemos con la barca?',['Que sea de los niños del puerto','Guárdenla. A lo mejor vuelve']);E.urr|=r?32:64;return finUrraca(r?'Hay una barca amarrada que nadie usa. Cada semana alguien le saca el agua.':'Los niños ya le cambiaron el nombre a la barca. Se llama Perdón. Le pintaron el acento dos veces.','La barca vacía','No todo lo que se echa vuelve.')}
  foco=mujerU().position;await charla([['La Urraca','¡Oigan todos! Aquella noche corrían dos capuchas rojas.'],['La Urraca','Señalé a quien corría más despacio. Sabía que no era. Me dieron una barca.'],...(E.urr&16?[[YO,'Tengo el recibo. Ya no lo necesito.']]:[]),['Berta','Se calló hasta el mar.']])
  const r=await di('La Urraca','Ya lo dije. ¿Y la barca?',['Quédatela. Ya la pagaste','Es del puerto. Y tú también']);E.urr|=r?64:32;await charla([['La Urraca',r?'¿Yo? …Nunca había sido de ninguna parte.':'Entonces voy a usarla bien. Pregúntale a quien se esté ahogando.']]);await finUrraca(r?'La Urraca dijo la verdad a gritos, en la misma plaza donde había mentido en voz baja. Ahora la barca es de todos.':'La Urraca dijo la verdad a gritos. Le dejé la barca. Dicen que ya sacó a dos pescadores del agua.','La Urraca','Tu nombre quedó limpio en boca de quien lo ensució.')}
async function finUrraca(d,t,s){escribe(d);yaTramo();sigue();const i=RARAS.findIndex((_,i)=>!(E.raras>>i&1)),l=[['capucha','Tu nombre, limpio']];if(i>=0){darRara(i);l.push(['favor',RARAS[i][0]])}else{E.favor++;l.push(['favor','Un favor de Fermín'])}sumaF('c',25);cierre(t,s,l)}

const RASTREA=RASTROS_U.map((_,i)=>rastroU(i));for(const f of[mirarHumo,taparVia,hPlaza,...RASTREA])f.va=1
function buscarHilo(add){if(!E.pie||!tramoU())return;const h=E.hilo
  if(h===0)add(...HUMO_U,2,'Mirar la fogata',mirarHumo);if(h===1)add(...ISLOTE_U,2.4,'Hablar',hIslote)
  if(h===2)RASTROS_U.forEach(([x,z],i)=>{if(!(E.hiloP>>i&1))add(x,z,1.8,'Mirar de cerca',RASTREA[i])})
  if(h===3)add(...HUNDE_U,2.4,E.hiloP?'Tapar la vía · 1 madera':'Hablar',E.hiloP?taparVia:hHunde);if(h===4)add(...PLAZA_U,2.2,E.urr&8?'Leer la hoja':'Hablar',hPlaza)}
let tHilo=6
function pasoHilo(dt){
  // Si quedaron en paz, llega antes que tú al faro cuando se va el mar
  if(E.cap===36&&amigaU()&&!E.avisos){E.avisos=4;dirLuego('En Punta Faro ya están avisados. La Urraca llegó antes. Otra vez.');guardar()}
  if((tHilo-=dt)>0)return;tHilo=3;const t=tramoU();if(!t||E.hiloV||E.cap===37&&!E.pie)return;E.hiloV=1;suena('marca');dirLuego(t.av);guardar()}
const fogataU=()=>mk(b=>{b.liso=1;for(let k=0;k<7;k++)b.add(rocaG(k%5),'#6b6f8a',cos(k*.9)*.45,.06,sin(k*.9)*.45,.15);b.add(CY(1,1,6),'#3a2a26',0,.1,0,.07,.7,.07,PI/2,.5).add(CY(1,1,6),'#4a352b',0,.14,0,.07,.7,.07,PI/2,2).add(SP(8),'#ff7a35',0,.1,0,.13,.05,.13,0,0,0,1)
  // El tronco con las rayas y el nudo azul
  b.add(CY(.86,1,10),WL,.95,.5,-.1,.13,1.1,.13,.08,0,-.1);for(let i=0;i<9;i++)b.add(CY(1,1,5),'#3a2a26',.92+(i%5-2)*.035,.42+(i>4?.2:0),.035,.008,.13,.008,.08,0,i===4?1.1:-.1);b.add(CY(1,1,12),'#3f7fb8',.98,.86,-.12,.135,.07,.135,.08,0,-.1).add(SP(7),'#3f7fb8',.97,.85,.03,.05)})
const senaU=()=>RASTROS_U.map((_,i)=>mk(b=>{b.liso=1;b.add(rocaG(i),'#8b8494',0,.1,0,.34,.24,.3);if(i===2)b.box('#f9ebc8',0,.33,.02,.26,.015,.2,.4);else b.add(CY(1,1,12),'#3f7fb8',0,.2,0,.31,.06,.27).add(SP(7),'#3f7fb8',0,.24,.27,.06)}))
const hojaClavada=()=>mk(b=>{b.add(CY(.9,1,8),WD,0,.55,0,.07,1.15,.07);b.box('#f9ebc8',0,.72,.075,.34,.4,.015)})
function verHilo(dt){const h=E.hilo,t=cine||modo==='menu'?null:tramoU(),cer=q=>cercaDe(q,38),ve=(k,v)=>{if(armado[k])for(const o of[armado[k]].flat())o.visible=v}
  if(!cine){
    // La fogata, con un hilo de humo que se ve desde el mar
    const f=t&&h===0&&cer(HUMO_U);if(f){const o=arma_('fogataU',fogataU);o.position.set(HUMO_U[0],SUELO,HUMO_U[1]);if(dt&&Math.random()<dt*9)chispa(HUMO_U[0],SUELO+.3,HUMO_U[1],cos(aire.a)*aire.f*.7,1.5,-sin(aire.a)*aire.f*.7,3,.22,'#8d8794',-.1,.34,2.2)}ve('fogataU',!!f)
    const s=t&&h===2&&cer(RASTROS_U[0]);if(s)arma_('senaU',senaU).forEach((o,i)=>{const [x,z]=RASTROS_U[i];o.position.set(x,SUELO,z);o.rotation.y=i*2;o.visible=!(E.hiloP>>i&1);if(o.visible&&dt&&Math.random()<dt*1.4)chispa(x+Math.random()-.5,SUELO+.4,z+Math.random()-.5,0,.8,0,.9,.09,'#9fd0ff',0,1)});else ve('senaU',false)
    const q=h===1&&t?ISLOTE_U:h===3&&t?HUNDE_U:h===4&&t&&!(E.urr&8)||h>4&&!(E.urr&8)?PLAZA_U:null,on=q&&cer(q);if(on)pone(mujerU(),...q,atan2(E.x-q[0],E.z-q[1]),dt,modo==='habla'&&hablante==='La Urraca'?'habla':h===3&&E.hiloP?'martilla':h>4?floor(reloj/6)%2?'saluda':'':'otea');else ve('n_urraca',false)
    const g=h===3&&t&&cer(HUNDE_U);if(g){pone(npc('madreU',MADRE_U),HUNDE_U[0]-1.1,HUNDE_U[1]-.5,.8,dt,'');pone(npc('crioU',CRIO_U),HUNDE_U[0]-1.3,HUNDE_U[1]+.35,1.2,dt,floor(reloj/5)%2?'susto':'')}ve('n_madreU',!!g);ve('n_crioU',!!g)
    const c=h===4&&t&&E.urr&8&&cer(PLAZA_U);if(c)arma_('hojaU',hojaClavada).position.set(PLAZA_U[0],SUELO,PLAZA_U[1]);ve('hojaU',!!c)}
  // La barca: anclada junto al tramo, o alejándose después
  const et=h>4?4:h===2?-1:t?h:-1;if(urrB.ida>0&&!cine){urrB.ida-=dt;const x=urrB.x-mira.x,z=urrB.z-mira.z,l=hypot(x,z)||1;if(dt)guiar(urrB,urrB.x+x/l*20,urrB.z+z/l*20,3.1,1.3,dt);if(urrB.ida<=0||l>46){urrB.ida=0;urrB.de=-1}}else if(et>=0)anclar(et)
  const v=!cine&&(urrB.ida>0||et>=0&&urrB.de===et&&modo!=='menu')&&hypot(urrB.x-mira.x,urrB.z-mira.z)<50;urrB.o=v||armado.barcaU?barcaU():null;if(urrB.o){urrB.o.visible=v;if(v){flota(urrB.o,urrB.x,urrB.z,urrB.a,1);if(h===3&&!urrB.ida&&E.hiloP<3){urrB.o.rotation.x+=.24;urrB.o.position.y-=.12}}}}
