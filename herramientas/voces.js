// Graba la voz que cuenta la historia y la guarda en juego/voces.js. Solo graba las frases nuevas o cambiadas.
// Correr cada vez que cambie un texto narrado: PY=python-con-sherpa_onnx MODELO=carpeta-del-modelo node herramientas/voces.js
// Necesita ffmpeg y el modelo Supertonic 3 (Supertone, licencia MIT): github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),J=path.join(__dirname,'../juego')
;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto('file://'+J+'/index.html')
const l=await p.evaluate(()=>narrado());await b.close();const f=J+'/voces.js',ya=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8').split('const VOCES=')[1]):{},faltan=l.filter(x=>!ya[x])
const n=faltan.length?JSON.parse(execFileSync(process.env.PY||'python3',[path.join(__dirname,'voces.py'),process.env.MODELO],{input:JSON.stringify(faltan),maxBuffer:1e9,stdio:['pipe','pipe','inherit']})):{}
const o={};for(const x of l)o[x]=ya[x]||n[x];fs.writeFileSync(f,'// Lo escribe herramientas/voces.js. No editar a mano\nconst VOCES='+JSON.stringify(o)+'\n')
console.log(l.length+' frases, '+faltan.length+' nuevas, '+Math.round(Object.values(o).reduce((a,v)=>a+v[0],0))+' s, '+(fs.statSync(f).size/1024|0)+' KB')})()
