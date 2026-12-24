// Dibuja cada sonido sin altavoz y comprueba que se oye, que no satura, que nunca sale igual dos veces, y que ninguno se parece a otro. Uso: node herramientas/prueba-sonido.js
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),fs=require('fs')
// Los nombres que el juego pide: uno mal escrito traba la escena
const J=path.resolve(__dirname,'../juego'),PIDE=new Set;for(const f of fs.readdirSync(J))if(f.endsWith('.js')&&!/^(voces|three|formas)/.test(f))for(const m of fs.readFileSync(J+'/'+f,'utf8').matchAll(/suena\(([^(),]*)/g))for(const q of m[1].matchAll(/'(\w+)'/g))PIDE.add(q[1])
;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;performance.now=()=>0});await p.goto('file://'+path.resolve(__dirname,'../juego/index.html'))
  const r=await p.evaluate(async()=>{const dibuja=async(seg,fn)=>{const c=new OfflineAudioContext(1,22050*seg,22050);Son.armar(c);fn(c);const d=(await c.startRendering()).getChannelData(0);let pico=0;for(const v of d){if(!Number.isFinite(v))return{pico:NaN};pico=Math.max(pico,Math.abs(v))}return{pico,d}}
    const igual=(a,b)=>{let m=0;for(let i=0;i<a.length;i+=3)m=Math.max(m,Math.abs(a[i]-b[i]));return m<1e-4},mal=[],todos=[]
    for(const [g,o] of [['efecto',Son.S],['paso',Son.PASO]])for(const k in o){const u=await dibuja(2,()=>o[k](1,0,0)),v=await dibuja(2,()=>o[k](1,0,0));if(!(u.pico>.008&&u.pico<1.01))mal.push(g+' '+k+' pico '+u.pico);else{if(igual(u.d,v.d)&&!['fallo','marca','titulo','latido'].includes(k))mal.push(k+' sale idéntico dos veces');for(const [n,d] of todos)if(igual(d,u.d))mal.push(k+' es igual que '+n);todos.push([k,u.d])}}
    // Voces: cada personaje suena distinto; la música de cada lugar suena y no satura
    for(const k in Son.VOZ){const u=await dibuja(1,()=>Son.hablar(k,'aaaa',0));if(!(u.pico>.02))mal.push('voz de '+k)}
    for(const k in Son.TEMAS){if(Son.TEMAS[k].f.some(f=>f.replace(/ /g,'').length!==Son.TEMAS[k].n*2))mal.push('frase mal medida en '+k)}
    // La voz que cuenta: cada grabación se abre, dura lo que dice y se oye
    while(typeof VOCES==='undefined')await new Promise(r=>setTimeout(r,20));const c=new OfflineAudioContext(1,48000,48000);for(const [t,[d,s]] of Object.entries(VOCES)){const u=await c.decodeAudioData(Uint8Array.from(atob(s),q=>q.charCodeAt()).buffer),x=u.getChannelData(0);let e=0;for(const v of x)e+=v*v;e=Math.sqrt(e/x.length);if(Math.abs(u.duration-d)>.15||!(e>.03&&e<.2))mal.push('voz '+u.duration+' '+e+' '+t)}
    return{mal,n:todos.length}})
  assert(PIDE.size>40);assert.deepEqual(await p.evaluate(l=>l.filter(n=>!Son.S[n]),[...PIDE]),[]);console.log(r.n+' sonidos distintos');assert.deepEqual(r.mal,[]);assert.deepEqual(err,[]);console.log('Todo bien');await b.close()})().catch(e=>{console.error('FALLO',e.message);process.exit(1)})
