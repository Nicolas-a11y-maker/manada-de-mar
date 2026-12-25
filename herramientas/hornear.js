// Calcula las figuras de figuras.js una sola vez y las guarda en juego/formas.js, para que el teléfono no las esculpa al abrir.
// Correr cada vez que cambie una forma: node herramientas/hornear.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),J=path.join(__dirname,'../juego')
;(async()=>{fs.writeFileSync(J+'/formas.js','');const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>{console.error(e.stack||e.message||e);process.exitCode=1})
await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto('file://'+J+'/index.html')
const r=await p.evaluate(()=>{const o={},t=(l,d,C)=>{const u=new Uint8Array(C.from(l,v=>Math.round(v*d)).buffer);let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s)}
  const pon=(k,m)=>o[k]=[t(m.P,12000,Int16Array),t(m.N,127,Int8Array),t(m.I,1,Uint16Array),t(m.W,255,Uint8Array),t(m.J,1,Uint8Array),t(m.K,255,Uint8Array)]
  for(const f of[0,1]){for(const n in CAPAS)capa3(n,f);capa3('capucha',f,1.3)} // 1.3: el gorro grande de la escena del comienzo
  for(let n=0;n<5;n++)rocaG(n);pinoM(0);pinoM(1);for(const n in TALLAS)pieza(n);for(const k in sinHornear)pon(k,sinHornear[k])
  return o})
await b.close();if(process.exitCode)return;fs.writeFileSync(J+'/formas.js','// Lo escribe herramientas/hornear.js. No editar a mano\nconst FORMAS='+JSON.stringify(r)+'\n');console.log(Object.keys(r).length+' formas, '+(fs.statSync(J+'/formas.js').size/1024|0)+' KB')})()
