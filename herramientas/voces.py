# Lee una lista de frases por la entrada y devuelve {frase:[segundos, ogg en base64]}. Lo llama voces.js
import sys,json,subprocess,base64,numpy as np,sherpa_onnx as so
K=sys.argv[1].rstrip('/')+'/';VOZ,VEL,PASOS=9,.92,20 # 9: hombre, cálido y pausado, de cuentacuentos
c=so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=K+'duration_predictor.int8.onnx',text_encoder=K+'text_encoder.int8.onnx',vector_estimator=K+'vector_estimator.int8.onnx',vocoder=K+'vocoder.int8.onnx',tts_json=K+'tts.json',unicode_indexer=K+'unicode_indexer.bin',voice_style=K+'voice.bin'),num_threads=3))
M=so.OfflineTts(c)
# Quita el retumbe, da cuerpo y claridad, y acerca lo bajito a lo fuerte para que no lo tape la música
CADENA='highpass=f=60,equalizer=f=170:t=q:w=1:g=1.5,equalizer=f=3000:t=q:w=1.2:g=1.5,acompressor=threshold=-22dB:ratio=2.2:attack=12:release=180'
def graba(t):
    g=so.GenerationConfig();g.sid=VOZ;g.speed=VEL;g.num_steps=PASOS;g.extra={'lang':'es'}
    a=M.generate(t,g);r=a.sample_rate;x=np.array(a.samples,np.float32)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(r),'-ac','1','-i','-','-af',CADENA,'-f','f32le','-'],input=x.tobytes(),capture_output=True,check=True).stdout,np.float32)
    # Sin silencio de más en las puntas, y todas las frases con la misma fuerza
    s=np.flatnonzero(abs(x)>.012);x=x[max(0,s[0]-r//30):s[-1]+r//8].copy();x*=.1/np.sqrt((x[abs(x)>.01]**2).mean());p=abs(x).max();x*=min(1,.93/p)
    n=r//60;x[:n]*=np.linspace(0,1,n);n=r//12;x[-n:]*=np.linspace(1,0,n)
    o=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(r),'-ac','1','-i','-','-c:a','libopus','-b:a','32k','-application','audio','-f','ogg','-'],input=x.tobytes(),capture_output=True,check=True).stdout
    return [round(len(x)/r,2),base64.b64encode(o).decode()]
json.dump({t:graba(t) for t in json.load(sys.stdin)},sys.stdout,ensure_ascii=False)
