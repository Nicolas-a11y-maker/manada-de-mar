// La plantilla base (juego/base.js). Uso: node herramientas/prueba-base.js
const {chromium}=require('playwright'),path=require('path'),assert=require('assert')
;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']})
try{for(const n of[0,1,2,3]){const p=await b.newPage({viewport:{width:420,height:200}}),mal=[];p.on('pageerror',e=>mal.push(e.message));p.on('console',m=>/shader|THREE.WebGLProgram|ERROR:/i.test(m.text())&&mal.push(m.text().slice(0,500)))
  await p.addInitScript(n=>{localStorage.setItem('manada-ajustes',JSON.stringify({calidad:n,auto:0}));window.requestAnimationFrame=()=>0},n);await p.goto('file://'+path.join(__dirname,'../juego/index.html'))
  const r=await p.evaluate(()=>{E={...nuevo(),intro:1,tuto:1,pie:1,x:3,z:3};entrarAlJuego();modo='juego';for(let i=0;i<4;i++)cuadro(1e6+i*40)
    const muro=barro(2,1.6,2).attributes.color.array,medida=k=>{const m=capa3(k)[0];let e=0;for(let i=0;i<m.N.length;i+=3)e=max(e,abs(hypot(m.N[i],m.N[i+1],m.N[i+2])-1));return e}
    // La punta de una hoja: su último ancho no puede ser cero
    return{oscuro:min(...muro),claro:max(...muro),punta:min(FINA[FINA.length-1][1],SENCILLA[SENCILLA.length-1][1]),puas:max(...['manga','abrigo','capucha','cara','pelo','cofia'].map(medida))}})
  assert(!mal.length,'nivel '+n+': '+mal[0]);assert(r.oscuro<.75&&r.claro>.98,'los muros no guardan sombra '+JSON.stringify(r));assert(r.punta>.1,'hoja en punta');assert(r.puas<.004,'la ropa tiene púas '+r.puas);console.log('bien: nivel',n,JSON.stringify(r));await p.close()}console.log('Todo bien')}
catch(e){console.log('FALLO',e.message);process.exitCode=1}finally{await b.close()}})()
