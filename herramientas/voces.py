# Lee una lista de frases por la entrada y devuelve {frase:[segundos, ogg en base64]}. Lo llama voces.js
import sys,json,re,subprocess,base64,numpy as np,onnxruntime as ort
from concurrent.futures import ThreadPoolExecutor
K=sys.argv[1].rstrip('/')+'/';VOZ,VEL,HZ=29,.9,24000 # 29: em_alex
op=ort.SessionOptions();op.intra_op_num_threads=1
M=ort.InferenceSession(K+'model.onnx',op);V=np.fromfile(K+'voices.bin',dtype=np.float32).reshape(-1,510,1,256)[VOZ]
T={}
for l in open(K+'tokens.txt',encoding='utf8'):
    a,b=l.rstrip('\n').rsplit(' ',1);T[a or ' ']=int(b)
def fonemas(t):
    r=''
    for q in re.findall(r'[^,.;:!?¿¡…«»]+|[,.;:!?¿¡…«»]+',t):
        if re.search(r'\w',q):r+=(' ' if r else '')+' '.join(subprocess.run(['espeak-ng','-v','es-419','--ipa','-q',q.strip()],capture_output=True,text=True,check=True).stdout.split())
        else:r+=q.strip()
    return r.replace('tʃ','ʧ').replace('dʒ','ʤ')
def graba(t):
    i=[T[c] for c in fonemas(t) if c in T]
    x=M.run(None,{'tokens':np.array([[0,*i,0]]),'style':V[len(i)],'speed':np.array([VEL],np.float32)})[0].ravel()
    # Sin silencio de más en las puntas, y todas las frases con la misma fuerza
    s=np.flatnonzero(abs(x)>.012);x=x[max(0,s[0]-900):s[-1]+2400];x=x*(.09/np.sqrt((x[abs(x)>.01]**2).mean()));x=np.tanh(x*1.05)
    o=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(HZ),'-ac','1','-i','-','-c:a','libopus','-b:a','24k','-application','voip','-f','ogg','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
    return t,[round(len(x)/HZ,2),base64.b64encode(o).decode()]
with ThreadPoolExecutor(4) as e:json.dump(dict(e.map(graba,json.load(sys.stdin))),sys.stdout,ensure_ascii=False)
