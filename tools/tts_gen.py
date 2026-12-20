import json,os,re,sys,subprocess,io,time
import soundfile as sf
from kokoro_onnx import Kokoro
exec(open('tools/tts_texts.py').read().replace("            for c in ln.get('choices',[]): other.add(norm(c['en']))\n","").replace("            for ch in ln.get('choices',[]): other.add(norm(ch['en']))\n",""))
OUT=R+'audio/'
def h(s):
    b=s.encode('utf-8'); out=''
    for seed in (0x811c9dc5,0x01000193^0x5bd1e995):
        x=seed
        for c in b: x=((x^c)*0x01000193)&0xffffffff
        out+=f'{x:08x}'
    return out
k=Kokoro('tools/kokoro-v1.0.int8.onnx','tools/voices-v1.0.bin')
jobs=[('af_heart','en-us',t) for t in sorted(phr|other)]+[('bf_emma','en-gb',t) for t in sorted(phr)]
idx={}
t0=time.time()
for n,(v,lang,t) in enumerate(jobs):
    key=h(v+'|'+t); idx.setdefault(v,[]).append(key)
    f=f'{OUT}{v}/{key}.mp3'
    if os.path.exists(f): continue
    os.makedirs(os.path.dirname(f),exist_ok=True)
    say=re.sub(r'\bMafe\b','Mah-feh',t)
    a,sr=k.create(say,voice=v,speed=0.92,lang=lang)
    buf=io.BytesIO(); sf.write(buf,a,sr,format='WAV'); 
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','wav','-i','-','-ac','1','-b:a','48k',f],input=buf.getvalue(),check=True)
    if n%100==0: print(n,len(jobs),round(time.time()-t0),flush=True)
json.dump({v:sorted(set(x)) for v,x in idx.items()},open(OUT+'index.json','w'),separators=(',',':'))
print('done',len(jobs),round(time.time()-t0))
