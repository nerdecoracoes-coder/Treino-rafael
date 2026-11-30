import re,json,base64,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
i=t.index("const pageData=")+len("const pageData=")
pdj,end=json.JSONDecoder().raw_decode(t[i:])
old=pdj['ficha'];h=base64.b64decode(old).decode('utf-8')
MARK='/* evolute: carimbo de exercício concluído */'
if MARK in h: sys.exit('já aplicado')
a='\'<section class="gx-s\'+(s.length>4?\' many\':\'\')+\'"'
b='\'<section class="gx-s\'+(s.length>4?\' many\':\'\')+(x.completed?\' gx-done\':\'\')+\'"'
if h.count(a)!=1: sys.exit('slide0 não achado %d'%h.count(a))
h=h.replace(a,b)
css=MARK+'''
html body #gx .gx-s.gx-done .gx-ph,html body #gx .gx-s.gx-done .gx-r{opacity:.42;filter:grayscale(.65)}
html body #gx .gx-s.gx-done .gx-badge{display:none}
html body #gx .gx-s.gx-done::after{content:"CONCLUÍDO";position:absolute;left:50%;top:38%;z-index:13;pointer-events:none;transform:translate(-50%,-50%) rotate(-9deg);padding:8px 20px;border:4px solid #ff681c;border-radius:12px;color:#ff681c;background:rgba(14,17,20,.55);font-weight:900;font-size:32px;line-height:1;letter-spacing:.14em;text-transform:uppercase;box-shadow:inset 0 0 0 2px rgba(255,104,28,.35),0 0 0 2px rgba(14,17,20,.4);animation:evStamp .38s cubic-bezier(.2,1.25,.3,1) both}
@keyframes evStamp{0%{opacity:0;transform:translate(-50%,-50%) rotate(-9deg) scale(1.7)}100%{opacity:.95;transform:translate(-50%,-50%) rotate(-9deg) scale(1)}}
html body #gx .gx-s.gx-done .gx-btn-done.is-on{background:rgba(255,104,28,.14);color:#ff8a4d;border:1px solid rgba(255,104,28,.55)}
@media (prefers-reduced-motion:reduce){html body #gx .gx-s.gx-done::after{animation:none;opacity:.95}}
'''
k=h.rindex('</style>')
h=h[:k]+css+h[k:]
new=base64.b64encode(h.encode('utf-8')).decode('ascii')
if t.count(old)!=1: sys.exit('ficha não única')
t=t.replace(old,new)
bd=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+bd+r'\2',t,count=1)
open(R,'w',encoding='utf-8').write(t);print('ok',bd)
open('/tmp/pg/ficha_new.html','w').write(h)
