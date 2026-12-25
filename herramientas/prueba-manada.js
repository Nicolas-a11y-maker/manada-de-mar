// Lo de la 1.11: barras que pesan, el rescate de la plaza (tres maneras y la de irse) y la noche en tierra. Uso: node herramientas/prueba-manada.js
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),url='file://'+path.resolve(__dirname,'../juego/index.html')
;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),err=[]
  const abre=async o=>{const p=await(await b.newContext({viewport:{width:844,height:390},hasTouch:true,reducedMotion:'reduce'})).newPage();p.on('pageerror',e=>err.push(e.stack.slice(0,300)));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto(url)
    await p.evaluate(o=>{dibujar=()=>{};AJ.auto=0;window.T0=1e5;ant=T0;window.vv=(n,f)=>{for(let i=0;i<n;i++){f?.();cuadro(T0+=40)}};window.pon=o=>{E={...nuevo(),hitos:50,intro:1,tuto:1,comida:90,agua:90,...o};cerrar();document.body.className='';$('menu').hidden=true;entrarAlJuego();modo='juego';$('hud').hidden=false;jx=jy=0;vel=avance=giroT=0;agachado=0;campa=null;desp=barr_=0;armarBarca();RONDAS.forEach(r=>{r.p=[[-60,0],[-61,0]];r.x=-60;r.z=0;r.m=r.ve=0});vv(50)}
      window.elige=async s=>{for(let i=0;i<300;i++){const q=[...$('opts').children].find(o=>o.textContent.startsWith(s));if(q&&modo==='habla'){q.click();await new Promise(r=>setTimeout(r,25));return true}await new Promise(r=>setTimeout(r,10))}throw Error('sin opción '+s)}
      window.libre_=async()=>{for(let i=0;i<400&&modo!=='juego';i++){$('opts').children[0]?.click();await new Promise(r=>setTimeout(r,15))}if(modo!=='juego')throw Error('atascado en '+modo)};pon(o)},o);return p}
  const ok=(t,v)=>{assert(v,t);console.log('bien: '+t)}
  await Promise.all([(async()=>{const p=await abre({cap:9,nivel:1,nilo:2,berta:2,pie:0,bx:95,bz:42})
    const v=await p.evaluate(()=>{const f=o=>{Object.assign(E,{comida:90,agua:90,casco:100,brio:0},o);return impulso()};return[f({}),f({comida:5}),f({casco:15}),f({comida:5,casco:15}),f({brio:60}),f({casco:59})]});console.log(v.map(x=>x.toFixed(2)).join(' '))
    ok('hambre y casco roto frenan; una buena noche empuja; nunca se queda parado',v[1]<.8*v[0]&&v[2]<.85*v[0]&&v[3]>.5*v[0]&&v[4]>v[0]&&v[5]>.98*v[0])
    ok('en el puerto y en el comienzo no pesan',await p.evaluate(()=>{pon({cap:1,comida:1,agua:1,casco:10});return ganas()===1&&averia()===0}))
    ok('la Manada se queja de lo que falta',await p.evaluate(()=>{pon({cap:9,nivel:1,nilo:2,berta:2,pie:0,bx:95,bz:42,comida:20});return queja()==='comida'&&(E.comida=90,E.casco=30,queja()==='casco')&&(E.casco=100,queja()==='')}))})(),
  (async()=>{const p=await abre({cap:0,x:-9.4,z:3.6}),r=await p.evaluate(async()=>{const R={},ir=(x,z)=>{E.x=x;E.z=z;vv(25)};R.sabe=E.preso
      // Con la llave
      agachado=1;ir(DORMILON[0]+.4,DORMILON[1]+1);R.t1=acc?.t;R.dormido=desp;accion();R.llave=E.preso;ir(JAULA[0],JAULA[1]+1.4);R.t2=acc?.t;R.solida=!pisable(...JAULA);accion();R.libre=E.preso
      for(let i=0;i<900&&!jau.adios;i++){E.x=jau.can.position.x-2;E.z=jau.can.position.z;RONDAS.forEach(r=>r.m=r.ve=0);vv(1)}R.muelle=[jau.can.position.x|0,jau.can.position.z|0];R.apaga=apagados.length
      // A la fuerza: si fallas, despiertas a todos; si aciertas, se abre
      pon({cap:0,x:JAULA[0],z:JAULA[1]+1.4});const t=tino;tino=(w,f)=>f(false);agachado=1;vv(25);R.t3=acc?.t;accion();R.ruido=desp>0&&E.preso<3;tino=(w,f)=>f(true);forzar();R.fuerza=E.preso;tino=t
      // De pie se despierta solo
      pon({cap:0,x:DORMILON[0]+2,z:DORMILON[1]+2});for(let i=0;i<40&&desp<=0;i++){jx=.2;vv(1);E.x=DORMILON[0]+1.2;E.z=DORMILON[1]+1.4}jx=0;R.pasos=desp>0
      // El barril se los lleva
      pon({cap:0,x:BARRIL[0],z:BARRIL[1]+1});RONDAS[2].x=-20;RONDAS[2].z=4;agachado=1;vv(25);R.t4=acc?.t;accion();await new Promise(r=>setTimeout(r,800));R.van=RONDAS[2].m===1&&RONDAS[2].terco>0
      return R});console.log(JSON.stringify(r))
    ok('la llave: agacharse, quitársela al dormido y abrir',r.sabe===1&&r.t1==='Tomar la llave'&&r.dormido<=0&&r.llave===2&&r.t2==='Abrir la jaula'&&r.solida&&r.libre===3);ok('Candelario llega al muelle y apaga faroles por el camino',r.muelle[0]>14&&r.apaga>2)
    ok('forzar: el fallo hace ruido, el acierto abre',r.t3==='Forzar el candado'&&r.ruido&&r.fuerza===3);ok('de pie, el carcelero se despierta',r.pasos);ok('el barril se lleva a los guardias',r.t4==='Empujar el barril'&&r.van)
    const d=await p.evaluate(async()=>{pon({cap:0,x:16.4,z:4,preso:1});vv(25);const t=acc?.t;accion();await elige('Volver');const a=[E.cap,E.preso,modo];vv(25);accion();await elige('Irme');await libre_();const c=[E.cap,E.preso,E.pie];pon({cap:25,preso:3,hora:.95,pie:0,bx:17,bz:7,nilo:2});amarrarPuerto();return{t,a,c,luz:apagados.length}});console.log(JSON.stringify(d))
    ok('irse sin él se decide; volver no te cambia nada',d.t==='Subir al barco'&&d.a.join()==='0,1,juego'&&d.c.join()==='1,4,0');ok('si lo salvaste, años después te apaga las luces',d.luz>2)})(),
  (async()=>{const p=await abre({cap:9,nivel:1,nilo:2,berta:2,vera:2,simon:2,nm:3,nc:4,na:4,oro:30,pie:1,x:66,z:20,bx:60,bz:30,hora:.9,dia:3,noches:1}),r=await p.evaluate(async()=>{const R={},busca=()=>{for(let i=0;i<40&&buscar()?.t!=='Acampar';i++){E.x=66+cos(i)*2;E.z=20+sin(i)*2}vv(20)}
      busca();R.t=acc?.t;accion();await elige('Con fuego');vv(230);R.sentados=campa.g.length===4&&campa.g.every(m=>!m.r&&pisable(m.g.position.x,m.g.position.z))&&remeros.every(o=>!o.visible);R.nm=E.nm
      const m=campa.g[1];E.x=m.s[0]+(m.s[0]-campa.x)*.6;E.z=m.s[1]+(m.s[1]-campa.z)*.6;m.fn||=()=>hablarFuego(m);const h=m.fn();await libre_();await h;R.habla=E.fogata[m.k]===1&&campa.n===1
      if(!campa.pat)llega();R.pat=!!campa.pat;vv(20);R.boton=acc?.t;accion();for(let i=0;i<900&&campa?.pat;i++)vv(1);R.pasan=!!campa&&!campa.pat&&!campa.fuego;prenderCampa(1);R.sin=E.nm===R.nm;E.vida=40;E.hora=.9;dormirCampa();for(let i=0;i<900&&(modo!=='juego'||campa);i++)await new Promise(r=>setTimeout(r,12));vv(10);R.alba=[E.vida,E.dia,E.brio>200,campa,remeros.every(o=>o.visible),FUEGOS.length]
      pon({...E,hora:.9,brio:0,nm:0});busca();accion();await elige('A oscuras');vv(200);R.frio=campa.fuego;E.vida=40;dormirCampa();for(let i=0;i<900&&(modo!=='juego'||campa);i++)await new Promise(r=>setTimeout(r,12));R.osc=[E.vida,E.brio]
      pon({...E,hora:.9,nm:2,oro:30,nc:4});busca();accion();await elige('Con fuego');campa.paso=0;llega();for(let i=0;i<900&&campa;i++)vv(1);R.pierde=E.oro
      for(let i=0;i<900&&modo!=='juego';i++)await new Promise(r=>setTimeout(r,12));pon({...E,hora:.9,nm:2});busca();accion();await elige('Con fuego');vv(200);levantar();const n=van.length;vv(420);R.vuelve=[n,van.length,campa,remeros.every(o=>o.visible)]
      pon({...E,hora:.5});vv(25);R.dia=acc?.t;return R});console.log(JSON.stringify(r))
    ok('acampan todos, sentados en su sitio, por una madera',r.t==='Acampar'&&r.sentados&&r.nm===2);ok('junto al fuego se habla y queda guardado',r.habla);ok('con patrulla, el botón apaga; pasan de largo y se vuelve a encender gratis',r.pat&&r.boton==='Apagar el fuego'&&r.pasan&&r.sin)
    ok('dormir con fuego cura y da ganas; a oscuras, poco y nada',r.alba[0]>=89&&r.alba[2]&&!r.alba[3]&&r.alba[4]&&r.alba[5]===0&&r.osc[0]===55&&!r.osc[1]);ok('si ven el fuego, se llevan algo',r.pierde===21);ok('al levantar el campamento vuelven andando',r.vuelve[0]===4&&r.vuelve[1]===0&&r.vuelve[3]);ok('de día no se acampa',r.dia!=='Acampar')})()])
  assert.deepEqual(err,[]);console.log('Todo bien');await b.close()})().catch(e=>{console.error('FALLO',e.message);process.exit(1)})
