// La escena del comienzo: se ve entera, se puede saltar y, al volver a verla, no toca tu partida. Uso: node herramientas/prueba-escena.js
const {chromium}=require('playwright'),path=require('path'),assert=require('assert')
const VIEJA={cap:24,x:0,z:0,bx:152,bz:61,bh:0,pie:0,vida:90,comida:80,agua:75,casco:100,nc:1,na:1,nm:1,nivel:2,hora:.4,dia:31,nilo:2,berta:2,tomas:1,cazador:0,pescados:0,mapa:4,intro:1,jefe:'nilo',perdidos:{yo:1},vera:2,simon:2,bruna:2,lobo:1}
;(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),err=[]
  const abre=async s=>{const c=await b.newContext({viewport:{width:390,height:800}}),p=await c.newPage();p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text()))
    await p.addInitScript(s=>{window.requestAnimationFrame=()=>0;if(s&&!localStorage.getItem('manada-1'))localStorage.setItem('manada-1',JSON.stringify(s))},s);await p.goto('file://'+path.resolve(__dirname,'../juego/index.html'))
    await p.evaluate(()=>{window.rueda=n=>{const r={bocas:0,textos:new Set,barca:0,planos:0};for(let i=0;i<n&&cine;i++){const c=cine;reloj+=.05;mar.uT.value=reloj;cuadroCine(.05);if(!cine)break;r.planos=c.i;if($('sub').textContent)r.textos.add($('sub').textContent);for(const g of Object.values(c.a))if(g.visible&&g.h[12].scale.y>.6)r.bocas++;if(![...camC.matrixWorldInverse.elements,...camC.projectionMatrix.elements].every(Number.isFinite))throw Error('cámara rota en el plano '+c.i)}r.textos=[...r.textos];return r}});return p}
  const nueva=async()=>{const p=await abre();await p.evaluate(()=>$('fresh').click());await p.waitForFunction(()=>cine,null,{polling:50});return p}
  await Promise.all([
    (async()=>{ // entera: sigue el juego sin repetir lo que ya se dijo
      const p=await nueva(),r=await p.evaluate(()=>rueda(4000));console.log('entera:',r.planos+1,'planos,',r.textos.length,'textos');assert(r.bocas>40,'nadie mueve la boca');assert.equal(r.textos.length,12)
      await p.waitForFunction(()=>modo==='habla',null,{polling:50});const f=await p.evaluate(()=>({t:hablante,x:E.x,cap:E.cap,intro:E.intro,cine,mira:[mira.x,mira.z],cielo:cielo3.visible,mar:marO.scale.x,hijos:scene.children.filter(o=>o.isSprite).length,m:$('cine').hidden}))
      assert.deepEqual(f,{t:'Tú',x:-9.8,cap:0,intro:1,cine:null,mira:[-9.8,-8],cielo:false,mar:1,hijos:0,m:true});assert.match(await p.evaluate(async()=>{$('say').click();await new Promise(r=>setTimeout(r,120));return $('say').textContent}),/barca/)})(),
    (async()=>{ // saltada: el juego dice con texto lo que faltó
      const p=await nueva();await p.evaluate(()=>rueda(300));await p.click('#salta');await p.waitForFunction(()=>modo==='habla',null,{polling:50});assert.equal(await p.evaluate(()=>hablante),'Guardia')
      assert(await p.evaluate(()=>!cine&&marO.visible&&E.x===-9.8))})(),
    (async()=>{ // verla otra vez desde Ajustes, con otra persona al mando
      const p=await abre(VIEJA),antes=await p.evaluate(()=>JSON.stringify(E));await p.evaluate(()=>{verAjustes(alMenu);[...document.querySelectorAll('#hoja button')].find(q=>q.textContent.startsWith('Ver la escena')).click()});await p.waitForFunction(()=>cine,null,{polling:50})
      await p.evaluate(()=>{rueda(500);guardar()});assert.equal(await p.evaluate(()=>localStorage.getItem('manada-1')),antes,'la escena tocó la partida');await p.waitForFunction(()=>!ocupado,null,{polling:50});assert(await p.evaluate(()=>manadaAtras()&&!cine))
      await p.waitForFunction(()=>modo==='menu'&&!ocupado,null,{polling:50});assert.equal(await p.evaluate(()=>JSON.stringify(E)),antes);assert.equal(await p.evaluate(()=>{escenaMenu(.05);return LARGO()+' '+remeros.length+' '+yoDe}),'6.2 4 nilo')})()])
  assert.deepEqual(err,[]);console.log('Todo bien');await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
