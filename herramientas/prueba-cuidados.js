// Lo de la 1.12: cada quien enferma, come y recuerda; la comida se pasa; el viento es uno; la arena no rompe el barco. Uso: node herramientas/prueba-cuidados.js
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),url='file://'+path.resolve(__dirname,'../juego/index.html')
;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),err=[],p=await(await b.newContext({viewport:{width:844,height:390},hasTouch:true,reducedMotion:'reduce'})).newPage();p.on('pageerror',e=>err.push(e.stack.slice(0,300)))
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto(url);const ok=(t,v)=>{assert(v,t);console.log('bien: '+t)}
  const r=await p.evaluate(async()=>{dibujar=()=>{};AJ.auto=0;let T0=1e6;const R={},vv=n=>{for(let i=0;i<n;i++)cuadro(T0+=40)},espe=async f=>{for(let i=0;i<500&&!f();i++)await new Promise(r=>setTimeout(r,12));if(!f())throw Error('espera '+f)},pon=o=>{E={...nuevo(),mal:{},fogata:{},hitos:50,intro:1,tuto:1,cap:9,nivel:1,nilo:2,berta:2,vera:2,simon:2,pie:0,bx:95,bz:42,hora:.45,dia:3,nc:6,na:6,nm:3,comida:90,agua:90,carpa:2,...o};cerrar();$('menu').hidden=true;entrarAlJuego();modo='juego';$('hud').hidden=false;armarBarca();campa=null;ev=null;tEv=99;caza.modo=0;ant=T0;porDecir.length=0;vv(3)}
    const elige=async s=>{await espe(()=>modo==='habla'&&[...$('opts').children].some(o=>o.textContent.startsWith(s)));[...$('opts').children].find(o=>o.textContent.startsWith(s)).click();await espe(()=>modo==='juego')}
    // Estados: bajan un bono y se atienden
    pon({});const v=impulso(),c=COMPRA()[0];enferma('fiebre','vera');enferma('hambre','berta');R.max=enferma('hambre','nilo');R.lento=impulso()/v;R.precio=[c,COMPRA()[0]];E.comida=20;comer();R.come=E.comida;R.nb=(hud(),$('nb').textContent);const n=[E.nc,E.na];cuidar('vera');cuidar('berta');R.cura=[malos().length,n[0]-E.nc,n[1]-E.na];cerrar();modo='juego'
    pon({mal:{nilo:'fiebre',zoe:'hambre',berta:'tos'}});R.raro=malos()
    // Comida: avisa la primera vez, después se pasa un tercio y queda carnada; la ahumada no
    pon({nc:6,hora:.9});vv(2);const dia=()=>{E.dia++;vv(2)};dia();R.f1=[E.nc,E.pasada];dia();R.f2=[E.nc,E.cebo];E.ahu=4;dia();R.f3=[E.nc,E.ahu];E.nc=2;hud();R.f4=E.ahu
    // Carnada: pican dos
    const nc=E.nc,ce=E.cebo;pescar(peces[0]);pez.t=1;pez.m=pez.a+1;tirar();R.pesca=[E.nc-nc,ce-E.cebo]
    // Dormir y no dormir
    pon({hora:.9});vv(2);dia();const m1=malos().length;dia();R.sueno=[m1,...Object.values(E.mal)];E.durmio=2;dia();R.dormir=malos().length
    pon({cap:3,hora:.9});vv(2);dia();dia();dia();R.pronto=malos().length
    // Repartir: tres salidas, cada una se nota, y no pregunta otra vez hasta comer
    const reparte=async s=>{pon({comida:19,nc:2,lealtadNilo:1,lealtadBerta:2,lealtadVera:2,lealtadSimon:2});await elige(s);const o=[E.comida>40,E.vida<90,E.lealtadNilo,Object.values(E.mal).join(),E.nc];E.comida=18;vv(5);o.push(modo);return o}
    R.r1=await reparte('Coman');R.r2=await reparte('Partes');R.r3=await reparte('Quien')
    // Viento
    pon({});const a=[];for(let i=0;i<60;i++){E.dia=3+floor(i/20);E.hora=i%20/20;vv(12);a.push([aire.a,aire.f])}R.viento=[max(...a.map(q=>q[0]))-min(...a.map(q=>q[0])),min(...a.map(q=>q[1])),max(...a.map(q=>q[1])),luzU.uV.value.z===aire.f];E.bh=aire.a;const f=aFavor();E.bh=aire.a+PI;R.vela=[f,aFavor()]
    // Arena: a toda vela contra una isla no pierde barco; contra una roca sí
    const I=ISLAS[0].c[0];pon({bx:I[0]+I[2]+14,bz:I[1],nivel:2,casco:100});E.bh=PI;avance=1;for(let i=0;i<260;i++){tEv=99;vv(1)}R.arena=[E.casco,orilla(E.bx,E.bz)]
    const q=ROCAS.find(([x,z,r])=>orilla(x,z)>r+9&&z>-150&&agua(x+r+8,z)>3);pon({bx:q[0]+q[2]+8,bz:q[1],nivel:2,casco:100});E.bh=PI;avance=1;for(let i=0;i<160;i++){tEv=99;vv(1)}R.roca=E.casco;avance=0;return R})
  console.log(JSON.stringify(r))
  ok('enferman dos a la vez como mucho, el barco va más lento y se pierde su bono',r.max===false&&Math.abs(r.lento-.9)<.01&&r.precio[1]<r.precio[0]&&r.come===52&&r.nb==='2')
  ok('se atienden gastando lo justo',r.cura.join()==='0,1,2');ok('una partida con datos raros no rompe nada',r.raro.join()==='nilo')
  ok('la fresca avisa antes y luego se pasa un tercio; la ahumada dura',r.f1.join()==='6,1'&&r.f2.join()==='4,2'&&r.f3.join()==='4,4'&&r.f4===2);ok('con carnada pican dos',r.pesca.join()==='2,1')
  ok('dos noches sin dormir cansan a alguien; dormir lo arregla; en el acto 1 no',r.sueno.join()==='0,cansancio'&&r.dormir===0&&r.pronto===0)
  ok('repartir tiene tres salidas distintas y pregunta una sola vez',r.r1.join()==='true,true,2,,1,juego'&&r.r2.join()==='true,false,1,,1,juego'&&r.r3[0]&&r.r3[3]==='enojo'&&r.r3[5]==='juego')
  ok('el viento gira y sopla a rachas, igual para todos',r.viento[0]>.8&&r.viento[1]>=.12&&r.viento[2]>.6&&r.viento[3]&&r.vela[0]>1.1&&r.vela[1]<.9)
  ok('la arena no rompe el barco; la roca sí',r.arena[0]===100&&r.arena[1]>0&&r.roca<100)
  assert.deepEqual(err,[]);console.log('Todo bien');await b.close()})().catch(e=>{console.error('FALLO',e.message);process.exit(1)})
