import re,json,base64,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
i=t.index("const pageData=")+len("const pageData=")
pdj,end=json.JSONDecoder().raw_decode(t[i:])
old=pdj['ficha'];h=base64.b64decode(old).decode('utf-8')
MARK='/* evolute: nome do exercício no topo */'
if MARK in h: sys.exit('já aplicado')
css=MARK+'''
html body #gx .gx-ft{top:0;bottom:auto;height:84px;padding:0 14px 0 16px;gap:12px;border-top:0;border-bottom:1px dashed rgba(255,255,255,.08);z-index:14}
html body #gx .gx-s{top:84px;bottom:0}
html body #gx .gx-top{top:84px}
html body #gx .gx-bn{top:146px}
html body #gx .gx-ar{top:calc(34% + 40px)}
html body #gx .gx-ft .c{flex:1 1 auto;min-width:0}
html body #gx .gx-ft .c b{font-size:20px;line-height:1.15;letter-spacing:-.01em;font-weight:800;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-overflow:ellipsis}
html body #gx .gx-ft .c small{font-size:13px;margin-top:3px}
html body #gx .gx-nav{flex:0 1 auto;max-width:40%}
'''
if h.count('</style>')<1: sys.exit('sem style')
k=h.rindex('</style>')
h=h[:k]+css+h[k:]
new=base64.b64encode(h.encode('utf-8')).decode('ascii')
if t.count(old)!=1: sys.exit('ficha não única')
t=t.replace(old,new)
b=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+b+r'\2',t,count=1)
open(sys.argv[1] if len(sys.argv)>1 else R,'w',encoding='utf-8').write(t);print('ok',b)
open('/tmp/pg/ficha_new.html','w').write(h)
